/**
 * bip39lab V3 Simulators — Worlds 1–4 (17 Use Cases)
 * Zero inline style attributes (strict style-src 'self' CSP).
 */
(function (global) {
  "use strict";

  var registry = {};

  function esc(s) {
    return global.V3Stage ? global.V3Stage.esc(s) : String(s == null ? "" : s);
  }

  // World 1: UC1 (First Vault & Checksum Catcher)
  registry[1] = async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var broken = false;
    function paint() {
      var words = v.mnemonic.split(/\s+/);
      var tiles = words.map(function (w, i) {
        var isLastBad = broken && i === words.length - 1;
        var show = isLastBad ? (w === "abandon" ? "ability" : "abandon") : w;
        return '<span class="v3-word-tile' + (isLastBad ? " is-bad" : "") + '">' + (i + 1) + ". " + esc(show) + "</span>";
      }).join("");
      var addr = (v.derived && v.derived.bip84_p2wpkh) || "—";
      el.innerHTML =
        '<h3>Lab: Mint &amp; Break Checksum</h3>' +
        '<div class="v3-sim-row">' +
        '<button type="button" class="btn btn-sm" id="s1Mint">Mint new 12w</button>' +
        '<button type="button" class="btn secondary btn-sm" id="s1Break">' + (broken ? "Restore word #12" : "Break word #12") + '</button>' +
        '</div>' +
        '<div class="v3-word-grid">' + tiles + '</div>' +
        '<div class="v3-box ' + (broken ? "is-bad" : "is-ok") + '">' +
        '<strong>Checksum:</strong> ' + (broken ? "INVALID — 12th word checksum mismatch!" : "VALID BIP-39") +
        '<br/><strong>BIP-84 Receive:</strong> <code>' + esc(broken ? "Refused until valid" : addr) + '</code></div>';
      el.querySelector("#s1Mint").addEventListener("click", async function () {
        broken = false;
        v.mnemonic = "";
        await global.V3State.ensurePracticeVault(12);
        paint();
        done();
      });
      el.querySelector("#s1Break").addEventListener("click", function () {
        broken = !broken;
        paint();
        done();
      });
    }
    paint();
  };

  // World 1: UC2 (Paper Backup vs Photo Leak Lab)
  registry[2] = function (el, done) {
    var MEDIA = [
      { id: "paper", label: "Handwritten Paper (Offline)", ok: true, msg: "Zero digital copies. Only physical access can read it." },
      { id: "photo", label: "Phone Photo / Screenshot", ok: false, msg: "LEAK: Auto-synced to iCloud/Google Photos & readable by apps." },
      { id: "notes", label: "Cloud Notes App", ok: false, msg: "LEAK: Stored on third-party servers & synced across devices." },
      { id: "steel", label: "Stamped Steel Plate", ok: true, msg: "Zero digital copies + survives 800°C house fire & water." }
    ];
    el.innerHTML = '<h3>Lab: Audit Backup Media</h3><div class="v3-sim-row">' +
      MEDIA.map(function (m) {
        return '<button type="button" class="btn secondary btn-sm" data-media="' + m.id + '">' + esc(m.label) + '</button>';
      }).join("") + '</div><div id="s2Out" class="v3-box">Pick a backup medium to inspect its leak vectors.</div>';
    el.querySelectorAll("[data-media]").forEach(function (b) {
      b.addEventListener("click", function () {
        var m = MEDIA.find(function (x) { return x.id === b.getAttribute("data-media"); });
        var out = el.querySelector("#s2Out");
        out.className = "v3-box " + (m.ok ? "is-ok" : "is-bad");
        out.textContent = m.msg;
        done();
      });
    });
  };

  // World 1: UC16 (Blind Paper Recall Drill)
  registry[16] = async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var words = v.mnemonic.split(/\s+/);
    var blanks = [2, 6, 10];
    var targetAddr = v.derived.bip84_p2wpkh;
    el.innerHTML =
      '<h3>Lab: Blind Paper Recall</h3>' +
      '<p class="sub">Target address: <code>' + esc(targetAddr) + '</code></p>' +
      '<p class="sub">Fill the 3 blanked words (hint: <code>' + esc(words[blanks[0]]) + '</code>, <code>' + esc(words[blanks[1]]) + '</code>, <code>' + esc(words[blanks[2]]) + '</code>):</p>' +
      '<div class="v3-sim-row">' +
      blanks.map(function (idx, i) {
        return '<label>#' + (idx + 1) + ' <input type="text" class="v3-cmd-input" data-recall="' + i + '" autocomplete="off" /></label>';
      }).join("") +
      '<button type="button" class="btn btn-sm" id="s16Verify">Verify Restore</button></div>' +
      '<div id="s16Out" class="v3-box">Enter the 3 words and verify exact address match.</div>';
    el.querySelector("#s16Verify").addEventListener("click", async function () {
      var copy = words.slice();
      el.querySelectorAll("[data-recall]").forEach(function (inp, i) {
        copy[blanks[i]] = String(inp.value || "").trim().toLowerCase();
      });
      var candidate = copy.join(" ");
      var out = el.querySelector("#s16Out");
      if (!(await global.BIP39Lab.validateMnemonic(candidate))) {
        out.className = "v3-box is-bad";
        out.textContent = "Checksum invalid—check spelling.";
        return;
      }
      var res = await global.BIP39Lab.deriveAddresses(candidate, v.passphrase, { count: 1 });
      if (res.bip84_p2wpkh === targetAddr) {
        out.className = "v3-box is-ok";
        out.textContent = "Exact match! Restored address " + res.bip84_p2wpkh + " equals target.";
        done();
      } else {
        out.className = "v3-box is-bad";
        out.textContent = "Valid words, wrong address.";
      }
    });
  };

  // World 2: UC3 (Passphrase Vault Splitter)
  registry[3] = async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    el.innerHTML =
      '<h3>Lab: 25th-Word Passphrase Splitter</h3>' +
      '<div class="v3-sim-row"><label>Test Passphrase <input type="text" id="s3Pp" value="satoshi-vault" class="v3-cmd-input" /></label>' +
      '<button type="button" class="btn btn-sm" id="s3Run">Derive 3 Vaults</button></div>' +
      '<div id="s3Grid" class="v3-col-3"></div>';
    async function run() {
      var pp = el.querySelector("#s3Pp").value || "satoshi-vault";
      var typo = pp.length > 1 ? pp[0].toUpperCase() + pp.slice(1) : pp + "1";
      if (typo === pp) typo = pp + "!";
      var r0 = await global.BIP39Lab.deriveAddresses(v.mnemonic, "", { count: 1 });
      var r1 = await global.BIP39Lab.deriveAddresses(v.mnemonic, pp, { count: 1 });
      var r2 = await global.BIP39Lab.deriveAddresses(v.mnemonic, typo, { count: 1 });
      el.querySelector("#s3Grid").innerHTML =
        '<div class="v3-box"><strong>Empty ("")</strong><br/><code>' + esc(r0.bip84_p2wpkh) + '</code></div>' +
        '<div class="v3-box is-ok"><strong>Intended ("' + esc(pp) + '")</strong><br/><code>' + esc(r1.bip84_p2wpkh) + '</code></div>' +
        '<div class="v3-box is-warn"><strong>1-Char Typo ("' + esc(typo) + '")</strong><br/><code>' + esc(r2.bip84_p2wpkh) + '</code></div>';
      done();
    }
    el.querySelector("#s3Run").addEventListener("click", run);
    run();
  };

  // World 2: UC14 (Entropy Tug-of-War)
  registry[14] = function (el, done) {
    el.innerHTML = '<h3>Lab: Entropy Tug-of-War</h3><div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" data-ent="human">Human pattern ("abandon…")</button>' +
      '<button type="button" class="btn secondary btn-sm" data-ent="5dice">5 Dice (~13 bits)</button>' +
      '<button type="button" class="btn btn-sm" data-ent="csprng">128-bit CSPRNG (99+ dice)</button>' +
      '</div><div id="s14Out" class="v3-box">Choose an entropy source to test crack resistance.</div>';
    el.querySelectorAll("[data-ent]").forEach(function (b) {
      b.addEventListener("click", function () {
        var mode = b.getAttribute("data-ent");
        var out = el.querySelector("#s14Out");
        if (mode === "human") {
          var bytes = new Uint8Array(16);
          out.className = "v3-box is-bad";
          out.innerHTML = "<strong>~0 bits real entropy!</strong><br/><code>" + esc(global.BIP39Lab.mnemonicFromEntropyBytes(bytes)) + "</code><br/>Cracked in milliseconds by any sweeper bot.";
        } else if (mode === "5dice") {
          out.className = "v3-box is-bad";
          out.textContent = "5 dice = ~12.9 bits (7,776 combos). Cracked in < 1 second.";
        } else {
          var rnd = new Uint8Array(16);
          crypto.getRandomValues(rnd);
          out.className = "v3-box is-ok";
          out.innerHTML = "<strong>128 bits CSPRNG:</strong> 3.4 × 10^38 possibilities.<br/><code>" + esc(global.BIP39Lab.mnemonicFromEntropyBytes(rnd)) + "</code>";
        }
        done();
      });
    });
  };

  // World 2: UC15 (Hardware + Passphrase 2FA Matrix)
  registry[15] = function (el, done) {
    var CASES = [
      { id: "plate", label: "Thief steals Metal Plate (no passphrase)", cls: "is-ok", msg: "SAFE: Thief only sees empty decoy/default wallet." },
      { id: "pp", label: "Attacker learns Passphrase (no metal plate)", cls: "is-ok", msg: "SAFE: Passphrase alone cannot derive your seed." },
      { id: "lostpp", label: "You forget Passphrase (have metal plate)", cls: "is-bad", msg: "PERMANENT LOSS: No password reset exists in BIP-39." }
    ];
    el.innerHTML = '<h3>Lab: 2FA Separation Matrix</h3><div class="v3-sim-row">' +
      CASES.map(function (c) { return '<button type="button" class="btn secondary btn-sm" data-2fa="' + c.id + '">' + esc(c.label) + '</button>'; }).join("") +
      '</div><div id="s15Out" class="v3-box">Simulate a breach or loss event.</div>';
    el.querySelectorAll("[data-2fa]").forEach(function (b) {
      b.addEventListener("click", function () {
        var c = CASES.find(function (x) { return x.id === b.getAttribute("data-2fa"); });
        var out = el.querySelector("#s15Out");
        out.className = "v3-box " + c.cls;
        out.textContent = c.msg;
        done();
      });
    });
  };

  // World 2: UC20 (Fire / Flood / Acid Material Stress Lab)
  registry[20] = function (el, done) {
    var MATS = [
      { id: "paper", name: "Paper", fire: "Destroyed at 233°C", flood: "Ink bleeds", ok: false },
      { id: "lam", name: "Laminated Paper", fire: "Plastic melts onto words", flood: "Waterproof if sealed", ok: false },
      { id: "alu", name: "Aluminum", fire: "Melts at 660°C (house fire ~800°C)", flood: "Corrodes in salt water", ok: false },
      { id: "steel", name: "304 Stainless Steel", fire: "Survives 1400°C+", flood: "Corrosion resistant", ok: true }
    ];
    el.innerHTML = '<h3>Lab: Physical Material Stress Test</h3><div class="v3-sim-row">' +
      MATS.map(function (m) { return '<button type="button" class="btn secondary btn-sm" data-mat="' + m.id + '">' + esc(m.name) + '</button>'; }).join("") +
      '</div><div id="s20Out" class="v3-box">Select a material to test against 800°C Fire &amp; Flood.</div>';
    el.querySelectorAll("[data-mat]").forEach(function (b) {
      b.addEventListener("click", function () {
        var m = MATS.find(function (x) { return x.id === b.getAttribute("data-mat"); });
        var out = el.querySelector("#s20Out");
        out.className = "v3-box " + (m.ok ? "is-ok" : "is-bad");
        out.textContent = m.name + " — Fire: " + m.fire + " | Flood: " + m.flood;
        done();
      });
    });
  };

  // World 2: UC22 (Firmware SHA-256 Tamper Diff)
  registry[22] = function (el, done) {
    var good = "8f4e2a91c0b7d3e15509a4c2f18b7e66a10d9c8e7b6a5f4d3c2b1a0987654321";
    var bad =  "8f4e2a91c0b7d3e15509a4c2f18b7e66a10d9c8e7b6a5f4d3c2b1a098765432f";
    el.innerHTML =
      '<h3>Lab: Firmware SHA-256 Tamper Check</h3>' +
      '<div class="v3-box"><strong>Official Release Hash:</strong><br/><code>' + good + '</code></div>' +
      '<div class="v3-box"><strong>Downloaded Binary Hash:</strong><br/><code>' + bad + '</code></div>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s22Flash">Flash Anyway</button>' +
      '<button type="button" class="btn btn-sm" id="s22Reject">Reject &amp; Re-download</button>' +
      '</div><div id="s22Out" class="v3-box">Compare the last character!</div>';
    el.querySelector("#s22Flash").addEventListener("click", function () {
      var o = el.querySelector("#s22Out"); o.className = "v3-box is-bad"; o.textContent = "COMPROMISED: 1-byte tamper in firmware!";
    });
    el.querySelector("#s22Reject").addEventListener("click", function () {
      var o = el.querySelector("#s22Out"); o.className = "v3-box is-ok"; o.textContent = "SAFE: Tampered binary rejected before flashing."; done();
    });
  };

  // World 3: UC4 (Derivation Path Explorer)
  registry[4] = async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    el.innerHTML =
      '<h3>Lab: HD Path Folder Explorer</h3>' +
      '<div class="v3-sim-row">' +
      '<label>Purpose <select id="s4Purp"><option value="84">84 (Native SegWit bc1q)</option><option value="86">86 (Taproot bc1p)</option><option value="49">49 (Nested 3…)</option><option value="44">44 (Legacy 1…)</option></select></label>' +
      '<label>Account <input type="number" id="s4Acct" min="0" max="5" value="0" /></label>' +
      '<label>Index <input type="number" id="s4Idx" min="0" max="10" value="0" /></label>' +
      '</div><div id="s4Out" class="v3-box"></div>';
    async function update() {
      var p = Number(el.querySelector("#s4Purp").value);
      var a = Number(el.querySelector("#s4Acct").value) || 0;
      var i = Number(el.querySelector("#s4Idx").value) || 0;
      var r = await global.BIP39Lab.deriveAddresses(v.mnemonic, v.passphrase, { account: a, count: i + 1 });
      var row = r.rows[i];
      var addr = p === 86 ? row.bip86_p2tr : p === 49 ? row.bip49_p2sh_p2wpkh : p === 44 ? row.bip44_p2pkh : row.bip84_p2wpkh;
      el.querySelector("#s4Out").innerHTML = '<strong>Path:</strong> <code>' + esc(global.BIP39Lab.formatPath(p, "main", a, 0, i)) + '</code><br/><strong>Address:</strong> <code>' + esc(addr) + '</code>';
      done();
    }
    el.querySelectorAll("select, input").forEach(function (inp) { inp.addEventListener("change", update); });
    update();
  };

  // World 3: UC5 (Watch-Only Binoculars)
  registry[5] = async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var wo = await global.BIP39Lab.exportWatchOnly(v.mnemonic, v.passphrase, { account: 0 });
    var zpub = wo.keys.find(function (k) { return k.purpose === 84; }).key;
    el.innerHTML =
      '<h3>Lab: Watch-Only Binoculars</h3>' +
      '<div class="v3-box"><strong>BIP-84 Account zpub (public only):</strong><br/><code>' + esc(zpub) + '</code></div>' +
      '<div class="v3-sim-row"><button type="button" class="btn secondary btn-sm" id="s5Spend">Attempt Spend from Watch-Only</button></div>' +
      '<div id="s5Out" class="v3-box">Watch-only monitors balances without private keys.</div>';
    el.querySelector("#s5Spend").addEventListener("click", function () {
      var o = el.querySelector("#s5Out");
      o.className = "v3-box is-ok";
      o.textContent = "Blocked: zpub has zero private keys—cannot sign transactions.";
      done();
    });
  };

  // World 3: UC9 (Chain-Camera Privacy Simulator)
  registry[9] = function (el, done) {
    el.innerHTML =
      '<h3>Lab: Chain-Camera Privacy</h3>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn btn-sm" id="s9One">Share 1 Invoice Address</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s9Zpub">Share Account zpub</button>' +
      '</div><div id="s9Out" class="v3-box">Compare what a third-party observer sees.</div>';
    el.querySelector("#s9One").addEventListener("click", function () {
      var o = el.querySelector("#s9Out"); o.className = "v3-box is-ok";
      o.textContent = "Observer sees: 1 address (0.01 BTC). Rest of your wallet remains private.";
      done();
    });
    el.querySelector("#s9Zpub").addEventListener("click", function () {
      var o = el.querySelector("#s9Out"); o.className = "v3-box is-bad";
      o.textContent = "PRIVACY LEAK: Observer derives all 20+ past & future addresses and total net worth!";
      done();
    });
  };

  // World 3: UC19 (10s Address-Poisoning Spotter)
  registry[19] = async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var real = v.derived.bip84_p2wpkh;
    var spoof = real.slice(0, 8) + "xxxxxx" + real.slice(14, -6) + real.slice(-6);
    el.innerHTML =
      '<h3>Lab: Spot the Poisoned Address</h3>' +
      '<p class="sub">Intended: <code>' + esc(real) + '</code></p>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s19Spoof"><code>' + esc(spoof) + '</code></button>' +
      '<button type="button" class="btn secondary btn-sm" id="s19Real"><code>' + esc(real) + '</code></button>' +
      '</div><div id="s19Out" class="v3-box">Click the authentic address (check the middle!).</div>';
    el.querySelector("#s19Spoof").addEventListener("click", function () {
      var o = el.querySelector("#s19Out"); o.className = "v3-box is-bad"; o.textContent = "TRAPPED! First/last chars matched, middle was spoofed.";
    });
    el.querySelector("#s19Real").addEventListener("click", function () {
      var o = el.querySelector("#s19Out"); o.className = "v3-box is-ok"; o.textContent = "Caught it! Full middle verification saved the funds."; done();
    });
  };

  // World 3: UC25 (Reusable Payment Codes)
  registry[25] = function (el, done) {
    el.innerHTML =
      '<h3>Lab: Static Address vs Silent Payments</h3>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s25Static">Static bc1q Donation</button>' +
      '<button type="button" class="btn btn-sm" id="s25Silent">Silent Payments (sp1…)</button>' +
      '</div><div id="s25Out" class="v3-box">Compare donor privacy.</div>';
    el.querySelector("#s25Static").addEventListener("click", function () {
      var o = el.querySelector("#s25Out"); o.className = "v3-box is-bad";
      o.textContent = "All 50 donors hit the exact same bc1q address—total balance & donor list are public.";
      done();
    });
    el.querySelector("#s25Silent").addEventListener("click", function () {
      var o = el.querySelector("#s25Out"); o.className = "v3-box is-ok";
      o.textContent = "Each donor derives a unique one-time address on-chain; zero public linkage.";
      done();
    });
  };

  // World 4: UC11, UC12, UC13, UC17 (Custody Spectrum & Threat-Attack Deck)
  function custodyDeck(el, done, focusTitle) {
    el.innerHTML =
      '<h3>Lab: ' + esc(focusTitle) + '</h3>' +
      '<div class="v3-sim-row">' +
      '<label>Tier <select id="sCustTier"><option value="exchange">Exchange IOU</option><option value="hot">Hot Phone Wallet</option><option value="hw">Hardware Signer</option><option value="ms">2-of-3 Multisig</option></select></label>' +
      '<button type="button" class="btn secondary btn-sm" data-atk="freeze">Exchange Freeze</button>' +
      '<button type="button" class="btn secondary btn-sm" data-atk="spy">Phone Spyware</button>' +
      '<button type="button" class="btn secondary btn-sm" data-atk="burglar">Home Burglary</button>' +
      '</div><div id="sCustOut" class="v3-box">Pick a custody tier and fire an attack.</div>';
    el.querySelectorAll("[data-atk]").forEach(function (b) {
      b.addEventListener("click", function () {
        var tier = el.querySelector("#sCustTier").value;
        var atk = b.getAttribute("data-atk");
        var out = el.querySelector("#sCustOut");
        var bad = (tier === "exchange" && atk === "freeze") || (tier === "hot" && atk === "spy") || (tier === "hw" && atk === "burglar");
        out.className = "v3-box " + (bad ? "is-bad" : "is-ok");
        out.textContent = bad
          ? "BREACH: " + tier.toUpperCase() + " failed against " + atk + "!"
          : "SURVIVED: " + tier.toUpperCase() + " resisted " + atk + ".";
        global.V3State.updateBlueprint({
          tier: tier === "ms" ? "250k-multisig" : "10k-hardware",
          quorum: tier === "ms" ? "2-of-3 multisig" : "1-of-1 + passphrase"
        });
        done();
      });
    });
  }

  registry[11] = function (el, done) { custodyDeck(el, done, "Exchange IOU vs Self-Custody"); };
  registry[12] = function (el, done) { custodyDeck(el, done, "Hot Phone vs Hardware Signer"); };
  registry[13] = function (el, done) { custodyDeck(el, done, "Tiered Custody Portfolio"); };
  registry[17] = function (el, done) { custodyDeck(el, done, "Upgrade Single-Sig to Quorum"); };

  global.V3Sims = {
    register: function (id, fn) { registry[id] = fn; },
    mount: function (id, el, onDone) {
      var fn = registry[id];
      if (!fn) {
        el.innerHTML = "<p>Simulator not found for UC" + id + "</p>";
        return;
      }
      fn(el, onDone || function () {});
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
