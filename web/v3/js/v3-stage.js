/**
 * bip39lab V3 Stage:
 * - Home (Playlists + 8 Worlds)
 * - Split-Stage Mission Workspace (Play -> Break -> Aha -> Prove -> Next)
 * - Upgraded Sticky Live Vault Telemetry HUD (12-24w, Testnet/Mainnet, BIP86/84/49/44)
 * - Cmd+K Quick Jump Palette (UCs, Bosses, Playlists, Workbench, Glossary)
 */
(function (global) {
  "use strict";

  var revealPhrase = false;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function nextInSequence(ucId) {
    var D = global.V3Data;
    var prog = global.V3State.getProgress();
    var pl = D.getPlaylist(prog.playlist);
    var idx = pl.ucs.indexOf(ucId);
    if (idx >= 0 && idx + 1 < pl.ucs.length) {
      return { type: "uc", id: pl.ucs[idx + 1], label: "Next in playlist: UC" + pl.ucs[idx + 1] };
    }
    var uc = D.UCS[ucId];
    var w = D.getWorld(uc.world);
    var wIdx = w.ucs.indexOf(ucId);
    if (wIdx >= 0 && wIdx + 1 < w.ucs.length) {
      return { type: "uc", id: w.ucs[wIdx + 1], label: "Next in " + w.title + ": UC" + w.ucs[wIdx + 1] };
    }
    return { type: "boss", id: w.bossId, label: "Challenge " + w.title + " Boss →" };
  }

  function renderHome(root, nav) {
    var D = global.V3Data;
    var prog = global.V3State.getProgress();
    var doneCount = prog.completedUcs.length;
    var bossCount = prog.completedBosses.length;
    var activePl = D.getPlaylist(prog.playlist);
    var resumeUc = activePl.ucs.find(function (id) { return prog.completedUcs.indexOf(id) < 0; }) || activePl.ucs[0];

    var html = '<section class="v3-hero">' +
      '<div>' +
      '<h2>Bitcoin Custody Flight Simulator</h2>' +
      '<p class="sub">36 hands-on labs across 8 worlds + full V1/V2 Workbench. Break things safely in RAM, see why, prove mastery.</p>' +
      '</div>' +
      '<div class="v3-hero-stats">' +
      '<span class="chip chip-ok">' + doneCount + ' / 36 UCs</span>' +
      '<span class="chip">' + bossCount + ' / 8 Bosses</span>' +
      '<button type="button" class="btn secondary btn-sm" id="v3GoWb">Workbench</button>' +
      '<button type="button" class="btn" id="v3ResumeBtn" data-go-uc="' + resumeUc + '">Resume: UC' + resumeUc + ' →</button>' +
      '</div></section>';

    html += '<div class="v3-section-head"><h2>Goal Playlists</h2><span class="sub">Pick a mission track</span></div>';
    html += '<div class="v3-playlists">';
    D.PLAYLISTS.forEach(function (pl) {
      var active = pl.id === prog.playlist ? " is-active" : "";
      var plDone = pl.ucs.filter(function (id) { return prog.completedUcs.indexOf(id) >= 0; }).length;
      html += '<button type="button" class="v3-playlist-card' + active + '" data-playlist="' + esc(pl.id) + '">' +
        '<strong>' + esc(pl.title) + '</strong>' +
        '<span class="v3-playlist-meta">' + esc(pl.desc) + '</span>' +
        '<span class="v3-playlist-meta">' + plDone + ' / ' + pl.ucs.length + ' done</span>' +
        '</button>';
    });
    html += '</div>';

    html += '<div class="v3-section-head"><h2>8 Worlds · All 36 Use Cases</h2><span class="sub">Click any mission or boss</span></div>';
    html += '<div class="v3-worlds-grid">';
    D.WORLDS.forEach(function (w) {
      var wDone = w.ucs.filter(function (id) { return prog.completedUcs.indexOf(id) >= 0; }).length;
      var pct = Math.round((wDone / w.ucs.length) * 100);
      var bDone = prog.completedBosses.indexOf(w.bossId) >= 0;
      html += '<article class="v3-world-card" data-world-card="' + esc(w.id) + '">' +
        '<div class="v3-world-head"><div><span class="chip">' + esc(w.badge) + '</span><h3>' + w.order + '. ' + esc(w.title) + '</h3></div>' +
        '<span class="sub">' + wDone + '/' + w.ucs.length + '</span></div>' +
        '<p class="sub">' + esc(w.subtitle) + '</p>' +
        '<div class="v3-prog-track"><div class="v3-prog-fill" data-pct="' + pct + '"></div></div>' +
        '<div class="v3-uc-chips">';
      w.ucs.forEach(function (id) {
        var u = D.UCS[id];
        var cls = prog.completedUcs.indexOf(id) >= 0 ? " is-done" : "";
        html += '<button type="button" class="v3-uc-chip' + cls + '" data-go-uc="' + id + '">UC' + id + ' · ' + esc(u.title) + '</button>';
      });
      html += '</div>' +
        '<div class="v3-world-foot">' +
        '<button type="button" class="btn secondary btn-sm" data-go-uc="' + w.ucs[0] + '">Start World ' + w.order + '</button>' +
        '<button type="button" class="btn secondary btn-sm" data-go-boss="' + esc(w.bossId) + '">' + (bDone ? '✓ Boss Cleared' : 'Boss Incident') + '</button>' +
        '</div></article>';
    });
    html += '</div>';

    root.innerHTML = html;
    root.querySelectorAll(".v3-prog-fill[data-pct]").forEach(function (el) {
      el.style.width = el.getAttribute("data-pct") + "%";
    });
    var wbBtn = root.querySelector("#v3GoWb");
    if (wbBtn) wbBtn.addEventListener("click", function () { nav({ view: "workbench" }); });
    root.querySelectorAll("[data-playlist]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        global.V3State.setPlaylist(btn.getAttribute("data-playlist"));
        renderHome(root, nav);
      });
    });
    root.querySelectorAll("[data-go-uc]").forEach(function (btn) {
      btn.addEventListener("click", function () { nav({ view: "uc", uc: Number(btn.getAttribute("data-go-uc")) }); });
    });
    root.querySelectorAll("[data-go-boss]").forEach(function (btn) {
      btn.addEventListener("click", function () { nav({ view: "boss", boss: btn.getAttribute("data-go-boss") }); });
    });
  }

  function activeAddrFromVault(v) {
    if (!v.derived) return "—";
    if (v.addrType === "bip86") return v.derived.bip86_p2tr;
    if (v.addrType === "bip49") return v.derived.bip49_p2sh_p2wpkh;
    if (v.addrType === "bip44") return v.derived.bip44_p2pkh;
    return v.derived.bip84_p2wpkh;
  }

  function renderHud(hudEl, nav) {
    var S = global.V3State;
    var v = S.getVault();
    var prog = S.getProgress();
    var addr = activeAddrFromVault(v);
    var words = v.mnemonic ? v.mnemonic.split(/\s+/) : [];
    var preview = !words.length
      ? "Empty (click Mint)"
      : revealPhrase
        ? v.mnemonic
        : words.slice(0, 2).join(" ") + " ••• (" + words.length + "w)";
    var purpose = v.addrType === "bip86" ? 86 : v.addrType === "bip49" ? 49 : v.addrType === "bip44" ? 44 : 84;
    var wcOpts = S.WORD_COUNTS.map(function (n) {
      return '<option value="' + n + '"' + (v.wordCount === n ? " selected" : "") + '>' + n + ' words</option>';
    }).join("");

    hudEl.innerHTML =
      '<div class="v3-hud-title"><span>Vault Telemetry HUD</span><span class="chip ' + (v.mnemonic ? "chip-ok" : "") + '">' + (v.mnemonic ? "RAM Active" : "Idle") + '</span></div>' +
      '<div class="v3-hud-controls">' +
      '<label>Words <select id="v3HudWc" class="v3-hud-select">' + wcOpts + '</select></label>' +
      '<label>Network <select id="v3HudNet" class="v3-hud-select"><option value="test"' + (v.network === "test" ? " selected" : "") + '>Test (tb1…)</option><option value="main"' + (v.network === "main" ? " selected" : "") + '>Main (bc1…)</option></select></label>' +
      '</div>' +
      '<div class="v3-seg-row">' +
      ["bip86", "bip84", "bip49", "bip44"].map(function (t) {
        return '<button type="button" class="v3-seg-btn' + (v.addrType === t ? " active" : "") + '" data-hud-type="' + t + '">' + t.toUpperCase() + '</button>';
      }).join("") +
      '</div>' +
      '<div class="v3-hud-kv"><strong>Practice Phrase (RAM only)</strong><code>' + esc(preview) + '</code></div>' +
      '<div class="v3-hud-kv"><strong>Active Path</strong><code>m/' + purpose + '\'/' + (v.network === "test" ? "1" : "0") + '\'/' + v.account + '\'/' + v.change + '/' + v.index + '</code></div>' +
      '<div class="v3-hud-kv"><strong>Receive (' + v.addrType.toUpperCase() + ')</strong><code>' + esc(addr) + '</code></div>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="v3HudMint">Mint ' + v.wordCount + 'w</button>' +
      '<button type="button" class="btn secondary btn-sm" id="v3HudReveal">' + (revealPhrase ? "Hide" : "Reveal") + '</button>' +
      '<button type="button" class="btn secondary btn-sm" id="v3HudQr"' + (addr === "—" ? " disabled" : "") + '>QR</button>' +
      '</div>' +
      '<div class="v3-hud-kv"><strong>Mastery</strong><span>' + prog.completedUcs.length + '/36 UCs · ' + prog.completedBosses.length + '/8 Bosses</span></div>' +
      '<button type="button" class="btn secondary btn-sm" id="v3HudWb">Open in Workbench →</button>';

    hudEl.querySelector("#v3HudWc").addEventListener("change", async function (ev) {
      await S.mintVault(Number(ev.target.value));
      renderHud(hudEl, nav);
    });
    hudEl.querySelector("#v3HudNet").addEventListener("change", async function (ev) {
      await S.updateVaultOptions({ network: ev.target.value });
      renderHud(hudEl, nav);
    });
    hudEl.querySelectorAll("[data-hud-type]").forEach(function (b) {
      b.addEventListener("click", async function () {
        await S.updateVaultOptions({ addrType: b.getAttribute("data-hud-type") });
        renderHud(hudEl, nav);
      });
    });
    hudEl.querySelector("#v3HudMint").addEventListener("click", async function () {
      await S.mintVault(S.getVault().wordCount);
      renderHud(hudEl, nav);
    });
    hudEl.querySelector("#v3HudReveal").addEventListener("click", function () {
      revealPhrase = !revealPhrase;
      renderHud(hudEl, nav);
    });
    var wb = hudEl.querySelector("#v3HudWb");
    if (wb && nav) wb.addEventListener("click", function () { nav({ view: "workbench" }); });
    var qrBtn = hudEl.querySelector("#v3HudQr");
    if (qrBtn && addr !== "—") {
      qrBtn.addEventListener("click", async function () {
        if (!global.BIP39Lab) return;
        var url = await global.BIP39Lab.qrDataUrl(addr, { width: 220 });
        document.getElementById("v3QrImg").src = url;
        document.getElementById("v3QrText").textContent = addr;
        document.getElementById("v3QrModal").hidden = false;
      });
    }
  }

  function renderMission(root, ucId, nav) {
    var D = global.V3Data;
    var u = D.UCS[ucId] || D.UCS[1];
    var w = D.getWorld(u.world);
    var prog = global.V3State.getProgress();
    var nextTarget = nextInSequence(u.id);

    var sibHtml = w.ucs.map(function (id) {
      var cls = (id === u.id ? " is-current" : "") + (prog.completedUcs.indexOf(id) >= 0 ? " is-done" : "");
      return '<button type="button" class="v3-sibling-pill' + cls + '" data-go-uc="' + id + '">UC' + id + '</button>';
    }).join("") + '<button type="button" class="v3-sibling-pill" data-go-boss="' + esc(w.bossId) + '">Boss</button>';

    var quizHtml = '<div class="v3-stage-card"><h3>Prove It</h3><p>' + esc(u.quiz.q) + '</p><div class="v3-quiz-opts">';
    u.quiz.opts.forEach(function (o, idx) {
      quizHtml += '<button type="button" class="v3-quiz-opt" data-quiz-idx="' + idx + '"><kbd>' + (idx + 1) + '</kbd> ' + esc(o.text) + '</button>';
    });
    quizHtml += '</div><p id="v3QuizFeedback" class="sub"></p>' +
      '<div class="v3-next-bar">' +
      '<button type="button" class="btn secondary btn-sm" id="v3BackHome">← All Worlds</button>' +
      '<button type="button" class="btn" id="v3NextBtn">' + esc(nextTarget.label) + '</button>' +
      '</div></div>';

    var diagHtml = u.svg ? '<img class="v3-diag-img" src="' + esc(u.svg) + '" alt="" width="64" height="64" />' : '';

    root.innerHTML =
      '<div class="v3-split">' +
      '<div class="v3-stage-main">' +
      '<div class="v3-mission-bar"><div class="v3-sim-row">' + diagHtml +
      '<div><span class="chip">World ' + w.order + ': ' + esc(w.title) + '</span> <strong>UC' + u.id + ' · ' + esc(u.title) + '</strong><p class="sub">' + esc(u.tagline) + '</p></div></div>' +
      (u.roomHref ? '<a class="btn secondary btn-sm" href="' + esc(u.roomHref) + '">' + esc(u.roomLabel) + '</a>' : '') + '</div>' +
      '<div class="v3-sibling-drawer" aria-label="World siblings">' + sibHtml + '</div>' +
      '<details class="v3-stage-card v3-scope-details"><summary>Scope: What this is / isn\'t · Key takeaway</summary>' +
      '<div class="v3-scope-grid"><div class="v3-box is-ok"><strong>Is</strong><p>' + esc(u.is) + '</p></div>' +
      '<div class="v3-box is-warn"><strong>Isn\'t</strong><p>' + esc(u.isnt) + '</p></div></div>' +
      '<p class="sub"><strong>Aha:</strong> ' + esc(u.aha) + '</p></details>' +
      '<div class="v3-stage-card" id="v3SimMount"><p class="sub">Loading simulator…</p></div>' +
      quizHtml +
      '</div>' +
      '<aside class="v3-hud" id="v3HudPanel" aria-label="Vault Telemetry HUD"></aside>' +
      '</div>';

    var hudEl = root.querySelector("#v3HudPanel");
    renderHud(hudEl, nav);
    var onVault = function () { if (document.body.contains(hudEl)) renderHud(hudEl, nav); };
    global.addEventListener("v3:vault-changed", onVault);

    root.querySelectorAll("[data-go-uc]").forEach(function (b) {
      b.addEventListener("click", function () { nav({ view: "uc", uc: Number(b.getAttribute("data-go-uc")) }); });
    });
    root.querySelectorAll("[data-go-boss]").forEach(function (b) {
      b.addEventListener("click", function () { nav({ view: "boss", boss: b.getAttribute("data-go-boss") }); });
    });
    root.querySelector("#v3BackHome").addEventListener("click", function () { nav({ view: "home" }); });
    root.querySelector("#v3NextBtn").addEventListener("click", function () {
      if (nextTarget.type === "boss") nav({ view: "boss", boss: nextTarget.id });
      else nav({ view: "uc", uc: nextTarget.id });
    });

    root.querySelectorAll("[data-quiz-idx]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = Number(btn.getAttribute("data-quiz-idx"));
        var opt = u.quiz.opts[idx];
        var fb = root.querySelector("#v3QuizFeedback");
        root.querySelectorAll("[data-quiz-idx]").forEach(function (b) { b.classList.remove("is-ok", "is-bad"); });
        btn.classList.add(opt.ok ? "is-ok" : "is-bad");
        if (fb) fb.textContent = opt.why;
        if (opt.ok) global.V3State.markUcDone(u.id);
      });
    });

    var simMount = root.querySelector("#v3SimMount");
    if (global.V3Sims && typeof global.V3Sims.mount === "function") {
      global.V3Sims.mount(u.id, simMount, function () {
        global.V3State.markUcDone(u.id);
      });
    } else {
      simMount.innerHTML = "<p>Simulator module loading…</p>";
    }
  }

  function openCmdPalette(nav) {
    var modal = document.getElementById("v3CmdModal");
    var input = document.getElementById("v3CmdInput");
    var results = document.getElementById("v3CmdResults");
    if (!modal || !input || !results) return;
    modal.hidden = false;
    input.value = "";
    input.focus();

    function paint(q) {
      var term = String(q || "").trim().toLowerCase();
      var D = global.V3Data;
      var items = [];
      Object.keys(D.UCS).forEach(function (k) {
        var u = D.UCS[k];
        if (!term || ("uc" + u.id + " " + u.title + " " + u.tagline).toLowerCase().indexOf(term) >= 0) {
          items.push({ label: "UC" + u.id + " · " + u.title, meta: u.level, action: function () { nav({ view: "uc", uc: u.id }); } });
        }
      });
      Object.keys(D.BOSSES).forEach(function (k) {
        var b = D.BOSSES[k];
        if (!term || (b.title + " " + b.brief).toLowerCase().indexOf(term) >= 0) {
          items.push({ label: b.title, meta: "Boss", action: function () { nav({ view: "boss", boss: b.id }); } });
        }
      });
      [
        { label: "Workbench (Derive, Entropy, Multisig, Shamir, PSBT, Network)", meta: "Tool", view: "workbench" },
        { label: "Searchable Glossary", meta: "Docs", view: "glossary" },
        { label: "Visual Skill Tree", meta: "Map", view: "tree" },
        { label: "My Custody Blueprint", meta: "Plan", view: "blueprint" },
        { label: "3-Minute Custody Drill", meta: "Quiz", view: "drill" }
      ].forEach(function (v) {
        if (!term || v.label.toLowerCase().indexOf(term) >= 0) {
          items.push({ label: v.label, meta: v.meta, action: function () { nav({ view: v.view }); } });
        }
      });
      results.innerHTML = items.slice(0, 14).map(function (it, i) {
        return '<button type="button" class="v3-cmd-item" data-cmd-idx="' + i + '"><span>' + esc(it.label) + '</span><span class="chip">' + esc(it.meta) + '</span></button>';
      }).join("") || '<p class="sub">No matching missions.</p>';
      results.querySelectorAll("[data-cmd-idx]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          modal.hidden = true;
          items[Number(btn.getAttribute("data-cmd-idx"))].action();
        });
      });
    }
    input.oninput = function () { paint(input.value); };
    paint("");
  }

  global.V3Stage = {
    renderHome: renderHome,
    renderMission: renderMission,
    openCmdPalette: openCmdPalette,
    esc: esc
  };
})(typeof window !== "undefined" ? window : globalThis);
