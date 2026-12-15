/**
 * bip39lab V3 Phase 4 (Upgraded):
 * - Visual Skill Tree (?view=tree)
 * - 9-Dimension Non-Secret Custody Blueprint (?view=blueprint)
 * - 180-Second Live Countdown 3-Minute Custody Drill (?view=drill)
 */
(function (global) {
  "use strict";

  function esc(s) {
    return global.V3Stage ? global.V3Stage.esc(s) : String(s == null ? "" : s);
  }

  function renderTree(root, nav) {
    var D = global.V3Data;
    var prog = global.V3State.getProgress();
    var html = '<section class="v3-stage-card"><h2>Visual Skill Tree (8 Worlds · 36 UCs · 8 Bosses)</h2>' +
      '<p class="sub">Completed nodes glow green. Click any node or Boss crown to launch.</p>' +
      '<div class="v3-tree-grid">';
    D.WORLDS.forEach(function (w) {
      var bDone = prog.completedBosses.indexOf(w.bossId) >= 0;
      html += '<article class="v3-world-card"><h3>' + w.order + '. ' + esc(w.title) + '</h3><div class="v3-uc-chips">';
      w.ucs.forEach(function (id) {
        var done = prog.completedUcs.indexOf(id) >= 0;
        html += '<button type="button" class="v3-uc-chip' + (done ? " is-done" : "") + '" data-go-uc="' + id + '">UC' + id + '</button>';
      });
      html += '</div><button type="button" class="btn secondary btn-sm" data-go-boss="' + esc(w.bossId) + '">' + (bDone ? "✓ Boss Mastered" : "Boss: W" + w.order) + '</button></article>';
    });
    html += '</div></section>';
    root.innerHTML = html;
    root.querySelectorAll("[data-go-uc]").forEach(function (b) {
      b.addEventListener("click", function () { nav({ view: "uc", uc: Number(b.getAttribute("data-go-uc")) }); });
    });
    root.querySelectorAll("[data-go-boss]").forEach(function (b) {
      b.addEventListener("click", function () { nav({ view: "boss", boss: b.getAttribute("data-go-boss") }); });
    });
  }

  function blueprintMarkdown(bp) {
    return [
      "# My Bitcoin Custody Blueprint (Non-Secret)",
      "",
      "- **Stack Tier:** " + bp.tier,
      "- **Quorum Policy:** " + bp.quorum,
      "- **Hardware Diversity:** " + bp.hardware,
      "- **Passphrase Policy:** " + bp.passphrasePolicy,
      "- **Backup Medium:** " + bp.backup,
      "- **3-Site Geographic Plan:** " + bp.geoSites,
      "- **Node & Watch-Only:** " + bp.node,
      "- **Inheritance Packet:** " + bp.inheritance,
      "- **Fire-Drill Cadence:** " + bp.fireDrill,
      "",
      "_Generated offline by bip39lab V3. Contains zero seeds, passphrases, or addresses._"
    ].join("\n");
  }

  function renderBlueprint(root) {
    var bp = global.V3State.getProgress().blueprint;
    var FIELDS = [
      ["tier", "Stack Tier", ["10k-hardware", "250k-multisig", "200-daily"]],
      ["quorum", "Quorum Policy", ["1-of-1 + passphrase", "2-of-3 multisig", "3-of-5 multisig"]],
      ["hardware", "Hardware Diversity", ["Single hardware signer", "2-vendor 2-of-3", "3-vendor air-gapped 2-of-3"]],
      ["passphrasePolicy", "Passphrase Policy", ["Memorized + separate offline backup", "None (multisig quorum instead)"]],
      ["backup", "Backup Medium", ["Stamped 304 stainless steel (4-letter)", "Titanium plates (4-letter)"]],
      ["geoSites", "Geographic Sites", ["Home + Bank Safe Deposit", "Home + Bank Box + Trusted Heir"]],
      ["node", "Node & Watch-Only", ["Own full node / Sparrow", "Local Bitcoin Knots + watch-only"]],
      ["inheritance", "Inheritance Packet", ["Non-secret heir packet + watch-only", "Heir packet + 90-day CSV timelock"]],
      ["fireDrill", "Fire-Drill Cadence", ["Annual watch-only + seal check", "Semi-annual physical + descriptor check"]]
    ];

    root.innerHTML =
      '<section class="v3-stage-card">' +
      '<h2>My Custody Blueprint (9-Dimension Non-Secret Plan)</h2>' +
      '<p class="sub">Zero seeds, passphrases, or addresses are ever included.</p>' +
      '<div class="v3-col-3">' +
      FIELDS.map(function (f) {
        return '<label class="v3-box"><strong>' + esc(f[1]) + '</strong><select class="v3-hud-select" data-bp-key="' + f[0] + '">' +
          f[2].map(function (opt) { return '<option value="' + esc(opt) + '"' + (bp[f[0]] === opt ? " selected" : "") + '>' + esc(opt) + '</option>'; }).join("") +
          '</select></label>';
      }).join("") +
      '</div>' +
      '<pre id="bpPreview" class="v3-box"></pre>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn btn-sm" id="bpCopy">Copy Markdown</button>' +
      '<button type="button" class="btn secondary btn-sm" id="bpPrint">Print Sheet</button>' +
      '</div><p id="bpStatus" class="sub"></p></section>';

    function sync() {
      var md = blueprintMarkdown(global.V3State.getProgress().blueprint);
      root.querySelector("#bpPreview").textContent = md;
      var ps = document.getElementById("v3PrintSheet");
      if (ps) ps.textContent = md;
    }
    sync();

    root.querySelectorAll("[data-bp-key]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        var patch = {};
        patch[sel.getAttribute("data-bp-key")] = sel.value;
        global.V3State.updateBlueprint(patch);
        sync();
      });
    });

    root.querySelector("#bpCopy").addEventListener("click", async function () {
      var md = blueprintMarkdown(global.V3State.getProgress().blueprint);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(md);
        root.querySelector("#bpStatus").textContent = "Copied non-secret Markdown blueprint.";
      } catch (e) {
        root.querySelector("#bpStatus").textContent = "Blueprint ready in preview above.";
      }
    });
    root.querySelector("#bpPrint").addEventListener("click", function () { global.print(); });
  }

  function renderDrill(root, nav) {
    var D = global.V3Data;
    var pool = [1, 3, 6, 7, 8, 9, 10, 19, 20, 23, 27, 30, 32, 33, 35];
    var idx = 0;
    var score = 0;
    var total = 8;
    var secsLeft = 180;
    var timer = setInterval(function () {
      if (!document.body.contains(root)) { clearInterval(timer); return; }
      secsLeft = Math.max(0, secsLeft - 1);
      var tEl = root.querySelector("#v3DrillTimer");
      if (tEl) tEl.textContent = secsLeft + "s";
      if (secsLeft === 0) { clearInterval(timer); idx = total; paint(); }
    }, 1000);

    function paint() {
      if (idx >= total) {
        clearInterval(timer);
        var pct = Math.round((score / total) * 100);
        global.V3State.recordDrillScore(pct);
        root.innerHTML =
          '<section class="v3-stage-card"><h2>3-Minute Custody Drill Complete</h2>' +
          '<p>Score: <strong>' + score + ' / ' + total + ' (' + pct + '%)</strong> · Best: <strong>' + global.V3State.getProgress().drillBest + '%</strong></p>' +
          '<div class="v3-sim-row">' +
          '<button type="button" class="btn btn-sm" id="v3DrillAgain">Run Again</button>' +
          '<button type="button" class="btn secondary btn-sm" id="v3DrillHome">← Worlds</button>' +
          '</div></section>';
        root.querySelector("#v3DrillAgain").addEventListener("click", function () { renderDrill(root, nav); });
        root.querySelector("#v3DrillHome").addEventListener("click", function () { nav({ view: "home" }); });
        return;
      }
      var ucId = pool[idx % pool.length];
      var u = D.UCS[ucId];
      root.innerHTML =
        '<section class="v3-stage-card">' +
        '<div class="v3-mission-bar"><div><span class="chip">3-Min Drill</span> <strong>Question ' + (idx + 1) + ' / ' + total + '</strong></div>' +
        '<span class="chip v3-timer-pill" id="v3DrillTimer">' + secsLeft + 's</span></div>' +
        '<h3>' + esc(u.quiz.q) + '</h3>' +
        '<div class="v3-quiz-opts">' +
        u.quiz.opts.map(function (o, i) {
          return '<button type="button" class="v3-quiz-opt" data-dopt="' + i + '">' + esc(o.text) + '</button>';
        }).join("") +
        '</div></section>';
      root.querySelectorAll("[data-dopt]").forEach(function (b) {
        b.addEventListener("click", function () {
          var o = u.quiz.opts[Number(b.getAttribute("data-dopt"))];
          if (o.ok) score += 1;
          idx += 1;
          paint();
        });
      });
    }
    paint();
  }

  function renderView(root, view, nav) {
    if (view === "tree") renderTree(root, nav);
    else if (view === "blueprint") renderBlueprint(root);
    else if (view === "drill") renderDrill(root, nav);
  }

  global.V3Blueprint = { renderView: renderView };
})(typeof window !== "undefined" ? window : globalThis);
