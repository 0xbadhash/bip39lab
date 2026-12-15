/**
 * bip39lab V3 State:
 * - Secrets (mnemonic, passphrase, derived keys/addresses) live strictly in RAM.
 * - Default network: Testnet (tb1...) for practice safety, with 1-click Mainnet toggle.
 * - Supports all valid BIP-39 word counts: 12, 15, 18, 21, 24.
 * - localStorage ("bip39lab.v3.progress.v1") stores ONLY allowlisted non-secret progress & blueprint choices.
 */
(function (global) {
  "use strict";

  var STORAGE_KEY = "bip39lab.v3.progress.v1";
  var WORD_COUNTS = [12, 15, 18, 21, 24];
  var WORD_BITS = { 12: 128, 15: 160, 18: 192, 21: 224, 24: 256 };

  var DEFAULT_BLUEPRINT = {
    tier: "10k-hardware",
    quorum: "1-of-1 + passphrase",
    hardware: "Single hardware signer",
    passphrasePolicy: "Memorized + separate offline backup",
    backup: "Stamped 304 stainless steel (4-letter)",
    geoSites: "Home + Bank Safe Deposit",
    node: "Own full node / Sparrow",
    inheritance: "Non-secret heir packet + watch-only",
    fireDrill: "Annual watch-only + seal check"
  };

  function emptyVault() {
    return {
      mnemonic: "",
      wordCount: 12,
      passphrase: "",
      network: "test",
      account: 0,
      change: 0,
      index: 0,
      count: 5,
      addrType: "bip84",
      hidePrivate: false,
      derived: null,
      watchOnly: null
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
        if (typeof v === "string" && v.length > 0 && v.length <= 96) {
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

  function normalizeWordCount(wc) {
    var n = Number(wc);
    return WORD_COUNTS.indexOf(n) >= 0 ? n : 12;
  }

  async function rederiveVault() {
    var B = global.BIP39Lab;
    if (!B || !vault.mnemonic || !(await B.validateMnemonic(vault.mnemonic))) {
      vault.derived = null;
      vault.watchOnly = null;
      notify("v3:vault-changed");
      return vault;
    }
    vault.derived = await B.deriveAddresses(vault.mnemonic, vault.passphrase, {
      network: vault.network,
      account: vault.account,
      change: vault.change,
      count: Math.max(1, Math.min(20, Number(vault.count) || 5))
    });
    vault.watchOnly = await B.exportWatchOnly(vault.mnemonic, vault.passphrase, {
      network: vault.network,
      account: vault.account
    });
    notify("v3:vault-changed");
    return vault;
  }

  async function ensurePracticeVault(wordCount) {
    var B = global.BIP39Lab;
    if (!B) throw new Error("BIP39Lab bundle not loaded");
    if (!vault.mnemonic) {
      vault.wordCount = normalizeWordCount(wordCount || vault.wordCount);
      vault.mnemonic = await B.generateMnemonic(vault.wordCount);
    }
    if (!vault.derived) await rederiveVault();
    return vault;
  }

  async function mintVault(wordCount) {
    var B = global.BIP39Lab;
    if (!B) throw new Error("BIP39Lab bundle not loaded");
    vault.wordCount = normalizeWordCount(wordCount || vault.wordCount);
    vault.mnemonic = await B.generateMnemonic(vault.wordCount);
    return rederiveVault();
  }

  async function setVaultMnemonic(mnemonic, passphrase) {
    vault.mnemonic = String(mnemonic || "").trim().replace(/\s+/g, " ");
    if (typeof passphrase === "string") vault.passphrase = passphrase;
    var words = vault.mnemonic ? vault.mnemonic.split(" ") : [];
    vault.wordCount = WORD_COUNTS.indexOf(words.length) >= 0 ? words.length : 12;
    return rederiveVault();
  }

  async function updateVaultOptions(opts) {
    if (!opts || typeof opts !== "object") return vault;
    if (opts.network === "main" || opts.network === "test") vault.network = opts.network;
    if (opts.account != null) vault.account = Math.max(0, Math.min(20, Math.floor(Number(opts.account) || 0)));
    if (opts.change != null) vault.change = Number(opts.change) === 1 ? 1 : 0;
    if (opts.index != null) vault.index = Math.max(0, Math.min(19, Math.floor(Number(opts.index) || 0)));
    if (opts.count != null) vault.count = Math.max(1, Math.min(20, Math.floor(Number(opts.count) || 5)));
    if (typeof opts.passphrase === "string") vault.passphrase = opts.passphrase;
    if (opts.addrType && ["bip86", "bip84", "bip49", "bip44"].indexOf(opts.addrType) >= 0) vault.addrType = opts.addrType;
    if (typeof opts.hidePrivate === "boolean") vault.hidePrivate = opts.hidePrivate;
    return rederiveVault();
  }

  function unknownWords(phrase) {
    var list = global.BIP39_ENGLISH || [];
    if (!list.length) return [];
    var set = Object.create(null);
    for (var i = 0; i < list.length; i++) set[list[i]] = true;
    return String(phrase || "").trim().toLowerCase().split(/\s+/).filter(Boolean).filter(function (w) {
      return !set[w];
    });
  }

  function estimatePassphraseBits(pp) {
    if (!pp) return 0;
    var n = pp.length;
    var pool = 0;
    if (/[a-z]/.test(pp)) pool += 26;
    if (/[A-Z]/.test(pp)) pool += 26;
    if (/[0-9]/.test(pp)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(pp)) pool += 32;
    if (!pool) pool = 26;
    var counts = Object.create(null);
    for (var i = 0; i < n; i++) counts[pp[i]] = (counts[pp[i]] || 0) + 1;
    var h = 0;
    Object.keys(counts).forEach(function (k) {
      var p = counts[k] / n;
      h -= p * (Math.log(p) / Math.LN2);
    });
    return Math.round(Math.min(h * n, (Math.log(pool) / Math.LN2) * n, 256));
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
      if (typeof patch[k] === "string" && patch[k].length <= 96) {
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
    WORD_COUNTS: WORD_COUNTS,
    WORD_BITS: WORD_BITS,
    DEFAULT_BLUEPRINT: DEFAULT_BLUEPRINT,
    getVault: function () { return vault; },
    getProgress: function () { return progress; },
    ensurePracticeVault: ensurePracticeVault,
    mintVault: mintVault,
    setVaultMnemonic: setVaultMnemonic,
    updateVaultOptions: updateVaultOptions,
    unknownWords: unknownWords,
    estimatePassphraseBits: estimatePassphraseBits,
    clearSecrets: clearSecrets,
    markUcDone: markUcDone,
    markBossDone: markBossDone,
    setPlaylist: setPlaylist,
    updateBlueprint: updateBlueprint,
    recordDrillScore: recordDrillScore,
    resetProgress: resetProgress
  };
})(typeof window !== "undefined" ? window : globalThis);
