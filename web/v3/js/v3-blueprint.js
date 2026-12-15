/**
 * bip39lab V3 Phase 4:
 * - Visual Skill Tree (?view=tree)
 * - My Custody Blueprint (?view=blueprint) — strictly non-secret
 * - 3-Minute Custody Drill (?view=drill)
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
      "- **Signing Device:** " + bp.hardware,
      "- **Backup Medium:** " + bp.backup,
      "- **Quorum Policy:** " + bp.quorum,
      "- **Inheritance Plan:** " + bp.inheritance,
      "- **Node Verification:** " + bp.node,
      "",
      "_Generated offline by bip39lab V3. Contains zero seeds, passphrases, or addresses._"
    ].join("\n");
  }

  function renderBlueprint(root) {
    var bp = global.V3State.getProgress().blueprint;
    root.innerHTML =
      '<section class="v3-stage-card">' +
      '<h2>My Custody Blueprint (Non-Secret)</h2>' +
      '<p class="sub">Auto-populated from your simulator choices. Zero seeds, passphrases, or addresses are ever included.</p>' +
      '<div class="v3-col-3">' +
      '<label class="v3-box"><strong>Stack Tier</strong><select id="bpTier">' +
      '<option value="10k-hardware">Savings ($10k+ Hardware)</option>' +
      '<option value="250k-multisig">Vault ($250k+ 2-of-3 Multisig)</option>' +
      '</select></label>' +
      '<label class="v3-box"><strong>Backup Medium</strong><select id="bpBackup">' +
      '<option value="Stamped steel plate">Stamped steel plate</option>' +
      '<option value="Titanium + paper">Titanium + paper</option>' +
      '</select></label>' +
      '<label class="v3-box"><strong>Quorum Policy</strong><select id="bpQuorum">' +
      '<option value="1-of-1 + passphrase">1-of-1 + passphrase</option>' +
      '<option value="2-of-3 multisig">2-of-3 multisig</option>' +
      '</select></label>' +
      '</div>' +
      '<pre id="bpPreview" class="v3-box"></pre>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn btn-sm" id="bpCopy">Copy Markdown</button>' +
      '<button type="button" class="btn secondary btn-sm" id="bpPrint">Print Sheet</button>' +
      '</div><p id="bpStatus" class="sub"></p></section>';

    root.querySelector("#bpTier").value = bp.tier;
    root.querySelector("#bpBackup").value = bp.backup;
    root.querySelector("#bpQuorum").value = bp.quorum;

    function sync() {
      var cur = global.V3State.getProgress().blueprint;
      var md = blueprintMarkdown(cur);
      root.querySelector("#bpPreview").textContent = md;
      var ps = document.getElementById("v3PrintSheet");
      if (ps) ps.textContent = md;
    }
    sync();

    ["bpTier", "bpBackup", "bpQuorum"].forEach(function (id) {
      root.querySelector("#" + id).addEventListener("change", function () {
        global.V3State.updateBlueprint({
          tier: root.querySelector("#bpTier").value,
          backup: root.querySelector("#bpBackup").value,
          quorum: root.querySelector("#bpQuorum").value
        });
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
    var pool = [1, 3, 6, 7, 8, 9, 10, 19, 27, 30, 32, 33];
    var idx = 0;
    var score = 0;
    var total = 6;
    var prog = global.V3State.getProgress();

    function paint() {
      if (idx >= total) {
        var pct = Math.round((score / total) * 100);
        global.V3State.recordDrillScore(pct);
        root.innerHTML =
          '<section class="v3-stage-card"><h2>3-Minute Custody Drill Complete</h2>' +
          '<p>Score: <strong>' + score + ' / ' + total + ' (' + pct + '%)</strong> · Best: <strong>' + global.V3State.getProgress().drillBest + '%</strong></p>' +
          '<div class="v3-sim-row">' +
          '<button type="button" class="btn btn-sm" id="v3DrillAgain">Run Again</button>' +
          '<button type="button" class="btn secondary btn-sm" id="v3DrillHome">← Worlds</button>' +
          '</div></section>';
        root.querySelector("#v3DrillAgain").addEventListener("click", function () { idx = 0; score = 0; paint(); });
        root.querySelector("#v3DrillHome").addEventListener("click", function () { nav({ view: "home" }); });
        return;
      }
      var ucId = pool[idx % pool.length];
      var u = D.UCS[ucId];
      root.innerHTML =
        '<section class="v3-stage-card">' +
        '<div class="v3-mission-bar"><div><span class="chip">3-Min Drill</span> <strong>Question ' + (idx + 1) + ' / ' + total + '</strong></div>' +
        '<span class="sub">Best: ' + prog.drillBest + '%</span></div>' +
        '<h3>' + esc(u.quiz.q) + '</h3>' +
        '<div class="v3-quiz-opts">' +
        u.quiz.opts.map(function (o, i) {
          return '<button type="button" class="v3-quiz-opt" data-dopt="' + i + '">' + esc(o.text) + '</button>';
        }).join("") +
        '</div><p id="v3DrillFb" class="sub"></p></section>';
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
