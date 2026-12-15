/**
 * bip39lab V3 Simulators — Worlds 1–4 (17 Deep Interactive Labs)
 * Zero inline style attributes (strict style-src 'self' CSP).
 */
(function (global) {
  "use strict";

  var registry = {};

  function esc(s) {
    return global.V3Stage ? global.V3Stage.esc(s) : String(s == null ? "" : s);
  }

  // World 1: UC1 (First Vault & Click-Any-Word Checksum Catcher, 12..24 words)
  registry[1] = async function (el, done) {
    var S = global.V3State;
    var v = await S.ensurePracticeVault(S.getVault().wordCount);
    var brokenIdx = -1;

    function paint() {
      var words = v.mnemonic.split(/\s+/);
      var wcBtns = S.WORD_COUNTS.map(function (n) {
        return '<button type="button" class="v3-seg-btn' + (v.wordCount === n ? " active" : "") + '" data-s1-wc="' + n + '">' + n + 'w</button>';
      }).join("");
      var tiles = words.map(function (w, i) {
        var isBad = i === brokenIdx;
        var show = isBad ? (w === "abandon" ? "ability" : "abandon") : w;
        return '<button type="button" class="v3-word-tile v3-word-tile-btn' + (isBad ? " is-bad" : "") + '" data-s1-word="' + i + '">' + (i + 1) + ". " + esc(show) + "</button>";
      }).join("");
      var addr = (v.derived && v.derived.bip84_p2wpkh) || "—";
      el.innerHTML =
        '<h3>Lab: Mint (12–24 Words) &amp; Break Checksum</h3>' +
        '<div class="v3-seg-row">' + wcBtns + '</div>' +
        '<div class="v3-sim-row">' +
        '<button type="button" class="btn btn-sm" id="s1Mint">Mint ' + v.wordCount + 'w</button>' +
        '<button type="button" class="btn secondary btn-sm" id="s1Break">' + (brokenIdx >= 0 ? "Restore word #" + (brokenIdx + 1) : "Break word #" + words.length) + '</button>' +
        '</div>' +
        '<p class="sub">Click any word tile to mutate it and test the SHA-256 checksum:</p>' +
        '<div class="v3-word-grid">' + tiles + '</div>' +
        '<div class="v3-box ' + (brokenIdx >= 0 ? "is-bad" : "is-ok") + '">' +
        '<strong>Checksum:</strong> ' + (brokenIdx >= 0 ? "INVALID — word #" + (brokenIdx + 1) + " breaks checksum!" : "VALID BIP-39 (" + v.wordCount + "w / " + S.WORD_BITS[v.wordCount] + "b)") +
        '<br/><strong>BIP-84 Receive:</strong> <code>' + esc(brokenIdx >= 0 ? "Refused until valid" : addr) + '</code></div>';

      el.querySelectorAll("[data-s1-wc]").forEach(function (b) {
        b.addEventListener("click", async function () {
          brokenIdx = -1;
          await S.mintVault(Number(b.getAttribute("data-s1-wc")));
          paint();
          done();
        });
      });
      el.querySelector("#s1Mint").addEventListener("click", async function () {
        brokenIdx = -1;
        await S.mintVault(v.wordCount);
        paint();
        done();
      });
      el.querySelector("#s1Break").addEventListener("click", function () {
        brokenIdx = brokenIdx >= 0 ? -1 : words.length - 1;
        paint();
        done();
      });
      el.querySelectorAll("[data-s1-word]").forEach(function (b) {
        b.addEventListener("click", function () {
          var idx = Number(b.getAttribute("data-s1-word"));
          brokenIdx = brokenIdx === idx ? -1 : idx;
          paint();
          done();
        });
      });
    }
    paint();
  };

  // World 1: UC2 (Paper Backup Card + Leak Audit)
  registry[2] = async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var MEDIA = [
      { id: "paper", label: "Handwritten Paper", ok: true, msg: "Zero digital copies. Only physical access can read it." },
      { id: "photo", label: "Phone Photo", ok: false, msg: "LEAK: Auto-synced to iCloud/Google Photos & readable by apps." },
      { id: "notes", label: "Cloud Notes", ok: false, msg: "LEAK: Stored on third-party servers & synced across devices." },
      { id: "steel", label: "Stamped Steel", ok: true, msg: "Zero digital copies + survives 800°C house fire & water." }
    ];
    el.innerHTML =
      '<h3>Lab: Backup Card &amp; Leak Audit</h3>' +
      '<div class="v3-sim-row">' +
      MEDIA.map(function (m) { return '<button type="button" class="btn secondary btn-sm" data-media="' + m.id + '">' + esc(m.label) + '</button>'; }).join("") +
      '<button type="button" class="btn btn-sm" id="s2Print">Print Offline Card</button>' +
      '</div><div id="s2Out" class="v3-box">Audit a backup medium or print a blank practice card.</div>';
    el.querySelectorAll("[data-media]").forEach(function (b) {
      b.addEventListener("click", function () {
        var m = MEDIA.find(function (x) { return x.id === b.getAttribute("data-media"); });
        var out = el.querySelector("#s2Out");
        out.className = "v3-box " + (m.ok ? "is-ok" : "is-bad");
        out.textContent = m.msg;
        done();
      });
    });
    el.querySelector("#s2Print").addEventListener("click", function () {
      var pc = document.getElementById("v3PrintCard");
      if (pc) {
        pc.innerHTML = "<h1>BIP-39 Practice Card</h1><ol>" + v.mnemonic.split(/\s+/).map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ol>";
      }
      global.print();
      done();
    });
  };

  // World 1: UC16 (Blind Paper Recall Drill with Wordlist Typo Check)
  registry[16] = async function (el, done) {
    var S = global.V3State;
    var v = await S.ensurePracticeVault(S.getVault().wordCount);
    var words = v.mnemonic.split(/\s+/);
    var blanks = [1, Math.floor(words.length / 2), words.length - 1];
    var targetAddr = v.derived.bip84_p2wpkh;
    el.innerHTML =
      '<h3>Lab: Blind Paper Recall (' + words.length + 'w)</h3>' +
      '<p class="sub">Target address: <code>' + esc(targetAddr) + '</code></p>' +
      '<p class="sub">Fill the 3 blanked words (notes: <code>' + esc(words[blanks[0]]) + '</code>, <code>' + esc(words[blanks[1]]) + '</code>, <code>' + esc(words[blanks[2]]) + '</code>):</p>' +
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
      var unk = S.unknownWords(candidate);
      var out = el.querySelector("#s16Out");
      if (unk.length) {
        out.className = "v3-box is-bad";
        out.textContent = "Not in BIP-39 wordlist: " + unk.join(", ");
        return;
      }
      if (!(await global.BIP39Lab.validateMnemonic(candidate))) {
        out.className = "v3-box is-bad";
        out.textContent = "Checksum invalid—check word order or spelling.";
        return;
      }
      var res = await global.BIP39Lab.deriveAddresses(candidate, v.passphrase, { network: v.network, count: 1 });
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

  // World 2: UC3 (Passphrase Vault Splitter + Bit Estimator)
  registry[3] = async function (el, done) {
    var S = global.V3State;
    var v = await S.ensurePracticeVault(12);
    el.innerHTML =
      '<h3>Lab: 25th-Word Passphrase Splitter</h3>' +
      '<div class="v3-sim-row"><label>Test Passphrase <input type="text" id="s3Pp" value="satoshi-vault" class="v3-cmd-input" /></label>' +
      '<button type="button" class="btn btn-sm" id="s3Run">Derive 3 Vaults</button></div>' +
      '<div id="s3Grid" class="v3-col-3"></div>';
    async function run() {
      var pp = el.querySelector("#s3Pp").value || "satoshi-vault";
      var typo = pp.length > 1 ? pp[0].toUpperCase() + pp.slice(1) : pp + "1";
      if (typo === pp) typo = pp + "!";
      var r0 = await global.BIP39Lab.deriveAddresses(v.mnemonic, "", { network: v.network, count: 1 });
      var r1 = await global.BIP39Lab.deriveAddresses(v.mnemonic, pp, { network: v.network, count: 1 });
      var r2 = await global.BIP39Lab.deriveAddresses(v.mnemonic, typo, { network: v.network, count: 1 });
      el.querySelector("#s3Grid").innerHTML =
        '<div class="v3-box"><strong>Empty (0b)</strong><br/><code>' + esc(r0.bip84_p2wpkh) + '</code></div>' +
        '<div class="v3-box is-ok"><strong>Intended (' + S.estimatePassphraseBits(pp) + 'b)</strong><br/><code>' + esc(r1.bip84_p2wpkh) + '</code></div>' +
        '<div class="v3-box is-warn"><strong>1-Char Typo ("' + esc(typo) + '")</strong><br/><code>' + esc(r2.bip84_p2wpkh) + '</code></div>';
      done();
    }
    el.querySelector("#s3Run").addEventListener("click", run);
    run();
  };

  // World 2: UC14 (Real Dice & Coin Entropy Pad)
  registry[14] = function (el, done) {
    var rolls = 0;
    var coins = 0;
    el.innerHTML =
      '<h3>Lab: Live Dice &amp; Coin Entropy Pad</h3>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s14Human">Human Pattern (0b)</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s14D5">+5 d6 (~13b)</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s14D50">+50 d6 (~129b)</button>' +
      '<button type="button" class="btn btn-sm" id="s14C128">+128 Coins (128b)</button>' +
      '</div>' +
      '<div class="v3-prog-track"><div class="v3-prog-fill" id="s14Fill"></div></div>' +
      '<div id="s14Out" class="v3-box">Roll dice or flip coins to reach >=128 bits.</div>';

    function paint(msg, ok) {
      var bits = Math.round(rolls * 2.585 + coins);
      el.querySelector("#s14Fill").style.width = Math.min(100, Math.round((bits / 256) * 100)) + "%";
      var o = el.querySelector("#s14Out");
      o.className = "v3-box " + (ok ? "is-ok" : "is-bad");
      o.innerHTML = msg + " (" + bits + " bits total)";
      done();
    }
    el.querySelector("#s14Human").addEventListener("click", function () {
      rolls = 0; coins = 0;
      paint("<strong>WEAK:</strong> <code>" + esc(global.BIP39Lab.mnemonicFromEntropyBytes(new Uint8Array(16))) + "</code>", false);
    });
    el.querySelector("#s14D5").addEventListener("click", function () {
      rolls += 5;
      paint("5 dice rolls (~13 bits) — easily brute-forced", rolls * 2.585 + coins >= 128);
    });
    el.querySelector("#s14D50").addEventListener("click", function () {
      rolls += 50;
      var rnd = new Uint8Array(16); crypto.getRandomValues(rnd);
      paint("<strong>STRONG:</strong> <code>" + esc(global.BIP39Lab.mnemonicFromEntropyBytes(rnd)) + "</code>", true);
    });
    el.querySelector("#s14C128").addEventListener("click", function () {
      coins += 128;
      var rnd = new Uint8Array(16); crypto.getRandomValues(rnd);
      paint("<strong>STRONG:</strong> <code>" + esc(global.BIP39Lab.mnemonicFromEntropyBytes(rnd)) + "</code>", true);
    });
  };

  // World 2: UC15 (Pad Then a 25th Word)
  registry[15] = function (el, done) {
    var baseBits = 13;
    el.innerHTML =
      '<h3>Lab: Roll Strong Pad First, Then 25th Word</h3>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s15Weak">Base: 5 Dice (13b)</button>' +
      '<button type="button" class="btn btn-sm" id="s15Strong">Base: 50 Dice (129b)</button>' +
      '<label>25th Word <input type="text" id="s15Pp" value="my-secret-25th" class="v3-cmd-input" /></label>' +
      '</div><div id="s15Out" class="v3-box">Test whether a passphrase can rescue a weak base seed.</div>';
    function evalStack() {
      var pp = el.querySelector("#s15Pp").value;
      var ppBits = global.V3State.estimatePassphraseBits(pp);
      var o = el.querySelector("#s15Out");
      o.className = "v3-box " + (baseBits >= 128 ? "is-ok" : "is-bad");
      o.textContent = baseBits < 128
        ? "UNSAFE BASE (" + baseBits + "b + " + ppBits + "b passphrase): Attacker brute-forces the 13-bit base first!"
        : "SAFE (" + baseBits + "b base + " + ppBits + "b passphrase): Strong base + 2FA separation.";
      done();
    }
    el.querySelector("#s15Weak").addEventListener("click", function () { baseBits = 13; evalStack(); });
    el.querySelector("#s15Strong").addEventListener("click", function () { baseBits = 129; evalStack(); });
    el.querySelector("#s15Pp").addEventListener("input", evalStack);
    evalStack();
  };

  // World 2: UC20 (Metal Backup & Interactive 4-Letter BIP-39 Stamper)
  registry[20] = async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var words = v.mnemonic.split(/\s+/);
    var cells = words.map(function (w, i) {
      var p4 = w.length <= 4 ? w : w.slice(0, 4);
      return '<div class="v3-metal-cell">#' + (i + 1) + ' <strong>' + esc(p4.toUpperCase()) + '</strong></div>';
    }).join("");
    el.innerHTML =
      '<h3>Lab: Fireproof Metals &amp; 4-Letter Plate Stamper</h3>' +
      '<div class="v3-metal-plate">' + cells + '</div>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s20Alu">Test Aluminum (660°C)</button>' +
      '<button type="button" class="btn btn-sm" id="s20Steel">Test 304 Steel (1400°C)</button>' +
      '</div><div id="s20Out" class="v3-box">First 4 letters uniquely identify every BIP-39 word.</div>';
    el.querySelector("#s20Alu").addEventListener("click", function () {
      var o = el.querySelector("#s20Out"); o.className = "v3-box is-bad";
      o.textContent = "MELTED: House fires reach ~800°C, melting aluminum at 660°C."; done();
    });
    el.querySelector("#s20Steel").addEventListener("click", function () {
      var o = el.querySelector("#s20Out"); o.className = "v3-box is-ok";
      o.textContent = "SURVIVED: 304 Stainless Steel (1400°C+) preserves all " + words.length + " 4-letter stamps."; done();
    });
  };

  // World 2: UC22 (Hardware Ceremony & Firmware Hash Diff)
  registry[22] = function (el, done) {
    var good = "8f4e2a91c0b7d3e15509a4c2f18b7e66a10d9c8e7b6a5f4d3c2b1a0987654321";
    var bad =  "8f4e2a91c0b7d3e15509a4c2f18b7e66a10d9c8e7b6a5f4d3c2b1a098765432f";
    el.innerHTML =
      '<h3>Lab: Hardware Ceremony &amp; Firmware Hash</h3>' +
      '<div class="v3-box"><strong>Official SHA-256:</strong> <code>' + good + '</code><br/><strong>Downloaded:</strong> <code>' + bad + '</code></div>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s22Laptop">Type Seed into Laptop</button>' +
      '<button type="button" class="btn btn-sm" id="s22Reject">Reject Tampered Hash &amp; Keep Seed On-Device</button>' +
      '</div><div id="s22Out" class="v3-box">Verify firmware before generating keys.</div>';
    el.querySelector("#s22Laptop").addEventListener("click", function () {
      var o = el.querySelector("#s22Out"); o.className = "v3-box is-bad"; o.textContent = "COMPROMISED: Typing a hardware seed into a laptop turns cold into hot!";
    });
    el.querySelector("#s22Reject").addEventListener("click", function () {
      var o = el.querySelector("#s22Out"); o.className = "v3-box is-ok"; o.textContent = "SAFE: Tampered binary rejected; seed stays on dedicated hardware."; done();
    });
  };

  // World 3: UC4 (Derivation Path Explorer)
  registry[4] = async function (el, done) {
    var S = global.V3State;
    var v = await S.ensurePracticeVault(S.getVault().wordCount);
    el.innerHTML =
      '<h3>Lab: HD Path Folder Explorer</h3>' +
      '<div class="v3-sim-row">' +
      '<label>Purpose <select id="s4Purp"><option value="84">84 (Native SegWit)</option><option value="86">86 (Taproot)</option><option value="49">49 (Nested)</option><option value="44">44 (Legacy)</option></select></label>' +
      '<label>Network <select id="s4Net"><option value="test"' + (v.network === "test" ? " selected" : "") + '>Testnet (tb1…)</option><option value="main"' + (v.network === "main" ? " selected" : "") + '>Mainnet (bc1…)</option></select></label>' +
      '<label>Account <input type="number" id="s4Acct" min="0" max="5" value="' + v.account + '" /></label>' +
      '<label>Change <select id="s4Chg"><option value="0"' + (v.change === 0 ? " selected" : "") + '>0 Receive</option><option value="1"' + (v.change === 1 ? " selected" : "") + '>1 Change</option></select></label>' +
      '<label>Index <input type="number" id="s4Idx" min="0" max="10" value="' + v.index + '" /></label>' +
      '</div><div id="s4Out" class="v3-box"></div>';
    async function update() {
      var p = Number(el.querySelector("#s4Purp").value);
      var net = el.querySelector("#s4Net").value;
      var a = Number(el.querySelector("#s4Acct").value) || 0;
      var chg = Number(el.querySelector("#s4Chg").value) === 1 ? 1 : 0;
      var i = Number(el.querySelector("#s4Idx").value) || 0;
      var addrType = "bip" + p;
      await S.updateVaultOptions({ network: net, account: a, change: chg, index: i, addrType: addrType });
      var r = await global.BIP39Lab.deriveAddresses(v.mnemonic, v.passphrase, { network: net, account: a, change: chg, count: i + 1 });
      var row = r.rows[i];
      var addr = p === 86 ? row.bip86_p2tr : p === 49 ? row.bip49_p2sh_p2wpkh : p === 44 ? row.bip44_p2pkh : row.bip84_p2wpkh;
      el.querySelector("#s4Out").innerHTML = '<strong>Path:</strong> <code>' + esc(global.BIP39Lab.formatPath(p, net, a, chg, i)) + '</code><br/><strong>Address:</strong> <code>' + esc(addr) + '</code>';
      done();
    }
    el.querySelectorAll("select, input").forEach(function (inp) { inp.addEventListener("change", update); });
    update();
  };

  // World 3: UC5 (Watch-Only Binoculars)
  registry[5] = async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var wo = await global.BIP39Lab.exportWatchOnly(v.mnemonic, v.passphrase, { network: v.network, account: 0 });
    var zpub = wo.keys.find(function (k) { return k.purpose === 84; }).key;
    el.innerHTML =
      '<h3>Lab: Watch-Only Binoculars</h3>' +
      '<div class="v3-box"><strong>BIP-84 Account Key (public only):</strong><br/><code>' + esc(zpub) + '</code></div>' +
      '<div class="v3-sim-row"><button type="button" class="btn secondary btn-sm" id="s5Spend">Attempt Spend from Watch-Only</button></div>' +
      '<div id="s5Out" class="v3-box">Watch-only monitors balances without private keys.</div>';
    el.querySelector("#s5Spend").addEventListener("click", function () {
      var o = el.querySelector("#s5Out"); o.className = "v3-box is-ok";
      o.textContent = "Blocked: zpub/xpub has zero private keys—cannot sign transactions."; done();
    });
  };

  // World 3: UC9 (xpub Privacy & 5 Future Addresses Leak)
  registry[9] = async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var r = await global.BIP39Lab.deriveAddresses(v.mnemonic, v.passphrase, { network: v.network, count: 5 });
    el.innerHTML =
      '<h3>Lab: xpub Privacy &amp; 5 Future Addresses</h3>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn btn-sm" id="s9One">Share 1 Invoice Address</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s9Zpub">Paste zpub in Support Chat</button>' +
      '</div><div id="s9Out" class="v3-box">Compare single-address vs zpub exposure.</div>';
    el.querySelector("#s9One").addEventListener("click", function () {
      var o = el.querySelector("#s9Out"); o.className = "v3-box is-ok";
      o.innerHTML = "Observer sees 1 address only: <code>" + esc(r.rows[0].bip84_p2wpkh) + "</code>"; done();
    });
    el.querySelector("#s9Zpub").addEventListener("click", function () {
      var o = el.querySelector("#s9Out"); o.className = "v3-box is-bad";
      o.innerHTML = "<strong>PRIVACY LEAK:</strong> Observer derives all 5 future addresses:<br/>" +
        r.rows.map(function (row) { return "<code>" + esc(row.bip84_p2wpkh) + "</code>"; }).join("<br/>");
      done();
    });
  };

  // World 3: UC19 (10s Live Countdown Address-Poisoning Spotter)
  registry[19] = async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var real = v.derived.bip84_p2wpkh;
    var spoof = real.slice(0, 8) + "xxxxxx" + real.slice(14, -6) + real.slice(-6);
    var secs = 10;
    el.innerHTML =
      '<h3>Lab: 10s Address-Poisoning Spotter (<span id="s19Timer">10</span>s)</h3>' +
      '<p class="sub">Intended: <code>' + esc(real) + '</code></p>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s19Spoof"><code>' + esc(spoof) + '</code></button>' +
      '<button type="button" class="btn secondary btn-sm" id="s19Real"><code>' + esc(real) + '</code></button>' +
      '</div><div id="s19Out" class="v3-box">Click the authentic address before time runs out!</div>';
    var timer = setInterval(function () {
      if (!document.body.contains(el)) { clearInterval(timer); return; }
      secs = Math.max(0, secs - 1);
      var tEl = el.querySelector("#s19Timer");
      if (tEl) tEl.textContent = String(secs);
      if (secs === 0) clearInterval(timer);
    }, 1000);
    el.querySelector("#s19Spoof").addEventListener("click", function () {
      clearInterval(timer);
      var o = el.querySelector("#s19Out"); o.className = "v3-box is-bad"; o.textContent = "TRAPPED! Prefix & suffix matched, middle was spoofed.";
    });
    el.querySelector("#s19Real").addEventListener("click", function () {
      clearInterval(timer);
      var o = el.querySelector("#s19Out"); o.className = "v3-box is-ok"; o.textContent = "Caught it with " + secs + "s left! Full middle verification saved the funds."; done();
    });
  };

  // World 3: UC25 (Silent Payments BIP-352 3-Donor Simulator)
  registry[25] = async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var r = await global.BIP39Lab.deriveAddresses(v.mnemonic, v.passphrase, { network: v.network, count: 3 });
    el.innerHTML =
      '<h3>Lab: Static Reuse vs Silent Payments (BIP-352)</h3>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s25Static">3 Donors -> Static Address</button>' +
      '<button type="button" class="btn btn-sm" id="s25Silent">3 Donors -> Silent Code (sp1…)</button>' +
      '</div><div id="s25Out" class="v3-box">Simulate 3 donors paying you.</div>';
    el.querySelector("#s25Static").addEventListener("click", function () {
      var o = el.querySelector("#s25Out"); o.className = "v3-box is-bad";
      o.innerHTML = "All 3 donors hit <code>" + esc(r.rows[0].bip84_p2wpkh) + "</code> — public balance & donor graph exposed."; done();
    });
    el.querySelector("#s25Silent").addEventListener("click", function () {
      var o = el.querySelector("#s25Out"); o.className = "v3-box is-ok";
      o.innerHTML = "3 unlinkable one-time outputs:<br/>" +
        r.rows.map(function (row, idx) { return "Donor " + (idx + 1) + ": <code>" + esc(row.bip86_p2tr) + "</code>"; }).join("<br/>");
      done();
    });
  };

  // World 4: UC11, UC12, UC13, UC17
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

  registry[11] = function (el, done) { custodyDeck(el, done, "They Hold the Keys vs Self-Custody"); };
  registry[12] = function (el, done) { custodyDeck(el, done, "Hot Phone vs Hardware Signer"); };
  registry[13] = function (el, done) { custodyDeck(el, done, "Hot vs Cold Stack Split"); };
  registry[17] = function (el, done) { custodyDeck(el, done, "Choose Setup by Amount"); };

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
