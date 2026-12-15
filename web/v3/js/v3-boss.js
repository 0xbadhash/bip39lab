/**
 * bip39lab V3 Boss Incident Arena (Live Artifacts + 3-4 Option Triage)
 */
(function (global) {
  "use strict";

  function esc(s) {
    return global.V3Stage ? global.V3Stage.esc(s) : String(s == null ? "" : s);
  }

  function artifactHtml(boss) {
    if (boss.artifactType === "broken-phrase") {
      return '<div class="v3-box is-warn"><strong>Incident Artifact:</strong> <code>abandon ability able about above absent <u>marbel</u> abstract absurd abuse access accident</code><br/><span class="sub">Notice word #7 ("marbel") is not in the BIP-39 wordlist.</span></div>';
    }
    if (boss.artifactType === "poison-addr") {
      return '<div class="v3-box is-warn"><strong>Incident Artifact:</strong><br/>Expected: <code>bc1q9v8x7c6v5b4n3m2k1j0h9g8f7d6s5a4p3o2i1u</code><br/>Clipboard: <code>bc1q9v8x<u>zzzzzz</u>4n3m2k1j0h9g8f7d6s5a4p3o2i1u</code></div>';
    }
    return "";
  }

  function render(root, bossId, nav) {
    var boss = (global.V3Data && global.V3Data.BOSSES[bossId]) || global.V3Data.BOSSES["boss-w1"];
    var hp = 100;
    var step = 0;

    function paint() {
      if (step >= boss.rounds.length) {
        var passed = hp >= 60;
        if (passed) global.V3State.markBossDone(boss.id);
        root.innerHTML =
          '<section class="v3-stage-card">' +
          '<h2>' + esc(boss.title) + ' — ' + (passed ? "CLEARED" : "FAILED") + '</h2>' +
          '<p>Final Vault Integrity: <strong>' + hp + '%</strong></p>' +
          '<div class="v3-box ' + (passed ? "is-ok" : "is-bad") + '">' +
          (passed ? "Boss defeated! Mastery badge recorded." : "Integrity dropped below 60%. Retry to master this incident.") +
          '</div>' +
          '<div class="v3-sim-row">' +
          '<button type="button" class="btn secondary btn-sm" id="v3BossRetry">Retry Boss</button>' +
          '<button type="button" class="btn btn-sm" id="v3BossHome">← Back to Worlds</button>' +
          '</div></section>';
        root.querySelector("#v3BossRetry").addEventListener("click", function () { hp = 100; step = 0; paint(); });
        root.querySelector("#v3BossHome").addEventListener("click", function () { nav({ view: "home" }); });
        return;
      }

      var r = boss.rounds[step];
      root.innerHTML =
        '<section class="v3-stage-card">' +
        '<div class="v3-mission-bar"><div><span class="chip">Boss Incident</span> <strong>' + esc(boss.title) + '</strong><p class="sub">' + esc(boss.brief) + '</p></div>' +
        '<button type="button" class="btn secondary btn-sm" id="v3BossExit">← Worlds</button></div>' +
        artifactHtml(boss) +
        '<p>Vault Integrity: <strong>' + hp + '%</strong> (Round ' + (step + 1) + ' / ' + boss.rounds.length + ')</p>' +
        '<div class="v3-hp-bar"><div class="v3-hp-fill" id="v3HpFill"></div></div>' +
        '<h3>' + esc(r.prompt) + '</h3>' +
        '<div class="v3-quiz-opts">' +
        r.opts.map(function (o, i) {
          return '<button type="button" class="v3-quiz-opt" data-bopt="' + i + '">' + esc(o.text) + '</button>';
        }).join("") +
        '</div><div id="v3BossFb" class="v3-box">Choose your response.</div>' +
        '<div class="v3-sim-row"><button type="button" class="btn btn-sm" id="v3BossNext" disabled>Next Round →</button></div>' +
        '</section>';

      var fill = root.querySelector("#v3HpFill");
      if (fill) fill.style.width = Math.max(0, hp) + "%";
      root.querySelector("#v3BossExit").addEventListener("click", function () { nav({ view: "home" }); });

      var answered = false;
      root.querySelectorAll("[data-bopt]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (answered) return;
          answered = true;
          var o = r.opts[Number(btn.getAttribute("data-bopt"))];
          hp = Math.max(0, hp + o.delta);
          if (fill) fill.style.width = hp + "%";
          btn.classList.add(o.ok ? "is-ok" : "is-bad");
          var fb = root.querySelector("#v3BossFb");
          fb.className = "v3-box " + (o.ok ? "is-ok" : "is-bad");
          fb.textContent = o.why;
          root.querySelector("#v3BossNext").disabled = false;
        });
      });

      root.querySelector("#v3BossNext").addEventListener("click", function () {
        step += 1;
        paint();
      });
    }

    paint();
  }

  global.V3Boss = { render: render };
})(typeof window !== "undefined" ? window : globalThis);
