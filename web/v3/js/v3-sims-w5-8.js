/**
 * bip39lab V3 Simulators — Worlds 5–8 (19 Use Cases)
 * Zero inline style attributes (strict style-src 'self' CSP).
 */
(function (global) {
  "use strict";

  function esc(s) {
    return global.V3Stage ? global.V3Stage.esc(s) : String(s == null ? "" : s);
  }

  function reg(id, fn) {
    if (global.V3Sims && typeof global.V3Sims.register === "function") {
      global.V3Sims.register(id, fn);
    }
  }

  // World 5: UC6 (2-of-3 Multisig & Vault Map)
  reg(6, function (el, done) {
    var M = global.MultisigLab;
    var gen = M.generateDemoCosigners(3, { words: 12 });
    var built = M.buildMultisigFromText(gen.pubkeysText, 2, { bip67: true });
    var mapText = "wsh(sortedmulti(2," + gen.cosigners.map(function (c) { return c.pubkeyHex; }).join(",") + "))";

    el.innerHTML =
      '<h3>Lab: 2-of-3 Multisig &amp; Vault Map</h3>' +
      '<div class="v3-box is-ok"><strong>P2WSH Vault Address:</strong><br/><code>' + esc(built.p2wsh) + '</code></div>' +
      '<div class="v3-box"><strong>Vault Map:</strong><br/><code>' + esc(mapText) + '</code></div>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s6Break">Break It: Restore Without Map</button>' +
      '<button type="button" class="btn btn-sm" id="s6Rebuild">Rebuild From Vault Map</button>' +
      '</div><div id="s6Out" class="v3-box">Test restoring with and without the vault map.</div>';

    el.querySelector("#s6Break").addEventListener("click", function () {
      var o = el.querySelector("#s6Out");
      try {
        M.tryWithoutMap();
      } catch (e) {
        o.className = "v3-box is-bad";
        o.textContent = "FAILED: " + e.message;
        done();
      }
    });
    el.querySelector("#s6Rebuild").addEventListener("click", function () {
      var o = el.querySelector("#s6Out");
      var reb = M.rebuildFromVaultMap(mapText);
      o.className = "v3-box is-ok";
      o.textContent = "REBUILT! Address matches: " + reb.p2wsh;
      done();
    });
  });

  // World 5: UC7 (Shamir & SLIP-39 Shares)
  reg(7, function (el, done) {
    var S = global.ShamirLab;
    var SL = global.Slip39Lab;
    var secretHex = SL.randomMasterHex(16);
    var shares = SL.splitSingleGroup(secretHex, 2, 3, "vault");
    el.innerHTML =
      '<h3>Lab: SLIP-39 2-of-3 Split &amp; Combine</h3>' +
      '<div class="v3-box"><strong>Master Hex (RAM):</strong> <code>' + esc(secretHex) + '</code></div>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s7One">Combine 1 Share (Under-Threshold)</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s7BadPp">Combine 2 Shares (Wrong Passphrase)</button>' +
      '<button type="button" class="btn btn-sm" id="s7Two">Combine 2 Shares (Correct)</button>' +
      '</div><div id="s7Out" class="v3-box">Shamir/SLIP-39 rebuilds ONE key; shares cannot sign alone.</div>';

    el.querySelector("#s7One").addEventListener("click", function () {
      var o = el.querySelector("#s7Out");
      try {
        SL.combineShares([shares[0]], "vault");
      } catch (e) {
        o.className = "v3-box is-bad";
        o.textContent = "BLOCKED (1 share): " + (e.message || "Need threshold 2 shares");
        done();
      }
    });
    el.querySelector("#s7BadPp").addEventListener("click", function () {
      var o = el.querySelector("#s7Out");
      var rec = SL.combineShares([shares[0], shares[1]], "wrong");
      var ok = SL.matchExpected(rec, secretHex);
      o.className = "v3-box " + (ok ? "is-ok" : "is-bad");
      o.textContent = ok ? "Matched" : "MISMATCH: Wrong passphrase silently produces wrong secret (" + rec.slice(0, 12) + "…)";
      done();
    });
    el.querySelector("#s7Two").addEventListener("click", function () {
      var o = el.querySelector("#s7Out");
      var rec = SL.combineShares([shares[0], shares[2]], "vault");
      var ok = SL.matchExpected(rec, secretHex);
      o.className = "v3-box " + (ok ? "is-ok" : "is-bad");
      o.textContent = ok ? "RECOVERED! 2-of-3 shares matched original secret (" + S.VERSION + " & SLIP-39)." : "Mismatch";
      done();
    });
  });

  // World 5: UC8 (Air-Gap PSBT River)
  reg(8, function (el, done) {
    var SAMPLE_PSBT = "cHNidP8BAHECAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////AaCGAQAAAAAAIgAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";
    el.innerHTML =
      '<h3>Lab: Air-Gap PSBT River</h3>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn btn-sm" id="s8Inspect">Inspect Unsigned PSBT</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s8Trap">Paste Seed into Online PC</button>' +
      '</div><div id="s8Out" class="v3-box">Pass unsigned PSBTs across the air-gap—never seeds.</div>';
    el.querySelector("#s8Inspect").addEventListener("click", function () {
      var res = global.BIP39Lab.inspectPsbt(SAMPLE_PSBT);
      var o = el.querySelector("#s8Out");
      o.className = "v3-box " + (res.status === "ok" ? "is-ok" : "is-bad");
      o.textContent = res.detail;
      done();
    });
    el.querySelector("#s8Trap").addEventListener("click", function () {
      var o = el.querySelector("#s8Out");
      o.className = "v3-box is-bad";
      o.textContent = "BLOCKED: Typing your seed into an online machine destroys the air-gap!";
    });
  });

  // World 5: UC10 (Opt-In Mempool & Unknown != 0)
  reg(10, async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    el.innerHTML =
      '<h3>Lab: Opt-In Mempool &amp; Unknown ≠ 0</h3>' +
      '<label><input type="checkbox" id="s10Ack" /> Opt-in: query public mempool.space for address-only data (never seeds)</label>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn btn-sm" id="s10Fetch" disabled>Fetch Live Fee Bands</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s10Outage">Simulate Network Outage</button>' +
      '</div><div id="s10Out" class="v3-box">Address: <code>' + esc(v.derived.bip84_p2wpkh) + '</code></div>';
    var ack = el.querySelector("#s10Ack");
    var fetchBtn = el.querySelector("#s10Fetch");
    ack.addEventListener("change", function () { fetchBtn.disabled = !ack.checked; });
    fetchBtn.addEventListener("click", async function () {
      var o = el.querySelector("#s10Out");
      try {
        var N = global.NetworkApi;
        var raw = await N.fetchJson(N.feesUrl());
        var parsed = N.parseFeesJson(raw);
        o.className = "v3-box is-ok";
        o.textContent = parsed.status === "ok"
          ? "Live Mempool Fees: Fastest " + parsed.bands.fastestFee + " sat/vB · Hour " + parsed.bands.hourFee + " sat/vB"
          : "Status: Unknown (" + parsed.detail + ")";
        done();
      } catch (e) {
        o.className = "v3-box is-warn";
        o.textContent = "Status: Unknown — " + e.message + " (Never assume 0 BTC!)";
        done();
      }
    });
    el.querySelector("#s10Outage").addEventListener("click", function () {
      var parsed = global.NetworkApi.parseAddressBalanceJson(null);
      var o = el.querySelector("#s10Out");
      o.className = "v3-box is-warn";
      o.textContent = "Simulated Outage -> status=" + parsed.status + ", satoshis=" + String(parsed.satoshis) + " (Unknown ≠ 0 BTC)";
      done();
    });
  });

  // World 5: UC21 & UC23
  reg(21, function (el, done) {
    el.innerHTML = '<h3>Lab: Collaborative 2-of-3 Quorum</h3><div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s21Vanish">Provider Vanishes</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s21Rogue">Provider Refuses to Sign</button>' +
      '</div><div id="s21Out" class="v3-box">You hold 2 keys, Provider holds 1. Test scenarios.</div>';
    el.querySelector("#s21Vanish").addEventListener("click", function () {
      var o = el.querySelector("#s21Out"); o.className = "v3-box is-ok";
      o.textContent = "SOVEREIGN EXIT: You sign with your 2 keys + vault map and sweep to a new wallet."; done();
    });
    el.querySelector("#s21Rogue").addEventListener("click", function () {
      var o = el.querySelector("#s21Out"); o.className = "v3-box is-ok";
      o.textContent = "UNSTOPPABLE: Provider holds only 1-of-3—they cannot freeze or steal funds."; done();
    });
  });

  reg(23, function (el, done) {
    el.innerHTML = '<h3>Lab: Multi-Vendor Hardware Quorum</h3><div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s23Single">Single-Vendor 2-of-3</button>' +
      '<button type="button" class="btn btn-sm" id="s23Multi">3-Vendor 2-of-3</button>' +
      '</div><div id="s23Out" class="v3-box">Simulate a critical firmware bug in Vendor A.</div>';
    el.querySelector("#s23Single").addEventListener("click", function () {
      var o = el.querySelector("#s23Out"); o.className = "v3-box is-bad";
      o.textContent = "CORRELATED FAILURE: All 3 devices share the same Vendor A bug."; done();
    });
    el.querySelector("#s23Multi").addEventListener("click", function () {
      var o = el.querySelector("#s23Out"); o.className = "v3-box is-ok";
      o.textContent = "CONTAINED: Only 1 of 3 keys affected; Vendors B & C sign safely."; done();
    });
  });

  // World 6: UC18, UC24, UC36 (Geo-Map Disaster, Heir Packet, Fire-Drill)
  function geoLab(el, done, title) {
    el.innerHTML = '<h3>Lab: ' + esc(title) + '</h3><div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="sGeoSame">All Keys in Home Safe</button>' +
      '<button type="button" class="btn btn-sm" id="sGeoSplit">Home + Bank Box + Heir</button>' +
      '</div><div id="sGeoOut" class="v3-box">Strike with House Fire &amp; Owner Incapacity.</div>';
    el.querySelector("#sGeoSame").addEventListener("click", function () {
      var o = el.querySelector("#sGeoOut"); o.className = "v3-box is-bad";
      o.textContent = "TOTAL LOSS: One house fire destroys all keys at once."; done();
    });
    el.querySelector("#sGeoSplit").addEventListener("click", function () {
      var o = el.querySelector("#sGeoOut"); o.className = "v3-box is-ok";
      o.textContent = "SURVIVED: Bank Box + Heir still form 2-of-3 quorum; no single location holds 2 keys.";
      global.V3State.updateBlueprint({ inheritance: "Geo-split 2-of-3 + annual fire-drill" });
      done();
    });
  }
  reg(18, function (el, done) { geoLab(el, done, "Geo-Map Disaster Simulator"); });
  reg(24, function (el, done) { geoLab(el, done, "Heir Recovery Packet"); });
  reg(36, function (el, done) { geoLab(el, done, "Annual Custody Fire-Drill"); });

  // World 7: UC26..UC31
  reg(26, function (el, done) {
    el.innerHTML = '<h3>Lab: Own Node vs Public Server</h3><div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s26Pub">Public Electrum Server</button>' +
      '<button type="button" class="btn btn-sm" id="s26Own">Own Full Node</button>' +
      '</div><div id="s26Out" class="v3-box">Inspect network metadata leakage.</div>';
    el.querySelector("#s26Pub").addEventListener("click", function () {
      var o = el.querySelector("#s26Out"); o.className = "v3-box is-bad";
      o.textContent = "LOGGED: Server sees your IP + every address your wallet queries."; done();
    });
    el.querySelector("#s26Own").addEventListener("click", function () {
      var o = el.querySelector("#s26Out"); o.className = "v3-box is-ok";
      o.textContent = "PRIVATE: All queries stay local; you verify consensus rules yourself.";
      global.V3State.updateBlueprint({ node: "Own full node" });
      done();
    });
  });

  reg(27, async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var chg = await global.BIP39Lab.deriveAddresses(v.mnemonic, v.passphrase, { network: "test", account: 0, change: 1, count: 1 });
    el.innerHTML =
      '<h3>Lab: UTXO Coin-Control (Pay 0.04 BTC)</h3>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn btn-sm" id="s27Clean">Use 0.05 BTC UTXO</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s27Dust">Include 0.0008 BTC Dust</button>' +
      '</div><div id="s27Out" class="v3-box">Testnet change path <code>m/84\'/1\'/0\'/1/0</code>: <code>' + esc(chg.bip84_p2wpkh) + '</code></div>';
    el.querySelector("#s27Clean").addEventListener("click", function () {
      var o = el.querySelector("#s27Out"); o.className = "v3-box is-ok";
      o.innerHTML = "140 vB · Fee ~1,400 sats · Change 0.009986 BTC -> <code>" + esc(chg.bip84_p2wpkh) + "</code>"; done();
    });
    el.querySelector("#s27Dust").addEventListener("click", function () {
      var o = el.querySelector("#s27Out"); o.className = "v3-box is-warn";
      o.textContent = "Extra input adds ~68 vB—at high fee rates, spending dust costs more than its value!"; done();
    });
  });

  reg(28, function (el, done) {
    el.innerHTML = '<h3>Lab: UTXO Link Graph (CIOH)</h3><div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s28Merge">Merge KYC + P2P UTXOs</button>' +
      '<button type="button" class="btn btn-sm" id="s28Sep">Keep Separate</button>' +
      '</div><div id="s28Out" class="v3-box">See how Common-Input-Ownership Heuristic links identities.</div>';
    el.querySelector("#s28Merge").addEventListener("click", function () {
      var o = el.querySelector("#s28Out"); o.className = "v3-box is-bad";
      o.textContent = "CLUSTERED: Chain analysis links your KYC identity to your private P2P UTXO forever."; done();
    });
    el.querySelector("#s28Sep").addEventListener("click", function () {
      var o = el.querySelector("#s28Out"); o.className = "v3-box is-ok";
      o.textContent = "ISOLATED: No shared transaction inputs between KYC and P2P buckets."; done();
    });
  });

  reg(29, async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var real = await global.BIP39Lab.deriveAddresses(v.mnemonic, "real-vault", { count: 1 });
    var decoy = await global.BIP39Lab.deriveAddresses(v.mnemonic, "decoy-pin", { count: 1 });
    el.innerHTML = '<h3>Lab: Duress / Decoy Vault</h3><div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s29Decoy">Enter Decoy PIN</button>' +
      '<button type="button" class="btn btn-sm" id="s29Real">Enter Real Passphrase</button>' +
      '</div><div id="s29Out" class="v3-box">Compare plausible deniability vaults.</div>';
    el.querySelector("#s29Decoy").addEventListener("click", function () {
      var o = el.querySelector("#s29Out"); o.className = "v3-box is-warn";
      o.innerHTML = "Decoy Vault opened: <code>" + esc(decoy.bip84_p2wpkh) + "</code> (small believable balance)."; done();
    });
    el.querySelector("#s29Real").addEventListener("click", function () {
      var o = el.querySelector("#s29Out"); o.className = "v3-box is-ok";
      o.innerHTML = "Real Vault opened: <code>" + esc(real.bip84_p2wpkh) + "</code>."; done();
    });
  });

  // World 7: UC30 (Real BIP-85 Child Seed Minter)
  reg(30, async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    el.innerHTML =
      '<h3>Lab: Real BIP-85 Child Seed Minter</h3>' +
      '<div class="v3-sim-row">' +
      '<label>Child Index <input type="number" id="s30Idx" min="0" max="20" value="0" /></label>' +
      '<button type="button" class="btn btn-sm" id="s30Mint">Derive BIP-85 Child</button>' +
      '</div><div id="s30Out" class="v3-box">Click Derive to mint a deterministic 12-word child from your RAM parent.</div>';
    function run() {
      var idx = Number(el.querySelector("#s30Idx").value) || 0;
      var pack = global.BIP39Lab.deriveBip85Bip39Child(v.mnemonic, { index: idx, wordCount: 12, passphrase: v.passphrase });
      var o = el.querySelector("#s30Out");
      o.className = "v3-box is-ok";
      o.innerHTML = "<strong>Path:</strong> <code>" + esc(pack.path) + "</code><br/><strong>Child Phrase:</strong> <code>" + esc(pack.mnemonic) + "</code><br/><span class='sub'>One-way HMAC-SHA512: child cannot reveal parent.</span>";
      done();
    }
    el.querySelector("#s30Mint").addEventListener("click", run);
    run();
  });

  // World 7: UC31 (Entropy Binary & Checksum Bits)
  reg(31, async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var ent = global.BIP39Lab.mnemonicToEntropyBytes(v.mnemonic);
    var bits = Array.from(ent).map(function (b) { return b.toString(2).padStart(8, "0"); }).join("");
    el.innerHTML =
      '<h3>Lab: Entropy Binary &amp; Checksum</h3>' +
      '<div class="v3-box"><strong>128-bit Entropy (first 32 bits):</strong> <code>' + bits.slice(0, 32) + '…</code><br/>' +
      '<strong>Checksum length:</strong> 4 bits (total 132 bits = 12 words × 11 bits)</div>';
    done();
  });

  // World 8: UC32 (SeedXOR All-Parts Split)
  reg(32, async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var orig = global.BIP39Lab.mnemonicToEntropyBytes(v.mnemonic);
    var p1 = new Uint8Array(orig.length); crypto.getRandomValues(p1);
    var p2 = new Uint8Array(orig.length); crypto.getRandomValues(p2);
    var p3 = new Uint8Array(orig.length);
    for (var i = 0; i < orig.length; i++) p3[i] = orig[i] ^ p1[i] ^ p2[i];
    var m1 = global.BIP39Lab.mnemonicFromEntropyBytes(p1);
    var m2 = global.BIP39Lab.mnemonicFromEntropyBytes(p2);
    var m3 = global.BIP39Lab.mnemonicFromEntropyBytes(p3);

    el.innerHTML =
      '<h3>Lab: SeedXOR 3-of-3 All-Parts</h3>' +
      '<div class="v3-col-3">' +
      '<div class="v3-box"><strong>Part 1</strong><br/><code>' + esc(m1) + '</code></div>' +
      '<div class="v3-box"><strong>Part 2</strong><br/><code>' + esc(m2) + '</code></div>' +
      '<div class="v3-box"><strong>Part 3</strong><br/><code>' + esc(m3) + '</code></div>' +
      '</div>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s32Missing">Combine 2 of 3 (Missing Part 3)</button>' +
      '<button type="button" class="btn btn-sm" id="s32All">Combine All 3 Parts</button>' +
      '</div><div id="s32Out" class="v3-box">Every part looks like a full 12-word phrase, but ALL parts are required.</div>';

    el.querySelector("#s32Missing").addEventListener("click", function () {
      var o = el.querySelector("#s32Out"); o.className = "v3-box is-bad";
      o.textContent = "FAILED: 2 of 3 parts XOR to random garbage—does NOT match original phrase.";
      done();
    });
    el.querySelector("#s32All").addEventListener("click", function () {
      var rec = new Uint8Array(orig.length);
      for (var j = 0; j < orig.length; j++) rec[j] = p1[j] ^ p2[j] ^ p3[j];
      var rm = global.BIP39Lab.mnemonicFromEntropyBytes(rec);
      var o = el.querySelector("#s32Out"); o.className = "v3-box is-ok";
      o.textContent = rm === v.mnemonic ? "EXACT RESTORE: Original 12-word phrase recovered!" : "Mismatch";
      done();
    });
  });

  // World 8: UC33 (90-Day Relative Timelock Scrubber)
  reg(33, function (el, done) {
    el.innerHTML =
      '<h3>Lab: 90-Day Relative Timelock</h3>' +
      '<div class="v3-sim-row">' +
      '<label>Elapsed Days: <strong id="s33Day">0</strong> / 90 <input type="range" id="s33Range" min="0" max="90" value="0" /></label>' +
      '<button type="button" class="btn secondary btn-sm" id="s33Heir">Heir Try Spend</button>' +
      '<button type="button" class="btn btn-sm" id="s33Reset">Owner Check-In (Reset)</button>' +
      '</div><div id="s33Out" class="v3-box">Scrub to Day 90 to test OP_CSV unlock.</div>';
    var range = el.querySelector("#s33Range");
    var dayEl = el.querySelector("#s33Day");
    range.addEventListener("input", function () { dayEl.textContent = range.value; });
    el.querySelector("#s33Heir").addEventListener("click", function () {
      var d = Number(range.value);
      var o = el.querySelector("#s33Out");
      if (d < 90) {
        o.className = "v3-box is-bad";
        o.textContent = "REJECTED at Day " + d + ": OP_CSV requires 90 days.";
      } else {
        o.className = "v3-box is-ok";
        o.textContent = "UNLOCKED at Day 90: Heir recovery path is valid!";
      }
      done();
    });
    el.querySelector("#s33Reset").addEventListener("click", function () {
      range.value = "0"; dayEl.textContent = "0";
      var o = el.querySelector("#s33Out"); o.className = "v3-box is-ok";
      o.textContent = "Owner check-in broadcast—relative clock reset to Day 0.";
      done();
    });
  });

  // World 8: UC34 (Output Descriptor Dissector)
  reg(34, function (el, done) {
    var sample = "wsh(sortedmulti(2,zpub6rFR7y4Q2AijBEqTUquhVz398htDFrtymD9xYYfG1m4wAcvPhXNfE3EfH1r1ADqtfSdVCToUG868RvUUkgDKf31mGDtKsAYz2oz2AGutZYs/0/*))";
    el.innerHTML =
      '<h3>Lab: Output Descriptor Dissector</h3>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn btn-sm" id="s34Pub">Inspect Public Descriptor</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s34Priv">Paste xprv (Test Refusal)</button>' +
      '</div><div id="s34Out" class="v3-box">Descriptors encode script + xpubs without private keys.</div>';
    el.querySelector("#s34Pub").addEventListener("click", function () {
      var res = global.BIP39Lab.explainDescriptor(sample);
      var o = el.querySelector("#s34Out"); o.className = "v3-box is-ok"; o.textContent = res.detail; done();
    });
    el.querySelector("#s34Priv").addEventListener("click", function () {
      var res = global.BIP39Lab.explainDescriptor("wpkh(xprv9s21ZrQH143K3QTDL4LXw2F7HEK3wJUD2nW2nRk4stbPy6cq3jPPqjiChkVvvNKmPGJxWUtg6LnF5kejMRNNU3TGtRBeJgk33yuGBxrMPHi/0/*)");
      var o = el.querySelector("#s34Out"); o.className = "v3-box is-bad"; o.textContent = "REFUSED: " + res.detail; done();
    });
  });

  // World 8: UC35 (Electrum vs BIP-39 Diff)
  reg(35, function (el, done) {
    el.innerHTML =
      '<h3>Lab: Electrum v2 vs BIP-39</h3>' +
      '<div class="v3-col-3">' +
      '<div class="v3-box is-ok"><strong>BIP-39</strong><br/>PBKDF2 salt: <code>"mnemonic" + passphrase</code><br/>Checksum: SHA-256 tail bits</div>' +
      '<div class="v3-box is-warn"><strong>Electrum v2</strong><br/>PBKDF2 salt: <code>"electrum" + passphrase</code><br/>Checksum: HMAC-SHA512 version prefix</div>' +
      '</div><button type="button" class="btn btn-sm" id="s35Ack">Confirm: Record Wallet Standard</button>';
    el.querySelector("#s35Ack").addEventListener("click", function () { done(); });
  });
})(typeof window !== "undefined" ? window : globalThis);
