/**
 * bip39lab V3 App Router & Global Controls
 */
(function (global) {
  "use strict";

  var currentRoute = { view: "home" };

  function parseUrl() {
    var sp = new URLSearchParams(global.location.search || "");
    if (sp.has("uc")) return { view: "uc", uc: Math.max(1, Math.min(36, Number(sp.get("uc")) || 1)) };
    if (sp.has("boss")) return { view: "boss", boss: String(sp.get("boss") || "boss-w1") };
    var v = sp.get("view");
    if (v === "tree" || v === "blueprint" || v === "drill" || v === "workbench" || v === "glossary") return { view: v };
    return { view: "home" };
  }

  function updateNavButtons(view) {
    document.querySelectorAll("[data-v3-view]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-v3-view") === view);
    });
  }

  function navigate(route, push) {
    currentRoute = route || { view: "home" };
    if (push !== false && global.history && global.history.pushState) {
      var url = "?";
      if (currentRoute.view === "uc") url = "?uc=" + currentRoute.uc;
      else if (currentRoute.view === "boss") url = "?boss=" + encodeURIComponent(currentRoute.boss);
      else if (currentRoute.view !== "home") url = "?view=" + encodeURIComponent(currentRoute.view);
      else url = global.location.pathname;
      global.history.pushState(currentRoute, "", url);
    }
    render();
  }

  function render() {
    var root = document.getElementById("v3Root");
    if (!root) return;
    updateNavButtons(currentRoute.view === "uc" || currentRoute.view === "boss" ? "home" : currentRoute.view);
    if (currentRoute.view === "uc") {
      global.V3Stage.renderMission(root, currentRoute.uc, navigate);
    } else if (currentRoute.view === "boss" && global.V3Boss) {
      global.V3Boss.render(root, currentRoute.boss, navigate);
    } else if (currentRoute.view === "workbench" && global.V3Workbench) {
      global.V3Workbench.renderWorkbench(root);
    } else if (currentRoute.view === "glossary" && global.V3Workbench) {
      global.V3Workbench.renderGlossary(root);
    } else if ((currentRoute.view === "tree" || currentRoute.view === "blueprint" || currentRoute.view === "drill") && global.V3Blueprint) {
      global.V3Blueprint.renderView(root, currentRoute.view, navigate);
    } else {
      global.V3Stage.renderHome(root, navigate);
    }
  }

  function init() {
    document.querySelectorAll("[data-v3-view]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        navigate({ view: btn.getAttribute("data-v3-view") });
      });
    });

    var cmdBtn = document.getElementById("v3CmdBtn");
    if (cmdBtn) cmdBtn.addEventListener("click", function () { global.V3Stage.openCmdPalette(navigate); });

    var cmdClose = document.getElementById("v3CmdClose");
    if (cmdClose) cmdClose.addEventListener("click", function () { document.getElementById("v3CmdModal").hidden = true; });

    var qrClose = document.getElementById("v3QrClose");
    if (qrClose) qrClose.addEventListener("click", function () { document.getElementById("v3QrModal").hidden = true; });

    var clearBtn = document.getElementById("v3ClearSecrets");
    if (clearBtn) clearBtn.addEventListener("click", function () { global.V3State.clearSecrets(); navigate({ view: "home" }); });

    var resetBtn = document.getElementById("v3ResetProgress");
    if (resetBtn) resetBtn.addEventListener("click", function () { global.V3State.resetProgress(); render(); });

    document.addEventListener("keydown", function (ev) {
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : "";
      var inInput = tag === "input" || tag === "textarea" || tag === "select";
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k") {
        ev.preventDefault();
        global.V3Stage.openCmdPalette(navigate);
        return;
      }
      if (!inInput && ev.key === "/") {
        ev.preventDefault();
        global.V3Stage.openCmdPalette(navigate);
        return;
      }
      if (ev.key === "Escape") {
        document.getElementById("v3CmdModal").hidden = true;
        document.getElementById("v3QrModal").hidden = true;
        return;
      }
      if (inInput || currentRoute.view !== "uc") return;
      if (ev.key >= "1" && ev.key <= "4") {
        var opt = document.querySelector('[data-quiz-idx="' + (Number(ev.key) - 1) + '"]');
        if (opt) opt.click();
      } else if (ev.key === "ArrowRight") {
        var next = document.getElementById("v3NextBtn");
        if (next) next.click();
      }
    });

    global.addEventListener("popstate", function () {
      currentRoute = parseUrl();
      render();
    });

    currentRoute = parseUrl();
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(typeof window !== "undefined" ? window : globalThis);
