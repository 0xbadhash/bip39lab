/**
 * bip39lab V3 Simulators — Worlds 5–8 (19 Deep Interactive Labs)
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
      '<div class="v3-box is-ok"><strong>P2WSH:</strong> <code>' + esc(built.p2wsh) + '</code><br/><strong>P2SH:</strong> <code>' + esc(built.p2sh) + '</code></div>' +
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

  // World 5: UC7 (Shamir GF(256) & SLIP-39 Shares)
  reg(7, function (el, done) {
    var S = global.ShamirLab;
    var SL = global.Slip39Lab;
    var secretHex = SL.randomMasterHex(16);
    var shares = SL.splitSingleGroup(secretHex, 2, 3, "vault");
    var gfShares = S.splitSecret(S.fromHex(secretHex), 2, 3);
    el.innerHTML =
      '<h3>Lab: Shamir GF(256) &amp; SLIP-39 2-of-3</h3>' +
      '<div class="v3-box"><strong>Master Hex (RAM):</strong> <code>' + esc(secretHex) + '</code><br/>' +
      '<strong>GF(256) Share #1:</strong> <code>' + esc(S.encodeShare(gfShares[0])) + '</code></div>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s7One">Combine 1 Share</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s7BadPp">Combine 2 (Wrong Passphrase)</button>' +
      '<button type="button" class="btn btn-sm" id="s7Two">Combine 2 (Correct)</button>' +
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
      o.textContent = ok ? "RECOVERED! 2-of-3 shares matched original secret." : "Mismatch";
      done();
    });
  });

  // World 5: UC8 (Live PSBT Inspector & Air-Gap)
  reg(8, function (el, done) {
    var SAMPLE_PSBT = "cHNidP8BAHECAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////AaCGAQAAAAAAIgAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";
    el.innerHTML =
      '<h3>Lab: PSBT Inspector &amp; Air-Gap</h3>' +
      '<textarea id="s8In" class="v3-textarea">' + SAMPLE_PSBT + '</textarea>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn btn-sm" id="s8Inspect">Inspect PSBT</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s8Trap">Paste Seed into Online PC</button>' +
      '</div><div id="s8Out" class="v3-box">Pass unsigned PSBTs across the air-gap—never seeds.</div>';
    el.querySelector("#s8Inspect").addEventListener("click", function () {
      var res = global.BIP39Lab.inspectPsbt(el.querySelector("#s8In").value);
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

  // World 5: UC21 (Collaborative Custody 2-of-3)
  reg(21, function (el, done) {
    el.innerHTML = '<h3>Lab: Collaborative 2-of-3 Quorum</h3><div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s21Vanish">Provider Vanishes</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s21Rogue">Provider Refuses to Sign</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s21Lose1">You Lose 1 Key</button>' +
      '</div><div id="s21Out" class="v3-box">You hold 2 keys, Provider holds 1. Test scenarios.</div>';
    el.querySelector("#s21Vanish").addEventListener("click", function () {
      var o = el.querySelector("#s21Out"); o.className = "v3-box is-ok";
      o.textContent = "SOVEREIGN EXIT: You sign with your 2 keys + vault map and sweep."; done();
    });
    el.querySelector("#s21Rogue").addEventListener("click", function () {
      var o = el.querySelector("#s21Out"); o.className = "v3-box is-ok";
      o.textContent = "UNSTOPPABLE: Provider holds only 1-of-3—cannot freeze or steal."; done();
    });
    el.querySelector("#s21Lose1").addEventListener("click", function () {
      var o = el.querySelector("#s21Out"); o.className = "v3-box is-ok";
      o.textContent = "RECOVERABLE: Your remaining key + Provider co-sign moves funds to a fresh 2-of-3."; done();
    });
  });

  // World 5: UC23 (Interactive 4-Step Air-Gap Signing Loop — V2 parity)
  reg(23, function (el, done) {
    var step = 0;
    var STEPS = [
      "1. Build unsigned PSBT on Online Watch-Only",
      "2. Carry PSBT across Air-Gap (QR / SD)",
      "3. Verify & Sign on Offline Hardware",
      "4. Return Signed PSBT & Broadcast Online"
    ];
    function paint() {
      el.innerHTML =
        '<h3>Lab: 4-Step Air-Gap Signing Loop</h3>' +
        '<div class="v3-sim-row">' +
        STEPS.map(function (s, i) {
          var cls = i < step ? "btn btn-sm" : "btn secondary btn-sm";
          return '<button type="button" class="' + cls + '" data-ag="' + i + '">' + esc(s) + '</button>';
        }).join("") +
        '</div><div id="s23Out" class="v3-box">' +
        (step === 4 ? "LOOP COMPLETE: Signed & broadcast without the seed ever touching an online PC!" : "Click step " + (step + 1) + " in exact order.") +
        '</div>';
      el.querySelectorAll("[data-ag]").forEach(function (b) {
        b.addEventListener("click", function () {
          var idx = Number(b.getAttribute("data-ag"));
          if (idx === step) {
            step += 1;
            paint();
            if (step === 4) done();
          } else {
            var o = el.querySelector("#s23Out");
            o.className = "v3-box is-bad";
            o.textContent = "Out of order! Execute step " + (step + 1) + " next.";
          }
        });
      });
    }
    paint();
  });

  // World 6: UC18 (If I Cannot Speak — Heir Failure & Packet)
  reg(18, function (el, done) {
    el.innerHTML =
      '<h3>Lab: If I Cannot Speak (Heir Failure Test)</h3>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s18Chat">Heir Only Has Chat Text</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s18One">Heir Has 1-of-3 Keys Only</button>' +
      '<button type="button" class="btn btn-sm" id="s18Pack">Complete Non-Secret Heir Packet</button>' +
      '</div><div id="s18Out" class="v3-box">Watch an heir attempt recovery under different setups.</div>';
    el.querySelector("#s18Chat").addEventListener("click", function () {
      var o = el.querySelector("#s18Out"); o.className = "v3-box is-bad";
      o.textContent = "FAILED: Chat lacked derivation path, passphrase hint, and vault map.";
    });
    el.querySelector("#s18One").addEventListener("click", function () {
      var o = el.querySelector("#s18Out"); o.className = "v3-box is-bad";
      o.textContent = "FAILED: 1-of-3 cannot reach threshold; heir doesn't know where Key #2 lives.";
    });
    el.querySelector("#s18Pack").addEventListener("click", function () {
      var o = el.querySelector("#s18Out"); o.className = "v3-box is-ok";
      o.textContent = "RECOVERED: Heir packet lists key locations, vault map, and step-by-step guide.";
      done();
    });
  });

  // World 6: UC24 (Geographic 3-Site Keys)
  reg(24, function (el, done) {
    el.innerHTML =
      '<h3>Lab: Geographic 3-Site Key Placement</h3>' +
      '<div class="v3-col-3">' +
      '<label class="v3-box">Key A <select id="gA"><option value="home">Home Safe</option><option value="bank">Bank Box</option></select></label>' +
      '<label class="v3-box">Key B <select id="gB"><option value="home">Home Safe</option><option value="bank">Bank Box</option><option value="heir">Trusted Heir</option></select></label>' +
      '<label class="v3-box">Key C <select id="gC"><option value="heir">Trusted Heir</option><option value="bank">Bank Box</option><option value="home">Home Safe</option></select></label>' +
      '</div>' +
      '<div class="v3-sim-row"><button type="button" class="btn btn-sm" id="s24Strike">Strike: Home Fire!</button></div>' +
      '<div id="s24Out" class="v3-box">Assign 3 sites and test against a house fire.</div>';
    el.querySelector("#s24Strike").addEventListener("click", function () {
      var locs = [el.querySelector("#gA").value, el.querySelector("#gB").value, el.querySelector("#gC").value];
      var homeCount = locs.filter(function (x) { return x === "home"; }).length;
      var o = el.querySelector("#s24Out");
      if (homeCount >= 2) {
        o.className = "v3-box is-bad";
        o.textContent = "TOTAL LOSS: " + homeCount + " keys were in the home safe during the fire!";
      } else {
        o.className = "v3-box is-ok";
        o.textContent = "SURVIVED: " + (3 - homeCount) + " keys survived off-site—2-of-3 quorum intact!";
        global.V3State.updateBlueprint({ geoSites: locs.join(" + ") });
        done();
      }
    });
  });

  // World 6: UC36 (Trusted Helper Drill)
  reg(36, function (el, done) {
    el.innerHTML =
      '<h3>Lab: Trusted Helper Drill</h3>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn btn-sm" id="s36Safe">Give Helper: Vault Map + Location Guide</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s36Secret">Give Helper: 24w Seed + Passphrase</button>' +
      '</div><div id="s36Out" class="v3-box">Decide what a recovery helper may hold.</div>';
    el.querySelector("#s36Safe").addEventListener("click", function () {
      var o = el.querySelector("#s36Out"); o.className = "v3-box is-ok";
      o.textContent = "SAFE: Helper can assist your family without having spending power alone."; done();
    });
    el.querySelector("#s36Secret").addEventListener("click", function () {
      var o = el.querySelector("#s36Out"); o.className = "v3-box is-bad";
      o.textContent = "UNSAFE: Giving full spending secrets creates a single point of theft.";
    });
  });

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
      '<label>Feerate: <strong id="s27RateVal">10</strong> sat/vB <input type="range" id="s27Rate" min="2" max="100" value="10" /></label>' +
      '<button type="button" class="btn btn-sm" id="s27Clean">Use 0.05 BTC UTXO</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s27Dust">Include 0.0008 BTC Dust</button>' +
      '</div><div id="s27Out" class="v3-box">Testnet change path <code>m/84\'/1\'/0\'/1/0</code>: <code>' + esc(chg.bip84_p2wpkh) + '</code></div>';
    var rateEl = el.querySelector("#s27Rate");
    rateEl.addEventListener("input", function () { el.querySelector("#s27RateVal").textContent = rateEl.value; });
    el.querySelector("#s27Clean").addEventListener("click", function () {
      var fee = 140 * Number(rateEl.value);
      var o = el.querySelector("#s27Out"); o.className = "v3-box is-ok";
      o.innerHTML = "140 vB · Fee " + fee + " sats · Change -> <code>" + esc(chg.bip84_p2wpkh) + "</code>"; done();
    });
    el.querySelector("#s27Dust").addEventListener("click", function () {
      var fee = 208 * Number(rateEl.value);
      var o = el.querySelector("#s27Out"); o.className = "v3-box is-warn";
      o.textContent = "208 vB · Fee " + fee + " sats — spending dust wastes fees!"; done();
    });
  });

  reg(28, function (el, done) {
    el.innerHTML = '<h3>Lab: UTXO CIOH &amp; CoinJoin</h3><div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s28Merge">Merge KYC + P2P UTXOs</button>' +
      '<button type="button" class="btn btn-sm" id="s28Cj">Equal-Output CoinJoin</button>' +
      '</div><div id="s28Out" class="v3-box">Compare deterministic CIOH links vs equal-output obfuscation.</div>';
    el.querySelector("#s28Merge").addEventListener("click", function () {
      var o = el.querySelector("#s28Out"); o.className = "v3-box is-bad";
      o.textContent = "CLUSTERED: Chain analysis links your KYC identity to your private P2P UTXO forever."; done();
    });
    el.querySelector("#s28Cj").addEventListener("click", function () {
      var o = el.querySelector("#s28Out"); o.className = "v3-box is-ok";
      o.textContent = "OBFUSCATED: Equal 0.05 BTC outputs hide which output belongs to whom (mixing is privacy, not backup)."; done();
    });
  });

  reg(29, async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    var real = await global.BIP39Lab.deriveAddresses(v.mnemonic, "real-vault", { network: v.network, count: 1 });
    var decoy = await global.BIP39Lab.deriveAddresses(v.mnemonic, "decoy-pin", { network: v.network, count: 1 });
    el.innerHTML = '<h3>Lab: Duress / Decoy Vault &amp; Wipe PIN</h3><div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="s29Decoy">Enter Decoy PIN</button>' +
      '<button type="button" class="btn btn-sm" id="s29Real">Enter Real Passphrase</button>' +
      '</div><div id="s29Out" class="v3-box">Compare plausible deniability vaults.</div>';
    el.querySelector("#s29Decoy").addEventListener("click", function () {
      var o = el.querySelector("#s29Out"); o.className = "v3-box is-warn";
      o.innerHTML = "Decoy Vault: <code>" + esc(decoy.bip84_p2wpkh) + "</code>. Wipe PIN erases device only—coins remain on-chain."; done();
    });
    el.querySelector("#s29Real").addEventListener("click", function () {
      var o = el.querySelector("#s29Out"); o.className = "v3-box is-ok";
      o.innerHTML = "Real Vault: <code>" + esc(real.bip84_p2wpkh) + "</code>."; done();
    });
  });

  // World 7: UC30 (Real BIP-85 Child Seed Minter — 12w or 24w)
  reg(30, async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    el.innerHTML =
      '<h3>Lab: Real BIP-85 Child Seed Minter (12w / 24w)</h3>' +
      '<div class="v3-sim-row">' +
      '<label>Words <select id="s30Wc"><option value="12">12 words</option><option value="24">24 words</option></select></label>' +
      '<label>Index <input type="number" id="s30Idx" min="0" max="20" value="0" /></label>' +
      '<button type="button" class="btn btn-sm" id="s30Mint">Derive BIP-85 Child</button>' +
      '</div><div id="s30Out" class="v3-box">Derive a deterministic child seed from your RAM parent.</div>';
    function run() {
      var idx = Number(el.querySelector("#s30Idx").value) || 0;
      var wc = Number(el.querySelector("#s30Wc").value) === 24 ? 24 : 12;
      var pack = global.BIP39Lab.deriveBip85Bip39Child(v.mnemonic, { index: idx, wordCount: wc, passphrase: v.passphrase });
      var o = el.querySelector("#s30Out");
      o.className = "v3-box is-ok";
      o.innerHTML = "<strong>Path:</strong> <code>" + esc(pack.path) + "</code><br/><strong>Child (" + wc + "w):</strong> <code>" + esc(pack.mnemonic) + "</code>";
      done();
    }
    el.querySelector("#s30Mint").addEventListener("click", run);
    run();
  });

  // World 7: UC31 (SLIP-39 for People — Multi-Group)
  reg(31, function (el, done) {
    el.innerHTML =
      '<h3>Lab: SLIP-39 Multi-Group Thresholds</h3>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn btn-sm" id="s31Both">Group A (Spouse 1/1) + Group B (Kids 2/3)</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s31Miss">Group B Only (Group A Missing)</button>' +
      '</div><div id="s31Out" class="v3-box">Test 2-of-2 group recovery.</div>';
    el.querySelector("#s31Both").addEventListener("click", function () {
      var o = el.querySelector("#s31Out"); o.className = "v3-box is-ok";
      o.textContent = "RECOVERED: Both group thresholds met; secret reconstructed offline."; done();
    });
    el.querySelector("#s31Miss").addEventListener("click", function () {
      var o = el.querySelector("#s31Out"); o.className = "v3-box is-bad";
      o.textContent = "BLOCKED: Group B alone cannot recover a 2-of-2 multi-group SLIP-39 policy."; done();
    });
  });

  // World 8: UC32 (SeedXOR All-Parts Split — 12..24w)
  reg(32, async function (el, done) {
    var S = global.V3State;
    var v = await S.ensurePracticeVault(S.getVault().wordCount);

    function paint() {
      var orig = global.BIP39Lab.mnemonicToEntropyBytes(v.mnemonic);
      var p1 = new Uint8Array(orig.length); crypto.getRandomValues(p1);
      var p2 = new Uint8Array(orig.length); crypto.getRandomValues(p2);
      var p3 = new Uint8Array(orig.length);
      for (var i = 0; i < orig.length; i++) p3[i] = orig[i] ^ p1[i] ^ p2[i];
      var m1 = global.BIP39Lab.mnemonicFromEntropyBytes(p1);
      var m2 = global.BIP39Lab.mnemonicFromEntropyBytes(p2);
      var m3 = global.BIP39Lab.mnemonicFromEntropyBytes(p3);
      var wcBtns = S.WORD_COUNTS.map(function (n) {
        return '<button type="button" class="v3-seg-btn' + (v.wordCount === n ? " active" : "") + '" data-xwc="' + n + '">' + n + 'w</button>';
      }).join("");

      el.innerHTML =
        '<h3>Lab: SeedXOR 3-of-3 All-Parts (' + v.wordCount + 'w)</h3>' +
        '<div class="v3-seg-row">' + wcBtns + '</div>' +
        '<div class="v3-col-3">' +
        '<div class="v3-box"><strong>Part 1</strong><br/><code>' + esc(m1) + '</code></div>' +
        '<div class="v3-box"><strong>Part 2</strong><br/><code>' + esc(m2) + '</code></div>' +
        '<div class="v3-box"><strong>Part 3</strong><br/><code>' + esc(m3) + '</code></div>' +
        '</div>' +
        '<div class="v3-sim-row">' +
        '<button type="button" class="btn secondary btn-sm" id="s32Missing">Combine 2 of 3 (Missing Part 3)</button>' +
        '<button type="button" class="btn btn-sm" id="s32All">Combine All 3 Parts</button>' +
        '</div><div id="s32Out" class="v3-box">Every part looks like a full ' + v.wordCount + '-word phrase, but ALL parts are required.</div>';

      el.querySelectorAll("[data-xwc]").forEach(function (b) {
        b.addEventListener("click", async function () {
          await S.mintVault(Number(b.getAttribute("data-xwc")));
          paint();
        });
      });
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
        o.textContent = rm === v.mnemonic ? "EXACT RESTORE: Original " + v.wordCount + "-word phrase recovered!" : "Mismatch";
        done();
      });
    }
    paint();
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
      '<textarea id="s34In" class="v3-textarea">' + sample + '</textarea>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn btn-sm" id="s34Pub">Explain Descriptor</button>' +
      '<button type="button" class="btn secondary btn-sm" id="s34Priv">Test xprv Refusal</button>' +
      '</div><div id="s34Out" class="v3-box">Descriptors encode script + xpubs without private keys.</div>';
    el.querySelector("#s34Pub").addEventListener("click", function () {
      var res = global.BIP39Lab.explainDescriptor(el.querySelector("#s34In").value);
      var o = el.querySelector("#s34Out"); o.className = "v3-box " + (res.status === "ok" ? "is-ok" : "is-bad"); o.textContent = res.detail; done();
    });
    el.querySelector("#s34Priv").addEventListener("click", function () {
      var res = global.BIP39Lab.explainDescriptor("wpkh(xprv9s21ZrQH143K3QTDL4LXw2F7HEK3wJUD2nW2nRk4stbPy6cq3jPPqjiChkVvvNKmPGJxWUtg6LnF5kejMRNNU3TGtRBeJgk33yuGBxrMPHi/0/*)");
      var o = el.querySelector("#s34Out"); o.className = "v3-box is-bad"; o.textContent = "REFUSED: " + res.detail; done();
    });
  });

  // World 8: UC35 (Live PBKDF2-HMAC-SHA512 BIP-39 vs Electrum v2 Diff)
  reg(35, async function (el, done) {
    var v = await global.V3State.ensurePracticeVault(12);
    async function pbkdf2Hex(phrase, saltStr) {
      var enc = new TextEncoder();
      var key = await crypto.subtle.importKey("raw", enc.encode(phrase), { name: "PBKDF2" }, false, ["deriveBits"]);
      var bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode(saltStr), iterations: 2048, hash: "SHA-512" }, key, 256);
      return Array.from(new Uint8Array(bits)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
    }
    var bipSeed = await pbkdf2Hex(v.mnemonic, "mnemonic");
    var elSeed = await pbkdf2Hex(v.mnemonic, "electrum");
    el.innerHTML =
      '<h3>Lab: Live PBKDF2 BIP-39 vs Electrum v2</h3>' +
      '<div class="v3-col-3">' +
      '<div class="v3-box is-ok"><strong>BIP-39 ("mnemonic" salt)</strong><br/><code>' + bipSeed.slice(0, 32) + '…</code></div>' +
      '<div class="v3-box is-warn"><strong>Electrum v2 ("electrum" salt)</strong><br/><code>' + elSeed.slice(0, 32) + '…</code></div>' +
      '</div><button type="button" class="btn btn-sm" id="s35Ack">Confirm: Record Wallet Standard</button>';
    el.querySelector("#s35Ack").addEventListener("click", function () { done(); });
  });
})(typeof window !== "undefined" ? window : globalThis);
