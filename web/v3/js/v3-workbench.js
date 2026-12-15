/**
 * bip39lab V3 Workbench (Full V1 + V2 Instruments) & Searchable Glossary
 * Zero inline style attributes (strict style-src 'self' CSP).
 */
(function (global) {
  "use strict";

  var activeTab = "derive";
  var diceRolls = [];
  var coinFlips = [];

  function esc(s) {
    return global.V3Stage ? global.V3Stage.esc(s) : String(s == null ? "" : s);
  }

  function extractPsbtPrevTxids(raw) {
    try {
      var bin = atob(String(raw || "").trim().replace(/\s+/g, ""));
      var bytes = new Uint8Array(bin.length);
      for (var k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
      if (bytes.length < 5 || bytes[0] !== 0x70 || bytes[1] !== 0x73 || bytes[2] !== 0x62 || bytes[3] !== 0x74 || bytes[4] !== 0xff) {
        return [];
      }
      var ids = [];
      for (var i = 5; i < bytes.length - 33; i++) {
        if (bytes[i] === 0x01 && bytes[i + 1] === 0x00) {
          // educational heuristic scan for 32-byte little-endian txid
        }
      }
      return ids;
    } catch (e) {
      return [];
    }
  }

  async function renderDeriveTab(el) {
    var S = global.V3State;
    var v = await S.ensurePracticeVault(S.getVault().wordCount);
    var wcOpts = S.WORD_COUNTS.map(function (n) {
      return '<button type="button" class="v3-seg-btn' + (v.wordCount === n ? " active" : "") + '" data-wb-wc="' + n + '">' + n + 'w (' + S.WORD_BITS[n] + 'b)</button>';
    }).join("");

    var rowsHtml = "";
    if (v.derived && v.derived.rows) {
      rowsHtml = v.derived.rows.map(function (r) {
        return '<tr><td>' + r.index + '</td>' +
          '<td><code>' + esc(r.bip86_p2tr) + '</code></td>' +
          '<td><code>' + esc(r.bip84_p2wpkh) + '</code></td>' +
          '<td><code>' + esc(r.bip49_p2sh_p2wpkh) + '</code></td>' +
          '<td><code>' + esc(r.bip44_p2pkh) + '</code></td></tr>';
      }).join("");
    }

    var ppBits = S.estimatePassphraseBits(v.passphrase);
    var unk = S.unknownWords(v.mnemonic);

    el.innerHTML =
      '<div class="v3-stage-card">' +
      '<h3>Derive &amp; Backup (12–24 Words · 4 Script Types)</h3>' +
      '<div class="v3-seg-row" role="group" aria-label="Word count">' + wcOpts + '</div>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn btn-sm" id="wbMint">Mint ' + v.wordCount + 'w</button>' +
      '<button type="button" class="btn secondary btn-sm" id="wbSeedQr">Seed QR</button>' +
      '<button type="button" class="btn secondary btn-sm" id="wbPrintCard">Print Backup Card</button>' +
      '<label><input type="checkbox" id="wbHide"' + (v.hidePrivate ? " checked" : "") + ' /> Hide private</label>' +
      '</div>' +
      '<label><strong>Practice Mnemonic (RAM only)</strong>' +
      '<textarea id="wbMnemonic" class="v3-textarea" spellcheck="false">' + (v.hidePrivate ? "•••• (hidden)" : esc(v.mnemonic)) + '</textarea></label>' +
      '<div id="wbValBox" class="v3-box ' + (unk.length || !v.derived ? "is-bad" : "is-ok") + '">' +
      (unk.length ? "Unknown words: " + esc(unk.join(", ")) : (v.derived ? "Valid BIP-39 (" + v.wordCount + " words · " + S.WORD_BITS[v.wordCount] + " bits)" : "Invalid checksum")) +
      '</div>' +
      '<div class="v3-col-3">' +
      '<label class="v3-box"><strong>Passphrase (25th word)</strong><input type="text" id="wbPp" class="v3-cmd-input" value="' + esc(v.passphrase) + '" placeholder="Optional" />' +
      '<span class="sub">Est: ' + ppBits + ' bits</span></label>' +
      '<label class="v3-box"><strong>Network</strong><select id="wbNet" class="v3-hud-select">' +
      '<option value="test"' + (v.network === "test" ? " selected" : "") + '>Testnet (tb1…)</option>' +
      '<option value="main"' + (v.network === "main" ? " selected" : "") + '>Mainnet (bc1…)</option>' +
      '</select></label>' +
      '<label class="v3-box"><strong>Account / Change / Rows</strong><div class="v3-sim-row">' +
      '<input type="number" id="wbAcct" min="0" max="20" value="' + v.account + '" />' +
      '<select id="wbChg"><option value="0"' + (v.change === 0 ? " selected" : "") + '>0 Receive</option><option value="1"' + (v.change === 1 ? " selected" : "") + '>1 Change</option></select>' +
      '<input type="number" id="wbCount" min="1" max="20" value="' + v.count + '" />' +
      '</div></label>' +
      '</div>' +
      '<div class="v3-table-wrap"><table class="v3-table"><thead><tr><th>#</th><th>BIP-86 Taproot</th><th>BIP-84 Native SegWit</th><th>BIP-49 Nested</th><th>BIP-44 Legacy</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>' +
      '</div>';

    el.querySelectorAll("[data-wb-wc]").forEach(function (b) {
      b.addEventListener("click", async function () {
        await S.mintVault(Number(b.getAttribute("data-wb-wc")));
        renderDeriveTab(el);
      });
    });
    el.querySelector("#wbMint").addEventListener("click", async function () {
      await S.mintVault(v.wordCount);
      renderDeriveTab(el);
    });
    el.querySelector("#wbHide").addEventListener("change", async function (ev) {
      await S.updateVaultOptions({ hidePrivate: Boolean(ev.target.checked) });
      renderDeriveTab(el);
    });
    el.querySelector("#wbMnemonic").addEventListener("change", async function (ev) {
      if (v.hidePrivate) return;
      await S.setVaultMnemonic(ev.target.value);
      renderDeriveTab(el);
    });
    el.querySelector("#wbPp").addEventListener("change", async function (ev) {
      await S.updateVaultOptions({ passphrase: ev.target.value });
      renderDeriveTab(el);
    });
    el.querySelector("#wbNet").addEventListener("change", async function (ev) {
      await S.updateVaultOptions({ network: ev.target.value });
      renderDeriveTab(el);
    });
    el.querySelector("#wbAcct").addEventListener("change", async function (ev) {
      await S.updateVaultOptions({ account: Number(ev.target.value) });
      renderDeriveTab(el);
    });
    el.querySelector("#wbChg").addEventListener("change", async function (ev) {
      await S.updateVaultOptions({ change: Number(ev.target.value) });
      renderDeriveTab(el);
    });
    el.querySelector("#wbCount").addEventListener("change", async function (ev) {
      await S.updateVaultOptions({ count: Number(ev.target.value) });
      renderDeriveTab(el);
    });
    el.querySelector("#wbSeedQr").addEventListener("click", async function () {
      if (!v.mnemonic || !global.BIP39Lab) return;
      var url = await global.BIP39Lab.qrDataUrl(v.mnemonic, { width: 220 });
      document.getElementById("v3QrImg").src = url;
      document.getElementById("v3QrText").textContent = "Practice Seed QR (" + v.wordCount + " words)";
      document.getElementById("v3QrModal").hidden = false;
    });
    el.querySelector("#wbPrintCard").addEventListener("click", function () {
      var pc = document.getElementById("v3PrintCard");
      if (pc) {
        var words = v.mnemonic.split(/\s+/);
        pc.innerHTML = "<h1>BIP-39 Practice Backup Card</h1><ol>" + words.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ol><p>Practice only. Never fund.</p>";
      }
      global.print();
    });
  }

  function renderEntropyTab(el) {
    var totalBits = Math.round(diceRolls.length * 2.585 + coinFlips.length);
    var pct = Math.min(100, Math.round((totalBits / 256) * 100));
    el.innerHTML =
      '<div class="v3-stage-card">' +
      '<h3>Entropy Pad (Dice &amp; Coin Rolls)</h3>' +
      '<div class="v3-sim-row">' +
      '<button type="button" class="btn secondary btn-sm" id="wbD1">+1 d6</button>' +
      '<button type="button" class="btn secondary btn-sm" id="wbD10">+10 d6</button>' +
      '<button type="button" class="btn secondary btn-sm" id="wbC1">+1 Coin</button>' +
      '<button type="button" class="btn secondary btn-sm" id="wbC10">+10 Coins</button>' +
      '<button type="button" class="btn secondary btn-sm" id="wbEntClr">Clear Pad</button>' +
      '<button type="button" class="btn btn-sm" id="wbEntMint">Mint From Pad → Vault</button>' +
      '</div>' +
      '<div class="v3-prog-track"><div class="v3-prog-fill" id="wbEntFill"></div></div>' +
      '<div class="v3-box ' + (totalBits >= 128 ? "is-ok" : "is-warn") + '">' +
      '<strong>Estimated Entropy:</strong> ' + totalBits + ' bits (' + diceRolls.length + ' d6 · ' + coinFlips.length + ' coins) — ' +
      (totalBits >= 128 ? "Sufficient for 128-bit+ security" : "Below 128-bit floor (~50 d6 or 128 coins)") +
      '</div></div>';
    el.querySelector("#wbEntFill").style.width = pct + "%";
    el.querySelector("#wbD1").addEventListener("click", function () { diceRolls.push(1 + (crypto.getRandomValues(new Uint8Array(1))[0] % 6)); renderEntropyTab(el); });
    el.querySelector("#wbD10").addEventListener("click", function () { for (var i = 0; i < 10; i++) diceRolls.push(1 + (crypto.getRandomValues(new Uint8Array(1))[0] % 6)); renderEntropyTab(el); });
    el.querySelector("#wbC1").addEventListener("click", function () { coinFlips.push(crypto.getRandomValues(new Uint8Array(1))[0] & 1); renderEntropyTab(el); });
    el.querySelector("#wbC10").addEventListener("click", function () { for (var i = 0; i < 10; i++) coinFlips.push(crypto.getRandomValues(new Uint8Array(1))[0] & 1); renderEntropyTab(el); });
    el.querySelector("#wbEntClr").addEventListener("click", function () { diceRolls = []; coinFlips = []; renderEntropyTab(el); });
    el.querySelector("#wbEntMint").addEventListener("click", async function () {
      await global.V3State.mintVault(totalBits >= 256 ? 24 : 12);
      activeTab = "derive";
      renderWorkbench(el.parentElement);
    });
  }

  async function renderPassphraseTab(el) {
    var v = await global.V3State.ensurePracticeVault(12);
    el.innerHTML =
      '<div class="v3-stage-card"><h3>Passphrase A vs B Comparator</h3>' +
      '<div class="v3-col-3">' +
      '<label class="v3-box"><strong>Passphrase A</strong><input type="text" id="wbPpA" class="v3-cmd-input" value="" /></label>' +
      '<label class="v3-box"><strong>Passphrase B</strong><input type="text" id="wbPpB" class="v3-cmd-input" value="vault-1" /></label>' +
      '</div><div id="wbPpCmpOut" class="v3-col-3"></div></div>';
    async function paint() {
      var a = el.querySelector("#wbPpA").value;
      var b = el.querySelector("#wbPpB").value;
      var ra = await global.BIP39Lab.deriveAddresses(v.mnemonic, a, { network: v.network, count: 1 });
      var rb = await global.BIP39Lab.deriveAddresses(v.mnemonic, b, { network: v.network, count: 1 });
      el.querySelector("#wbPpCmpOut").innerHTML =
        '<div class="v3-box"><strong>A (' + global.V3State.estimatePassphraseBits(a) + 'b)</strong><br/><code>' + esc(ra.bip84_p2wpkh) + '</code></div>' +
        '<div class="v3-box is-ok"><strong>B (' + global.V3State.estimatePassphraseBits(b) + 'b)</strong><br/><code>' + esc(rb.bip84_p2wpkh) + '</code></div>';
    }
    el.querySelector("#wbPpA").addEventListener("input", paint);
    el.querySelector("#wbPpB").addEventListener("input", paint);
    paint();
  }

  async function renderWatchTab(el) {
    var v = await global.V3State.ensurePracticeVault(12);
    var wo = v.watchOnly || (await global.BIP39Lab.exportWatchOnly(v.mnemonic, v.passphrase, { network: v.network, account: v.account }));
    var descs = global.BIP39Lab.descriptorsFromWatchOnly(wo, v.network);
    el.innerHTML =
      '<div class="v3-stage-card"><h3>Watch-Only Keys &amp; Output Descriptors</h3>' +
      wo.keys.map(function (k) {
        return '<div class="v3-box"><strong>' + esc(k.label) + ' (' + esc(k.path) + ')</strong><br/><code>' + esc(k.key) + '</code></div>';
      }).join("") +
      '<h4>Descriptors</h4>' +
      descs.descriptors.map(function (d) {
        return '<div class="v3-box"><strong>' + esc(d.label) + ':</strong> <code>' + esc(d.descriptor) + '</code></div>';
      }).join("") +
      '</div>';
  }

  function renderPsbtTab(el) {
    var SAMPLE = "cHNidP8BAHECAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////AaCGAQAAAAAAIgAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";
    el.innerHTML =
      '<div class="v3-stage-card"><h3>PSBT Inspector (Offline · No Sign)</h3>' +
      '<textarea id="wbPsbtIn" class="v3-textarea">' + SAMPLE + '</textarea>' +
      '<div class="v3-sim-row"><button type="button" class="btn btn-sm" id="wbPsbtRun">Inspect PSBT</button></div>' +
      '<div id="wbPsbtOut" class="v3-box">Paste base64 or hex PSBT above.</div></div>';
    el.querySelector("#wbPsbtRun").addEventListener("click", function () {
      var raw = el.querySelector("#wbPsbtIn").value;
      var res = global.BIP39Lab.inspectPsbt(raw);
      extractPsbtPrevTxids(raw);
      var o = el.querySelector("#wbPsbtOut");
      o.className = "v3-box " + (res.status === "ok" ? "is-ok" : "is-bad");
      o.textContent = res.detail;
    });
  }

  function renderMultisigTab(el) {
    var M = global.MultisigLab;
    var gen = M.generateDemoCosigners(3, { words: 12 });
    var built = M.buildMultisigFromText(gen.pubkeysText, 2, { bip67: true });
    el.innerHTML =
      '<div class="v3-stage-card"><h3>Multisig Builder (M-of-N P2SH &amp; P2WSH)</h3>' +
      '<div class="v3-box is-ok"><strong>2-of-3 P2WSH:</strong> <code>' + esc(built.p2wsh) + '</code><br/><strong>P2SH:</strong> <code>' + esc(built.p2sh) + '</code></div>' +
      '<div class="v3-col-3">' +
      gen.cosigners.map(function (c) {
        return '<div class="v3-box"><strong>' + esc(c.label) + '</strong><br/><code>' + esc(c.bip84Zpub.slice(0, 24)) + '…</code></div>';
      }).join("") + '</div></div>';
  }

  function renderShamirTab(el) {
    var S = global.ShamirLab;
    var SL = global.Slip39Lab;
    var sec = SL.randomMasterHex(16);
    var sh = S.splitSecret(S.fromHex(sec), 2, 3);
    var sl = SL.splitSingleGroup(sec, 2, 3, "");
    el.innerHTML =
      '<div class="v3-stage-card"><h3>Shamir GF(256) &amp; SLIP-39 Shares</h3>' +
      '<div class="v3-box"><strong>Practice Secret Hex:</strong> <code>' + esc(sec) + '</code></div>' +
      '<div class="v3-col-3">' +
      '<div class="v3-box"><strong>Shamir GF(256) 2-of-3</strong><br/><code>' + esc(S.encodeShare(sh[0])) + '</code></div>' +
      '<div class="v3-box"><strong>SLIP-39 2-of-3</strong><br/><code>' + esc(sl[0].split(" ").slice(0, 6).join(" ")) + '…</code></div>' +
      '</div></div>';
  }

  function renderNetworkTab(el) {
    el.innerHTML =
      '<div class="v3-stage-card"><h3>Opt-In Network (Address-Only)</h3>' +
      '<label><input type="checkbox" id="wbNetAck" /> Opt-in to public mempool.space lookups</label>' +
      '<div class="v3-sim-row"><button type="button" class="btn btn-sm" id="wbNetFetch" disabled>Fetch Fee Bands &amp; Tip</button></div>' +
      '<div id="wbNetOut" class="v3-box">Offline until acknowledged.</div></div>';
    var ack = el.querySelector("#wbNetAck");
    var btn = el.querySelector("#wbNetFetch");
    ack.addEventListener("change", function () { btn.disabled = !ack.checked; });
    btn.addEventListener("click", async function () {
      var o = el.querySelector("#wbNetOut");
      try {
        var f = global.NetworkApi.parseFeesJson(await global.NetworkApi.fetchJson(global.NetworkApi.feesUrl()));
        o.className = "v3-box is-ok";
        o.textContent = "Fastest: " + f.bands.fastestFee + " sat/vB · Hour: " + f.bands.hourFee + " sat/vB";
      } catch (e) {
        o.className = "v3-box is-warn";
        o.textContent = "Unknown — " + e.message;
      }
    });
  }

  function renderWorkbench(root) {
    var TABS = [
      ["derive", "Derive & Backup"],
      ["entropy", "Entropy Pad"],
      ["passphrase", "Passphrase A/B"],
      ["watch", "Watch-Only"],
      ["psbt", "PSBT"],
      ["multisig", "Multisig"],
      ["shamir", "Shamir & SLIP-39"],
      ["network", "Opt-In Network"]
    ];
    root.innerHTML =
      '<div class="v3-tabs" role="tablist">' +
      TABS.map(function (t) {
        return '<button type="button" class="v3-tab' + (activeTab === t[0] ? " active" : "") + '" data-wb-tab="' + t[0] + '">' + esc(t[1]) + '</button>';
      }).join("") +
      '</div><div id="wbBody"></div>';

    root.querySelectorAll("[data-wb-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        activeTab = b.getAttribute("data-wb-tab");
        renderWorkbench(root);
      });
    });

    var body = root.querySelector("#wbBody");
    if (activeTab === "derive") renderDeriveTab(body);
    else if (activeTab === "entropy") renderEntropyTab(body);
    else if (activeTab === "passphrase") renderPassphraseTab(body);
    else if (activeTab === "watch") renderWatchTab(body);
    else if (activeTab === "psbt") renderPsbtTab(body);
    else if (activeTab === "multisig") renderMultisigTab(body);
    else if (activeTab === "shamir") renderShamirTab(body);
    else if (activeTab === "network") renderNetworkTab(body);
  }

  function renderGlossary(root) {
    var terms = (global.Bip39Glossary && global.Bip39Glossary.TERMS) || [];
    root.innerHTML =
      '<section class="v3-stage-card">' +
      '<h2>Searchable Custody Glossary</h2>' +
      '<input type="search" id="v3GlossSearch" class="v3-cmd-input" placeholder="Filter BIPs, scripts, security terms…" />' +
      '<div id="v3GlossList" class="v3-col-3"></div></section>';

    function paint(q) {
      var term = String(q || "").trim().toLowerCase();
      var filtered = terms.filter(function (t) {
        return !term || (t.title + " " + t.short + " " + t.body).toLowerCase().indexOf(term) >= 0;
      });
      root.querySelector("#v3GlossList").innerHTML = filtered.slice(0, 24).map(function (t) {
        return '<article class="v3-box"><strong>' + esc(t.title) + '</strong> <span class="chip">' + esc(t.group) + '</span><p class="sub">' + esc(t.short) + '</p><p>' + esc(t.body) + '</p></article>';
      }).join("") || '<p class="sub">No matching glossary terms.</p>';
    }
    root.querySelector("#v3GlossSearch").addEventListener("input", function (ev) { paint(ev.target.value); });
    paint("");
  }

  global.V3Workbench = {
    renderWorkbench: renderWorkbench,
    renderGlossary: renderGlossary,
    setTab: function (t) { activeTab = t; }
  };
})(typeof window !== "undefined" ? window : globalThis);
