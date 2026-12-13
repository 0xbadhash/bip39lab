/**
 * V2 use-case tracks — real BIP-39 via BIP39Lab bundle. No seed persistence.
 */
(function () {
  "use strict";
  var STORE = "bip39lab.v2";
  var mem = { mnemonic: "", lastRows: null, cardAck: false, bip39Ok: true, wordCount: 12, cosigners: null, maxStep: 0, network: "test", addrType: "bip84", pathPurpose: 84, woPurpose: 86, woPack: null, entEvents: [], entMnemonic: "", entWordCount: 12, entPp: "", slip39TriedOne: false, slip39TriedTwo: false, slip39PpDone: false };
  var D6_BITS = 2.58;
  var ENT_PAD_MAX = 200;
  var lastEntDelta = 0;
  function emptyCosigners() {
    return [0, 1, 2].map(function () {
      return { mnemonic: "", wordCount: 12, zpub: "" };
    });
  }
  function emptyTax() {
    return {
      restore: false,
      freeze: false,
      seedAsk: false,
      spend: false,
      lose: false,
      msAlone: false,
      msSend: false,
      msPaper: false,
      who: {},
      phone: false,
      malware: false,
      hw: false,
      usb: false,
      typed: false,
      sort: { exchange: "", phone: "", hardware: "", watch: "" },
      trap: ""
    };
  }
  var ENT_BITS = { 12: 128, 15: 160, 18: 192, 21: 224, 24: 256 };
  var ENT_BYTES = { 12: 16, 15: 20, 18: 24, 21: 28, 24: 32 };
  var PSBT_MIN = "cHNidP8A";
  var PSBT_STORY = "cHNidP8BAAoCAAAAAA==";
  var PSBT_PARTIAL = "cHNidP8AIgICAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAA";
  var PSBT_EX_TX = [
    {
      id: "4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b",
      label: "Genesis coinbase",
      why: "Block 0. The first bitcoin output. Public history.",
      snap: {
        txid: "4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b",
        status: { confirmed: true, block_height: 0 },
        vin: [{}],
        vout: [{ value: 5000000000 }],
        story:
          "Coinbase — no previous tx. One output: 50 BTC (5,000,000,000 sats). This is the first bitcoin output. The genesis coinbase is not a normal spendable UTXO."
      }
    },
    {
      id: "f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16",
      label: "First transfer",
      why: "Block 170. Ten BTC, Satoshi to Hal Finney. Public history.",
      snap: {
        txid: "f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16",
        status: { confirmed: true, block_height: 170 },
        vin: [{}],
        vout: [{}, {}],
        story: "First non-coinbase transfer: 10 BTC from Satoshi to Hal Finney. 1 input, 2 outputs. Confirmed in block 170."
      }
    },
    {
      id: "cca7507897abc89628f450e8b1e0c6fca4ec3f7b34cccf55f3f531c659ff4d79",
      label: "Pizza day",
      why: "Block 57044. Ten thousand BTC for two pizzas. Public history.",
      snap: {
        txid: "cca7507897abc89628f450e8b1e0c6fca4ec3f7b34cccf55f3f531c659ff4d79",
        status: { confirmed: true, block_height: 57044 },
        vin: [{}],
        vout: [{}, {}],
        story: "Pizza day: 10,000 BTC paid for two pizzas. 1 input, 2 outputs. Confirmed in block 57044. Public history, not a classroom fake."
      }
    },
    {
      id: "8bae12b5f4c088d940733dcd1455efc6a3a69cf9340e17a981286d3778615684",
      label: "OP_RETURN note",
      why: "Block 308570. A nulldata output stores ASCII on every full node. Not a payment to a person.",
      snap: {
        txid: "8bae12b5f4c088d940733dcd1455efc6a3a69cf9340e17a981286d3778615684",
        status: { confirmed: true, block_height: 308570 },
        vin: [{}],
        vout: [
          {
            value: 0,
            scriptpubkey_type: "op_return",
            scriptpubkey_asm: "OP_RETURN OP_PUSHBYTES_19 636861726c6579206c6f766573206865696469"
          },
          { value: 200000, scriptpubkey_type: "p2pkh" }
        ],
        story:
          "Classic OP_RETURN example. Output 0 is unspendable (0 sats) and carries the ASCII string “charley loves heidi”. Nodes may prune the UTXO; the bytes stay in the block forever. Not a token. Not a signature."
      }
    },
    {
      id: "6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799",
      label: "Inscription 0",
      why: "Block 767430. First Ordinal inscription — a PNG in Taproot witness, not OP_RETURN.",
      snap: {
        txid: "6fb976ab49dcec017f1e201e84395983204ae1a7c2abf7ced0a85d692e442799",
        status: { confirmed: true, block_height: 767430 },
        vin: [{ witness: ["00", "0063036f7264010109696d6167652f706e67"] }],
        vout: [{ value: 9678, scriptpubkey_type: "v0_p2wpkh" }],
        story:
          "Casey Rodarmor, 14 Dec 2022. Inscription 0 is a 793-byte image/png (sugar skull) in an OP_FALSE OP_IF “ord” envelope in the input witness. The output is a normal P2WPKH of 9,678 sats. The file is on every node that keeps witness data. Not a BIP-39 backup."
      }
    },
    {
      id: "f03cba9cbfb76889ad7c2cb1e0c8a6f9178bc3331d1e8fa861eb90e4c3f4b744",
      label: "Runestone etch",
      why: "Block 840000 (4th halving). Runes protocol: OP_RETURN OP_13 runestone.",
      snap: {
        txid: "f03cba9cbfb76889ad7c2cb1e0c8a6f9178bc3331d1e8fa861eb90e4c3f4b744",
        status: { confirmed: true, block_height: 840000 },
        vin: [{}],
        vout: [
          { value: 546, scriptpubkey_type: "v1_p2tr" },
          { value: 546, scriptpubkey_type: "v1_p2tr" },
          {
            value: 0,
            scriptpubkey_type: "op_return",
            scriptpubkey_asm: "OP_RETURN OP_PUSHNUM_13 OP_PUSHBYTES_45 020704ec8fc781e9e694a2e8b3b09094e5930701"
          }
        ],
        story:
          "Halving block 840000. This etch is UNCOMMON•GOODS•ARE•NOT•RARE (rune id 840000:1619). Output 2 is a 0-sat OP_RETURN with OP_13 — that prefix marks a Runestone, not ASCII love-notes and not an ordinal envelope. Practice inspect only. This tab does not mint runes."
      }
    }
  ];

  function psbtB64ToBytes(raw) {
    var s = String(raw || "").trim();
    if (!s) return null;
    var bytes;
    var i2;
    if (/^[0-9a-fA-F]+$/.test(s) && s.length % 2 === 0) {
      bytes = new Uint8Array(s.length / 2);
      for (i2 = 0; i2 < bytes.length; i2++) bytes[i2] = parseInt(s.slice(i2 * 2, i2 * 2 + 2), 16);
      return bytes;
    }
    try {
      var bin = atob(s.replace(/\s+/g, ""));
      bytes = new Uint8Array(bin.length);
      for (i2 = 0; i2 < bytes.length; i2++) bytes[i2] = bin.charCodeAt(i2);
      return bytes;
    } catch (e) {
      return null;
    }
  }

  function psbtReadCompact(bytes, i) {
    if (i >= bytes.length) return [0, i];
    var n = bytes[i++];
    if (n < 253) return [n, i];
    if (n === 253 && i + 1 < bytes.length) return [bytes[i] | (bytes[i + 1] << 8), i + 2];
    if (n === 254 && i + 3 < bytes.length) {
      return [
        (bytes[i] | (bytes[i + 1] << 8) | (bytes[i + 2] << 16) | (bytes[i + 3] << 24)) >>> 0,
        i + 4
      ];
    }
    return [0, bytes.length];
  }

  function parseTxPrevTxids(tx) {
    var out = [];
    if (!tx || tx.length < 10) return out;
    var i = 4;
    if (tx[4] === 0 && tx[5] === 1) i = 6;
    var vin;
    var pair = psbtReadCompact(tx, i);
    vin = pair[0];
    i = pair[1];
    var n;
    var j;
    var k;
    var hex;
    for (n = 0; n < vin && n < 16 && i + 36 <= tx.length; n++) {
      hex = "";
      for (j = 31; j >= 0; j--) {
        k = tx[i + j].toString(16);
        hex += k.length < 2 ? "0" + k : k;
      }
      if (/[1-9a-f]/i.test(hex)) out.push(hex);
      i += 32;
      i += 4;
      pair = psbtReadCompact(tx, i);
      i = pair[1] + pair[0] + 4;
    }
    return out;
  }

  function extractPsbtPrevTxids(raw) {
    var bytes = psbtB64ToBytes(raw);
    var ids = [];
    if (!bytes || bytes.length < 5) return ids;
    if (bytes[0] !== 112 || bytes[1] !== 115 || bytes[2] !== 98 || bytes[3] !== 116 || bytes[4] !== 255) {
      return ids;
    }
    var i = 5;
    var maps = 0;
    var keyLen;
    var valLen;
    var keyType;
    var pair;
    var slice;
    while (i < bytes.length) {
      if (bytes[i] === 0) {
        maps++;
        i++;
        continue;
      }
      pair = psbtReadCompact(bytes, i);
      keyLen = pair[0];
      i = pair[1];
      keyType = keyLen > 0 && i < bytes.length ? bytes[i] : -1;
      i += keyLen;
      if (i >= bytes.length) break;
      pair = psbtReadCompact(bytes, i);
      valLen = pair[0];
      i = pair[1];
      if (maps === 0 && keyType === 0 && valLen > 0 && i + valLen <= bytes.length) {
        slice = bytes.subarray(i, i + valLen);
        parseTxPrevTxids(slice).forEach(function (id) {
          if (ids.indexOf(id) < 0) ids.push(id);
        });
      }
      i += valLen;
    }
    return ids;
  }

  var psbtNetIds = [];

  function paintPsbtNet(ids, note) {
    var msg = $("v2PsbtNetMsg");
    var ack = $("v2PsbtNetAck");
    var open = $("v2PsbtNetOpen");
    var live = $("v2PsbtNetLive");
    psbtNetIds = ids && ids.length ? ids.slice() : [];
    if (!msg || !open) return;
    if (!psbtNetIds.length) {
      msg.textContent =
        "This classroom blob has no on-chain txid or input prevout. A public lookup would honestly say not found. Use a public example below, or paste a package that has a prevout. This tab did not fetch anything.";
      open.hidden = true;
      open.removeAttribute("href");
      if (live) live.textContent = "No fetch. Missing txs stay not found — never a fake confirm.";
      return;
    }
    msg.textContent = note
      ? String(note)
      : "Inspect found a prevout txid. Tick leak-ack to look it up on this tab via the same-origin mempool proxy. This tab does not call mempool.space. Network room stays available.";
    open.href = "../network.html?txid=" + encodeURIComponent(psbtNetIds[0]);
    open.hidden = !(ack && ack.checked);
    maybeFetchPsbtNet();
  }

  function findExTx(txid) {
    var i;
    for (i = 0; i < PSBT_EX_TX.length; i++) {
      if (PSBT_EX_TX[i].id === txid) return PSBT_EX_TX[i];
    }
    return null;
  }

  function hexToAsciiPrintable(hex) {
    var h = String(hex || "").replace(/[^0-9a-f]/gi, "");
    if (h.length < 2 || h.length % 2) return "";
    var s = "";
    var i;
    for (i = 0; i < h.length; i += 2) {
      var c = parseInt(h.slice(i, i + 2), 16);
      if (c >= 32 && c <= 126) s += String.fromCharCode(c);
      else s += "·";
    }
    return s;
  }
  function opReturnNotes(vout) {
    var notes = [];
    var i;
    for (i = 0; i < (vout || []).length; i++) {
      var o = vout[i] || {};
      var typ = String(o.scriptpubkey_type || o.type || "");
      var asm = String(o.scriptpubkey_asm || (o.scriptPubKey && o.scriptPubKey.asm) || "");
      if (typ !== "op_return" && typ !== "nulldata" && asm.indexOf("OP_RETURN") < 0) continue;
      var hexParts = [];
      var bits = asm.split(/\s+/);
      var b;
      for (b = 0; b < bits.length; b++) {
        if (/^[0-9a-f]+$/i.test(bits[b]) && bits[b].length >= 8 && bits[b].length % 2 === 0) hexParts.push(bits[b]);
      }
      var hex = hexParts.join("");
      var ascii = hexToAsciiPrintable(hex);
      var rune = /\bOP_PUSHNUM_13\b|\bOP_13\b/.test(asm);
      if (rune) {
        notes.push("output " + i + ": OP_RETURN OP_13 runestone (Runes protocol payload, not ASCII). hex " + (hex.slice(0, 24) || "…") + (hex.length > 24 ? "…" : ""));
      } else if (ascii && /[a-zA-Z]/.test(ascii)) {
        notes.push("output " + i + ": OP_RETURN ASCII “" + ascii.replace(/·+$/g, "") + "” (nulldata, 0 sats, unspendable)");
      } else {
        notes.push("output " + i + ": OP_RETURN data" + (hex ? " hex " + hex.slice(0, 32) + (hex.length > 32 ? "…" : "") : ""));
      }
    }
    return notes;
  }
  function witnessNotes(vin) {
    var notes = [];
    var i;
    for (i = 0; i < (vin || []).length; i++) {
      var w = (vin[i] && vin[i].witness) || [];
      var blob = Array.isArray(w) ? w.join("") : String(w || "");
      var asm = String((vin[i] && (vin[i].inner_witnessscript_asm || vin[i].witnessscript_asm)) || "");
      var hay = (blob + " " + asm).toLowerCase();
      if (hay.indexOf("6f7264") < 0 && hay.indexOf(" op_if ") < 0) continue;
      var mime = "";
      var bits = asm.split(/\s+/);
      var b;
      for (b = 0; b < bits.length; b++) {
        if (/^[0-9a-f]+$/i.test(bits[b]) && bits[b].length >= 8 && bits[b].length % 2 === 0 && bits[b] !== "6f7264") {
          var a = hexToAsciiPrintable(bits[b]);
          if (/^(text|image|application)\//i.test(a)) mime = a.replace(/·/g, "");
        }
      }
      notes.push(
        "input " +
          i +
          " witness: ordinal envelope (OP_FALSE OP_IF “ord”)." +
          (mime ? " content-type " + mime + "." : "") +
          " File lives in witness, not OP_RETURN."
      );
    }
    return notes;
  }
  function paintTxInspect(live, data, how, story) {
    var storyEl = $("v2TxStory");
    if (storyEl) {
      var body = story
        ? String(story).replace(/\n/g, " ")
        : "Classroom description of why this tx is famous. The box on the right is only what the explorer returned.";
      storyEl.innerHTML = "<strong>What this is (classroom)</strong>" + body;
    }
    if (!live) return;
    var st = (data && data.status) || {};
    var vin = (data && data.vin) || [];
    var vout = (data && data.vout) || [];
    var vinN = vin.length != null ? vin.length : "";
    var voutN = vout.length != null ? vout.length : "";
    var outLines = [];
    var oi;
    for (oi = 0; oi < vout.length; oi++) {
      var sat = vout[oi] && vout[oi].value != null ? Number(vout[oi].value) : NaN;
      var typ = (vout[oi] && (vout[oi].scriptpubkey_type || vout[oi].type)) || "";
      if (isFinite(sat)) {
        outLines.push(
          "output " +
            oi +
            ": " +
            sat +
            " sats (" +
            (sat / 1e8).toFixed(8) +
            " BTC)" +
            (typ ? " type=" + typ : "")
        );
      }
    }
    var extra = opReturnNotes(vout).concat(witnessNotes(vin));
    var via = how === "live" ? (v2LastMempoolVia || "public explorer") : "classroom snapshot";
    var lines = [
      how === "live"
        ? "On the chain (live " + via + ")."
        : "On the chain (classroom snapshot — live lookup missed). Real mainnet facts, not a fake confirm.",
      "txid " + ((data && data.txid) || ""),
      st.confirmed != null ? "confirmed: " + st.confirmed : "",
      st.block_height != null ? "block height: " + st.block_height : "",
      vinN !== "" ? "inputs: " + vinN : "",
      voutN !== "" ? "outputs: " + voutN : "",
      outLines.join("\n"),
      extra.length ? "On-chain data:\n" + extra.join("\n") : "",
      "This is not a signature and not a broadcast."
    ];
    live.textContent = lines.filter(Boolean).join("\n");
  }

  var MEMPOOL_PUBLIC = "https://mempool.space/api";
  var v2LastMempoolVia = "";
  function v2FetchMempool(path, asText) {
    var p = String(path || "");
    if (
      p.indexOf("..") !== -1 ||
      !(
        p === "/v1/fees/recommended" ||
        p === "/blocks/tip/height" ||
        p === "/mempool" ||
        /^\/tx\/[0-9a-fA-F]{64}$/.test(p) ||
        /^\/address\/[1-9A-HJ-NP-Za-km-z]{26,90}$/.test(p)
      )
    ) {
      return Promise.reject(new Error("mempool path not allowed"));
    }
    function once(base) {
      var cred = base.indexOf("https://") === 0 ? "omit" : "same-origin";
      var via = base.indexOf("https://") === 0 ? "mempool.space" : "/api/mempool";
      return fetch(base + path, { credentials: cred }).then(function (res) {
        if (!res.ok) {
          var err = new Error("HTTP " + res.status);
          err.status = res.status;
          throw err;
        }
        v2LastMempoolVia = via;
        return asText ? res.text() : res.json();
      });
    }
    return once("/api/mempool").catch(function () {
      return once(MEMPOOL_PUBLIC);
    });
  }

  function maybeFetchPsbtNet() {
    var live = $("v2PsbtNetLive");
    var ack = $("v2PsbtNetAck");
    if (!live) return;
    if (!psbtNetIds.length) return;
    var txid = psbtNetIds[0];
    var ex = findExTx(txid);
    if (!ack || !ack.checked) {
      live.textContent =
        "Tick leak-ack, then Inspect this transaction. Live lookup via /api/mempool, then mempool.space; classroom snapshot if both miss.";
      return;
    }
    live.textContent = "Looking up " + txid + " (proxy, then mempool.space)…";
    v2FetchMempool("/tx/" + encodeURIComponent(txid), false)
      .then(function (data) {
        if (!data) return;
        var story = ex ? ex.label + " — " + ex.why + (ex.snap && ex.snap.story ? "\n" + ex.snap.story : "") : "";
        paintTxInspect(live, data, "live", story);
      })
      .catch(function (e) {
        if (ex && ex.snap) {
          paintTxInspect(live, ex.snap, "snap", ex.label + " — " + ex.why + "\n" + (ex.snap.story || ""));
          return;
        }
        var m = e && e.message ? String(e.message) : String(e);
        if (/HTTP 404/.test(m)) {
          live.textContent =
            "Not found. That is honest — this id is not on the public chain (classroom samples often 404). Not a fake confirm.";
          return;
        }
        live.textContent =
          "Lookup unavailable. Unknown is not a fake zero or a fake confirm. Pick a named example (Genesis, OP_RETURN, Inscription 0, Runestone…) for a classroom snapshot.";
      });
  }

  var TRACKS = [
    { id: 1, level: "Starter", title: "First wallet", job: "Make a practice phrase and one receive address.", done: "You made words, saw the card, and know the address is not the secret. You will not send coins here." },
    { id: 2, level: "Starter", title: "Paper backup", job: "Write it on paper. Do not photo it.", done: "The numbered card is the backup. No photo or cloud of a funded phrase." },
    { id: 3, level: "Beginner", title: "Add a hidden 25th word", job: "Same words + a different extra secret = a different wallet.", done: "Empty extra secret and a test secret make two addresses. Forget the test secret and that vault is gone." },
    { id: 4, level: "Beginner", title: "Path folders", job: "A path is a folder; words do not change.", done: "You changed folder or index. The words stayed the same." },
    { id: 5, level: "Beginner", title: "Watch-only", job: "Show a public viewing key. Never paste the words.", done: "You saw a viewing key, not the words. Watch apps never get the seed." },
    { id: 6, level: "Intermediate", title: "Shared custody multisig", job: "Two of three people can spend. Each keeps their own words.", done: "These are separate keys. They are not pieces of one phrase." },
    { id: 7, level: "Intermediate", title: "Split secret Shamir", job: "Cut one secret into pieces. Pieces are not cosigners.", done: "Shares rebuild one secret. They are not cosigner keys." },
    { id: 8, level: "Intermediate", title: "PSBT / air-gap", job: "Read a half-built payment here. Sign and send elsewhere.", done: "You inspect the package here. You sign offline elsewhere. You broadcast from a hot machine. Never paste the seed." },
    { id: 9, level: "Intermediate", title: "xpub privacy", job: "A viewing key cannot spend. It still shows every future receive.", done: "You saw forum and support leaks fail. One invoice is not the whole account. Five future addresses appeared. Spend still failed. UC5 already taught export." },
    { id: 10, level: "Advanced", title: "Network leak", job: "Opt-in public lookup here. Unknown is not zero.", done: "You fetched fees or an address after leak-ack. Address-only. Never the words." },
    { id: 11, level: "Beginner", title: "They hold the keys", job: "A company keeps the keys. You only have a login.", done: "You sorted who holds the keys. A login is not recovery words." },
    { id: 12, level: "Beginner", title: "Hot wallet vs hardware signer", job: "Same words, different where they live.", done: "Phone keys are hot. Hardware keeps the seed on the device. Typing the seed into a computer still kills the vault." },
    { id: 13, level: "Beginner", title: "Hot vs cold", job: "Online keys vs offline keys. Brand is not the split.", done: "Daily spend can be hot. Savings stay cold or watch-only. Sort exchange, phone, hardware, watch-only." },
    { id: 14, level: "Beginner", title: "Weak dice still make words", job: "A short pad can still print 12 or 24 words. Word count is not enough randomness.", done: "A few rolls can still print words. Those words can still be too weak. Word count is not enough." },
    { id: 15, level: "Beginner", title: "Pad then a 25th word", job: "Roll the pad first. A longer extra secret does not fix a short pad.", done: "You rolled the pad first, then added a 25th word. A longer extra secret does not fix a weak pad." },
    { id: 16, level: "Starter", title: "Prove the backup works", job: "Hide the card. Type from paper. Same receive address.", done: "Same receive address from typed words. No photo. Practice phrase only." },
    { id: 17, level: "Beginner", title: "Choose setup by amount", job: "Match daily, mid, and large to different objects.", done: "Daily on a hot spend. Mid on hardware. Large as 2-of-3. Not all on an exchange." },
    { id: 18, level: "Intermediate", title: "If I cannot speak", job: "Watch an heir fail on missing objects while you can still fix it.", done: "You saw chat, a missing extra secret, and one-of-three keys fail. The packet holds a map, not the live seed. Not a will." },
    { id: 19, level: "Beginner", title: "See a first receive", job: "Compare the full address. Wait. Leave surprise dust alone.", done: "You caught a lookalike address, waited for a confirmation, and left bait dust unspent. Never fund this practice phrase." },
    { id: 20, level: "Beginner", title: "Metal backup", job: "Paper burns. Pick a metal that survives fire and flood — and know which metals fail.", done: "You can name a safe metal, reject aluminium, accept 4-letter stamps, and still refuse any photo of the plate." },
    { id: 21, level: "Intermediate", title: "Collaborative custody", job: "You hold two keys. A company holds one. They can co-sign. They cannot steal. They cannot freeze you if you still have both keys.", done: "2-of-3: you can spend alone with your two keys. One company key cannot steal or freeze that spend. They can refuse to help if you lost a key." },
    { id: 22, level: "Beginner", title: "Hardware ceremony", job: "Check the device before a seed is born. Do not type words into the laptop.", done: "Seed stays on the device. A USB cable is not an air-gap." },
    { id: 23, level: "Intermediate", title: "Air-gap signing loop", job: "Build online, sign offline, send from hot.", done: "Four steps in order. This tab never signs." },
    { id: 24, level: "Intermediate", title: "Geographic keys", job: "Home, elsewhere, a person — not two keys in one building.", done: "Three keys not clustered in one building." },
    { id: 25, level: "Advanced", title: "Silent payments (BIP-352)", job: "Reuse is a camera. A silent code makes a new on-chain mailbox each send.", done: "You saw reuse link payments, two classroom silent sends differ, and a silent code is not a BIP-84 receive." },
    { id: 26, level: "Advanced", title: "Own node", job: "A public explorer is someone else’s view, not your node.", done: "This tab does not run a node. Lookups stay opt-in Network." },
    { id: 27, level: "Advanced", title: "UTXO / coin control", job: "Spend one practice coin. Change returns to a different folder.", done: "You saw a spend consume one piece and return change to a different folder. The words stayed the same." },
    { id: 28, level: "Advanced", title: "CoinJoin / privacy", job: "A leftover piece (UTXO) spent with another looks like one owner. A joint spend obfuscates who paid. It is not a backup.", done: "You combined two pieces and saw the link. You saw equal outputs hide which is yours. Mixing is not custody. This tab never signs." },
    { id: 29, level: "Advanced", title: "Duress / decoy passphrase", job: "Same words, two extras: two funded vaults. A wipe PIN does not delete coins on the chain.", done: "You funded empty vs extra (practice). Ledger two PINs / Coldcard wipe do not erase the chain. Not safety advice." },
    { id: 30, level: "Advanced", title: "BIP-85 child seeds", job: "Mint one practice child. The parent card is still required.", done: "You minted one practice child and you know it does not replace the parent card." },
    { id: 31, level: "Advanced", title: "SLIP-39 for people", job: "People hold word shares. UC7 hex stays educational.", done: "Suite lives in the SLIP-39 room. Combine is recovery, not a cosign." },
    { id: 32, level: "Advanced", title: "SeedXOR all-parts split", job: "Split this BIP-39 card (12–24 words). Every part is required.", done: "You split the live card, saw combine fail without every part, and restored the same words." },
    { id: 33, level: "Advanced", title: "Timelock dead-man (practice)", job: "Heir cannot spend until a timer expires. Owner refresh resets it.", done: "Educational timer only. This tab never signs. Not legal counsel." },
    { id: 34, level: "Advanced", title: "Descriptor / policy backup", job: "Refresh a public descriptor from this phrase and explain one line.", done: "You refreshed a public descriptor from the practice phrase and explained one line. You did not paste a private key." },
    { id: 35, level: "Advanced", title: "Same words, wrong app", job: "Twelve English words are not always a BIP-39 backup. Electrum uses the same kind of words with a different recipe. Restore in the wrong app and you open a different wallet.", done: "You saw a BIP-39 restore of these words, then marked them as Electrum: that restore is the wrong vault. This tab does not run Electrum." },
    { id: 36, level: "Intermediate", title: "Trusted helper drill", job: "Practice what a recovery contact may hold — and what they must never hold. No real social recovery here.", done: "You named helper-safe objects vs seed/login secrets. Practice only. This tab does not run social recovery." }
  ];

  var PATHS = [
    { id: "start", title: "Start here", blurb: "1 Make words · 2 The card is the backup · 3 Prove it works.", ids: [1, 2, 16] },
    { id: "keys", title: "Keys and backup", blurb: "1 Add a hidden 25th word · 2 Weak dice still make words · 3 Pad then a 25th word.", ids: [3, 14, 15, 20, 22] },
    { id: "watch", title: "Addresses and watch", blurb: "1 Folders · 2 Watch only · 3 Viewing-key privacy · 4 First receive · 5 Silent payments.", ids: [4, 5, 9, 19, 25] },
    { id: "custody", title: "Who holds the keys", blurb: "1 They hold · 2 Hot vs hardware · 3 Hot vs cold · 4 How much.", ids: [11, 12, 13, 17] },
    { id: "shared", title: "Shared and air-gap", blurb: "1 Multisig keys · 2 Shamir shares · 3 PSBT air-gap.", ids: [6, 7, 8, 10, 21, 23] },
    { id: "life", title: "Over time", blurb: "1 If I cannot speak · 2 Places for keys · 3 Trusted helper.", ids: [18, 24, 36] },
    { id: "adv", title: "Advanced", blurb: "1 Own node · 2 Coin pieces · 3 Mixing · 4 Child seeds.", ids: [26, 27, 28, 29, 30, 31] },
    { id: "odd", title: "Odd recoveries", blurb: "1 All-parts XOR · 2 Timelock FSM · 3 Policy string · 4 Same words, two apps.", ids: [32, 33, 34, 35] }
  ];
  var SUGGESTED = [1, 2, 16, 3, 4, 5, 19, 11, 12, 13, 17, 14, 15, 20, 6, 7, 8, 10, 18, 21, 22, 23, 24, 36, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35];
  var pickerFilter = "start";
  var GATES = {
    1: { is: "Make practice words and look at the numbered card before any address.", isnt: "Do not import these words. Do not send coins here." },
    2: { is: "The numbered card is the backup. Write it by hand.", isnt: "A photo, print, or cloud copy is not the backup discipline." },
    3: { is: "Same words plus a different extra secret make a different wallet.", isnt: "The extra secret is not a PIN. Forgetting it is not a reset." },
    4: { is: "A path is a folder. The words stay put.", isnt: "A new folder is not a new backup." },
    5: { is: "Give a watch app a public viewing key.", isnt: "Do not paste the recovery words into a watch-only app." },
    6: { is: "Two of three people sign. Each has a full phrase.", isnt: "This is not cutting one phrase into pieces (that is Shamir)." },
    7: { is: "One secret cut into practice pieces. Combine to recover.", isnt: "Not Trezor Suite words. A piece cannot sign a spend." },
    8: { is: "Read a half-built payment package offline.", isnt: "This tab never signs and never broadcasts. Never paste the seed." },
    9: { is: "Prove the leak: one account key shows future receives. It still cannot spend.", isnt: "Do not post the account key. This is not a second export pad. UC5 already showed the viewing key." },
    10: { is: "After leak-ack this tab may fetch same-origin /api/mempool. Address-only.", isnt: "A missing lookup is unknown, not zero coins. Never the words." },
    11: { is: "A company keeps the keys. You have a login.", isnt: "If you never got recovery words, you cannot spend on your own." },
    12: { is: "Same words. Phone keys vs a hardware device.", isnt: "USB is not an air-gap. Typing the seed into a computer still kills the vault." },
    13: { is: "Hot means keys can touch the internet. Cold means they do not.", isnt: "Brand name is not the split. Sort the four objects." },
    14: { is: "Few dice can still print 12 or 24 words. Word count is not enough.", isnt: "Minted words can still be weak. Do not fund a short pad." },
    15: { is: "Roll the pad first. Then maybe an extra secret.", isnt: "A longer extra secret does not fix a short pad." },
    16: { is: "Hide the card. Type from paper. Same receive address.", isnt: "Do not photograph the card. Do not use a funded phrase." },
    17: { is: "Match how much to which object.", isnt: "Do not put daily, mid, and large all on an exchange." },
    18: { is: "Rehearse the objects an heir needs. Fail in front of you.", isnt: "Do not put a seed in chat. This is not a will or legal counsel." },
    19: { is: "Compare the full receive string. Wait for a confirm. Leave surprise dust alone.", isnt: "Do not fund this practice phrase. Do not spend bait dust. Live lookup is Network." },
    20: { is: "Practice choosing a fire- and flood-resistant object for a funded seed.", isnt: "A shop, a product review site, or permission to photograph any plate." },
    21: { is: "2-of-3 shaped like phone + hardware + server. You hold two. A company holds one and can co-sign. They cannot steal. They cannot freeze a spend if you still have both keys.", isnt: "Not Shamir pieces. Not a login (UC11). Not three friends DIY. This tab does not run BitKey or Casa." },
    22: { is: "Check firmware before a seed is born. A seed that lived on a laptop stays a hot wallet.", isnt: "Do not import a laptop phrase into hardware and call it cold." },
    23: { is: "Build online, sign offline, broadcast from hot.", isnt: "This tab never signs." },
    24: { is: "Home, elsewhere, a person — three sites.", isnt: "Do not put two keys in one building." },
    25: { is: "A silent payment code makes a new on-chain output each send. Reuse of one bc1q is a camera.", isnt: "Not a BIP-84 receive string. This tab does not scan the chain or run live ECDH." },
    26: { is: "A public explorer is someone else’s view.", isnt: "This tab does not run your node." },
    27: { is: "Spend one practice coin. Change returns to the change folder. Words stay put.", isnt: "Do not treat the total as one coin. This tab does not broadcast." },
    28: { is: "UTXOs are leftover pieces. Combining them in one spend can link you. A joint spend with equal outputs obfuscates who paid whom. The chain still lists everything.", isnt: "Not a mixer brand. Not a backup. This tab never signs or broadcasts." },
    29: { is: "Same twelve words + a different extra secret = a different vault. Both can hold coins. A wipe PIN erases a device, not the chain.", isnt: "Not legal or personal-safety advice. Do not fund this practice phrase." },
    30: { is: "Mint one practice child from this parent. The parent card is still required.", isnt: "A child is not a backup of the parent. Do not fund practice children. The full matrix lives on classic Lab." },
    31: { is: "People hold product word shares. Dock the SLIP-39 room.", isnt: "UC7 hex is educational, not Suite." },
    32: { is: "Split this BIP-39 card (12–24 words) into full-looking parts. Recover needs every part.", isnt: "This is not Shamir 2-of-3. This is not SLIP-39. This is not the SeedXOR.com calculator." },
    33: { is: "A practice timer. Heir spend stays locked until it expires. Refresh resets.", isnt: "This tab never signs or broadcasts. Not a live CSV wallet. Not legal counsel." },
    34: { is: "Refresh a public descriptor from the practice phrase and explain one line.", isnt: "Do not paste a private key, seed, or WIF. Words alone can fail for scripted vaults." },
    35: { is: "These twelve English words look like a normal seed. Electrum can use the same word list with a different recipe, so the same words open a different wallet.", isnt: "Do not assume a BIP-39 restore is always right because the words are English. This tab does not run Electrum." },
    36: { is: "A trusted helper can hold a map, a sealed packet, or a call tree — never the live funded words and never your company login alone as if it were custody.", isnt: "This is practice only. This tab does not run social recovery, BitKey, or Casa." }
  };

  function $(id) { return document.getElementById(id); }
  function loadState() {
    try { return JSON.parse(sessionStorage.getItem(STORE) || "{}") || {}; } catch (e) { return {}; }
  }
  function saveState(s) {
    try { sessionStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* ignore */ }
  }
  function completedSet() {
    var s = loadState();
    return s.completed || [];
  }
  function markComplete(id) {
    var s = loadState();
    s.completed = s.completed || [];
    if (s.completed.indexOf(id) < 0) s.completed.push(id);
    s["gate" + id] = true;
    saveState(s);
  }
  function gated(id) {
    var s = loadState();
    return !!s["gate" + id];
  }
  function setGated(id) {
    var s = loadState();
    s["gate" + id] = true;
    saveState(s);
  }
  function hasAck() {
    return !!loadState().ack;
  }
  function setAck() {
    var s = loadState();
    s.ack = true;
    saveState(s);
  }

  function show(which) {
    ["viewPicker", "viewGate", "viewTrack"].forEach(function (id) {
      var el = $(id);
      if (el) el.classList.toggle("v2-hidden", id !== which);
    });
  }

  function pathFor(id) {
    var i;
    for (i = 0; i < PATHS.length; i++) {
      if (PATHS[i].ids.indexOf(id) >= 0) return PATHS[i].id;
    }
    return "all";
  }

  function nextInPath(pid) {
    var p = PATHS.filter(function (x) { return x.id === pid; })[0];
    var done = completedSet();
    var i;
    if (!p) return null;
    for (i = 0; i < p.ids.length; i++) {
      if (done.indexOf(p.ids[i]) < 0) return p.ids[i];
    }
    return null;
  }
  function nextSuggested() {
    var done = completedSet();
    var i;
    if (pickerFilter && pickerFilter !== "all") {
      var n = nextInPath(pickerFilter);
      if (n != null) return n;
    }
    for (i = 0; i < SUGGESTED.length; i++) {
      if (done.indexOf(SUGGESTED[i]) < 0) return SUGGESTED[i];
    }
    return null;
  }

  function starterReady() {
    var done = completedSet();
    return [1, 2, 16].every(function (id) { return done.indexOf(id) >= 0; });
  }

  var START_IDS = [1, 2, 16];
  var CARD_ATOM = {
    1: "assets/uc1-atom-entropy-words.svg",
    2: "assets/uc2-atom-card-object.svg",
    16: "assets/uc1-atom-phrase-ne-address.svg"
  };

  function startDotClass(id, done, currentId) {
    if (done.indexOf(id) >= 0) return "done";
    if (id === currentId) return "current";
    var ci = START_IDS.indexOf(currentId);
    var ii = START_IDS.indexOf(id);
    if (ci >= 0 && ii > ci) return "locked";
    return "empty";
  }

  function cardHtml(t, done, later, opts) {
    opts = opts || {};
    var isDone = done.indexOf(t.id) >= 0;
    var first = !!opts.current && !isDone;
    var atom = opts.atom || CARD_ATOM[t.id];
    var step = opts.step;
    return (
      '<button type="button" class="uc-card lvl-' +
      t.level +
      (isDone ? " done" : "") +
      (later && !isDone ? " later" : "") +
      (first ? " first-step" : "") +
      (step ? " uc-chapter" : "") +
      (step ? " step-" + step : "") +
      '" data-uc="' +
      t.id +
      '">' +
      (atom
        ? '<img class="uc-atom" src="' + atom + '" alt="" width="96" height="96">'
        : "") +
      '<div class="uc-card-body">' +
      (step
        ? '<span class="uc-step' +
          (isDone ? " is-done" : first ? " is-now" : "") +
          '">' +
          (isDone ? "✓" : step) +
          "</span>"
        : "") +
      (first ? '<span class="uc-first">Start</span>' : "") +
      "<h3>" +
      t.title +
      "</h3>" +
      '<p class="uc-job">' +
      t.job +
      "</p>" +
      '<div class="uc-id"><span class="uc-num">UC' +
      t.id +
      "</span><span class=\"uc-lvl\">" +
      t.level +
      "</span></div></div>" +
      "</button>"
    );
  }

  function renderPicker() {
    var grid = $("pickerGrid");
    var head = $("pickerHead");
    if (!grid) return;
    var done = completedSet();
    var nxt = nextSuggested();
    var nxtT = nxt ? TRACKS.filter(function (x) { return x.id === nxt; })[0] : null;
    var laterAdv = !starterReady();
    var startDoneN = START_IDS.filter(function (id) { return done.indexOf(id) >= 0; }).length;
    var startCurrent = null;
    START_IDS.forEach(function (id) {
      if (startCurrent == null && done.indexOf(id) < 0) startCurrent = id;
    });
    if (head) {
      var filters = [
        { id: "all", lab: "All paths" },
        { id: "start", lab: "Start here" },
        { id: "keys", lab: "Keys" },
        { id: "watch", lab: "Watch" },
        { id: "custody", lab: "Custody" },
        { id: "shared", lab: "Shared" },
        { id: "life", lab: "Over time" },
        { id: "adv", lab: "Advanced" },
        { id: "odd", lab: "Odd recoveries" }
      ];
      head.innerHTML =
        '<div class="v2-picker-lead">' +
        (nxtT
          ? '<button type="button" class="btn v2-continue' +
            (done.length ? "" : " pulse") +
            '" id="v2Continue" data-uc="' +
            nxtT.id +
            '">' +
            (done.length ? "Continue · " : "Start · ") +
            nxtT.title +
            "</button>"
          : '<p class="v2-picker-done-all">All listed tracks marked done.</p>') +
        '<div class="v2-start-prog">' +
        '<ol class="v2-start-dots" aria-label="Start here progress">' +
        START_IDS.map(function (id) {
          return '<li class="' + startDotClass(id, done, startCurrent) + '"></li>';
        }).join("") +
        "</ol>" +
        '<p class="v2-start-frac">' +
        startDoneN +
        " of 3 in Start here</p>" +
        '<p class="control-help v2-picker-count">' +
        done.length +
        " / " +
        TRACKS.length +
        " all paths</p></div></div>" +
        '<div class="v2-path-filters" role="group" aria-label="Filter paths">' +
        filters
          .map(function (f) {
            return (
              '<button type="button" class="v2-filter' +
              (pickerFilter === f.id ? " is-on" : "") +
              '" data-path-filter="' +
              f.id +
              '" aria-pressed="' +
              (pickerFilter === f.id ? "true" : "false") +
              '">' +
              f.lab +
              "</button>"
            );
          })
          .join("") +
        "</div>";
    }
    var showPaths = PATHS.filter(function (p) {
      return pickerFilter === "all" || pickerFilter === p.id;
    });
    grid.innerHTML = showPaths
      .map(function (p) {
        var cards = p.ids
          .map(function (id, ix) {
            var t = TRACKS.filter(function (x) { return x.id === id; })[0];
            if (!t) return "";
            var startish = p.id === "start";
            return cardHtml(t, done, p.id === "adv" && laterAdv, {
              step: startish ? ix + 1 : 0,
              current: startish && id === startCurrent,
              atom: startish ? CARD_ATOM[id] : ""
            });
          })
          .join("");
        var pathCurrent = null;
        p.ids.forEach(function (id) {
          if (pathCurrent == null && done.indexOf(id) < 0) pathCurrent = id;
        });
        var wantRail = true;
        var rail = wantRail
          ? '<ol class="v2-step-path" aria-hidden="true">' +
            p.ids.map(function (id, ix) {
              return (
                '<li class="' +
                startDotClass(id, done, pathCurrent) +
                '"><span>' +
                (done.indexOf(id) >= 0 ? "✓" : ix + 1) +
                "</span></li>"
              );
            }).join("") +
            "</ol>"
          : "";
        return (
          '<section class="v2-path' +
          (p.id === "start" ? " v2-path-hero" : "") +
          '" data-path="' +
          p.id +
          '"><header class="v2-path-h"><h2>' +
          p.title +
          "</h2><p>" +
          p.blurb +
          "</p></header>" +
          rail +
          '<div class="v2-picker-grid">' +
          cards +
          "</div></section>"
        );
      })
      .join("");
    if (pickerFilter === "start") {
      var keys = PATHS.filter(function (p) { return p.id === "keys"; })[0];
      var ghosts = (keys ? keys.ids : []).slice(0, 3).map(function (id) {
        var t = TRACKS.filter(function (x) { return x.id === id; })[0];
        if (!t) return "";
        return (
          '<button type="button" class="uc-ghost" data-path-filter="keys">' +
          '<span class="uc-next-lab">Next</span><strong>' +
          t.title +
          "</strong></button>"
        );
      }).join("");
      grid.innerHTML +=
        '<div class="v2-path-next">' +
        "<p>Next · Keys and backup</p>" +
        '<div class="v2-ghost-row">' +
        ghosts +
        "</div></div>";
    }
    function bindOpen(root) {
      if (!root) return;
      root.querySelectorAll("[data-uc]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          openUc(parseInt(btn.getAttribute("data-uc"), 10));
        });
      });
    }
    bindOpen(grid);
    bindOpen(head);
    document.querySelectorAll("[data-path-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        pickerFilter = btn.getAttribute("data-path-filter") || "all";
        renderPicker();
      });
    });
    show("viewPicker");
    $("panelTitle").textContent = "Use-case tracks";
    $("panelSub").textContent = "Follow the path. Tracks teach; rooms stay in the sidebar.";
  }

  function openUc(id) {
    var t = TRACKS.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    if (!gated(id)) {
      var g = GATES[id] || {
        is: "Offline practice. Not a funded wallet or a signer.",
        isnt: "Do not import these words. Do not send coins here."
      };
      $("gateTitle").textContent = "UC" + t.id + " — " + t.title;
      $("gateScope").innerHTML =
        '<div class="v2-gate-tight">' +
        '<div class="v2-callout is" id="gateIs"><strong>Is</strong> ' + g.is + "</div>" +
        '<div class="v2-callout isnt" id="gateIsnt"><strong>Is not</strong> ' + g.isnt + "</div>" +
        "</div>" +
        '<div class="v2-callout done" id="gateDone"><strong>Done when</strong> ' +
        t.done +
        "</div>";
      var gv = $("gateViz");
      if (gv) gv.innerHTML = vizHtml(id, { allDim: true, suffix: "Gate" });
      $("btnGateStart").onclick = function () {
        setGated(id);
        startTrack(id);
      };
      show("viewGate");
      applyViz(id, 0, "Gate");
      return;
    }
    startTrack(id);
  }

  var current = { id: 1, step: 0 };

  function stepsFor(id) {
    var map = {
      1: ["Generate", "Numbered card", "Receive address", "Try length", "Quiz", "Finish"],
      2: ["Card is backup", "Hand copy", "Print optional", "Quiz", "Finish"],
      3: ["Same words", "Compare A/B", "Quiz", "Finish"],
      4: ["Folders", "Toggle path", "Quiz", "Finish"],
      5: ["Public only", "Export", "Quiz", "Finish"],
      6: ["Show 2-of-3", "Three full seeds", "Vault map drill", "Quiz", "Finish"],
      7: ["Make the phrase", "Split into hex", "Try M shares", "SLIP-39 2-of-3", "Extra secret", "Quiz", "Finish"],
      8: ["Air-gap model", "Inspect sample", "Quiz", "Finish"],
      9: ["What the leak is", "Fail kits", "Five future addresses", "Quiz", "Finish"],
      10: ["Stay offline", "Opt-in Network", "Quiz", "Finish"],
      11: ["Who is they", "Company app", "You hold", "Quiz", "Finish"],
      12: ["Hot wallet on phone", "Hardware signer", "Quiz", "Finish"],
      13: ["Hot vs cold", "Daily vs savings", "Quiz", "Finish"],
      14: ["Few dice", "Words still weak", "Roll until enough", "Offline verify", "Quiz", "Finish"],
      15: ["Pad + words", "Add passphrase", "Quiz", "Finish"],
      16: ["Hide the card", "Type from paper", "Quiz", "Finish"],
      17: ["How much", "Place amounts", "Quiz", "Finish"],
      18: ["Heirs fail on objects", "Build the packet", "Open while alive", "Quiz", "Finish"],
      19: ["Compare the string", "Wait for a confirm", "Refuse dust", "Quiz", "Finish"],
      20: ["Paper fails", "Metals compared", "4 letters are enough", "Solid plate rules", "Quiz", "Finish"],
      21: ["Phone · hardware · server", "Steal vs freeze vs sign", "Cloud backup vs paper", "Quiz", "Finish"],
      22: ["Check firmware", "Laptop seed stays hot", "Quiz", "Finish"],
      23: ["Four steps", "Tap the loop", "Quiz", "Finish"],
      24: ["Three sites", "Place three keys", "Quiz", "Finish"],
      25: ["Reuse is a camera", "Two silent sends", "Not a BIP-84 receive", "Quiz", "Finish"],
      26: ["Not your node", "Opt-in lookup", "Quiz", "Finish"],
      27: ["Coins are pieces", "Two practice coins", "Spend one, change returns", "Quiz", "Finish"],
      28: ["What is a leftover piece", "Combining links you", "Equal outputs obfuscate", "Quiz", "Finish"],
      29: ["Two vaults, same words", "PIN vs wipe", "Chain still has the coins", "Quiz", "Finish"],
      30: ["Child is not a parent backup", "Mint one practice child", "Show child words + path", "Quiz", "Finish"],
      31: ["People + threshold", "Dock Suite", "Quiz", "Finish"],
      32: ["What SeedXOR is", "Split this phrase", "Show parts", "Combine", "Quiz", "Finish"],
      33: ["What the clock is", "Play 90 days", "Quiz", "Finish"],
      34: ["Practice shape", "Refresh from this phrase", "Paste and explain", "Quiz", "Finish"],
      35: ["Looks like BIP-39", "Wrong restore", "Quiz", "Finish"],
      36: ["Who is the helper", "Safe objects vs secrets", "Quiz", "Finish"]
    };
    return map[id] || ["Start", "Finish"];
  }

  function conceptsFor(id) {
    var c = {
      1: ["Random bits → words", "Backup card", "Address is not the secret"],
      2: ["Card object", "Hand copy only", "Passphrase stored apart"],
      3: ["Optional 25th", "New wallet", "Forgotten = loss"],
      4: ["Path = folder", "BIP purpose", "Index / change"],
      5: ["Watch-only", "zpub/xpub", "Never the seed"],
      6: ["M-of-N", "Public keys", "Vault map + vendors"],
      7: ["Threshold shares", "2-of-3 lists", "Extra secret ≠ 25th"],
      8: ["PSBT package", "Never sign here", "Broadcast elsewhere"],
      9: ["Cannot steal", "Account camera", "One invoice is not the account"],
      10: ["Page stays offline", "Address only", "Unknown is not zero"],
      11: ["They hold", "You hold", "Not BIP-39"],
      12: ["Hot software", "Hardware", "USB is not air-gap"],
      13: ["Hot vs cold", "Daily vs savings", "Four objects"],
      14: ["Few dice TOO LOW", "Words still weak", "Offline verify"],
      15: ["Pad is the source", "Passphrase extra", "Does not fix pad"],
      16: ["Hide the screen", "Checksum", "Same address"],
      17: ["Daily hot", "Mid hardware", "Large 2-of-3"],
      18: ["Missing objects", "Packet is a map", "Open while alive"],
      19: ["Test address", "Second view", "Unknown is not zero"],
      20: ["Paper fails", "Aluminium bad · stainless good", "Plate is still secret"],
      21: ["Phone · hardware · server", "Steal vs freeze", "Cloud ≠ BIP-39 paper"],
      22: ["Firmware", "Notes-file vault", "New seed on device"],
      23: ["Build PSBT", "Offline sign", "Broadcast elsewhere"],
      24: ["Home", "Elsewhere", "Not one building"],
      25: ["Same bc1q twice", "New mailbox each send", "Scan key ≠ BIP-84"],
      26: ["No node in this tab", "Unknown is not zero", "Network dock"],
      27: ["Coins are pieces", "Select one coin", "Change folder"],
      28: ["UTXO leftover", "Two inputs → one owner guess", "Joint equal outputs"],
      29: ["Empty vs extra secret", "Two PINs / wipe PIN", "Coins live on the chain"],
      30: ["Child is not backup", "Mint child #0", "Parent still required"],
      31: ["SLIP-39 words", "Not UC7 hex", "Room dock"],
      32: ["N-of-N parts", "Split this card", "All parts required"],
      33: ["Arm", "Expire", "Refresh"],
      34: ["Public descriptor", "Refresh from phrase", "Explain one line"],
      35: ["Same English", "BIP-39 restore", "Wrong vault"],
      36: ["Trusted helper", "Map not seed", "Practice only"]
    };
    return c[id] || ["A", "B", "C"];
  }

  function startTrack(id) {
    var gv = $("gateViz");
    if (gv) gv.innerHTML = "";
    current = { id: id, step: 0 };
    mem.cardAck = false;
    mem.maxStep = 0;
    mem.restoreHidden = false;
    mem.restoreOk = false;
    mem.restoreAddr = "";
    mem.tier = {};
    mem.simRecv = false;
    mem.loopClicks = [];
    mem.pathTouched = false;
    mem.shamirShares = null;
    mem.shamirSecret = "";
    mem.shamirDone = false;
    mem.shamirMnemonic = "";
    mem.shamirMN = { m: 2, n: 3 };
    mem.slip39Shares = null;
    mem.slip39Hex = "";
    mem.slip39Done = false;
    mem.slip39TriedOne = false;
    mem.slip39TriedTwo = false;
    mem.slip39PpDone = false;
    mem.psbtExI = null;
    mem.netSnap = false;
    mem.metalSeen = {};
    mem.metalPick = "";
    mem.fourOk = false;
    mem.fourWords = null;
    mem.plateKind = "";
    mem.geo = {};
    mem.xorA = "";
    mem.xorB = "";
    mem.xorOrig = "";
    mem.xorSrc = "";
    mem.xorAll = false;
    mem.xorFail = false;
    mem.xorRec = "";
    mem.descRefreshed = false;
    mem.descExplained = false;
    mem.descNote = "";
    mem.descExplain = "";
    mem.descPackRows = null;
    mem.descPurpose = 84;
    mem.descChain = null;
    mem.leak = null;
    mem.bip85 = null;
    mem.utxo = null;
    mem.tl = { armed: false, days: 0, expired: false, early: false, played: false, late: false, reset: false };
    mem.tlHeirTried = false;
    mem.inh = null;
    mem.descAck = false;
    mem.elBip = false;
    mem.elNote = "";
    mem.elAddr = "";
    if (id === 6) mem.cosigners = emptyCosigners();
    if (id === 14) {
      mem.entEvents = [];
      mem.entMnemonic = "";
      mem.entWordCount = 12;
      mem.entPp = "";
      lastEntDelta = 0;
    }
    if (id === 11 || id === 12 || id === 13) {
      if (mem.exLockTimer) {
        clearInterval(mem.exLockTimer);
        mem.exLockTimer = 0;
      }
      if (mem.drainTimer) {
        clearInterval(mem.drainTimer);
        mem.drainTimer = 0;
      }
      mem.tax = emptyTax();
    }
    renderTrack();
    show("viewTrack");
  }

  function conceptTarget(id, chipIndex) {
    var map = {
      1: [0, 2, 3],
      2: [0, 1, 2],
      3: [0, 1, 2],
      4: [0, 1, 2],
      5: [0, 1, 2],
      6: [0, 1, 2],  /* map step is 2 */
      7: [0, 1, 2],
      8: [0, 1, 2],
      9: [0, 1, 2],
      10: [0, 1, 2],
      11: [0, 2, 3],
      12: [0, 1, 2],
      13: [0, 1, 2],
      14: [0, 1, 3],
      15: [0, 1, 2],
      16: [0, 1, 2],
      17: [0, 1, 2],
      18: [0, 1, 2],
      19: [0, 1, 2],
      20: [0, 1, 3],
      21: [0, 1, 2],
      22: [0, 1, 2],
      23: [0, 1, 2],
      24: [0, 1, 2],
      25: [0, 1, 2],
      26: [0, 1, 2],
      27: [0, 1, 2],
      28: [0, 1, 2],
      29: [0, 1, 2],
      30: [0, 1, 2],
      31: [0, 1, 2],
      32: [0, 1, 2],
      33: [0, 1, 2],
      34: [0, 1, 2],
      35: [0, 1, 2],
      36: [0, 1, 2]
    };
    var row = map[id] || [0, 1, 2];
    return row[chipIndex] != null ? row[chipIndex] : 0;
  }

  function jumpTo(i) {
    var names = stepsFor(current.id);
    i = i | 0;
    if (i < 0 || i >= names.length) return;
    if (i > (mem.maxStep || 0)) return;
    if (i === current.step) return;
    current.step = i;
    renderTrack();
  }

  function renderRail(names, step) {
    var html = "";
    var maxS = Math.max(0, mem.maxStep || 0);
    names.forEach(function (n, i) {
      if (i) html += '<li class="arr" aria-hidden="true">→</li>';
      var cls = i === step ? "is-current" : i < step ? "is-done" : "";
      var can = i <= maxS;
      html += '<li class="' + cls + (can ? " is-jump" : "") + '">';
      if (can) {
        html +=
          '<button type="button" class="rail-jump" data-step="' +
          i +
          '"' +
          (i === step ? ' aria-current="step"' : "") +
          '><span class="num">' +
          (i + 1) +
          '</span><span class="name">' +
          n +
          "</span></button>";
      } else {
        html += '<span class="num">' + (i + 1) + '</span><span class="name">' + n + "</span>";
      }
      html += "</li>";
    });
    return html;
  }

  function atom(n, jump, src, alt, cap) {
    return { n: n, jump: jump, src: src, alt: alt, cap: cap };
  }
  var VIZ = {
    1: {
      forStep: function (s) { if (s <= 0) return 1; if (s === 1) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc1-atom-entropy-words.svg", "Random bits become numbered recovery words", "<strong>Plan · Random bits to words</strong><br/>Random bits become a numbered recovery phrase. That phrase is the secret."),
        atom(2, 1, "assets/uc1-atom-phrase-ne-address.svg", "Recovery phrase is not the same as a receive address", "<strong>Practice · Words are not the address</strong><br/>The words stay secret. The receive address is public and safe to share."),
        atom(3, 2, "assets/uc1-atom-one-to-many.svg", "One recovery phrase can make many receive addresses", "<strong>Review · One phrase, many addresses</strong><br/>The same words can make many receive addresses (different folder numbers).")
      ]
    },
    2: {
      forStep: function (s) { if (s <= 0) return 1; if (s === 2) return 3; return 2; },
      atoms: [
        atom(1, 0, "assets/uc2-atom-card-object.svg", "The numbered card is the backup object", "<strong>Plan · Card is the backup</strong><br/>The numbered cells are the backup object. A textarea on a screen is not."),
        atom(2, 1, "assets/uc2-atom-hand-not-photo.svg", "Hand copy is not the same as a photo or a print", "<strong>Practice · Hand copy is not a photo</strong><br/>Write the cells by hand while the computer is offline. Photograph and print are not an air-gap."),
        atom(3, 2, "assets/uc2-atom-passphrase-apart.svg", "Keep the passphrase in a different place from the word sheet", "<strong>Review · Passphrase stored apart</strong><br/>If there is a passphrase, store it in a different place from this sheet.")
      ]
    },
    3: {
      atoms: [
        atom(1, 0, "assets/uc3-atom-same-words.svg", "Same recovery words on both sides", "<strong>Plan · Same words</strong><br/>Both vaults start from the same numbered card."),
        atom(2, 1, "assets/uc3-atom-new-vault.svg", "A different extra secret makes a different vault", "<strong>Practice · Empty vs a test secret</strong><br/>Same words plus a different extra secret make a different receive address."),
        atom(3, 2, "assets/uc3-atom-forgotten-loss.svg", "A forgotten passphrase cannot be reset", "<strong>Review · Forgotten is loss</strong><br/>The lab cannot reset a forgotten passphrase. That vault is gone.")
      ]
    },
    4: {
      atoms: [
        atom(1, 0, "assets/uc4-atom-path-folder.svg", "A derivation path is a folder in the seed tree", "<strong>Plan · Path is a folder</strong><br/>Change the folder and the address changes. The recovery words do not."),
        atom(2, 1, "assets/uc4-atom-index.svg", "The last number is which receive address", "<strong>Practice · Index is the last number</strong><br/>Wallets ask for a new address so you do not reuse the first one."),
        atom(3, 2, "assets/uc4-atom-words-stay.svg", "Changing path does not rewrite the recovery words", "<strong>Review · Words stay</strong><br/>Only the last path number changes. The phrase is not rewritten.")
      ]
    },
    5: {
      atoms: [
        atom(1, 0, "assets/uc5-atom-vault-stays.svg", "The twelve words stay in the vault", "<strong>Plan · Vault stays</strong><br/>The recovery words stay on paper or a hardware signer."),
        atom(2, 1, "assets/uc5-atom-viewing-key.svg", "Export a public viewing key to the hot screen", "<strong>Practice · Viewing key leaves</strong><br/>A zpub or xpub is enough to list addresses. It cannot spend."),
        atom(3, 2, "assets/uc5-atom-never-words.svg", "Never paste the twelve words into a watch app", "<strong>Review · Never the twelve words</strong><br/>Pasting the mnemonic makes a hot wallet, not watch-only.")
      ]
    },
    6: {
      forStep: function (s) { if (s <= 0) return 1; if (s === 1) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc6-atom-mofn.svg", "Two of three signatures spend", "<strong>Plan · M-of-N signatures</strong><br/>N is how many keys. M is how many signatures move coins."),
        atom(2, 1, "assets/uc6-atom-three-phrases.svg", "Each cosigner has a whole recovery phrase", "<strong>Practice · Three whole phrases</strong><br/>Each cosigner keeps a full seed and shares only a zpub."),
        atom(3, 2, "assets/uc6-atom-not-shamir.svg", "Vault map + vendor diversity", "<strong>Review · Map and vendors</strong><br/>Back up the public vault map (BSMS-shaped). Prefer independent vendor classes. Lose map + one key and you may not rebuild.")
      ]
    },
    7: {
      atoms: [
        atom(1, 0, "assets/uc7-atom-one-secret.svg", "Shamir starts from one secret", "<strong>Plan · One secret</strong><br/>Shares are pieces of one blob, not cosigner keys."),
        atom(2, 1, "assets/uc7-atom-m-pieces.svg", "Any M shares rebuild the same secret", "<strong>Practice · M pieces rebuild</strong><br/>Any two of three practice shares rebuild the same hex secret."),
        atom(3, 2, "assets/uc7-atom-share-no-sign.svg", "A share cannot sign a bitcoin spend", "<strong>Review · A share cannot sign</strong><br/>Combining shares is recovery. It is not a two-person spend.")
      ]
    },
    8: {
      atoms: [
        atom(1, 0, "assets/uc8-atom-package.svg", "A PSBT is a portable unsigned package", "<strong>Plan · Package</strong><br/>A PSBT carries an incomplete spend between devices."),
        atom(2, 1, "assets/uc8-atom-no-seed.svg", "Inspect never needs the recovery phrase", "<strong>Practice · No seed</strong><br/>This card parses structure. It never asks for the twelve words."),
        atom(3, 2, "assets/uc8-atom-sign-elsewhere.svg", "Sign on a cold device and broadcast elsewhere", "<strong>Review · Sign elsewhere</strong><br/>Inspect here. Sign on a cold device you trust. Broadcast from a hot coordinator.")
      ]
    },
    9: {
      forStep: function (s) { if (s <= 0) return 1; if (s <= 2) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc9-atom-cannot-spend.svg", "A viewing key cannot steal coins", "<strong>Plan · Cannot spend</strong><br/>UC5 already exported the key. This track is the leak, not a second export."),
        atom(2, 1, "assets/uc9-atom-leaks-history.svg", "The same key is a camera on future receives", "<strong>Practice · Account camera</strong><br/>Forum posts, support tickets, and “it cannot spend so it is public” all leak the gap."),
        atom(3, 3, "assets/uc9-atom-watch-only.svg", "One invoice is not the account", "<strong>Review · Smaller leak</strong><br/>One receive string is not the whole chain. Five future addresses prove the gap. Spend still fails.")
      ]
    },
    10: {
      atoms: [
        atom(1, 0, "assets/uc10-atom-offline.svg", "Crypto stays here until you opt in", "<strong>Plan · Opt-in</strong><br/>No lookup until leak-ack. Then same-origin /api/mempool only."),
        atom(2, 1, "assets/uc10-atom-address-only.svg", "Lookups are address-only after opt-in", "<strong>Practice · Address only</strong><br/>Network lookups use addresses you chose. Never the mnemonic."),
        atom(3, 2, "assets/uc10-atom-unknown-not-zero.svg", "A failed lookup is unknown not zero", "<strong>Review · Unknown is not zero</strong><br/>A failed balance lookup must show unknown, never silent 0.")
      ]
    },
    11: {
      forStep: function (s) { if (s <= 1) return 1; if (s === 2) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc11-atom-they-hold.svg", "A company holds the keys", "<strong>Plan · They hold</strong><br/>They is a company: an exchange, a login-only app, sometimes a bank bitcoin balance."),
        atom(2, 2, "assets/uc11-atom-you-hold.svg", "You hold the recovery words", "<strong>Practice · You hold</strong><br/>If you have the words, you can spend. You can also lose them."),
        atom(3, 3, "assets/uc11-atom-not-a-wallet.svg", "A company app is not your wallet", "<strong>Review · Not your wallet</strong><br/>A login is not 12 words. You cannot open that balance in another wallet.")
      ]
    },
    12: {
      atoms: [
        atom(1, 0, "assets/uc12-atom-hot-phone.svg", "A phone app is a hot wallet", "<strong>Plan · Hot wallet on phone</strong><br/>Seed, private key, and public key sit on a phone that goes online."),
        atom(2, 1, "assets/uc12-atom-hardware.svg", "A hardware signer keeps keys on a dedicated device", "<strong>Practice · Hardware signer</strong><br/>The device signs. The words should never be typed into the computer."),
        atom(3, 2, "assets/uc12-atom-usb-not-airgap.svg", "USB to a laptop is not automatically air-gap", "<strong>Review · USB is not air-gap</strong><br/>A cable to a laptop is not the same as an air-gap. Typing the seed into a computer still kills the vault.")
      ]
    },
    13: {
      atoms: [
        atom(1, 0, "assets/uc13-atom-hot-cold.svg", "Hot versus cold is about whether keys are online", "<strong>Plan · Hot versus cold</strong><br/>Hot means the keys sit on a machine that talks to the internet. Cold means they do not. Brand is not the split."),
        atom(2, 1, "assets/uc13-atom-daily-savings.svg", "Daily spend can be hot. Savings stay cold or watch-only", "<strong>Practice · Daily versus savings</strong><br/>A small hot balance for spending is a choice. Savings belong on cold keys or watch-only."),
        atom(3, 2, "assets/uc13-atom-four-objects.svg", "Exchange, phone, hardware, watch-only are four different objects", "<strong>Review · Four objects</strong><br/>Exchange account, phone app, hardware signer, watch-only xpub. Four jobs. Do not mix them.")
      ]
    },
    14: {
      forStep: function (s) { if (s <= 0) return 1; if (s === 1) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc14-atom-few-dice.svg", "A few dice rolls are too little randomness", "<strong>Plan · Few dice</strong><br/>Roll a few times. You can still get words. Those words can still be too weak."),
        atom(2, 1, "assets/uc14-atom-words-weak.svg", "12 or 24 words from a short pad are still TOO LOW", "<strong>Practice · Words still weak</strong><br/>Hashing a short roll log can still print 12 or 24 words. Word count is not entropy."),
        atom(3, 2, "assets/uc14-atom-coin-tedious.svg", "Offline verify storyboard", "<strong>Review · Offline verify</strong><br/>Dice → device fingerprint → verify on an offline-saved tool. Never type funded words into an online bip39 website. Lab = offline classroom.")
      ]
    },
    15: {
      atoms: [
        atom(1, 0, "assets/uc14-atom-few-dice.svg", "The dice pad is the entropy source", "<strong>Plan · Pad first</strong><br/>Roll until the pad meets the phrase length. The 25th word comes after."),
        atom(2, 1, "assets/uc3-atom-same-words.svg", "A passphrase is an extra secret on the same words", "<strong>Practice · Extra secret</strong><br/>Same pad words + different passphrase = different vault. Estimate is teaching-only."),
        atom(3, 2, "assets/uc3-atom-forgotten-loss.svg", "A longer passphrase does not fix a short pad", "<strong>Review · Does not fix pad</strong><br/>Weak pad + strong-looking passphrase is still a weak source. Forgotten PP still loses that vault.")
      ]
    },
    16: {
      atoms: [
        atom(1, 0, "assets/uc2-atom-card-object.svg", "The numbered card is what you restore from", "<strong>Plan · Card object</strong><br/>Hide the screen. The paper (or metal) is the only copy you type from."),
        atom(2, 1, "../assets/catalyxt/custody/atom/hand-pen.svg", "Hand writing numbered words on a paper backup", "<strong>Practice · Type from paper</strong><br/>Checksum and the same receive address prove the backup works."),
        atom(3, 2, "assets/uc1-atom-phrase-ne-address.svg", "Same words must yield the same address", "<strong>Review · Same address</strong><br/>A photo of the screen is not a restore drill.")
      ]
    },
    17: {
      atoms: [
        atom(1, 0, "assets/uc13-atom-daily-savings.svg", "Daily spend can be hot", "<strong>Plan · How much</strong><br/>Coffee money is not a 2-of-3 ceremony."),
        atom(2, 1, "assets/uc13-atom-four-objects.svg", "Four objects for three amounts", "<strong>Practice · Place amounts</strong><br/>0.001 phone · 0.184 hardware · 2.0 2-of-3. Exchange is a trap for savings."),
        atom(3, 2, "assets/uc11-atom-they-hold.svg", "Exchange is they-hold", "<strong>Review · Not all on exchange</strong><br/>Putting every stack on a login is not amount-tiered setup.")
      ]
    },
    18: {
      forStep: function (s) { if (s <= 0) return 1; if (s <= 2) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc6-atom-three-phrases.svg", "Heirs fail on missing objects", "<strong>Plan · Missing kit</strong><br/>Words without the extra secret. One key of three. A chat screenshot. Fail now, not later."),
        atom(2, 1, "assets/uc6-atom-mofn.svg", "The packet is a map, not a second seed", "<strong>Practice · Packet</strong><br/>Descriptor, where keys live, next drill date. Never the live words plus the extra secret in the same envelope."),
        atom(3, 3, "assets/uc11-atom-not-a-wallet.svg", "Open it while you can still talk", "<strong>Review · Alive</strong><br/>This tab is not a will. UC16 restores. UC6 is keys. UC7 is shares. UC33 is a timer.")
      ]
    },
    19: {
      forStep: function (s) { if (s <= 0) return 1; if (s <= 1) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc1-atom-phrase-ne-address.svg", "Read the whole address before they send", "<strong>Plan · Compare</strong><br/>First and last letters can match a fake. Read the middle. Same screen as the wallet."),
        atom(2, 1, "assets/uc10-atom-unknown-not-zero.svg", "Seen is not yours yet", "<strong>Practice · Wait</strong><br/>0 confirmations = announced. ~1 confirmation ≈ 10 minutes in class. Do not spend it yet."),
        atom(3, 2, "assets/uc9-atom-cannot-spend.svg", "Surprise dust is bait", "<strong>Review · Leave dust</strong><br/>A tiny amount you did not ask for. Do not mix it with savings. Practice only. Live lookup is Network.")
      ]
    },
    20: {
      forStep: function (s) { if (s <= 0) return 1; if (s <= 2) return 2; return 3; },
      atoms: [
        atom(1, 0, "../assets/catalyxt/custody/atom/paper-fail.svg", "Paper burns and floods", "<strong>Plan · Paper fails</strong><br/>Fire and flood destroy paper. A funded seed wants a metal object."),
        atom(2, 1, "../assets/catalyxt/custody/atom/metals.svg", "Compare metals: aluminium fails, stainless survives", "<strong>Practice · Metals</strong><br/>Aluminium melts in a house fire. Stainless is the default. Titanium is premium. Still no photo."),
        atom(3, 3, "../assets/catalyxt/custody/atom/camera-slash.svg", "The plate is still a secret", "<strong>Review · Still secret</strong><br/>Four letters per word are enough. A photo of steel is not a backup. Solid plate, not loose tiles.")
      ]
    },
    21: {
      forStep: function (s) { if (s <= 0) return 1; if (s === 1) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc6-atom-mofn.svg", "Phone, hardware, server keys", "<strong>Plan · Three jobs</strong><br/>2-of-3 shaped like phone + hardware + company server. You hold two. Not Shamir pieces."),
        atom(2, 1, "assets/uc6-atom-three-phrases.svg", "One company key cannot steal", "<strong>Practice · Sign, not control</strong><br/>They cannot spend alone. If you still have both keys, they cannot freeze your spend either."),
        atom(3, 2, "assets/uc6-atom-not-shamir.svg", "Cloud backup vs BIP-39 paper", "<strong>Review · Two backup stories</strong><br/>Encrypted cloud mobile-key backup is not the same as BIP-39 paper words. This tab does not run BitKey or Casa.")
      ]
    },
    22: {
      atoms: [
        atom(1, 0, "assets/uc12-atom-hardware.svg", "Check firmware before a seed", "<strong>Plan · Unbox</strong><br/>Supply chain and firmware are the ceremony, not a USB driver in this tab."),
        atom(2, 1, "assets/uc12-atom-usb-not-airgap.svg", "Laptop seed stays hot", "<strong>Practice · Same words</strong><br/>Words that lived on a computer stay a software vault. Hardware does not un-steal them."),
        atom(3, 2, "assets/uc12-atom-hot-phone.svg", "New seed on the device", "<strong>Review · Separate vaults</strong><br/>Savings get a seed born on hardware. The laptop phrase stays hot.")
      ]
    },
    23: {
      atoms: [
        atom(1, 0, "assets/uc8-atom-package.svg", "Hot coordinator builds a PSBT", "<strong>Plan · Build</strong><br/>Online machine never sees the seed."),
        atom(2, 1, "assets/uc8-atom-no-seed.svg", "QR or SD to the offline signer", "<strong>Practice · Hand-off</strong><br/>This tab may show a fake QR. It does not sign."),
        atom(3, 2, "assets/uc8-atom-sign-elsewhere.svg", "Signed PSBT back, broadcast elsewhere", "<strong>Review · Broadcast</strong><br/>Inspect here. Sign cold. Broadcast hot. Four steps.")
      ]
    },
    24: {
      atoms: [
        atom(1, 0, "assets/uc6-atom-three-phrases.svg", "Three keys, three places", "<strong>Plan · Sites</strong><br/>Home, elsewhere, a person or institution."),
        atom(2, 1, "assets/uc6-atom-mofn.svg", "Do not cluster", "<strong>Practice · Map</strong><br/>Two keys in one building is a fire."),
        atom(3, 2, "assets/uc13-atom-four-objects.svg", "Ops, not M-of-N math", "<strong>Review · Geography</strong><br/>The threshold already exists. This track places the objects.")
      ]
    },
    25: {
      forStep: function (s) { if (s <= 0) return 1; if (s <= 1) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc9-atom-leaks-history.svg", "The same receive twice is a camera", "<strong>Plan · Reuse</strong><br/>Give the same bc1q twice and outsiders can link the two payments."),
        atom(2, 1, "assets/uc1-atom-one-to-many.svg", "A silent code cooks a new mailbox", "<strong>Practice · BIP-352</strong><br/>Same code, two sends, two different on-chain outputs. Classroom mixer — not a live scanner."),
        atom(3, 2, "assets/uc5-atom-never-words.svg", "Not a BIP-84 receive string", "<strong>Review · Scan ≠ import</strong><br/>Do not paste a silent code into an old wallet as zpub/receive. Scan looks; spend spends.")
      ]
    },
    26: {
      atoms: [
        atom(1, 0, "assets/uc10-atom-offline.svg", "This tab does not run a node", "<strong>Plan · No node in-tab</strong><br/>A public explorer is someone else's view."),
        atom(2, 1, "assets/uc10-atom-address-only.svg", "Lookups are opt-in", "<strong>Practice · Network dock</strong><br/>Address-only after you leave /v2/."),
        atom(3, 2, "assets/uc10-atom-unknown-not-zero.svg", "Unknown is not zero", "<strong>Review · Honesty</strong><br/>Failed lookup must not print 0.")
      ]
    },
    27: {
      forStep: function (s) { if (s <= 0) return 1; if (s <= 2) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc4-atom-path-folder.svg", "UTXOs are pieces", "<strong>Plan · Pieces</strong><br/>A wallet total hides which coins you spend."),
        atom(2, 1, "assets/uc4-atom-index.svg", "Spend one piece; change uses folder 1", "<strong>Practice · One coin</strong><br/>Pay from 0.05. Change returns to …/1/0. Words stay put."),
        atom(3, 3, "assets/uc4-atom-words-stay.svg", "Not Lab coin-control tools", "<strong>Review · Classroom only</strong><br/>Fake amounts. No broadcast. Deep coin control stays on classic Lab.")
      ]
    },
    28: {
      forStep: function (s) { if (s <= 0) return 1; if (s <= 1) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc4-atom-path-folder.svg", "A leftover piece is a UTXO", "<strong>Plan · Pieces</strong><br/>Your total is leftover coins from earlier payments, not one bank number. UC27 spent one piece. This track asks what happens if you spend two together."),
        atom(2, 1, "assets/uc9-atom-leaks-history.svg", "Two inputs, one guess", "<strong>Practice · Combine</strong><br/>Spend cafe leftover + salary leftover in one payment. An outsider often guesses one owner."),
        atom(3, 2, "assets/uc9-atom-watch-only.svg", "Equal outputs obfuscate", "<strong>Review · Joint spend</strong><br/>Many people, same-size outputs. Who paid the merchant is harder to tell. Still on the chain. Not a backup. No brand.")
      ]
    },
    29: {
      forStep: function (s) { if (s <= 0) return 1; if (s <= 1) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc3-atom-same-words.svg", "Same words, two extras, two vaults", "<strong>Plan · Two mailboxes</strong><br/>Empty extra vs a practice extra. Both addresses are real. Practice amounts only."),
        atom(2, 1, "assets/uc12-atom-hardware.svg", "Two PINs or a wipe PIN", "<strong>Practice · Device</strong><br/>Ledger: two PINs can open two extras. Coldcard: a wipe PIN erases the chip, not the chain."),
        atom(3, 2, "assets/uc3-atom-forgotten-loss.svg", "Coins live on the chain", "<strong>Review · Not on the box</strong><br/>Words + extra still open the vault after a wipe. This is not safety advice.")
      ]
    },
    30: {
      forStep: function (s) { if (s <= 0) return 1; if (s <= 2) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc1-atom-entropy-words.svg", "Parent can mint children", "<strong>Plan · BIP-85</strong><br/>One master, one practice child. Full matrix on classic Lab."),
        atom(2, 1, "assets/uc1-atom-one-to-many.svg", "Mint child number 0", "<strong>Practice · One child</strong><br/>Application 39. Twelve English words. Losing the parent loses the child."),
        atom(3, 3, "assets/uc1-atom-phrase-ne-address.svg", "Parent backup is still required", "<strong>Review · Not a backup</strong><br/>Do not fund the child. Dock remains #cardBip85.")
      ]
    },
    31: {
      atoms: [
        atom(1, 0, "assets/uc7-atom-one-secret.svg", "SLIP-39 is a product format", "<strong>Plan · Suite words</strong><br/>Operational inheritance uses SLIP-39 shares, not edu hex."),
        atom(2, 1, "assets/uc7-atom-m-pieces.svg", "Threshold people", "<strong>Practice · People</strong><br/>M of N human holders. Combine is recovery."),
        atom(3, 2, "assets/uc7-atom-share-no-sign.svg", "UC7 stays hex; dock the room", "<strong>Review · Dock</strong><br/>Open /slip39.html. This tab does not replace Suite.")
      ]
    },
    32: {
      forStep: function (s) { if (s <= 0) return 1; if (s <= 3) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc7-atom-one-secret.svg", "Each part looks like a full backup", "<strong>Plan · Full lists</strong><br/>SeedXOR-style N-of-N: every part is twelve words."),
        atom(2, 1, "assets/uc7-atom-m-pieces.svg", "You need every part", "<strong>Practice · All parts</strong><br/>Split this 12-word card. One missing list fails."),
        atom(3, 4, "assets/uc7-atom-share-no-sign.svg", "Not Shamir, not SLIP-39", "<strong>Review · Different job</strong><br/>UC7 is threshold hex. This is all-parts XOR of the live card.")
      ]
    },
    33: {
      atoms: [
        atom(1, 0, "assets/uc8-atom-package.svg", "Arm a dead-man timer", "<strong>Plan · Arm</strong><br/>CSV inactivity is the bitcoin idea. This tab is a classroom timer."),
        atom(2, 1, "assets/uc8-atom-no-seed.svg", "Heir waits; owner can refresh", "<strong>Practice · Tick</strong><br/>Advance simulated days. Refresh resets. No signature."),
        atom(3, 2, "assets/uc8-atom-sign-elsewhere.svg", "This tab never signs", "<strong>Review · No signer</strong><br/>Heir spend here is a state label, not a transaction.")
      ]
    },
    34: {
      forStep: function (s) { if (s <= 0) return 1; if (s <= 2) return 2; return 3; },
      atoms: [
        atom(1, 0, "assets/uc5-atom-viewing-key.svg", "Policy is a string you can lose", "<strong>Plan · Descriptor</strong><br/>wpkh / wsh / sortedmulti. Keys without the script can fail."),
        atom(2, 1, "assets/uc5-atom-viewing-key.svg", "Refresh from this phrase, then explain", "<strong>Practice · Public only</strong><br/>Refresh a watch-only descriptor. Refuse xprv, seed, and WIF."),
        atom(3, 3, "assets/uc6-atom-not-shamir.svg", "Not UC5 export alone", "<strong>Review · Extra object</strong><br/>UC5 shows a viewing key. This track is the policy line wallets import.")
      ]
    },
    35: {
      atoms: [
        atom(1, 0, "assets/uc35-atom-same-words-two-apps.svg", "Same 12 words", "<strong>Plan · Two apps</strong><br/>BIP-39 and Electrum can show the same English words. Different recipe. Different wallet."),
        atom(2, 1, "assets/uc35-atom-same-words-two-apps.svg", "Wrong restore", "<strong>Practice · BIP-39 first</strong><br/>Open these words as BIP-39. Then say they were Electrum: that mailbox is the wrong vault."),
        atom(3, 2, "assets/uc35-atom-same-words-two-apps.svg", "This tab does not run Electrum", "<strong>Review · No fake address</strong><br/>We will not invent an Electrum address. The lesson is the trap.")
      ]
    },
    36: {
      atoms: [
        atom(1, 0, "assets/uc18-face-cannot-speak.svg", "Name a trusted helper", "<strong>Plan · Helper</strong><br/>A recovery contact is a person you practise with — not a second seed holder by default."),
        atom(2, 1, "assets/uc18-face-packet.svg", "Safe objects only", "<strong>Practice · Map not seed</strong><br/>Helper may hold a vault map, sealed packet instructions, or a call tree. Never live funded words."),
        atom(3, 2, "assets/uc18-face-watch-fail.svg", "Practice only", "<strong>Review · No social recovery here</strong><br/>This tab does not run social recovery. Drill the story while you can still talk (UC18 adjacent).")
      ]
    }
  };

  function defaultVizStep(s) {
    if (s <= 0) return 1;
    if (s === 1) return 2;
    return 3;
  }

  function vizHtml(id, opts) {
    var spec = VIZ[id];
    if (!spec) return "";
    opts = opts || {};
    var maxS = Math.max(0, mem.maxStep || 0);
    return (
      '<div class="uc-viz" id="uc' +
      id +
      (opts.suffix || "") +
      'Viz">' +
      spec.atoms
        .map(function (a) {
          var can = !opts.allDim && a.jump <= maxS;
          return (
            '<button type="button" class="atom dim" data-atom="' +
            a.n +
            '" data-concept-step="' +
            a.jump +
            '"' +
            (can ? "" : " disabled") +
            '><img src="' +
            a.src +
            '" alt="' +
            a.alt +
            '"><p class="cap">' +
            a.cap +
            "</p></button>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function applyViz(id, step, suffix) {
    var spec = VIZ[id];
    if (!spec) return;
    var n = String((spec.forStep || defaultVizStep)(step));
    var sel = "#uc" + id + (suffix || "") + "Viz [data-atom]";
    var fn = function (k) {
      k = String(k | 0);
      document.querySelectorAll(sel).forEach(function (el) {
        var on = el.getAttribute("data-atom") === k;
        el.classList.toggle("hi", on);
        el.classList.toggle("dim", !on);
      });
    };
    window["uc" + id + "SetViz"] = fn;
    fn(n);
  }

  function renderConcepts(id, step, nSteps) {
    if (VIZ[id]) return vizHtml(id);
    var cs = conceptsFor(id);
    var maxS = Math.max(0, mem.maxStep || 0);
    return cs
      .map(function (t, i) {
        var target = conceptTarget(id, i);
        var can = target <= maxS;
        var nextT = i < 2 ? conceptTarget(id, i + 1) : 99;
        var here = target === step || (target < step && step < nextT) || (i === 2 && step > target);
        var cls = "c" + (here ? " hi" : "") + (can ? " is-jump" : "");
        return (
          '<button type="button" class="' +
          cls +
          '" data-concept-step="' +
          target +
          '"' +
          (can ? "" : " disabled") +
          (here ? ' aria-current="step"' : "") +
          ">" +
          t +
          "</button>"
        );
      })
      .join("");
  }

  function entropyTeachHtml() {
    return teachBox(
      "Classroom — what “Entropy 128 bits” means",
      classLines(
        "Entropy is how hard the secret is to guess — how mixed the random bits are. " +
          inlineI(
            "entropy",
            "How random the secret is. More entropy = harder to guess. Not a second password and not a bitcoin address."
          ),
        "A 12-word list is 128 bits. 15 → 160, 18 → 192, 21 → 224, 24 → 256. Longer list, harder to guess.",
        "The orange meter below is <em>this</em> list — not a guess from the dropdown. 12 words → 128 bits, 24 words → 256. Practice only."
      ),
      "v2EntropyWhat"
    );
  }

  function unknownBip39Words(words) {
    var list = window.BIP39_ENGLISH;
    // Fail closed: missing wordlist ⇒ treat every token as unknown (do not derive).
    if (!list || !list.length) return words.slice();
    if (!mem._en) {
      mem._en = Object.create(null);
      var i;
      for (i = 0; i < list.length; i++) mem._en[list[i]] = 1;
    }
    return words.filter(function (w) {
      return !mem._en[String(w).toLowerCase()];
    });
  }

  function entropyPhraseBits(phrase) {
    var m = phrase != null ? phrase : mem.mnemonic;
    var n = 12;
    if (m) {
      var wn = String(m).trim().split(/\s+/).filter(Boolean).length;
      if (wn) n = wn;
    }
    return { n: n, bits: ENT_BITS[n] || 128 };
  }

  function entropyChipHtml() {
    var x = entropyPhraseBits();
    if (mem.bip39Ok === false) {
      return (
        '<p class="control-help v2-uc1-chip" id="v2EntChip">' +
        x.n +
        " words · checksum fail (not BIP-39 entropy)</p>"
      );
    }
    return (
      '<p class="control-help v2-uc1-chip" id="v2EntChip">' +
      x.n +
      " words · " +
      x.bits +
      " bits</p>"
    );
  }

  function entropyBarHtml(phrase) {
    var x = entropyPhraseBits(phrase);
    var checksumFail = phrase == null && mem.bip39Ok === false;
    if (checksumFail) {
      return (
        '<p class="v2-entropy" id="v2Entropy">' +
        "<strong>Entropy</strong> not BIP-39" +
        "<span> · those " +
        x.n +
        " words are in the dictionary. The checksum (last word) does not match, so this is not " +
        x.bits +
        " bits of valid BIP-39 entropy. Practice the card. Generate if you want a real check.</span>" +
        "</p>"
      );
    }
    return (
      '<p class="v2-entropy" id="v2Entropy">' +
      "<strong>Entropy</strong> " +
      '<span class="bits">' +
      x.bits +
      " bits</span>" +
      "<span> · this " +
      x.n +
      "-word list is " +
      x.bits +
      " bits of BIP-39 entropy (checksum is extra, in the last word). Practice only.</span>" +
      "</p>"
    );
  }

  function entropyMeterHtml() {
    if (!mem.mnemonic) {
      return '<div class="v2-os-ent v2-os-ent-empty" id="v2OsEnt" hidden></div>';
    }
    return '<div class="v2-os-ent" id="v2OsEnt">' + lockHtml("os") + entropyBarHtml() + "</div>";
  }

  function uc1EntropyAfterHtml(phrase) {
    var p = arguments.length ? phrase : mem.mnemonic;
    if (!p) {
      return '<div class="v2-uc1-after" id="v2Uc1After" hidden></div>';
    }
    return (
      '<div class="v2-uc1-after" id="v2Uc1After">' +
      lockHtml("os", p) +
      '<div id="v2EntropyClass">' +
      entropyTeachHtml() +
      "</div>" +
      entropyBarHtml(p) +
      "</div>"
    );
  }

  function faceClusterHtml(src, cap, teachTitle, teachLines, figId, teachId) {
    return (
      '<div class="v2-uc1-after v2-face-after" id="' +
      (figId || "v2FaceAfter") +
      '">' +
      '<figure class="v2-lock idle">' +
      '<img class="v2-lock-img" src="' +
      src +
      '" width="640" height="640" alt="' +
      cap +
      '" />' +
      "<figcaption>" +
      cap +
      "</figcaption>" +
      "</figure>" +
      '<div class="v2-face-class">' +
      teachBox(teachTitle, classLines(teachLines[0], teachLines[1], teachLines[2]), teachId || (figId ? figId + "Teach" : "v2FaceTeach")) +
      "</div></div>"
    );
  }

  function faceWrapHtml(src, cap, innerTeach, wrapId) {
    return (
      '<div class="v2-uc1-after v2-face-after"' +
      (wrapId ? ' id="' + wrapId + '"' : "") +
      ">" +
      '<figure class="v2-lock idle">' +
      '<img class="v2-lock-img" src="' +
      src +
      '" width="640" height="640" alt="' +
      cap +
      '" />' +
      "<figcaption>" +
      cap +
      "</figcaption></figure>" +
      '<div class="v2-face-class">' +
      innerTeach +
      "</div></div>"
    );
  }

  function entropyHtml(withTeach) {
    return (withTeach === false ? "" : entropyTeachHtml()) + entropyMeterHtml();
  }

  function replaceOsEntropy(phrase) {
    var after = $("v2Uc1After");
    if (after) {
      after.outerHTML = arguments.length ? uc1EntropyAfterHtml(phrase) : uc1EntropyAfterHtml();
      return;
    }
    var wrap = $("v2OsEnt");
    var meter = entropyMeterHtml();
    if (wrap) wrap.outerHTML = meter;
    else if ($("v2Entropy")) $("v2Entropy").outerHTML = meter;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function wordGridHtml(m, gridId) {
    var words = (m || "").trim().split(/\s+/).filter(Boolean);
    if (!words.length) {
      var empty = '<ol class="word-grid"' + (gridId === undefined ? ' id="v2WordGrid"' : gridId ? ' id="' + gridId + '"' : "") + ">";
      var e;
      for (e = 0; e < 12; e++) {
        empty += '<li><span class="wi">' + (e + 1) + '</span><span class="ww">—</span></li>';
      }
      empty += "</ol>";
      return empty;
    }
    var n = words.length;
    if (gridId === undefined) gridId = "v2WordGrid";
    var html = '<ol class="word-grid"' + (gridId ? ' id="' + gridId + '"' : "") + ">";
    for (var i = 0; i < n; i++) {
      html += '<li><span class="wi">' + (i + 1) + '</span><span class="ww">' + escapeHtml(words[i]) + "</span></li>";
    }
    html += "</ol>";
    html += '<span class="stamp-warn">This card is a practice backup. Not a wallet.</span>';
    return html;
  }

  async function ensurePhrase(n) {
    n = n || mem.wordCount || 12;
    if (!mem.mnemonic && window.BIP39Lab) {
      mem.mnemonic = await BIP39Lab.generateMnemonic(n);
      mem.bip39Ok = true;
    }
    return mem.mnemonic;
  }

  async function renderTrack() {
    var t = TRACKS.filter(function (x) { return x.id === current.id; })[0];
    var names = stepsFor(current.id);
    var step = current.step;
    mem.maxStep = Math.max(mem.maxStep || 0, step);
    $("panelTitle").textContent = "UC" + t.id + " · " + t.title;
    $("panelSub").textContent = t.job;
    $("trackRail").innerHTML = renderRail(names, step);
    $("trackProgress").textContent = (step + 1) + " / " + names.length;
    $("conceptStrip").innerHTML = renderConcepts(current.id, step, names.length);
    var body = $("trackBody");
    body.innerHTML = "<p class=\"control-help\">Loading…</p>";
    try {
      body.innerHTML = await stepHtml(current.id, step);
    } catch (e) {
      body.innerHTML = '<p class="msg-bad">' + escapeHtml(e && e.message ? e.message : e) + "</p>";
    }
    applyDynamicStyles();
    wireStep();
    if (window.Bip39Glossary && typeof Bip39Glossary.enhance === "function") {
      Bip39Glossary.enhance();
    }
    applyViz(current.id, current.step);
  }

  async function stepHtml(id, step) {
    if (id === 1) return uc1(step);
    if (id === 2) return uc2(step);
    if (id === 3) return uc3(step);
    if (id === 4) return uc4(step);
    if (id === 5) return uc5(step);
    if (id === 6) return uc6(step);
    if (id === 7) return uc7(step);
    if (id === 8) return uc8(step);
    if (id === 9) return uc9(step);
    if (id === 10) return uc10(step);
    if (id === 11) return uc11(step);
    if (id === 12) return uc12(step);
    if (id === 13) return uc13(step);
    if (id === 14) return uc14(step);
    if (id === 15) return uc15(step);
    if (id >= 16 && id <= 36) return ucJob(id, step);
    return "";
  }

  function qOk(t, why) { return { k: "ok", t: t, okwhy: why || "Correct." }; }
  function qBad(t, why) { return { k: "bad", t: t, why: why || "Wrong." }; }

  function shuffleQuizOpts(opts) {
    var a = (opts || []).slice();
    var i;
    var j;
    var t;
    for (i = a.length - 1; i > 0; i--) {
      j = Math.floor(Math.random() * (i + 1));
      t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function jobQuizzes(id) {
    var m = {
      16: [
        { q: "What does a restore drill prove?", opts: [qOk("The words on paper rebuild the same receive address.", "Correct. The backup object works."), qBad("You photographed the screen, so you are safe.", "Wrong. A photo is not the numbered card.")] },
        { q: "If the checksum check fails, what is true?", opts: [qOk("A word is wrong, misspelled, or out of order. Fix the paper copy.", "Correct."), qBad("Send coins anyway to test it.", "Wrong. Never fund a broken practice restore.")] },
        { q: "This restore phrase is for practice. What should you do with real money?", opts: [qOk("Do not send real coins to it.", "Correct. The drill is practice only."), qBad("Send a little real bitcoin to prove restore works.", "Wrong. Never fund a practice phrase.")] }
      ],
      17: [
        { q: "For a coffee-size amount, what object fits?", opts: [qOk("A hot phone wallet (or similar) is enough.", "Correct. A three-person vault is overkill for coffee money."), qBad("Set up a 2-of-3 vault for a tiny amount.", "Wrong. That is more ceremony than the amount needs.")] },
        { q: "For a large amount, what object fits?", opts: [qOk("A 2-of-3 setup among people you named — not a company login.", "Correct."), qBad("Keep all of it on one exchange account.", "Wrong. Then the company holds the keys.")] },
        { q: "Should daily, mid, and large amounts all live on the same phone?", opts: [qOk("No. Different amounts should live on different objects.", "Correct. Brand on a box does not make a phone cold."), qBad("Yes, if the app’s box said hardware.", "Wrong. Keys on a phone are hot.")] }
      ],
      18: [
        { q: "They have the twelve words. You used a hidden extra secret. They do not. What happens?", opts: [qOk("They open an empty vault. The funded one stays locked.", "Correct. The extra secret is a second object. If it dies with you, so does that vault."), qBad("The twelve words are enough. The extra secret is only a PIN.", "Wrong. Empty extra secret and a real extra secret are two different wallets.")] },
        { q: "What belongs in the sealed packet?", opts: [qOk("A map: who holds which key or share, the policy string, and a date to open it while you are alive.", "Correct. The packet is instructions, not a second copy of the live seed plus extra secret."), qBad("The live recovery words and the extra secret, together, emailed to the family.", "Wrong. That is a leak, and one envelope then holds the whole vault.")] },
        { q: "Heir has one key of a 2-of-3 vault. Can they spend?", opts: [qOk("No. One key cannot meet two-of-three.", "Correct. Same trap as one Shamir share: a piece is not the vault."), qBad("Yes. Any family key should be enough in an emergency.", "Wrong. Then it was never 2-of-3.")] },
        { q: "When should someone first try to open the backup?", opts: [qOk("While you can still talk, so a missing object shows up now.", "Correct."), qBad("After you cannot speak, so it stays secret until then.", "Wrong. Then nobody can ask you which object is missing.")] },
        { q: "Is this track a will?", opts: [qOk("No. It rehearses objects. It is not legal counsel.", "Correct. A court does not follow these screens."), qBad("Yes. Screenshot these pads for probate.", "Wrong.")] }
      ],
      19: [
        { q: "Someone will send you bitcoin. What do you check first?", opts: [qOk("The whole address on the wallet screen — not just the first and last letters.", "Correct. A fake can copy the ends and change the middle."), qBad("The QR on a website is enough if the first six letters match.", "Wrong. That is how lookalike addresses trick people.")] },
        { q: "A payment shows 0 confirmations. What is true?", opts: [qOk("It was announced. It is not safely yours yet. Wait about one block (~10 minutes in class) for a first receive.", "Correct."), qBad("Spend it now. Zero confirmations means it landed.", "Wrong. 0-conf can still vanish.")] },
        { q: "A tiny amount appears that you did not ask for. What do you do?", opts: [qOk("Leave it. Do not mix it with coins you care about. It can be bait (dust).", "Correct."), qBad("Sweep it into your savings so the address is tidy.", "Wrong. Spending dust can link your coins and is a classic scam.")] },
        { q: "Should you send real bitcoin to this practice address?", opts: [qOk("Never. This phrase is for class only.", "Correct."), qBad("Yes, a little, to see if receive works.", "Wrong. Do not fund a practice phrase.")] }
      ],
      20: [
        { q: "For a funded seed, which backup survives fire and flood better?", opts: [qOk("A metal plate, not paper.", "Correct. Paper burns and rots."), qBad("A screenshot of the steel plate in the cloud.", "Wrong. A photo of steel is still a leak.")] },
        { q: "Should you photograph a stamped metal plate?", opts: [qOk("No. The plate is still a secret.", "Correct."), qBad("Yes. Upload the photo as a cloud backup.", "Wrong. Metal does not make a photo safe.")] },
        { q: "Is this the same lesson as the paper-backup track?", opts: [qOk("No. That track was how to copy. This track is paper versus metal as an object.", "Correct."), qBad("Yes. It is the same job twice.", "Wrong. This job is which object survives fire.")] }
      ],
      21: [
        { q: "In this classroom 2-of-3, which three jobs are the keys?", opts: [qOk("Phone (you), hardware (you), server (company).", "Correct."), qBad("Three scraps of one phrase.", "Wrong."), qBad("Login, password, and email only.", "Wrong. That is they-hold.")] },
        { q: "You hold phone + hardware. The company holds the server key. Can they steal?", opts: [qOk("No. One key cannot meet two-of-three.", "Correct. They can only add a signature."), qBad("Yes. The company can spend whenever it wants.", "Wrong.")] },
        { q: "Encrypted cloud mobile-key backup is:", opts: [qOk("A different object from BIP-39 paper words.", "Correct."), qBad("The same as writing twelve words on paper.", "Wrong."), qBad("Proof you can fund this practice tab.", "Wrong.")] },
        { q: "Does this tab run BitKey or Casa?", opts: [qOk("No. This tab does not run BitKey or Casa.", "Correct."), qBad("Yes. It signs with their servers.", "Wrong.")] }
      ],
      22: [
        { q: "On a new hardware device, what comes first?", opts: [qOk("Prove it is genuine: seals, official app or published firmware hash on the device screen — then create the seed on the device.", "Correct. Do this before any coins."), qBad("Type the recovery words into the laptop to test the device.", "Wrong. Typing the seed into a computer kills the vault.")] },
        { q: "The recovery words were already on a laptop. Should you import them into a hardware wallet?", opts: [qOk("No. That vault stays a hot / software wallet. You do not know whether the laptop leaked the words.", "Correct. Hardware does not un-steal a laptop seed."), qBad("Yes. Putting the same words on hardware makes them cold.", "Wrong. Same secret, still compromised if the computer had it.")] },
        { q: "Where should a savings seed be born?", opts: [qOk("On the hardware device, after you proved firmware. Never copied from a laptop.", "Correct. A new seed is a new vault."), qBad("On the laptop first, then copied onto the device so you have a backup.", "Wrong. Then the device is holding a hot secret.")] }
      ],
      23: [
        { q: "Does this tab sign a payment?", opts: [qOk("Never. It only lets you look at a sample package.", "Correct."), qBad("Yes. Sign the sample here.", "Wrong. This tab never signs.")] },
        { q: "What is the safe order?", opts: [qOk("Build the payment, move it by hand, sign on an offline device, then send it from a hot machine.", "Correct. Four steps."), qBad("Send it to the network first, then sign.", "Wrong.")] },
        { q: "What is the fake QR on this track?", opts: [qOk("A teaching picture of a hand-off. It is not a real signed payment.", "Correct."), qBad("A real payment you should broadcast on mainnet.", "Wrong. Never broadcast teaching samples.")] }
      ],
      24: [
        { q: "If two keys live in the same house, what is the risk?", opts: [qOk("Fire or theft can take enough keys to spend or freeze you out.", "Correct. That is a cluster."), qBad("It is fine because it is convenient.", "Wrong. Convenience is not the lesson.")] },
        { q: "Is this track teaching new signature math?", opts: [qOk("No. It is about where the objects live geographically.", "Correct."), qBad("Yes. It invents a new threshold formula.", "Wrong.")] },
        { q: "What counts as a third place for a key?", opts: [qOk("Another person or institution — not the same building.", "Correct."), qBad("The garage of the same house.", "Wrong. That is still one building.")] }
      ],
      25: [
        { q: "You give the same bc1q to two people. What can an outsider see?", opts: [qOk("The two payments can look like the same mailbox. Reuse is a camera.", "Correct."), qBad("Nothing. Bitcoin addresses are always private.", "Wrong. Reused addresses link history.")] },
        { q: "What does a BIP-352 silent payment code do?", opts: [qOk("Each sender creates a new on-chain output. You published one code, not one reused script.", "Correct. This lab shows the job; it does not scan the chain."), qBad("It is another name for a BIP-84 zpub.", "Wrong. A zpub is a viewing key for a gap of addresses. Silent payments hide the link.")] },
        { q: "Should you paste a silent payment code into an old wallet as a receive address?", opts: [qOk("No. Old wallets will not scan for BIP-352 outputs. You can lose the coins.", "Correct."), qBad("Yes. If it looks like an address, any wallet will find it.", "Wrong.")] },
        { q: "Does this tab run a live silent-payment scanner?", opts: [qOk("No. Classroom only. No Sign. No chain scan.", "Correct."), qBad("Yes. It watches mempool.space for silent payments.", "Wrong.")] }
      ],
      26: [
        { q: "Does this tracks tab run your own bitcoin node?", opts: [qOk("No. This tab stays offline. It does not run a node.", "Correct."), qBad("Yes. A full node runs inside this browser.", "Wrong.")] },
        { q: "If a public explorer shows 0, what is honest?", opts: [qOk("The lookup may have failed. Unknown is not the same as zero.", "Correct."), qBad("The wallet is definitely empty.", "Wrong. A failed lookup is unknown.")] },
        { q: "Where should you look up a balance if you opt in?", opts: [qOk("The Network room, using the address only — never the recovery words.", "Correct."), qBad("Paste the twelve words into an explorer.", "Wrong. Never send the seed to a website.")] }
      ],
      27: [
        { q: "What is a wallet balance made of?", opts: [qOk("A sum of leftover pieces (coins) from earlier payments.", "Correct. Not one giant coin."), qBad("One single coin that never splits.", "Wrong.")] },
        { q: "When you spend one piece, where does leftover value go?", opts: [qOk("To a change address in folder 1. The recovery words stay the same.", "Correct."), qBad("To a brand-new recovery phrase.", "Wrong. Change is another folder, not a new seed.")] },
        { q: "Should you always mix every leftover piece into one spend?", opts: [qOk("No. Spending pieces together can link their history. Mixing is a choice.", "Correct."), qBad("Yes. Always dump every piece into one payment.", "Wrong. That can leak history.")] }
      ],
      28: [
        { q: "What is a UTXO here?", opts: [qOk("A leftover piece from an earlier payment. Your total is a pile of pieces.", "Correct. Not one bank balance."), qBad("The twelve recovery words.", "Wrong. Words open the vault. Pieces are coins on the chain.")] },
        { q: "You spend two leftover pieces in one transaction. What can an outsider guess?", opts: [qOk("Those two pieces often belong to one owner.", "Correct. That guess is the common-input heuristic."), qBad("Nothing. Combining hides everything.", "Wrong. Combining is the leak.")] },
        { q: "Why do joint spends use many equal outputs?", opts: [qOk("So an outsider cannot tell which output is yours. The chain still lists every line.", "Correct. Obfuscated is not invisible."), qBad("So bitcoin disappears from the chain.", "Wrong. Every input and output is still public.")] },
        { q: "Does a joint spend replace a paper backup?", opts: [qOk("No. Privacy sits on top of keys you already control.", "Correct."), qBad("Yes. After mixing you can throw the words away.", "Wrong.")] }
      ],
      29: [
        { q: "Same twelve words, empty extra vs extra “open”. What is true?", opts: [qOk("Two different receive addresses. Both can hold coins.", "Correct. The extra secret is not a PIN on one wallet."), qBad("Same address. The extra secret is only a screen lock.", "Wrong. That is UC3’s job too: empty vs extra are two vaults.")] },
        { q: "A wipe PIN erases the hardware. Where are the coins?", opts: [qOk("Still on the bitcoin chain. Words + the right extra open them on a new device.", "Correct. The box was never the vault."), qBad("Gone forever. Wipe deletes bitcoin.", "Wrong. Wipe deletes the chip’s copy, not the chain.")] },
        { q: "Can Ledger use two PINs for two extras on the same words?", opts: [qOk("Yes, as a device trick: each PIN can unlock a different extra. This lab does not set PINs.", "Correct. Menus change; the job is two vaults."), qBad("No. One device can only ever open one extra.", "Wrong.")] },
        { q: "Is this track what to do if someone threatens you?", opts: [qOk("No. Objects only. Not legal or personal-safety advice.", "Correct."), qBad("Yes. Follow these pads under threat.", "Wrong.")] }
      ],
      30: [
        { q: "What is a child phrase made from a master?", opts: [qOk("A derived phrase. If the parent is lost, the children are lost too.", "Correct. A child is not a backup of the parent."), qBad("An independent backup of the parent phrase.", "Wrong.")] },
        { q: "Where is the full child-phrase matrix?", opts: [qOk("On classic Lab #cardBip85. This track mints one practice child only.", "Correct."), qBad("This V2 track replaces classic Lab.", "Wrong. Rooms stay the full instruments.")] },
        { q: "Should you fund practice child phrases?", opts: [qOk("Do not. They are practice.", "Correct."), qBad("Yes, send a tiny amount.", "Wrong.")] }
      ],
      31: [
        { q: "How do the hex shares in the Shamir track differ from SLIP-39 word shares?", opts: [qOk("The hex split is a classroom demo. SLIP-39 word shares are the product people actually hold.", "Correct. They are not the same word list."), qBad("They are the same words.", "Wrong.")] },
        { q: "For people holding shares in real life, what should you use?", opts: [qOk("Word shares that people can write. Open the SLIP-39 room for that tool.", "Correct."), qBad("Email the classroom hex from this track.", "Wrong.")] },
        { q: "Can one share sign a bitcoin payment by itself?", opts: [qOk("No. Combining shares rebuilds one secret. That is recovery, not a second signer.", "Correct."), qBad("Yes, like a cosigner in multisig.", "Wrong. A share is not a cosigner.")] }
      ],
      32: [
        { q: "How many SeedXOR-style parts do you need?", opts: [qOk("All of them. Each part looks like a complete 12-word backup.", "Correct. N-of-N, not 2-of-3."), qBad("Any two of three, like Shamir in UC7.", "Wrong. That is threshold Shamir, not all-parts XOR.")] },
        { q: "If the live card is 24 words, what should this drill do?", opts: [qOk("Say so, and offer a 12-word practice card. Do not silently cut the 24 words.", "Correct."), qBad("Use the first 12 words of the 24-word card.", "Wrong. That would silently truncate.")] },
        { q: "Is this the same as SLIP-39 people shares?", opts: [qOk("No. SLIP-39 is a different word product. This job is full BIP-39-looking lists, all required.", "Correct."), qBad("Yes. Same words as Trezor Suite.", "Wrong.")] },
        { q: "Does this tab replace the SeedXOR.com calculator?", opts: [qOk("No. Classroom N-of-N only. Do not fund these parts.", "Correct."), qBad("Yes. Export and fund the XOR result.", "Wrong.")] }
      ],
      33: [
        { q: "Can the heir spend before the timer expires?", opts: [qOk("No. The heir path stays locked until simulated time is up.", "Correct."), qBad("Yes. Heir key always spends.", "Wrong. That would not be a dead-man timer.")] },
        { q: "What does owner refresh do?", opts: [qOk("It resets the timer. The heir path locks again.", "Correct."), qBad("It signs a CSV transaction in this tab.", "Wrong. This tab never signs.")] },
        { q: "Is this legal inheritance advice?", opts: [qOk("No. Educational timer only. Not a live wallet.", "Correct."), qBad("Yes. Use this instead of a will.", "Wrong.")] }
      ],
      34: [
        { q: "What extra object does a scripted vault need besides keys?", opts: [qOk("The policy string (descriptor): which script, which keys, which paths.", "Correct."), qBad("Only the twelve words. Scripts are optional.", "Wrong. Without the policy, keys can be unspendable.")] },
        { q: "Is this the same as watch-only export in UC5?", opts: [qOk("No. Watch-only is a viewing key. This job is recording the spend policy.", "Correct."), qBad("Yes. Same button.", "Wrong.")] },
        { q: "Should you fund the practice descriptor?", opts: [qOk("Do not. Practice string only.", "Correct."), qBad("Yes, a small amount to test.", "Wrong.")] },
        { q: "What happens if you paste an xprv or a seed into Explain?", opts: [qOk("The lab refuses it in red. Public descriptors only.", "Correct."), qBad("It still explains the spend policy.", "Wrong. Private material is refused.")] }
      ],
      35: [
        { q: "You see twelve English words. Are they always a BIP-39 seed?", opts: [qOk("No. Electrum can use the same word list with a different recipe.", "Correct."), qBad("Yes. If they look English, any BIP-39 wallet will open the right coins.", "Wrong.")] },
        { q: "You type Electrum words into a BIP-39 wallet. What happens?", opts: [qOk("You open a different wallet — often empty. Not the Electrum coins.", "Correct."), qBad("You get the same coins, because the words match.", "Wrong.")] },
        { q: "Does this practice tab compute a real Electrum address?", opts: [qOk("No. It will not run Electrum. It only shows the trap.", "Correct."), qBad("Yes. It prints a real Electrum tb1.", "Wrong.")] }
      ],
      36: [
        { q: "What may a trusted helper hold in this drill?", opts: [qOk("A vault map, sealed packet instructions, or a call tree — not the live funded words.", "Correct."), qBad("A full copy of your funded recovery phrase in chat.", "Wrong."), qBad("Your exchange password so they can spend anytime.", "Wrong.")] },
        { q: "Is this real social recovery?", opts: [qOk("No. Practice only. This tab does not run social recovery.", "Correct."), qBad("Yes. The helper can move coins from this page.", "Wrong.")] },
        { q: "How does this relate to UC18?", opts: [qOk("Adjacent: practise missing objects and helper roles while you can still talk.", "Correct."), qBad("It replaces UC18 as a legal will.", "Wrong.")] }
      ]
    };
    return m[id] || [];
  }

  async function ucJob(id, step) {
    if (id === 20) return uc20(step);
    if (id === 18) return uc18(step);
    if (id === 19) return uc19(step);
    if (id === 21) return uc21(step);
    if (id === 25) return uc25(step);
    if (id === 29) return uc29(step);
    if (id === 28) return uc28(step);
    if (id === 27) return uc27(step);
    if (id === 30) return uc30(step);
    if (id === 32) return uc32(step);
    if (id === 34) return uc34(step);
    if (step === 2) return quizBank(jobQuizzes(id));
    if (step === 3) return finishHtml(id);
    if (id === 16) return uc16(step);
    if (id === 17) return uc17(step);
    if (id === 22) return uc22(step);
    if (id === 23) return uc23(step);
    if (id === 24) return uc24(step);
    if (id === 26) return uc26(step);
    if (id === 31) return uc31(step);
    if (id === 33) return uc33(step);
    if (id === 35) return uc35(step);
    if (id === 36) return uc36(step);
    return "";
  }

  function restoreWordCount() {
    var w = (mem.mnemonic || "").split(/\s+/).filter(Boolean);
    if (w.length === 12 || w.length === 15 || w.length === 18 || w.length === 21 || w.length === 24) {
      return w.length;
    }
    return mem.wordCount || 12;
  }

  async function uc16(step) {
    if (step === 0) {
      return pad(
        "<h2>Look at the card, then hide it</h2>" +
        doDont("Treat the numbered card as paper. Next you will type from that paper.", "Do not photograph the card. Do not use a funded phrase.") +
        faceWrapHtml("assets/uc16-face-paper.svg", "Paper is the backup", teachBox(
          "Classroom — prove the backup",
          classLines(
            "The numbered card is paper. The receive address is not the backup.",
            "If you type the paper copy and get the same address, the copy works.",
            "Practice only. No photo. Do not use a funded phrase. Pick 12–24 words, then type them back."
          ),
          "v2Uc16Teach"
        )) +
        mnemonicHelpHtml(true) +
        '<div class="v2-uc1-mint-left" id="v2GenRow">' +
        wordCountSelectHtml() +
        '<button type="button" class="btn" id="v2Generate">Make practice words</button>' +
        "</div>" +
        '<div id="v2Card">' + wordGridHtml(mem.mnemonic) + "</div>" +
        uc1EntropyAfterHtml() +
        pauseBtn("Next: hide the card", !mem.mnemonic)
      );
    }
    var words = (mem.mnemonic || "").split(/\s+/).filter(Boolean);
    var nRest = restoreWordCount();
    var inputs = "";
    var i;
    for (i = 0; i < nRest; i++) {
      inputs += '<label class="v2-restore-cell">#' + (i + 1) + '<input id="v2RestoreW' + i + '" autocomplete="off" spellcheck="false"/></label>';
    }
    return pad(
      "<h2>Type from paper — prove it works</h2>" +
      doDont(
        "Type the " + nRest + " words from the paper copy. Same address means the backup works.",
        "Do not peek at a screenshot."
      ) +
      faceWrapHtml("assets/uc16-face-same-addr.svg", "Same mailbox", teachBox(
        "Classroom — same address",
        classLines(
          "The words you type rebuild a checksum and a receive address.",
          "If that address matches the card, the paper copy is good.",
          "Hide the on-screen card. Do not peek."
        ),
        "v2Uc16ChkTeach"
      )) +
      "<h3>Check (lab result)</h3>" +
      '<button type="button" class="btn secondary" id="v2RestoreHide">Hide the on-screen card</button>' +
      '<div id="v2Card" class="' + (mem.restoreHidden ? "v2-hidden" : "") + '">' + wordGridHtml(mem.mnemonic) + "</div>" +
      '<div class="v2-restore-grid">' + inputs + "</div>" +
      '<div class="row v2-restore-act">' +
      '<button type="button" class="btn" id="v2RestoreCheck">Check checksum and address</button>' +
      '<button type="button" class="btn secondary" id="v2RestoreFill">Fill with words</button>' +
      "</div>" +
      '<div id="v2RestoreMsg"></div>' +
      pauseBtn("Same address. The backup works.", !mem.restoreOk)
    );
  }

  function uc17(step) {
    var picked = mem.tier || {};
    var placed =
      picked.coffee === "phone" && picked.mid === "hww" && picked.large === "mofn";
    function binBtn(amt, id, label) {
      var on = picked[amt] === id;
      return (
        '<button type="button" class="btn btn-sm' +
        (on ? "" : " secondary") +
        '" data-bin="' +
        id +
        '">' +
        label +
        "</button>"
      );
    }
    function row(amt, label, btc) {
      return (
        '<div class="v2-tier-row" data-amt="' +
        amt +
        '" data-btc="' +
        btc +
        '"><strong class="v2-tier-label">' +
        label +
        ' · <span class="v2-tier-btc" id="v2TierBtc-' +
        amt +
        '">' +
        btc +
        " BTC</span></strong>" +
        '<div class="v2-tier-bins">' +
        binBtn(amt, "exchange", "Exchange") +
        binBtn(amt, "phone", "Phone") +
        binBtn(amt, "hww", "One HWW") +
        binBtn(amt, "mofn", "2-of-3") +
        "</div>" +
        '<div class="v2-drain v2-hidden" id="v2TierDrainWrap-' +
        amt +
        '"><span id="v2TierDrain-' +
        amt +
        '" class="v2-drain-bar w-100"></span></div></div>'
      );
    }
    var teach = faceWrapHtml("assets/uc17-face-tiers.svg", "Three amounts", teachBox(
      "Classroom — what to tap",
      classLines(
        "Daily 0.001 → Phone. Mid 0.184 → One HWW. Large 2.0 → 2-of-3. Continue unlocks when all three rows match that.",
        "Exchange is they-hold. Wrong for every row. The number stays — they still have it.",
        "Phone for mid or large can be stolen (the stack drains). 2-of-3 for daily coffee is too much ceremony."
      ),
      "v2TierTeach"
    ));
    var rows =
      row("coffee", "Daily", "0.001") +
      row("mid", "Mid", "0.184") +
      row("large", "Large", "2.0") +
      '<p class="control-help' +
      (placed ? " msg-ok" : "") +
      '" id="v2TierOut">' +
      (placed
        ? "Placed: 0.001 phone · 0.184 hardware · 2.0 2-of-3."
        : "Tap one object per row. Need Daily → Phone, Mid → One HWW, Large → 2-of-3.") +
      "</p>";
    if (step === 0) {
      return pad(
        "<h2>How much lives where</h2>" +
        doDont("Put daily / mid / large on different objects.", "Do not put all three on an exchange or all on a phone.") +
        teach +
        rows +
        pauseBtn("I placed daily, mid, and large", !placed)
      );
    }
    return pad(
      "<h2>Place amounts</h2>" +
      doDont("Coffee → phone. Mid → hardware. Large → 2-of-3.", "2-of-3 for coffee money. All on exchange.") +
      teach +
      rows +
      pauseBtn("I placed daily, mid, and large", !placed)
    );
  }

  function inhState() {
    if (!mem.inh) {
      mem.inh = {
        kits: {},
        shape: "",
        pack: { desc: false, where: false, date: false, seed: false, pp: false, chat: false },
        packed: false,
        failTry: false,
        liveOk: false
      };
    }
    return mem.inh;
  }

  function inhKitsDone() {
    var k = inhState().kits;
    return !!(k.chat && k.nopass && k.onekey && k.later);
  }

  function inhPackOk() {
    var st = inhState();
    var p = st.pack;
    return !!(st.shape && p.desc && p.where && p.date && !p.seed && !p.pp && !p.chat);
  }

  function uc18(step) {
    var st = inhState();
    function kitBtn(id, title, teaser) {
      var on = !!st.kits[id];
      return (
        '<button type="button" class="v2-metal-card v2-inh-kit' +
        (on ? " is-on" : "") +
        '" data-inh-kit="' +
        id +
        '"><strong>' +
        title +
        "</strong><span>" +
        teaser +
        "</span></button>"
      );
    }
    function shapeBtn(id, title, teaser) {
      return (
        '<button type="button" class="v2-metal-card' +
        (st.shape === id ? " is-on" : "") +
        '" data-inh-shape="' +
        id +
        '"><strong>' +
        title +
        "</strong><span>" +
        teaser +
        "</span></button>"
      );
    }
    function packBtn(id, title, teaser) {
      var on = !!st.pack[id];
      return (
        '<button type="button" class="v2-metal-card v2-inh-pack' +
        (on ? " is-on" : "") +
        '" data-inh-pack="' +
        id +
        '"><strong>' +
        title +
        "</strong><span>" +
        teaser +
        "</span></button>"
      );
    }
    if (step === 0) {
      return pad(
        "<h2>Heirs fail on objects</h2>" +
        doDont(
          "Tap each broken kit. Next stays off until you have seen the four failures.",
          "Do not treat this as a will. Do not put a seed in chat."
        ) +
        faceWrapHtml("assets/uc18-face-cannot-speak.svg", "While you can talk", teachBox(
          "Classroom — if I cannot speak",
          classLines(
            "This is a practice run of the objects you leave behind — not a will, not a court.",
            "Heirs fail because a piece is missing and nobody is there to name it.",
            "Do this while you can still talk. Tap each broken kit. The line below says what was missing."
          ),
          "v2InhTeach"
        )) +
        "<h3>Heir kits (lab)</h3>" +
        '<div class="v2-metal-grid v2-inh-grid">' +
        kitBtn("chat", "Family chat", "Twelve words in a group thread") +
        kitBtn("nopass", "Words, no extra secret", "You used a 25th. They did not get it.") +
        kitBtn("onekey", "One key of three", "2-of-3 vault. Heir holds one.") +
        kitBtn("later", "First try later", "Nobody opens anything until you cannot speak") +
        "</div>" +
        '<div id="v2InhKitOut" class="control-help">' +
        (st.kitMsg || "Tap a kit. The result line names the missing object.") +
        "</div>" +
        pauseBtn("I saw the four failures", !inhKitsDone())
      );
    }
    if (step === 1) {
      return pad(
        "<h2>Build the packet</h2>" +
        doDont(
          "Pick a shape. Put a map in the envelope: policy, where objects live, next drill date.",
          "Do not put the live words and the extra secret in the same packet. Do not paste a chat screenshot."
        ) +
        faceWrapHtml("assets/uc18-face-packet.svg", "Map, not the words", teachBox(
          "Classroom — packet vs seed",
          classLines(
            "The packet is a map: how to find the keys. It is not a second copy of the words.",
            "If one envelope holds the words and the extra secret, one fire or one leak takes the whole vault.",
            "Pick a shape, tick what belongs in the envelope, then build the practice packet."
          ),
          "v2InhPackTeach"
        )) +
        "<h3>Custody shape</h3>" +
        '<div class="v2-metal-grid">' +
        shapeBtn("packet", "One signer, sealed map", "Metal / paper stays where you put it. Packet says how to find it.") +
        shapeBtn("keys", "2-of-3 keys (UC6)", "Three people. Each holds a full phrase. Packet holds the descriptor.") +
        shapeBtn("shares", "2-of-3 shares (UC7)", "Shares rebuild one secret. Packet says how to combine. Shares stay apart.") +
        "</div>" +
        "<h3>Envelope contents (toggle)</h3>" +
        '<div class="v2-metal-grid v2-inh-grid">' +
        packBtn("desc", "Policy / descriptor", "Need — which script, which keys") +
        packBtn("where", "Where each object lives", "Need — home / elsewhere / person") +
        packBtn("date", "Next open-while-alive date", "Need — a calendar, not a hope") +
        packBtn("seed", "Live recovery words", "Never — that is the vault") +
        packBtn("pp", "Extra secret (25th)", "Never in the same envelope as the words") +
        packBtn("chat", "Chat screenshot", "Never — that is a leak") +
        "</div>" +
        '<button type="button" class="btn" id="v2InhBuild">Build practice packet</button>' +
        '<pre id="v2InhPackOut" class="v2-pre">' +
        (st.packText || "Result: packet table after you build.") +
        "</pre>" +
        pauseBtn("Packet is a map", !st.packed || !inhPackOk())
      );
    }
    if (step === 2) {
      return pad(
        "<h2>Open while alive</h2>" +
        doDont(
          "Fail at least once, then sit with them and open the real kit.",
          "Do not wait until you cannot debug it. A success label is not a signed spend. Not legal counsel."
        ) +
        faceWrapHtml("assets/uc18-face-watch-fail.svg", "Watch them fail", teachBox(
          "Classroom — watch them fail",
          classLines(
            "Let them try the incomplete kits while you can still name the missing piece.",
            "You already proved you can restore. Now prove someone else can, with what you actually left.",
            "A timer on another track is not the same as a person in the room."
          ),
          "v2InhLiveTeach"
        )) +
        "<h3>Heir tries (lab)</h3>" +
        '<div class="row row-wrap">' +
        '<button type="button" class="btn secondary" id="v2InhTryChat">Try with the chat screenshot</button>' +
        '<button type="button" class="btn secondary" id="v2InhTryNopass">Try words, no extra secret</button>' +
        '<button type="button" class="btn secondary" id="v2InhTryOne">Try with one key</button>' +
        '<button type="button" class="btn" id="v2InhTryLive">Sit with them (packet + enough objects)</button>' +
        "</div>" +
        '<div id="v2InhLiveOut" class="control-help">' +
        (st.liveMsg || "Fail first. Then open it with you in the room.") +
        "</div>" +
        pauseBtn("I watched them fail, then open it", !(st.failTry && st.liveOk))
      );
    }
    if (step === 3) return quizBank(jobQuizzes(18));
    return finishHtml(18);
  }

  function recvAddrNow() {
    if (mem.lastRows && mem.lastRows[0]) return String(mem.lastRows[0].bip84_p2wpkh || "");
    return "";
  }

  function lookalikeAddr(addr) {
    addr = String(addr || "");
    if (addr.length < 22) return "tb1q" + "acdefghjklmnpqrstuvwxyz23456789".slice(0, 20) + (addr.slice(-6) || "xyzabc");
    var head = addr.slice(0, 10);
    var tail = addr.slice(-8);
    var mid = addr.slice(10, -8).split("");
    if (mid.length < 4) return head + "xyz0" + tail;
    var i = 1;
    var j = mid.length - 2;
    var t = mid[i];
    mid[i] = mid[j];
    mid[j] = t;
    if (mid.join("") === addr.slice(10, -8)) mid[0] = mid[0] === "a" ? "b" : "a";
    return head + mid.join("") + tail;
  }

  async function uc19(step) {
    if (step === 3) return quizBank(jobQuizzes(19));
    if (step >= 4) return finishHtml(19);
    if (step === 0) {
      if (mem.mnemonic && !mem.lastRows) await deriveNow();
      var addr0 = recvAddrNow();
      var fake = addr0 ? lookalikeAddr(addr0) : "";
      if (mem.recvScamLeft == null) mem.recvScamLeft = Math.random() < 0.5;
      var leftOk = !mem.recvScamLeft;
      function pickBtn(ok, text) {
        return (
          '<button type="button" class="v2-recv-pick' +
          (mem.recvPickOk && ok ? " is-on" : "") +
          '" data-recv-pick="' +
          (ok ? "ok" : "scam") +
          '"><code>' +
          (text || "—") +
          "</code></button>"
        );
      }
      return pad(
        "<h2>Compare the whole address before they send</h2>" +
        doDont(
          "Read the full string on the wallet screen. First and last letters can match a fake.",
          "Do not fund this practice phrase. Do not trust a QR that only matches the ends."
        ) +
        faceWrapHtml("assets/uc19-face-full-addr.svg", "Same full address", teachBox(
          "Classroom — first receive",
          classLines(
            "Before anyone sends, you and they must have the <strong>same full address</strong>.",
            "Scammers copy the start and end and change the middle.",
            "Carry the string you compared, the amount you asked, and which wallet screen you will check. Practice only — never send real coins here."
          ),
          "v2Uc19Teach"
        )) +
        '<button type="button" class="btn" id="v2Generate">Show practice receive</button>' +
        netSelectHtml() +
        '<div id="v2AddrWrap">' + (mem.lastRows ? addrHtml() : "") + "</div>" +
        (addr0
          ? "<h3>Which string matches the wallet screen?</h3>" +
            '<div class="v2-recv-picks" id="v2RecvPicks">' +
            (leftOk ? pickBtn(true, addr0) + pickBtn(false, fake) : pickBtn(false, fake) + pickBtn(true, addr0)) +
            "</div>"
          : '<p class="control-help">Show a practice receive first.</p>') +
        '<p id="v2RecvCmpOut" class="control-help">' +
        (mem.recvPickOk
          ? "Match. You read the middle, not only the ends."
          : "Tap the full string that matches. One of these is a lookalike.") +
        "</p>" +
        pauseBtn("Next: how long to wait", !mem.recvPickOk)
      );
    }
    if (step === 1) {
      var a1 = recvAddrNow();
      return pad(
        "<h2>Seen is not yours yet</h2>" +
        doDont(
          "For a first receive, wait until a confirmation (~10 minutes in class). Then the amount you asked can show.",
          "Do not spend 0-confirmation coins from someone new. Do not fund this practice phrase."
        ) +
        faceWrapHtml("assets/uc19-face-wait.svg", "Wait for a confirm", teachBox(
          "Classroom — how long to wait",
          classLines(
            "0 confirmations means the network <em>heard</em> the payment. It can still vanish.",
            "About <strong>one confirmation ≈ 10 minutes</strong> here (real blocks vary). Bigger amounts: wait more.",
            "Keep the amount you asked. To look it up live, use the Network room — not this tab."
          ),
          "v2Uc19WaitTeach"
        )) +
        '<p class="control-help">Watch list (same string): <code id="v2WatchSame">' +
        (a1 || "go back and compare first") +
        "</code></p>" +
        '<p id="v2SimBal" class="control-help">' +
        (mem.recvWait1
          ? "After ~1 confirmation: simulated 0.000184 tBTC you asked for (teaching only)."
          : "Balance: unknown (not 0). This tab did not look up the chain.") +
        "</p>" +
        '<div class="v2-recv-wait" id="v2RecvWait">' +
        '<button type="button" class="btn secondary" data-recv-wait="0">I spend at 0 confirmations</button>' +
        '<button type="button" class="btn" data-recv-wait="1">I wait ~1 confirmation (~10 min)</button>' +
        "</div>" +
        '<p id="v2RecvWaitOut" class="control-help">' +
        (mem.recvWait1
          ? "Good. Seen is not yours yet. You waited."
          : "Pick how you treat a first receive.") +
        "</p>" +
        pauseBtn("Next: surprise dust", !mem.recvWait1)
      );
    }
    return pad(
      "<h2>Surprise dust is bait</h2>" +
      doDont(
        "Leave an amount you did not ask for. Do not mix it with coins you care about.",
        "Do not sweep dust into savings. Do not fund this practice phrase."
      ) +
      faceWrapHtml("assets/uc19-face-dust.svg", "Leave surprise dust", teachBox(
        "Classroom — dust",
        classLines(
          "Dust is a tiny leftover. Scammers sometimes send it so you later spend it together with real coins — that can link your activity.",
          "If you did not ask for it, leave it.",
          "This inbox is simulated. Live lookup stays on Network."
        ),
        "v2Uc19DustTeach"
      )) +
      '<table class="v2-ent-stack" id="v2RecvInbox">' +
      "<tr><th>What arrived</th><th>You asked?</th></tr>" +
      "<tr><td>0.000184 tBTC</td><td>Yes — the test amount</td></tr>" +
      "<tr><td>546 sats</td><td>No — surprise dust</td></tr>" +
      "</table>" +
      '<div class="v2-recv-wait">' +
      '<button type="button" class="btn" data-recv-dust="leave">Leave the dust</button>' +
      '<button type="button" class="btn secondary" data-recv-dust="mix">Sweep dust into savings</button>' +
      "</div>" +
      '<p id="v2RecvDustOut" class="control-help">' +
      (mem.recvDustOk ? "Good. Bait stays untouched." : "What do you do with the 546 sats?") +
      "</p>" +
      '<a class="btn secondary" href="../network.html" data-v2-dock="19">Open Network (opt-in test lookup)</a>' +
      pauseBtn("I compared, waited, left dust", !mem.recvDustOk)
    );
  }

  async function uc20(step) {
    if (!mem.metalSeen) mem.metalSeen = {};
    var seen = mem.metalSeen;
    var metalPick = mem.metalPick || "";
    var metalsOk = metalPick === "ss" || metalPick === "ti";
    function metalCard(id, title, teaser) {
      var on = metalPick === id;
      return (
        '<button type="button" class="v2-metal-card' +
        (on ? " is-on" : "") +
        '" data-metal="' +
        id +
        '"><strong>' +
        title +
        "</strong><span>" +
        teaser +
        "</span></button>"
      );
    }
    if (step === 0) {
      return pad(
        "<h2>Paper fails</h2>" +
        doDont(
          "A funded seed wants a metal object that survives fire and flood.",
          "Do not photograph any plate. Paper still burns. Metal does not make a photo safe."
        ) +
        desc(
          "A house fire is hot enough to destroy paper. Flood and damp rot paper too. That is why people stamp a backup into metal. The next steps are which metals fail, and which designs fail even if the metal is good."
        ) +
        pauseBtn("Next: compare metals", false)
      );
    }
    if (step === 1) {
      return pad(
        "<h2>Metals compared</h2>" +
        doDont(
          "Tap each metal. Reject aluminium. Stainless is the usual default. Titanium is premium, not required.",
          "Do not pick a metal from a shop logo. This is not a product list."
        ) +
        '<div class="v2-metal-grid">' +
        metalCard("al", "Aluminium", "Melts in a house fire") +
        metalCard("ss", "Stainless 304 / 316L", "Survives fire") +
        metalCard("ti", "Titanium", "Premium, harder to punch") +
        metalCard("pt", "Platinum", "Not a practical plate") +
        "</div>" +
        '<div id="v2MetalOut"' +
        (mem.metalMsg
          ? ' class="' + (mem.metalMsgOk ? "msg-ok" : "msg-bad") + '"'
          : "") +
        ">" +
        (mem.metalMsg || "Tap a metal. Next stays off until you pick stainless or titanium.") +
        "</div>" +
        pauseBtn("I picked a metal that survives fire", !metalsOk)
      );
    }
    if (step === 2) {
      function stamp4(w) {
        return w.length <= 4 ? w : w.slice(0, 4);
      }
      if (!mem.fourWords || mem.fourWords.length !== 12) {
        var raw = "ozone pact paddle page pair palace palm panda panel panic panther paper";
        if (window.BIP39Lab && typeof BIP39Lab.generateMnemonic === "function") {
          raw = await BIP39Lab.generateMnemonic(12);
        }
        mem.fourWords = String(raw || "").trim().split(/\s+/).filter(Boolean);
      }
      var full12 = mem.fourWords;
      var w0 = full12[0] || "";
      var s0 = stamp4(w0);
      var plate = full12
        .map(function (w, i) {
          var stamp = stamp4(w);
          return (
            '<li class="v2-stamp-cell">' +
            '<span class="v2-stamp-n">' +
            (i + 1) +
            "</span>" +
            '<span class="v2-stamp-full">' +
            w +
            "</span>" +
            '<span class="v2-stamp-cut" aria-hidden="true">→</span>' +
            '<span class="v2-stamp-4">' +
            stamp +
            "</span></li>"
          );
        })
        .join("");
      return pad(
        "<h2>Four letters are enough</h2>" +
        doDont(
          "Stamp the first four letters of each word. That is enough to look the word up later.",
          "Do not treat a 4-letter plate as broken. The rest of the word is optional on the plate."
        ) +
        desc(
          "The English list has 2048 words. No two share the same first four letters. If a word is only three letters (zoo), you stamp those three."
        ) +
        '<p class="control-help">Practice phrase (not a funded seed). Each cell shows the full word, then the four letters you would punch on a plate.</p>' +
        '<div class="row v2-gen-bar"><div class="v2-gen-left">' +
        '<button type="button" class="btn secondary" id="v2FourRand">Make another practice phrase</button>' +
        "</div></div>" +
        '<div class="v2-stamp-wrap">' +
        '<figure class="v2-stamp-fig"><figcaption>What you would stamp</figcaption><ol class="word-grid v2-stamp-plate" id="v2StampPlate">' +
        plate +
        "</ol></figure></div>" +
        '<p class="control-help">Word 1 is <strong>' +
        w0 +
        "</strong>, so cell 1 is <strong>" +
        s0 +
        "</strong> — no other English backup word starts with those letters. Restore: read each stamp, look up the full word, type all twelve in order.</p>" +
        pauseBtn("Next: solid plate rules", false)
      );
    }
    if (step === 3) {
      var pk = mem.plateKind || "";
      var plateOk = pk === "solid";
      return pad(
        "<h2>Solid plate rules</h2>" +
        doDont(
          "A thick solid plate with deep punches has no pieces to lose. Thickness (~3–5 mm) and no loose tiles matter more than a logo.",
          "Do not photograph the plate. A passphrase, if you use one, stays apart from the plate."
        ) +
        '<div class="v2-metal-grid v2-plate-grid">' +
        '<button type="button" class="v2-metal-card' +
        (pk === "solid" ? " is-on" : "") +
        '" data-plate="solid"><strong>Solid punched plate</strong><span>Best durability. No tiles to spill.</span></button>' +
        '<button type="button" class="v2-metal-card' +
        (pk === "tiles" ? " is-on" : "") +
        '" data-plate="tiles"><strong>Tile cassette</strong><span>Convenient. Heat or crush can spill tiles.</span></button>' +
        '<button type="button" class="v2-metal-card' +
        (pk === "photo" ? " is-on" : "") +
        '" data-plate="photo"><strong>Photo of the plate</strong><span>Always wrong. Metal does not make a photo safe.</span></button>' +
        "</div>" +
        '<div id="v2PlateOut"' +
        (mem.plateMsg ? ' class="' + (pk === "photo" ? "msg-bad" : "msg-ok") + '"' : "") +
        ">" +
        (mem.plateMsg || "Choose a design. Next stays off until you pick a solid punched plate.") +
        "</div>" +
        pauseBtn("I chose a solid punched plate", !plateOk)
      );
    }
    if (step === 4) {
      return quizBank([
        {
          q: "Is aluminium fine for a house fire?",
          opts: [
            qOk("No. It melts in a house fire. Do not use it for a funded seed.", "Correct. Stainless or titanium survive that heat. Aluminium does not."),
            qBad("Yes. Light metal is good enough.", "Wrong. Aluminium fails. Stainless or titanium survive.")
          ]
        },
        {
          q: "Are four letters enough on a plate?",
          opts: [
            qOk("Yes. No two English backup words share the same first four letters, so canoe can be stamped as CANO.", "Correct. You look the full word up from those four letters later."),
            qBad("No. You must stamp the whole word or the backup is invalid.", "Wrong. Four letters are enough by design.")
          ]
        },
        {
          q: "Is a photo of a steel plate a backup?",
          opts: [
            qOk("No. The plate is still a secret. A photo is never a backup.", "Correct."),
            qBad("Yes, if the plate is stainless or titanium.", "Wrong. Metal does not make a photo safe.")
          ]
        }
      ]);
    }
    return finishHtml(20);
  }

  function coMem() {
    if (!mem.collab) mem.collab = { policy: "", steal: "", freeze: "", help: "", cloud: "" };
    return mem.collab;
  }

  function uc21(step) {
    if (step === 3) return quizBank(jobQuizzes(21));
    if (step >= 4) return finishHtml(21);
    var c = coMem();
    if (step === 0) {
      return pad(
        "<h2>Phone · hardware · server</h2>" +
        doDont(
          "Classroom 2-of-3 shaped like phone key + hardware key + company server key. You hold two. The company holds one and can co-sign.",
          "Do not give the company two keys. Do not treat their key as Shamir pieces. This tab does not run BitKey or Casa."
        ) +
        faceWrapHtml("assets/uc21-face-you-two.svg", "Three jobs, two you hold", teachBox(
          "Classroom — collaborative custody shape",
          classLines(
            "<strong>Phone</strong> — mobile key you control (hotter).",
            "<strong>Hardware</strong> — key on a dedicated device (colder).",
            "<strong>Server</strong> — company co-sign key. One signature only. Not they-hold login (UC11).",
            "Spend needs any two. With phone + hardware you can spend without the company."
          ),
          "v2Uc21Teach"
        )) +
        '<p class="control-help">Keys: <strong>A phone (you)</strong> · <strong>B hardware (you)</strong> · <strong>C server (company)</strong>. Spend needs any 2.</p>' +
        '<div class="v2-recv-wait">' +
        '<button type="button" class="btn" data-co-pol="you2">I can spend with phone + hardware. I do not need the server.</button>' +
        '<button type="button" class="btn secondary" data-co-pol="need3">I need phone + hardware + server every time.</button>' +
        '<button type="button" class="btn secondary" data-co-pol="they1">The company can spend with the server key alone.</button>' +
        "</div>" +
        '<p id="v2CoPolOut" class="control-help">' +
        (c.policy === "you2" ? "2-of-3. Your two keys are enough to spend." : "Pick how 2-of-3 actually spends.") +
        "</p>" +
        pauseBtn("Next: steal vs freeze vs sign", c.policy !== "you2")
      );
    }
    if (step === 1) {
      var ok = c.steal === "no" && c.freeze === "no" && c.help === "yes";
      return pad(
        "<h2>What can one company key do?</h2>" +
        doDont(
          "They can co-sign. They cannot steal. They cannot freeze a spend while you still have both keys.",
          "Do not say they “control” the vault. One key is not control. This tab does not run BitKey or Casa."
        ) +
        faceWrapHtml("assets/uc21-face-freeze.svg", "Freeze is not steal", teachBox(
          "Classroom — freeze is not steal",
          classLines(
            "If you still have phone and hardware keys, the company is optional.",
            "They can stall you only if you lost a key and now need their signature to recover.",
            "Refusing to help is not taking the coins."
          ),
          "v2Uc21ThreatTeach"
        )) +
        '<p class="control-help">1. Can they steal with the server key alone?</p>' +
        '<div class="v2-recv-wait">' +
        '<button type="button" class="btn secondary" data-co-q="steal" data-co-a="yes">Yes, steal</button>' +
        '<button type="button" class="btn" data-co-q="steal" data-co-a="no">No. One key cannot spend.</button>' +
        "</div>" +
        '<p class="control-help">2. You still have phone + hardware. Can they freeze this spend?</p>' +
        '<div class="v2-recv-wait">' +
        '<button type="button" class="btn secondary" data-co-q="freeze" data-co-a="yes">Yes, they freeze every spend</button>' +
        '<button type="button" class="btn" data-co-q="freeze" data-co-a="no">No. I already have two keys.</button>' +
        "</div>" +
        '<p class="control-help">3. You lost hardware. You need the server to recover. Can they refuse to sign?</p>' +
        '<div class="v2-recv-wait">' +
        '<button type="button" class="btn" data-co-q="help" data-co-a="yes">Yes. That delays recovery. It is not theft.</button>' +
        '<button type="button" class="btn secondary" data-co-q="help" data-co-a="no">No. They must always sign.</button>' +
        "</div>" +
        '<p id="v2CoThreatOut" class="control-help">' +
        (ok ? "Steal: no. Freeze while you have two keys: no. Refuse recovery help: yes." : "Answer all three. Wrong answers stay red.") +
        "</p>" +
        pauseBtn("Next: cloud backup vs paper", !ok)
      );
    }
    return pad(
      "<h2>Cloud backup vs BIP-39 paper</h2>" +
      doDont(
        "Some products encrypt a mobile-key backup to cloud storage and add an emergency kit if the company disappears. That is a different object from a BIP-39 paper phrase.",
        "Do not treat encrypted cloud backup as “the twelve words on paper.” Do not mix this with UC7 shares, UC11 they-hold login, or three named friends (UC6). This tab does not run BitKey or Casa."
      ) +
      faceWrapHtml("assets/uc21-face-jobs.svg", "Two backup stories", teachBox(
        "Classroom — cloud kit vs paper words",
        classLines(
          "Collaborative custody may offer encrypted cloud backup of a mobile key + an emergency PDF/kit.",
          "BIP-39 paper (or metal) is a different recovery story: numbered words you control offline.",
          "Company gone path ≠ “paste the seed into a website.” Drill both stories without funding practice material.",
          "Brand names change. The 2-of-3 math and the backup-object distinction do not."
        ),
        "v2Uc21JobTeach"
      )) +
      '<div class="v2-recv-wait">' +
      '<button type="button" class="btn" data-co-cloud="diff">Cloud kit ≠ BIP-39 paper — different objects</button>' +
      '<button type="button" class="btn secondary" data-co-cloud="same">Cloud backup is just another way to write the twelve words</button>' +
      "</div>" +
      '<p id="v2CoCloudOut" class="control-help">' +
      (c.cloud === "diff"
        ? "Correct. Encrypted cloud mobile-key backup is not BIP-39 paper."
        : "Pick the classroom contrast.") +
      "</p>" +
      pauseBtn("I can name cloud kit vs paper words", c.cloud !== "diff")
    );
  }


  function uc22(step) {
    if (step === 0) {
      function authCard(name, job) {
        return (
          '<article class="v2-auth-card"><strong>' +
          name +
          "</strong><p>" +
          job +
          "</p></article>"
        );
      }
      return pad(
        "<h2>Unbox ceremony</h2>" +
        doDont(
          "Prove the device is genuine and running the maker’s firmware before any seed is born, and before any coins go on it.",
          "Do not skip this because the box looked new. This tab has no vendor app. Do not type recovery words into the laptop."
        ) +
        desc(
          "A hardware signer is only as honest as the chip and the software on it. A swapped device or a fake update can steal the first seed you type. The job is always the same: buy from the maker or a reseller you can name, inspect the bag and seals, power on with no seed yet, then match what the device shows to what the maker published — not to a random USB stick or a chat link."
        ) +
        faceClusterHtml(
          "assets/uc22-face-firmware-hash.svg",
          "Device vs maker site",
          "Classroom — what “firmware hash checked” means",
          [
            "The device screen (or the official app talking to that screen) shows a version and a fingerprint.",
            "Compare that fingerprint to the one on the maker’s own website. Not a chat link, not a random USB.",
            "If they do not match, stop. Do not create a seed. Do not fund it."
          ],
          "v2FwFace",
          "v2FwTeach"
        ) +
        '<p class="control-help">Same job, four common objects. Menus change; the job does not. This lab does not run their software.</p>' +
        '<div class="v2-auth-grid">' +
        authCard(
          "Ledger",
          "Use Ledger’s own Live app from the maker’s site or store. Run the genuine-check. Read the firmware version on the device, then compare it to the hash Ledger publishes. A “Ledger” sticker on a marketplace listing is not that check. Only then let the device create the seed on-chip."
        ) +
        authCard(
          "Trezor",
          "Install Trezor Suite from trezor.io (or the address printed in the official docs), not a random installer. Suite talks to the device and offers the published firmware. Confirm the model and fingerprint on the device screen. Then create the seed on the Trezor — never by typing the words into the computer."
        ) +
        authCard(
          "Coldcard",
          "Coldcard is meant to be verified, not trusted. On first boot, read the firmware hash on the device screen and match it to the hash on coinkite / Coldcard’s own site. Prefer a documented air-gapped update (MicroSD), not a mystery file from the web. Only after the hashes match do you create the seed on the Coldcard."
        ) +
        authCard(
          "Tangem",
          "The seed is born on the card, not as twelve words you type. Still prove the card: sealed pack from the maker or a named reseller, official Tangem app from the store the maker names, and the in-app genuine / attestation check before you put value on it. A clone card plus a look-alike app is the failure mode."
        ) +
        "</div>" +
        '<label class="check"><input type="checkbox" id="v2Fw"/> I compared a device fingerprint to the maker’s published firmware (practice tick — this tab does not talk to any device)</label>' +
        pauseBtn("Next: a laptop seed stays hot", true)
      );
    }
    return pad(
      "<h2>Words already on a laptop</h2>" +
      doDont(
        "Keep that phrase as a software wallet. If you want hardware, let the device create a new seed.",
        "Do not copy those words onto a hardware wallet. You cannot know whether the laptop already leaked them."
      ) +
      '<p class="v2-scene">You have twelve words in a notes file on this computer. You also bought a hardware signer. Two objects. One question: what happens to the notes-file vault?</p>' +
      '<div class="v2-vault-pair">' +
      '<div class="v2-vault-col" id="v2VaultLaptop"><h3>Notes on the laptop</h3><p class="v2-btc-num" id="v2VaultLaptopAmt">0.184 BTC</p>' +
      '<div class="v2-drain" id="v2VaultLaptopDrainWrap" hidden><span id="v2VaultLaptopDrain" class="v2-drain-bar w-100"></span></div>' +
      "<p>Those words already lived here. This is a hot wallet, even if you later type the same words into a device.</p></div>" +
      '<div class="v2-vault-col" id="v2VaultHw"><h3>Hardware signer</h3><p class="v2-btc-num" id="v2VaultHwAmt">no seed yet</p><p id="v2VaultHwNote">Empty until a seed is born on the chip. Importing the laptop words would put the <em>same</em> vault on the device — still hot.</p></div>' +
      "</div>" +
      '<p class="control-help">What do you do with the notes-file words?</p>' +
      '<div class="v2-metal-grid v2-laptop-seed-grid">' +
      '<button type="button" class="v2-metal-card" id="v2ImportLaptop" data-laptop-seed="hot-import"><strong>Type the notes-file words into the hardware wallet</strong><span>Same secret, new box. Still hot.</span></button>' +
      '<button type="button" class="v2-metal-card" id="v2RefuseSeed" data-laptop-seed="stay-hot"><strong>Leave the notes-file vault on software. New seed on the device</strong><span>Two vaults. Only the new one can be cold.</span></button>' +
      "</div>" +
      '<div id="v2CerOut" class="control-help">Choose one. Hardware does not wash a laptop seed.</div>' +
      pauseBtn("The notes-file vault stays hot", true)
    );
  }

  function uc23(step) {
    if (step === 0) {
      return pad(
        "<h2>Four steps</h2>" +
        doDont("Build the payment online. Move it to an offline signer. Bring the signed package back. Broadcast from a hot machine.", "This tab never signs and never broadcasts a real transaction.") +
        pauseBtn("Next: tap the four steps", false)
      );
    }
    var labels = ["1 · Build the payment online", "2 · Move it to an offline signer", "3 · Bring the signed package back", "4 · Broadcast elsewhere"];
    var btns = labels.map(function (t, i) {
      return '<button type="button" class="btn secondary" data-loop="' + i + '">' + t + "</button>";
    }).join("");
    return pad(
      "<h2>Tap the four steps in order</h2>" +
      btns +
      '<div id="v2LoopOut" class="control-help">This tab never signs.</div>' +
      pauseBtn("I tapped the loop in order", true)
    );
  }

  function uc24(step) {
    if (step === 0) {
      return pad(
        "<h2>Three sites</h2>" +
        doDont("Home, elsewhere, a person or institution.", "Do not cluster two keys in one building.") +
        pauseBtn("Next: place three keys", false)
      );
    }
    return pad(
      "<h2>Place keys</h2>" +
      '<div class="v2-map">' +
      '<button type="button" class="btn secondary" data-geo="home">Place at home</button>' +
      '<button type="button" class="btn secondary" data-geo="else">Place elsewhere</button>' +
      '<button type="button" class="btn secondary" data-geo="person">Place with a person</button>' +
      '<button type="button" class="btn secondary" data-geo="garage">Place in the garage (same building)</button>' +
      "</div>" +
      '<div id="v2GeoOut"></div>' +
      pauseBtn("Keys are not clustered", true)
    );
  }

  function spMem() {
    if (!mem.sp) mem.sp = { reuse: false, sends: [], importFail: false, keyPick: "" };
    return mem.sp;
  }

  function spCodeNow() {
    var w = String(mem.mnemonic || "practice-silent").trim().split(/\s+/).filter(Boolean).slice(0, 4).join("-");
    if (!w) w = "practice-silent";
    return "lab-sp1q:" + w + ":not-a-real-BIP-352-address";
  }

  async function spClassroomOut(i) {
    var raw = spCodeNow() + "|send|" + i;
    var hex = "";
    try {
      if (globalThis.crypto && crypto.subtle) {
        var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
        hex = Array.from(new Uint8Array(buf))
          .map(function (b) {
            return b.toString(16).padStart(2, "0");
          })
          .join("");
      }
    } catch (e) {
      hex = "";
    }
    if (!hex) hex = "lab" + String(raw.length) + "x" + i;
    return "tb1p-lab-" + hex.slice(0, 20);
  }

  async function uc25(step) {
    if (step === 3) return quizBank(jobQuizzes(25));
    if (step >= 4) return finishHtml(25);
    var sp = spMem();
    if (step === 0) {
      await ensurePhrase();
      var reuseAddr = recvAddrNow() || "tb1q-lab-reuse-example";
      return pad(
        "<h2>Reuse is a camera</h2>" +
        doDont(
          "If two people pay the same on-chain address, outsiders can link those payments.",
          "Do not treat a reused bc1q as private. Do not fund this practice phrase."
        ) +
        faceWrapHtml("assets/uc25-face-silent.svg", "New mailbox each send", teachBox(
          "Classroom — BIP-352 silent payments",
          classLines(
            "A normal receive string is one mailbox on the chain. Give it twice and both coins sit on the same script — a camera on your history.",
            "BIP-352 is the rulebook for a code that makes a <em>new</em> mailbox each send. " +
            inlineI(
              "BIP-352",
              "Silent payments. You publish one code. Each sender builds a new on-chain output. You scan with a scan key and spend with a spend key. This tab shows the job. It does not scan the chain or run live ECDH."
            ),
            '<a href="https://github.com/bitcoin/bips/blob/master/bip-0352.mediawiki" target="_blank" rel="noopener noreferrer" id="v2Bip352Spec">BIP-352 spec</a>. This tab does not scan the chain.'
          ),
          "v2Uc25Teach"
        )) +
        '<p class="control-help">Practice receive (same string twice = reuse):</p>' +
        '<code class="v2-preview-big" id="v2SpReuseAddr">' +
        reuseAddr +
        "</code>" +
        '<button type="button" class="btn" id="v2SpReuse" data-sp="reuse">Send twice to this same address</button>' +
        '<pre class="out" id="v2SpReuseOut">' +
        (sp.reuse
          ? "Both payments used the same script. An outsider can link them. Next: a silent code."
          : "Tap send twice. Watch the same mailbox used again.") +
        "</pre>" +
        pauseBtn("Next: two silent sends", !sp.reuse)
      );
    }
    if (step === 1) {
      var code = spCodeNow();
      var lines = (sp.sends || [])
        .map(function (s, i) {
          return "Send " + (i + 1) + ": " + s;
        })
        .join("\n");
      var differ = sp.sends.length >= 2 && sp.sends[0] !== sp.sends[1];
      return pad(
        "<h2>Same code, new mailbox each send</h2>" +
        doDont(
          "Publish one silent-payment code. Each send should land on a different on-chain output.",
          "Do not paste this classroom code into a wallet. It is not a real BIP-352 address."
        ) +
        faceWrapHtml("assets/uc25-face-two-sends.svg", "Two sends differ", teachBox(
          "Classroom — two sends",
          classLines(
            "On a real silent payment, only you can find the output (the sender’s coins help cook a one-time mailbox).",
            "Here we use a practice mix so you can see the idea: same code, two different outputs.",
            "This is not a live scanner. This tab never signs."
          ),
          "v2Uc25SendTeach"
        )) +
        '<p class="control-help">Classroom silent code (not fundable):</p>' +
        '<code class="v2-preview-big" id="v2SpCode">' +
        code +
        "</code>" +
        '<button type="button" class="btn" id="v2SpSend" data-sp="send">Classroom send to this code</button>' +
        '<pre class="out" id="v2SpSendOut">' +
        (lines || "No classroom sends yet.") +
        "</pre>" +
        '<p id="v2SpSendMsg" class="control-help">' +
        (differ ? "The two outputs differ. Reuse did not happen." : "Send twice. The two lines must not match.") +
        "</p>" +
        pauseBtn("Next: not a BIP-84 receive", !differ)
      );
    }
    return pad(
      "<h2>Not a BIP-84 receive · scan vs spend</h2>" +
      doDont(
        "Keep the silent code in a wallet that knows BIP-352. Scan looks. Spend spends.",
        "Do not import this code as a zpub or a normal receive string in an old wallet."
      ) +
      faceWrapHtml("assets/uc25-face-two-keys.svg", "Scan vs spend", teachBox(
        "Classroom — two keys",
        classLines(
          "Silent payments use two jobs: a scan key (find the payments) and a spend key (move the coins).",
          "A normal viewing key (zpub) is different: it lists a row of receive addresses. If leaked, that list is a camera.",
          "This tab does not scan the live chain."
        ),
        "v2Uc25KeyTeach"
      )) +
      '<button type="button" class="btn secondary" data-sp-import="1">Import silent code as BIP-84 receive</button>' +
      '<p id="v2SpImportOut" class="' +
      (sp.importFail ? "msg-bad" : "control-help") +
      '">' +
      (sp.importFail
        ? "Refused. An old wallet will not find BIP-352 outputs. Coins can look lost."
        : "Try the import. It must fail.") +
      "</p>" +
      '<p class="control-help">Which object looks for silent payments?</p>' +
      '<div class="v2-recv-wait">' +
      '<button type="button" class="btn secondary" data-sp-key="xpub">The BIP-84 zpub from UC5</button>' +
      '<button type="button" class="btn" data-sp-key="scan">The silent-payment scan key</button>' +
      '<button type="button" class="btn secondary" data-sp-key="seed">Paste the twelve words into an explorer</button>' +
      "</div>" +
      '<p id="v2SpKeyOut" class="control-help">' +
      (sp.keyPick === "scan" ? "Scan looks. Spend spends. Words never go to an explorer." : "Pick the object that looks.") +
      "</p>" +
      pauseBtn("Scan looks, spend spends", !(sp.importFail && sp.keyPick === "scan"))
    );
  }

  function uc26(step) {
    if (step === 0) {
      return pad(
        "<h2>No node in this tab</h2>" +
        doDont("Treat a public explorer as someone else's view, not your own node.", "This tab does not run Bitcoin software in the background.") +
        pauseBtn("Next: open Network only if I opt in", false)
      );
    }
    return pad(
      "<h2>Opt-in lookup</h2>" +
      faceWrapHtml("assets/uc26-face-not-node.svg", "Not your node", teachBox(
        "Classroom — not your node",
        classLines(
          "A public explorer is someone else’s computer looking at the chain. This tab does not run your own node.",
          "If you opt in, use the Network room. If a lookup fails, show unknown — never a fake zero.",
          "The button below opens that room. Nothing is looked up until you choose."
        ),
        "v2Uc26Teach"
      )) +
      "<p>If a lookup fails, show <strong>unknown</strong>. Never a silent zero.</p>" +
      '<a class="btn" href="../network.html" data-v2-dock="26">Open Network (opt-in)</a>' +
      pauseBtn("Unknown is not zero", false)
    );
  }

  async function uc27(step) {
    var u = mem.utxo || {};
    if (step === 0) {
      return pad(
        "<h2>Coins are pieces</h2>" +
        doDont(
          "Treat a total as leftover pieces (UTXOs), not one bank balance.",
          "Do not treat the number in the corner as one coin. This tab does not broadcast."
        ) +
        faceWrapHtml("assets/uc27-face-pieces.svg", "Pieces not a bank", teachBox(
          "Classroom — pieces, not a balance",
          classLines(
            "A wallet total is leftover coins from earlier payments, not one bank number.",
            "If you spend two leftovers in one payment, outsiders often guess they have the same owner.",
            "Next you pick one practice coin. Amounts here are teaching only."
          ),
          "v2Uc27Teach"
        )) +
        pauseBtn("Next: two practice coins", false)
      );
    }
    if (step === 1) {
      return pad(
        "<h2>Two practice coins</h2>" +
        doDont(
          "Select the 0.05 coin. Leave the 0.13 coin unspent.",
          "Do not mix both coins into one spend on this pad."
        ) +
        faceWrapHtml("assets/uc27-face-pick.svg", "Pick one piece", teachBox(
          "Classroom — pick one piece",
          classLines(
            "Two leftovers: 0.05 and 0.13. Together a wallet may show 0.18.",
            "That 0.18 is a sum of two pieces, not one coin.",
            "Select the 0.05 piece. Leave the other unspent. Next you will see leftover value come back as change."
          ),
          "v2UtxoGridTeach"
        )) +
        '<div class="v2-utxo-grid" id="v2UtxoGrid">' +
        '<button type="button" class="v2-metal-card' +
        (u.picked === "a" ? " is-on" : "") +
        '" id="v2UtxoPick"><strong>0.05 tBTC</strong><span>Receive index 0. Select this coin to pay 0.04.</span></button>' +
        '<div class="v2-metal-card"><strong>0.13 tBTC</strong><span>Receive index 1. Leave this piece unspent.</span></div>' +
        "</div>" +
        '<div id="v2UtxoPickOut" class="control-help">' +
        (u.picked === "a" ? "Selected: 0.05 coin. Next pad pays 0.04 and returns change." : "Select the 0.05 coin.") +
        "</div>" +
        pauseBtn("Next: spend one, change returns", u.picked !== "a")
      );
    }
    if (step === 2) {
      await ensurePhrase();
      var ch = u.changeAddr || "";
      return pad(
        "<h2>Spend one, change returns</h2>" +
        doDont(
          "Show the change address. The recovery words stay the same.",
          "Do not broadcast. A new receive address is not a new seed."
        ) +
        faceWrapHtml("assets/uc27-face-change.svg", "Change folder", teachBox(
          "Classroom — change folder",
          classLines(
            "You pay 0.04 from the 0.05 piece. The leftover 0.01 cannot stay on the spent piece.",
            "It comes back to a change address (another folder on the same words).",
            "The recovery words do not change. The address below is that change mailbox."
          ),
          "v2UtxoChangeTeach"
        )) +
        '<p class="control-help" id="v2UtxoWords">Practice words unchanged: ' +
        xorWordCount(mem.mnemonic) +
        " words on this card.</p>" +
        '<button type="button" class="btn" id="v2UtxoChange">Show change address</button>' +
        "<h3>Change (lab result)</h3>" +
        '<p id="v2UtxoChangeOut"><code>' +
        (ch || "Not shown yet.") +
        "</code></p>" +
        '<p class="control-help" id="v2UtxoPath">' +
        (u.changePath || "Path appears after you show change.") +
        "</p>" +
        pauseBtn("Change went to a different folder", !u.shownChange)
      );
    }
    if (step === 3) return quizBank(jobQuizzes(27));
    return finishHtml(27);
  }

  function cjMem() {
    if (!mem.cj) mem.cj = { cafe: false, salary: false, combined: false, separate: false, join: false };
    return mem.cj;
  }

  function uc28(step) {
    if (step === 3) return quizBank(jobQuizzes(28));
    if (step >= 4) return finishHtml(28);
    var cj = cjMem();
    if (step === 0) {
      var both = !!(cj.cafe && cj.salary);
      return pad(
        "<h2>Leftover pieces, not a bank number</h2>" +
        doDont(
          "Your total is leftover coins from earlier payments. Each leftover is a UTXO — one piece.",
          "Do not treat 0.18 as one coin. This tab does not broadcast. UC27 spent one piece; this track asks what if you spend two."
        ) +
        faceWrapHtml("assets/uc28-face-utxo.svg", "A leftover piece", teachBox(
          "Classroom — what a UTXO is",
          classLines(
            "Bitcoin does not keep a bank balance. It keeps leftover pieces.",
            "Cafe 0.05 and salary 0.13 are two pieces on two addresses. The wallet may show 0.18 — a sum, not one coin.",
            "Each leftover is a UTXO. " +
            inlineI(
              "UTXO",
              "Unspent Transaction Output: a leftover piece that has not been spent yet. Spending it consumes the whole piece. Leftover value comes back as a new piece (change)."
            )
          ),
          "v2Uc28Teach"
        )) +
        '<div class="v2-utxo-grid" id="v2CjPieces">' +
        '<button type="button" class="v2-metal-card' +
        (cj.cafe ? " is-on" : "") +
        '" data-cj-piece="cafe"><strong>0.05 tBTC</strong><span>Cafe leftover · one piece</span></button>' +
        '<button type="button" class="v2-metal-card' +
        (cj.salary ? " is-on" : "") +
        '" data-cj-piece="salary"><strong>0.13 tBTC</strong><span>Salary leftover · another piece</span></button>' +
        "</div>" +
        '<p id="v2CjPieceOut" class="control-help">' +
        (both ? "Two pieces. Next you will spend them." : "Tap each leftover so you see they are not one coin.") +
        "</p>" +
        pauseBtn("Next: combining", !both)
      );
    }
    if (step === 1) {
      return pad(
        "<h2>Combining two pieces looks like one owner</h2>" +
        doDont(
          "If one payment consumes both leftovers, an outsider often guesses they belong together.",
          "Do not broadcast. Do not think combining hides you. Combining is the leak."
        ) +
        faceWrapHtml("assets/uc28-face-link.svg", "Two inputs, one guess", teachBox(
          "Classroom — common-input guess",
          classLines(
            "A transaction lists every piece it consumes (inputs) and every new leftover it creates (outputs).",
            "If cafe 0.05 and salary 0.13 are both inputs, the guess is same person — the common-input heuristic. " +
              inlineI(
                "common-input heuristic",
                "A detective shortcut: pieces spent together in one payment often have one owner. It is a guess, not a proof. It is how reuse of history leaks."
              ),
            "Spend only the 0.05 if you do not want the salary leftover tied to that merchant."
          ),
          "v2Uc28CombTeach"
        )) +
        '<div class="v2-recv-wait">' +
        '<button type="button" class="btn secondary" data-cj-spend="both">Spend both leftovers in one payment</button>' +
        '<button type="button" class="btn" data-cj-spend="one">Spend only the 0.05 cafe leftover</button>' +
        "</div>" +
        '<pre class="out" id="v2CjTx">' +
        (cj.combined
          ? "Classroom tx (not broadcast)\nIN  0.05  cafe leftover\nIN  0.13  salary leftover\nOUT 0.04  merchant\nOUT 0.14  change\nGuess: one owner. Combining linked the two stories."
          : cj.separate
            ? "Classroom tx (not broadcast)\nIN  0.05  cafe leftover\nOUT 0.04  merchant\nOUT 0.01  change\nSalary 0.13 is unspent. The merchant payment does not point at the salary piece."
            : "Build a classroom spend. It never goes to the network.") +
        "</pre>" +
        '<p id="v2CjTxMsg" class="control-help">' +
        (cj.combined && cj.separate
          ? "You saw the leak, then the quieter spend. Next: equal outputs."
          : cj.combined
            ? "That leak is the lesson. Now spend only one piece."
            : "Tap combine first so you see the guess. Then spend only one piece.") +
        "</p>" +
        pauseBtn("Next: why equal outputs", !(cj.combined && cj.separate))
      );
    }
    return pad(
      "<h2>Equal outputs obfuscate who paid</h2>" +
      doDont(
        "A joint spend with several people and same-size outputs makes it harder to tell which output is yours.",
        "Do not name a mixer brand. Do not think bitcoin left the chain. Mixing is not a backup. This tab never signs."
      ) +
      faceWrapHtml("assets/uc28-face-join.svg", "Muddy, not gone", teachBox(
        "Classroom — obfuscated, not invisible",
        classLines(
          "If five people each put in 0.05 and five 0.05 outputs come out, an outsider must guess which output is yours (1 of 5).",
          "The chain still lists every line. The picture is muddy, not deleted.",
          "Custody (words, keys, backup) still comes first."
        ),
        "v2Uc28JoinTeach"
      )) +
      '<div class="v2-recv-wait">' +
      '<button type="button" class="btn secondary" data-cj-join="hide">This hides bitcoin off the chain</button>' +
      '<button type="button" class="btn" data-cj-join="join">Classroom joint spend: 5 equal outputs</button>' +
      "</div>" +
      '<pre class="out" id="v2CjJoin">' +
      (cj.join
        ? "Classroom joint spend (idea only, no brand)\n5 inputs of 0.05 from 5 people\n5 outputs of 0.05\nWhich output is yours? Guess 1 of 5.\nEvery line is still public. Obfuscated ≠ invisible. Not a backup."
        : "Tap the joint spend. The other button is a trap.") +
      "</pre>" +
      pauseBtn("Mixing is not custody", !cj.join)
    );
  }

  async function duressPack() {
    await ensurePhrase();
    mem.duress = mem.duress || {};
    if (mem.duress.src === mem.mnemonic && mem.duress.empty && mem.duress.extra) return mem.duress;
    var empty = await BIP39Lab.deriveAddresses(mem.mnemonic, "", { network: "test", count: 1 });
    var extra = await BIP39Lab.deriveAddresses(mem.mnemonic, "open", { network: "test", count: 1 });
    mem.duress.src = mem.mnemonic;
    mem.duress.empty = (empty.rows && empty.rows[0] && empty.rows[0].bip84_p2wpkh) || "";
    mem.duress.extra = (extra.rows && extra.rows[0] && extra.rows[0].bip84_p2wpkh) || "";
    return mem.duress;
  }

  async function uc29(step) {
    if (step === 3) return quizBank(jobQuizzes(29));
    if (step >= 4) return finishHtml(29);
    var d = await duressPack();
    if (step === 0) {
      return pad(
        "<h2>Same words, two vaults</h2>" +
        doDont(
          "Same numbered card. Empty extra vs extra “open”. Two receive strings. Both can hold coins.",
          "Do not fund this practice phrase. This is not what to do if someone threatens you."
        ) +
        faceWrapHtml("assets/uc29-face-two-vaults.svg", "Two extras", teachBox(
          "Classroom — extra secret is not a PIN on one wallet",
          classLines(
            "The twelve words stay the same. No extra secret is one vault. Extra “open” (practice) is another vault.",
            "This pad " +
              inlineI(
                "funds both",
                "Teaching amounts only. 0.01 tBTC on the empty extra, 0.50 tBTC on extra “open”. Not real coins. Not a lookup on the live chain."
              ) +
              " so you see both mailboxes can hold coins.",
            "Forget “open” and that vault is gone. There is no reset desk."
          ),
          "v2Uc29Teach"
        )) +
        "<h3>Practice card (same words)</h3>" +
        wordGridHtml(mem.mnemonic) +
        '<table class="v2-ent-stack" id="v2DrTable">' +
        "<tr><th>Extra secret</th><th>Receive (test)</th><th>Practice balance</th></tr>" +
        "<tr><td>None (empty)</td><td><code id=\"v2DrEmpty\">" +
        (d.empty || "—") +
        "</code></td><td id=\"v2DrBalEmpty\">" +
        (d.funded ? "0.01 tBTC (practice)" : "unknown — not 0") +
        "</td></tr>" +
        "<tr><td>open (practice extra)</td><td><code id=\"v2DrExtra\">" +
        (d.extra || "—") +
        "</code></td><td id=\"v2DrBalExtra\">" +
        (d.funded ? "0.50 tBTC (practice)" : "unknown — not 0") +
        "</td></tr>" +
        "</table>" +
        '<p id="v2DrFundOut" class="control-help">' +
        (d.funded
          ? "Both vaults have practice coins. The strings must differ. Do not send real bitcoin here."
          : "The two strings must differ. Then fund both (practice).") +
        "</p>" +
        '<button type="button" class="btn" id="v2DrFund">Fund both vaults (practice only)</button>' +
        pauseBtn("Next: PINs on a device", !d.funded)
      );
    }
    if (step === 1) {
      return pad(
        "<h2>Two PINs, or a wipe PIN</h2>" +
        doDont(
          "A device can map PIN A to empty extra and PIN B to extra “open”. A wipe PIN can erase the chip.",
          "Do not treat wipe as deleting bitcoin. This tab does not set a real PIN. Not safety advice."
        ) +
        faceWrapHtml("assets/uc29-face-box-chain.svg", "Box ≠ chain", teachBox(
          "Classroom — the box is not the chain",
          classLines(
            "Ledger: some setups let two PINs open two extras on the same words. Coldcard: you can have a PIN that wipes the device.",
            "Menus change. The job does not: wipe removes the copy on the chip.",
            "The coins stay on the bitcoin chain if you still have the words and the extra."
          ),
          "v2Uc29PinTeach"
        )) +
        '<div class="v2-recv-wait">' +
        '<button type="button" class="btn" data-dr-pin="ledger">Ledger: two PINs → two extras</button>' +
        '<button type="button" class="btn" data-dr-pin="wipe-ok">Coldcard wipe PIN: chip empty, chain unchanged</button>' +
        '<button type="button" class="btn secondary" data-dr-pin="wipe-kill">Wipe deletes the coins forever</button>' +
        "</div>" +
        '<p id="v2DrPinOut" class="control-help">' +
        (d.pinOk ? "Device tricks change the box, not the chain." : "Tap the two true jobs. The false one must fail.") +
        "</p>" +
        pauseBtn("Next: wipe the classroom device", !d.pinOk)
      );
    }
    return pad(
      "<h2>Wipe the box. The chain still has the coins</h2>" +
      doDont(
        "After a wipe you still need the paper card and the extra secret to open each vault.",
        "Do not fund this practice phrase. Do not ask this tab what to do under threat."
      ) +
      faceWrapHtml("assets/uc29-face-wipe.svg", "Restore after wipe", teachBox(
        "Classroom — restore after wipe",
        classLines(
          "Wipe the classroom device. The hardware is blank.",
          "Empty extra still opens the 0.01 practice mailbox. Extra “open” still opens the 0.50 mailbox. Same words.",
          "The device never stored the bitcoin — only keys."
        ),
        "v2Uc29WipeTeach"
      )) +
      '<button type="button" class="btn" id="v2DrWipe">Wipe classroom device</button>' +
      '<pre class="out" id="v2DrWipeOut">' +
      (d.wiped
        ? "Chip empty. Chain still has both practice vaults if you have the card + extras. Not safety advice."
        : "Wipe the classroom box.") +
      "</pre>" +
      pauseBtn("Chain, not the box", !d.wiped)
    );
  }

  function uc30(step) {
    var b = mem.bip85 || {};
    if (step === 0) {
      return pad(
        "<h2>Child is not a parent backup</h2>" +
        doDont(
          "Treat a BIP-85 child as a derived phrase. If the parent is lost, the child is lost too.",
          "Do not fund practice children. Do not treat the child as a second copy of the parent card."
        ) +
        faceWrapHtml("assets/uc30-face-parent.svg", "Parent still required", teachBox(
          "Classroom — parent still required",
          classLines(
            "One master phrase can mint child practice phrases.",
            "A child is not a backup of the parent. Lose the parent, lose the child.",
            "This track mints one child. The full grid of children lives on classic Lab. This tab does not look up the chain."
          ),
          "v2Uc30Teach"
        )) +
        pauseBtn("Next: mint one practice child", false)
      );
    }
    if (step === 1) {
      var n = xorWordCount(mem.mnemonic);
      var parentOk = n === 12 || n === 24;
      return pad(
        "<h2>Mint one practice child</h2>" +
        doDont(
          "Mint practice child number 0 from this parent.",
          "Do not build the full application and index matrix here."
        ) +
        faceWrapHtml("assets/uc30-face-child.svg", "Child #0", teachBox(
          "Classroom — child number 0",
          classLines(
            "This mint makes a 12-word English child (child number 0).",
            "One child is enough to see the job.",
            "If this card is already 12 or 24 English words, it is the parent. If not, this pad makes a throwaway parent and says so."
          ),
          "v2Bip85MintTeach"
        )) +
        '<p class="control-help" id="v2Bip85ParentNote">' +
        (parentOk
          ? "Live parent is " + n + " words. This mint can use it."
          : "No 12- or 24-word parent yet. Mint will generate a throwaway parent and say so.") +
        "</p>" +
        '<button type="button" class="btn" id="v2Bip85Mint">Mint practice child #0</button>' +
        '<div id="v2Bip85MintOut" class="control-help">' +
        (b.child ? "Child minted. Next pad shows the words and path." : "Not minted yet.") +
        "</div>" +
        pauseBtn("Next: show child words + path", !b.child)
      );
    }
    if (step === 2) {
      return pad(
        "<h2>Show child words + path</h2>" +
        doDont(
          "Read the numbered child card. Show that the parent is still required.",
          "Do not fund this child. Copy is allowed. No Network."
        ) +
        "<h3>Child number 0 (lab result)</h3>" +
        '<p class="control-help" id="v2Bip85Path">' +
        (b.path
          ? "Plain English: child number 0 (application 39, twelve English words). Path " + b.path + "."
          : "Mint first.") +
        "</p>" +
        '<div id="v2Bip85Card">' +
        wordGridHtml(b.child || "") +
        "</div>" +
        '<button type="button" class="btn secondary" id="v2Bip85Copy"' +
        (b.child ? "" : " disabled") +
        ">Copy child words</button>" +
        '<button type="button" class="btn" id="v2Bip85Parent">Show parent is still required</button>' +
        '<div id="v2Bip85NeedOut" class="control-help">' +
        (b.parentAck
          ? "Parent backup is still required. Losing the parent loses this child. Do not fund."
          : "Show that the parent is still required.") +
        "</div>" +
        '<a class="btn secondary" href="../index.html#cardBip85">Open classic BIP-85 card (full matrix)</a>' +
        pauseBtn("Parent is still required", !(b.child && b.parentAck))
      );
    }
    if (step === 3) return quizBank(jobQuizzes(30));
    return finishHtml(30);
  }

  function uc31(step) {
    if (step === 0) {
      return pad(
        "<h2>People + threshold</h2>" +
        doDont("People hold product word shares at a threshold.", "Do not treat the educational hex split (UC7) as the product room.") +
        pauseBtn("Next: open the SLIP-39 room", false)
      );
    }
    return pad(
      "<h2>Open the product room</h2>" +
      faceWrapHtml("assets/uc31-face-words-hex.svg", "Words vs hex", teachBox(
        "Classroom — word shares vs hex pieces",
        classLines(
          "People write word shares. You need enough of them (a threshold) to rebuild the secret.",
          "The hex pieces on the Shamir track are a classroom demo. They are not the word shares a Trezor uses.",
          "Open the SLIP-39 room below to practice the word shares. " +
            iSlip39() +
            " Combining them recovers the secret. It is not a second signer."
        ),
        "v2Uc31Teach"
      )) +
      '<a class="btn" href="../slip39.html" data-v2-dock="31">Open SLIP-39 room</a>' +
      "<p class=\"control-help\">The hex split in UC7 stays educational. Combine is recovery, not a second signer.</p>" +
      pauseBtn("The room is the source of truth", false)
    );
  }

  function xorWordCount(m) {
    return String(m || "").trim().split(/\s+/).filter(Boolean).length;
  }

  function xorBytes(a, b) {
    var n = Math.min(a.length, b.length);
    var o = new Uint8Array(n);
    var i;
    for (i = 0; i < n; i++) o[i] = a[i] ^ b[i];
    return o;
  }

  function xorValidLens() {
    return [12, 15, 18, 21, 24];
  }

  function xorIsValidLen(n) {
    return xorValidLens().indexOf(n) >= 0;
  }

  function xorSrcPhrase() {
    return mem.xorSrc || "";
  }

  function xorCanSplit() {
    return xorIsValidLen(xorWordCount(xorSrcPhrase()));
  }

  function xorRecLabHtml() {
    var fail = !!mem.xorFail && !mem.xorAll;
    var ok = !!mem.xorAll;
    var cls = "v2-xor-rec" + (fail ? " is-fail" : "") + (ok ? " is-ok" : "");
    var body = ok
      ? wordGridHtml(mem.xorRec || "", "v2XorRecGrid")
      : fail
        ? '<p class="v2-xor-rec-empty" id="v2XorRecGrid">No recovered words — missing a part.</p>'
        : '<p class="control-help" id="v2XorRecGrid">Hide one part (should fail), then combine all parts to see the restored words here.</p>';
    return (
      '<div id="v2XorRecLab" class="' +
      cls +
      '">' +
      "<h4>Recovered words (lab result)</h4>" +
      body +
      "</div>"
    );
  }

  async function uc32(step) {
    var src = xorSrcPhrase();
    var nLive = xorWordCount(mem.mnemonic);
    var nSrc = xorWordCount(src);
    if (step === 0) {
      return pad(
        "<h2>What SeedXOR is</h2>" +
        doDont(
          "Treat every part as a full BIP-39 card (12–24 words). Recover needs every part.",
          "Do not treat one list as a Shamir share. Do not fund these parts. This is not the SeedXOR.com calculator."
        ) +
        faceWrapHtml("assets/uc32-face-n-of-n.svg", "Need every part", teachBox(
          "Classroom — N-of-N, not Shamir",
          classLines(
            "Each part looks like a complete BIP-39 backup. You need every part to rebuild the original.",
            "Lose one list and the original is gone. That is not “any 2 of 3.”",
            "Next you split this practice card. Do not QR the parts. Do not fund them."
          ),
          "v2XorTeach"
        )) +
        pauseBtn("Next: split this phrase", false)
      );
    }
    if (step === 1) {
      if (xorIsValidLen(nLive) && !mem.xorSrc) mem.xorSrc = mem.mnemonic;
      src = xorSrcPhrase();
      nSrc = xorWordCount(src);
      var srcMsg = xorCanSplit()
        ? ("Source is " + nSrc + " words. This drill splits the full list — it will not cut it.")
        : nLive && xorIsValidLen(nLive)
          ? ("Live First-wallet card is " + nLive + " words. Use it, or make a practice card below.")
          : nLive
            ? ("Live card is " + nLive + " words (not a BIP-39 length). Make a 12/15/18/21/24 practice card. This drill will not cut the live card.")
            : "No live card yet. Make a practice card (12/15/18/21/24) for this drill.";
      var lensOpts = xorValidLens()
        .map(function (n) {
          return '<option value="' + n + '"' + (n === 12 ? " selected" : "") + ">" + n + "</option>";
        })
        .join("");
      return pad(
        "<h2>Split this phrase</h2>" +
        doDont(
          "Split the live practice card at its full BIP-39 length (12–24). Do not cut a longer card.",
          "Do not silently cut a 24-word card. Do not fund XOR parts."
        ) +
        faceWrapHtml("assets/uc32-face-card.svg", "This practice card", teachBox(
          "Classroom — this card",
          classLines(
            "This drill starts from a BIP-39 list of 12, 15, 18, 21, or 24 words.",
            "A different length is a different card — this pad will not cut it.",
            "The button below splits the list into two parts. The parts stay on this screen."
          ),
          "v2XorSplitTeach"
        )) +
        "<h3>Source (lab)</h3>" +
        '<p class="control-help" id="v2XorSrcMsg">' +
        srcMsg +
        "</p>" +
        wordGridHtml(xorCanSplit() ? src : "", "v2XorSrcGrid") +
        uc1EntropyAfterHtml(xorCanSplit() ? src : "") +
        '<label class="field" for="v2XorWordN">Practice word count ' +
        '<select id="v2XorWordN">' +
        lensOpts +
        "</select></label>" +
        '<button type="button" class="btn" id="v2XorMakeSrc">Make practice card for this drill</button>' +
        '<button type="button" class="btn" id="v2XorSplit"' +
        (xorCanSplit() ? "" : " disabled") +
        ">Split this " +
        (xorCanSplit() ? nSrc + "-word" : "N-word") +
        " card</button>" +
        '<div id="v2XorSplitOut" class="control-help">' +
        (mem.xorA && mem.xorB ? "Split done. Next pad shows the two parts." : "Split is not done yet.") +
        "</div>" +
        pauseBtn("Next: show parts", !(mem.xorA && mem.xorB))
      );
    }
    if (step === 2) {
      var nPart = xorWordCount(mem.xorA || "") || nSrc || 12;
      return pad(
        "<h2>Show parts</h2>" +
        doDont(
          "Look at two numbered BIP-39 cards. Every part is required.",
          "Do not photograph the parts. Do not QR them. Do not send them to Network."
        ) +
        faceWrapHtml("assets/uc32-face-parts.svg", "Two full-looking parts", teachBox(
          "Classroom — two parts",
          classLines(
            "Each part looks like a complete " + nPart + "-word backup.",
            "You still need both. That is not Shamir 2-of-3.",
            "Do not photograph them. Next you hide one part — that must fail."
          ),
          "v2XorPartsTeach"
        )) +
        "<h3>Parts (lab result)</h3>" +
        '<div class="v2-xor-grid">' +
        '<div><h3>Part 1</h3><div id="v2XorA">' +
        wordGridHtml(mem.xorA || "", "v2XorGridA") +
        "</div></div>" +
        '<div><h3>Part 2</h3><div id="v2XorB">' +
        wordGridHtml(mem.xorB || "", "v2XorGridB") +
        "</div></div>" +
        "</div>" +
        '<p class="control-help">Each part looks like a backup. You still need both. That is not Shamir 2-of-3.</p>' +
        pauseBtn("Next: combine", !(mem.xorA && mem.xorB))
      );
    }
    if (step === 3) {
      return pad(
        "<h2>Combine</h2>" +
        doDont(
          "Hide one part (should fail). Then combine all parts. The words must match the source card.",
          "Do not expect 2-of-3. One missing list fails."
        ) +
        faceWrapHtml("assets/uc32-face-all-parts.svg", "All parts", teachBox(
          "Classroom — why every part",
          classLines(
            "Rebuild mixes every part back into the original words.",
            "Hide one part: it must fail. You need every part — not “any two of three.”",
            "The lab result below shows fail or the restored word grid."
          ),
          "v2XorRecTeach"
        )) +
        "<h3>Recover (lab result)</h3>" +
        '<div class="row row-wrap">' +
        '<button type="button" class="btn secondary" id="v2XorHide">Hide one part (should fail)</button>' +
        '<button type="button" class="btn" id="v2XorAll">Combine all parts</button>' +
        "</div>" +
        '<div id="v2XorNeedAll" class="' +
        (mem.xorAll ? "msg-ok" : mem.xorFail ? "msg-bad" : "control-help") +
        '">' +
        (mem.xorAll
          ? "All parts present. Source words restored. N-of-N, not Shamir."
          : mem.xorFail
            ? "Not enough parts. N-of-N needs every list. One part is not Shamir 2-of-3."
            : "You need every part.") +
        "</div>" +
        xorRecLabHtml() +
        pauseBtn("N-of-N, not Shamir", !(mem.xorFail && mem.xorAll))
      );
    }
    if (step === 4) return quizBank(jobQuizzes(32));
    return finishHtml(32);
  }
  function tlState() {
    mem.tl = mem.tl || {
      armed: false,
      days: 0,
      expired: false,
      early: false,
      played: false,
      late: false,
      reset: false
    };
    return mem.tl;
  }

  function tlClockHtml() {
    var tl = tlState();
    var day = tl.expired ? 90 : tl.days || 0;
    var pct = Math.min(100, (day / 90) * 100);
    return (
      '<div class="v2-tl-clock" id="v2TlClock">' +
      '<div class="v2-tl-people">' +
      '<div class="v2-tl-who is-owner"><strong>Owner</strong><span>alive → can reset</span></div>' +
      '<div class="v2-tl-who is-heir' +
      (tl.expired && !tl.reset ? " is-open" : " is-lock") +
      '" id="v2TlHeirFace"><strong>Heir</strong><span id="v2TlHeirCap">' +
      (tl.reset
        ? "locked again"
        : tl.expired
          ? "clock finished (practice)"
          : "cannot spend yet") +
      "</span></div></div>" +
      '<p class="v2-tl-state" id="v2TlState">Day <span id="v2TlDay">' +
      day +
      "</span> / 90 classroom days</p>" +
      '<div class="v2-tl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="90" aria-valuenow="' +
      day +
      '"><span class="v2-tl-fill' +
      (tl.expired ? " is-full" : "") +
      '" id="v2TlFill" data-w="' +
      pct +
      '%"></span></div></div>'
    );
  }

  function uc33(step) {
    var tl = tlState();
    if (step === 0) {
      return pad(
        "<h2>A classroom clock, not a will</h2>" +
        doDont(
          "Arm this practice clock. Next you will see the heir fail, then time pass, then the owner come back.",
          "Do not sign. Do not broadcast. This is not a live bitcoin timelock and not legal advice."
        ) +
        faceWrapHtml(
          "assets/uc33-face-clock.svg",
          "Owner resets; heir waits",
          teachBox(
            "Classroom — what this clock is",
            classLines(
              "Bitcoin can delay a spend until time has passed (a relative lock). " +
                inlineI(
                  "CSV",
                  "CheckSequenceVerify: a bitcoin rule that can stop a key spending until a relative time has passed. This pad is a toy clock. It does not build a real CSV transaction."
                ),
              "Here the owner can reset the clock by showing up. The heir cannot spend until the classroom 90 days finish.",
              "No signature is made. A green line is not a payment."
            ),
            "v2TlTeach"
          )
        ) +
        tlClockHtml() +
        '<button type="button" class="btn" id="v2TlArm">Arm the classroom clock</button>' +
        '<div id="v2TlArmOut" class="control-help">' +
        (tl.armed ? "Armed at day 0. Next: the heir tries too soon." : "Not armed.") +
        "</div>" +
        pauseBtn("Next: heir too soon, then wait", !tl.armed)
      );
    }
    if (step === 1) {
      var phase = !tl.early
        ? "early"
        : !tl.played
          ? "play"
          : !tl.late
            ? "late"
            : "reset";
      var act =
        phase === "early"
          ? '<button type="button" class="btn" id="v2TlHeir">Heir tries to spend now</button>'
          : phase === "play"
            ? '<button type="button" class="btn" id="v2TlPlay">Let 90 classroom days pass</button>'
            : phase === "late"
              ? '<button type="button" class="btn" id="v2TlHeir">Heir tries again</button>'
              : '<button type="button" class="btn" id="v2TlRefresh">Owner is alive — reset the clock</button>';
      return pad(
        "<h2>Heir too soon, then wait</h2>" +
        doDont(
          "Try the heir first. Then let the bar fill. Then the heir again. Then the owner resets.",
          "Do not skip ahead. This tab never signs."
        ) +
        faceWrapHtml(
          "assets/uc33-face-clock.svg",
          "Watch the bar",
          teachBox(
            "Classroom — the order",
            classLines(
              "While the owner is still around, the heir must fail.",
              "Then time passes on this pad — the bar fills. That is simulated days, not a real block.",
              "After the bar is full, an heir would be allowed in a real vault. Owner reset empties the bar. Still no Sign."
            ),
            "v2TlPlayTeach"
          )
        ) +
        tlClockHtml() +
        act +
        '<div id="v2TlOut" class="control-help">' +
        (tl.reset
          ? "Owner showed up. Clock back to day 0. Heir locked again. This tab did not sign."
          : tl.late
            ? "Practice only: after inactivity the heir path would be allowed. This tab did not sign or broadcast."
            : tl.played
              ? "90 classroom days have passed. Heir may try again (practice)."
              : tl.early
                ? "Locked. Heir cannot spend yet. Next: let time pass."
                : "First the heir tries now — it should fail.") +
        "</div>" +
        pauseBtn("I saw fail, wait, try, reset", !(tl.late && tl.reset))
      );
    }
    if (step === 2) return quizBank(jobQuizzes(33));
    return finishHtml(33);
  }

  function uc34(step) {
    var line =
      mem.descLine ||
      "wpkh([00000000/84h/1h/0h]tpubD6NzVbNrCqUK1practice00000000000000000000000000000000000000000000000000/0/*)#labonly";
    if (step === 0) {
      return pad(
        "<h2>Practice shape</h2>" +
        doDont(
          "A scripted vault needs the descriptor: which script and which keys.",
          "Do not assume the twelve words rebuild every wallet. Multisig and miniscript can fail without the policy."
        ) +
        faceWrapHtml("assets/uc34-face-recipe.svg", "The recipe line", teachBox(
          "Classroom — what a descriptor is",
          classLines(
            "A descriptor is the recipe a wallet imports: which script, which keys.",
            "The twelve words alone are not enough for some vaults. Keep this line with the keys.",
            "The practice line below is an example. Next you refresh it from this phrase."
          ),
          "v2DescTeach"
        )) +
        "<h3>Practice line (lab result)</h3>" +
        '<code class="v2-preview-big" id="v2DescLine">' +
        line +
        "</code>" +
        pauseBtn("Next: refresh from this phrase", false)
      );
    }
    if (step === 1) {
      return pad(
        "<h2>Refresh from this phrase</h2>" +
        doDont(
          "Refresh public descriptors from the practice phrase. Copy each line.",
          "Do not paste a private descriptor. Do not export xprv."
        ) +
        faceWrapHtml("assets/uc34-face-public.svg", "Public only", teachBox(
          "Classroom — public only",
          classLines(
            "Refresh from this phrase. Then pick one BIP tab — same idea as Path folders.",
            "Then pick Receive (money in, /0/*) or Change (leftover, /1/*). Only that recipe shows.",
            "Public only. Never paste a private key. If there is no live card, this pad makes a throwaway and says so."
          ),
          "v2DescRefreshTeach"
        )) +
        '<button type="button" class="btn" id="v2DescRefreshLab">Refresh descriptors from this phrase</button>' +
        '<p class="control-help" id="v2DescSrcNote">' +
        (mem.descNote || "Not refreshed yet.") +
        "</p>" +
        descTypeTabsHtml() +
        descChainTabsHtml() +
        '<p class="control-help" id="v2DescPickHelp">Pick a BIP tab, then Receive or Change. Only that line appears.</p>' +
        "<h3>This recipe (lab result)</h3>" +
        '<div id="v2DescList" class="v2-copy-list"></div>' +
        pauseBtn("Next: paste and explain", !(mem.descRefreshed && (mem.descChain === 0 || mem.descChain === 1)))
      );
    }
    if (step === 2) {
      return pad(
        "<h2>Paste and explain</h2>" +
        doDont(
          "Paste a public descriptor. Explain this descriptor.",
          "Do not paste xprv, a seed, or WIF."
        ) +
        faceWrapHtml("assets/uc34-face-explain.svg", "Explain, don't spend", teachBox(
          "Classroom — explain vs object",
          classLines(
            "Paste a public recipe. This pad names the script kinds it sees.",
            "A private key, seed, or WIF in this box is a leak. Refuse it.",
            "The explanation below is only what the parser read — not a spend."
          ),
          "v2DescExplainTeach"
        )) +
        '<label class="field" for="v2DescPaste">Public descriptor<textarea id="v2DescPaste" rows="3" autocomplete="off" spellcheck="false" placeholder="wpkh(zpub…/0/*)"></textarea></label>' +
        '<button type="button" class="btn" id="v2DescExplain">Explain this descriptor</button>' +
        '<pre class="out" id="v2DescExplainOut">' +
        (mem.descExplain || "Paste a public line, then explain.") +
        "</pre>" +
        pauseBtn("I explained a public line", !mem.descExplained)
      );
    }
    if (step === 3) return quizBank(jobQuizzes(34));
    return finishHtml(34);
  }

  function helperMem() {
    if (!mem.helperDrill) mem.helperDrill = { role: "", safe: "", never: "" };
    return mem.helperDrill;
  }

  function uc36(step) {
    if (step === 2) return quizBank(jobQuizzes(36));
    if (step >= 3) return finishHtml(36);
    var h = helperMem();
    if (step === 0) {
      return pad(
        "<h2>Who is the trusted helper?</h2>" +
        doDont(
          "Name a person you would practise recovery contact with. They help you find objects or call a tree — they do not become a second funded-seed holder by default.",
          "Do not paste live funded words to the helper. This tab does not run social recovery."
        ) +
        faceWrapHtml("assets/uc18-face-cannot-speak.svg", "Helper, not cosigner by default", teachBox(
          "Classroom — recovery contact",
          classLines(
            "A recovery contact is a human process drill (adjacent to UC18).",
            "They may know where a sealed packet lives, or who to call.",
            "They should not receive your funded BIP-39 words in chat or email.",
            "Practice only. No real social recovery product runs here."
          ),
          "v2Uc36Teach"
        )) +
        '<div class="v2-recv-wait">' +
        '<button type="button" class="btn" data-helper-role="ok">Helper holds process + map pointers</button>' +
        '<button type="button" class="btn secondary" data-helper-role="seed">Helper holds my funded twelve words</button>' +
        '<button type="button" class="btn secondary" data-helper-role="login">Helper holds only my exchange login</button>' +
        "</div>" +
        '<p id="v2HelperRoleOut" class="control-help">' +
        (h.role === "ok" ? "Good. Process and map pointers — not the live seed." : "Pick the classroom role.") +
        "</p>" +
        pauseBtn("Next: safe objects vs secrets", h.role !== "ok")
      );
    }
    var sorted = h.safe === "yes" && h.never === "yes";
    return pad(
      "<h2>Safe objects vs secrets</h2>" +
      doDont(
        "Safe: vault map / BSMS pointer, sealed packet instructions, call tree. Never: live funded words, hot wallet seed paste, “just the login” as if it were custody.",
        "Do not run a real social-recovery ceremony in this tab."
      ) +
      faceWrapHtml("assets/uc18-face-packet.svg", "Map not seed", teachBox(
        "Classroom — what the helper may touch",
        classLines(
          "Tick what a helper may hold in practice.",
          "Refuse the funded phrase and refuse “login equals custody.”",
          "If the company offers a recovery contact UX, still drill objects offline first."
        ),
        "v2Uc36SafeTeach"
      )) +
      '<p class="control-help">1. May the helper hold a vault map / packet instructions?</p>' +
      '<div class="v2-recv-wait">' +
      '<button type="button" class="btn" data-helper-q="safe" data-helper-a="yes">Yes — map / instructions</button>' +
      '<button type="button" class="btn secondary" data-helper-q="safe" data-helper-a="no">No — helpers never hold anything</button>' +
      "</div>" +
      '<p class="control-help">2. May the helper hold your funded recovery words?</p>' +
      '<div class="v2-recv-wait">' +
      '<button type="button" class="btn secondary" data-helper-q="never" data-helper-a="no">Yes — email them the words</button>' +
      '<button type="button" class="btn" data-helper-q="never" data-helper-a="yes">Never — funded words stay offline</button>' +
      "</div>" +
      '<p id="v2HelperSafeOut" class="control-help">' +
      (sorted ? "Safe objects yes. Funded words never. Practice only." : "Answer both. Wrong answers stay red.") +
      "</p>" +
      pauseBtn("Next: quiz", !sorted)
    );
  }

  async function uc35(step) {
    if (step === 0) {
      if (window.BIP39Lab && (!mem.elPhrase || !mem.elPhraseOk)) {
        mem.elPhrase = await BIP39Lab.generateMnemonic(12);
        mem.elPhraseOk = true;
      }
      var card = mem.elPhrase || mem.mnemonic;
      return pad(
        "<h2>Same words, two wallets</h2>" +
        doDont(
          "Look at this numbered card. On this pad it is a BIP-39 practice list.",
          "Do not assume every app that accepts English words opens the same coins."
        ) +
        faceClusterHtml(
          "assets/uc35-face-two-apps.svg",
          "Same words, two wallets",
          "Classroom — what this exercise is about",
          [
            "On this pad the numbered card is a BIP-39 list. " + iBip39(),
            "Electrum is another wallet. It can show the same kind of English words, but it cooks them with a different recipe. Same words, different coins.",
            "Next you open this list as BIP-39 and see a mailbox (tb1…). Then you treat that mailbox as the wrong vault if the words had come from Electrum."
          ],
          "v2ElStory",
          "v2ElTeach0"
        ) +
        '<p class="control-help v2-uc1-chip">BIP-39 practice list · same English dictionary Electrum can use</p>' +
        '<div id="v2Card">' +
        wordGridHtml(card) +
        "</div>" +
        pauseBtn("Next: try the wrong restore", !card)
      );
    }
    if (step === 1) {
      var bip = !!mem.elBip && !!mem.elAddr;
      var el = !!mem.elNote;
      return pad(
        "<h2>Two apps, two mailboxes</h2>" +
        doDont(
          "Restore as BIP-39 first. Read the tb1. Then say the words were from Electrum.",
          "Do not expect a second invented Electrum address. Unknown is not a fake mailbox."
        ) +
        faceClusterHtml(
          "assets/uc35-face-two-apps.svg",
          "Same words, two wallets",
          "Classroom — what you are doing",
          [
            "Left: this pad can make a BIP-39 receive string — a public mailbox starting with tb1…. " + iBip39(),
            "Right: if those words had been Electrum’s backup, that same tb1 is the wrong vault. Electrum’s mailbox is a different string. The coins would not sit at the tb1 on the left.",
            "This tab does not run Electrum, so it will not invent a second address. The right column copies the BIP-39 mailbox and strikes it through. Unknown is not a fake mailbox."
          ],
          "v2ElStory2",
          "v2ElTeach"
        ) +
        '<div class="v2-vault-pair" id="v2ElPair">' +
        '<div class="v2-vault-col" id="v2ElColBip">' +
        "<h3>BIP-39 app</h3>" +
        '<button type="button" class="btn' +
        (bip ? " secondary" : "") +
        '" id="v2ElBip39">Restore as BIP-39</button>' +
        '<code class="v2-preview-big" id="v2ElAddr">' +
        escapeHtml(mem.elAddr || "Click Restore. A practice tb1 appears here.") +
        "</code>" +
        '<p class="control-help">Wallet A · this pad computes it.</p>' +
        "</div>" +
        '<div class="v2-vault-col" id="v2ElColEl">' +
        "<h3>Electrum app</h3>" +
        '<button type="button" class="btn secondary" id="v2ElElectrum"' +
        (bip ? "" : " disabled") +
        ">These words were from Electrum</button>" +
        '<code class="v2-preview-big' +
        (el ? " is-wrong" : "") +
        '" id="v2ElElAddr">' +
        (el && mem.elAddr
          ? escapeHtml(mem.elAddr)
          : "Restore BIP-39 first. Then stamp that mailbox as wrong.") +
        "</code>" +
        '<p class="control-help' +
        (el ? " msg-warn" : "") +
        '" id="v2ElOut">' +
        (el
          ? escapeHtml(mem.elNote)
          : "Electrum mailbox: unknown. Not a second tb1 invented here.") +
        "</p>" +
        "</div></div>" +
        pauseBtn("That BIP-39 restore is the wrong vault", !(bip && el))
      );
    }
    if (step === 2) return quizBank(jobQuizzes(35));
    return finishHtml(35);
  }

  async function uc1(step) {
    if (step === 0) {
      return pad(
        "<h2>Make practice words</h2>" +
        doDont(
          "Make practice words here. Look at the numbered card first.",
          "Do not import these words into a real money wallet. Do not send coins here."
        ) +
        generateExplainerHtml() +
        faceWrapHtml("assets/uc1-face-card-mailbox.svg", "Card vs mailbox", teachBox(
          "Classroom — the word card vs the mailbox",
          "You will get a numbered list of English words to write on paper. That list is BIP-39. " +
            inlineI(
              "BIP-39",
              "A Bitcoin standard: secret random bits become 12 to 24 dictionary words. A checksum (a small extra check) helps catch a typo. Words are easier to copy than a giant number."
            ) +
            "<br>That card is the secret backup — like a locker combo. Later we show a receive address. " +
            inlineI(
              "address",
              "A public mailbox string (tb1… on test, bc1… on real bitcoin). You may show a mailbox. Never show the locker combo (the words). If you lose the card, the mailbox cannot bring the words back."
            ) +
            "<br>The mailbox is not the backup. The card is. Practice only. " +
            '<a href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki" target="_blank" rel="noopener noreferrer" id="v2Bip39Spec">BIP-39 spec</a>.',
          "v2Bip39What"
        )) +
        mnemonicHelpHtml(true) +
        '<div class="v2-uc1-mint-left" id="v2GenRow">' +
        wordCountSelectHtml() +
        '<button type="button" class="btn" id="v2Generate">Make practice words</button>' +
        "</div>" +
        '<div id="v2Card">' + wordGridHtml(mem.mnemonic) + "</div>" +
        uc1EntropyAfterHtml() +
        '<label class="field mnemonic-raw" for="v2PasteMn"><span class="label-row">Paste practice words</span>' +
        '<textarea id="v2PasteMn" class="v2-share-line" rows="1" spellcheck="false" autocomplete="off"></textarea></label>' +
        '<div class="row">' +
        '<button type="button" class="btn secondary" id="v2PasteApply">Use pasted practice words</button>' +
        "</div>" +
        '<p id="v2PasteMsg" class="control-help">Paste 12–24 words to practice. The button will say: not at all, words OK but checksum/entropy not, or all fine. Do not paste a funded backup.</p>' +
        '<div id="v2AddrWrap" class="v2-hidden"></div>' +
        pauseBtn("I have the numbered card", !mem.mnemonic)
      );
    }
    if (step === 1) {
      await ensurePhrase();
      return pad(
        "<h2>Look at the numbered backup card</h2>" +
        doDont(
          "Read the numbered cells. The card is the backup object.",
          "Do not photograph or screenshot this card. A mailbox is not the backup — that comes next."
        ) +
        faceWrapHtml("assets/uc1-face-numbered.svg", "Numbered cells", teachBox(
          "Classroom — the numbered card",
          classLines(
            "Each cell is a number and a word. That grid is the backup object.",
            "You would copy it onto paper in that order. Practice only. Not a funded wallet.",
            "The last word carries the checksum. " +
              inlineI(
                "checksum",
                "A small extra check packed into the last word so a typo usually fails. It is not a second password."
              )
          ),
          "v2CardWhat"
        )) +
        entropyChipHtml() +
        '<div id="v2Card">' +
        wordGridHtml(mem.mnemonic) +
        "</div>" +
        '<label class="check"><input type="checkbox" id="v2CardAck" ' + (mem.cardAck ? "checked" : "") + "/> I have looked at the numbered cells</label>" +
        pauseBtn("Next: show receive addresses", !mem.cardAck)
      );
    }
    if (step === 2) {
      await ensurePhrase();
      var gated = !mem.cardAck;
      var derived = !!(mem.lastRows && mem.lastRows.length);
      return pad(
        "<h2>Show receive addresses</h2>" +
        doDont(
          "Keep the numbered card in view. Same words; different numbers make different addresses.",
          "Do not send coins to these practice addresses."
        ) +
        desc(
          "The numbered card is the secret locker combo. The receive string (tb1… on test, bc1… on real bitcoin) is only a mailbox. Click Show receive addresses to see mailboxes. Do not send real money to them.",
          "v2DeriveHelp"
        ) +
        pipeHtml(true, derived, derived) +
        '<div id="v2Card">' +
        wordGridHtml(mem.mnemonic) +
        "</div>" +
        (gated
          ? '<p class="msg-bad">Look at the card first (previous step).</p>'
          : "") +
        '<div class="row v2-gen-bar" id="v2DeriveRow">' +
        '<div class="v2-gen-left">' +
        '<button type="button" class="btn" id="v2Derive" ' +
        (gated ? "disabled" : "") +
        ">Show receive addresses</button>" +
        netSelectHtml() +
        "</div>" +
        "</div>" +
        addrTypeTabsHtml() +
        '<div id="v2AddrWrap">' +
        (derived ? addrHtml() : '<p class="control-help">Addresses stay hidden until you click Show receive addresses.</p>') +
        "</div>" +
        pauseBtn("I see an address that is not the secret", !derived)
      );
    }
    if (step === 3) {
      var n = mem.wordCount || 12;
      return pad(
        "<h2>Try another length</h2>" +
        doDont(
          "Try another word count. More words means more random bits.",
          "Do not fund any of these practice phrases or their addresses."
        ) +
        desc(
          "Try 12, 15, 18, 21, or 24 words. A longer list is like more secret coin-flips — harder to guess. Still practice. Do not send money to it."
        ) +
        mnemonicHelpHtml(true) +
        '<div class="v2-uc1-mint-left" id="v2GenRow">' +
        wordCountSelectHtml() +
        '<button type="button" class="btn secondary" id="v2Regen">Generate ' +
        n +
        "-word phrase</button>" +
        "</div>" +
        '<div id="v2Card">' + wordGridHtml(mem.mnemonic) + "</div>" +
        uc1EntropyAfterHtml() +
        pauseBtn("I tried another length", false)
      );
    }
    if (step === 4) {
      return quizBank([
        {
          q: "If you send coins to an address from this Lab phrase, what is true?",
          opts: [
            qBad("The lab will refund me.", "Wrong. This tab never holds your coins and has no refund desk. A practice address that receives real bitcoin is at risk."),
            qOk("Those coins are at risk. This is not a wallet you should fund.", "Correct. Practice phrases and addresses are not a funded wallet."),
            qBad("The address is the same as the recovery words.", "Wrong. The receive string (tb1q / bc1q) is not the numbered word list. Same seed, different objects.")
          ]
        },
        {
          q: "What is the secret backup on this track?",
          opts: [
            qOk("The numbered word card.", "Correct. The card is the locker combo. The mailbox is not."),
            qBad("The receive address (tb1… / bc1…).", "Wrong. You may show a mailbox. Never treat it as the backup."),
            qBad("The entropy lock picture.", "Wrong. The picture is a meter, not the secret.")
          ]
        },
        {
          q: "Twelve dictionary words whose checksum does not match — what is true?",
          opts: [
            qOk("They can sit on the practice card, but they are not valid BIP-39 entropy.", "Correct. Words in the list are not enough. The last-word check must match."),
            qBad("Any 12 English words are a wallet.", "Wrong. BIP-39 needs the checksum packed into the last word."),
            qBad("This tab will rewrite the last word so the list becomes funded-safe.", "Wrong. There is no fix desk. Generate a real practice list if you need a valid check.")
          ]
        }
      ]);
    }
    return finishHtml(1);
  }

  async function uc2(step) {
    if (step === 0) {
      return pad(
        "<h2>The numbered card is the backup</h2>" +
        doDont(
          "Treat the numbered cells as the backup object.",
          "Do not treat a textarea on a screen as the backup."
        ) +
        desc(
          "A backup is the numbered cells: each number next to a word. That is what you would write by hand. A box of text on a computer is not the backup. This card is practice only."
        ) +
        wordCountSelectHtml() +
        '<div class="row v2-gen-bar" id="v2GenRow">' +
        '<div class="v2-gen-left">' +
        '<button type="button" class="btn" id="v2Generate">Make practice card</button>' +
        mnemonicHelpHtml(true) +
        "</div>" +
        "</div>" +
        '<div id="v2Card">' +
        wordGridHtml(mem.mnemonic) +
        "</div>" +
        '<label class="check"><input type="checkbox" id="v2CardAck" ' +
        (mem.cardAck ? "checked" : "") +
        "/> I looked at the backup card (indexes and words). The card is the backup.</label>" +
        pauseBtn("Next: hand-copy the card", !mem.mnemonic || !mem.cardAck)
      );
    }
    if (step === 1) {
      await ensurePhrase();
      await ensurePpExample();
      return pad(
        "<h2>Hand copy. Keep a passphrase apart.</h2>" +
        doDont(
          "Copy the numbered cells by hand onto paper you control. Keep any passphrase in a different place from this sheet.",
          "Do not photograph the sheet. Do not store it in a cloud drive, chat, or email. Do not keep it on a networked phone if the phrase is funded.",
          "v2DoNotList"
        ) +
        ppKeyHeroHtml(ppExampleHtml(), "v2PpKeyUc2") +
        pauseBtn("Next: print is optional", false)
      );
    }
    if (step === 2) {
      await ensurePhrase();
      return pad(
        "<h2>Print is optional, after you confirm</h2>" +
        doDont(
          "If you print, treat it as classroom layout only.",
          "Do not use a printed practice sheet for real funds. Print is not an air-gap."
        ) +
        '<p class="control-help" id="v2PrintHelp">Print from this lab is not an air-gap. Prefer a hand copy offline, and not to print, if the phrase is funded.</p>' +
        '<label class="check"><input type="checkbox" id="v2PrintAck"/> I am printing a practice sheet only. I will not photograph a funded phrase on a networked phone.</label>' +
        '<div class="row">' +
        '<button type="button" class="btn secondary" id="v2Print" disabled>Print practice sheet</button>' +
        "</div>" +
        pauseBtn("I treated print as optional", false)
      );
    }
    if (step === 3) {
      return pad(
        "<h2>Quiz</h2>" +
        "<p>Four sentences. Choose the two that are right. Both right sentences must be selected to continue.</p>" +
        '<div class="quiz-opts" id="v2Uc2Quiz">' +
        shuffleQuizOpts([
          {
            k: "bad",
            t: "Photograph the sheet, or print it from this computer.",
            why: "Wrong. A camera or a printer path is not a handwritten backup."
          },
          {
            k: "ok",
            id: "v2Qhand",
            t: "Write the numbered cells by hand while the computer is offline.",
            okwhy: "Correct. Hand copy offline is the backup you want."
          },
          {
            k: "ok",
            id: "v2Qprint",
            t: "A photo or a print from this lab is weaker, because the words were already on this computer.",
            okwhy: "Correct. Print and photos are not an offline handwritten copy."
          },
          {
            k: "bad",
            t: "Print from this lab is as safe as writing the words by hand on a machine that never went online.",
            why: "Wrong. The words were already on this computer, so print is not that safe."
          }
        ])
          .map(function (o, i) {
            return quizOptBtn(o, i);
          })
          .join("") +
        "</div>" +
        '<div id="v2QuizMsg"></div>' +
        pauseBtn("Continue", true)
      );
    }
    return finishHtml(2);
  }

  async function uc3(step) {
    if (step === 0) {
      return pad(
        "<h2>Same words</h2>" +
        doDont(
          "Make one numbered card. Next you will keep these words and add an extra secret on one side only.",
          "Do not treat the extra secret as a PIN on the same wallet."
        ) +
        desc(
          "Both vaults start from this same numbered card. The extra secret comes on the next step."
        ) +
        mnemonicHelpHtml(true) +
        '<div class="v2-uc1-mint-left" id="v2GenRow">' +
        wordCountSelectHtml() +
        '<button type="button" class="btn" id="v2Generate">Make practice words</button>' +
        "</div>" +
        '<div id="v2Card">' + wordGridHtml(mem.mnemonic) + "</div>" +
        uc1EntropyAfterHtml() +
        pauseBtn("Next: compare empty vs a test secret", !mem.mnemonic)
      );
    }
    if (step === 1) {
      await ensurePhrase();
      return pad(
        "<h2>Compare empty vs a test secret</h2>" +
        doDont(
          "Leave A empty. Keep B as a practice secret (test). Show both receive addresses.",
          "Do not fund either practice address."
        ) +
        desc(
          "Same words. A empty vs B with a test secret. Different receive addresses are two wallets."
        ) +
        faceWrapHtml("assets/uc3-face-extra.svg", "Extra secret", teachBox(
          "Classroom — what the extra secret is",
          classLines(
            "An optional 25th word. Same twelve words + a different extra = a different vault.",
            "Empty A vs test B must show two receive addresses. Store the extra apart from the paper card.",
            "Forget B and that vault is gone. There is no reset desk. The table below is two addresses, not a PIN."
          ),
          "v2CmpTeach"
        )) +
        '<div class="v2-cmp-split">' +
        '<div class="v2-cmp-face">' +
        ppKeyHtml("v2PpKeyUc3b") +
        "</div>" +
        '<div class="v2-cmp-fields">' +
        '<label class="field">A · empty extra secret <input id="ppA" type="password" value="" placeholder="leave empty" autocomplete="off" spellcheck="false" name="v2PpEmpty"/><span class="v2-pp-meta"><span id="v2PpCharsA" class="v2-pp-chars">0 chars</span><span id="v2PpEstA" class="v2-pp-est v2-pp-est-empty">(empty)</span></span>' +
        '<div class="pp-strength-bar v2-pp-bar"><div id="v2PpBarA" role="progressbar" aria-valuemin="0" aria-valuemax="128" aria-valuenow="0" class="pp-strength-bar-fill pp-tier-empty w-0"></div></div></label>' +
        '<label class="field">B · test secret <input id="ppB" type="password" value="test" placeholder="test" autocomplete="off" spellcheck="false" name="v2PpTest"/><span class="v2-pp-meta"><span id="v2PpCharsB" class="v2-pp-chars">4 chars</span><span id="v2PpEstB" class="v2-pp-est v2-pp-est-weak">~6 bits · weak (estimate only)</span></span>' +
        '<div class="pp-strength-bar v2-pp-bar"><div id="v2PpBarB" role="progressbar" aria-valuemin="0" aria-valuemax="128" aria-valuenow="6" class="pp-strength-bar-fill pp-tier-weak w-5"></div></div></label>' +
        "</div>" +
        '<div id="v2CmpOut" class="v2-cmp-out">' +
        '<div id="v2CmpVerdict" class="v2-verdict split">Type in A or B. Addresses follow a moment later.</div>' +
        '<table class="v2-ent-stack" id="v2CmpTable"><tr><th></th><th>A</th><th>B</th></tr><tr><td>Receive #0</td><td><code id="v2CmpAddrA">…</code></td><td><code id="v2CmpAddrB">…</code></td></tr></table>' +
        "</div>" +
        "</div>" +
        pauseBtn("Forget B and that vault is gone", true)
      );
    }
    if (step === 2) {
      return quizBank([
        {
          q: "If you forget the extra secret (passphrase) for a vault, what is true?",
          opts: [
            qOk("The twelve words alone will not open that vault. Those coins are gone.", "Correct. Same words without that extra secret open a different vault."),
            qBad("This website can reset the extra secret for you.", "Wrong. There is no reset desk. Forgotten extra secret means that vault is gone."),
            qBad("The receive addresses stay the same even if the extra secret is wrong.", "Wrong. A different extra secret makes different addresses.")
          ]
        },
        {
          q: "Same numbered card, empty extra vs a test extra — what did you see?",
          opts: [
            qOk("Two different receive addresses. That is two vaults, not a PIN on one wallet.", "Correct. The extra secret is not a PIN. It opens a different locker."),
            qBad("The same address, because the twelve words did not change.", "Wrong. Same words + a different extra make a different address."),
            qBad("A PIN that unlocks the same vault after three tries.", "Wrong. There is no retry desk. Forget the extra and that vault is gone.")
          ]
        },
        {
          q: "Where should you store the extra secret?",
          opts: [
            qOk("Apart from the paper card. Anyone with both has the vault.", "Correct. One envelope with words plus extra is the whole wallet in one leak."),
            qBad("Written on the same paper as the twelve words.", "Wrong. Then one find is the whole vault."),
            qBad("Only in this website, so you can reset it later.", "Wrong. This tab does not store your extra secret.")
          ]
        }
      ]);
    }
    return finishHtml(3);
  }

  async function uc4(step) {
    await ensurePhrase();
    if (step === 0) {
      return pad(
        "<h2>Path is a folder</h2>" +
        doDont(
          "Change the folder number. The receive address should change. The words stay put.",
          "Do not think a new folder makes a new backup."
        ) +
        desc(
          "Think of a path as a folder inside the backup. Click Change folder to see the next receive address. The numbered card does not change."
        ) +
        faceWrapHtml("assets/uc4-face-folder.svg", "A path is a folder", teachBox(
          "Classroom — what a path is",
          classLines(
            "A path is a folder inside the same backup.",
            "A new folder is a new address, not a new recovery phrase. The numbered card stays put.",
            "The path line and table below are this folder. This is not a live chain lookup."
          ),
          "v2PathTeach"
        )) +
        "<h3>This folder (lab result)</h3>" +
        '<p class="v2-path-big" id="v2PathLine">m/84\'/1\'/0\'/0/0</p>' +
        pathPurposeTabsHtml() +
        pathPlayTableHtml() +
        '<div class="row row-wrap">' +
        '<button type="button" class="btn" id="v2Idx">Change folder</button>' +
        '<button type="button" class="btn secondary" id="v2IdxZero">Back to first folder</button>' +
        "</div>" +
        '<p class="control-help">Words stay on the card below. The address and the green amount belong to this folder only.</p>' +
        '<div class="v2-addr-amt">' +
        '<code class="v2-preview-big" id="v2Tail">Click Change folder. Watch the address, not the words.</code>' +
        '<span class="v2-amt-chip" id="v2FolderAmt" title="Teaching amount — not a chain lookup">…</span>' +
        "</div>" +
        '<p class="control-help">Green chip = teaching amount for this folder (not a chain lookup).</p>' +
        '<div id="v2Card">' + wordGridHtml(mem.mnemonic) + "</div>" +
        pauseBtn("Next: receive vs change folder", !mem.pathTouched)
      );
    }
    if (step === 1) {
      var p0 = window.BIP39Lab ? BIP39Lab.formatPath(84, "test", 0, 0, 0) : "m/84'/1'/0'/0/0";
      return pad(
        "<h2>Receive vs change</h2>" +
        doDont(
          "Toggle receive vs change. The address changes. The words stay the same.",
          "Do not think a new folder is a new recovery phrase."
        ) +
        desc(
          "Receive is where new coins arrive. When you spend, the leftover does not stay on that same address — the wallet sends it to a change address in another folder. Same words. Different path. Different amount."
        ) +
        faceWrapHtml("assets/uc4-face-recv-change.svg", "Receive vs change", teachBox(
          "Classroom — receive vs change",
          classLines(
            "Two folders on the same words.",
            "Leftover from a spend goes to change, not back to the receive address.",
            "This screen only shows the two folders. Address and amount are examples, not a live chain lookup."
          ),
          "v2PathChTeach"
        )) +
        "<h3>This folder (lab result)</h3>" +
        '<p class="v2-scene">Example: 0.184 BTC arrives on receive #0. You spend 0.181. The leftover 0.003 goes to change #0 — not back to the receive address.</p>' +
        '<p class="v2-path-big" id="v2PathLine">' + p0 + "</p>" +
        pathPurposeTabsHtml() +
        pathPlayTableHtml() +
        '<div class="row row-wrap">' +
        '<button type="button" class="btn" id="v2Idx">Change folder</button>' +
        '<button type="button" class="btn secondary" id="v2IdxZero">Back to first folder</button>' +
        '<button type="button" class="btn secondary" id="v2Change" data-change="0">Show change folder</button>' +
        "</div>" +
        '<div class="v2-vault-pair v2-rc-pair" id="v2RcPair">' +
        '<div class="v2-vault-col is-on" id="v2RcRecv">' +
        "<h3>Receive · money in</h3>" +
        '<p class="v2-path-mini" id="v2RcPath0">m/84\'/1\'/0\'/0/0</p>' +
        '<div class="v2-addr-amt">' +
        '<code class="v2-preview-big" id="v2RcAddr0">…</code>' +
        '<span class="v2-amt-chip" id="v2RcAmt0">…</span>' +
        "</div>" +
        "<p>Incoming payments. Path ends in <code>/0/n</code>.</p></div>" +
        '<div class="v2-vault-col" id="v2RcChg">' +
        "<h3>Change · leftover after a spend</h3>" +
        '<p class="v2-path-mini" id="v2RcPath1">m/84\'/1\'/0\'/1/0</p>' +
        '<div class="v2-addr-amt">' +
        '<code class="v2-preview-big" id="v2RcAddr1">…</code>' +
        '<span class="v2-amt-chip" id="v2RcAmt1">…</span>' +
        "</div>" +
        "<p>Change folder. Path ends in <code>/1/n</code>. Not a new backup.</p></div>" +
        "</div>" +
        '<p class="v2-rc-total" id="v2RcTotalLine">Wallet total at this index <span class="v2-amt-chip v2-amt-chip-total" id="v2RcSum">…</span> <span class="control-help d-inline">= receive chip + change chip (teaching only — both folders, same words)</span></p>' +
        '<div class="v2-addr-amt">' +
        '<code class="v2-preview-big" id="v2Tail">Click Show change folder. Words stay. Address and amount switch folders.</code>' +
        '<span class="v2-amt-chip" id="v2FolderAmt" title="Teaching amount — not a chain lookup">…</span>' +
        "</div>" +
        '<p class="control-help">Green chip = teaching amount for the highlighted folder (not a chain lookup).</p>' +
        '<div id="v2Card">' + wordGridHtml(mem.mnemonic) + "</div>" +
        pauseBtn("The words stayed the same", true)
      );
    }
    if (step === 2) {
      return quizBank([
        {
          q: "What does the ' after purpose', coin_type', and account' mean?",
          opts: [
            qBad("A typing mark you can ignore. The numbers work the same without it.", "Wrong. The ' is BIP-32 hardened: that folder is locked."),
            qOk("Those folders are hardened (locked). A child key cannot walk back to the parent.", "Correct. change and index have no ' because they are not hardened."),
            qBad("It means that folder is optional and can be skipped.", "Wrong. Purpose, coin, and account are required path levels.")
          ]
        },
        {
          q: "You switch BIP84 to BIP86. The receive address changes. What about the coins?",
          opts: [
            qBad("Same coins. Only the address spelling changed.", "Wrong. 84 and 86 are different folders and different piles."),
            qBad("The green chip must stay the same because the words did not change.", "Wrong. Same words, different purpose — different teaching amount too."),
            qOk("They are a different pile. Coins sent to the 84 address do not appear on the 86 address.", "Correct. Purpose is a folder, not a font for the same address.")
          ]
        },
        {
          q: "Receive shows 0.184 BTC and change shows 0.003 BTC at this index. What is the wallet total here?",
          opts: [
            qOk("0.187 BTC — the sum of coins on both folders (same words).", "Correct. A wallet spends receive plus change at this index."),
            qBad("Only 0.184. Change is leftover and cannot be spent.", "Wrong. Change UTXOs are spendable. The total is the sum."),
            qBad("Only the larger chip. Wallets keep one balance field.", "Wrong. The wallet adds every coin it controls on both folders.")
          ]
        },
        {
          q: "You click Change folder so the path ends in /0/1 instead of /0/0. What is true?",
          opts: [
            qBad("The twelve words on the card are rewritten.", "Wrong. The recovery words stay put."),
            qBad("A payment is sent on the bitcoin network.", "Wrong. Changing a folder is local math. Nothing is sent."),
            qOk("The receive address changes. The recovery words stay the same.", "Correct. Only the folder index changed.")
          ]
        },
        {
          q: "After a spend, leftover coins usually go to:",
          opts: [
            qBad("The same receive address you published, so that chip always grows.", "Wrong. The receive UTXO is spent. Leftover goes to a change address."),
            qOk("A change address in the change folder (path …/1/n), not back to the same receive address.", "Correct. Receive is money in. Change is leftover after a spend."),
            qBad("A new recovery phrase generated just for the leftover.", "Wrong. Same words. Different folder. Not a new backup.")
          ]
        }
      ]);
    }
    return finishHtml(4);
  }

  async function uc5(step) {
    if (step === 0) {
      return pad(
        "<h2>Watch-only is public material. " + termI("WATCHONLY") + "</h2>" +
        doDont(
          "Give a watch-only app an xpub, zpub, or descriptor (click i on those words on the next pad).",
          "Do not paste the recovery phrase or seed into a watch-only app."
        ) +
        desc(
          "A watch-only app can list payment addresses and incoming payments. It should receive a public viewing key, not the recovery words. If you type the words into that app, it becomes a full wallet that can spend."
        ) +
        pauseBtn("Next: show a public viewing key", false)
      );
    }
    if (step === 1) {
      await ensurePhrase();
      return pad(
        "<h2>Export. " + termI("WATCHONLY") + "</h2>" +
        doDont(
          "Export a public viewing key so a phone or desktop can list addresses and incoming payments while the twelve words stay on paper or a hardware signer.",
          "Do not export by typing the recovery phrase into the watch app. That is a full wallet, not watch-only."
        ) +
        desc(
          "One BIP tab at a time — same idea as Path folders. You get that purpose’s viewing key and its descriptor. Not the recovery words."
        ) +
        '<p class="control-help">Jargon: xpub ' + termI("XPUB") + " · zpub " + termI("ZPUB") + " · ypub " + termI("YPUB") + " · descriptor " + termI("DESCRIPTOR") + " · watch-only " + termI("WATCHONLY") + "</p>" +
        woTypeTabsHtml() +
        faceClusterHtml(
          "assets/uc5-face-binoculars.svg",
          "Look, cannot spend",
          "Classroom — what you export",
          [
            "You export a public viewing key (and its recipe) for one folder — not the twelve words.",
            "A watch-only app can list addresses and incoming payments. It cannot spend.",
            "Never type the recovery words into that app. Pick one folder tab. What you see below is that folder only."
          ],
          "v2Wo"
        ) +
        '<p class="control-help" id="v2WoHelp">BIP86 xpub — Taproot account public key (watch-only where supported).</p>' +
        "<h3>Viewing key and descriptor (lab result)</h3>" +
        '<div id="v2WoList" class="v2-copy-list"></div>' +
        '<pre class="out" id="v2WoOut" hidden></pre>' +
        '<pre class="out" id="v2DescOut">Pick a BIP tab. Only that folder’s viewing key and descriptor show.</pre>' +
        pauseBtn("I saw a viewing key, not the words", false)
      );
    }
    if (step === 2) {
      return quizBank([
        {
          q: "What should a watch-only wallet receive?",
          opts: [
            qOk("A public viewing key (the long xpub or zpub string) — never the twelve recovery words.", "Correct. That key can list addresses. It cannot spend."),
            qBad("The recovery words, so the watch app can “just work”.", "Wrong. Pasting the words makes a hot wallet that can spend, not watch-only."),
            qBad("Your extra secret in the same photo as the words.", "Wrong. The extra secret spends. Watch-only only gets a public key.")
          ]
        },
        {
          q: "What can a viewing key do?",
          opts: [
            qOk("List receive addresses and incoming payments. It cannot move coins.", "Correct. Watch-only is a camera, not a spender."),
            qBad("Sign payments, because it came from the same words.", "Wrong. Signing needs the secret. The viewing key is public."),
            qBad("Reset a forgotten extra secret.", "Wrong. There is no reset desk.")
          ]
        },
        {
          q: "You need another folder (legacy vs native vs taproot). What do you export?",
          opts: [
            qOk("The viewing key (and recipe) for that folder only.", "Correct. One tab, one folder."),
            qBad("The twelve words again, into the same app.", "Wrong. Words in a watch app make a hot wallet."),
            qBad("Every folder’s private key.", "Wrong. Watch-only is public only.")
          ]
        }
      ]);
    }
    return finishHtml(5);
  }

  function cosignerCardHtml(i) {
    if (!mem.cosigners) mem.cosigners = emptyCosigners();
    var c = mem.cosigners[i];
    var letter = ["A", "B", "C"][i];
    return (
      '<div class="v2-cosigner" data-cs="' +
      i +
      '">' +
      "<h3>Cosigner " +
      letter +
      " — own phrase</h3>" +
      wordCountSelectHtml("v2CsWc" + i, c.wordCount || 12) +
      '<div class="row row-wrap">' +
      '<button type="button" class="btn" data-cs-gen="' +
      i +
      '">Make practice words</button>' +
      '<button type="button" class="btn secondary" data-cs-zpub="' +
      i +
      '"' +
      (c.mnemonic ? "" : " disabled") +
      ">Show viewing key</button>" +
      '<button type="button" class="btn danger" data-cs-clear="' +
      i +
      '">Clear this</button>' +
      "</div>" +
      '<div class="v2-cs-card">' +
      wordGridHtml(c.mnemonic, "v2CsGrid" + i) +
      "</div>" +
      '<pre class="out" id="v2CsZpub' +
      i +
      '">' +
      (c.zpub || "Generate first. The shared string is a zpub (BIP-84 native segwit), not xpub and not the words.") +
      "</pre>" +
      "</div>"
    );
  }

  function paintMsPolicy() {
    var pol = $("v2MsPolicy");
    var box = $("v2MsDesc");
    if (!pol || !box) return;
    var cs = mem.cosigners || [];
    var zs = [];
    var i;
    for (i = 0; i < 3; i++) {
      if (cs[i] && cs[i].zpub) zs.push(cs[i].zpub);
    }
    if (zs.length !== 3) {
      pol.innerHTML =
        "<strong>Classroom — what 2-of-3 is</strong>Show all three viewing keys first. Then this box explains the spend rule. The line below is the recipe.";
      box.textContent = "The recipe line appears when all three viewing keys exist. This pad does not sign.";
      return;
    }
    var sorted = zs.slice().sort();
    pol.innerHTML =
      "<strong>Classroom — what 2-of-3 is</strong>" +
      classLines(
        "A 2-of-3 spend rule: any two of these three people can move the coins. One person alone cannot.",
        "Each still keeps a full backup — not scraps of one phrase. The wallet also needs this recipe. Lose the recipe and you can be locked out even if the words survive.",
        "Save it with the three viewing keys in the same A–Z order. This pad does not sign."
      );
    box.textContent = "wsh(sortedmulti(2," + sorted.join(",") + "))";
  }

  async function uc6(step) {
    if (step === 0) {
      return pad(
        "<h2>M-of-N is a spend rule</h2>" +
        doDont(
          "2-of-3 means any two of three people can spend. Each person keeps a full recovery phrase.",
          "This is not Shamir. Do not cut one phrase into pieces. That is the next track (UC7)."
        ) +
        desc(
          "Here N is how many people have a key (three). M is how many of them must sign to move coins (two). Each person keeps a full recovery phrase. You share public keys, not the words."
        ) +
        callout(
          "done",
          "M and N in one sentence",
          "N = number of cosigners, here 3. " +
            termI("COSIGNER") +
            "<br />M = signatures needed to move coins, here 2." +
            "<br />Multisig " +
            termI("MULTISIG") +
            " " +
            termI("MOFN") +
            " builds one vault address from N public keys. Two signatures required. One lost seed is painful, not always fatal."
        ) +
        '<div class="v2-mofn" id="v2MofnPic" aria-label="2 of 3">' +
        "<span><strong>N = 3</strong> keys (A, B, C)</span>" +
        "<span><strong>M = 2</strong> signatures to spend</span>" +
        "<span>A+B · A+C · B+C all work. A alone does not.</span>" +
        "</div>" +
        callout(
          "isnt",
          "Not BIP-39 shares",
          "A share " +
            termI("SHARE") +
            " cannot sign. Combining Shamir " +
            termI("SHAMIR") +
            " pieces rebuilds one secret. This pad is many keys, not pieces of one mnemonic " +
            termI("BIP39") +
            "."
        ) +
        '<p class="control-help">Next pad: three practice phrases so you see where the three public keys come from.</p>' +
        pauseBtn("Show 2-of-3", false)
      );
    }
    if (step === 1) {
      if (!mem.cosigners) mem.cosigners = emptyCosigners();
      var ready = mem.cosigners.every(function (c) {
        return c && c.zpub;
      });
      return pad(
        "<h2>Three cosigners, three phrases</h2>" +
        doDont(
          "Generate three different practice phrases. Keep the words. Share only the zpub from each phrase.",
          "Do not paste any of the three seeds into chat, Discord, or a coordinator. Do not treat the three zpubs as slices of one mnemonic."
        ) +
        desc(
          "Make three different practice phrases, one per cosigner. Keep the words. Show the zpub for each phrase. That zpub is what a coordinator would see. It is not a slice of one mnemonic."
        ) +
        callout(
          "done",
          "Where the public key comes from",
          "Each cosigner is a whole BIP-39 phrase. Show BIP84 zpub " +
            termI("ZPUB") +
            " derives the account public key at m/84'/0'/0'." +
            "<br />The string starts with zpub, not xpub " +
            termI("XPUB") +
            ". xpub is a different prefix (often legacy). You would hand the zpub to a coordinator. You keep the words."
        ) +
        callout(
          "warn",
          "Practice only",
          "These three phrases are throwaway. This is not a funded 2-of-3 policy. 2-of-3 would use these three public keys — not three pieces of one mnemonic."
        ) +
        '<div class="v2-cosigners">' +
        cosignerCardHtml(0) +
        cosignerCardHtml(1) +
        cosignerCardHtml(2) +
        "</div>" +
        '<div class="row row-wrap">' +
        '<button type="button" class="btn danger" id="v2CsClearAll">Clear all three secrets</button>' +
        '<a class="btn secondary" href="../multisig.html" data-v2-dock="6">Open Multisig room (full M-of-N build)</a>' +
        "</div>" +
        (ready
          ? '<p class="msg-ok" id="v2CsReady">Three zpubs ready. Those are what a 2-of-3 coordinator would see — not the words.</p>'
          : '<p class="control-help">Pause stays locked until each cosigner shows a zpub.</p>') +
        "<h3>The spend rule</h3>" +
        faceWrapHtml(
          "assets/uc6-face-2of3.svg",
          "Any two of three",
          '<div class="v2-callout done" id="v2MsPolicy"><strong>Classroom — what 2-of-3 is</strong>' +
            (ready
              ? classLines(
                "A 2-of-3 spend rule: any two of these three people can move the coins. One person alone cannot.",
                "Each still keeps a full backup — not scraps of one phrase. The wallet also needs this recipe (how many must sign, and which three keys, in one agreed order).",
                "Save the recipe with the three viewing keys in A–Z order. You build and spend in a real wallet, not here. This pad does not sign."
              )
              : "Show all three viewing keys first. Then this box explains the spend rule. The line below is the recipe.") +
            "</div>"
        ) +
        "<h3>Recipe line (lab result)</h3>" +
        '<pre class="out" id="v2MsDesc">' +
        (ready
          ? "wsh(sortedmulti(2,…))"
          : "The recipe line appears when all three viewing keys exist. This pad does not sign.") +
        "</pre>" +
        pauseBtn("Each keeps a full seed", !ready)
      );
    }
    if (step === 2) {
      if (!mem.vaultDrill) mem.vaultDrill = { map: false, rebuild: false, nomap: false, vendor: false };
      var vd = mem.vaultDrill;
      var readyMap = !!(vd.map && vd.rebuild && vd.nomap && vd.vendor);
      return pad(
        "<h2>Vault map, recovery drill, vendors</h2>" +
        doDont(
          "Back up the public vault map (descriptor / BSMS-shaped object) with each key. Rebuild from the map. Prefer independent vendor / firmware classes.",
          "Do not treat keys alone as enough. Lose the map and one key together and you may not rebuild. Same-vendor boxes can share one bug."
        ) +
        desc(
          "Multisig wallets need a public policy string — often called a vault map or BSMS export — alongside the keys. The Multisig room already shows the live vault map after Build. This pad drills the classroom story."
        ) +
        faceWrapHtml(
          "assets/uc6-face-2of3.svg",
          "Map is an object",
          teachBox(
            "Classroom — vault map · recovery · vendors",
            classLines(
              "The map is public policy (M-of-N + key ids + wsh(sortedmulti…)). It is not a seed.",
              "Recovery drill: rebuild from the map should match the vault address. Trying without the map must error — not invent an address.",
              "Vendor diversity Extra help: independent entropy and independent vendor/firmware class.",
              "Open Multisig room for the live vault map / Rebuild / Try without map / vendor-diversity controls."
            ),
            "v2Uc6MapTeach"
          )
        ) +
        '<pre class="out" id="v2VaultMapDemo">wsh(sortedmulti(2,&lt;pubA&gt;,&lt;pubB&gt;,&lt;pubC&gt;)) · practice map only</pre>' +
        '<div class="v2-recv-wait">' +
        '<button type="button" class="btn" data-vd="map">I backed up the vault map with the keys</button>' +
        '<button type="button" class="btn secondary" data-vd="rebuild">Rebuild from map matches</button>' +
        '<button type="button" class="btn secondary" data-vd="nomap">Without map → explicit error</button>' +
        '<button type="button" class="btn secondary" data-vd="vendor">Independent vendor / firmware class</button>' +
        "</div>" +
        '<p id="v2VaultDrillOut" class="control-help">' +
        (readyMap
          ? "Map · rebuild · without-map error · vendor diversity — classroom complete."
          : "Tick all four classroom beats. Then open Multisig room if you want the live controls.") +
        "</p>" +
        '<a class="btn secondary" href="../multisig.html" data-v2-dock="6b">Open Multisig room (vault map live)</a>' +
        pauseBtn("Next: quiz", !readyMap)
      );
    }
    if (step === 3) {
      return quizBank([
        {
          q: "In a 2-of-3 setup, the three keys are:",
          opts: [
            qBad("Three scraps of one recovery phrase.", "Wrong. That would be one secret cut into pieces. Here each person has a full key."),
            qOk("Three separate wallets. Any two people can sign. They are not scraps of one phrase.", "Correct. Each person holds a whole seed. Two signatures spend."),
            qBad("A reason to paste the recovery words into chat.", "Wrong. You share public viewing keys to build the vault. The words never go in chat.")
          ]
        },
        {
          q: "What do you share to build this vault?",
          opts: [
            qOk("The public viewing key from each person (zpub). Never the twelve words.", "Correct. The coordinator sees zpubs. Each person keeps their seed."),
            qBad("All three recovery phrases, so the coordinator can “just work”.", "Wrong. Pasting the words makes hot seeds, not a 2-of-3 vault."),
            qBad("One phrase cut into three chat messages.", "Wrong. That is not multisig. Each person has a full backup.")
          ]
        },
        {
          q: "Who can move coins in this 2-of-3?",
          opts: [
            qBad("Any one of the three, because they each have a full seed.", "Wrong. One seed is one signature. You need two."),
            qBad("All three must always sign, or nothing moves.", "Wrong. That would be 3-of-3. Here any two of three is enough."),
            qOk("Any two of the three. One person alone cannot.", "Correct. That is the spend rule on the policy line.")
          ]
        },
        {
          q: "Why save the long wsh(sortedmulti…) line with the three viewing keys?",
          opts: [
            qBad("You do not. The three word lists are enough to rebuild the vault.", "Wrong. Wallets also need the recipe: how many must sign, and which keys, in one order."),
            qOk("A wallet needs that recipe to rebuild the same vault. Words alone are not enough.", "Correct. Lose the recipe and you can be locked out even if the words survive."),
            qBad("It is the password that signs spends on this page.", "Wrong. This pad does not sign. The line is a save-with-the-keys recipe.")
          ]
        },
        {
          q: "What does “sorted” mean on that recipe?",
          opts: [
            qOk("The three keys are always listed in the same order so every wallet builds the same vault.", "Correct. Different order can mean a different address."),
            qBad("The coins are mixed on the network.", "Wrong. Sorted is about key order in the recipe, not CoinJoin."),
            qBad("This page signed the spend for you.", "Wrong. This pad never signs.")
          ]
        },
        {
          q: "What is the vault map (BSMS-shaped object) for?",
          opts: [
            qOk("A public policy backup with the keys. Lose the map and one key and you may not rebuild.", "Correct. The map is not a seed."),
            qBad("A second copy of all three recovery phrases.", "Wrong. The map is public policy, not the words."),
            qBad("Something you can skip if you still have two seeds.", "Wrong. Without the recipe, wallets may not rebuild the same vault.")
          ]
        },
        {
          q: "Why prefer independent vendor / firmware classes?",
          opts: [
            qOk("Same-vendor boxes can share one bug. Spread risk across vendors.", "Correct. Entropy independence alone is not enough."),
            qBad("So you can paste seeds into three brand apps for a check.", "Wrong. Never paste seeds into chat or random apps."),
            qBad("Because one vendor always holds the coins for you.", "Wrong. That would be they-hold login, not multisig keys.")
          ]
        }
      ]);
    }
    return finishHtml(6);
  }

  function slip39CheckHtml() {
    function li(ok, text) {
      return (
        '<li class="' +
        (ok ? "is-on" : "is-off") +
        '">' +
        (ok ? "Done · " : "To do · ") +
        text +
        "</li>"
      );
    }
    return (
      li(!!(mem.slip39Shares && mem.slip39Shares.length >= 3), "3 SLIP-39 lists minted") +
      li(!!mem.slip39TriedOne, "Try 1 list — must fail") +
      li(!!mem.slip39TriedTwo, "Try 2 lists — must match")
    );
  }

  async function uc7(step) {
    var has = !!(mem.shamirMnemonic && String(mem.shamirMnemonic).trim());
    var mn = mem.shamirMN || { m: 2, n: 3 };
    var did = !!(mem.shamirDone);
    var split = !!(mem.shamirShares && mem.shamirShares.length);
    if (step === 0) {
      return pad(
        "<h2>One practice phrase</h2>" +
        doDont(
          "Generate the phrase on this pad. Look at the numbered card and the entropy cluster.",
          "Do not fund it. Do not split yet. This is not three cosigner keys (UC6)."
        ) +
        desc(
          "Shamir starts from one secret. These words are that secret. The next pad cuts them into classroom hex shares."
        ) +
        faceClusterHtml(
          "assets/uc7-face-one-secret.svg",
          "One secret",
          "Classroom — one secret",
          [
            "Make a practice BIP-39 list here. That list is the one secret. " + iBip39(),
            "The lock and the orange meter are this list — not a guess from the dropdown.",
            "Next pad: cut the same words into hex pieces. A piece cannot sign."
          ],
          "v2ShMintFace",
          "v2ShMintTeach"
        ) +
        wordCountSelectHtml("v2ShWc", mem.shamirWordCount || 12) +
        '<button type="button" class="btn" id="v2ShPhrase">Generate practice phrase</button>' +
        '<div id="v2ShCard">' +
        (has ? wordGridHtml(mem.shamirMnemonic, "v2ShWordGrid") : wordGridHtml("", "v2ShWordGrid")) +
        "</div>" +
        uc1EntropyAfterHtml(has ? mem.shamirMnemonic : "") +
        pauseBtn("Next: split these words", !has)
      );
    }
    if (step === 1) {
      return pad(
        "<h2>Split into hex shares</h2>" +
        doDont(
          "Pick a threshold. Split the same words that are still on this pad.",
          "Do not change the phrase on another screen. Do not fund it. This is not three cosigner keys."
        ) +
        (has
          ? '<div id="v2ShCard">' +
            wordGridHtml(mem.shamirMnemonic, "v2ShWordGrid") +
            "</div>" +
            uc1EntropyAfterHtml(mem.shamirMnemonic)
          : '<p class="msg-bad">Generate a practice phrase on the previous pad first.</p>') +
        faceClusterHtml(
          "assets/uc7-face-shards.svg",
          "One secret, pieces",
          "Classroom — what this split is",
          split
            ? [
                "Those shares were built from the words on this pad.",
                "Hex pieces are the result.",
                "Next pad: paste M lines and try, or combine any M."
              ]
            : [
                "The grid is still the secret.",
                "This blue box stays the teaching story.",
                "Share lines appear in the orange result box."
              ],
          "v2ShFace",
          "v2ShStory"
        ) +
        '<label class="field" for="v2ShMN">Threshold<select id="v2ShMN">' +
        '<option value="2/3"' +
        (mn.m === 2 && mn.n === 3 ? " selected" : "") +
        ">2-of-3 (any 2 rebuild)</option>" +
        '<option value="3/5"' +
        (mn.m === 3 && mn.n === 5 ? " selected" : "") +
        ">3-of-5 (any 3 rebuild)</option>" +
        "</select></label>" +
        '<button type="button" class="btn" id="v2Sh"' +
        (has ? "" : " disabled") +
        ">Split these words into shares</button>" +
        "<h3>Share lines (lab result)</h3>" +
        '<pre class="out" id="v2ShOut">' +
        (split
          ? (mem.shamirShares || []).map(function (s) {
              return window.ShamirLab ? ShamirLab.encodeShare(s) : "";
            }).join("\n")
          : has
            ? "The grid is the secret. Click Split these words into shares."
            : "Generate a practice phrase first.") +
        "</pre>" +
        pauseBtn("Next: try M shares", !split)
      );
    }
    if (step === 2) {
      return pad(
        "<h2>Try M shares</h2>" +
        doDont(
          "Paste any M of the printed shares. Try these M shares, or Combine any M.",
          "Do not treat one hex line as a wallet. Do not fund it."
        ) +
        faceClusterHtml(
          "assets/uc7-face-any-m.svg",
          "Any M good pieces",
          "Classroom — any M rebuild",
          [
            "N pieces exist. Any M of them rebuild the same words.",
            "A wrong extra line does not cancel two good ones.",
            "Combining is recovery. A share cannot sign a spend."
          ],
          "v2ShTryFace",
          "v2ShTryTeach"
        ) +
        "<h3>Share lines (lab result)</h3>" +
        '<pre class="out" id="v2ShOut">' +
        (did
          ? "Combine already matched. Share lines are in the paste box."
          : split
            ? (mem.shamirShares || []).map(function (s) {
                return window.ShamirLab ? ShamirLab.encodeShare(s) : "";
              }).join("\n")
            : "Split on the previous pad first.") +
        "</pre>" +
        '<label class="field" for="v2ShRecombineIn">Paste M share lines (share:index:hex)' +
        '<textarea id="v2ShRecombineIn" rows="4" spellcheck="false" autocomplete="off" placeholder="share:1:…\nshare:2:…">' +
        (split && window.ShamirLab
          ? (mem.shamirShares || []).map(function (s) {
              return ShamirLab.encodeShare(s);
            }).join("\n")
          : "") +
        "</textarea></label>" +
        '<div class="v2-try-row">' +
        '<button type="button" class="btn btn-try" id="v2ShTry"' +
        (split ? "" : " disabled") +
        ">Try these M shares</button>" +
        '<div class="v2-combine-right">' +
        '<button type="button" class="btn secondary" id="v2ShCombine"' +
        (split ? "" : " disabled") +
        ">Combine any M</button>" +
        "</div></div>" +
        '<p class="control-help" id="v2ShTryHelp">Paste any M of the printed shares here. Try these M shares checks whether some M of what you pasted rebuild the words on this pad — a wrong extra share does not cancel two good ones. Combine any M still does it for you.</p>' +
        '<pre class="out" id="v2ShTryOut">Result of Try these M shares appears here.</pre>' +
        '<p class="control-help">Optional longer hex lab: ' +
        '<a href="../shamir.html" data-v2-dock="7">Open Shamir room</a>' +
        " — still not Suite.</p>" +
        pauseBtn("I split and combined these words", !did)
      );
    }
    if (step === 3) {
      var ready = !!(mem.slip39TriedOne && mem.slip39TriedTwo);
      return pad(
        "<h2>Practice SLIP-39 (Trezor-shaped words)</h2>" +
        doDont(
          "Mint three people lists. Try one list (must fail). Try two (must match). Then we add an extra secret on the next pad.",
          "Do not fund this lab. Do not treat it as Trezor Suite. Do not type these into a funded device."
        ) +
        desc(
          "The last pad split BIP-39 words into classroom hex. This pad mints three SLIP-39 people-share lists (a different word list than BIP-39). Play the 2-of-3: three papers, one paper is not enough, any two rebuild."
        ) +
        callout(
          "warn",
          "Lab practice",
          "These look like backup words. They are SLIP-39 shares, not a BIP-39 seed. Throwaway. Never type them into a funded Trezor."
        ) +
        faceClusterHtml(
          "assets/uc7-face-slip39-papers.svg",
          "Three paper lists",
          "Classroom — what SLIP-39 is",
          [
            "SLIP-39 is word shares people write on paper (here 2-of-3). " +
              iSlip39() +
              " It is not a BIP-39 seed. " +
              iBip39(),
            "A hardware wallet will not import the hex pieces from the last pad. Practice only. Never fund. This is not Trezor Suite.",
            "Make three lists. One list must fail. Any two must match. Combine any 2 of 3 is the shortcut."
          ],
          "v2S39Face",
          "v2S39Story"
        ) +
        '<button type="button" class="btn" id="v2S39">Make practice SLIP-39 shares</button>' +
        '<label class="field" for="v2S39s0">SLIP-39 share 1 — edit this pad (clear to try 1)<textarea id="v2S39s0" class="v2-share-line" rows="1" spellcheck="false" autocomplete="off"></textarea></label>' +
        '<label class="field" for="v2S39s1">SLIP-39 share 2<textarea id="v2S39s1" class="v2-share-line" rows="1" spellcheck="false" autocomplete="off"></textarea></label>' +
        '<label class="field" for="v2S39s2">SLIP-39 share 3<textarea id="v2S39s2" class="v2-share-line" rows="1" spellcheck="false" autocomplete="off"></textarea></label>' +
        '<p class="control-help">Edit the three boxes <em>or</em> the printout below. Delete a list and Try (1 must fail, any 2 must match). Combine any 2 of 3 is the shortcut.</p>' +
        "<h3>Share lists (lab result) — editable practice pad</h3>" +
        '<textarea class="out v2-s39-print" id="v2S39Out" rows="7" spellcheck="false" autocomplete="off">' +
        (ready
          ? "2-of-3 drill done. Next pad: same two shares, with and without an extra secret."
          : "Click Make practice SLIP-39 shares. Master hex and share lines appear here. Delete a share line here to Try 2 of 3.") +
        "</textarea>" +
        '<div class="v2-try-row">' +
        '<button type="button" class="btn btn-try" id="v2S39Try"' +
        (mem.slip39Shares ? "" : " disabled") +
        ">Try these 2 shares</button>" +
        '<div class="v2-combine-right">' +
        '<button type="button" class="btn secondary" id="v2S39Combine"' +
        (mem.slip39Shares ? "" : " disabled") +
        ">Combine any 2 of 3</button>" +
        "</div></div>" +
        '<p class="control-help" id="v2S39TryHelp">Play in order: mint 3 lists → try 1 (fail) → try 2 (match). Combine any 2 of 3 is the shortcut for the match. Extra secret comes after.</p>' +
        '<ul class="v2-s39-check" id="v2S39Check">' +
        slip39CheckHtml() +
        "</ul>" +
        '<pre class="out" id="v2S39TryOut">Result of Try these 2 shares appears here.</pre>' +
        '<a class="btn secondary" href="../slip39.html" data-v2-dock="7">Open SLIP-39 room</a>' +
        pauseBtn("Next: extra secret on the same two shares", !ready)
      );
    }
    if (step === 4) {
      var ppDone = !!mem.slip39PpDone;
      var have = !!(mem.slip39Shares && mem.slip39Shares.length >= 2 && mem.slip39Hex);
      return pad(
        "<h2>Same two shares, extra secret</h2>" +
        doDont(
          "Unlock the same two SLIP-39 lists twice: once with no extra secret, once with a practice extra. Read the two hexes. They must differ.",
          "Do not treat this extra string as a BIP-39 25th word. Do not fund either hex. This is lab encryption, not a new share."
        ) +
        desc(
          "BIP-39’s optional 25th word stretches a seed into another wallet. SLIP-39’s extra secret encrypts the master at split time. Same two people papers + a different extra = a different recovered hex. Empty extra is how you just rebuilt the practice master. Type lab in the extra box (practice only)."
        ) +
        callout(
          "warn",
          "Not a fourth share",
          "The extra secret is not paper share 4. One list still fails even if you know the extra. Two lists without the extra open vault A. Two lists with lab open vault B."
        ) +
        (have
          ? '<p class="control-help">Using share 1 and share 2 from the last pad. Same papers both columns.</p>' +
            '<div class="v2-s39-pp">' +
            '<div class="v2-s39-col">' +
            "<h3>Without extra secret</h3>" +
            '<p class="control-help">Empty extra — the unlock you already practised.</p>' +
            '<pre class="out" id="v2S39HexA">Click Compare both unlocks.</pre>' +
            '<p id="v2S39TagA" class="control-help">—</p>' +
            "</div>" +
            '<div class="v2-s39-col">' +
            "<h3>With extra secret</h3>" +
            '<label class="field" for="v2S39Pp">Practice extra (not a 25th word)<input id="v2S39Pp" type="text" value="lab" autocomplete="off" spellcheck="false"/></label>' +
            '<pre class="out" id="v2S39HexB">Click Compare both unlocks.</pre>' +
            '<p id="v2S39TagB" class="control-help">—</p>' +
            "</div></div>" +
            '<button type="button" class="btn" id="v2S39PpGo">Compare both unlocks</button>' +
            '<pre class="out" id="v2S39PpOut">Same two shares. Two extras. Two hexes. If they match, you typed an empty extra on the right.</pre>'
          : '<p class="msg-bad">Make three SLIP-39 lists and finish the 2-of-3 drill on the previous pad first.</p>') +
        pauseBtn("Same papers, extra secret = another vault", !ppDone)
      );
    }
    if (step === 5) {
      return quizBank([
        {
          q: "What did you split in the classroom hex pad?",
          opts: [
            qOk("One practice BIP-39 phrase, cut into pieces. Any M pieces rebuild those same words.", "Correct. One secret. Recovery, not two signers."),
            qBad("Three independent wallets, like UC6.", "Wrong. UC6 is three full keys. Here one phrase is sliced."),
            qBad("A funded Trezor backup ready to stamp.", "Wrong. Practice only. Never fund.")
          ]
        },
        {
          q: "What does M-of-N mean here?",
          opts: [
            qOk("N pieces exist. Any M of them rebuild the one secret.", "Correct."),
            qBad("M people must each sign a bitcoin spend.", "Wrong. That is multisig. A Shamir share cannot sign."),
            qBad("You need all N pieces, always.", "Wrong. That would be N-of-N. 2-of-3 means any two.")
          ]
        },
        {
          q: "Are the hex shares the same as Trezor SLIP-39?",
          opts: [
            qOk("No. Hex is the classroom split. SLIP-39 is a different word list people actually hold.", "Correct."),
            qBad("Yes. Paste the hex into Trezor Suite.", "Wrong."),
            qBad("Yes. Same English BIP-39 words.", "Wrong. SLIP-39 uses its own share words.")
          ]
        },
        {
          q: "You unlock the same two SLIP-39 lists once with no extra secret and once with lab. The two hexes:",
          opts: [
            qOk("Differ. Same people papers, extra secret = another vault. Not a BIP-39 25th word.", "Correct. SLIP-39 encrypts the master. Empty extra rebuilt the practice hex. lab did not."),
            qBad("Must match, because two of three already succeeded.", "Wrong. The extra secret is a second lock, not a fourth paper."),
            qBad("Are the BIP-39 25th word on this pad.", "Wrong. A 25th word is a different stretch. This extra is SLIP-39 encryption.")
          ]
        },
        {
          q: "Can one SLIP-39 list plus the extra secret spend bitcoin?",
          opts: [
            qOk("No. One list still fails. Combining is recovery, not a signature. Lab only.", "Correct. Threshold is still 2. Extra secret is not a missing share."),
            qBad("Yes — the extra secret counts as the second share.", "Wrong. It is not paper share 2."),
            qBad("Yes, after you open Network.", "Wrong. Lookup is not a sign.")
          ]
        }
      ]);
    }
    return finishHtml(7);
  }

  async function uc8(step) {
    if (step === 0) {
      return pad(
        "<h2>Air-gap model</h2>" +
        doDont(
          "Inspect the package here. Sign on a cold device you trust. Broadcast from a hot coordinator you choose.",
          "Do not paste a seed to help a PSBT. This card never signs and never broadcasts."
        ) +
        desc(
          "A payment package (PSBT) is an unfinished bitcoin send you can pass around. Hot software can build it. A cold device or a co-signer adds a signature later. A hot machine broadcasts. Nobody pastes the twelve words. This page only looks."
        ) +
        pauseBtn("Next: inspect the payment package", false)
      );
    }
    if (step === 1) {
      return pad(
        "<h2>Inspect</h2>" +
        doDont(
          "Inspect the sample package offline.",
          "Do not paste a seed. This card never signs and never broadcasts."
        ) +
        desc(
          "Load a sample or paste a package. Inspect only means: does this blob look like a PSBT, not a seed. Then you sign somewhere else and broadcast somewhere else."
        ) +
        callout(
          "done",
          "Why this exists",
          "Air-gap and 2-of-3 both need a file that is not the backup. This tab checks the file. It never signs and never sends."
        ) +
        '<h3>True transactions that already happened</h3>' +
        '<p class="control-help">Select one. Tick leak-ack. Then Inspect this transaction. These are public chain history — not the classroom PSBT below.</p>' +
        '<div class="row row-wrap" id="v2TxPick">' +
        PSBT_EX_TX.map(function (ex, i) {
          var on = mem.psbtExI === i;
          return (
            '<button type="button" class="btn' +
            (on ? "" : " secondary") +
            '" data-v2-ex-txid="' +
            ex.id +
            '" data-v2-ex-i="' +
            i +
            '">' +
            ex.label +
            "</button>"
          );
        }).join("") +
        "</div>" +
        '<p id="v2PsbtNetMsg" class="control-help">' +
        (mem.psbtExI != null && PSBT_EX_TX[mem.psbtExI]
          ? "Selected: " + PSBT_EX_TX[mem.psbtExI].label + " — " + PSBT_EX_TX[mem.psbtExI].why
          : "Select a named example. The first three are payments. The next three carry extra on-chain data (OP_RETURN, inscription, runestone).") +
        "</p>" +
        '<label class="check"><input type="checkbox" id="v2PsbtNetAck"/> I understand a public lookup sends this txid and my IP to this site’s proxy and/or mempool.space. Never a seed. Opt-in leak ack.</label>' +
        '<button type="button" class="btn" id="v2TxInspect">Inspect this transaction</button>' +
        '<div class="v2-s39-pp v2-tx-split">' +
        '<div class="v2-s39-col">' +
        faceWrapHtml(
          "assets/uc8-face-psbt.svg",
          "Story vs explorer",
          '<div class="v2-callout done" id="v2TxStory"><strong>What this is (classroom)</strong>Select a named example. Payments (Genesis / Hal / Pizza) vs data (OP_RETURN / inscription / runestone). This blue box is the teaching story — not the explorer payload.</div>'
        ) +
        "</div>" +
        '<div class="v2-s39-col">' +
        "<h3>What the chain says</h3>" +
        '<pre class="out" id="v2PsbtNetLive">Tick leak-ack, then Inspect. This column is only txid / confirm / block / in / out from the explorer (or classroom snapshot if live missed).</pre>' +
        "</div></div>" +
        '<a class="btn secondary" id="v2PsbtNetOpen" hidden href="../network.html" data-v2-dock="8">Open Network (public lookup)</a>' +
        '<label class="field" for="v2PsbtIn">PSBT text (classroom sample or paste)<textarea id="v2PsbtIn" rows="3" spellcheck="false" autocomplete="off" placeholder="Click a sample, or paste cHNidP8…"></textarea></label>' +
        '<div class="row row-wrap">' +
        '<button type="button" class="btn secondary" id="v2Psbt" data-psbt="min">Inspect sample</button>' +
        '<button type="button" class="btn secondary" id="v2PsbtStory" data-psbt="story">Inspect another sample</button>' +
        '<button type="button" class="btn secondary" id="v2PsbtPartial" data-psbt="partial">Inspect a partial sample</button>' +
        '<button type="button" class="btn secondary" id="v2PsbtInspect">Inspect again</button>' +
        "</div>" +
        '<p class="control-help" id="v2PsbtStoryLine">Classroom packages have no on-chain id. This tab never signs.</p>' +
        faceWrapHtml(
          "assets/uc8-face-psbt.svg",
          "Unfinished payment",
          '<div class="v2-callout done" id="v2PsbtTeach"><strong>Classroom — what a PSBT is</strong>' +
            classLines(
              "A PSBT is an unfinished bitcoin send you can pass around without the seed. " + iPsbt(),
              "Inspect a sample. The result box below is only what the parser saw.",
              "This tab never signs."
            ) +
            "</div>"
        ) +
        '<h3>What the parser saw</h3>' +
        '<pre class="out" id="v2PsbtOut">Inspect a sample. Never sign here.</pre>' +
        pauseBtn("I inspected a true tx. No sign.", true)
      );
    }
    if (step === 2) {
      return quizBank([
        {
          q: "What is a PSBT here?",
          opts: [
            qBad("The twelve recovery words in another format.", "Wrong. A payment package is not a backup."),
            qOk("An unfinished bitcoin send you can pass around without the seed.", "Correct. Hot software builds it; someone else can sign later."),
            qBad("A finished payment already on the network.", "Wrong. If it were already broadcast you would not be inspecting a package.")
          ]
        },
        {
          q: "Why does this job exist?",
          opts: [
            qOk("So a hot computer can build a send and a cold device or co-signer can sign later — without pasting the words.", "Correct. Air-gap and 2-of-3 both need a file that is not the seed."),
            qBad("So this website can hold your coins.", "Wrong. This tab never holds coins."),
            qBad("So you can skip hardware and type the seed into the package.", "Wrong. Never put the seed in the package or on this page.")
          ]
        },
        {
          q: "Where do you actually sign?",
          opts: [
            qBad("On this inspect pad, after the magic line is ok.", "Wrong. Ok means the blob looks like a PSBT. This pad does not sign."),
            qBad("In chat, by pasting the twelve words next to the package.", "Wrong. The package is not a place for the backup."),
            qOk("On a cold device or with a co-signer you trust — not on this tab.", "Correct. Inspect here. Sign elsewhere.")
          ]
        },
        {
          q: "What does this lab do with the package?",
          opts: [
            qOk("It only reads the file on this computer. It never signs and never sends it.", "Correct. Inspect is look-only."),
            qBad("It uploads the recovery words to a coordinator.", "Wrong. The inspect tool never sends the words."),
            qBad("It finishes and broadcasts real mainnet payments.", "Wrong. This card does not send.")
          ]
        },
        {
          q: "After inspect says the blob looks like a PSBT, what is next?",
          opts: [
            qBad("Fund these practice samples. They are a real vault.", "Wrong. Classroom blobs. Not a funded spend."),
            qOk("Sign on a device you trust, then broadcast from a hot machine you choose. This tab already finished its job.", "Correct. Inspect → sign elsewhere → broadcast elsewhere."),
            qBad("Click Sign on this page. The magic line is the signature.", "Wrong. Magic is only the file stamp. There is no Sign here.")
          ]
        }
      ]);
    }
    return finishHtml(8);
  }

  function leakState() {
    if (!mem.leak) mem.leak = { kits: {}, gap: false, spendFail: false, kitMsg: "", gapRows: [] };
    return mem.leak;
  }

  function leakKitsDone() {
    var k = leakState().kits;
    return !!(k.forum && k.support && k.public && k.invoice);
  }

  async function uc9(step) {
    var st = leakState();
    function kitBtn(id, title, teaser) {
      return (
        '<button type="button" class="v2-metal-card v2-inh-kit' +
        (st.kits[id] ? " is-on" : "") +
        '" data-leak-kit="' +
        id +
        '"><strong>' +
        title +
        "</strong><span>" +
        teaser +
        "</span></button>"
      );
    }
    if (step === 0) {
      return pad(
        "<h2>What the leak is</h2>" +
        doDont(
          "Treat the account viewing key as a camera on every future receive. UC5 already showed how to export it.",
          "Do not post it. Do not treat “cannot spend” as “safe to publish”. This pad does not export the key again."
        ) +
        faceWrapHtml("assets/uc9-face-camera.svg", "Camera, not spender", teachBox(
          "Classroom — camera, not a spender",
          classLines(
            "A viewing key is public. It cannot sign, so it cannot take coins.",
            "It can still list every receive address that account will ever use — like a camera on the mailboxes.",
            "Do not post it. “Cannot steal” is not the same as “safe to publish.”"
          ),
          "v2LeakTeach"
        )) +
        pauseBtn("Next: fail kits", false)
      );
    }
    if (step === 1) {
      return pad(
        "<h2>Fail kits</h2>" +
        doDont(
          "Tap each kit. Next stays off until all four are seen.",
          "Do not confuse one invoice address with the whole account key."
        ) +
        faceWrapHtml("assets/uc9-face-mistakes.svg", "Four mistakes", teachBox(
          "Classroom — four mistakes",
          classLines(
            "People paste a long public viewing key (often called a zpub) into a forum, a help ticket, or a post that says “it cannot steal, so it is safe.”",
            "One receive address is one mailbox. The viewing key can list every future mailbox that account will use.",
            "It still cannot spend. Never paste the twelve recovery words into a watch-only app — that would be a full wallet."
          ),
          "v2LeakKitTeach"
        )) +
        "<h3>Kits (lab)</h3>" +
        '<div class="v2-metal-grid v2-inh-grid">' +
        kitBtn("forum", "Forum post", "Paste the account key in a public thread") +
        kitBtn("support", "Support ticket", "Send the account key to a help desk") +
        kitBtn("public", "Cannot steal, so public", "Treat watch-only as safe to publish") +
        kitBtn("invoice", "One invoice address", "Print one receive string for this payment") +
        "</div>" +
        '<div id="v2LeakKitOut" class="control-help">' +
        (st.kitMsg || "Tap a kit. The result names the leak size.") +
        "</div>" +
        pauseBtn("I saw the four kits", !leakKitsDone())
      );
    }
    if (step === 2) {
      await ensurePhrase();
      var rows = (st.gapRows || [])
        .map(function (row, i) {
          var addr = row.bip84_p2wpkh || row.address || "";
          return (
            "<tr><td>" +
            i +
            "</td><td><code>" +
            addr +
            "</code></td></tr>"
          );
        })
        .join("");
      return pad(
        "<h2>Five future addresses</h2>" +
        doDont(
          "Show five receive addresses from this practice card. Then try to spend with the viewing key.",
          "Do not export the account key again. UC5 already did that. Do not fund these addresses."
        ) +
        faceWrapHtml("assets/uc9-face-five.svg", "Next five mailboxes", teachBox(
          "Classroom — the next five addresses",
          classLines(
            "These are the next five receive addresses on the same account (slots 0 to 4).",
            "Anyone who has the viewing key can write this list. They do not need the twelve words.",
            "They still cannot spend. Try the spend button to see it fail."
          ),
          "v2LeakGapTeach"
        )) +
        '<button type="button" class="btn" id="v2LeakGap">Show five future receive addresses</button>' +
        '<button type="button" class="btn secondary" id="v2LeakSpend">Try to spend with the viewing key</button>' +
        "<h3>Gap list (lab result)</h3>" +
        '<table class="v2-leak-table" id="v2LeakTable"><thead><tr><th>Index</th><th>Receive</th></tr></thead><tbody>' +
        (rows || "<tr><td colspan=\"2\">Not shown yet.</td></tr>") +
        "</tbody></table>" +
        '<div id="v2LeakGapOut" class="control-help">' +
        (st.gapMsg || "Show the list. Then try to spend.") +
        "</div>" +
        pauseBtn("Gap shown. Spend failed.", !(st.gap && st.spendFail))
      );
    }
    if (step === 3) {
      return quizBank([
        {
          q: "If you publish the account viewing key, what can a stranger do?",
          opts: [
            qOk("They cannot spend. They can list future receive addresses and watch activity.", "Correct. Camera, not a spender."),
            qBad("They can steal the coins immediately.", "Wrong. The viewing key cannot sign.")
          ]
        },
        {
          q: "How is one invoice address different from the account key?",
          opts: [
            qOk("One receive string is this payment. The account key is every future index on that chain.", "Correct."),
            qBad("They are the same leak. Print either one.", "Wrong. The account key is the whole gap.")
          ]
        },
        {
          q: "Should this track export the viewing key again?",
          opts: [
            qOk("No. UC5 already exported it. This track is the leak drill.", "Correct."),
            qBad("Yes. Show zpub copy and QR here too.", "Wrong. That would be a second export pad.")
          ]
        },
        {
          q: "Is “it cannot spend” a reason to post the key?",
          opts: [
            qOk("No. Cannot steal is not the same as private.", "Correct."),
            qBad("Yes. Watch-only means public.", "Wrong.")
          ]
        }
      ]);
    }
    return finishHtml(9);
  }

  async function uc10(step) {
    if (step === 0) {
      return pad(
        "<h2>Unknown is not zero</h2>" +
        doDont(
          "If a lookup fails, treat the balance as unknown.",
          "Do not read a missing lookup as zero coins. Do not send recovery words."
        ) +
        desc(
          "This tab does not look anything up until you opt in. After leak-ack it may fetch same-origin /api/mempool (fees, mempool traffic, optional address). Failures stay unknown — never a fake zero. Never the twelve words."
        ) +
        pauseBtn("Next: opt-in live lookup on this tab", false)
      );
    }
    if (step === 1) {
      var on = !!mem.netSnap;
      return pad(
        "<h2>Live lookup (same origin)</h2>" +
        doDont(
          "Tick leak-ack. Fetch fees and traffic. Optional: one address you chose.",
          "Do not paste a seed. Unknown is not zero."
        ) +
        desc(
          "Same job as the Network room. After leak-ack this tab tries /api/mempool, then mempool.space (browser, like Network). If both miss, a classroom Fees & traffic snapshot still paints. Address lookup stays unknown on error. Never fund from here."
        ) +
        callout(
          "warn",
          "Leak ack",
          "A fee snapshot still shows your IP to the host. An address lookup also shows that address. Never the mnemonic."
        ) +
        '<label class="check"><input type="checkbox" id="v2NetAck"/> I understand a public lookup sends my IP (and an address, if I type one) to this site’s proxy and/or mempool.space. Never a seed. Opt-in leak ack.</label>' +
        "<h3>Fees &amp; traffic</h3>" +
        '<p class="card-lede teach-only">Optional public snapshot via mempool proxy. Does <strong>not</strong> send any of your addresses — only general fee/mempool stats (still reveals your IP to the host). Public APIs may rate-limit or fail under load; retry later if a fetch errors.</p>' +
        '<div class="row row-wrap">' +
        '<button type="button" class="btn" id="v2NetSnap" disabled>Fetch fee + traffic snapshot</button>' +
        "</div>" +
        '<p id="v2SnapStatus" class="status" aria-live="polite">' +
        (on ? "Snapshot already fetched this session. Fetch again if you want a refresh." : "") +
        "</p>" +
        '<div id="v2SnapResult" class="watch-list"' +
        (on ? "" : " hidden") +
        ">" +
        '<div class="watch-item"><div class="watch-item-title">Recommended fee rates (sat/vB)</div>' +
        '<div class="fee-bands" id="v2FeeBands" aria-live="polite"></div>' +
        '<pre class="out" id="v2FeeOut"></pre>' +
        '<p class="control-help" id="v2FeeExample"></p></div>' +
        faceWrapHtml("assets/uc10-face-fees.svg", "Fees from leftovers", teachBox(
          "Classroom — fees vs UTXOs",
          classLines(
            "These numbers are public fee rates and mempool traffic. They are not your addresses.",
            "When you spend, the fee comes from the leftover coins you use — not from a separate “fee account.”",
            "A higher sat-per-vbyte bid wins space when the mempool is busy. The snapshot below is public, or a practice copy if live lookup misses."
          ),
          "v2FeeTeach"
        )) +
        '<div class="watch-item"><div class="watch-item-title">UTXO reminder</div>' +
        '<p class="control-help">Fees are paid from UTXOs you spend — not from a separate “fee account”. Higher sat/vB competes for block space when the mempool is full.</p></div>' +
        '<div class="watch-item"><div class="watch-item-title">Network traffic (public)</div>' +
        '<pre class="out" id="v2TrafficOut"></pre>' +
        '<p class="control-help">Educational context only — not financial advice.</p></div>' +
        "</div>" +
        '<label class="field" for="v2NetAddr">Optional address (never a seed)<input id="v2NetAddr" type="text" autocomplete="off" spellcheck="false" placeholder="bc1q… or 1… or 3…"/></label>' +
        '<button type="button" class="btn secondary" id="v2NetBal" disabled>Fetch address</button>' +
        faceWrapHtml("assets/uc10-face-unknown.svg", "Unknown is not zero", teachBox(
          "Classroom — unknown is not zero",
          classLines(
            "After you opt in, this lookup uses an address only — never the recovery words.",
            "0 sats with status ok means the address is empty. That is a real zero.",
            "The table below shows status, sats, and detail. Never paste a seed. If the lookup fails, the cell says unknown — not a fake 0."
          ),
          "v2BalTeach"
        )) +
        '<p class="control-help teach-only"><strong>0 sats</strong> with status <code>ok</code> means empty (valid). Failures show <code>unknown</code> — never a silent fake zero.</p>' +
        '<p id="v2BalStatus" class="status" aria-live="polite"></p>' +
        '<div class="table-scroll cols-modern">' +
        '<table class="addr-table" id="v2BalTable">' +
        "<thead><tr><th>#</th><th>Address</th><th>Status</th><th>Balance (sats)</th><th>Detail</th></tr></thead>" +
        '<tbody id="v2BalTableBody"><tr class="empty-row"><td colspan="5">No balances yet — acknowledge, add an address, then Fetch.</td></tr></tbody>' +
        "</table></div>" +
        '<pre class="out" id="v2NetBalOut" hidden>Address lookup stays unknown until leak-ack and a valid address. Failures are unknown, not a fake 0.</pre>' +
        '<p class="control-help">Full Network room (same proxy): ' +
        '<a href="../network.html" data-v2-dock="10">Open Network</a></p>' +
        pauseBtn("Lookups are address-only. Unknown is not zero.", !on)
      );
    }
    if (step === 2) {
      return quizBank([
        {
          q: "If a balance lookup fails, what should the screen say?",
          opts: [
            qOk("Unknown — not a fake zero.", "Correct. A failed lookup is unknown, not an empty wallet."),
            qBad("0.00000000 bitcoin.", "Wrong. Zero looks like an empty wallet."),
            qBad("Send the recovery words to the lookup site and retry.", "Wrong. Address only. Never the words.")
          ]
        },
        {
          q: "What may this tab fetch after leak-ack?",
          opts: [
            qOk("Fees, traffic, optional address — lab proxy, then mempool.space. Never the words.", "Correct. Same exception as Network. Still no seed."),
            qBad("The twelve recovery words to a public explorer.", "Wrong."),
            qBad("A signed spend to broadcast.", "Wrong. This tab does not sign or broadcast.")
          ]
        },
        {
          q: "What does an address lookup leak?",
          opts: [
            qOk("That you care about that address, plus your IP, to the proxy host.", "Correct."),
            qBad("Nothing. Lookups are secret.", "Wrong."),
            qBad("Your seed, so the host can restore the wallet.", "Wrong. Never the words.")
          ]
        },
        {
          q: "When is 0 sats honest?",
          opts: [
            qOk("When the API returns a valid empty address (status ok).", "Correct. Failures stay unknown."),
            qBad("Whenever the request fails.", "Wrong. Failure is unknown."),
            qBad("Always. Missing data means empty.", "Wrong.")
          ]
        },
        {
          q: "Where do you sign a spend?",
          opts: [
            qOk("Not here. This pad only looks up public data after opt-in.", "Correct."),
            qBad("On Fetch address. That is a signature.", "Wrong."),
            qBad("Paste the seed into the address box.", "Wrong.")
          ]
        }
      ]);
    }
    return finishHtml(10);
  }

  function tax() {
    if (!mem.tax) mem.tax = emptyTax();
    return mem.tax;
  }

  function sortSelect(obj, label) {
    var v = (tax().sort && tax().sort[obj]) || "";
    function opt(val, t) {
      return '<option value="' + val + '"' + (v === val ? " selected" : "") + ">" + t + "</option>";
    }
    return (
      '<label class="v2-sort-row" data-sort-row="' +
      obj +
      '"><span>' +
      label +
      "</span>" +
      '<select id="v2Sort-' +
      obj +
      '" data-sort="' +
      obj +
      '">' +
      opt("", "Place…") +
      opt("custodial", "Custodial — they hold") +
      opt("hot", "Hot — keys online") +
      opt("cold", "Cold — seed stays on device") +
      opt("watch", "Watch-only — cannot spend") +
      "</select></label>"
    );
  }

  function sortAllOk() {
    var s = tax().sort || {};
    return s.exchange === "custodial" && s.phone === "hot" && s.hardware === "cold" && s.watch === "watch";
  }

  function whoAllOk() {
    var w = tax().who || {};
    return w.ex === "they" && w.app === "they" && w.paper === "you" && w.bank === "they";
  }

  function whoRow(id, ans, label) {
    var got = (tax().who || {})[id];
    function b(pick, txt) {
      var cls = "btn secondary btn-sm";
      if (got === pick && pick === ans) cls = "btn btn-sm v2-who-ok";
      if (got === pick && pick !== ans) cls = "btn btn-sm v2-who-bad";
      return (
        '<button type="button" class="' +
        cls +
        '" id="v2Who-' +
        id +
        "-" +
        pick +
        '" data-who="' +
        id +
        '" data-pick="' +
        pick +
        '" data-ans="' +
        ans +
        '">' +
        txt +
        "</button>"
      );
    }
    return (
      '<div class="v2-who-row" data-who-row="' +
      id +
      '"><span>' +
      label +
      "</span><span class=\"v2-who-picks\">" +
      b("they", "They") +
      b("you", "You") +
      "</span></div>"
    );
  }

  var TEACH_BTC = "0.184";
  var FOLDER_RECV_BTC = [
    "0.184", "0.012", "0.001", "0.050", "0.000184",
    "0.420", "0.008", "0.091", "0.0022", "0.150",
    "0.033", "0.007", "0.210", "0.0005", "0.064",
    "0.018", "0.300", "0.0041", "0.077", "0.025"
  ];
  var FOLDER_CHANGE_BTC = [
    "0.003", "0.017", "0.0009", "0.041", "0.006",
    "0.022", "0.011", "0.0003", "0.055", "0.0088",
    "0.014", "0.029", "0.0017", "0.036", "0.0094",
    "0.002", "0.048", "0.013", "0.0006", "0.019"
  ];

  function folderTeachBtc(change, i, purpose) {
    var list = change ? FOLDER_CHANGE_BTC : FOLDER_RECV_BTC;
    var n = list.length;
    var idx = Math.max(0, i | 0) % n;
    var p = purpose | 0;
    var shift = 0;
    if (p === 86) shift = 3;
    else if (p === 49) shift = 7;
    else if (p === 44) shift = 11;
    return list[(idx + shift) % n];
  }

  function addTeachBtc(a, b) {
    var sa = String(a);
    var sb = String(b);
    var pa = ((sa.split(".")[1] || "").length);
    var pb = ((sb.split(".")[1] || "").length);
    var p = Math.max(pa, pb, 1);
    var scale = Math.pow(10, p);
    var n = Math.round(parseFloat(sa) * scale) + Math.round(parseFloat(sb) * scale);
    return (n / scale).toFixed(p).replace(/\.?0+$/, "").replace(/\.$/, "") || "0";
  }

  function btcFaceHtml(opts) {
    opts = opts || {};
    var frozen = !!opts.frozen;
    var note =
      opts.note ||
      (frozen
        ? "Locked out. They still hold this " + TEACH_BTC + " bitcoin. You cannot send it."
        : "On their books · practice only");
    return (
      '<div class="v2-btc' +
      (frozen ? " is-frozen" : "") +
      '" id="' +
      (opts.id || "v2ExBal") +
      '">' +
      '<p class="v2-btc-label">' +
      (opts.label || "Practice balance") +
      "</p>" +
      '<p class="v2-btc-amt"><span class="v2-btc-num">' +
      TEACH_BTC +
      '</span> <span class="v2-btc-unit">bitcoin</span></p>' +
      '<p class="v2-btc-note">' +
      note +
      "</p></div>"
    );
  }

  async function uc11(step) {
    var t = tax();
    if (step === 0) {
      return pad(
        "<h2>Who is they?</h2>" +
        doDont(
          "Tap each row. They means a company that never gave you 12 words.",
          "Do not mix this up with paper words you wrote yourself."
        ) +
        desc(
          "They is usually an exchange (Coinbase, Binance, Kraken), or a phone app that only has email and a password. Sometimes a bank or PayPal-style bitcoin number. You have a login. They have the keys."
        ) +
        '<p class="control-help">Who holds the keys? Tap They or You on each line.</p>' +
        '<div class="v2-who" id="v2Who">' +
        whoRow("ex", "they", "Coinbase, Binance, or Kraken account") +
        whoRow("app", "they", "Phone app with only email and a password") +
        whoRow("paper", "you", "Paper with 12 words I wrote down") +
        whoRow("bank", "they", "Bank or PayPal bitcoin number") +
        "</div>" +
        '<p class="control-help" id="v2WhoOut">' +
        (whoAllOk() ? "Yes. They is the company. You is only when you have the words." : "Tap all four. Wrong taps stay red until you pick the other button.") +
        "</p>" +
        pauseBtn("Sort these four", !whoAllOk())
      );
    }
    if (step === 1) {
      var frozen = t.freeze;
      var asked = t.seedAsk;
      return pad(
        "<h2>The company app</h2>" +
        doDont(
          "Ask for the seed phrase. Then try to open the same coins in another wallet.",
          "Do not call a login your wallet. You cannot move this to Sparrow or Electrum without the phrase."
        ) +
        '<div class="v2-ex' +
        (frozen ? " is-locked" : "") +
        '" id="v2Ex">' +
        '<p class="v2-ex-bar">Practice company app · email login</p>' +
        btcFaceHtml({
          frozen: frozen,
          label: "What the app shows you",
          note: "On their books — not a seed you hold. That is freeze, not a drain"
        }) +
        '<div class="row v2-gen-left">' +
        '<button type="button" class="btn' +
        (asked || frozen ? " secondary" : "") +
        '" id="v2ExExport"' +
        (frozen ? " disabled" : "") +
        ">Give me my seed phrase</button>" +
        '<button type="button" class="btn" id="v2ExRestore"' +
        (frozen ? " disabled" : "") +
        ">Open this in another wallet</button>" +
        "</div>" +
        (asked
          ? '<div class="v2-callout done" id="v2ExExportNote">They never gave you a seed phrase. There is nothing to copy.</div>'
          : '<p class="control-help" id="v2ExExportNote">Try it. A real wallet would show a seed phrase here.</p>') +
        (t.restore
          ? '<div class="v2-callout done" id="v2ExRestoreOut">You cannot open it somewhere else. You do not have the seed phrase.</div>'
          : '<p class="control-help" id="v2ExRestoreOut" hidden></p>') +
        '<p class="control-help' +
        (frozen ? " v2-who-bad-msg" : "") +
        '" id="v2ExTimer">' +
        (frozen
          ? "You are locked out. You cannot do anything. The company still has the keys."
          : "") +
        "</p>" +
        "</div>" +
        pauseBtn("Next: you hold the words", !frozen)
      );
    }
    if (step === 2) {
      await ensurePhrase();
      function box(id, on, text) {
        return on
          ? '<div class="v2-callout done" id="' + id + '">' + text + "</div>"
          : '<div id="' + id + '" hidden></div>';
      }
      return pad(
        "<h2>You hold the recovery words</h2>" +
        doDont(
          "This is not the exchange. You withdrew to a wallet that showed a seed phrase. Try one signer, then a co-signer.",
          "Do not think the company can reset a seed you hold. They never had it."
        ) +
        desc(
          "One signer means you alone can send, and you alone can lose everything. Multisig means two people must sign. Losing one paper is not the end if the others still have their keys."
        ) +
        btcFaceHtml({
          id: "v2HoldBal",
          frozen: !!t.lose,
          label: "Same " + TEACH_BTC + " bitcoin — now you hold the keys",
          note: t.lose
            ? "One-signer paper gone. This " + TEACH_BTC + " bitcoin cannot move on the left. 2-of-3 on the right can still send."
            : "You withdrew it. The company does not have this seed."
        }) +
        '<div class="v2-hold-split">' +
        '<section class="v2-hold-col v2-hold-col-one" aria-labelledby="v2HoldOneH">' +
        '<h3 id="v2HoldOneH">One signer</h3>' +
        '<p class="control-help">You alone hold the seed. You can send. You can also lose everything.</p>' +
        '<div id="v2HoldCard">' +
        (t.lose
          ? '<p class="msg-bad">Your only paper is gone. With one signer there is no reset. The coins are stuck.</p>'
          : wordGridHtml(mem.mnemonic)) +
        "</div>" +
        '<div class="v2-hold-act">' +
        '<p class="control-help">1. Send yourself. No company. ' +
        inlineI(
          "One signer",
          "One seed, one person. You can send without asking anyone. If that seed is gone, nobody else can sign."
        ) +
        "</p>" +
        '<div class="v2-hold-act-row">' +
        '<button type="button" class="btn" id="v2HoldSpend">Send bitcoin myself</button>' +
        inlineI(
          "Send myself",
          "No company. No second signer. Your seed is enough to move the coins."
        ) +
        "</div>" +
        box("v2HoldSpendOut", t.spend, "It sent. No support ticket. No freeze. You held the keys.") +
        "</div>" +
        '<div class="v2-hold-act">' +
        '<p class="control-help">2. Lose the only paper. No-one can help. ' +
        inlineI(
          "Lost paper",
          "The company never had this phrase. A friend cannot sign for you. There is no forgot-password."
        ) +
        "</p>" +
        '<div class="v2-hold-act-row">' +
        '<button type="button" class="btn danger" id="v2HoldLose">I lost the paper</button>' +
        inlineI(
          "I lost the paper",
          "With one signer, losing the only copy of the seed means the coins cannot move."
        ) +
        "</div>" +
        box("v2HoldLoseOut", t.lose, "Nobody can reset this. That is the cost of holding the keys yourself.") +
        "</div>" +
        "</section>" +
        '<section class="v2-hold-col v2-hold-col-ms" aria-labelledby="v2HoldMsH">' +
        '<h3 id="v2HoldMsH">Co-signer · 2-of-3 ' +
        termI("MULTISIG") +
        " " +
        termI("COSIGNER") +
        "</h3>" +
        '<p class="control-help">Two signatures to send. You are one signer. Two friends hold the other keys. You cannot send alone. If you lose only your paper, the other two can still send.</p>' +
        '<div class="v2-hold-act">' +
        '<div class="v2-hold-act-row"><button type="button" class="btn secondary" id="v2HoldMsAlone">Try to send alone</button></div>' +
        box("v2HoldMsAloneOut", t.msAlone, "Need a second signature. One signer is not enough.") +
        "</div>" +
        '<div class="v2-hold-act">' +
        '<div class="v2-hold-act-row"><button type="button" class="btn secondary" id="v2HoldMsPaper">Lose only my paper</button></div>' +
        box("v2HoldMsPaperOut", t.msPaper, "2-of-3 still works. The other two keys can send. Your lost paper did not kill the vault.") +
        "</div>" +
        '<div class="v2-hold-act">' +
        '<div class="v2-hold-act-row"><button type="button" class="btn" id="v2HoldMsSend">Send with a co-signer</button></div>' +
        box("v2HoldMsSendOut", t.msSend, "Sent. Two people signed. No company in the middle.") +
        "</div>" +
        "</section></div>" +
        pauseBtn(
          "I can spend and I can lose it",
          !(t.spend && t.lose && t.msAlone && t.msPaper && t.msSend)
        )
      );
    }
    if (step === 3) {
      return quizBank([
        {
          q: "Who usually holds the keys on Coinbase, Binance, or a login-only bitcoin app?",
          opts: [
            { k: "ok", t: "The company. You only have a login. You never got a seed phrase.", okwhy: "Correct. They can freeze or lose it. That is not your wallet." },
            { k: "bad", t: "You, because you have a password and an extra login code.", why: "Wrong. A password opens their website. It is not a seed phrase." },
            { k: "bad", t: "You, because you can open the same balance in any other wallet.", why: "Wrong. There are no words to type into another wallet." }
          ]
        },
        {
          q: "If the company locks the app, what happens to the 0.184 bitcoin it showed you?",
          opts: [
            { k: "ok", t: "You cannot send it. They still have the keys.", okwhy: "Correct. A freeze is possible because you never held the seed." },
            { k: "bad", t: "You export the seed phrase and open Sparrow.", why: "Wrong. They never gave you a seed phrase." },
            { k: "bad", t: "Support resets the twelve words.", why: "Wrong. There were no words. Support controls the account, not a BIP-39 phrase." }
          ]
        },
        {
          q: "When you self-custody with one signer and lose the only paper:",
          opts: [
            { k: "ok", t: "Nobody can reset it. The coins cannot move.", okwhy: "Correct. One seed, one person. Lost paper is loss." },
            { k: "bad", t: "The exchange can restore the wallet from your email.", why: "Wrong. You withdrew. They never had this seed." },
            { k: "bad", t: "Any password manager can rebuild the phrase.", why: "Wrong. A login is not a seed. The paper was the backup." }
          ]
        },
        {
          q: "In a 2-of-3 co-signer setup, if you lose only your paper:",
          opts: [
            { k: "ok", t: "The other two keys can still send.", okwhy: "Correct. Threshold is two signatures. One lost paper does not kill the vault." },
            { k: "bad", t: "The coins are gone, same as one signer.", why: "Wrong. That is the one-signer column. 2-of-3 still works with the other two." },
            { k: "bad", t: "You can send alone because you still remember the login.", why: "Wrong. There is no company login. You need a second signature." }
          ]
        },
        {
          q: "“I can spend and I can lose it” describes:",
          opts: [
            { k: "ok", t: "You hold the recovery words — self-custody.", okwhy: "Correct. Keys you hold can send. Keys you lose cannot be reset." },
            { k: "bad", t: "An exchange account with two-factor login.", why: "Wrong. That is they-hold. You have a login, not a seed." },
            { k: "bad", t: "Watch-only, because you can see 0.184.", why: "Wrong. Watch-only cannot spend. Seeing a balance is not holding keys." }
          ]
        }
      ]);
    }
    return finishHtml(11);
  }

  async function uc12(step) {
    var t = tax();
    await ensurePhrase();
    if (step === 0) {
      return pad(
        "<h2>Hot wallet on phone</h2>" +
        doDont(
          "Put the practice phrase on the phone. Watch the balance appear. Then run malware.",
          "Do not keep a funded seed on a phone that goes online."
        ) +
        faceClusterHtml(
          "assets/uc12-face-phone-leak.svg",
          "Phone is online",
          "Classroom — hot on a phone",
          [
            "This pad puts the practice phrase on a phone that talks to the internet.",
            "Seed, private key, and public key all sit on that same device.",
            "Malware on the phone can copy the words. A hardware signer is the next pad."
          ],
          "v2Uc12"
        ) +
        '<div id="v2PlaceCard">' +
        wordGridHtml(mem.mnemonic) +
        "</div>" +
        '<button type="button" class="btn' +
        (t.phone ? " secondary" : "") +
        '" id="v2PlacePhone">Place on phone</button>' +
        '<div class="v2-hotface' +
        (t.phone ? "" : " v2-hidden") +
        '" id="v2PhoneFace">' +
        '<p class="v2-ex-bar">Phone hot wallet · internet on</p>' +
        '<p class="v2-ex-bal" id="v2PhoneAmt">' +
        (t.malware ? "0.000 BTC" : "0.184 BTC") +
        "</p>" +
        '<div class="v2-drain" id="v2PhoneDrainWrap"' +
        (t.phone ? "" : " hidden") +
        '><span class="v2-drain-bar" id="v2PhoneDrain" data-w="' +
        (t.malware ? "0" : "100") +
        '%"></span></div>' +
        '<p class="control-help" id="v2PlacePhoneOut">' +
        (t.phone
          ? "Seed phrase, private key, and public key all live on this phone. The phone talks to the internet. All of that can leak."
          : "") +
        "</p>" +
        '<p class="v2-leak" id="v2PhoneLeak"' +
        (t.phone ? "" : " hidden") +
        ">On this phone: seed phrase · private key · public key · receive address</p>" +
        "</div>" +
        '<button type="button" class="btn danger" id="v2Malware"' +
        (t.phone && !t.malware ? "" : " disabled") +
        ">Malware on the phone</button>" +
        '<p class="control-help" id="v2MalwareOut">' +
        (t.malware ? "Malware copied the seed and the private key. Balance went to 0." : "") +
        "</p>" +
        pauseBtn("Next: hardware keeps the seed on the device", !t.malware)
      );
    }
    if (step === 1) {
      return pad(
        "<h2>Hardware signer</h2>" +
        doDont(
          "Put the same phrase on the device. Plug USB. Then type the seed into the laptop — that is the kill.",
          "Do not treat a USB cable as an air-gap."
        ) +
        '<div class="v2-hw-grid">' +
        '<div class="v2-hotface" id="v2HwDevice">' +
        '<p class="v2-ex-bar">Hardware device</p>' +
        '<p class="v2-ex-bal" id="v2HwAmt">' +
        (t.typed ? "0.000 BTC" : t.hw ? "0.184 BTC" : "—") +
        "</p>" +
        '<p class="control-help" id="v2PlaceHwOut">' +
        (t.hw
          ? "Seed stays in the chip. The laptop should only see a public key or a PSBT to sign."
          : "Empty until you place the phrase here.") +
        "</p>" +
        "</div>" +
        '<div class="v2-hotface" id="v2HwLaptop">' +
        '<p class="v2-ex-bar">Laptop</p>' +
        '<p class="v2-ex-bal" id="v2LaptopAmt">' +
        (t.typed ? "0.000 BTC stolen" : t.usb ? "watch-only · 0.184 BTC seen" : "not connected") +
        "</p>" +
        '<div class="v2-drain" id="v2LaptopDrainWrap"' +
        (t.typed ? "" : " hidden") +
        '><span class="v2-drain-bar" id="v2LaptopDrain" data-w="' +
        (t.typed ? "0" : "100") +
        '%"></span></div>' +
        '<p class="control-help" id="v2UsbOut">' +
        (t.typed
          ? "You typed the seed into the laptop. The laptop is hot. The vault is dead."
          : t.usb
            ? "USB is a cable to an online machine. That is not an air-gap. Laptop still should not have the words."
            : "No cable yet.") +
        "</p>" +
        "</div>" +
        "</div>" +
        '<div class="row v2-slots">' +
        '<button type="button" class="btn' +
        (t.hw ? " secondary" : "") +
        '" id="v2PlaceHw">Place on hardware device</button>' +
        '<button type="button" class="btn secondary" id="v2Usb"' +
        (t.hw && !t.typed ? "" : " disabled") +
        ">USB to laptop</button>" +
        '<button type="button" class="btn danger" id="v2TypeSeed"' +
        (t.usb && !t.typed ? "" : " disabled") +
        ">Type seed into computer</button>" +
        "</div>" +
        '<p class="control-help" id="v2TypeSeedOut">' +
        (t.typed ? "Vault killed. Typing the seed into a computer still kills the vault." : "") +
        "</p>" +
        pauseBtn("I kept keys on the device (USB is not an air-gap)", !t.typed)
      );
    }
    if (step === 2) {
      return quizBank([
        {
          q: "Same recovery words on a phone app versus a hardware signer — what is true?",
          opts: [
            qOk("Same words, different home. A phone is hot. Hardware should keep the keys on the device.", "Correct. Where the keys live is the lesson. A USB cable is not an air-gap."),
            qBad("Plugging USB into a laptop automatically makes an air-gap.", "Wrong. A cable to an online computer is not an air-gap."),
            qBad("The safe setup is to type the recovery words into the computer.", "Wrong. Typing the words into a computer still kills the vault.")
          ]
        },
        {
          q: "You already typed the words into a laptop. What is that vault?",
          opts: [
            qOk("Still a software vault. Putting the same words on hardware later does not un-steal them.", "Correct. A leaked software seed stays leaked."),
            qBad("Cold, because you bought a hardware box afterward.", "Wrong. The laptop copy is still hot."),
            qBad("Fine if you delete the app.", "Wrong. The computer already saw the words.")
          ]
        },
        {
          q: "What is an air-gap here?",
          opts: [
            qOk("Keys that never sit on an online computer. A USB cable to a laptop is not that.", "Correct."),
            qBad("Any device with the word hardware on the box.", "Wrong. Brand is not the split."),
            qBad("This website after you click Clear secrets.", "Wrong. This tab is still a computer on a network.")
          ]
        }
      ]);
    }
    return finishHtml(12);
  }

  async function uc13(step) {
    var t = tax();
    if (step === 0) {
      return pad(
        "<h2>Hot versus cold</h2>" +
        doDont(
          "Sort each object. Brand is not a bin.",
          "Do not put a hardware app on a phone in Cold."
        ) +
        faceClusterHtml(
          "assets/uc13-face-hot-cold.svg",
          "Hot vs cold",
          "Classroom — the split is the wire",
          [
            "Hot means the keys sit on a machine that talks to the internet.",
            "Cold means they do not. Brand on the box is not the split.",
            "Sort the four objects. A hardware app on a phone is still hot."
          ],
          "v2SortFace"
        ) +
        '<div class="v2-sort" id="v2Sort">' +
        sortSelect("exchange", "Exchange account") +
        sortSelect("phone", "Phone app") +
        sortSelect("hardware", "Hardware signer (seed never typed into the computer)") +
        sortSelect("watch", "Watch-only xpub") +
        "</div>" +
        '<p class="control-help" id="v2SortOut">' +
        (sortAllOk() ? "All four sit in different bins. Do not mix them." : "Place all four. Continue unlocks when they match.") +
        "</p>" +
        pauseBtn("Sort these four objects", !sortAllOk())
      );
    }
    if (step === 1) {
      return pad(
        "<h2>Daily spend versus savings</h2>" +
        doDont(
          "A small hot balance for coffee can be a choice. Savings stay cold or watch-only.",
          "Do not call a hardware app on a phone cold."
        ) +
        callout(
          "done",
          "Four objects",
          "Exchange · phone · hardware · watch-only. You just sorted them."
        ) +
        '<p class="control-help">Trap: where do you put “hardware wallet” software running on a phone?</p>' +
        '<div class="row v2-slots">' +
        '<button type="button" class="btn secondary" id="v2TrapHot" data-trap="hot">Hot — keys on the phone</button>' +
        '<button type="button" class="btn secondary" id="v2TrapCold" data-trap="cold">Cold — the box said hardware</button>' +
        "</div>" +
        '<p class="control-help" id="v2TrapOut">' +
        (t.trap === "hot"
          ? "Correct. Brand is not the split. Keys on a phone are hot."
          : t.trap === "cold"
            ? "Wrong. Brand is not the split. Try Hot."
            : "") +
        "</p>" +
        pauseBtn("Daily can be hot; savings stay cold", t.trap !== "hot")
      );
    }
    if (step === 2) {
      return quizBank([
        {
          q: "Hot versus cold means:",
          opts: [
            qOk("Whether your keys live on a machine that talks to the internet. The brand on the box is not the split.", "Correct. Daily spend can be hot. Savings stay cold or watch-only."),
            qBad("Whatever the box says “hardware”, even if you typed the words into a laptop.", "Wrong. Keys on an online machine are hot, whatever the box says."),
            qBad("The same as a company holding the keys versus you holding them.", "Wrong. An exchange is them-holding. Hot versus cold is about whether your keys are online.")
          ]
        },
        {
          q: "Hardware-wallet software running on a phone is:",
          opts: [
            qOk("Hot. The keys sit on a phone that goes online.", "Correct. Brand on the store listing is not cold."),
            qBad("Cold, because the listing said hardware.", "Wrong. Keys on a phone are hot."),
            qBad("Watch-only, because it cannot spend.", "Wrong. If the seed is on the phone, it can spend.")
          ]
        },
        {
          q: "Where should large savings live?",
          opts: [
            qOk("Cold keys or watch-only. Not the same phone as coffee money.", "Correct. Different amounts, different objects."),
            qBad("All on one exchange account for simplicity.", "Wrong. Then the company holds the keys."),
            qBad("All on the daily-spend phone so you never lose it.", "Wrong. One stolen phone takes daily and savings.")
          ]
        }
      ]);
    }
    return finishHtml(13);
  }

  function entBits() {
    var b = 0;
    (mem.entEvents || []).forEach(function (e) {
      if (String(e).indexOf("d6:") === 0) b += D6_BITS;
      else if (String(e).indexOf("coin:") === 0) b += 1;
    });
    return b;
  }

  function countEnt(prefix) {
    var n = 0;
    (mem.entEvents || []).forEach(function (e) {
      if (String(e).indexOf(prefix) === 0) n++;
    });
    return n;
  }

  function pushEnt(ev) {
    mem.entEvents = mem.entEvents || [];
    lastEntDelta = String(ev).indexOf("d6:") === 0 ? D6_BITS : 1;
    mem.entEvents.push(ev);
    if (mem.entEvents.length > ENT_PAD_MAX) mem.entEvents.shift();
  }

  function entNeed() {
    return ENT_BITS[mem.entWordCount || 12] || 128;
  }

  function padIsLow() {
    return entBits() + 0.001 < entNeed();
  }

  function entLockRatio() {
    var need = entNeed() || 128;
    return Math.max(0, Math.min(1, entBits() / need));
  }

  function lockHue(ratio) {
    if (ratio == null) return 0;
    var t = Math.max(0, Math.min(1, ratio));
    // Green only when pad meets this word count. 128 bits for 12-word is green;
    // the same 128 for 15–24 stays amber/red until 160/192/224/256.
    if (t >= 0.999) return -90;
    return 155 + (35 - 155) * t;
  }

  function lockFilter(ratio) {
    if (ratio == null) return "";
    return "hue-rotate(" + lockHue(ratio).toFixed(1) + "deg) saturate(1.35)";
  }

  function lockCap(ratio) {
    if (ratio == null) return "Seed strength";
    var n = mem.entWordCount || 12;
    var need = entNeed();
    if (ratio >= 0.999) return "Stronger seed";
    if (entBits() + 0.001 >= 128 && padIsLow()) {
      return "Not enough for " + n + "-word (~" + need + ")";
    }
    if (ratio < 0.35) return "Weak seed";
    return "Building toward " + n + "-word";
  }

  function lockToneClass(ratio) {
    if (ratio == null) return "idle";
    if (ratio >= 0.999) return "ok";
    if (ratio < 0.5) return "low";
    return "mid";
  }

  function lockHtml(kind, phrase) {
    var m = phrase != null ? phrase : mem.mnemonic;
    var checksumFail = phrase == null && mem.bip39Ok === false;
    var ratio = kind === "os" ? (m ? (checksumFail ? 0 : 1) : null) : entLockRatio();
    var id = kind === "os" ? "v2OsLock" : "v2EntLock";
    var filt = lockFilter(ratio);
    return (
      '<figure class="v2-lock ' +
      lockToneClass(ratio) +
      '" id="' +
      id +
      '" data-lock="' +
      kind +
      '"' +
      (phrase != null ? ' data-lock-fixed="1"' : "") +
      ">" +
      '<img class="v2-lock-img" src="../assets/ds/faces/beginner-lock.png" width="640" height="640" alt="Seed strength"' +
      (filt ? ' data-filter="' + filt + '"' : "") +
      " />" +
      "<figcaption>" +
      lockCap(ratio) +
      "</figcaption>" +
      "</figure>"
    );
  }

  function applyDynamicStyles() {
    document.querySelectorAll("[data-w]").forEach(function (el) {
      el.style.width = el.getAttribute("data-w") || "";
    });
    document.querySelectorAll("[data-left]").forEach(function (el) {
      el.style.left = el.getAttribute("data-left") || "";
    });
    document.querySelectorAll("[data-filter]").forEach(function (el) {
      el.style.filter = el.getAttribute("data-filter") || "";
    });
  }

  function applyLockTint() {
    applyDynamicStyles();
    document.querySelectorAll(".v2-lock").forEach(function (el) {
      if (el.getAttribute("data-lock-fixed") === "1") return;
      var kind = el.getAttribute("data-lock");
      if (!kind) return;
      var ratio = kind === "os" ? (mem.mnemonic ? (mem.bip39Ok === false ? 0 : 1) : null) : entLockRatio();
      el.className = "v2-lock " + lockToneClass(ratio);
      var img = el.querySelector("img");
      if (img) img.style.filter = lockFilter(ratio);
      var cap = el.querySelector("figcaption");
      if (cap) cap.textContent = lockCap(ratio);
    });
  }

  function entVerdictText(bits) {
    var n = mem.entWordCount || 12;
    var need = entNeed();
    if (!(mem.entEvents || []).length) return "No rolls yet · 12-word wants 128 · 24-word wants 256";
    if (bits + 0.001 < need) {
      return "TOO LOW for " + n + "-word ENT (needs ~" + need + "). 12-word = 128 · 24-word = 256.";
    }
    if (need < 256) {
      return "enough on paper for " + n + "-word (~" + need + "). 24-word still wants ~256.";
    }
    return "enough on paper for 24-word ENT (~256). Keep going — the total still climbs.";
  }

  function entMetaInner() {
    var bits = entBits();
    var d6n = countEnt("d6:");
    var cn = countEnt("coin:");
    var low = bits + 0.001 < 128;
    var verdict = low ? "TOO LOW" : "enough on paper for 12-word ENT (~128 bits)";
    return (
      (mem.entEvents || []).length +
      " events · ~" +
      Math.round(bits) +
      " bits (d6≈2.58, coin = 1 bit each; simulated, not CSPRNG). " +
      d6n +
      " d6 · " +
      cn +
      " coin. 12-word wants 128 ≈ 50 d6 or 128 flips. 24-word wants 256 ≈ 100 d6 or 256 flips. " +
      verdict
    );
  }

  function entBarMetrics() {
    var bits = entBits();
    var need = entNeed() || 128;
    var fill = Math.min(100, need ? (bits / need) * 100 : 0);
    var t128 = Math.min(100, (128 / need) * 100);
    var t256 = Math.min(100, (256 / need) * 100);
    return {
      bits: bits,
      need: need,
      fill: fill,
      t128: t128,
      t256: t256,
      low: padIsLow()
    };
  }

  function entFaceHtml() {
    var m = entBarMetrics();
    var bits = m.bits;
    var rounded = Math.round(bits);
    var fill = m.fill;
    var t128 = m.t128;
    var t256 = m.t256;
    var low = m.low;
    var delta =
      lastEntDelta > 0
        ? "Last event +" + (lastEntDelta === 1 ? "1" : "2.58") + " bit" + (lastEntDelta === 1 ? "" : "s")
        : "Each d6 ≈ +2.58 bits · each coin = +1 bit";
    return (
      '<div class="v2-ent-face' +
      (low ? " low" : " ok") +
      '" id="v2EntFace" role="status" aria-live="polite">' +
      '<div class="v2-ent-bits-row">' +
      '<span class="v2-ent-tilde">~</span>' +
      '<span class="v2-ent-bits" id="v2EntBits">' +
      rounded +
      "</span>" +
      '<span class="v2-ent-unit">bits</span>' +
      '<span class="v2-ent-verdict" id="v2EntVerdict">' +
      entVerdictText(bits) +
      "</span>" +
      "</div>" +
      '<div class="v2-ent-bar" id="v2EntBar" aria-hidden="true">' +
      '<div class="v2-ent-bar-fill" id="v2EntFill" data-w="' +
      fill.toFixed(2) +
      '%"></div>' +
      '<span class="v2-ent-tick t128" id="v2EntTick128" data-left="' +
      t128.toFixed(2) +
      '%" title="128 bits · 12-word"></span>' +
      '<span class="v2-ent-tick t256" id="v2EntTick256" data-left="' +
      t256.toFixed(2) +
      '%" title="256 bits · 24-word"></span>' +
      "</div>" +
      '<p class="v2-ent-scale" id="v2EntScale">' +
      delta +
      " · bar fills for <strong>this</strong> word count (12→128 · 15→160 · 18→192 · 21→224 · 24→256). Markers 128 and 256.</p>" +
      "</div>"
    );
  }

  function refreshEntDom() {
    var m = entBarMetrics();
    var bits = m.bits;
    var rounded = Math.round(bits);
    var fill = m.fill;
    var t128 = m.t128;
    var t256 = m.t256;
    var low = m.low;
    var face = $("v2EntFace");
    if (face) {
      face.classList.toggle("low", low);
      face.classList.toggle("ok", !low);
    }
    if ($("v2EntBits")) $("v2EntBits").textContent = String(rounded);
    if ($("v2EntVerdict")) $("v2EntVerdict").textContent = entVerdictText(bits);
    if ($("v2EntFill")) $("v2EntFill").style.width = fill.toFixed(2) + "%";
    if ($("v2EntTick128")) $("v2EntTick128").style.left = t128.toFixed(2) + "%";
    if ($("v2EntTick256")) $("v2EntTick256").style.left = t256.toFixed(2) + "%";
    if ($("v2EntScale")) {
      var delta =
        lastEntDelta > 0
          ? "Last event +" + (lastEntDelta === 1 ? "1" : "2.58") + " bit" + (lastEntDelta === 1 ? "" : "s")
          : "Each d6 ≈ +2.58 bits · each coin = +1 bit";
      $("v2EntScale").innerHTML =
        delta +
        " · bar fills for <strong>this</strong> word count (12→128 · 15→160 · 18→192 · 21→224 · 24→256). Markers 128 and 256.";
    }
    var meta = $("v2EntMeta");
    if (meta) meta.textContent = entMetaInner();
    var log = $("v2EntLog");
    if (log) log.textContent = (mem.entEvents || []).length ? mem.entEvents.join(" ") : "—";
    var pause = $("v2Pause");
    if (pause && current.id === 14 && current.step === 0 && countEnt("d6:") >= 3) pause.disabled = false;
    if (pause && current.id === 14 && current.step === 2 && !padIsLow()) pause.disabled = false;
    applyLockTint();
    var suff = $("v2EntSuff");
    if (suff) {
      suff.className = "v2-ent-suff " + (padIsLow() ? "low" : "ok");
      suff.textContent = entSuffText();
    }
  }

  function entSuffText() {
    var bits = Math.round(entBits());
    var need = entNeed();
    var n = mem.entWordCount || 12;
    if (!(mem.entEvents || []).length) {
      return "Roll first. Then generate " + n + " words. The indicator turns green only when the pad meets ~" + need + " bits.";
    }
    if (padIsLow()) {
      return (
        "TOO LOW — pad ~" +
        bits +
        " bits vs " +
        need +
        " wanted for " +
        n +
        " words. Keep rolling, then generate again. A " +
        n +
        "-word phrase can still look complete."
      );
    }
    return (
      "Sufficient on paper — pad ~" +
      bits +
      " bits meets " +
      n +
      "-word ENT (" +
      need +
      "). Still simulated Math.random. Do not fund."
    );
  }

  function entSuffHtml() {
    return (
      '<p class="v2-ent-suff ' +
      (padIsLow() ? "low" : "ok") +
      '" id="v2EntSuff" role="status" aria-live="polite">' +
      entSuffText() +
      "</p>"
    );
  }

  function entMintBarHtml() {
    var n = mem.entWordCount || 12;
    return (
      '<div class="row v2-gen-bar v2-ent-mintbar">' +
      '<div class="v2-ent-mint-group">' +
      wordCountSelectHtml("v2EntWc", n) +
      '<button type="button" class="btn" id="v2EntMint">Build ' +
      n +
      " practice words from this pad</button>" +
      "</div>" +
      "</div>" +
      entSuffHtml() +
      '<p class="control-help" id="v2EntMintNote">' +
      (mem.entMnemonic
        ? (padIsLow() ? "TOO LOW — " : "") +
          mem.entMnemonic.trim().split(/\s+/).length +
          " practice words from the pad. Do not fund."
        : "Pick 12–24, generate from the roll log, then keep rolling until the indicator is sufficient.") +
      "</p>" +
      '<div id="v2EntWords">' +
      (mem.entMnemonic ? wordGridHtml(mem.entMnemonic) : "") +
      "</div>" +
      '<div class="row row-wrap mt-md">' +
      '<button type="button" class="btn secondary" id="v2EntToLab" title="Optional: paste practice words into First wallet for more demos">Optional: put practice words on First wallet</button>' +
      "</div>" +
      '<p class="control-help" id="v2EntToLabNote">For a proper random demo phrase, use First wallet → Generate (OS CSPRNG) instead of this pad.</p>'
    );
  }

  function entDieHtml() {
    return (
      '<figure class="v2-ent-die" id="v2EntDie">' +
      '<img id="v2EntDice" src="../assets/ds/faces/beginner-dice.png" width="640" height="640" alt="Randomness (entropy) — six-sided die" />' +
      "<figcaption>Randomness (entropy)</figcaption>" +
      "</figure>"
    );
  }

  function ppKeyHtml(figId) {
    return (
      '<figure class="v2-pp-key" id="' +
      (figId || "v2PpKey") +
      '">' +
      '<img class="v2-pp-key-img" src="../assets/ds/faces/beginner-key.png" width="640" height="640" alt="Something you know — optional passphrase" />' +
      "<figcaption>Something you know</figcaption>" +
      "</figure>"
    );
  }

  async function refreshPpExample() {
    var words = ["correct", "horse", "battery", "staple"];
    try {
      if (window.BIP39Lab && typeof BIP39Lab.generateMnemonic === "function") {
        var m = await BIP39Lab.generateMnemonic(12);
        var w = String(m || "").split(/\s+/).filter(Boolean);
        if (w.length >= 4) words = w.slice(0, 4);
      }
    } catch (e) { /* keep fallback */ }
    mem.ppExample = words.join("-");
    return mem.ppExample;
  }

  async function ensurePpExample() {
    if (mem.ppExample) return mem.ppExample;
    return refreshPpExample();
  }

  function ppExampleHtml() {
    return (
      '<div class="v2-pp-ex">' +
      '<p class="v2-pp-copy">Optional extra secret. Store it apart from the numbered card.</p>' +
      '<div class="v2-pp-ex-row">' +
      '<span class="v2-pp-copy">Example</span>' +
      '<code id="v2PpEx">' +
      attrEsc(mem.ppExample || "") +
      "</code>" +
      '<button type="button" class="btn secondary btn-sm" id="v2PpExGen">Make another example</button>' +
      "</div>" +
      '<p class="v2-pp-copy">Practice only. Do not reuse this on a funded wallet.</p>' +
      "</div>"
    );
  }

  function ppKeyHeroHtml(inner, figId) {
    return (
      '<div class="v2-pp-hero">' +
      ppKeyHtml(figId) +
      '<div class="v2-pp-hero-body">' +
      inner +
      "</div></div>"
    );
  }

  function entHeroHtml(opts) {
    opts = opts || {};
    return (
      '<div class="v2-ent-hero' +
      (opts.key ? " v2-ent-hero-eq" : "") +
      '">' +
      entDieHtml() +
      entFaceHtml() +
      lockHtml("pad") +
      (opts.key ? ppKeyHtml(opts.keyId || "v2PpKey") : "") +
      "</div>"
    );
  }

  function entButtonsHtml(heroOpts) {
    return (
      entHeroHtml(heroOpts) +
      '<div class="row v2-gen-bar">' +
      '<div class="v2-gen-left">' +
      '<button type="button" class="btn" id="v2Dice">Roll d6 (simulated)</button>' +
      '<button type="button" class="btn secondary" id="v2Dice10" title="Ten simulated d6 at once — practice only">+10 d6 (fast)</button>' +
      '<button type="button" class="btn secondary" id="v2Coin">Flip coin (simulated)</button>' +
      "</div></div>" +
      '<pre class="out" id="v2EntLog">' +
      ((mem.entEvents || []).length ? mem.entEvents.join(" ") : "—") +
      "</pre>" +
      '<p class="control-help" id="v2EntMeta">' +
      entMetaInner() +
      "</p>"
    );
  }

  async function uc14(step) {
    if (step === 0) {
      var few = countEnt("d6:") >= 3;
      return pad(
        "<h2>A few dice rolls</h2>" +
        doDont(
          "Roll a few simulated dice. Read TOO LOW. You can still get a full-looking phrase later.",
          "Do not treat three rolls as a wallet. Never type funded words into an online bip39 tool. These buttons are a classroom demo, not a real dice ceremony."
        ) +
        desc(
          "A short pad can still print words. Word count is not enough. How many rolls you need comes after you have seen TOO LOW."
        ) +
        callout("done", "Word count is not entropy", "You can print 12 or 24 words from a short pad. That does not mean you had 128 or 256 bits.") +
        entButtonsHtml() +
        pauseBtn("Next: see why the words are still weak", !few)
      );
    }
    if (step === 1) {
      return pad(
        "<h2>Words from a short pad</h2>" +
        doDont(
          "Pick 12 to 24 words, generate from the roll log, and read TOO LOW next to a complete-looking phrase.",
          "Do not fund these words. Do not paste them into an online Ian Coleman / bip39 website. A 24-word phrase can still be weak if the pad is short."
        ) +
        desc(
          "The lab hashes the roll log and turns that hash into BIP-39 words so you can see a phrase. That is not the same as having real entropy. 12 words want 128 bits; 24 words want 256 bits. If the estimate is TOO LOW, an attacker has a smaller guess space than a proper wallet of that length."
        ) +
        entButtonsHtml() +
        entMintBarHtml() +
        pauseBtn("Next: how many rolls for twelve words", !mem.entMnemonic)
      );
    }
    if (step === 2) {
      return pad(
        "<h2>Roll until the pad is enough</h2>" +
        doDont(
          "Keep rolling (use +10) and generate again until the indicator is sufficient for the length you picked. Flip a coin to see 1 bit each.",
          "Do not treat a coin as an easy 24-word wallet. One flip is one bit. 24 words want about 256 flips."
        ) +
        desc(
          "Without a cryptographically strong generator (Lab Generate uses the OS), you practise rolling until the pad estimate meets the phrase. ~50 d6 ≈ 128 bits (12-word). ~100 d6 ≈ 256 bits (24-word). Coin = 1 bit. These buttons stay simulated. Never fund pad words."
        ) +
        callout("done", "Coin is 1 bit", "128 flips for 12-word. 256 flips for 24-word. Dice reach it faster. Brand of RNG theatre does not skip the bits.") +
        entButtonsHtml() +
        entMintBarHtml() +
        pauseBtn("The indicator is sufficient for this length", padIsLow())
      );
    }
    if (step === 3) {
      return pad(
        "<h2>Offline verify storyboard</h2>" +
        doDont(
          "Dice rolls on paper → air-gapped device (SeedSigner-shaped) shows a fingerprint → cross-check the same rolls on an offline-saved bip39 tool.",
          "Never type funded words into an online bip39 website. This lab is an offline classroom. Practice phrase only."
        ) +
        desc(
          "Real dice ceremonies often mint on a device that never needs a browser, then verify with a second tool that you saved offline. Brand names change. The job does not: weak-pad indicator first, then verify without putting a funded phrase on the public web."
        ) +
        faceWrapHtml(
          "assets/uc14-atom-coin-tedious.svg",
          "Verify offline",
          teachBox(
            "Classroom — SeedSigner-shaped + offline verify",
            classLines(
              "Write the rolls on paper. A device can turn those rolls into words and show a <strong>fingerprint</strong> of the seed.",
              "Cross-check the same rolls in an <strong>offline-saved</strong> Ian Coleman–style bip39 page (or another offline tool). Match fingerprint / words.",
              "Discard the seed from the device when the lesson ends. Unplug clears. Do not fund the practice phrase.",
              "Do / Do-not: never type a funded phrase into an online bip39 tool. Lab = offline classroom."
            ),
            "v2Uc14VerifyTeach"
          )
        ) +
        '<div class="v2-storyboard" id="v2Uc14Story">' +
        "<ol>" +
        "<li><strong>Roll</strong> — paper log (casino-grade optional).</li>" +
        "<li><strong>Mint on device</strong> — SeedSigner-shaped dice seed create; read fingerprint.</li>" +
        "<li><strong>Verify offline</strong> — same rolls in offline-saved bip39 tool.</li>" +
        "<li><strong>Wall</strong> — funded words never go into an online website.</li>" +
        "</ol></div>" +
        '<label class="check"><input type="checkbox" id="v2Uc14OfflineAck"/> I will not type funded words into an online bip39 tool</label>' +
        pauseBtn("Next: quiz", true)
      );
    }
    if (step === 4) {
      return quizBank([
        {
          q: "A few dice rolls that still print 12 or 24 recovery words mean:",
          opts: [
            { k: "ok", t: "The pad can still be too weak. Having 12 or 24 words does not prove you rolled enough.", okwhy: "Correct. Twelve words want about 50 dice. Twenty-four want about 100." },
            { k: "bad", t: "Twenty-four words always means enough randomness.", why: "Wrong. The list can look complete while the pad is still too weak." },
            { k: "bad", t: "Three coin flips are enough because each flip is huge.", why: "Wrong. Each coin flip is one bit." }
          ]
        },
        {
          q: "You reached enough for 12 words (green), then switched the dropdown to 24. The lock should:",
          opts: [
            { k: "ok", t: "Go back toward red until you have rolled enough for 24 words.", okwhy: "Correct. Green is for this length. Twenty-four words want about twice the pad." },
            { k: "bad", t: "Stay green because you already have twelve words.", why: "Wrong. Word count is not the same as enough rolls." },
            { k: "bad", t: "Jump to enough automatically.", why: "Wrong. Changing the dropdown does not add dice. Keep rolling." }
          ]
        },
        {
          q: "About how many six-sided dice rolls reach enough for 12 words?",
          opts: [
            { k: "ok", t: "About 50 rolls.", okwhy: "Correct. A coin would need about 128 flips for the same job." },
            { k: "bad", t: "Three rolls, because the list always prints 12 words.", why: "Wrong. Three rolls still print words and stay too weak." },
            { k: "bad", t: "One roll, because a die has six faces.", why: "Wrong. Six faces is only a little randomness, not enough for 12 words." }
          ]
        },
        {
          q: "A coin flip on this pad is:",
          opts: [
            { k: "ok", t: "One bit. You would need about 128 flips for 12 words, or 256 for 24.", okwhy: "Correct. A coin is the slow path. Dice reach the same strength faster." },
            { k: "bad", t: "Huge — three flips make a wallet.", why: "Wrong. One flip is one bit." },
            { k: "bad", t: "The same as the Lab Generate button, which uses the operating system.", why: "Wrong. These pad buttons are a classroom estimate. Lab Generate uses the operating system." }
          ]
        },
        {
          q: "If the pad is too weak, a complete-looking phrase is:",
          opts: [
            { k: "ok", t: "Still weak. An attacker has fewer guesses than a well-rolled phrase.", okwhy: "Correct. A short roll log can still print twelve words. That does not make it strong." },
            { k: "bad", t: "Safe to fund because the checksum passed.", why: "Wrong. Checksum only checks the format. It does not add missing rolls." },
            { k: "bad", t: "As strong as Lab Generate because both show 12 words.", why: "Wrong. Lab Generate uses the operating system. The pad is a classroom estimate." }
          ]
        },
        {
          q: "You want to verify dice rolls. What is the lab rule?",
          opts: [
            { k: "ok", t: "Use an offline-saved tool. Never type funded words into an online bip39 website.", okwhy: "Correct. Lab is an offline classroom. Online tools are a leak surface for funded phrases." },
            { k: "bad", t: "Paste the funded phrase into any popular online bip39 page for a quick check.", why: "Wrong. Funded words must not go into online bip39 tools." },
            { k: "bad", t: "Skip verify because twelve words always means enough randomness.", why: "Wrong. Word count is not entropy." }
          ]
        }
      ]);
    }
    return finishHtml(14);
  }

  function charsetPoolSize(pp) {
    var pool = 0;
    if (/[a-z]/.test(pp)) pool += 26;
    if (/[A-Z]/.test(pp)) pool += 26;
    if (/[0-9]/.test(pp)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(pp)) pool += 33;
    return Math.max(pool, 2);
  }

  function estimatePassphraseBits(pp) {
    if (!pp) return null;
    var n = pp.length;
    if (!n) return null;
    var counts = Object.create(null);
    var i;
    for (i = 0; i < n; i++) counts[pp[i]] = (counts[pp[i]] || 0) + 1;
    var h = 0;
    Object.keys(counts).forEach(function (k) {
      var p = counts[k] / n;
      h -= p * (Math.log(p) / Math.LN2);
    });
    var charsetBits = (Math.log(charsetPoolSize(pp)) / Math.LN2) * n;
    return Math.min(h * n, charsetBits, 256);
  }

  function ppTier(bits) {
    if (bits == null) return "empty";
    if (bits < 40) return "weak";
    if (bits < 80) return "fair";
    return "stronger";
  }

  function ppBitsLabel(pp) {
    var est = estimatePassphraseBits(pp);
    if (est == null) return "Empty — 0 extra bits (not the 512-bit PBKDF2 seed size)";
    var shown = est < 0.5 ? "<1" : String(Math.round(est));
    return "~" + shown + " bits · " + ppTier(est) + " (estimate only)";
  }

  function ppEstClass(pp) {
    if (!pp) return "v2-pp-est-empty";
    return "v2-pp-est-" + ppTier(estimatePassphraseBits(pp));
  }

  function paintPpEst(el, pp) {
    if (!el) return;
    el.className = "v2-pp-est " + ppEstClass(pp);
    el.textContent = pp ? ppBitsLabel(pp) : "(empty)";
  }

  function paintPpBar(id, pp) {
    var bar = $(id);
    if (!bar) return;
    var est = estimatePassphraseBits(pp);
    var raw = est == null ? "empty" : ppTier(est);
    var tier = raw === "stronger" ? "strong" : raw;
    var pct = est == null ? 0 : Math.min(100, Math.round((est / 128) * 100));
    bar.style.width = pct + "%";
    bar.setAttribute("aria-valuenow", String(Math.round(est || 0)));
    bar.className = "pp-strength-bar-fill pp-tier-" + tier;
  }

  function paintPpChars(el, pp) {
    if (!el) return;
    el.textContent = pp ? pp.length + " chars" : "0 chars";
  }

  function paintCmpEstimates() {
    var aEl = $("ppA");
    var bEl = $("ppB");
    if (!aEl && !bEl) return;
    var a = (aEl && aEl.value) || "";
    var b = (bEl && bEl.value) || "";
    paintPpChars($("v2PpCharsA"), a);
    paintPpChars($("v2PpCharsB"), b);
    paintPpEst($("v2PpEstA"), a);
    paintPpEst($("v2PpEstB"), b);
    paintPpBar("v2PpBarA", a);
    paintPpBar("v2PpBarB", b);
  }

  async function paintCmpAddresses() {
    if (!$("v2CmpTable") || !mem.mnemonic || !window.BIP39Lab) return;
    var seq = (mem.cmpSeq = (mem.cmpSeq || 0) + 1);
    var a = ($("ppA") && $("ppA").value) || "";
    var b = ($("ppB") && $("ppB").value) || "";
    ["v2CmpAddrA", "v2CmpAddrB"].forEach(function (id) {
      if ($(id)) $(id).textContent = "…";
    });
    var ra = await BIP39Lab.deriveAddresses(mem.mnemonic, a, { network: "test", count: 1 });
    var rb = await BIP39Lab.deriveAddresses(mem.mnemonic, b, { network: "test", count: 1 });
    if (seq !== mem.cmpSeq) return;
    var addrA = ra.rows[0].bip84_p2wpkh;
    var addrB = rb.rows[0].bip84_p2wpkh;
    var same = addrA === addrB;
    if ($("v2CmpAddrA")) $("v2CmpAddrA").textContent = addrA;
    if ($("v2CmpAddrB")) $("v2CmpAddrB").textContent = addrB;
    var verdict;
    if (same) {
      verdict = "Same receive address. A and B match — one vault.";
    } else {
      verdict = "Diverged — two wallets. Same words, different passphrases, different addresses.";
    }
    var vEl = $("v2CmpVerdict");
    if (vEl) {
      vEl.className = "v2-verdict " + (same ? "same" : "split");
      vEl.textContent = verdict;
    }
    var pause = $("v2Pause");
    if (pause && !same) pause.disabled = false;
  }

  function scheduleCmpAddresses() {
    paintCmpEstimates();
    if (mem.cmpTimer) clearTimeout(mem.cmpTimer);
    mem.cmpTimer = setTimeout(function () {
      paintCmpAddresses();
    }, 120);
  }

  function entStackHtml() {
    var bits = Math.round(entBits());
    var n = mem.entWordCount || 12;
    var need = entNeed();
    var low = padIsLow();
    var pp = mem.entPp || "";
    var pest = estimatePassphraseBits(pp);
    var whole = low
      ? "Whole picture: pad is still TOO LOW. A longer passphrase does not fix a short pad."
      : pest == null
        ? "Whole picture: pad meets " + n + "-word ENT on paper. Empty passphrase adds no extra secret."
        : "Whole picture: pad meets " +
          n +
          "-word on paper; passphrase is an extra vault secret (~" +
          (pest < 0.5 ? "<1" : Math.round(pest)) +
          " bits estimate). Still do not fund.";
    return (
      '<table class="v2-ent-stack" id="v2EntStack">' +
      "<colgroup><col class=\"v2-ent-stack-c1\" /><col class=\"v2-ent-stack-c2\" /></colgroup>" +
      "<tr><th>Layer</th><th>Estimate</th></tr>" +
      "<tr><td>Dice / coin pad</td><td id=\"v2StackPad\">~" +
      bits +
      " bits" +
      (low ? ' <strong class="v2-ent-stack-low">TOO LOW</strong>' : ' <strong class="v2-ent-stack-ok">meets ' + n + "-word</strong>") +
      "</td></tr>" +
      "<tr><td>" +
      n +
      "-word BIP-39 wants</td><td id=\"v2StackNeed\">" +
      need +
      " bits (12→128 · 24→256)</td></tr>" +
      "<tr><td>Passphrase (25th)</td><td id=\"v2StackPp\">" +
      ppBitsLabel(pp) +
      "</td></tr>" +
      '<tr><td colspan="2" id="v2StackWhole">' +
      whole +
      "</td></tr>" +
      "</table>"
    );
  }

  function refreshEntStack() {
    if (!$("v2EntStack")) return;
    var bits = Math.round(entBits());
    var n = mem.entWordCount || 12;
    var need = entNeed();
    var low = padIsLow();
    var pp = mem.entPp || "";
    var pest = estimatePassphraseBits(pp);
    if ($("v2StackPad")) {
      $("v2StackPad").innerHTML =
        "~" +
        bits +
        " bits" +
        (low
          ? ' <strong class="v2-ent-stack-low">TOO LOW</strong>'
          : ' <strong class="v2-ent-stack-ok">meets ' + n + "-word</strong>");
    }
    if ($("v2StackNeed")) {
      $("v2StackNeed").textContent = need + " bits (12→128 · 24→256)";
    }
    if ($("v2StackPp")) $("v2StackPp").textContent = ppBitsLabel(pp);
    if ($("v2StackWhole")) {
      $("v2StackWhole").textContent = low
        ? "Whole picture: pad is still TOO LOW. A longer passphrase does not fix a short pad."
        : pest == null
          ? "Whole picture: pad meets " + n + "-word ENT on paper. Empty passphrase adds no extra secret."
          : "Whole picture: pad meets " +
            n +
            "-word on paper; passphrase is an extra vault secret (~" +
            (pest < 0.5 ? "<1" : Math.round(pest)) +
            " bits estimate). Still do not fund.";
    }
  }

  async function uc15(step) {
    if (step === 0) {
      return pad(
        "<h2>Same pad, then a passphrase</h2>" +
        doDont(
          "Bring the UC14 pad forward. Roll and generate 12–24 until you remember the indicator.",
          "Do not add a passphrase to paper over a TOO LOW pad."
        ) +
        desc(
          "This track stacks three numbers: pad bits from dice or coin, BIP-39 ENT for the word count you pick, and a teaching estimate of the optional 25th word. They are not one magic total. The pad is the source."
        ) +
        faceClusterHtml(
          "assets/uc15-face-two-vaults.svg",
          "Same words, extra door",
          "Classroom — pad first",
          [
            "First the dice or coin pad (how mixed the rolls are), then how many BIP-39 words, then an optional extra secret.",
            "A long extra secret does not fix a pad that is TOO LOW.",
            "Watch the lock and the bit count below. Those tell you if the pad is enough."
          ],
          "v2Uc15"
        ) +
        entButtonsHtml({ key: true, keyId: "v2PpKeyUc15Start" }) +
        entMintBarHtml() +
        pauseBtn("Next: add a 25th word", !mem.entMnemonic)
      );
    }
    if (step === 1) {
      return pad(
        "<h2>Add a passphrase of a different length</h2>" +
        doDont(
          "Type a short passphrase, then a longer one. Watch weak / fair / stronger next to the pad.",
          "Do not treat a long passphrase as extra dice. Forgotten PP still loses that vault."
        ) +
        desc(
          "Same recovery words + a different passphrase = a different wallet. The Lab estimate uses character mix and length (capped, teaching-only). PBKDF2 always outputs 512 bits — that is not “your passphrase has 512 bits of entropy.”"
        ) +
        entHeroHtml() +
        '<div class="v2-uc15-split" id="v2Uc15Split">' +
        '<div class="v2-uc15-pp">' +
        '<div class="v2-pp-head">' +
        '<span class="v2-pp-chars" id="v2EntPpCount">' +
        (mem.entPp ? mem.entPp.length : 0) +
        " / 128</span>" +
        "</div>" +
        ppKeyHeroHtml(
          '<label class="field" for="v2EntPp"><span class="label-row">Practice passphrase (up to 128 characters)</span>' +
          '<textarea id="v2EntPp" rows="3" maxlength="128" autocomplete="off" spellcheck="false" placeholder="try 1 character, then a longer phrase (64+ is fine)">' +
          attrEsc(mem.entPp) +
          "</textarea></label>" +
          '<p class="control-help" id="v2EntPpHint">Try a single letter (weak), then several mixed characters (fair / stronger). Length can go past 64.</p>',
          "v2PpKeyUc15"
        ) +
        "</div>" +
        '<div class="v2-uc15-stack">' +
        entStackHtml() +
        "</div></div>" +
        pauseBtn("I saw length change the extra secret", !(mem.entPp && mem.entPp.length))
      );
    }
    if (step === 2) {
      return quizBank([
        {
          q: "A long extra secret on a TOO LOW dice pad means:",
          opts: [
            qOk("The dice pad is still too weak. The extra secret does not replace rolling more dice.", "Correct. Twelve words want about 128 bits of pad. Twenty-four want about 256. The extra secret is another vault secret, not extra dice."),
            qBad("Add the extra-secret estimate to the pad and you now have a 24-word wallet.", "Wrong. A short pad stays a short pad. You do not add the two estimates together."),
            qBad("The computer always stretches the pad to 512 bits, so few rolls are fine.", "Wrong. That 512 number is the size of the output file, not how random your few rolls were.")
          ]
        },
        {
          q: "Which number is the source of the words?",
          opts: [
            qOk("The dice or coin pad. Roll until it meets 12-word (~128) or 24-word (~256).", "Correct. The pad is first."),
            qBad("The extra secret length. Longer extra means you can stop rolling.", "Wrong. Extra secret is another vault, not extra dice."),
            qBad("The lock picture, even if the pad is still TOO LOW.", "Wrong. The lock follows the pad bits.")
          ]
        },
        {
          q: "Same words plus a different extra secret make:",
          opts: [
            qOk("A different vault. Forget the extra and that vault is gone.", "Correct. Same lesson as the hidden 25th word."),
            qBad("The same vault with a PIN.", "Wrong. It is not a PIN on one wallet."),
            qBad("A stronger pad so TOO LOW becomes OK.", "Wrong. Extra secret does not fix a short pad.")
          ]
        }
      ]);
    }
    return finishHtml(15);
  }

  function attrEsc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");
  }

  function wordCountSelectHtml(selectId, nForce) {
    var n = nForce || mem.wordCount || 12;
    var id = selectId || "v2WordCount";
    var opts = [12, 15, 18, 21, 24]
      .map(function (v) {
        return '<option value="' + v + '"' + (v === n ? " selected" : "") + ">" + v + "</option>";
      })
      .join("");
    return (
      '<label class="field" for="' +
      id +
      '"><span class="label-row">Word count</span>' +
      '<select id="' +
      id +
      '">' +
      opts +
      "</select></label>"
    );
  }

  function inlineI(title, body) {
    return (
      '<span class="help-tip help-tip-safety">' +
      '<button type="button" class="help-tip-btn" aria-label="' +
      attrEsc(title) +
      '">i</button>' +
      '<span class="help-tip-panel" hidden><strong>' +
      escapeHtml(title) +
      "</strong> " +
      body +
      "</span></span>"
    );
  }

  function iBip39() {
    return inlineI(
      "BIP-39",
      "The usual Bitcoin backup recipe: random bits become 12 to 24 dictionary words. A last-word check catches typos. Trezor, Ledger, and most apps use this. English words alone are not enough — Electrum can use the same dictionary with a different recipe."
    );
  }

  function iSlip39() {
    return inlineI(
      "SLIP-39",
      "Backup as several lists of words on paper. You need enough lists (for example any 2 of 3) to rebuild one secret. A different word list than BIP-39. Not the hex pieces on the Shamir pad. This tab is practice, not Trezor Suite."
    );
  }

  function iPsbt() {
    return inlineI(
      "PSBT",
      "A half-built bitcoin payment you can pass around without the seed. Hot software can build it. A cold device signs later. This page only looks. It never signs and never broadcasts."
    );
  }

  function termI(id) {
    var t = window.Bip39Glossary && Bip39Glossary.byId && Bip39Glossary.byId[id];
    var title = (t && t.title) || id;
    var short = (t && t.short) || "";
    var body = (t && t.body) || "";
    return (
      '<span class="help-tip help-tip-safety" data-term="' +
      id +
      '">' +
      '<button type="button" class="help-tip-btn" aria-label="About ' +
      attrEsc(title) +
      '">i</button>' +
      '<span class="help-tip-panel" hidden><strong>' +
      escapeHtml(title) +
      "</strong>" +
      (short ? " — " + escapeHtml(short) : "") +
      ". " +
      (body
        ? '<span class="control-help d-block mt-sm">' +
          escapeHtml(body) +
          "</span>"
        : "") +
      "</span></span>"
    );
  }

  function mnemonicHelpHtml(inline) {
    var tag = inline ? "span" : "p";
    return (
      "<" +
      tag +
      ' class="label-row' +
      (inline ? " v2-mn-inline" : "") +
      '" id="v2MnemonicLine">English words only. Practice only. ' +
      '<span class="help-tip action-hover" id="wrapMnemonicI">' +
      '<button type="button" class="help-tip-btn" aria-label="About the BIP-39 mnemonic">i</button>' +
      '<span class="help-tip-panel action-hover-panel" id="overlayMnemonic" hidden>' +
      "<strong>BIP-39 mnemonic (English words only)</strong>. " +
      '<span class="control-help d-block mt-sm">' +
      "These are practice English words (12 to 24) from the BIP-39 dictionary. A checksum is a small extra check so a typo gets caught. " +
      "Practice only — not a funded wallet. " +
      '<a href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki" target="_blank" rel="noopener noreferrer">BIP-39 spec</a>.' +
      "</span></span></span></" +
      tag +
      ">"
    );
  }

  function desc(text, id) {
    return (
      '<p class="control-help v2-step-desc"' +
      (id ? ' id="' + id + '"' : "") +
      ">" +
      text +
      "</p>"
    );
  }

  function generateExplainerHtml() {
    return (
      '<p class="control-help v2-step-desc" id="v2GenHelp">' +
      "The Generate button asks this computer for a secret mix of random bits, then turns that mix into practice English words. " +
      "Practice only — not real money. Nothing is sent to the internet." +
      "</p>"
    );
  }

  function currentNet() {
    return mem.network === "main" ? "main" : "test";
  }

  function netSelectHtml() {
    var net = currentNet();
    return (
      '<label class="v2-net" for="v2Net">Network' +
      '<select id="v2Net" aria-label="Bitcoin network">' +
      '<option value="test"' +
      (net === "test" ? " selected" : "") +
      ">Test · tb1…</option>" +
      '<option value="main"' +
      (net === "main" ? " selected" : "") +
      ">Mainnet · bc1…</option>" +
      "</select></label>"
    );
  }

  async function deriveNow() {
    if (!mem.mnemonic || !window.BIP39Lab) return;
    if (mem.bip39Ok === false) {
      var wrapBad = $("v2AddrWrap");
      if (wrapBad) {
        wrapBad.innerHTML =
          '<p class="msg-bad">Checksum failed. These words are for looking at the card only. Generate a valid list to show receive addresses.</p>';
        wrapBad.classList.remove("v2-hidden");
      }
      return;
    }
    var r = await BIP39Lab.deriveAddresses(mem.mnemonic, "", {
      network: currentNet(),
      count: 5,
      account: 0,
      change: 0
    });
    mem.lastRows = r.rows || [];
    var wrap = $("v2AddrWrap");
    if (wrap) {
      wrap.innerHTML = addrHtml();
      wrap.classList.remove("v2-hidden");
      wireCopyQr(wrap);
    }
    var pipe = $("v2Pipe");
    if (pipe) {
      var seedSt = pipe.querySelector('[data-pipe="seed"]');
      var addrSt = pipe.querySelector('[data-pipe="addr"]');
      if (seedSt) seedSt.classList.add("hi");
      if (addrSt) addrSt.classList.add("hi");
    }
  }

  function pipeHtml(litWords, litSeed, litAddr) {
    function st(id, title, detail, on) {
      return (
        '<div class="st' +
        (on ? " hi" : "") +
        '" data-pipe="' +
        id +
        '"><span class="k">' +
        title +
        '</span><span class="d">' +
        detail +
        "</span></div>"
      );
    }
    return (
      '<div class="v2-pipe" id="v2Pipe" aria-label="Words to seed to address">' +
      st("words", "words", "Numbered backup card", !!litWords) +
      '<span class="arr" aria-hidden="true">→</span>' +
      st("seed", "hidden number", "Words stretched into a hidden number (not the address)", !!litSeed) +
      '<span class="arr" aria-hidden="true">→</span>' +
      st("addr", "address", "Receive string from that seed", !!litAddr) +
      "</div>"
    );
  }

  /* UC design: web/v2/uc-design.md — 3-line classroom, . (i) after the term, entropy after a real list. */
  function classLines(a, b, c) {
    return [a, b, c].filter(function (s) { return !!s; }).join("<br>");
  }
  function teachBox(title, body, id) {
    return (
      '<div class="v2-callout done"' +
      (id ? ' id="' + id + '"' : "") +
      "><strong>" +
      title +
      "</strong>" +
      body +
      "</div>"
    );
  }
  function callout(kind, title, body) {
    return (
      '<div class="v2-callout ' +
      kind +
      '"><strong>' +
      title +
      "</strong>" +
      body +
      "</div>"
    );
  }
  function doDont(doBody, dontBody, wrapId) {
    return (
      '<div class="v2-donot"' +
      (wrapId ? ' id="' + wrapId + '"' : "") +
      ">" +
      '<div class="v2-callout is do"><strong>Do</strong>' +
      doBody +
      "</div>" +
      '<div class="v2-callout isnt dont"><strong>Do not</strong>' +
      dontBody +
      "</div>" +
      "</div>"
    );
  }
  function pad(inner) {
    return '<div class="card v2-pad">' + inner + "</div>";
  }
  function pauseBtn(label, disabled) {
    return '<div class="row mt-lg"><button type="button" class="btn" id="v2Pause"' +
      (disabled ? " disabled" : "") + ">" + label + "</button></div>";
  }
  function quizOptBtn(o, i, qi) {
    var extra = "";
    if (o.id) extra += ' id="' + o.id + '"';
    if (qi != null) extra += ' data-qi="' + qi + '"';
    return (
      '<button type="button" class="btn secondary" data-quiz="' +
      o.k +
      '"' +
      extra +
      ">" +
      (i + 1) +
      " · " +
      o.t +
      '<span class="v2-quiz-why" hidden>' +
      (o.k === "ok" ? o.okwhy || "Correct." : o.why || "Wrong. That is not what this track teaches.") +
      "</span></button>"
    );
  }

  function quiz(q, opts) {
    return pad(
      "<h2>Quiz</h2><p>" +
        q +
        "</p><div class=\"quiz-opts\">" +
        shuffleQuizOpts(opts)
          .map(function (o, i) {
            return quizOptBtn(o, i);
          })
          .join("") +
        '</div><div id="v2QuizMsg"></div>' +
        pauseBtn("Continue", true)
    );
  }

  function pathPurposeNow() {
    var p = mem.pathPurpose | 0;
    return p === 86 || p === 49 || p === 44 ? p : 84;
  }

  function pathRowField(purpose) {
    if (purpose === 86) return "bip86_p2tr";
    if (purpose === 49) return "bip49_p2sh_p2wpkh";
    if (purpose === 44) return "bip44_p2pkh";
    return "bip84_p2wpkh";
  }

  function pathPurposeTabsHtml() {
    var cur = pathPurposeNow();
    var items = [
      [86, "BIP86 · Taproot"],
      [84, "BIP84 · native"],
      [49, "BIP49 · nested"],
      [44, "BIP44 · legacy"]
    ];
    var tabs = items
      .map(function (it) {
        var on = it[0] === cur;
        return (
          '<button type="button" class="seg-tab' +
          (on ? " active" : "") +
          '" data-purpose="' +
          it[0] +
          '" aria-selected="' +
          (on ? "true" : "false") +
          '">' +
          it[1] +
          "</button>"
        );
      })
      .join("");
    return (
      '<div class="seg-block v2-path-purpose" id="v2PathPurpose">' +
      '<div class="seg-tabs" role="tablist" aria-label="BIP purpose folder">' +
      tabs +
      "</div></div>"
    );
  }

  function pathPlayTableHtml() {
    return (
      '<table class="compare-table v2-path-play" id="v2PathPlayTable" aria-label="Path levels">' +
      "<thead><tr><th>Level</th><th>Value now</th><th>What it means</th></tr></thead>" +
      "<tbody>" +
      "<tr><th scope=\"row\"><code>m</code></th><td>master</td><td>Root of this practice phrase</td></tr>" +
      "<tr><th scope=\"row\">purpose'</th><td id=\"v2PathCellPurpose\">84'</td><td id=\"v2PathCellPurposeWhy\">The ' means hardened (locked folder). BIP-84 native (bc1q / tb1q). A different BIP is a different pile of coins.</td></tr>" +
      "<tr><th scope=\"row\">coin_type'</th><td id=\"v2PathCellCoin\">1'</td><td>The ' means hardened. 1 = testnet paths in this track (0 would be mainnet).</td></tr>" +
      "<tr><th scope=\"row\">account'</th><td id=\"v2PathCellAccount\">0'</td><td>The ' means hardened. Account 0 is the usual first wallet slot.</td></tr>" +
      "<tr><th scope=\"row\">change</th><td id=\"v2PathCellChange\">0</td><td id=\"v2PathCellChangeWhy\">0 = receive · 1 = leftover change</td></tr>" +
      "<tr><th scope=\"row\">index</th><td id=\"v2PathCellIndex\">0</td><td>Which address in this folder</td></tr>" +
      "</tbody></table>"
    );
  }

  function paintPathPlayTable(purpose, change, index) {
    var why = {
      86: "The ' means hardened (locked folder). BIP-86 Taproot (bc1p / tb1p). Coins here are not on 84/49/44.",
      84: "The ' means hardened (locked folder). BIP-84 native (bc1q / tb1q). Coins here are not on 86/49/44.",
      49: "The ' means hardened (locked folder). BIP-49 nested (3… / 2…). Coins here are not on 86/84/44.",
      44: "The ' means hardened (locked folder). BIP-44 legacy (1… / m or n). Coins here are not on 86/84/49."
    };
    if ($("v2PathCellPurpose")) $("v2PathCellPurpose").textContent = purpose + "'";
    if ($("v2PathCellPurposeWhy")) $("v2PathCellPurposeWhy").textContent = why[purpose] || why[84];
    if ($("v2PathCellCoin")) $("v2PathCellCoin").textContent = "1'";
    if ($("v2PathCellAccount")) $("v2PathCellAccount").textContent = "0'";
    if ($("v2PathCellChange")) $("v2PathCellChange").textContent = String(change);
    if ($("v2PathCellChangeWhy")) {
      $("v2PathCellChangeWhy").textContent =
        change === 1 ? "1 = leftover change folder" : "0 = receive folder";
    }
    if ($("v2PathCellIndex")) $("v2PathCellIndex").textContent = String(index);
  }

  function pathBipSvgHtml() {
    return (
      '<figure class="v2-path-fig" id="v2PathFig">' +
      '<svg viewBox="0 0 560 200" width="100%" height="180" role="img" aria-label="BIP purpose folders from one phrase">' +
      '<text x="8" y="20" fill="currentColor" font-size="13" font-weight="700">phrase</text>' +
      '<text x="78" y="20" fill="#8b9bb0" font-size="13">→ seed</text>' +
      '<line x1="28" y1="28" x2="28" y2="188" stroke="#2a3545" stroke-width="2" />' +
      '<rect x="48" y="36" width="480" height="30" rx="6" fill="#1c2533" stroke="#2a3545" />' +
      '<text x="60" y="56" fill="#8b9bb0" font-size="13">m/44h/…  1…  legacy</text>' +
      '<rect x="48" y="74" width="480" height="30" rx="6" fill="#1c2533" stroke="#2a3545" />' +
      '<text x="60" y="94" fill="#8b9bb0" font-size="13">m/49h/…  3…  nested</text>' +
      '<rect x="48" y="112" width="480" height="30" rx="6" fill="rgba(61,139,253,0.18)" stroke="#3d8bfd" />' +
      '<text x="60" y="132" fill="currentColor" font-size="13" font-weight="700">m/84h/…  bc1q / tb1q  native segwit · this track</text>' +
      '<rect x="48" y="150" width="480" height="30" rx="6" fill="#1c2533" stroke="#2a3545" />' +
      '<text x="60" y="170" fill="#8b9bb0" font-size="13">m/86h/…  bc1p  taproot</text>' +
      "</svg>" +
      '<figcaption class="control-help">Same words. Different BIP = different address shape. Receive is change=0; change chain is 1.</figcaption>' +
      "</figure>"
    );
  }

  function descPurposeNow() {
    var p = mem.descPurpose | 0;
    return [84, 86, 49, 44].indexOf(p) >= 0 ? p : 84;
  }

  function descChainNow() {
    return mem.descChain === 1 ? 1 : 0;
  }

  function descTypeTabsHtml() {
    var cur = descPurposeNow();
    var items = [
      [86, "BIP86 · Taproot"],
      [84, "BIP84 · native"],
      [49, "BIP49 · nested"],
      [44, "BIP44 · legacy"]
    ];
    var tabs = items
      .map(function (it) {
        var on = it[0] === cur;
        return (
          '<button type="button" class="seg-tab' +
          (on ? " active" : "") +
          '" data-desc-purpose="' +
          it[0] +
          '" aria-selected="' +
          (on ? "true" : "false") +
          '">' +
          it[1] +
          "</button>"
        );
      })
      .join("");
    return (
      '<div class="seg-block v2-desc-type" id="v2DescType">' +
      '<div class="seg-tabs" role="tablist" aria-label="Descriptor BIP purpose one at a time">' +
      tabs +
      "</div></div>"
    );
  }

  function descChainTabsHtml() {
    var ch = mem.descChain;
    function tab(val, lab) {
      var on = ch === val;
      return (
        '<button type="button" class="seg-tab' +
        (on ? " active" : "") +
        '" data-desc-chain="' +
        val +
        '" aria-selected="' +
        (on ? "true" : "false") +
        '"' +
        (mem.descRefreshed ? "" : " disabled") +
        ">" +
        lab +
        "</button>"
      );
    }
    return (
      '<div class="seg-block v2-desc-chain" id="v2DescChain">' +
      '<div class="seg-tabs" role="tablist" aria-label="Receive or change descriptor">' +
      tab(0, "Receive · /0/*") +
      tab(1, "Change · /1/*") +
      "</div></div>"
    );
  }

  function paintDescLabList() {
    var list = $("v2DescList");
    var help = $("v2DescPickHelp");
    var pause = $("v2Pause");
    if (!list) return;
    var rows = mem.descPackRows || [];
    if (!rows.length) {
      list.innerHTML = "";
      if (help) help.textContent = "Refresh first. Then pick a BIP tab and Receive or Change.";
      return;
    }
    if (mem.descChain !== 0 && mem.descChain !== 1) {
      list.innerHTML = "";
      if (help) help.textContent = "Pick Receive or Change. Only that recipe shows.";
      if (pause) pause.disabled = true;
      return;
    }
    var p = descPurposeNow();
    var wantChange = descChainNow() === 1;
    var hit = null;
    var i;
    for (i = 0; i < rows.length; i++) {
      if (Number(rows[i].purpose) !== p) continue;
      var lab = String(rows[i].label || "").toLowerCase();
      if (wantChange ? /change/.test(lab) : /receive/.test(lab)) {
        hit = rows[i];
        break;
      }
    }
    if (!hit) {
      list.innerHTML = "";
      if (help) help.textContent = "No recipe for this BIP tab.";
      return;
    }
    mem.descLine = hit.descriptor;
    list.innerHTML = copyQrRowHtml(hit.label, hit.descriptor).replace(">Copy viewing key<", ">Copy descriptor<");
    wireCopyQr(list);
    if (help) {
      help.textContent =
        hit.label +
        " only. Other BIP tabs and the other chain stay hidden until you pick them.";
    }
    if (pause) pause.disabled = false;
  }

  function woPurposeNow() {
    var p = mem.woPurpose | 0;
    return [84, 86, 49, 44].indexOf(p) >= 0 ? p : 86;
  }

  function woTypeTabsHtml() {
    var cur = woPurposeNow();
    var items = [
      [86, "BIP86 · Taproot"],
      [84, "BIP84 · native"],
      [49, "BIP49 · nested"],
      [44, "BIP44 · legacy"]
    ];
    var tabs = items
      .map(function (it) {
        var on = it[0] === cur;
        return (
          '<button type="button" class="seg-tab' +
          (on ? " active" : "") +
          '" data-wo-type="' +
          it[0] +
          '" aria-selected="' +
          (on ? "true" : "false") +
          '">' +
          it[1] +
          "</button>"
        );
      })
      .join("");
    return (
      '<div class="seg-block v2-wo-type" id="v2WoType">' +
      '<div class="seg-tabs" role="tablist" aria-label="Watch-only key type one at a time">' +
      tabs +
      "</div></div>"
    );
  }

  function woHelpText(p) {
    if (p === 86) return "BIP86 xpub — Taproot account public key (watch-only where supported).";
    if (p === 49) return "BIP49 ypub — nested segwit account (older wallets).";
    if (p === 44) return "BIP44 xpub — legacy P2PKH account public key.";
    return "BIP84 zpub — usual Sparrow / mobile watch-only import for native segwit.";
  }

  function paintWoFromPack(pack) {
    if (!pack) return;
    var p = woPurposeNow();
    if ($("v2WoHelp")) $("v2WoHelp").textContent = woHelpText(p);
    var keys = (pack.keys || []).filter(function (k) { return Number(k.purpose) === p; });
    var k = keys[0];
    if ($("v2WoOut")) {
      $("v2WoOut").textContent = k ? k.key : "";
      $("v2WoOut").hidden = true;
    }
    var list = $("v2WoList");
    if (list) {
      list.innerHTML = k ? copyQrRowHtml(k.label, k.key) : "";
      wireCopyQr(list);
    }
    paintDescFromPack(pack);
  }

  function paintDescFromPack(pack) {
    if (!pack || !window.BIP39Lab || !BIP39Lab.descriptorsFromWatchOnly) return;
    var p = woPurposeNow();
    var desc = BIP39Lab.descriptorsFromWatchOnly(pack, "main");
    var rows = ((desc && desc.descriptors) || []).filter(function (d) {
      return Number(d.purpose) === p;
    });
    var block = rows.map(function (d) {
      return d.label + "\n" + d.descriptor + (d.note ? "\n(" + d.note + ")" : "");
    }).join("\n\n");
    if ($("v2DescOut")) {
      $("v2DescOut").textContent = block || "No descriptor for this BIP tab.";
    }
  }

  function copyQrRowHtml(label, value) {
    if (!value) return "";
    return (
      '<div class="v2-copy-row">' +
      '<span class="v2-copy-lab">' +
      escapeHtml(label) +
      "</span>" +
      '<code class="v2-copy-val">' +
      escapeHtml(value) +
      "</code>" +
      '<button type="button" class="btn secondary btn-sm" data-copy="' +
      attrEsc(value) +
      '">Copy viewing key</button>' +
      '<button type="button" class="btn secondary btn-sm" data-qr="' +
      attrEsc(value) +
      '" data-qr-label="' +
      attrEsc(label) +
      '">QR</button></div>'
    );
  }

  function quizBank(items) {
    return pad(
      "<h2>Quiz</h2><p class=\"control-help\">Answer every question. Continue unlocks when each has the right sentence.</p>" +
        items
          .map(function (item, qi) {
            return (
              '<div class="v2-quiz-q" data-qi="' +
              qi +
              '"><p><strong>' +
              (qi + 1) +
              " · </strong>" +
              item.q +
              "</p><div class=\"quiz-opts\">" +
              shuffleQuizOpts(item.opts)
                .map(function (o, i) {
                  return quizOptBtn(o, i, qi);
                })
                .join("") +
              "</div></div>"
            );
          })
          .join("") +
        '<div id="v2QuizMsg"></div>' +
        pauseBtn("Continue", true)
    );
  }

  function finishHtml(id) {
    var t = TRACKS.filter(function (x) { return x.id === id; })[0];
    var pid = pathFor(id);
    var nid = nextInPath(pid);
    if (nid === id) {
      var p = PATHS.filter(function (x) { return x.id === pid; })[0];
      var done = completedSet().concat([id]);
      nid = null;
      if (p) {
        var i;
        for (i = 0; i < p.ids.length; i++) {
          if (done.indexOf(p.ids[i]) < 0) {
            nid = p.ids[i];
            break;
          }
        }
      }
    }
    var next = nid ? TRACKS.filter(function (x) { return x.id === nid; })[0] : null;
    return pad(
      "<h2>Finish</h2>" +
      callout(
        "isnt",
        id === 20
          ? "Do not photograph the plate"
          : id === 34
            ? "Do not paste a private descriptor"
            : id === 32
              ? "Do not fund XOR parts"
              : id === 30
                ? "Do not fund this child"
                : "Do not send coins",
        "This is practice. Then you may open the next track."
      ) +
      '<label class="check"><input type="checkbox" id="v2Exit"/> ' +
      (id === 20
        ? "I will not photograph the plate"
        : id === 34
          ? "I will not paste a private descriptor"
          : id === 32
            ? "I will not fund XOR parts"
            : id === 30
              ? "I will not fund this child. Parent backup is still required."
              : "I will not send coins to these addresses") +
      "</label>" +
      '<div class="row"><button type="button" class="btn" id="v2Finish" disabled>Mark ' +
      (t ? t.title : "track") +
      " done</button></div>" +
      (next ? '<p class="control-help">Next: ' + next.title + "</p>" : "<p>All listed tracks done.</p>")
    );
  }
  function addrTypeMeta() {
    return {
      bip86: { label: "BIP86 · Taproot", field: "bip86_p2tr", kicker: "BIP86 Taproot (bc1p / tb1p)" },
      bip84: { label: "BIP84 · native", field: "bip84_p2wpkh", kicker: "BIP84 native (bc1q / tb1q)" },
      bip49: { label: "BIP49 · nested", field: "bip49_p2sh_p2wpkh", kicker: "BIP49 nested (3… / 2…)" },
      bip44: { label: "BIP44 · legacy", field: "bip44_p2pkh", kicker: "BIP44 legacy (1… / m or n)" }
    };
  }

  function currentAddrType() {
    var t = mem.addrType || "bip84";
    return addrTypeMeta()[t] ? t : "bip84";
  }

  function addrTypeTabsHtml() {
    var cur = currentAddrType();
    var meta = addrTypeMeta();
    var keys = ["bip86", "bip84", "bip49", "bip44"];
    var tabs = keys
      .map(function (k) {
        var on = k === cur;
        return (
          '<button type="button" class="seg-tab' +
          (on ? " active" : "") +
          '" role="tab" aria-selected="' +
          (on ? "true" : "false") +
          '" data-addr-type="' +
          k +
          '">' +
          meta[k].label +
          "</button>"
        );
      })
      .join("");
    return (
      '<div class="seg-block v2-addr-type" id="v2AddrType">' +
      '<div class="seg-tabs" role="tablist" aria-label="Address type one at a time">' +
      tabs +
      "</div></div>"
    );
  }

  function addrHtml() {
    if (!mem.lastRows || !mem.lastRows.length) {
      return '<p class="control-help">No addresses yet.</p>';
    }
    var type = currentAddrType();
    var field = addrTypeMeta()[type].field;
    var cells = mem.lastRows.map(function (r) {
      var addr = r[field] || "";
      return (
        '<div class="cell">' +
        '<span class="idx nav-step" aria-label="index ' +
        r.index +
        '">#' +
        r.index +
        "</span>" +
        '<span class="addr-text">' +
        escapeHtml(addr) +
        "</span>" +
        '<span class="v2-cell-act">' +
        '<button type="button" class="btn secondary btn-sm" data-copy="' +
        attrEsc(addr) +
        '">Copy address</button>' +
        '<button type="button" class="btn secondary btn-sm" data-qr="' +
        attrEsc(addr) +
        '" data-qr-label="Receive #' +
        r.index +
        '">QR</button>' +
        "</span></div>"
      );
    }).join("");
    return (
      '<p class="v2-addr-kicker" id="v2AddrKicker">Receive addresses from this seed (' +
      addrTypeMeta()[type].kicker +
      " · " +
      (currentNet() === "main" ? "mainnet" : "test") +
      ").</p>" +
      '<div class="v2-addr-grid" id="v2AddrGrid">' +
      cells +
      "</div>"
    );
  }

  function copyText(text, btn) {
    if (!text) return;
    var ok = false;
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-999px";
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (e) {
      ok = false;
    }
    if (!ok && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
      ok = true;
    }
    if (btn) {
      var idle = btn.getAttribute("data-copy-idle") || btn.textContent || "Copy";
      btn.setAttribute("data-copy-idle", idle);
      btn.textContent = ok ? "Copied" : "Failed";
      window.setTimeout(function () {
        btn.textContent = idle;
      }, 1600);
    }
  }

  function hideV2Qr() {
    var m = $("v2QrModal");
    if (!m) return;
    m.hidden = true;
    var img = $("v2QrImg");
    if (img) img.removeAttribute("src");
  }

  async function showV2Qr(text, label) {
    var m = $("v2QrModal");
    if (!m || !text) return;
    var B = window.BIP39Lab;
    if (!B || typeof B.qrDataUrl !== "function") return;
    var url = await B.qrDataUrl(text, { width: 220 });
    $("v2QrLabel").textContent = label || "QR";
    $("v2QrText").textContent = text;
    $("v2QrImg").src = url;
    m.hidden = false;
  }

  function wireCopyQr(root) {
    root = root || document;
    root.querySelectorAll("[data-copy]").forEach(function (btn) {
      if (btn.getAttribute("data-wired") === "1") return;
      btn.setAttribute("data-wired", "1");
      btn.addEventListener("click", function () {
        copyText(btn.getAttribute("data-copy") || "", btn);
      });
    });
    root.querySelectorAll("[data-qr]").forEach(function (btn) {
      if (btn.getAttribute("data-wired") === "1") return;
      btn.setAttribute("data-wired", "1");
      btn.addEventListener("click", function () {
        showV2Qr(btn.getAttribute("data-qr") || "", btn.getAttribute("data-qr-label") || "QR").catch(
          console.error
        );
      });
    });
  }

  function wireStep() {
    var pause = $("v2Pause");
    if (pause) pause.addEventListener("click", function () {
      if (pause.disabled) return;
      var names = stepsFor(current.id);
      if (current.step < names.length - 1) {
        current.step += 1;
        mem.maxStep = Math.max(mem.maxStep || 0, current.step);
        renderTrack();
      }
    });
    document.querySelectorAll(".rail-jump").forEach(function (btn) {
      btn.addEventListener("click", function () {
        jumpTo(parseInt(btn.getAttribute("data-step"), 10));
      });
    });
    document.querySelectorAll("[data-concept-step]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        jumpTo(parseInt(btn.getAttribute("data-concept-step"), 10));
      });
    });
    var wc = $("v2WordCount");
    if (wc) {
      wc.addEventListener("change", function () {
        mem.wordCount = parseInt(wc.value, 10) || 12;
        var regenBtn = $("v2Regen");
        if (regenBtn) regenBtn.textContent = "Generate " + mem.wordCount + "-word phrase";
        var genLab = $("v2Generate");
        if (genLab && /word phrase/.test(genLab.textContent || "")) {
          genLab.textContent = "Generate " + mem.wordCount + "-word phrase";
        }
        if (!mem.mnemonic && ($("v2OsEnt") || $("v2Entropy"))) replaceOsEntropy();
      });
    }
    if ($("v2PpExGen")) {
      $("v2PpExGen").addEventListener("click", async function () {
        var v = await refreshPpExample();
        var el = $("v2PpEx");
        if (el) el.textContent = v;
      });
    }
    var gen = $("v2Generate");
    if (gen) gen.addEventListener("click", async function () {
      var n = parseInt(($("v2WordCount") && $("v2WordCount").value) || String(mem.wordCount || 12), 10);
      mem.wordCount = n;
      mem.mnemonic = await BIP39Lab.generateMnemonic(n);
      mem.bip39Ok = true;
      mem.lastRows = null;
      mem.cardAck = false;
      var cardEl = $("v2Card");
      if (cardEl) cardEl.innerHTML = wordGridHtml(mem.mnemonic);
      if (typeof replaceOsEntropy === "function") replaceOsEntropy();
      var aw = $("v2AddrWrap");
      if (aw && current.id !== 19) {
        aw.innerHTML = "";
        aw.classList.add("v2-hidden");
      }
      if (current.id === 2 || current.id === 3) {
        mem.cardAck = false;
        renderTrack();
        return;
      }
      if (current.id === 16) {
        mem.restoreOk = false;
        mem.restoreHidden = false;
      }
      if (current.id === 19) {
        mem.recvPickOk = false;
        mem.recvWait1 = false;
        mem.recvDustOk = false;
        mem.recvScamLeft = Math.random() < 0.5;
      }
      if (current.id === 16 || current.id === 19) {
        await deriveNow();
        if (mem.lastRows && mem.lastRows[0]) {
          mem.restoreAddr = mem.lastRows[0].bip84_p2wpkh || "";
        }
        if (aw && current.id === 19) aw.classList.remove("v2-hidden");
      }
      if (current.id === 19) {
        renderTrack();
        return;
      }
      if (pause) pause.disabled = false;
    });
    var ack = $("v2CardAck");
    if (ack) ack.addEventListener("change", function () {
      mem.cardAck = !!ack.checked;
      if (pause) pause.disabled = !mem.cardAck;
    });
    var der = $("v2Derive");
    if (der) der.addEventListener("click", async function () {
      if (!mem.cardAck) return;
      await deriveNow();
      if (pause) pause.disabled = false;
    });
    var pasteBtn = $("v2PasteApply");
    if (pasteBtn) {
      pasteBtn.addEventListener("click", async function () {
        var ta = $("v2PasteMn");
        var msg = $("v2PasteMsg");
        var raw = ((ta && ta.value) || "").trim().replace(/\s+/g, " ");
        var words = raw ? raw.split(" ") : [];
        var n = words.length;
        var okLen = n === 12 || n === 15 || n === 18 || n === 21 || n === 24;
        var unknown = unknownBip39Words(words);
        var valid = false;
        if (okLen && !unknown.length && window.BIP39Lab && BIP39Lab.validateMnemonic) {
          valid = !!(await BIP39Lab.validateMnemonic(raw));
        }
        function loadCard(bip39Ok) {
          mem.mnemonic = raw;
          mem.wordCount = n;
          mem.bip39Ok = bip39Ok;
          mem.lastRows = null;
          mem.cardAck = false;
          var cardEl = $("v2Card");
          if (cardEl) cardEl.innerHTML = wordGridHtml(mem.mnemonic);
          if (typeof replaceOsEntropy === "function") replaceOsEntropy();
          if (pause) pause.disabled = false;
        }
        if (!okLen) {
          if (msg) {
            msg.className = "msg-bad";
            msg.textContent =
              "Not at all. Need 12, 15, 18, 21, or 24 words. You pasted " +
              n +
              ". Generate, or paste a BIP-39 list. Do not paste a funded backup.";
          }
          return;
        }
        if (unknown.length) {
          if (msg) {
            msg.className = "msg-bad";
            msg.textContent =
              "Not at all. Not BIP-39 English: " +
              unknown.slice(0, 8).join(", ") +
              (unknown.length > 8 ? "…" : "") +
              ".";
          }
          return;
        }
        if (!valid) {
          loadCard(false);
          if (msg) {
            msg.className = "msg-warn";
            msg.textContent =
              "Yes — those words are in the dictionary. The checksum is not, so entropy is not valid BIP-39. The card is for practice. Generate if you want a real check. Do not paste a funded backup.";
          }
          return;
        }
        loadCard(true);
        if (msg) {
          msg.className = "msg-ok";
          msg.textContent =
            "Yes — all fine. Valid BIP-39 checksum. This " +
            n +
            "-word list is " +
            (ENT_BITS[n] || 128) +
            " bits of entropy. Practice only. Do not paste a funded backup.";
        }
      });
    }
    var typeRoot = $("v2AddrType");
    if (typeRoot) {
      typeRoot.querySelectorAll("[data-addr-type]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          mem.addrType = btn.getAttribute("data-addr-type") || "bip84";
          typeRoot.querySelectorAll("[data-addr-type]").forEach(function (b) {
            var on = b.getAttribute("data-addr-type") === mem.addrType;
            b.classList.toggle("active", on);
            b.setAttribute("aria-selected", on ? "true" : "false");
          });
          var wrap = $("v2AddrWrap");
          if (wrap && mem.lastRows && mem.lastRows.length) {
            wrap.innerHTML = addrHtml();
            wrap.classList.remove("v2-hidden");
            wireCopyQr(wrap);
          }
        });
      });
    }
    var netSel = $("v2Net");
    if (netSel) {
      netSel.addEventListener("change", async function () {
        mem.network = netSel.value === "main" ? "main" : "test";
        if (mem.mnemonic && mem.lastRows && mem.lastRows.length) {
          await deriveNow();
        }
      });
    }
    function csprngBelow(n) {
      if (typeof crypto === "undefined" || !crypto.getRandomValues) {
        throw new Error("CSPRNG unavailable");
      }
      var buf = new Uint8Array(1);
      var limit = 256 - (256 % n);
      var draw = 0;
      do {
        crypto.getRandomValues(buf);
        draw = buf[0];
      } while (draw >= limit);
      return draw % n;
    }
    function rollD6() {
      pushEnt("d6:" + (1 + csprngBelow(6)));
      refreshEntDom();
    }
    if ($("v2Dice")) $("v2Dice").addEventListener("click", rollD6);
    if ($("v2Dice10")) {
      $("v2Dice10").addEventListener("click", function () {
        for (var i = 0; i < 10; i++) pushEnt("d6:" + (1 + csprngBelow(6)));
        refreshEntDom();
      });
    }
    if ($("v2Coin")) {
      $("v2Coin").addEventListener("click", function () {
        pushEnt("coin:" + (csprngBelow(2) === 0 ? "H" : "T"));
        refreshEntDom();
      });
    }
    function pauseOn(ok) {
      if (pause) pause.disabled = !ok;
    }
    document.querySelectorAll("[data-who][data-pick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-who");
        var pick = btn.getAttribute("data-pick");
        var ans = btn.getAttribute("data-ans");
        tax().who[id] = pick;
        var row = btn.closest("[data-who-row]");
        if (row) {
          row.querySelectorAll("[data-pick]").forEach(function (b) {
            var p = b.getAttribute("data-pick");
            b.className = "btn secondary btn-sm";
            if (p === pick && pick === ans) b.className = "btn btn-sm v2-who-ok";
            if (p === pick && pick !== ans) b.className = "btn btn-sm v2-who-bad";
          });
        }
        var out = $("v2WhoOut");
        if (out) {
          out.textContent = whoAllOk()
            ? "Yes. They is the company. You is only when you have the words."
            : pick === ans
              ? "Right for this line. Finish the other lines."
              : "Not that one. They is the company. You is the paper words.";
        }
        pauseOn(whoAllOk());
      });
    });
    if ($("v2ExExport")) {
      $("v2ExExport").addEventListener("click", function () {
        if (tax().freeze) return;
        tax().seedAsk = true;
        var note = $("v2ExExportNote");
        if (note) {
          note.className = "v2-callout done";
          note.textContent = "They never gave you a seed phrase. There is nothing to copy.";
          note.hidden = false;
        }
        $("v2ExExport").className = "btn secondary";
      });
    }
    if ($("v2ExRestore")) {
      $("v2ExRestore").addEventListener("click", function () {
        if (tax().freeze) return;
        tax().restore = true;
        var rest = $("v2ExRestoreOut");
        if (rest) {
          rest.className = "v2-callout done";
          rest.hidden = false;
          rest.textContent = "You cannot open it somewhere else. You do not have the seed phrase.";
        }
        var box = $("v2ExTimer");
        if (box && !mem.exLockTimer && !tax().freeze) {
          var n = 5;
          box.textContent = "Company can lock you out in " + n + " seconds…";
          mem.exLockTimer = setInterval(function () {
            if (!$("v2ExTimer")) {
              clearInterval(mem.exLockTimer);
              mem.exLockTimer = 0;
              return;
            }
            n -= 1;
            if (n > 0) {
              $("v2ExTimer").textContent = "Company can lock you out in " + n + " seconds…";
              return;
            }
            clearInterval(mem.exLockTimer);
            mem.exLockTimer = 0;
            tax().freeze = true;
            var bal = $("v2ExBal");
            if (bal) {
              bal.classList.add("is-frozen");
              var note = bal.querySelector(".v2-btc-note");
              if (note) {
                note.textContent =
                  "Locked out. They still hold this " + TEACH_BTC + " bitcoin. You cannot send it.";
              }
            }
            var ex = $("v2Ex");
            if (ex) ex.classList.add("is-locked");
            if ($("v2ExExport")) $("v2ExExport").disabled = true;
            if ($("v2ExRestore")) $("v2ExRestore").disabled = true;
            $("v2ExTimer").textContent =
              "You are locked out. You cannot do anything. The company still has the keys.";
            pauseOn(true);
          }, 1000);
        }
      });
    }
    function holdReady() {
      var x = tax();
      return !!(x.spend && x.lose && x.msAlone && x.msPaper && x.msSend);
    }
    function showBlue(id, text) {
      var el = $(id);
      if (!el) return;
      el.className = "v2-callout done";
      el.hidden = false;
      el.textContent = text;
    }
    if ($("v2HoldSpend")) {
      $("v2HoldSpend").addEventListener("click", function () {
        tax().spend = true;
        showBlue("v2HoldSpendOut", "It sent. No support ticket. No freeze. You held the keys.");
        pauseOn(holdReady());
      });
    }
    if ($("v2HoldLose")) {
      $("v2HoldLose").addEventListener("click", function () {
        tax().lose = true;
        showBlue("v2HoldLoseOut", "Nobody can reset this. That is the cost of holding the keys yourself.");
        var card = $("v2HoldCard");
        if (card) {
          card.innerHTML =
            '<p class="msg-bad">Your only paper is gone. With one signer there is no reset. The coins are stuck.</p>';
        }
        var holdBal = $("v2HoldBal");
        if (holdBal) {
          holdBal.classList.add("is-frozen");
          var hn = holdBal.querySelector(".v2-btc-note");
          if (hn) {
            hn.textContent =
              "Paper gone. This " + TEACH_BTC + " bitcoin cannot move. No company reset.";
          }
        }
        pauseOn(holdReady());
      });
    }
    if ($("v2HoldMsAlone")) {
      $("v2HoldMsAlone").addEventListener("click", function () {
        tax().msAlone = true;
        showBlue("v2HoldMsAloneOut", "Need a second signature. One signer is not enough.");
        pauseOn(holdReady());
      });
    }
    if ($("v2HoldMsPaper")) {
      $("v2HoldMsPaper").addEventListener("click", function () {
        tax().msPaper = true;
        showBlue("v2HoldMsPaperOut", "2-of-3 still works. The other two keys can send. Your lost paper did not kill the vault.");
        pauseOn(holdReady());
      });
    }
    if ($("v2HoldMsSend")) {
      $("v2HoldMsSend").addEventListener("click", function () {
        tax().msSend = true;
        showBlue("v2HoldMsSendOut", "Sent. Two people signed. No company in the middle.");
        pauseOn(holdReady());
      });
    }
    function drainToZero(bar, amt, labelZero, onDone, startAmt) {
      if (typeof labelZero === "function") {
        startAmt = onDone;
        onDone = labelZero;
        labelZero = true;
      }
      if (mem.drainTimer) clearInterval(mem.drainTimer);
      var start = startAmt != null && !isNaN(Number(startAmt)) ? Number(startAmt) : 0.184;
      var pct = 100;
      var btc = start;
      var stepBtc = start / 5;
      if (bar) {
        bar.classList.add("is-loss");
        bar.style.width = "100%";
      }
      mem.drainTimer = setInterval(function () {
        pct -= 20;
        btc = Math.max(0, +(btc - stepBtc).toFixed(3));
        if (pct <= 0) {
          pct = 0;
          btc = 0;
          clearInterval(mem.drainTimer);
          mem.drainTimer = 0;
          if (typeof onDone === "function") onDone();
        }
        if (bar) bar.style.width = pct + "%";
        if (amt) amt.textContent = btc.toFixed(3) + " BTC";
      }, 160);
    }
    if ($("v2PlacePhone")) {
      $("v2PlacePhone").addEventListener("click", function () {
        tax().phone = true;
        var face = $("v2PhoneFace");
        if (face) face.classList.remove("v2-hidden");
        var amt = $("v2PhoneAmt");
        if (amt) amt.textContent = "0.184 BTC";
        var leak = $("v2PhoneLeak");
        if (leak) leak.hidden = false;
        $("v2PlacePhoneOut").textContent =
          "Seed phrase, private key, and public key all live on this phone. The phone talks to the internet. All of that can leak.";
        if ($("v2Malware")) $("v2Malware").disabled = false;
        var dw = $("v2PhoneDrainWrap");
        if (dw) dw.hidden = false;
        $("v2PlacePhone").className = "btn secondary";
      });
    }
    if ($("v2Malware")) {
      $("v2Malware").addEventListener("click", function () {
        if (!tax().phone || tax().malware) return;
        $("v2Malware").disabled = true;
        var bar = $("v2PhoneDrain");
        if (bar) bar.style.background = "var(--bad)";
        var amt = $("v2PhoneAmt");
        $("v2MalwareOut").textContent = "Malware is copying the seed and the private key…";
        drainToZero(bar, amt, true, function () {
          tax().malware = true;
          if (amt) amt.textContent = "0.000 BTC";
          $("v2MalwareOut").textContent = "Malware copied the seed and the private key. Balance went to 0.";
          pauseOn(true);
        });
      });
    }
    if ($("v2PlaceHw")) {
      $("v2PlaceHw").addEventListener("click", function () {
        tax().hw = true;
        $("v2HwAmt").textContent = "0.184 BTC";
        $("v2PlaceHwOut").textContent =
          "Seed stays in the chip. The laptop should only see a public key or a PSBT to sign.";
        if ($("v2Usb")) $("v2Usb").disabled = false;
        $("v2PlaceHw").className = "btn secondary";
      });
    }
    if ($("v2Usb")) {
      $("v2Usb").addEventListener("click", function () {
        if (!tax().hw) return;
        tax().usb = true;
        $("v2LaptopAmt").textContent = "watch-only · 0.184 BTC seen";
        $("v2UsbOut").textContent =
          "USB is a cable to an online machine. That is not an air-gap. Laptop still should not have the words.";
        if ($("v2TypeSeed")) $("v2TypeSeed").disabled = false;
      });
    }
    if ($("v2TypeSeed")) {
      $("v2TypeSeed").addEventListener("click", function () {
        if (!tax().usb || tax().typed) return;
        $("v2TypeSeed").disabled = true;
        var wrap = $("v2LaptopDrainWrap");
        if (wrap) wrap.hidden = false;
        var lbar = $("v2LaptopDrain");
        if (lbar) lbar.style.background = "var(--bad)";
        $("v2UsbOut").textContent = "The seed is on the laptop now. The laptop is a hot wallet.";
        $("v2TypeSeedOut").textContent = "Thief on the laptop can spend…";
        drainToZero($("v2LaptopDrain"), $("v2HwAmt"), true, function () {
          tax().typed = true;
          if ($("v2HwAmt")) $("v2HwAmt").textContent = "0.000 BTC";
          if ($("v2LaptopAmt")) $("v2LaptopAmt").textContent = "0.000 BTC stolen";
          $("v2TypeSeedOut").textContent =
            "Vault killed. Typing the seed into a computer still kills the vault.";
          pauseOn(true);
        });
      });
    }
    document.querySelectorAll("[data-sort]").forEach(function (sel) {
      sel.addEventListener("change", function () {
        var k = sel.getAttribute("data-sort");
        tax().sort[k] = sel.value;
        var out = $("v2SortOut");
        var ok = sortAllOk();
        if (out) {
          out.textContent = ok
            ? "All four sit in different bins. Do not mix them."
            : "Place all four. Continue unlocks when they match.";
        }
        pauseOn(ok);
      });
    });
    function trapPick(which) {
      tax().trap = which;
      var out = $("v2TrapOut");
      if (out) {
        out.textContent =
          which === "hot"
            ? "Correct. Brand is not the split. Keys on a phone are hot."
            : "Wrong. Brand is not the split. Try Hot.";
      }
      pauseOn(which === "hot");
    }
    if ($("v2TrapHot")) $("v2TrapHot").addEventListener("click", function () { trapPick("hot"); });
    if ($("v2TrapCold")) $("v2TrapCold").addEventListener("click", function () { trapPick("cold"); });
    async function mintFromPad() {
      var note = $("v2EntMintNote");
      if (!(mem.entEvents && mem.entEvents.length)) {
        if (note) note.textContent = "Roll first, then generate. A short pad stays TOO LOW.";
        return false;
      }
      var B = window.BIP39Lab;
      if (!B || typeof B.mnemonicFromEntropyBytes !== "function") {
        if (note) note.textContent = "Could not build pad words. Hard-refresh this page.";
        return false;
      }
      var n = mem.entWordCount || 12;
      var bytes = ENT_BYTES[n] || 16;
      var data = new TextEncoder().encode(mem.entEvents.join("|"));
      var dig = await crypto.subtle.digest("SHA-256", data);
      var ent = new Uint8Array(dig).slice(0, bytes);
      mem.entMnemonic = B.mnemonicFromEntropyBytes(ent);
      var wc = mem.entMnemonic.trim().split(/\s+/).filter(Boolean).length;
      if (note) {
        note.textContent = padIsLow()
          ? "TOO LOW — ~" +
            Math.round(entBits()) +
            " bits from the pad, but these " +
            wc +
            " words look complete. Do not fund."
          : wc +
            " practice words from the pad. Sufficient on paper for " +
            n +
            "-word ENT. Still do not fund.";
      }
      if ($("v2EntWords")) $("v2EntWords").innerHTML = wordGridHtml(mem.entMnemonic);
      var mintBtn = $("v2EntMint");
      if (mintBtn) mintBtn.textContent = "Build " + n + " practice words from this pad";
      refreshEntDom();
      if (pause && current.id === 14 && current.step === 1) pause.disabled = false;
      if (pause && current.id === 14 && current.step === 2) pause.disabled = padIsLow();
      if (pause && current.id === 15 && current.step === 0) pause.disabled = !mem.entMnemonic;
      return true;
    }
    if ($("v2EntMint")) $("v2EntMint").addEventListener("click", function () { mintFromPad(); });
    if ($("v2EntToLab")) {
      $("v2EntToLab").addEventListener("click", function () {
        var m = (mem.entMnemonic || "").trim();
        var labNote = $("v2EntToLabNote");
        if (!m) {
          if (labNote) labNote.textContent = "Build practice words from the pad first.";
          return;
        }
        if (!confirm(
          "Put these PRACTICE words on First wallet?\n\n" +
            "• They stay TEST DATA only — never fund them\n" +
            "• Overwrites whatever is currently in First wallet\n\n" +
            "Use this only to keep experimenting offline (derive, restore drills)."
        )) {
          return;
        }
        mem.mnemonic = m;
        mem.lastRows = null;
        if (labNote) {
          labNote.textContent = "First wallet holds PRACTICE pad words (TEST DATA). Do not fund this phrase.";
        }
        setGated(1);
        startTrack(1);
      });
    }
    var entWc = $("v2EntWc");
    if (entWc) {
      entWc.addEventListener("change", function () {
        mem.entWordCount = parseInt(entWc.value, 10) || 12;
        var mintBtn = $("v2EntMint");
        if (mintBtn) mintBtn.textContent = "Build " + mem.entWordCount + " practice words from this pad";
        refreshEntDom();
        if (mem.entEvents && mem.entEvents.length && mem.entMnemonic) mintFromPad();
        else if (pause && current.id === 14 && current.step === 2) pause.disabled = padIsLow();
      });
    }
    var ppIn = $("v2EntPp");
    if (ppIn) {
      ppIn.addEventListener("input", function () {
        var v = ppIn.value || "";
        if (v.length > 128) {
          v = v.slice(0, 128);
          ppIn.value = v;
        }
        mem.entPp = v;
        refreshEntStack();
        var cnt = $("v2EntPpCount");
        if (cnt) cnt.textContent = v.length + " / 128";
        if (pause) pause.disabled = !v.length;
      });
    }
    var regen = $("v2Regen");
    if (regen) regen.addEventListener("click", async function () {
      var n = parseInt(($("v2WordCount") && $("v2WordCount").value) || String(mem.wordCount || 12), 10);
      mem.wordCount = n;
      mem.mnemonic = await BIP39Lab.generateMnemonic(n);
      mem.bip39Ok = true;
      mem.lastRows = null;
      mem.cardAck = false;
      $("v2Card").innerHTML = wordGridHtml(mem.mnemonic);
      replaceOsEntropy();
      regen.textContent = "Generate " + n + "-word phrase";
    });

    var pack = $("v2PrintAck");
    var pr = $("v2Print");
    if (pack && pr) {
      pack.addEventListener("change", function () {
        pr.disabled = !pack.checked;
        if (pack.checked) fillPrintSheet(true);
      });
    }
    if (pr) {
      pr.addEventListener("click", function () {
        if (pack && !pack.checked) return;
        fillPrintSheet(false);
        window.print();
        var sheet = $("printBackup");
        if (sheet) {
          sheet.hidden = true;
          sheet.setAttribute("aria-hidden", "true");
        }
      });
    }
    if ($("v2CmpTable")) scheduleCmpAddresses();
    var idx = $("v2Idx");
    var idxZero = $("v2IdxZero");
    if (idx) {
      idx.setAttribute("data-i", "0");
      async function applyPathIndex(i) {
        i = Math.max(0, Math.min(19, i | 0));
        idx.setAttribute("data-i", String(i));
        var ch = $("v2Change") ? parseInt($("v2Change").getAttribute("data-change") || "0", 10) : 0;
        if (ch !== 0 && ch !== 1) ch = 0;
        var purpose = pathPurposeNow();
        var field = pathRowField(purpose);
        var path = BIP39Lab.formatPath(purpose, "test", 0, ch, i);
        $("v2PathLine").textContent = path;
        paintPathPlayTable(purpose, ch, i);
        mem.pathTouched = i > 0 || ch === 1;
        idx.textContent =
          i >= 19
            ? "Last folder in this demo"
            : "Change folder · next address";
        var r = await BIP39Lab.deriveAddresses(mem.mnemonic, "", { network: "test", count: i + 1, change: ch });
        var row = r.rows[i] || r.rows[r.rows.length - 1];
        var a = (row && row[field]) || "";
        $("v2Tail").textContent =
          (ch ? "Change" : "Receive") + " index " + i + "  ·  " + a;
        var amtEl = $("v2FolderAmt");
        if (amtEl) amtEl.textContent = folderTeachBtc(ch, i, purpose) + " BTC";
        if ($("v2RcPair")) {
          var rRecv = ch === 0 ? r : await BIP39Lab.deriveAddresses(mem.mnemonic, "", { network: "test", count: i + 1, change: 0 });
          var rChg = ch === 1 ? r : await BIP39Lab.deriveAddresses(mem.mnemonic, "", { network: "test", count: i + 1, change: 1 });
          var recvA = ((rRecv.rows[i] || rRecv.rows[rRecv.rows.length - 1]) || {})[field] || "";
          var chgA = ((rChg.rows[i] || rChg.rows[rChg.rows.length - 1]) || {})[field] || "";
          if ($("v2RcPath0")) $("v2RcPath0").textContent = BIP39Lab.formatPath(purpose, "test", 0, 0, i);
          if ($("v2RcPath1")) $("v2RcPath1").textContent = BIP39Lab.formatPath(purpose, "test", 0, 1, i);
          if ($("v2RcAddr0")) $("v2RcAddr0").textContent = recvA;
          if ($("v2RcAddr1")) $("v2RcAddr1").textContent = chgA;
          if ($("v2RcAmt0")) $("v2RcAmt0").textContent = folderTeachBtc(0, i, purpose) + " BTC";
          if ($("v2RcAmt1")) $("v2RcAmt1").textContent = folderTeachBtc(1, i, purpose) + " BTC";
          if ($("v2RcSum")) {
            $("v2RcSum").textContent =
              addTeachBtc(folderTeachBtc(0, i, purpose), folderTeachBtc(1, i, purpose)) + " BTC";
          }
          if ($("v2RcRecv")) $("v2RcRecv").classList.toggle("is-on", ch === 0);
          if ($("v2RcChg")) $("v2RcChg").classList.toggle("is-on", ch === 1);
        }
        if (pause && mem.pathTouched) pause.disabled = false;
      }
      applyPathIndex(0).catch(console.error);
      idx.addEventListener("click", function () {
        var cur = parseInt(idx.getAttribute("data-i") || "0", 10);
        applyPathIndex(cur + 1).catch(console.error);
      });
      if (idxZero) {
        idxZero.addEventListener("click", function () {
          applyPathIndex(0).catch(console.error);
        });
      }
      var purposeRoot = $("v2PathPurpose");
      if (purposeRoot) {
        purposeRoot.querySelectorAll("[data-purpose]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            mem.pathPurpose = parseInt(btn.getAttribute("data-purpose") || "84", 10) || 84;
            purposeRoot.querySelectorAll("[data-purpose]").forEach(function (b) {
              var on = parseInt(b.getAttribute("data-purpose"), 10) === mem.pathPurpose;
              b.classList.toggle("active", on);
              b.setAttribute("aria-selected", on ? "true" : "false");
            });
            var cur = parseInt(idx.getAttribute("data-i") || "0", 10);
            applyPathIndex(cur).catch(console.error);
          });
        });
      }
      var chBtn = $("v2Change");
      if (chBtn) {
        chBtn.addEventListener("click", function () {
          var ch = parseInt(chBtn.getAttribute("data-change") || "0", 10) ? 0 : 1;
          chBtn.setAttribute("data-change", String(ch));
          chBtn.textContent = ch
            ? "Show receive folder"
            : "Show change folder";
          var cur = parseInt(idx.getAttribute("data-i") || "0", 10);
          applyPathIndex(cur).catch(console.error);
        });
      }
    }
    async function ensureWoPack() {
      if (!mem.mnemonic || !window.BIP39Lab || !BIP39Lab.exportWatchOnly) return null;
      if (!mem.woPack) {
        mem.woPack = await BIP39Lab.exportWatchOnly(mem.mnemonic, "", { network: "main", account: 0 });
      }
      return mem.woPack;
    }
    var wo = $("v2Wo");
    if (wo) wo.addEventListener("click", async function () {
      await ensureWoPack();
      paintWoFromPack(mem.woPack);
    });
    var woType = $("v2WoType");
    if (woType) {
      woType.querySelectorAll("[data-wo-type]").forEach(function (btn) {
        btn.addEventListener("click", async function () {
          mem.woPurpose = parseInt(btn.getAttribute("data-wo-type") || "86", 10) || 86;
          woType.querySelectorAll("[data-wo-type]").forEach(function (b) {
            var on = parseInt(b.getAttribute("data-wo-type"), 10) === mem.woPurpose;
            b.classList.toggle("active", on);
            b.setAttribute("aria-selected", on ? "true" : "false");
          });
          await ensureWoPack();
          paintWoFromPack(mem.woPack);
        });
      });
      ensureWoPack().then(function (pack) {
        if (pack) paintWoFromPack(pack);
      }).catch(console.error);
    }
    var descBtn = $("v2DescRefresh");
    if (descBtn) {
      descBtn.addEventListener("click", async function () {
        await ensureWoPack();
        paintDescFromPack(mem.woPack);
      });
    }
    document.querySelectorAll("[data-leak-kit]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-leak-kit");
        var st = leakState();
        st.kits[id] = true;
        document.querySelectorAll("[data-leak-kit]").forEach(function (b) {
          b.classList.toggle("is-on", !!st.kits[b.getAttribute("data-leak-kit")]);
        });
        var lines = {
          forum: "Fail. A public thread keeps the account key. Strangers can list every future receive.",
          support: "Fail. The help desk now has the camera on this account. That is not one invoice.",
          public: "Fail. Cannot steal is not the same as private. The key still shows the gap.",
          invoice: "Smaller leak. One receive string is this payment. It is not the whole account key."
        };
        var o = $("v2LeakKitOut");
        var invoice = id === "invoice";
        if (o) {
          o.className = invoice ? "msg-warn" : "msg-bad";
          o.textContent = lines[id] || "";
        }
        st.kitMsg = lines[id] || "";
        if (pause) pause.disabled = !leakKitsDone();
      });
    });
    if ($("v2LeakGap")) {
      $("v2LeakGap").addEventListener("click", async function () {
        await ensurePhrase();
        var st = leakState();
        var r = await BIP39Lab.deriveAddresses(mem.mnemonic, "", {
          network: "test",
          count: 5,
          account: 0,
          change: 0
        });
        st.gapRows = r.rows || [];
        st.gap = st.gapRows.length >= 5;
        var tb = document.querySelector("#v2LeakTable tbody");
        if (tb) {
          tb.innerHTML = st.gapRows
            .map(function (row, i) {
              var addr = row.bip84_p2wpkh || row.address || "";
              return "<tr><td>" + i + "</td><td><code>" + addr + "</code></td></tr>";
            })
            .join("");
        }
        var o = $("v2LeakGapOut");
        if (o) {
          o.className = st.gap ? "msg-ok" : "msg-bad";
          o.textContent = st.gap
            ? "Five future receives from this card. Anyone with the viewing key can build this list. UC5 already exported the key."
            : "Could not derive.";
        }
        st.gapMsg = o ? o.textContent : "";
        if (pause) pause.disabled = !(st.gap && st.spendFail);
      });
    }
    if ($("v2LeakSpend")) {
      $("v2LeakSpend").addEventListener("click", function () {
        var st = leakState();
        st.spendFail = true;
        var o = $("v2LeakGapOut");
        if (o) {
          o.className = "msg-bad";
          o.textContent = "Fail. The viewing key cannot sign. Coins stay put. The gap list still leaked. No Sign on this tab.";
        }
        st.gapMsg = o ? o.textContent : "";
        if (pause) pause.disabled = !(st.gap && st.spendFail);
      });
    }
    document.querySelectorAll("[data-cs-gen]").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        var i = parseInt(btn.getAttribute("data-cs-gen"), 10);
        if (!mem.cosigners) mem.cosigners = emptyCosigners();
        var sel = $("v2CsWc" + i);
        var n = parseInt(sel && sel.value ? sel.value : "12", 10) || 12;
        mem.cosigners[i].wordCount = n;
        mem.cosigners[i].mnemonic = await BIP39Lab.generateMnemonic(n);
        mem.cosigners[i].zpub = "";
        renderTrack();
      });
    });
    document.querySelectorAll("[data-cs-zpub]").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        var i = parseInt(btn.getAttribute("data-cs-zpub"), 10);
        var c = mem.cosigners && mem.cosigners[i];
        if (!c || !c.mnemonic) return;
        var pack = await BIP39Lab.exportWatchOnly(c.mnemonic, "", { network: "main" });
        var k = (pack.keys || []).filter(function (x) { return x.purpose === 84; })[0];
        c.zpub = (k && k.key) || "";
        renderTrack();
      });
    });
    document.querySelectorAll("[data-cs-clear]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = parseInt(btn.getAttribute("data-cs-clear"), 10);
        if (!mem.cosigners) return;
        mem.cosigners[i] = { mnemonic: "", wordCount: 12, zpub: "" };
        renderTrack();
      });
    });
    var csAll = $("v2CsClearAll");
    if (csAll) {
      csAll.addEventListener("click", function () {
        mem.cosigners = emptyCosigners();
        renderTrack();
      });
    }
    if ($("v2MsPolicy")) paintMsPolicy();
    [0, 1, 2].forEach(function (i) {
      var sel = $("v2CsWc" + i);
      if (sel) {
        sel.addEventListener("change", function () {
          if (!mem.cosigners) mem.cosigners = emptyCosigners();
          mem.cosigners[i].wordCount = parseInt(sel.value, 10) || 12;
        });
      }
    });
    function paintTone(el, kind) {
      if (!el) return;
      var base = String(el.className || "")
        .replace(/\bmsg-ok\b/g, "")
        .replace(/\bmsg-bad\b/g, "")
        .replace(/\bmsg-warn\b/g, "")
        .replace(/\s+/g, " ")
        .trim();
      if (kind === "ok") el.className = base + " msg-ok";
      else if (kind === "bad") el.className = base + " msg-bad";
      else if (kind === "warn") el.className = base + " msg-warn";
      else el.className = base;
    }
    function utf8DecodeU8(u8) {
      try {
        if (typeof TextDecoder !== "undefined") return new TextDecoder("utf-8").decode(u8);
      } catch (e) { /* fall through */ }
      var s = "";
      var i;
      for (i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]);
      return s;
    }
    function readShamirWordCount() {
      var sel = $("v2ShWc");
      var n = parseInt(sel && sel.value, 10) || mem.shamirWordCount || 12;
      if ([12, 15, 18, 21, 24].indexOf(n) < 0) n = 12;
      mem.shamirWordCount = n;
      return n;
    }
    function readShamirMN() {
      var sel = $("v2ShMN");
      var raw = sel && sel.value ? String(sel.value) : "2/3";
      var parts = raw.split("/");
      var m = parseInt(parts[0], 10) || 2;
      var n = parseInt(parts[1], 10) || 3;
      mem.shamirMN = { m: m, n: n };
      return mem.shamirMN;
    }
    function kSubsets(items, k) {
      var acc = [];
      function walk(start, picked) {
        if (picked.length === k) {
          acc.push(picked.slice());
          return;
        }
        var i;
        for (i = start; i < items.length; i++) {
          picked.push(items[i]);
          walk(i + 1, picked);
          picked.pop();
        }
      }
      walk(0, []);
      return acc;
    }
    var shwc = $("v2ShWc");
    if (shwc) {
      shwc.addEventListener("change", function () {
        readShamirWordCount();
      });
    }
    var shp = $("v2ShPhrase");
    if (shp) {
      shp.addEventListener("click", async function () {
        var wc = readShamirWordCount();
        mem.shamirMnemonic = await BIP39Lab.generateMnemonic(wc);
        mem.shamirShares = null;
        mem.shamirDone = false;
        var card = $("v2ShCard");
        if (card) card.innerHTML = wordGridHtml(mem.shamirMnemonic, "v2ShWordGrid");
        replaceOsEntropy(mem.shamirMnemonic);
        var splitBtn = $("v2Sh");
        if (splitBtn) splitBtn.disabled = false;
        var comb0 = $("v2ShCombine");
        if (comb0) comb0.disabled = true;
        var try0 = $("v2ShTry");
        if (try0) try0.disabled = true;
        var box0 = $("v2ShRecombineIn");
        if (box0) box0.value = "";
        var story0 = $("v2ShStory");
        if (story0) {
          story0.innerHTML =
            "<strong>Classroom — what this split is</strong>" +
            classLines(
              "These " + wc + " words are the secret on this pad.",
              "Split will cut them into hex pieces.",
              "The result box will hold share lines only."
            );
        }
        var sout = $("v2ShOut");
        if (sout) {
          paintTone(sout, "");
          sout.textContent =
            "Not split yet. Click Split these words into shares — stay here.";
        }
        if (pause) pause.disabled = !mem.shamirMnemonic;
      });
    }
    var shmn = $("v2ShMN");
    if (shmn) {
      shmn.addEventListener("change", function () {
        readShamirMN();
      });
    }
    var sh = $("v2Sh");
    if (sh) sh.addEventListener("click", function () {
      var out = $("v2ShOut");
      if (!window.ShamirLab) {
        if (out) out.textContent = "ShamirLab missing.";
        return;
      }
      var phrase = String(mem.shamirMnemonic || "").trim();
      if (!phrase) {
        if (out) out.textContent = "Generate a practice phrase first.";
        return;
      }
      var mn = readShamirMN();
      var u8 = ShamirLab.utf8Encode(phrase);
      var shares = ShamirLab.splitSecret(u8, mn.m, mn.n);
      mem.shamirSecret = ShamirLab.toHex(u8);
      mem.shamirShares = shares;
      mem.shamirDone = false;
      var story = $("v2ShStory");
      if (story) {
        story.innerHTML =
          "<strong>Classroom — what this split is</strong>" +
          classLines(
            "Built from the " +
              phrase.split(/\s+/).filter(Boolean).length +
              " words still on this pad. One practice BIP-39 phrase " +
              iBip39() +
              " cut into " +
              mn.n +
              " classroom hex shares.",
            "Any " +
              mn.m +
              " of those " +
              mn.n +
              " rebuild the same words. Lose too many pieces and the phrase is gone.",
            "This recovers one secret. These pieces are not three separate wallets. A share cannot sign a spend. These are not SLIP-39 word shares. " +
              iSlip39()
          );
      }
      if (out) {
        paintTone(out, "");
        out.textContent = [
          "Phrase starts: " + phrase.split(/\s+/).slice(0, 3).join(" ") + " …",
          shares.map(ShamirLab.encodeShare).join("\n"),
          "Next: Combine any M, or paste M lines below and Try these M shares. Never fund. Not Trezor Suite."
        ].join("\n");
      }
      var box = $("v2ShRecombineIn");
      if (box) box.value = shares.map(ShamirLab.encodeShare).join("\n");
      var comb = $("v2ShCombine");
      if (comb) comb.disabled = false;
      var tryb = $("v2ShTry");
      if (tryb) tryb.disabled = false;
      if (pause) pause.disabled = !mem.shamirShares;
    });
    var shc = $("v2ShCombine");
    if (shc) shc.addEventListener("click", function () {
      var out = $("v2ShOut");
      if (!window.ShamirLab || !mem.shamirShares || !mem.shamirMnemonic) {
        if (out) out.textContent = "Split into shares first.";
        return;
      }
      var need = (mem.shamirMN && mem.shamirMN.m) || 2;
      var rec = ShamirLab.combineShares(mem.shamirShares.slice(0, need));
      var words = utf8DecodeU8(rec).trim();
      var match = words === String(mem.shamirMnemonic).trim();
      if (out) {
        paintTone(out, match ? "ok" : "bad");
        out.textContent = [
          "Combined any " + need + " of " + ((mem.shamirMN && mem.shamirMN.n) || 3) + ".",
          "Recovered words: " + words,
          "Match original phrase: " + match,
          "Educational hex. Not SLIP-39 Suite. A share cannot sign."
        ].join("\n");
      }
      mem.shamirDone = !!match;
      if (pause) pause.disabled = !mem.shamirDone;
    });
    var shTry = $("v2ShTry");
    if (shTry) {
      shTry.addEventListener("click", function () {
        var tout = $("v2ShTryOut");
        var box = $("v2ShRecombineIn");
        if (!window.ShamirLab || !mem.shamirMnemonic) {
          if (tout) tout.textContent = "Generate and split first.";
          return;
        }
        var need = (mem.shamirMN && mem.shamirMN.m) || 2;
        var raw = box && box.value ? String(box.value) : "";
        var lines = raw.split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
        if (lines.length < need) {
          if (tout) {
            paintTone(tout, "bad");
            tout.textContent =
              "Need at least " + need + " share lines. You pasted " + lines.length + ". Recovery failed — that is honest.";
          }
          return;
        }
        var parsed = [];
        var skipped = [];
        var i;
        for (i = 0; i < lines.length; i++) {
          try {
            parsed.push(ShamirLab.parseShare(lines[i]));
          } catch (e) {
            skipped.push(
              "line " +
                (i + 1) +
                " (" +
                (e && e.message ? e.message : e) +
                ")"
            );
          }
        }
        if (parsed.length < need) {
          if (tout) {
            paintTone(tout, "bad");
            tout.textContent =
              "Need at least " +
              need +
              " readable share:<index>:<hex> lines. Parsed " +
              parsed.length +
              (skipped.length ? "; skipped: " + skipped.join("; ") : "") +
              ". Recovery failed — that is honest.";
          }
          return;
        }
        var want = String(mem.shamirMnemonic).trim();
        var subsets = kSubsets(parsed, need);
        var hit = null;
        var lastErr = "";
        var si;
        for (si = 0; si < subsets.length; si++) {
          try {
            var rec = ShamirLab.combineShares(subsets[si]);
            var words = utf8DecodeU8(rec).trim();
            if (words === want) {
              hit = { words: words, used: subsets[si] };
              break;
            }
          } catch (e2) {
            lastErr = e2 && e2.message ? e2.message : String(e2);
          }
        }
        if (tout) {
          if (hit) {
            var idxs = hit.used
              .map(function (sh) {
                return sh.index;
              })
              .join(", ");
            paintTone(tout, "ok");
            tout.textContent = [
              "Tried " + parsed.length + " pasted share(s); threshold M=" + need + ".",
              "Any " + need + " working shares are enough. Used indices " + idxs +
                (parsed.length > need ? " (skipped a share that did not fit)." : "."),
              "Recovered words: " + hit.words,
              "Match original phrase: true",
              "These pieces rebuild the phrase on this pad.",
              "Educational hex. Not SLIP-39. A share cannot sign."
            ].join("\n");
            mem.shamirDone = true;
            if (pause) pause.disabled = false;
          } else {
            paintTone(tout, "bad");
            tout.textContent = [
              "Tried " + parsed.length + " pasted share(s); no set of " + need + " rebuilt the phrase.",
              lastErr ? "Last combine error: " + lastErr : "Garbage extra shares do not help if fewer than M are genuine.",
              "Recovery failed — that is honest.",
              "Educational hex. Not SLIP-39. A share cannot sign."
            ].join("\n");
          }
        }
      });
    }
    var s39b = $("v2S39");
    if (s39b) {
      s39b.addEventListener("click", function () {
        var out = $("v2S39Out");
        if (!window.Slip39Lab || typeof Slip39Lab.splitSingleGroup !== "function") {
          if (out) out.textContent = "Slip39Lab missing. Open the SLIP-39 room.";
          return;
        }
        var hex = Slip39Lab.randomMasterHex(16);
        var shares = Slip39Lab.splitSingleGroup(hex, 2, 3, "");
        mem.slip39Hex = hex;
        mem.slip39Shares = shares;
        mem.slip39Done = false;
        mem.slip39TriedOne = false;
        mem.slip39TriedTwo = false;
        mem.slip39PpDone = false;
        if (out) {
          paintTone(out, "");
          var dump = [
            "Master hex (practice): " + hex,
            shares.map(function (line, i) { return "share " + (i + 1) + ": " + line; }).join("\n"),
            "Edit this pad or the three boxes. Delete a share line, then Try 1 (fail) or any 2 (match)."
          ].join("\n");
          if (out.tagName === "TEXTAREA") out.value = dump;
          else out.textContent = dump;
        }
        var si;
        for (si = 0; si < 3; si++) {
          var el = $("v2S39s" + si);
          if (el) el.value = shares[si] || "";
        }
        var c = $("v2S39Combine");
        if (c) c.disabled = false;
        var try39 = $("v2S39Try");
        if (try39) try39.disabled = false;
        if (pause) pause.disabled = true;
        var chk = $("v2S39Check");
        if (chk) chk.innerHTML = slip39CheckHtml();
      });
    }
    var s39c = $("v2S39Combine");
    if (s39c) {
      s39c.addEventListener("click", function () {
        var out = $("v2S39Out");
        if (!window.Slip39Lab || !mem.slip39Shares || !mem.slip39Hex) {
          if (out) out.textContent = "Make practice SLIP-39 shares first.";
          return;
        }
        var rec = Slip39Lab.combineShares(mem.slip39Shares.slice(0, 2), "");
        var ok = Slip39Lab.matchExpected(rec, mem.slip39Hex);
        var tout = $("v2S39TryOut");
        var target = tout || out;
        if (target) {
          paintTone(target, ok ? "ok" : "bad");
          target.textContent = [
            "Combined 2 of 3 SLIP-39 word shares.",
            "Recovered master hex: " + rec,
            "Match: " + ok,
            "Practice only. Not a funded Trezor restore. Open the SLIP-39 room for passphrase/groups."
          ].join("\n");
        }
        mem.slip39Done = !!ok;
        if (ok) mem.slip39TriedTwo = true;
        var chk = $("v2S39Check");
        if (chk) chk.innerHTML = slip39CheckHtml();
        if (pause) pause.disabled = !(mem.slip39TriedOne && mem.slip39TriedTwo);
      });
    }
    var s39Try = $("v2S39Try");
    if (s39Try) {
      s39Try.addEventListener("click", function () {
        var tout = $("v2S39TryOut");
        if (!window.Slip39Lab || !mem.slip39Hex) {
          if (tout) tout.textContent = "Make practice SLIP-39 shares first.";
          return;
        }
        var boxes = [];
        var j;
        for (j = 0; j < 3; j++) {
          var t = $("v2S39s" + j);
          var line = t && t.value ? String(t.value).trim().replace(/\s+/g, " ") : "";
          if (line) boxes.push(line);
        }
        var printed = [];
        var dump = $("v2S39Out");
        var dumpRaw = dump && dump.tagName === "TEXTAREA" ? dump.value : dump && dump.textContent;
        String(dumpRaw || "")
          .split(/\n+/)
          .forEach(function (ln) {
            var m = /^share\s*\d+\s*:\s*(.+)$/i.exec(String(ln || "").trim());
            if (m && m[1].trim()) printed.push(m[1].trim().replace(/\s+/g, " "));
          });
        var picked =
          printed.length && (!boxes.length || printed.length < boxes.length) ? printed : boxes;
        if (picked.length < 2) {
          mem.slip39TriedOne = true;
          if (tout) {
            paintTone(tout, "bad");
            tout.textContent =
              "Need any 2 of the 3 SLIP-39 word lists. You filled " +
              picked.length +
              ". Recovery failed — that is honest. The hex is not rebuilt. Extra secret would not save a single list.";
          }
          var chk1 = $("v2S39Check");
          if (chk1) chk1.innerHTML = slip39CheckHtml();
          if (pause) pause.disabled = !(mem.slip39TriedOne && mem.slip39TriedTwo);
          return;
        }
        try {
          if (picked.length >= 3) {
            var rec3 = Slip39Lab.combineShares(picked.slice(0, 2), "");
            var ok3 = Slip39Lab.matchExpected(rec3, mem.slip39Hex);
            if (tout) {
              paintTone(tout, ok3 ? "warn" : "bad");
              tout.textContent = ok3
                ? [
                    "These three lists are correct — they are the full 2-of-3 backup (practice hex " + rec3 + ").",
                    "That is not the exercise. The exercise is to provide only 2 shares: clear one box and Try these 2 shares.",
                    "Any two of the three should rebuild. Combine any 2 of 3 is the shortcut.",
                    "SLIP-39 shares, not BIP-39 seeds. Lab only. Never fund."
                  ].join("\n")
                : [
                    "You filled all three lists, but they are not the practice shares.",
                    "Match practice hex: false. That is honest — not a fake secret."
                  ].join("\n");
            }
            return;
          }
          var rec = Slip39Lab.combineShares(picked.slice(0, 2), "");
          var ok = Slip39Lab.matchExpected(rec, mem.slip39Hex);
          if (tout) {
            paintTone(tout, ok ? "ok" : "bad");
            tout.textContent = [
              "Tried exactly 2 SLIP-39 share lists (the 2-of-3 exercise).",
              "Recovered master hex: " + rec,
              "Match practice hex: " + ok,
              ok
                ? "Those two people-share lists rebuild the practice secret. That is the drill."
                : "Those two lists did not rebuild the practice hex. Use two of the three printed shares.",
              "SLIP-39 shares, not BIP-39 seeds. Lab only. Never fund."
            ].join("\n");
          }
          if (ok) {
            mem.slip39Done = true;
            mem.slip39TriedTwo = true;
            var chk2 = $("v2S39Check");
            if (chk2) chk2.innerHTML = slip39CheckHtml();
            if (pause) pause.disabled = !(mem.slip39TriedOne && mem.slip39TriedTwo);
          }
        } catch (e) {
          if (tout) {
            paintTone(tout, "bad");
            tout.textContent =
              "Combine failed (" +
              (e && e.message ? e.message : e) +
              "). That is honest — the practice hex was not rebuilt.";
          }
        }
      });
    }
    var s39PpGo = $("v2S39PpGo");
    if (s39PpGo) {
      s39PpGo.addEventListener("click", function () {
        var out = $("v2S39PpOut");
        var aEl = $("v2S39HexA");
        var bEl = $("v2S39HexB");
        var tagA = $("v2S39TagA");
        var tagB = $("v2S39TagB");
        if (!window.Slip39Lab || !mem.slip39Shares || !mem.slip39Hex) {
          if (out) out.textContent = "Finish the 2-of-3 SLIP-39 drill first.";
          return;
        }
        var extra = (($("v2S39Pp") && $("v2S39Pp").value) || "").trim();
        var pair = mem.slip39Shares.slice(0, 2);
        var hexA = "";
        var hexB = "";
        try {
          hexA = Slip39Lab.combineShares(pair, "");
        } catch (eA) {
          hexA = "";
        }
        try {
          hexB = Slip39Lab.combineShares(pair, extra);
        } catch (eB) {
          hexB = "";
        }
        var matchA = !!(hexA && Slip39Lab.matchExpected(hexA, mem.slip39Hex));
        var matchB = !!(hexB && Slip39Lab.matchExpected(hexB, mem.slip39Hex));
        var differ = !!(hexA && hexB && hexA !== hexB);
        if (aEl) {
          paintTone(aEl, matchA ? "ok" : "bad");
          aEl.textContent = "Recovered hex:\n" + (hexA || "(failed)");
        }
        if (bEl) {
          paintTone(bEl, matchB ? "ok" : differ ? "warn" : "bad");
          bEl.textContent = "Recovered hex:\n" + (hexB || "(failed)");
        }
        if (tagA) {
          tagA.textContent = matchA
            ? "MATCHES the practice master (empty extra)."
            : "Does not match the practice master.";
        }
        if (tagB) {
          tagB.textContent = matchB
            ? "Also matches — you probably left the extra empty. Type lab."
            : differ
              ? "DIFFERENT vault. Same two papers. Extra secret changed the hex."
              : "Did not recover a distinct hex.";
        }
        if (out) {
          var okDemo = matchA && differ && !matchB;
          paintTone(out, okDemo ? "ok" : extra ? "warn" : "bad");
          out.textContent = [
            "Same two SLIP-39 lists. Two extras. Two results.",
            "Without extra: " + (matchA ? "matches practice hex." : "no match."),
            "With extra “" + extra + "”: " + (matchB ? "matches practice (extra was empty or unused)." : differ ? "different hex — another vault." : "no distinct result."),
            "This extra is SLIP-39 encryption, not a BIP-39 25th word, not a fourth share.",
            "One list would still fail. Practice only. Never fund."
          ].join("\n");
          mem.slip39PpDone = !!okDemo;
          if (pause) pause.disabled = !mem.slip39PpDone;
        }
      });
    }
    function inspectV2Psbt(raw, story) {
      var box = $("v2PsbtIn");
      if (box && raw != null && String(raw).length) box.value = String(raw);
      var src = (box && box.value) || raw || "";
      var r = BIP39Lab.inspectPsbt(src);
      var line = $("v2PsbtStoryLine");
      if (line) {
        line.textContent = story || "This tab never signs. There is no seed field.";
      }
      var out = $("v2PsbtOut");
      var teach = $("v2PsbtTeach");
      if (teach) {
        teach.innerHTML =
          "<strong>Classroom — what a PSBT is</strong>" +
          classLines(
            "A PSBT is an unfinished bitcoin send you can pass around without the seed.",
            "Hot software can build it; a cold device or a co-signer adds a signature later. Nobody pastes the twelve words.",
            "Inspect here. Sign on a device you trust. Broadcast from a machine you choose. This tab stops at inspect."
          );
      }
      if (!out) return;
      if (r.status !== "ok") {
        var refuse = /refus|secret/i.test(String(r.detail || ""));
        out.textContent = refuse
          ? "Refused. That looked like a seed or xprv. A payment package is not a backup. Paste a PSBT, not words.\nThis tab does not sign and does not broadcast."
          : "This blob is not a readable payment package. " +
            (r.detail || "unknown") +
            "\nThis tab does not sign and does not broadcast.";
        paintPsbtNet([]);
        if (pause) pause.disabled = false;
        return;
      }
      var prevs = extractPsbtPrevTxids(src);
      out.textContent = [
        "status ok — the file starts with the PSBT stamp (psbt\\xff). Classroom blob, not a funded spend.",
        "Partial signatures counted: " + (r.partialSigs != null ? r.partialSigs : 0) + ".",
        prevs.length
          ? "Prevout txid(s): " + prevs.join(" ")
          : "No on-chain txid or input prevout in this blob.",
        "This tab does not sign and does not broadcast."
      ].join("\n");
      paintPsbtNet(prevs);
      if (pause) pause.disabled = false;
    }
    function bindPsbt(id, raw, story) {
      var b = $(id);
      if (b) {
        b.addEventListener("click", function () {
          inspectV2Psbt(raw, story);
        });
      }
    }
    bindPsbt("v2Psbt", PSBT_MIN, "Empty global map after magic — package opened, no fields filled yet.");
    bindPsbt(
      "v2PsbtStory",
      PSBT_STORY,
      "Multisig / hardware story: software builds the package; a cold device or co-signer adds a partial signature elsewhere. This tab never signs."
    );
    bindPsbt("v2PsbtPartial", PSBT_PARTIAL, "Educational blob with extra map bytes — still inspect-only, not a funded spend.");
    var insp = $("v2PsbtInspect");
    if (insp) {
      insp.addEventListener("click", function () {
        inspectV2Psbt(($("v2PsbtIn") && $("v2PsbtIn").value) || "", "Inspected the box. This tab never signs.");
      });
    }
    var netAck = $("v2PsbtNetAck");
    if (netAck) {
      netAck.addEventListener("change", function () {
        var open = $("v2PsbtNetOpen");
        if (open) {
          var href = open.getAttribute("href") || "";
          open.hidden = !(netAck.checked && /txid=/.test(href));
        }
        maybeFetchPsbtNet();
      });
    }
    var netOpen = $("v2PsbtNetOpen");
    if (netOpen) {
      netOpen.addEventListener("click", function (ev) {
        var href = netOpen.getAttribute("href") || "";
        if (!netAck || !netAck.checked || !/txid=/.test(href)) ev.preventDefault();
      });
    }
    document.querySelectorAll("[data-v2-ex-txid]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = parseInt(btn.getAttribute("data-v2-ex-i") || "0", 10);
        mem.psbtExI = i;
        var ex = PSBT_EX_TX[i];
        document.querySelectorAll("[data-v2-ex-txid]").forEach(function (b) {
          b.classList.add("secondary");
        });
        btn.classList.remove("secondary");
        var msg = $("v2PsbtNetMsg");
        if (msg && ex) {
          msg.textContent = "Selected: " + ex.label + ". Tick leak-ack, then Inspect this transaction.";
        }
        var storyEl = $("v2TxStory");
        if (storyEl && ex) {
          var body =
            ex.label +
            " — " +
            ex.why +
            (ex.snap && ex.snap.story ? " " + ex.snap.story : "") +
            " This blue box is the classroom story. It is not the explorer payload.";
          storyEl.innerHTML = "<strong>What this is (classroom)</strong>" + body;
        }
        var live = $("v2PsbtNetLive");
        if (live && ex) {
          live.textContent =
            "Not fetched yet. Tick leak-ack, then Inspect. This column will show only chain fields (txid, confirm, block, in/out).";
        }
        var open = $("v2PsbtNetOpen");
        if (open) {
          open.hidden = true;
          open.removeAttribute("href");
        }
        psbtNetIds = [];
      });
    });
    var txInsp = $("v2TxInspect");
    if (txInsp) {
      txInsp.addEventListener("click", function () {
        var i = mem.psbtExI;
        var ex = i != null ? PSBT_EX_TX[i] : null;
        var live = $("v2PsbtNetLive");
        if (!ex) {
          if (live) live.textContent = "Select a named example first.";
          return;
        }
        paintPsbtNet(
          [ex.id],
          ex.label +
            " — " +
            ex.why +
            " Fetching /api/mempool/tx/ on this tab after leak-ack. True chain history, not the classroom PSBT."
        );
        if (pause) pause.disabled = false;
      });
    }
    function v2ApiGet(path, asText) {
      return v2FetchMempool(path, asText);
    }
    var UC10_FEE_CLASSROOM = {
      fastestFee: 8,
      halfHourFee: 4,
      hourFee: 2,
      economyFee: 1,
      minimumFee: 1,
      tip: 900000,
      count: 1234,
      vsize: 8000000
    };
    function paintUc10FeeSnap(b, tip, mp, live) {
      var vb = 140;
      function exampleSats(rate) {
        var a = Number(rate);
        if (!isFinite(a) || a < 0) return null;
        return Math.round(a * vb);
      }
      function satsToBtc(sats) {
        var n = Number(sats);
        if (!isFinite(n)) return "—";
        return (n / 1e8).toFixed(8);
      }
      var feeOut = $("v2FeeOut");
      if (feeOut) {
        feeOut.textContent = [
          "fastest     " + b.fastestFee + " sat/vB",
          "halfHour    " + b.halfHourFee + " sat/vB",
          "hour        " + b.hourFee + " sat/vB",
          "economy     " + b.economyFee + " sat/vB",
          "minimum     " + b.minimumFee + " sat/vB"
        ].join("\n");
      }
      var bandsEl = $("v2FeeBands");
      if (bandsEl) {
        var items = [
          ["fastest", b.fastestFee],
          ["½ hour", b.halfHourFee],
          ["hour", b.hourFee],
          ["economy", b.economyFee],
          ["minimum", b.minimumFee]
        ];
        bandsEl.innerHTML = items
          .map(function (pair) {
            var sats = exampleSats(pair[1]);
            var satsLabel = sats == null ? "—" : String(sats);
            return (
              '<div class="fee-band"><strong>' +
              pair[1] +
              "</strong><span>" +
              pair[0] +
              " sat/vB</span><span>~" +
              satsLabel +
              " sats @ " +
              vb +
              " vB</span></div>"
            );
          })
          .join("");
      }
      var ex = exampleSats(b.halfHourFee);
      var exFast = exampleSats(b.fastestFee);
      var feeEx = $("v2FeeExample");
      if (feeEx) {
        if (ex == null || exFast == null) {
          feeEx.textContent =
            "Example costs unavailable (invalid fee numbers). Estimates only — real txs vary.";
        } else {
          feeEx.textContent =
            "Example costs for ~" +
            vb +
            " vB: halfHour ≈ " +
            ex +
            " sats; fastest ≈ " +
            exFast +
            " sats (" +
            satsToBtc(ex) +
            " / " +
            satsToBtc(exFast) +
            " BTC). Estimates only — real txs vary." +
            (live
              ? ""
              : " Classroom sample — not today’s live mempool.");
        }
      }
      var trafficLines = [];
      if (isFinite(tip) && tip >= 0) trafficLines.push("Tip block height: " + tip);
      else trafficLines.push("Tip height: unknown");
      if (mp && mp.count != null && isFinite(Number(mp.count))) {
        trafficLines.push("Mempool tx count: " + mp.count);
        if (mp.vsize != null) trafficLines.push("Mempool vsize: " + mp.vsize + " vB");
      } else {
        trafficLines.push("Mempool: unknown");
      }
      if (!live) {
        trafficLines.push("Classroom snapshot (same layout as Network). Live proxy and mempool.space did not answer. Not a fake zero.");
      }
      var trafficOut = $("v2TrafficOut");
      if (trafficOut) trafficOut.textContent = trafficLines.join("\n");
      var resBox = $("v2SnapResult");
      if (resBox) resBox.hidden = false;
    }
    function v2NetAckOn() {
      var a = $("v2NetAck");
      return !!(a && a.checked);
    }
    function v2NetEnable() {
      var on = v2NetAckOn();
      ["v2NetSnap", "v2NetBal"].forEach(function (id) {
        var b = $(id);
        if (b) b.disabled = !on;
      });
    }
    var netAck10 = $("v2NetAck");
    if (netAck10) {
      netAck10.addEventListener("change", v2NetEnable);
      v2NetEnable();
    }
    var netSnap = $("v2NetSnap");
    if (netSnap) {
      netSnap.addEventListener("click", function () {
        var st = $("v2SnapStatus");
        var resBox = $("v2SnapResult");
        function setSnap(text, kind) {
          if (!st) return;
          st.textContent = text;
          st.className = "status" + (kind ? " " + kind : "");
        }
        if (!v2NetAckOn()) {
          setSnap("Tick leak-ack first. This tab did not fetch.", "err");
          return;
        }
        setSnap("Fetching public fee/traffic data (via lab proxy)…", "");
        if (resBox) resBox.hidden = true;
        function finishSnap(b, tip, mp, live) {
          paintUc10FeeSnap(b, tip, mp, live);
          setSnap(
            live
              ? "Snapshot OK (public API)."
              : "Classroom snapshot (live proxy did not answer). Same Fees & traffic layout as Network. Not today’s rates. Not a fake zero.",
            live ? "ok" : "warn"
          );
          mem.netSnap = true;
          if (pause) pause.disabled = false;
        }
        var feesP = v2ApiGet("/v1/fees/recommended", false);
        var tipP = v2ApiGet("/blocks/tip/height", true).catch(function () { return ""; });
        var memP = v2ApiGet("/mempool", false).catch(function () { return null; });
        Promise.all([feesP, tipP, memP])
          .then(function (parts) {
            var fees = parts[0] || {};
            var keys = ["fastestFee", "halfHourFee", "hourFee", "economyFee", "minimumFee"];
            var k;
            for (k = 0; k < keys.length; k++) {
              if (fees[keys[k]] == null || isNaN(Number(fees[keys[k]]))) {
                throw new Error("Fees unavailable (invalid payload).");
              }
            }
            var b = {
              fastestFee: Number(fees.fastestFee),
              halfHourFee: Number(fees.halfHourFee),
              hourFee: Number(fees.hourFee),
              economyFee: Number(fees.economyFee),
              minimumFee: Number(fees.minimumFee)
            };
            var tip = parseInt(String(parts[1] || "").trim(), 10);
            var mp = parts[2] || {};
            finishSnap(b, tip, mp, true);
          })
          .catch(function () {
            var c = UC10_FEE_CLASSROOM;
            finishSnap(
              {
                fastestFee: c.fastestFee,
                halfHourFee: c.halfHourFee,
                hourFee: c.hourFee,
                economyFee: c.economyFee,
                minimumFee: c.minimumFee
              },
              c.tip,
              { count: c.count, vsize: c.vsize },
              false
            );
          });
      });
    }
    function paintUc10BalRows(rows, miss) {
      var tbody = $("v2BalTableBody");
      var st = $("v2BalStatus");
      var bout = $("v2NetBalOut");
      if (tbody) {
        tbody.innerHTML = "";
        if (!rows.length) {
          tbody.innerHTML = '<tr class="empty-row"><td colspan="5">No balances yet.</td></tr>';
        } else {
          rows.forEach(function (r, i) {
            var tr = document.createElement("tr");
            var bal =
              r.satoshis == null
                ? "—"
                : r.status === "ok" && r.satoshis === 0
                  ? "0 (empty)"
                  : String(r.satoshis);
            [String(i), r.address, r.status, bal, r.detail || ""].forEach(function (text, j) {
              var td = document.createElement("td");
              td.textContent = text;
              if (j === 1) td.className = "addr";
              if (j === 3 && r.status === "ok" && r.satoshis === 0) {
                td.className = "bal-zero-ok";
                td.title = "Valid empty balance — API returned ok with 0 sats";
              }
              tr.appendChild(td);
            });
            tbody.appendChild(tr);
          });
        }
      }
      var okN = rows.filter(function (r) { return r.status === "ok"; }).length;
      var unk = rows.length - okN;
      var line = miss
        ? miss
        : "Done: " + okN + " ok, " + unk + " unknown/error (fail-closed; no fake zeros on failure).";
      if (st) {
        st.textContent = line;
        st.className = "status" + (miss ? " err" : unk ? "" : " ok");
      }
      if (bout) {
        bout.hidden = true;
        bout.textContent = line + " " + rows.map(function (r) {
          return r.address + " " + r.status + " " + (r.satoshis == null ? "—" : r.satoshis);
        }).join("; ");
      }
    }
    var netBal = $("v2NetBal");
    if (netBal) {
      netBal.addEventListener("click", function () {
        var st = $("v2BalStatus");
        var inp = $("v2NetAddr");
        var addr = inp && inp.value ? String(inp.value).trim() : "";
        if (!v2NetAckOn()) {
          if (st) {
            st.textContent = "Tick leak-ack first. This tab did not fetch.";
            st.className = "status err";
          }
          return;
        }
        if (/seed|mnemonic|xprv|abandon /i.test(addr) || (addr && addr.split(/\s+/).length >= 12)) {
          paintUc10BalRows([], "Refused. That looked like a seed. Address-only. Never the words.");
          return;
        }
        if (!/^(bc1|[13]|tb1|[mn2])[a-zA-HJ-NP-Z0-9]{14,}$/.test(addr)) {
          paintUc10BalRows([], "Need a bitcoin address (bc1… / 1… / 3…). Unknown until then — not a fake 0.");
          return;
        }
        if (st) {
          st.textContent = "Fetching 1 address…";
          st.className = "status";
        }
        v2ApiGet("/address/" + encodeURIComponent(addr), false)
          .then(function (data) {
            var chain = (data && data.chain_stats) || {};
            if (chain.funded_txo_sum == null && chain.spent_txo_sum == null) {
              paintUc10BalRows([{
                address: addr,
                status: "unknown",
                satoshis: null,
                detail: "missing chain_stats sums"
              }]);
              return;
            }
            var funded = Number(chain.funded_txo_sum || 0);
            var spent = Number(chain.spent_txo_sum || 0);
            if (!isFinite(funded) || !isFinite(spent)) {
              paintUc10BalRows([{
                address: addr,
                status: "unknown",
                satoshis: null,
                detail: "non-numeric chain_stats"
              }]);
              return;
            }
            var sats = funded - spent;
            var via = v2LastMempoolVia || "mempool.space";
            var detail = via;
            if (sats === 0) {
              detail = via + " · 0 sats is a valid empty result (not a fetch error)";
            }
            paintUc10BalRows([{
              address: addr,
              status: "ok",
              satoshis: sats,
              detail: detail
            }]);
          })
          .catch(function (e) {
            var m = e && e.message ? String(e.message) : String(e);
            paintUc10BalRows([{
              address: addr,
              status: "unknown",
              satoshis: null,
              detail: /HTTP 404/.test(m) ? "not found" : m
            }]);
          });
      });
    }
    var uc2q = $("v2Uc2Quiz");
    if (uc2q) {
      uc2q.querySelectorAll("[data-quiz]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var box = $("v2QuizMsg");
          if (btn.getAttribute("data-quiz") === "bad") {
            btn.classList.remove("is-picked");
            box.className = "msg-bad";
            var whyEl = btn.querySelector(".v2-quiz-why");
            box.textContent =
              (whyEl && whyEl.textContent) ||
              btn.getAttribute("data-why") ||
              "Wrong.";
            if (pause) pause.disabled = true;
            return;
          }
          btn.classList.toggle("is-picked");
          var nOk = uc2q.querySelectorAll('[data-quiz="ok"].is-picked').length;
          if (nOk === 2) {
            box.className = "msg-ok";
            box.textContent = "Correct. Both right sentences are selected.";
            if (pause) pause.disabled = false;
          } else {
            box.className = "";
            box.textContent = "";
            if (pause) pause.disabled = true;
          }
        });
      });
    } else if (document.querySelector(".v2-quiz-q")) {
      document.querySelectorAll("[data-quiz][data-qi]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var ok = btn.getAttribute("data-quiz") === "ok";
          var qi = btn.getAttribute("data-qi");
          var wrap = document.querySelector('.v2-quiz-q[data-qi="' + qi + '"]');
          var box = $("v2QuizMsg");
          var whyEl = btn.querySelector(".v2-quiz-why");
          var msg = whyEl && whyEl.textContent ? whyEl.textContent : ok ? "Correct." : "Wrong.";
          box.className = ok ? "msg-ok" : "msg-bad";
          box.textContent = msg;
          if (wrap) wrap.setAttribute("data-answered", ok ? "ok" : "bad");
          var qs = document.querySelectorAll(".v2-quiz-q");
          var all = true;
          qs.forEach(function (q) {
            if (q.getAttribute("data-answered") !== "ok") all = false;
          });
          if (pause) pause.disabled = !all;
        });
      });
    } else {
      document.querySelectorAll("[data-quiz]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var ok = btn.getAttribute("data-quiz") === "ok";
          var box = $("v2QuizMsg");
          var whyEl = btn.querySelector(".v2-quiz-why");
          box.className = ok ? "msg-ok" : "msg-bad";
          box.textContent = whyEl && whyEl.textContent
            ? whyEl.textContent
            : ok
              ? "Correct."
              : "Wrong. That is not what this track teaches.";
          if (ok && pause) pause.disabled = false;
        });
      });
    }
    if ($("v2RestoreHide")) {
      $("v2RestoreHide").addEventListener("click", function () {
        mem.restoreHidden = true;
        var card = $("v2Card");
        if (card) card.classList.add("v2-hidden");
      });
    }
    if ($("v2RestoreFill")) {
      $("v2RestoreFill").addEventListener("click", function () {
        var w = (mem.mnemonic || "").split(/\s+/).filter(Boolean);
        var n = restoreWordCount();
        var i;
        for (i = 0; i < n; i++) {
          var inp = $("v2RestoreW" + i);
          if (inp) inp.value = w[i] || "";
        }
      });
    }
    if ($("v2RestoreCheck")) {
      $("v2RestoreCheck").addEventListener("click", async function () {
        var typed = [];
        var n = restoreWordCount();
        for (var i = 0; i < n; i++) {
          var inp = $("v2RestoreW" + i);
          typed.push(inp ? String(inp.value || "").trim().toLowerCase() : "");
        }
        var m = typed.join(" ");
        var box = $("v2RestoreMsg");
        var valid = window.BIP39Lab && (await BIP39Lab.validateMnemonic(m));
        if (!valid) {
          mem.restoreOk = false;
          if (box) {
            box.className = "msg-bad";
            box.textContent = "Checksum failed. A word is wrong or out of order. Do not fund.";
          }
          if (pause) pause.disabled = true;
          return;
        }
        var r = await BIP39Lab.deriveAddresses(m, "", { network: currentNet(), count: 1, account: 0, change: 0 });
        var addr = r.rows && r.rows[0] ? r.rows[0].bip84_p2wpkh : "";
        var match = addr && addr === mem.restoreAddr;
        mem.restoreOk = !!match;
        if (box) {
          box.className = match ? "msg-ok" : "msg-bad";
          box.textContent = match
            ? "Checksum ok. Same receive address as before. Restore from paper worked."
            : "Words checksum, but address does not match the hidden card.";
        }
        if (pause) pause.disabled = !match;
      });
    }
    document.querySelectorAll("[data-amt] [data-bin]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        mem.tier = mem.tier || {};
        var row = btn.closest("[data-amt]");
        var amt = row.getAttribute("data-amt");
        var bin = btn.getAttribute("data-bin");
        mem.tier[amt] = bin;
        row.querySelectorAll("[data-bin]").forEach(function (b) {
          b.className = "btn secondary btn-sm";
        });
        btn.className = "btn btn-sm";
        var want = { coffee: "phone", mid: "hww", large: "mofn" };
        var out = $("v2TierOut");
        var btcEl = $("v2TierBtc-" + amt);
        var drainWrap = $("v2TierDrainWrap-" + amt);
        var drainBar = $("v2TierDrain-" + amt);
        var startBtc = parseFloat(row.getAttribute("data-btc") || "0");
        row.classList.remove("is-frozen");
        if (drainWrap) drainWrap.classList.add("v2-hidden");
        if (btcEl && !isNaN(startBtc)) btcEl.textContent = startBtc + " BTC";
        if (out) out.className = "control-help";
        if (bin === "exchange") {
          row.classList.add("is-frozen");
          if (out) {
            out.className = "control-help msg-bad";
            out.textContent =
              "Wrong. Exchange is they-hold. The number stays — they still have it. Pick Phone / One HWW / 2-of-3 on this row. Need Daily → Phone, Mid → One HWW, Large → 2-of-3.";
          }
          if (pause) pause.disabled = true;
          return;
        }
        if ((amt === "mid" || amt === "large") && bin === "phone") {
          if (drainWrap) drainWrap.classList.remove("v2-hidden");
          if (out) {
            out.className = "control-help msg-bad";
            out.textContent =
              "Wrong. Phone is only for daily coffee. One stolen phone takes this stack. Mid → One HWW. Large → 2-of-3.";
          }
          if (pause) pause.disabled = true;
          drainToZero(drainBar, btcEl, true, function () {
            if (btcEl) btcEl.textContent = "0.000 BTC stolen";
          }, startBtc);
          return;
        }
        if (amt === "coffee" && bin === "mofn") {
          if (out) {
            out.className = "control-help msg-bad";
            out.textContent =
              "Wrong. 2-of-3 is for the large stack, not coffee. Daily → Phone.";
          }
          if (pause) pause.disabled = true;
          return;
        }
        var ok =
          mem.tier.coffee === want.coffee &&
          mem.tier.mid === want.mid &&
          mem.tier.large === want.large;
        if (out) {
          out.className = "control-help" + (ok ? " msg-ok" : "");
          out.textContent = ok
            ? "Placed: 0.001 phone · 0.184 hardware · 2.0 2-of-3. Continue is unlocked."
            : "Keep placing. Need Daily → Phone, Mid → One HWW, Large → 2-of-3.";
        }
        if (pause) pause.disabled = !ok;
      });
    });
    document.querySelectorAll("[data-inh-kit]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-inh-kit");
        var st = inhState();
        st.kits[id] = true;
        document.querySelectorAll("[data-inh-kit]").forEach(function (b) {
          b.classList.toggle("is-on", !!st.kits[b.getAttribute("data-inh-kit")]);
        });
        var lines = {
          chat: "Fail. Chat is a copy you cannot unsend. The words are now in someone else's backup of the thread.",
          nopass: "Fail. They rebuild the empty extra-secret wallet. The funded vault stays shut. The extra secret is a second object.",
          onekey: "Fail. One key cannot meet two-of-three. One Shamir share cannot rebuild the secret either.",
          later: "Fail. The first missing object shows up when you cannot name it. Debug now."
        };
        var o = $("v2InhKitOut");
        if (o) {
          o.className = "msg-bad";
          o.textContent = lines[id] || "";
        }
        st.kitMsg = lines[id] || "";
        if (pause) pause.disabled = !inhKitsDone();
      });
    });
    document.querySelectorAll("[data-inh-shape]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var st = inhState();
        st.shape = btn.getAttribute("data-inh-shape") || "";
        st.packed = false;
        document.querySelectorAll("[data-inh-shape]").forEach(function (b) {
          b.classList.toggle("is-on", b.getAttribute("data-inh-shape") === st.shape);
        });
        if (pause) pause.disabled = true;
      });
    });
    document.querySelectorAll("[data-inh-pack]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var st = inhState();
        var id = btn.getAttribute("data-inh-pack");
        st.pack[id] = !st.pack[id];
        st.packed = false;
        btn.classList.toggle("is-on", !!st.pack[id]);
        if (pause) pause.disabled = true;
      });
    });
    if ($("v2InhBuild")) {
      $("v2InhBuild").addEventListener("click", function () {
        var st = inhState();
        var p = st.pack;
        var shapeLine =
          st.shape === "keys"
            ? "Shape: 2-of-3 keys. Packet holds the descriptor. People hold keys."
            : st.shape === "shares"
              ? "Shape: 2-of-3 shares. Packet holds how to combine. Shares stay apart."
              : st.shape === "packet"
                ? "Shape: one signer. Packet is a map to the metal/paper. Not a chat copy of the words."
                : "Shape: none. Pick one.";
        var lines = [
          shapeLine,
          "Policy / descriptor: " + (p.desc ? "yes" : "missing"),
          "Where objects live: " + (p.where ? "yes" : "missing"),
          "Next open-while-alive date: " + (p.date ? "yes" : "missing"),
          "Live recovery words in envelope: " + (p.seed ? "YES — refuse" : "no (correct)"),
          "Extra secret in same envelope: " + (p.pp ? "YES — refuse" : "no (correct)"),
          "Chat screenshot: " + (p.chat ? "YES — refuse" : "no (correct)")
        ];
        if (p.seed && p.pp) {
          lines.push("Refuse: words + extra secret in one envelope is the whole vault.");
        }
        var ok = inhPackOk();
        lines.push(ok ? "Packet OK. Map only. Practice, not a will." : "Packet refused. Need shape + map ticks. Never seed, extra secret, or chat.");
        st.packText = lines.join("\n");
        st.packed = ok;
        var pre = $("v2InhPackOut");
        if (pre) pre.textContent = st.packText;
        if (pause) pause.disabled = !ok;
      });
    }
    function inhTry(kind) {
      var st = inhState();
      var o = $("v2InhLiveOut");
      var msg = "";
      var cls = "msg-bad";
      if (kind === "chat") {
        st.failTry = true;
        msg = "Fail. The thread is not a vault. Anyone with the backup of the chat has the words.";
      } else if (kind === "nopass") {
        st.failTry = true;
        msg = "Fail. They open the empty extra-secret wallet. The funded one never appears.";
      } else if (kind === "one") {
        st.failTry = true;
        msg = "Fail. One key cannot spend a 2-of-3. Sit with them and name who holds the second key.";
      } else if (kind === "live") {
        if (!st.packed || !inhPackOk()) {
          msg = "No. Build a valid packet on the previous pad first (map only, no seed in the envelope).";
        } else if (!st.failTry) {
          msg = "Fail at least once first. The lesson is the missing object, not a green tick.";
        } else {
          st.liveOk = true;
          cls = "msg-ok";
          msg = "Pass (practice). You watched them open the map while you can still name a missing object. Not a will. No Sign.";
        }
      }
      st.liveMsg = msg;
      if (o) {
        o.className = cls;
        o.textContent = msg;
      }
      if (pause) pause.disabled = !(st.failTry && st.liveOk);
    }
    if ($("v2InhTryChat")) $("v2InhTryChat").addEventListener("click", function () { inhTry("chat"); });
    if ($("v2InhTryNopass")) $("v2InhTryNopass").addEventListener("click", function () { inhTry("nopass"); });
    if ($("v2InhTryOne")) $("v2InhTryOne").addEventListener("click", function () { inhTry("one"); });
    if ($("v2InhTryLive")) $("v2InhTryLive").addEventListener("click", function () { inhTry("live"); });
    document.querySelectorAll("[data-recv-pick]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var ok = btn.getAttribute("data-recv-pick") === "ok";
        mem.recvPickOk = ok;
        var o = $("v2RecvCmpOut");
        if (o) {
          o.className = ok ? "msg-ok" : "msg-bad";
          o.textContent = ok
            ? "Match. You read the middle, not only the ends."
            : "Fail. That string copies the ends and changes the middle. Do not tell them to send here.";
        }
        document.querySelectorAll("[data-recv-pick]").forEach(function (b) {
          b.classList.toggle("is-on", b === btn && ok);
        });
        if (pause) pause.disabled = !ok;
      });
    });
    document.querySelectorAll("[data-recv-wait]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var one = btn.getAttribute("data-recv-wait") === "1";
        mem.recvWait1 = one;
        var o = $("v2RecvWaitOut");
        var bal = $("v2SimBal");
        if (o) {
          o.className = one ? "msg-ok" : "msg-bad";
          o.textContent = one
            ? "Good. Seen is not yours yet. You waited."
            : "Fail. 0 confirmations can still vanish. Do not spend a first receive yet.";
        }
        if (bal) {
          bal.textContent = one
            ? "After ~1 confirmation: simulated 0.000184 tBTC you asked for (teaching only)."
            : "Balance: unknown (not 0). This tab did not look up the chain.";
        }
        if (pause) pause.disabled = !one;
      });
    });
    document.querySelectorAll("[data-recv-dust]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var leave = btn.getAttribute("data-recv-dust") === "leave";
        mem.recvDustOk = leave;
        var o = $("v2RecvDustOut");
        if (o) {
          o.className = leave ? "msg-ok" : "msg-bad";
          o.textContent = leave
            ? "Good. Bait stays untouched."
            : "Fail. Sweeping dust can link your coins. Leave it.";
        }
        if (pause) pause.disabled = !leave;
      });
    });
    document.querySelectorAll("[data-metal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-metal");
        mem.metalSeen = mem.metalSeen || {};
        mem.metalSeen[k] = true;
        mem.metalPick = k;
        document.querySelectorAll("[data-metal]").forEach(function (b) {
          b.classList.toggle("is-on", b.getAttribute("data-metal") === k);
        });
        var o = $("v2MetalOut");
        var copy = {
          al: { ok: false, t: "Aluminium melts around house-fire heat (~600°C). Turns to slag. Not a seed plate. Next stays off." },
          ss: { ok: true, t: "Stainless 304 / 316L melts far above a house fire (~1400°C). 304 is the common default. 316L holds up better near salt or long flood. Best balance for most people." },
          ti: { ok: true, t: "Titanium melts even higher (~1660°C) and resists corrosion well. Harder and costlier to stamp deep. Stainless is enough for a normal house." },
          pt: { ok: false, t: "Platinum is not a normal seed-backup product. Next stays off. Pick stainless or titanium." }
        };
        var row = copy[k] || { ok: false, t: "Tap a metal." };
        mem.metalMsg = row.t;
        mem.metalMsgOk = row.ok;
        if (o) {
          o.className = row.ok ? "msg-ok" : "msg-bad";
          o.textContent = row.t;
        }
        if (pause) pause.disabled = !row.ok;
      });
    });
    if ($("v2FourRand")) {
      $("v2FourRand").addEventListener("click", async function () {
        if (window.BIP39Lab && typeof BIP39Lab.generateMnemonic === "function") {
          mem.fourWords = String(await BIP39Lab.generateMnemonic(12)).trim().split(/\s+/).filter(Boolean);
        }
        renderTrack();
      });
    }
    if ($("v2XorMakeSrc") || $("v2XorMake12")) {
      var makeBtn = $("v2XorMakeSrc") || $("v2XorMake12");
      makeBtn.addEventListener("click", async function () {
        if (!window.BIP39Lab) return;
        var sel = $("v2XorWordN");
        var n = sel ? parseInt(sel.value, 10) : 12;
        if (!xorIsValidLen(n)) n = 12;
        mem.xorSrc = await BIP39Lab.generateMnemonic(n);
        mem.xorA = "";
        mem.xorB = "";
        mem.xorAll = false;
        mem.xorFail = false;
        mem.xorRec = "";
        renderTrack();
      });
    }
    if ($("v2XorSplit")) {
      $("v2XorSplit").addEventListener("click", async function () {
        var B = window.BIP39Lab;
        var src = xorSrcPhrase();
        var o = $("v2XorSplitOut");
        var n = xorWordCount(src);
        if (!B || typeof B.mnemonicToEntropyBytes !== "function" || typeof B.mnemonicFromEntropyBytes !== "function") {
          if (o) o.textContent = "XOR API missing. Hard-refresh the page.";
          return;
        }
        if (!xorIsValidLen(n)) {
          if (o) {
            o.className = "msg-bad";
            o.textContent = "Need a BIP-39 source of 12, 15, 18, 21, or 24 words.";
          }
          return;
        }
        try {
          var orig = B.mnemonicToEntropyBytes(src);
          var a = new Uint8Array(orig.length);
          (window.crypto || crypto).getRandomValues(a);
          var b = xorBytes(orig, a);
          mem.xorOrig = src;
          mem.xorA = B.mnemonicFromEntropyBytes(a);
          mem.xorB = B.mnemonicFromEntropyBytes(b);
          mem.xorAll = false;
          mem.xorFail = false;
          mem.xorRec = "";
          if (o) {
            o.className = "msg-ok";
            o.textContent =
              "Split done. Two " + n + "-word parts. Next pad shows them. Do not fund.";
          }
          if (pause) pause.disabled = false;
        } catch (err) {
          if (o) {
            o.className = "msg-bad";
            o.textContent = String(err && err.message ? err.message : err);
          }
        }
      });
    }
    if ($("v2XorHide") || $("v2XorOne")) {
      var hideBtn = $("v2XorHide") || $("v2XorOne");
      hideBtn.addEventListener("click", function () {
        mem.xorFail = true;
        mem.xorAll = false;
        mem.xorRec = "";
        var o = $("v2XorNeedAll");
        if (o) {
          o.className = "msg-bad";
          o.textContent =
            "Not enough parts. N-of-N needs every list. One part is not Shamir 2-of-3.";
        }
        var lab = $("v2XorRecLab");
        if (lab) {
          lab.className = "v2-xor-rec is-fail";
          lab.innerHTML =
            "<h4>Recovered words (lab result)</h4>" +
            '<p class="v2-xor-rec-empty" id="v2XorRecGrid">No recovered words — missing a part.</p>';
        }
        if (pause) pause.disabled = true;
      });
    }
    if ($("v2XorAll")) {
      $("v2XorAll").addEventListener("click", function () {
        var B = window.BIP39Lab;
        var o = $("v2XorNeedAll");
        if (!mem.xorA || !mem.xorB || !B || typeof B.mnemonicToEntropyBytes !== "function") {
          if (o) {
            o.className = "msg-bad";
            o.textContent = "Split first.";
          }
          return;
        }
        try {
          var ea = B.mnemonicToEntropyBytes(mem.xorA);
          var eb = B.mnemonicToEntropyBytes(mem.xorB);
          var rec = B.mnemonicFromEntropyBytes(xorBytes(ea, eb));
          var src = (mem.xorOrig || xorSrcPhrase()).replace(/\s+/g, " ").trim();
          var same = rec.replace(/\s+/g, " ").trim() === src;
          if (!same) {
            mem.xorRec = "";
            if (o) {
              o.className = "msg-bad";
              o.textContent = "Combine did not match the source card.";
            }
            var labBad = $("v2XorRecLab");
            if (labBad) {
              labBad.className = "v2-xor-rec is-fail";
              labBad.innerHTML =
                "<h4>Recovered words (lab result)</h4>" +
                '<p class="v2-xor-rec-empty" id="v2XorRecGrid">Combine did not match.</p>';
            }
            return;
          }
          mem.xorAll = true;
          mem.xorRec = rec;
          if (o) {
            o.className = "msg-ok";
            o.textContent =
              "All parts present. Source words restored. N-of-N, not Shamir. Do not fund.";
          }
          var labOk = $("v2XorRecLab");
          if (labOk) {
            labOk.className = "v2-xor-rec is-ok";
            labOk.innerHTML =
              "<h4>Recovered words (lab result)</h4>" + wordGridHtml(rec, "v2XorRecGrid");
          }
          if (pause) pause.disabled = !(mem.xorFail && mem.xorAll);
        } catch (err) {
          if (o) {
            o.className = "msg-bad";
            o.textContent = String(err && err.message ? err.message : err);
          }
        }
      });
    }
    if ($("v2DescRefreshLab")) {
      $("v2DescRefreshLab").addEventListener("click", async function () {
        var B = window.BIP39Lab;
        var note = $("v2DescSrcNote");
        if (!B || typeof B.exportWatchOnly !== "function" || typeof B.descriptorsFromWatchOnly !== "function") {
          if (note) note.textContent = "Descriptor API missing.";
          return;
        }
        var throwaway = false;
        if (!mem.mnemonic) {
          mem.mnemonic = await B.generateMnemonic(12);
          throwaway = true;
        }
        var wo = await B.exportWatchOnly(mem.mnemonic, "", {
          account: 0,
          network: mem.network === "main" ? "main" : "test"
        });
        var pack = B.descriptorsFromWatchOnly(wo, mem.network === "main" ? "main" : "test");
        var rows = (pack && pack.descriptors) || [];
        mem.descPackRows = rows;
        mem.descRefreshed = rows.length > 0;
        mem.descChain = null;
        mem.descNote = throwaway
          ? "Throwaway 12-word practice phrase generated for this pad. Not a funded seed."
          : "Using the live practice phrase already on this tab.";
        if (note) note.textContent = mem.descNote;
        document.querySelectorAll("[data-desc-chain]").forEach(function (b) {
          b.disabled = !mem.descRefreshed;
          b.classList.remove("active");
          b.setAttribute("aria-selected", "false");
        });
        paintDescLabList();
        if (pause) pause.disabled = true;
      });
    }
    var descType = $("v2DescType");
    if (descType) {
      descType.querySelectorAll("[data-desc-purpose]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          mem.descPurpose = parseInt(btn.getAttribute("data-desc-purpose") || "84", 10) || 84;
          descType.querySelectorAll("[data-desc-purpose]").forEach(function (b) {
            var on = parseInt(b.getAttribute("data-desc-purpose"), 10) === mem.descPurpose;
            b.classList.toggle("active", on);
            b.setAttribute("aria-selected", on ? "true" : "false");
          });
          paintDescLabList();
        });
      });
    }
    var descChain = $("v2DescChain");
    if (descChain) {
      descChain.querySelectorAll("[data-desc-chain]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (!mem.descRefreshed) return;
          mem.descChain = parseInt(btn.getAttribute("data-desc-chain") || "0", 10) === 1 ? 1 : 0;
          descChain.querySelectorAll("[data-desc-chain]").forEach(function (b) {
            var on = parseInt(b.getAttribute("data-desc-chain"), 10) === mem.descChain;
            b.classList.toggle("active", on);
            b.setAttribute("aria-selected", on ? "true" : "false");
          });
          paintDescLabList();
        });
      });
    }
    if ($("v2DescList") && mem.descPackRows) paintDescLabList();
    if ($("v2DescExplain")) {
      $("v2DescExplain").addEventListener("click", function () {
        var B = window.BIP39Lab;
        var raw = ($("v2DescPaste") && $("v2DescPaste").value) || "";
        var out = $("v2DescExplainOut");
        if (!B || typeof B.explainDescriptor !== "function") {
          if (out) out.textContent = "API missing.";
          return;
        }
        var r = B.explainDescriptor(raw);
        var refuse = r.status !== "ok";
        mem.descExplain = r.status + ": " + r.detail;
        mem.descExplained = r.status === "ok";
        if (out) {
          out.className = refuse ? "out msg-bad" : "out msg-ok";
          out.textContent = mem.descExplain;
        }
        if (pause) pause.disabled = !mem.descExplained;
      });
    }
    if ($("v2Bip85Mint")) {
      $("v2Bip85Mint").addEventListener("click", async function () {
        var B = window.BIP39Lab;
        var o = $("v2Bip85MintOut");
        var note = $("v2Bip85ParentNote");
        if (!B || typeof B.deriveBip85Bip39Child !== "function") {
          if (o) o.textContent = "BIP-85 API missing. Hard-refresh the page.";
          return;
        }
        var n = xorWordCount(mem.mnemonic);
        var throwaway = !(n === 12 || n === 24);
        if (throwaway) {
          mem.mnemonic = await B.generateMnemonic(12);
        }
        try {
          var ppEl = $("v2EntPp");
          var parentPassphrase = ppEl ? String(ppEl.value || "") : "";
          var pack = B.deriveBip85Bip39Child(mem.mnemonic, { index: 0, passphrase: parentPassphrase });
          mem.bip85 = {
            child: pack.mnemonic,
            path: pack.path,
            parent: mem.mnemonic,
            throwaway: throwaway,
            parentAck: false
          };
          if (note) {
            note.textContent = throwaway
              ? "Throwaway 12-word parent generated for this pad. Not a funded seed."
              : "Using the live practice parent already on this tab.";
          }
          if (o) {
            o.className = "msg-ok";
            o.textContent = "Child minted. Next pad shows the words and path. Do not fund.";
          }
          if (pause) pause.disabled = false;
        } catch (err) {
          if (o) {
            o.className = "msg-bad";
            o.textContent = String(err && err.message ? err.message : err);
          }
        }
      });
    }
    if ($("v2Bip85Parent")) {
      $("v2Bip85Parent").addEventListener("click", function () {
        mem.bip85 = mem.bip85 || {};
        mem.bip85.parentAck = true;
        var o = $("v2Bip85NeedOut");
        if (o) {
          o.className = "msg-ok";
          o.textContent =
            "Parent backup is still required. Losing the parent loses this child. Do not fund.";
        }
        if (pause) pause.disabled = !(mem.bip85.child && mem.bip85.parentAck);
      });
    }
    if ($("v2Bip85Copy")) {
      $("v2Bip85Copy").addEventListener("click", function () {
        var t = (mem.bip85 && mem.bip85.child) || "";
        if (t && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(t).catch(function () {});
        }
      });
    }
    if ($("v2UtxoPick")) {
      $("v2UtxoPick").addEventListener("click", function () {
        mem.utxo = mem.utxo || {};
        mem.utxo.picked = "a";
        mem.utxo.shownChange = false;
        document.getElementById("v2UtxoPick").classList.add("is-on");
        var o = $("v2UtxoPickOut");
        if (o) o.textContent = "Selected: 0.05 coin. Next pad pays 0.04 and returns change.";
        if (pause) pause.disabled = false;
      });
    }
    if ($("v2UtxoChange")) {
      $("v2UtxoChange").addEventListener("click", async function () {
        await ensurePhrase();
        mem.utxo = mem.utxo || {};
        var r = await BIP39Lab.deriveAddresses(mem.mnemonic, "", {
          network: "test",
          count: 1,
          account: 0,
          change: 1
        });
        var addr = r.rows && r.rows[0] ? r.rows[0].bip84_p2wpkh || "" : "";
        var path =
          typeof BIP39Lab.formatPath === "function"
            ? BIP39Lab.formatPath(84, "test", 0, 1, 0)
            : "m/84'/1'/0'/1/0";
        mem.utxo.changeAddr = addr;
        mem.utxo.changePath = path;
        mem.utxo.shownChange = !!addr;
        mem.utxo.parentWords = mem.mnemonic;
        var out = $("v2UtxoChangeOut");
        if (out) out.innerHTML = "<code>" + addr + "</code>";
        var p = $("v2UtxoPath");
        if (p) p.textContent = "Change path " + path + ". Words unchanged. Pay 0.04 from 0.05. Leftover 0.01 on change.";
        var w = $("v2UtxoWords");
        if (w) w.textContent = "Practice words unchanged: " + xorWordCount(mem.mnemonic) + " words on this card.";
        if (pause) pause.disabled = !mem.utxo.shownChange;
      });
    }
    function paintTlClock() {
      var tl = tlState();
      var dayEl = $("v2TlDay");
      var fill = $("v2TlFill");
      var cap = $("v2TlHeirCap");
      var face = $("v2TlHeirFace");
      var day = tl.reset ? 0 : tl.expired ? 90 : tl.days || 0;
      if (dayEl) dayEl.textContent = String(day);
      if (fill) {
        fill.style.width = Math.min(100, (day / 90) * 100) + "%";
        fill.classList.toggle("is-full", !!(tl.expired && !tl.reset));
      }
      if (cap) {
        cap.textContent = tl.reset
          ? "locked again"
          : tl.expired
            ? "clock finished (practice)"
            : "cannot spend yet";
      }
      if (face) {
        face.classList.toggle("is-open", !!(tl.expired && !tl.reset));
        face.classList.toggle("is-lock", !(tl.expired && !tl.reset));
      }
    }
    if ($("v2TlArm")) {
      $("v2TlArm").addEventListener("click", function () {
        mem.tl = {
          armed: true,
          days: 0,
          expired: false,
          early: false,
          played: false,
          late: false,
          reset: false
        };
        var o = $("v2TlArmOut");
        if (o) o.textContent = "Armed at day 0. Next: the heir tries too soon.";
        paintTlClock();
        if (pause) pause.disabled = false;
      });
    }
    if ($("v2TlPlay")) {
      $("v2TlPlay").addEventListener("click", function () {
        var tl = tlState();
        var btn = $("v2TlPlay");
        if (btn) btn.disabled = true;
        var fill = $("v2TlFill");
        var dayEl = $("v2TlDay");
        if (fill) {
          fill.style.transition = "width 1.6s linear";
          fill.style.width = "100%";
        }
        if (mem.tlTimer) clearInterval(mem.tlTimer);
        var day = 0;
        mem.tlTimer = setInterval(function () {
          day += 15;
          if (day >= 90) {
            day = 90;
            clearInterval(mem.tlTimer);
            mem.tlTimer = 0;
            tl.days = 90;
            tl.expired = true;
            tl.played = true;
            if (dayEl) dayEl.textContent = "90";
            if (fill) fill.classList.add("is-full");
            renderTrack();
            return;
          }
          tl.days = day;
          if (dayEl) dayEl.textContent = String(day);
        }, 260);
      });
    }
    if ($("v2TlRefresh")) {
      $("v2TlRefresh").addEventListener("click", function () {
        var tl = tlState();
        tl.days = 0;
        tl.expired = false;
        tl.reset = true;
        var fill = $("v2TlFill");
        if (fill) {
          fill.style.transition = "width 0.4s ease";
          fill.style.width = "0%";
          fill.classList.remove("is-full");
        }
        paintTlClock();
        var o = $("v2TlOut");
        if (o) {
          o.className = "control-help msg-ok";
          o.textContent =
            "Owner showed up. Clock back to day 0. Heir locked again. This tab did not sign.";
        }
        if (pause) pause.disabled = false;
        renderTrack();
      });
    }
    if ($("v2TlHeir")) {
      $("v2TlHeir").addEventListener("click", function () {
        var tl = tlState();
        var o = $("v2TlOut");
        if (!tl.played) {
          tl.early = true;
          mem.tlHeirTried = true;
          if (o) {
            o.className = "control-help msg-bad";
            o.textContent =
              "Locked. Heir cannot spend yet. Timer has not expired. No Sign in this tab.";
          }
          renderTrack();
          return;
        }
        if (!tl.expired) {
          if (o) {
            o.className = "control-help msg-bad";
            o.textContent = "Locked. Heir cannot spend yet. No Sign in this tab.";
          }
          return;
        }
        tl.late = true;
        mem.tlHeirTried = true;
        if (o) {
          o.className = "control-help msg-ok";
          o.textContent =
            "Practice only: after inactivity the heir path would be allowed. This tab did not sign or broadcast.";
        }
        renderTrack();
      });
    }
    if ($("v2DescAck")) {
      $("v2DescAck").addEventListener("change", function () {
        mem.descAck = !!$("v2DescAck").checked;
        if (pause) pause.disabled = !mem.descAck;
      });
    }
    if ($("v2ElBip39")) {
      $("v2ElBip39").addEventListener("click", async function () {
        var phrase = mem.elPhrase || mem.mnemonic;
        if (!phrase || !window.BIP39Lab) return;
        try {
          var r = await BIP39Lab.deriveAddresses(phrase, "", { network: "test", count: 1 });
          var addr = (r.rows && r.rows[0] && r.rows[0].bip84_p2wpkh) || "";
          if (!/^tb1/.test(addr)) throw new Error("no tb1");
          mem.elAddr = addr;
          mem.elBip = true;
          if ($("v2ElAddr")) $("v2ElAddr").textContent = mem.elAddr;
          var elBtn = $("v2ElElectrum");
          if (elBtn) elBtn.disabled = false;
          $("v2ElBip39").className = "btn secondary";
        } catch (err) {
          mem.elBip = false;
          mem.elAddr = "";
          if ($("v2ElAddr")) {
            $("v2ElAddr").textContent =
              "BIP-39 checksum failed. This list is not a valid BIP-39 backup. This tab still will not invent Electrum.";
          }
          var elBtn2 = $("v2ElElectrum");
          if (elBtn2) elBtn2.disabled = true;
        }
        if (pause && mem.elBip && mem.elNote) pause.disabled = false;
      });
    }
    if ($("v2ElElectrum")) {
      $("v2ElElectrum").addEventListener("click", function () {
        if (!mem.elAddr || !/^tb1/.test(mem.elAddr)) return;
        mem.elNote =
          "Wrong vault. That struck-through tb1 is still the BIP-39 mailbox. Electrum’s mailbox is a different string — unknown here. This tab does not run Electrum and will not invent one.";
        var fake = $("v2ElElAddr");
        if (fake) {
          fake.textContent = mem.elAddr;
          fake.classList.add("is-wrong");
        }
        var o = $("v2ElOut");
        if (o) {
          o.className = "control-help msg-warn";
          o.textContent = mem.elNote;
        }
        if (pause && mem.elBip && mem.elNote) pause.disabled = false;
      });
    }
    document.querySelectorAll("[data-plate]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-plate");
        mem.plateKind = k;
        document.querySelectorAll("[data-plate]").forEach(function (b) {
          b.classList.toggle("is-on", b.getAttribute("data-plate") === k);
        });
        var o = $("v2PlateOut");
        var msg =
          k === "solid"
            ? "Solid punched plate: best durability. Deep punch, ~3–5 mm, no pieces to lose."
            : k === "tiles"
              ? "Tile cassette: heat or crush can spill tiles. Next stays off. Pick a solid punched plate."
              : "A photo of the plate is never a backup. Next stays off.";
        mem.plateMsg = msg;
        if (o) {
          o.className = k === "solid" ? "msg-ok" : "msg-bad";
          o.textContent = msg;
        }
        if (pause) pause.disabled = k !== "solid";
      });
    });
    document.querySelectorAll("[data-cj-piece]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-cj-piece") || "";
        var cj = cjMem();
        if (k === "cafe") cj.cafe = true;
        if (k === "salary") cj.salary = true;
        btn.classList.add("is-on");
        var both = !!(cj.cafe && cj.salary);
        var o = $("v2CjPieceOut");
        if (o) o.textContent = both ? "Two pieces. Next you will spend them." : "Tap the other leftover too.";
        if (pause) pause.disabled = !both;
      });
    });
    document.querySelectorAll("[data-cj-spend]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-cj-spend") || "";
        var cj = cjMem();
        var tx = $("v2CjTx");
        var msg = $("v2CjTxMsg");
        if (k === "both") {
          cj.combined = true;
          if (tx) {
            paintTone(tx, "bad");
            tx.textContent =
              "Classroom tx (not broadcast)\nIN  0.05  cafe leftover\nIN  0.13  salary leftover\nOUT 0.04  merchant\nOUT 0.14  change\nGuess: one owner. Combining linked the two stories.";
          }
          if (msg) {
            msg.className = "msg-bad";
            msg.textContent = cj.separate
              ? "You already saw the quieter spend. Combining was the leak."
              : "That leak is the lesson. Now spend only one piece.";
          }
        } else {
          if (!cj.combined) {
            if (msg) {
              msg.className = "msg-bad";
              msg.textContent = "Tap combine first so you see the guess. Then spend only one piece.";
            }
            if (pause) pause.disabled = true;
            return;
          }
          cj.separate = true;
          if (tx) {
            paintTone(tx, "ok");
            tx.textContent =
              "Classroom tx (not broadcast)\nIN  0.05  cafe leftover\nOUT 0.04  merchant\nOUT 0.01  change\nSalary 0.13 is unspent. The merchant payment does not point at the salary piece.";
          }
          if (msg) {
            msg.className = "msg-ok";
            msg.textContent = "You saw the leak, then the quieter spend. Next: equal outputs.";
          }
        }
        if (pause) pause.disabled = !(cj.combined && cj.separate);
      });
    });
    document.querySelectorAll("[data-cj-join]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-cj-join") || "";
        var cj = cjMem();
        var box = $("v2CjJoin");
        if (k === "hide") {
          cj.join = false;
          if (box) {
            paintTone(box, "bad");
            box.textContent = "Fail. Every input and output stays on the chain. Obfuscated is not invisible.";
          }
          if (pause) pause.disabled = true;
          return;
        }
        cj.join = true;
        if (box) {
          paintTone(box, "ok");
          box.textContent =
            "Classroom joint spend (idea only, no brand)\n5 inputs of 0.05 from 5 people\n5 outputs of 0.05\nWhich output is yours? Guess 1 of 5.\nEvery line is still public. Obfuscated ≠ invisible. Not a backup.";
        }
        if (pause) pause.disabled = false;
      });
    });
    document.querySelectorAll("[data-co-pol]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-co-pol") || "";
        var c = coMem();
        var o = $("v2CoPolOut");
        var ok = k === "you2";
        c.policy = ok ? "you2" : k;
        if (o) {
          o.className = ok ? "msg-ok" : "msg-bad";
          o.textContent = ok
            ? "2-of-3. Your two keys are enough to spend."
            : k === "they1"
              ? "Fail. One company key cannot spend. That would be steal."
              : "Fail. Needing all three is 3-of-3. This product is 2-of-3.";
        }
        if (pause) pause.disabled = !ok;
      });
    });
    document.querySelectorAll("[data-co-q]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var q = btn.getAttribute("data-co-q") || "";
        var a = btn.getAttribute("data-co-a") || "";
        var c = coMem();
        var want = { steal: "no", freeze: "no", help: "yes" };
        var right = want[q] === a;
        c[q] = a;
        var o = $("v2CoThreatOut");
        var all = c.steal === "no" && c.freeze === "no" && c.help === "yes";
        if (!right) {
          if (o) {
            o.className = "msg-bad";
            o.textContent =
              q === "steal"
                ? "Fail. One key cannot steal."
                : q === "freeze"
                  ? "Fail. You already have two keys. They are optional for this spend."
                  : "Fail. If you need their signature, they can refuse. That delays recovery. It is not theft.";
          }
          if (pause) pause.disabled = true;
          return;
        }
        if (o) {
          o.className = all ? "msg-ok" : "";
          o.textContent = all
            ? "Steal: no. Freeze while you have two keys: no. Refuse recovery help: yes."
            : "Correct so far. Finish all three.";
        }
        if (pause) pause.disabled = !all;
      });
    });

    document.querySelectorAll("[data-co-cloud]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-co-cloud") || "";
        var c = coMem();
        var o = $("v2CoCloudOut");
        var ok = k === "diff";
        c.cloud = k;
        if (o) {
          o.className = ok ? "msg-ok" : "msg-bad";
          o.textContent = ok
            ? "Correct. Encrypted cloud mobile-key backup is not BIP-39 paper."
            : "Fail. Cloud kit and BIP-39 paper are different recovery objects.";
        }
        if (pause) pause.disabled = !ok;
      });
    });
    document.querySelectorAll("[data-vd]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!mem.vaultDrill) mem.vaultDrill = { map: false, rebuild: false, nomap: false, vendor: false };
        var k = btn.getAttribute("data-vd") || "";
        if (k) mem.vaultDrill[k] = true;
        var vd = mem.vaultDrill;
        var all = !!(vd.map && vd.rebuild && vd.nomap && vd.vendor);
        var o = $("v2VaultDrillOut");
        if (o) {
          o.className = all ? "msg-ok" : "control-help";
          o.textContent = all
            ? "Map · rebuild · without-map error · vendor diversity — classroom complete."
            : "Ticked: " +
              ["map", "rebuild", "nomap", "vendor"].filter(function (x) { return vd[x]; }).join(", ") +
              " — keep going.";
        }
        if (pause) pause.disabled = !all;
      });
    });
    var ack14 = $("v2Uc14OfflineAck");
    if (ack14) {
      ack14.addEventListener("change", function () {
        if (pause) pause.disabled = !ack14.checked;
      });
      if (pause) pause.disabled = !ack14.checked;
    }
    document.querySelectorAll("[data-helper-role]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-helper-role") || "";
        var h = helperMem();
        var o = $("v2HelperRoleOut");
        var ok = k === "ok";
        h.role = ok ? "ok" : k;
        if (o) {
          o.className = ok ? "msg-ok" : "msg-bad";
          o.textContent = ok
            ? "Good. Process and map pointers — not the live seed."
            : k === "seed"
              ? "Fail. Do not give the helper funded words."
              : "Fail. A login alone is they-hold, not a recovery-contact drill.";
        }
        if (pause) pause.disabled = !ok;
      });
    });
    document.querySelectorAll("[data-helper-q]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var q = btn.getAttribute("data-helper-q") || "";
        var a = btn.getAttribute("data-helper-a") || "";
        var h = helperMem();
        var want = { safe: "yes", never: "yes" };
        var right = want[q] === a;
        h[q] = a;
        var o = $("v2HelperSafeOut");
        var all = h.safe === "yes" && h.never === "yes";
        if (!right) {
          if (o) {
            o.className = "msg-bad";
            o.textContent =
              q === "safe"
                ? "Fail. Helpers may hold map / packet instructions in this drill."
                : "Fail. Funded words must never go to the helper in chat.";
          }
          if (pause) pause.disabled = true;
          return;
        }
        if (o) {
          o.className = all ? "msg-ok" : "";
          o.textContent = all
            ? "Safe objects yes. Funded words never. Practice only."
            : "Correct so far. Finish both.";
        }
        if (pause) pause.disabled = !all;
      });
    });
    if ($("v2Fw")) {
      $("v2Fw").addEventListener("change", function () {
        if (pause) pause.disabled = !$("v2Fw").checked;
      });
    }
    document.querySelectorAll("[data-laptop-seed]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var stay = btn.getAttribute("data-laptop-seed") === "stay-hot";
        document.querySelectorAll("[data-laptop-seed]").forEach(function (b) {
          b.classList.toggle("is-on", b === btn);
        });
        var o = $("v2CerOut");
        var hwAmt = $("v2VaultHwAmt");
        var hwNote = $("v2VaultHwNote");
        if (o) {
          o.className = stay ? "msg-ok" : "msg-bad";
          o.textContent = stay
            ? "Two vaults. The notes-file coins stay a software wallet. The device starts a new seed that never touched this computer."
            : "Wrong. The device now holds the same words the laptop already saw. A thief on the laptop still has them. Not cold.";
        }
        if (hwAmt) hwAmt.textContent = stay ? "new seed · separate vault" : "0.184 BTC · same words as laptop";
        if (hwNote) {
          hwNote.textContent = stay
            ? "Savings can live here. The laptop phrase is a different wallet and stays hot."
            : "Same vault as the notes file. Putting it in a metal box did not make it cold.";
        }
        var lapAmt = $("v2VaultLaptopAmt");
        var lapWrap = $("v2VaultLaptopDrainWrap");
        var lapBar = $("v2VaultLaptopDrain");
        if (stay) {
          if (mem.drainTimer) {
            clearInterval(mem.drainTimer);
            mem.drainTimer = 0;
          }
          if (lapWrap) lapWrap.hidden = true;
          if (lapBar) {
            lapBar.classList.remove("is-loss");
            lapBar.style.width = "100%";
          }
          if (lapAmt) lapAmt.textContent = "0.184 BTC";
        } else {
          if (lapWrap) lapWrap.hidden = false;
          drainToZero(lapBar, lapAmt, true, function () {
            if (lapAmt) lapAmt.textContent = "0.000 BTC stolen";
            if (hwAmt) hwAmt.textContent = "0.000 BTC stolen";
          });
        }
        if (pause) pause.disabled = !stay;
      });
    });
    mem.loopClicks = mem.loopClicks || [];
    document.querySelectorAll("[data-loop]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var n = parseInt(btn.getAttribute("data-loop"), 10);
        mem.loopClicks = mem.loopClicks || [];
        mem.loopClicks.push(n);
        var o = $("v2LoopOut");
        var seq = mem.loopClicks.slice(-4);
        var ok = seq.length >= 4 && seq[0] === 0 && seq[1] === 1 && seq[2] === 2 && seq[3] === 3;
        if (o) {
          o.textContent = ok
            ? "Build → hand-off → sign offline → broadcast elsewhere. This tab never signs."
            : "Tap 1 then 2 then 3 then 4. This tab never signs.";
        }
        if (pause) pause.disabled = !ok;
      });
    });
    document.querySelectorAll("[data-geo]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        mem.geo = mem.geo || {};
        var k = btn.getAttribute("data-geo");
        if (k === "garage") {
          var o = $("v2GeoOut");
          if (o) {
            o.className = "msg-bad";
            o.textContent = "Garage is the same building. Cluster.";
          }
          if (pause) pause.disabled = true;
          return;
        }
        mem.geo[k] = true;
        var ok = mem.geo.home && mem.geo.else && mem.geo.person;
        var o2 = $("v2GeoOut");
        if (o2) {
          o2.className = ok ? "msg-ok" : "";
          o2.textContent = ok ? "Three sites. Not clustered." : "Place home, elsewhere, and a person/institution.";
        }
        if (pause) pause.disabled = !ok;
      });
    });
    if ($("v2SpReuse")) {
      $("v2SpReuse").addEventListener("click", function () {
        spMem().reuse = true;
        var o = $("v2SpReuseOut");
        if (o) {
          paintTone(o, "bad");
          o.textContent =
            "Both payments used the same script. An outsider can link them. Next: a silent code.";
        }
        if (pause) pause.disabled = false;
      });
    }
    if ($("v2SpSend")) {
      $("v2SpSend").addEventListener("click", async function () {
        var sp = spMem();
        var out = await spClassroomOut(sp.sends.length + 1);
        sp.sends.push(out);
        renderTrack();
      });
    }
    document.querySelectorAll("[data-sp-import]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        spMem().importFail = true;
        var o = $("v2SpImportOut");
        if (o) {
          o.className = "msg-bad";
          o.textContent = "Refused. An old wallet will not find BIP-352 outputs. Coins can look lost.";
        }
        var sp = spMem();
        if (pause) pause.disabled = !(sp.importFail && sp.keyPick === "scan");
      });
    });
    if ($("v2DrFund")) {
      $("v2DrFund").addEventListener("click", function () {
        var d = mem.duress || {};
        if (!d.empty || !d.extra || d.empty === d.extra) {
          var bad = $("v2DrFundOut");
          if (bad) {
            bad.className = "msg-bad";
            bad.textContent = "The two addresses must differ. Generate practice words first.";
          }
          return;
        }
        d.funded = true;
        mem.duress = d;
        if ($("v2DrBalEmpty")) $("v2DrBalEmpty").textContent = "0.01 tBTC (practice)";
        if ($("v2DrBalExtra")) $("v2DrBalExtra").textContent = "0.50 tBTC (practice)";
        var o = $("v2DrFundOut");
        if (o) {
          o.className = "msg-ok";
          o.textContent = "Both vaults have practice coins. The strings must differ. Do not send real bitcoin here.";
        }
        if (pause) pause.disabled = false;
      });
    }
    document.querySelectorAll("[data-dr-pin]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-dr-pin") || "";
        mem.duress = mem.duress || {};
        var o = $("v2DrPinOut");
        if (k === "wipe-kill") {
          if (o) {
            o.className = "msg-bad";
            o.textContent = "Fail. Wipe deletes the chip’s copy. The coins stay on the chain.";
          }
          if (pause) pause.disabled = true;
          return;
        }
        if (k === "ledger") mem.duress.ledger = true;
        if (k === "wipe-ok") mem.duress.wipeOk = true;
        mem.duress.pinOk = !!(mem.duress.ledger && mem.duress.wipeOk);
        if (o) {
          o.className = mem.duress.pinOk ? "msg-ok" : "";
          o.textContent = mem.duress.pinOk
            ? "Device tricks change the box, not the chain."
            : k === "ledger"
              ? "Ledger: two PINs can map to two extras. Now the Coldcard wipe job."
              : "Wipe empties the chip. Now the Ledger two-PIN job.";
        }
        if (pause) pause.disabled = !mem.duress.pinOk;
      });
    });
    if ($("v2DrWipe")) {
      $("v2DrWipe").addEventListener("click", function () {
        mem.duress = mem.duress || {};
        mem.duress.wiped = true;
        var o = $("v2DrWipeOut");
        if (o) {
          paintTone(o, "ok");
          o.textContent =
            "Chip empty. Chain still has both practice vaults if you have the card + extras. Not safety advice.";
        }
        if (pause) pause.disabled = false;
      });
    }
    document.querySelectorAll("[data-sp-key]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-sp-key") || "";
        var sp = spMem();
        sp.keyPick = k;
        var o = $("v2SpKeyOut");
        var ok = k === "scan";
        if (o) {
          o.className = ok ? "msg-ok" : "msg-bad";
          o.textContent = ok
            ? "Scan looks. Spend spends. Words never go to an explorer."
            : k === "seed"
              ? "Fail. Never paste the twelve words into an explorer."
              : "Fail. A BIP-84 zpub lists a gap of addresses. It does not scan silent payments.";
        }
        if (pause) pause.disabled = !(sp.importFail && ok);
      });
    });
    wireCopyQr(document);
    document.querySelectorAll("[data-v2-dock]").forEach(function (a) {
      a.addEventListener("click", function () {
        var id = parseInt(a.getAttribute("data-v2-dock"), 10);
        var s = loadState();
        s.dock = { id: id, step: Math.max(0, stepsFor(id).length - 1) };
        saveState(s);
      });
    });
    var ex = $("v2Exit");
    var fin = $("v2Finish");
    if (ex && fin) {
      ex.addEventListener("change", function () { fin.disabled = !ex.checked; });
      fin.addEventListener("click", function () {
        if (!ex.checked) return;
        markComplete(current.id);
        pickerFilter = pathFor(current.id);
        renderPicker();
      });
    }
  }

  function fillPrintSheet(keepHidden) {
    var m = (mem.mnemonic || "").trim();
    var ol = $("printWordList");
    if (!ol) return;
    ol.innerHTML = "";
    var words = m.split(/\s+/).filter(Boolean);
    var n = words.length || 12;
    for (var i = 0; i < n; i++) {
      var li = document.createElement("li");
      li.textContent = words[i] || "________";
      ol.appendChild(li);
    }
    var sheet = $("printBackup");
    if (sheet && !keepHidden) {
      sheet.hidden = false;
      sheet.setAttribute("aria-hidden", "false");
    }
  }

  function wipeProgressStore() {
    function dropKey(store, key) {
      try { store.removeItem(key); } catch (e) { /* ignore */ }
    }
    function dropPrefixed(store) {
      var i;
      var keys = [];
      try {
        for (i = 0; i < store.length; i++) keys.push(store.key(i));
      } catch (e) { return; }
      keys.forEach(function (k) {
        if (k && (k === STORE || k.indexOf("bip39") === 0 || k.indexOf("bip39lab") === 0)) dropKey(store, k);
      });
    }
    try { dropPrefixed(sessionStorage); } catch (e) { /* ignore */ }
    try { dropPrefixed(localStorage); } catch (e2) { /* ignore */ }
    dropKey(sessionStorage, STORE);
    dropKey(localStorage, STORE);
    try {
      document.cookie.split(";").forEach(function (c) {
        var n = c.split("=")[0].trim();
        if (!n) return;
        document.cookie = n + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/";
        document.cookie = n + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/v2/";
      });
    } catch (e3) { /* ignore */ }
  }

  function hardRefresh() {
    wipeProgressStore();
    mem = { mnemonic: "", lastRows: null, cardAck: false, wordCount: 12, cosigners: emptyCosigners(), maxStep: 0, network: "test", addrType: "bip84", pathPurpose: 84, woPurpose: 86, woPack: null, entEvents: [], entMnemonic: "", entWordCount: 12, entPp: "" };
    pickerFilter = "start";
    current = { id: 1, step: 0 };
    try {
      var path = (window.location.pathname || "/v2/").split("?")[0];
      window.location.replace(path);
    } catch (e) {
      renderPicker();
      show("viewPicker");
    }
  }

  function clearSecrets() {
    mem.mnemonic = "";
    mem.lastRows = null;
    mem.cardAck = false;
    mem.cosigners = emptyCosigners();
    mem.shamirDone = false;
    mem.entEvents = [];
    mem.entMnemonic = "";
    mem.entWordCount = 12;
    mem.entPp = "";
    lastEntDelta = 0;
    if (current && (current.id === 1 || current.id === 2 || current.id === 6 || current.id === 14)) {
      if (current.id === 1 || current.id === 2 || current.id === 14) current.step = 0;
      renderTrack();
    } else {
      renderPicker();
    }
  }

  function boot() {
    document.addEventListener("input", function (ev) {
      var t = ev.target;
      if (!t || (t.id !== "ppA" && t.id !== "ppB")) return;
      scheduleCmpAddresses();
    });
    document.addEventListener("keyup", function (ev) {
      var t = ev.target;
      if (!t || (t.id !== "ppA" && t.id !== "ppB")) return;
      paintCmpEstimates();
    });
    if ($("v2Clear")) $("v2Clear").addEventListener("click", clearSecrets);
    if ($("v2HardRefresh")) $("v2HardRefresh").addEventListener("click", hardRefresh);
    if ($("btnBackPicker")) $("btnBackPicker").addEventListener("click", renderPicker);
    var rail = $("trackRail");
    if (rail) {
      rail.addEventListener("click", function (ev) {
        var b = ev.target.closest && ev.target.closest(".rail-jump");
        if (!b) return;
        jumpTo(parseInt(b.getAttribute("data-step"), 10));
      });
    }
    var strip = $("conceptStrip");
    if (strip) {
      strip.addEventListener("click", function (ev) {
        var b = ev.target.closest && ev.target.closest("[data-concept-step]");
        if (!b || b.disabled) return;
        jumpTo(parseInt(b.getAttribute("data-concept-step"), 10));
      });
    }
    var q = new URLSearchParams(location.search).get("uc");
    renderPicker();
    if ($("v2QrClose")) $("v2QrClose").addEventListener("click", hideV2Qr);
    if ($("v2QrModal")) {
      $("v2QrModal").addEventListener("click", function (ev) {
        if (ev.target === $("v2QrModal")) hideV2Qr();
      });
    }
    var pendingUc = null;
    var pendingDock = null;
    function resumeAfterAck() {
      if (pendingUc != null) {
        openUc(pendingUc);
        pendingUc = null;
        return;
      }
      if (pendingDock && pendingDock.id) {
        var d = pendingDock;
        pendingDock = null;
        setGated(d.id);
        startTrack(d.id);
        mem.maxStep = Math.max(mem.maxStep || 0, d.step || 0);
        current.step = d.step || 0;
        renderTrack();
      }
    }
    var ackOv = $("v2AckOverlay");
    var ackBtn = $("v2AckUnderstand");
    if (ackBtn) {
      ackBtn.addEventListener("click", function () {
        setAck();
        if (ackOv) ackOv.hidden = true;
        resumeAfterAck();
      });
    }
    var dock = loadState().dock;
    if (q) {
      var n = parseInt(q, 10);
      if (n >= 1 && n <= 36) pendingUc = n;
    } else if (dock && dock.id) {
      var s = loadState();
      delete s.dock;
      saveState(s);
      pendingDock = dock;
    }
    if (!hasAck()) {
      if (ackOv) ackOv.hidden = false;
    } else {
      resumeAfterAck();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
