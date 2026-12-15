/**
 * bip39lab V3 State:
 * - Secrets (mnemonic, passphrase, derived keys/addresses) live strictly in RAM.
 * - localStorage ("bip39lab.v3.progress.v1") stores ONLY allowlisted non-secret progress & blueprint choices.
 */
(function (global) {
  "use strict";

  var STORAGE_KEY = "bip39lab.v3.progress.v1";

  var DEFAULT_BLUEPRINT = {
    tier: "10k-hardware",
    hardware: "Single hardware signer",
    backup: "Stamped steel plate",
    quorum: "1-of-1 + passphrase",
    inheritance: "Sealed heir letter + watch-only",
    node: "Own full node / Sparrow"
  };

  function emptyVault() {
    return {
      mnemonic: "",
      wordCount: 12,
      passphrase: "",
      network: "main",
      account: 0,
      change: 0,
      index: 0,
      derived: null,
      watchOnly: null,
      cosigners: null,
      bip85: null,
      seedXor: null,
      timelockDays: 0
    };
  }

  var vault = emptyVault();

  function sanitizeProgress(raw) {
    var out = {
      completedUcs: [],
      completedBosses: [],
      playlist: "first15",
      blueprint: Object.assign({}, DEFAULT_BLUEPRINT),
      drillBest: 0
    };
    if (!raw || typeof raw !== "object") return out;
    if (Array.isArray(raw.completedUcs)) {
      out.completedUcs = raw.completedUcs
        .map(Number)
        .filter(function (n) { return Number.isInteger(n) && n >= 1 && n <= 36; });
    }
    if (Array.isArray(raw.completedBosses)) {
      out.completedBosses = raw.completedBosses
        .map(String)
        .filter(function (s) { return /^boss-w[1-8]$/.test(s); });
    }
    if (typeof raw.playlist === "string" && raw.playlist.length <= 32) {
      out.playlist = raw.playlist;
    }
    if (raw.blueprint && typeof raw.blueprint === "object") {
      Object.keys(DEFAULT_BLUEPRINT).forEach(function (k) {
        var v = raw.blueprint[k];
        if (typeof v === "string" && v.length > 0 && v.length <= 64) {
          out.blueprint[k] = v;
        }
      });
    }
    if (Number.isFinite(Number(raw.drillBest))) {
      out.drillBest = Math.max(0, Math.min(100, Math.floor(Number(raw.drillBest))));
    }
    return out;
  }

  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return sanitizeProgress(null);
      return sanitizeProgress(JSON.parse(raw));
    } catch (e) {
      return sanitizeProgress(null);
    }
  }

  var progress = loadProgress();

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitizeProgress(progress)));
    } catch (e) {
      /* ignore */
    }
  }

  function notify(name) {
    try {
      global.dispatchEvent(new CustomEvent(name));
    } catch (e) {
      /* ignore */
    }
  }

  async function ensurePracticeVault(wordCount) {
    var B = global.BIP39Lab;
    if (!B) throw new Error("BIP39Lab bundle not loaded");
    if (!vault.mnemonic) {
      vault.wordCount = wordCount === 24 ? 24 : 12;
      vault.mnemonic = await B.generateMnemonic(vault.wordCount);
    }
    vault.derived = await B.deriveAddresses(vault.mnemonic, vault.passphrase, {
      network: vault.network,
      account: vault.account,
      change: vault.change,
      count: 5
    });
    notify("v3:vault-changed");
    return vault;
  }

  async function setVaultMnemonic(mnemonic, passphrase) {
    var B = global.BIP39Lab;
    vault.mnemonic = String(mnemonic || "").trim();
    if (typeof passphrase === "string") vault.passphrase = passphrase;
    vault.wordCount = vault.mnemonic ? vault.mnemonic.split(/\s+/).length : 12;
    if (B && vault.mnemonic && (await B.validateMnemonic(vault.mnemonic))) {
      vault.derived = await B.deriveAddresses(vault.mnemonic, vault.passphrase, {
        network: vault.network,
        account: vault.account,
        change: vault.change,
        count: 5
      });
    } else {
      vault.derived = null;
    }
    notify("v3:vault-changed");
    return vault;
  }

  function clearSecrets() {
    vault = emptyVault();
    notify("v3:vault-changed");
  }

  function markUcDone(id) {
    var n = Number(id);
    if (n >= 1 && n <= 36 && progress.completedUcs.indexOf(n) < 0) {
      progress.completedUcs.push(n);
      saveProgress();
      notify("v3:progress-changed");
    }
  }

  function markBossDone(bossId) {
    if (/^boss-w[1-8]$/.test(bossId) && progress.completedBosses.indexOf(bossId) < 0) {
      progress.completedBosses.push(bossId);
      saveProgress();
      notify("v3:progress-changed");
    }
  }

  function setPlaylist(id) {
    progress.playlist = String(id || "first15");
    saveProgress();
    notify("v3:progress-changed");
  }

  function updateBlueprint(patch) {
    if (!patch || typeof patch !== "object") return;
    Object.keys(DEFAULT_BLUEPRINT).forEach(function (k) {
      if (typeof patch[k] === "string" && patch[k].length <= 64) {
        progress.blueprint[k] = patch[k];
      }
    });
    saveProgress();
    notify("v3:progress-changed");
  }

  function recordDrillScore(score) {
    var s = Math.max(0, Math.min(100, Math.floor(Number(score) || 0)));
    if (s > progress.drillBest) {
      progress.drillBest = s;
      saveProgress();
      notify("v3:progress-changed");
    }
  }

  function resetProgress() {
    progress = sanitizeProgress(null);
    saveProgress();
    notify("v3:progress-changed");
  }

  global.V3State = {
    STORAGE_KEY: STORAGE_KEY,
    getVault: function () { return vault; },
    getProgress: function () { return progress; },
    ensurePracticeVault: ensurePracticeVault,
    setVaultMnemonic: setVaultMnemonic,
    clearSecrets: clearSecrets,
    markUcDone: markUcDone,
    markBossDone: markBossDone,
    setPlaylist: setPlaylist,
    updateBlueprint: updateBlueprint,
    recordDrillScore: recordDrillScore,
    resetProgress: resetProgress
  };
})(typeof window !== "undefined" ? window : globalThis);
