/**
 * bip39lab V3 Canonical Data (v0.18.0):
 * - 8 Worlds, 5 Playlists, 8 Bosses
 * - All 36 Use Cases 1:1 with V2 topics (UC18, UC20, UC23, UC24, UC31, UC36 aligned)
 * - Every quiz has 3–4 realistic Bitcoiner misconception options (zero joke distractors)
 */
(function (global) {
  "use strict";

  var WORLDS = [
    { id: "start", order: 1, title: "First Vault", subtitle: "Mint 12–24 words, protect paper, prove restore works.", badge: "Starter", ucs: [1, 2, 16], bossId: "boss-w1" },
    { id: "keys", order: 2, title: "Keys & Entropy", subtitle: "Passphrases, dice entropy, 4-letter metal stamping, hardware ceremony.", badge: "Core", ucs: [3, 14, 15, 20, 22], bossId: "boss-w2" },
    { id: "watch", order: 3, title: "Addresses & Privacy", subtitle: "Derivation paths, watch-only, zpub privacy, poison & silent payments.", badge: "Privacy", ucs: [4, 5, 9, 19, 25], bossId: "boss-w3" },
    { id: "custody", order: 4, title: "Custody Spectrum", subtitle: "Exchange IOU vs hot phone vs hardware signer vs tiered wealth.", badge: "Strategy", ucs: [11, 12, 13, 17], bossId: "boss-w4" },
    { id: "shared", order: 5, title: "Shared & Air-Gap", subtitle: "2-of-3 multisig, Shamir/SLIP-39, PSBT, opt-in mempool, air-gap loop.", badge: "Intermediate", ucs: [6, 7, 8, 10, 21, 23], bossId: "boss-w5" },
    { id: "life", order: 6, title: "Time & Inheritance", subtitle: "If I cannot speak, 3-site geographic keys, trusted helper drill.", badge: "Durability", ucs: [18, 24, 36], bossId: "boss-w6" },
    { id: "adv", order: 7, title: "Advanced Chain Mechanics", subtitle: "Own node, UTXO coin control, CoinJoin, duress PIN, BIP-85, SLIP-39 groups.", badge: "Advanced", ucs: [26, 27, 28, 29, 30, 31], bossId: "boss-w7" },
    { id: "odd", order: 8, title: "Edge Recoveries", subtitle: "SeedXOR N-of-N, 90-day timelocks, output descriptors, Electrum vs BIP-39.", badge: "Specialist", ucs: [32, 33, 34, 35], bossId: "boss-w8" }
  ];

  var PLAYLISTS = [
    { id: "first15", title: "First 15 Minutes", desc: "Generate 12–24w, write down, prove restore, explore paths & watch-only.", ucs: [1, 2, 16, 4, 5] },
    { id: "off-exchange", title: "Move Off an Exchange", desc: "Leave IOUs, tier your stack, spot poisoned addresses, sign air-gapped.", ucs: [11, 12, 13, 17, 19, 8] },
    { id: "family-inheritance", title: "Family & Inheritance", desc: "2-of-3 quorum, heir packet, 3-site geo keys, timelock, trusted helper.", ucs: [6, 18, 24, 33, 36] },
    { id: "privacy-utxo", title: "Privacy & Coin Control", desc: "Watch-only leaks, zpub exposure, silent payments, own node, UTXO CoinJoin.", ucs: [5, 9, 25, 26, 27, 28] },
    { id: "deep-recovery", title: "Deep Recovery & Edge Cases", desc: "Passphrases, Shamir/SLIP-39, BIP-85, SeedXOR, descriptors, Electrum.", ucs: [3, 7, 30, 32, 34, 35] }
  ];

  function uc(id, world, level, title, tagline, svg, is, isnt, aha, roomHref, roomLabel, q, opts) {
    return {
      id: id, world: world, level: level, title: title, tagline: tagline, svg: svg || "",
      is: is, isnt: isnt, aha: aha, roomHref: roomHref || "", roomLabel: roomLabel || "",
      quiz: { q: q, opts: opts }
    };
  }

  var UCS = {
    1: uc(1, "start", "Starter", "First Vault & Checksum", "Mint 12–24 words, break any word, and watch the SHA-256 checksum catch it.", "../v2/assets/uc1-atom-entropy-words.svg",
      "Offline practice phrase generation (12/15/18/21/24 words) + live BIP-39 checksum.",
      "Not a funded wallet. Never fund practice words.",
      "The final word embeds SHA-256 checksum bits; a single wrong word fails validation.",
      "../index.html", "Open Classic Lab",
      "Why did changing one word in a valid 12-word phrase trigger an invalid checksum?",
      [
        { text: "The last word encodes SHA-256 checksum bits derived from the entropy.", ok: true, why: "Correct. BIP-39 catches almost all single-word typos." },
        { text: "Words must be entered in alphabetical order for BIP-39.", ok: false, why: "Wrong. Word order encodes the entropy bits, not alphabetical sorting." },
        { text: "Only 24-word phrases have a checksum; 12-word phrases do not.", ok: false, why: "Wrong. 12-word phrases have 4 checksum bits; 24-word phrases have 8." }
      ]),
    2: uc(2, "start", "Starter", "Paper Backup vs Photo", "Build a handwritten card and audit why cloud photos & notes apps silently leak seeds.", "../v2/assets/uc2-atom-card-object.svg",
      "Handwritten backup discipline and leak-vector comparison.",
      "Not a cloud backup or screenshot workflow.",
      "A single cloud-synced photo copies your entire vault to third-party servers.",
      "", "",
      "Which backup medium has zero digital attack surface?",
      [
        { text: "Handwritten paper or stamped metal kept offline.", ok: true, why: "Correct. No camera, no cloud sync, no clipboard." },
        { text: "A screenshot stored in a hidden phone album.", ok: false, why: "Wrong. Cloud sync and mobile malware scan photo libraries." },
        { text: "A password-manager note synced across devices.", ok: false, why: "Wrong. Cloud-synced vaults expose keys if the master password or provider is breached." }
      ]),
    16: uc(16, "start", "Starter", "Prove Restore Works", "Hide the phrase, restore from memory/notes, and verify the exact address matches.", "../v2/assets/uc1-atom-phrase-ne-address.svg",
      "Dry-run recovery verification before ever receiving funds.",
      "Not a live mainnet sweep.",
      "A backup you have never tested is a hope, not a recovery plan.",
      "../index.html", "Open Classic Lab",
      "When should you test restoring a new wallet's backup?",
      [
        { text: "Before sending significant funds, verifying the exact same receive address.", ok: true, why: "Correct. Prove the backup reproduces the exact same address." },
        { text: "Only years later when the hardware device breaks.", ok: false, why: "Wrong. Discovering a typo years later means permanent loss." },
        { text: "Never—testing a restore exposes the seed to the blockchain.", ok: false, why: "Wrong. Offline dry-run restores never touch the blockchain." }
      ]),
    3: uc(3, "keys", "Core", "25th-Word Passphrase", "Compare empty vs intended vs 1-char typo passphrases with live bit estimates.", "../v2/assets/uc3-atom-new-vault.svg",
      "BIP-39 passphrase derivation (same words + different passphrase = different wallet).",
      "Not a password reset; there is no 'wrong passphrase' error.",
      "Every passphrase is valid and silently opens a distinct wallet.",
      "../index.html", "Open Classic Lab",
      "What happens if you mistype one letter of your BIP-39 passphrase during restore?",
      [
        { text: "It silently derives a completely different, empty wallet.", ok: true, why: "Correct. There is no checksum on the passphrase." },
        { text: "The wallet refuses to open and shows 'Incorrect passphrase'.", ok: false, why: "Wrong. BIP-39 treats any UTF-8 string as valid." },
        { text: "It opens the default wallet without the passphrase.", ok: false, why: "Wrong. A typo derives a brand-new seed, not the empty-passphrase seed." }
      ]),
    14: uc(14, "keys", "Core", "Dice & Entropy Pad", "Roll real d6 dice & coins to watch entropy bits climb past 128 and 256 bits.", "../v2/assets/uc14-atom-few-dice.svg",
      "Real entropy-to-mnemonic derivation and brute-force resistance.",
      "Not a recommendation to invent your own words.",
      "Humans are terrible RNGs; 128–256 bits of true randomness is non-negotiable.",
      "../index.html#tools", "Open Entropy Tool",
      "Why is picking 12 favorite words from the BIP-39 wordlist dangerous?",
      [
        { text: "Human patterns collapse entropy and are easily cracked by dictionary attacks.", ok: true, why: "Correct. Attackers search common human word combinations first." },
        { text: "BIP-39 forbids words starting with the same letter.", ok: false, why: "Wrong. Randomness is the issue, not starting letters." },
        { text: "Manually chosen words cannot generate Taproot addresses.", ok: false, why: "Wrong. Any valid checksum mnemonic derives all script types, even weak ones." }
      ]),
    15: uc(15, "keys", "Core", "Pad Then a 25th Word", "Prove why a long passphrase cannot rescue a weak 5-dice base seed.", "../v2/assets/uc15-face-two-vaults.svg",
      "Two-factor custody: strong base entropy first, then optional passphrase.",
      "Not an excuse to use low-entropy base seeds.",
      "Roll strong base entropy first; a 25th word adds separation, not base randomness.",
      "", "",
      "If you use a weak 5-dice base seed plus a 10-character passphrase, is your vault safe?",
      [
        { text: "No—an attacker can brute-force the weak base seed and then target the passphrase.", ok: true, why: "Correct. Never skip strong 128–256 bit base entropy." },
        { text: "Yes—the passphrase completely hides the weak base seed.", ok: false, why: "Wrong. Weak base entropy remains a structural flaw." },
        { text: "Yes—as long as you use BIP-84 Native SegWit.", ok: false, why: "Wrong. Script type does not add seed entropy." }
      ]),
    20: uc(20, "keys", "Core", "Metal Backup & 4-Letter Stamp", "Stress-test metals against 800°C fire and stamp unique 4-letter BIP-39 prefixes.", "../v2/assets/uc2-atom-card-object.svg",
      "Fire/flood durability + BIP-39 unique 4-letter word prefixes.",
      "Not a product endorsement.",
      "Every BIP-39 word is uniquely identified by its first 4 letters; stainless steel survives house fires.",
      "", "",
      "Why is stamping only the first 4 letters of each BIP-39 word onto steel sufficient?",
      [
        { text: "Every word in the 2048-word BIP-39 English list is uniquely identified by its first 4 letters.", ok: true, why: "Correct. No two BIP-39 words share the same 4-letter prefix." },
        { text: "The remaining letters are stored on the Bitcoin blockchain.", ok: false, why: "Wrong. The 2048-word list is fixed and public." },
        { text: "Hardware wallets ignore letters after position 4.", ok: false, why: "Wrong. You reconstruct the full word from the public wordlist during recovery." }
      ]),
    22: uc(22, "keys", "Core", "Hardware Ceremony & Firmware", "Catch a 1-byte tampered SHA-256 firmware hash and keep seeds off laptops.", "../v2/assets/uc22-face-firmware-hash.svg",
      "Supply-chain verification and keeping seed generation on dedicated hardware.",
      "Not a live firmware flasher.",
      "A USB cable is not an air-gap; never type your hardware seed into a laptop.",
      "", "",
      "What does a mismatched SHA-256 firmware hash indicate?",
      [
        { text: "The binary is corrupted or tampered with—refuse to install.", ok: true, why: "Correct. Even 1 bit changed flips ~50% of the SHA-256 output." },
        { text: "Normal compression differences between CDN mirrors.", ok: false, why: "Wrong. Identical binaries always produce identical SHA-256 hashes." },
        { text: "The firmware is for Testnet instead of Mainnet.", ok: false, why: "Wrong. Firmware hashes verify binary integrity, not network." }
      ]),
    4: uc(4, "watch", "Privacy", "Derivation Path Explorer", "Switch BIP-44/49/84/86, account, change, and index without changing words.", "../v2/assets/uc4-atom-path-folder.svg",
      "HD tree navigation: one seed derives billions of deterministic addresses.",
      "Not a separate seed per address.",
      "Same words + different path = different address; keep the path noted with your backup.",
      "../index.html", "Open Classic Lab",
      "If you restore the right 12 words but see 0 balance, what is a common cause?",
      [
        { text: "The wallet scanned the wrong derivation path (e.g. BIP-44 vs BIP-84).", ok: true, why: "Correct. Script type / path mismatch hides funds." },
        { text: "Bitcoin addresses expire after 30 days of inactivity.", ok: false, why: "Wrong. Addresses never expire." },
        { text: "The 12 words changed when you switched from mobile to desktop.", ok: false, why: "Wrong. The words stay identical; only the derivation path differs." }
      ]),
    5: uc(5, "watch", "Privacy", "Watch-Only Binoculars", "Export all 4 account pubkeys + QR and prove watch-only can monitor but never spend.", "../v2/assets/uc5-atom-viewing-key.svg",
      "Public extended key export for safe daily balance monitoring.",
      "Never export xprv to a networked phone.",
      "Watch-only lets you receive and audit balances while keeping signing keys offline.",
      "../index.html", "Open Watch-Only",
      "Can a watch-only wallet holding your zpub sign a transaction?",
      [
        { text: "No—zpub contains public keys only, zero private signing capability.", ok: true, why: "Correct. It is strictly read/receive-only." },
        { text: "Yes, if you enter your phone's biometric lock.", ok: false, why: "Wrong. Private keys are mathematically absent." },
        { text: "Yes, for amounts under 0.01 BTC.", ok: false, why: "Wrong. Spend threshold doesn't bypass missing private keys." }
      ]),
    9: uc(9, "watch", "Privacy", "xpub Privacy & 5-Address Leak", "Expand a zpub into 5 future receive addresses to see why sharing it leaks history.", "../v2/assets/uc9-atom-leaks-history.svg",
      "Privacy impact of extended public keys vs single receive addresses.",
      "Not a block explorer.",
      "Sharing a zpub lets an observer derive and monitor every past and future address in that account.",
      "", "",
      "What is the privacy risk of pasting your zpub into a random website or support chat?",
      [
        { text: "They can derive and monitor your entire account's past and future addresses.", ok: true, why: "Correct. Never share a zpub unless you trust the viewer." },
        { text: "They can immediately spend your bitcoin without your hardware device.", ok: false, why: "Wrong. zpub leaks privacy, not spending keys." },
        { text: "It invalidates your 24-word backup.", ok: false, why: "Wrong. Your backup remains valid, just privacy-compromised." }
      ]),
    19: uc(19, "watch", "Privacy", "10s Address-Poisoning Spotter", "Beat the 10-second timer to spot a middle-spoofed address and quarantine dust.", "../v2/assets/uc19-face-dust.svg",
      "Defending against clipboard malware, dust attacks, and zero-conf assumptions.",
      "Not a transaction broadcaster.",
      "Attackers match the first 4 and last 4 characters—always verify the middle.",
      "", "",
      "How do address-poisoning attackers trick victims?",
      [
        { text: "By matching the first & last few characters while altering the middle.", ok: true, why: "Correct. Never verify only the prefix and suffix." },
        { text: "By reversing your BIP-39 checksum.", ok: false, why: "Wrong. It's a visual copy-paste / history-list trick." },
        { text: "By changing your derivation path remotely.", ok: false, why: "Wrong. They rely on visual spoofing in your clipboard or tx history." }
      ]),
    25: uc(25, "watch", "Privacy", "Silent Payments (BIP-352)", "Compare static address reuse against Silent Payments unlinkable sends.", "../v2/assets/uc25-face-two-sends.svg",
      "Receiving donations repeatedly without linking all senders on-chain.",
      "Not a mixing service.",
      "Static addresses link every donor; Silent Payments derive a fresh output per sender.",
      "", "",
      "Why are Silent Payments superior to posting one static bc1q donation address?",
      [
        { text: "Each sender derives a unique on-chain address only the receiver can spend.", ok: true, why: "Correct. Prevents public balance and donor linkage." },
        { text: "They eliminate miner fees completely.", ok: false, why: "Wrong. Standard on-chain fees still apply." },
        { text: "They hide transactions from your own node.", ok: false, why: "Wrong. Your own node scans and detects your incoming payments." }
      ]),
    11: uc(11, "custody", "Strategy", "They Hold the Keys (IOU)", "Sort who holds the keys across Exchange, Custodial App, and Self-Custody.", "../v2/assets/uc11-atom-they-hold.svg",
      "Not your keys, not your coins: counterparty vs sovereign custody.",
      "Not financial advice.",
      "Exchange balances are legal IOUs, not UTXOs under your keys.",
      "", "",
      "What do you actually own when your bitcoin sits on a custodial exchange?",
      [
        { text: "An unsecured IOU subject to withdrawal freezes or insolvency.", ok: true, why: "Correct. The exchange controls the private keys." },
        { text: "A dedicated BIP-39 seed on the exchange's cold server.", ok: false, why: "Wrong. Exchanges pool funds and credit database rows." },
        { text: "A 2-of-3 multisig where you hold 2 keys.", ok: false, why: "Wrong. Custodial exchanges hold 100% of the keys." }
      ]),
    12: uc(12, "custody", "Strategy", "Hot Phone vs Hardware Signer", "Trigger phone spyware on a hot wallet vs an offline hardware signer.", "../v2/assets/uc12-atom-hardware.svg",
      "Separating signing keys from internet-connected devices.",
      "Not a hardware sales pitch.",
      "A phone wallet shares memory with browsers and apps; a hardware signer isolates keys.",
      "", "",
      "Why does a hardware signer protect against phone/laptop malware?",
      [
        { text: "Private keys never leave the dedicated chip; you verify amounts on its screen.", ok: true, why: "Correct. Malware cannot extract the seed." },
        { text: "Hardware signers encrypt your ISP's Wi-Fi traffic.", ok: false, why: "Wrong. It isolates keys and signing." },
        { text: "Hardware signers block all phishing websites.", ok: false, why: "Wrong. You still must verify the receive address on the device screen." }
      ]),
    13: uc(13, "custody", "Strategy", "Hot vs Cold Stack Split", "Budget daily spend vs cold savings and test breach blast radius.", "../v2/assets/uc13-atom-hot-cold.svg",
      "Matching security complexity to stack size.",
      "Not a one-size-fits-all prescription.",
      "Keep daily spending small on hot devices; move life savings to cold/multisig.",
      "", "",
      "What is the best reason to split funds between a hot wallet and cold vault?",
      [
        { text: "Daily convenience stays fast while major savings stay insulated from phone compromises.", ok: true, why: "Correct. Blast-radius containment." },
        { text: "Hot wallets pay lower on-chain miner fees than cold wallets.", ok: false, why: "Wrong. Miner fees depend on vbytes and feerate, not hot vs cold." },
        { text: "Cold wallets cannot generate receive addresses.", ok: false, why: "Wrong. Watch-only apps derive unlimited receive addresses from cold xpubs." }
      ]),
    17: uc(17, "custody", "Strategy", "Choose Setup by Amount", "Allocate $200 / $10k / $250k tiers and survive 4 live attack events.", "../v2/assets/uc17-face-tiers.svg",
      "Graduating custody as value grows.",
      "Not a live wallet migration.",
      "Eliminate single points of failure before a single lost/stolen key becomes catastrophic.",
      "../multisig.html", "Open Multisig Room",
      "What single point of failure does 2-of-3 multisig eliminate?",
      [
        { text: "Both single-key theft and single-key accidental loss.", ok: true, why: "Correct. 1 stolen key can't spend; 1 lost key still recovers." },
        { text: "Needing to back up any recovery words.", ok: false, why: "Wrong. Each cosigner still needs a secure backup plus the vault map." },
        { text: "Paying on-chain transaction fees.", ok: false, why: "Wrong. Multisig transactions are actually slightly larger in vbytes." }
      ]),
    6: uc(6, "shared", "Intermediate", "2-of-3 Multisig & Vault Map", "Build a 2-of-3 P2WSH/P2SH vault, break restore without the map, then rebuild.", "../v2/assets/uc6-atom-mofn.svg",
      "Separate cosigner seeds + mandatory output descriptor / vault map.",
      "Not Shamir secret sharing.",
      "In multisig, having 2-of-3 seeds is NOT enough—you also need the vault map (all 3 xpubs).",
      "../multisig.html", "Open Multisig Room",
      "If you have 2 of 3 multisig seeds but lost the 3rd xpub and vault map, can you rebuild?",
      [
        { text: "No—every cosigner's public key is required to reconstruct the script.", ok: true, why: "Correct. Always back up the vault map alongside each seed." },
        { text: "Yes—any 2 seeds automatically derive the 3rd cosigner's key.", ok: false, why: "Wrong. Independent cosigner keys cannot be guessed from the other two." },
        { text: "Yes—only 1 seed is needed to derive the P2WSH address.", ok: false, why: "Wrong." }
      ]),
    7: uc(7, "shared", "Intermediate", "Shamir GF(256) & SLIP-39", "Split 2-of-3 or 3-of-5, test 1-share fail, wrong passphrase, and exact recovery.", "../v2/assets/uc7-atom-one-secret.svg",
      "Threshold secret reconstruction (GF(256) Shamir & SLIP-39).",
      "Shares cannot sign transactions individually like multisig.",
      "Shamir/SLIP-39 reconstructs ONE single-sig key at recovery time; multisig never combines keys.",
      "../slip39.html", "Open SLIP-39 Room",
      "How does Shamir/SLIP-39 differ from 2-of-3 multisig?",
      [
        { text: "Shares must be combined to rebuild one key; multisig keys sign independently.", ok: true, why: "Correct. Different security & signing models." },
        { text: "Shamir shares each control their own independent bitcoin address.", ok: false, why: "Wrong. Shares are math fragments of one secret." },
        { text: "Shamir shares require an internet connection to combine.", ok: false, why: "Wrong. Both work 100% offline." }
      ]),
    8: uc(8, "shared", "Intermediate", "PSBT Inspector & Air-Gap", "Paste or load sample PSBTs, inspect maps & partial sigs, and avoid the seed trap.", "../v2/assets/uc8-face-psbt.svg",
      "BIP-174 Partially Signed Bitcoin Transaction inspection.",
      "Does not sign or broadcast real transactions.",
      "Unsigned PSBTs cross the air-gap safely; seeds NEVER touch the online computer.",
      "../index.html#tools", "Open PSBT Inspector",
      "Which artifact is safe to carry from an online watch-only machine to an offline signer?",
      [
        { text: "An unsigned PSBT (via QR or SD card).", ok: true, why: "Correct. It contains no private keys." },
        { text: "Your 24-word mnemonic phrase.", ok: false, why: "Wrong. Never type your seed into an online machine." },
        { text: "Your BIP-32 master xprv.", ok: false, why: "Wrong. xprv is private signing material." }
      ]),
    10: uc(10, "shared", "Intermediate", "Opt-In Mempool & Unknown != 0", "Query live fee bands opt-in, then simulate an outage to prove Unknown != 0 BTC.", "../v2/assets/uc10-atom-unknown-not-zero.svg",
      "Address-only mempool lookups and fail-closed UI.",
      "Never sends mnemonics or xprvs over the network.",
      "A timed-out or failed API lookup means balance is UNKNOWN—never assume 0 BTC.",
      "../network.html", "Open Network Room",
      "If a block explorer times out when checking your address, what is your balance?",
      [
        { text: "Unknown—network failure never proves a zero balance.", ok: true, why: "Correct. Fail-closed UI prevents panic." },
        { text: "Zero—your coins were swept.", ok: false, why: "Wrong." },
        { text: "Unconfirmed—wait 10 minutes for the explorer to mine it.", ok: false, why: "Wrong. Explorers only read chain state; they don't mine." }
      ]),
    21: uc(21, "shared", "Intermediate", "Collaborative Custody Quorum", "Test 2-of-3 (You + You + Provider) against provider bankruptcy or refusal.", "../v2/assets/uc21-face-you-two.svg",
      "Assisted multisig where the provider holds 1 key and you hold 2.",
      "Not custodial—provider cannot spend alone.",
      "With 2 keys under your control, you can always recover even if the provider vanishes.",
      "../multisig.html", "Open Multisig Room",
      "In a 2-of-3 collaborative vault where you hold 2 keys, what happens if the company shuts down?",
      [
        { text: "You sign with your 2 keys + vault map and move funds without them.", ok: true, why: "Correct. Sovereign exit." },
        { text: "Your funds are locked forever until a court releases their key.", ok: false, why: "Wrong. You already hold the 2-of-3 threshold." },
        { text: "The company can sweep your funds on the way out.", ok: false, why: "Wrong. 1-of-3 cannot spend." }
      ]),
    23: uc(23, "shared", "Intermediate", "Air-Gap Signing Loop", "Execute the 4-step loop in exact order: Build -> QR/SD -> Offline Sign -> Broadcast.", "../v2/assets/uc8-atom-sign-elsewhere.svg",
      "Ordered 4-step air-gap transaction lifecycle.",
      "USB cables are not air-gaps; this lab never signs.",
      "Keep private keys permanently air-gapped; only PSBTs cross between online and offline.",
      "", "",
      "What is the correct order of an air-gapped spend?",
      [
        { text: "Build unsigned PSBT online -> transfer via QR/SD -> sign offline -> broadcast online.", ok: true, why: "Correct. Seeds never touch the online machine." },
        { text: "Type seed into online wallet -> sign -> unplug Wi-Fi -> broadcast.", ok: false, why: "Wrong. Typing the seed online already exposed it." },
        { text: "Connect hardware wallet over USB-C and let the browser read xprv.", ok: false, why: "Wrong. That is not air-gapped, and browsers never read xprv." }
      ]),
    18: uc(18, "life", "Durability", "If I Cannot Speak (Heir)", "Watch an heir fail on missing objects, then build a complete non-secret packet.", "../v2/assets/uc18-face-cannot-speak.svg",
      "Actionable inheritance documentation for non-technical heirs.",
      "Never put your live seed inside the public instruction letter.",
      "Heirs fail when they have 1-of-3 keys without the vault map or missing passphrases.",
      "", "",
      "Should your inheritance instruction letter contain your 24-word seed?",
      [
        { text: "No—keep instructions separate from the secret material.", ok: true, why: "Correct. Finding the letter alone shouldn't grant spending power." },
        { text: "Yes—put all 3 multisig seeds in one envelope for simplicity.", ok: false, why: "Wrong. That creates a single point of theft." },
        { text: "No—don't write any instructions; heirs can guess the derivation path.", ok: false, why: "Wrong. Non-technical heirs need clear non-secret instructions." }
      ]),
    24: uc(24, "life", "Durability", "Geographic 3-Site Keys", "Place 3 keys across Home, Bank Box, and Trusted Person, then strike with Fire & Theft.", "../v2/assets/uc18-face-packet.svg",
      "Geographic distribution vs single-location risk.",
      "Not legal advice.",
      "Never store 2-of-3 keys—or a seed + passphrase—under the same roof.",
      "", "",
      "What happens if 2 keys of a 2-of-3 vault are kept in the same home safe?",
      [
        { text: "One house fire or burglary defeats the entire 2-of-3 threshold.", ok: true, why: "Correct. Geographic separation is essential." },
        { text: "Nothing—multisig still requires the 3rd key to spend.", ok: false, why: "Wrong. 2-of-3 means any 2 keys can spend or be destroyed together." },
        { text: "The 3rd key automatically freezes the safe.", ok: false, why: "Wrong." }
      ]),
    36: uc(36, "life", "Durability", "Trusted Helper Drill", "Sort helper-safe objects (vault map, location hints) vs secrets they must never hold.", "../v2/assets/uc18-face-watch-fail.svg",
      "What a recovery contact may hold vs what they must never hold.",
      "Not social recovery key-sharding.",
      "A helper can hold a sealed location guide or 1-of-3 key—never enough to spend alone.",
      "", "",
      "Which item is safe for a trusted recovery helper to hold?",
      [
        { text: "A non-secret recovery guide or vault map (zero spending power alone).", ok: true, why: "Correct." },
        { text: "Your 24-word seed AND your 25th-word passphrase together.", ok: false, why: "Wrong. That grants full spending control." },
        { text: "Your exchange login + 2FA recovery code.", ok: false, why: "Wrong." }
      ]),
    26: uc(26, "adv", "Advanced", "Own Node vs Public Server", "Inspect what metadata a public Electrum server logs vs your own full node.", "../v2/assets/uc26-face-not-node.svg",
      "Network-level privacy and independent UTXO verification.",
      "Not a live Bitcoin Core installer.",
      "Public servers see your IP + every address you query; your own node leaks nothing.",
      "../network.html", "Open Network Room",
      "What does a public wallet server learn when your wallet syncs?",
      [
        { text: "Your IP address linked to every address in your wallet.", ok: true, why: "Correct. Running your own node eliminates this leak." },
        { text: "Your 24-word mnemonic phrase.", ok: false, why: "Wrong. Public servers see addresses/xpubs, not mnemonics." },
        { text: "Nothing—TLS hides your addresses from the server.", ok: false, why: "Wrong. TLS encrypts in transit, but the server itself reads every query." }
      ]),
    27: uc(27, "adv", "Advanced", "UTXO Coin-Control Table", "Select UTXOs to pay 0.04 BTC, tune sat/vB fees, and derive a real change address.", "../v2/assets/uc27-face-change.svg",
      "How Bitcoin spends discrete UTXOs and returns change to m/84'/…/1/0.",
      "Not an account-balance model like a bank.",
      "Small dust UTXOs can cost more in fees to spend than they are worth.",
      "", "",
      "Where does leftover sats from a 0.05 BTC UTXO go when you pay 0.04 BTC?",
      [
        { text: "To a fresh change address (chain /1/i) derived from your same seed, minus miner fee.", ok: true, why: "Correct." },
        { text: "It stays on the original address automatically.", ok: false, why: "Wrong. Inputs are consumed in full." },
        { text: "It goes to the miner as a tip unless you set change=0.", ok: false, why: "Wrong. Wallet software creates a change output." }
      ]),
    28: uc(28, "adv", "Advanced", "UTXO Link Graph & CoinJoin", "Compare merging KYC+P2P UTXOs (CIOH) vs equal-output CoinJoin obfuscation.", "../v2/assets/uc28-face-join.svg",
      "Common-Input-Ownership Heuristic (CIOH) and equal-output CoinJoin concepts.",
      "Mixing is privacy, not backup; this lab never signs.",
      "Spending two UTXOs together publicly links them; equal outputs break deterministic links.",
      "", "",
      "What happens when you combine a KYC UTXO and a private P2P UTXO in one transaction?",
      [
        { text: "Chain analysis links both UTXOs to the same owner via CIOH.", ok: true, why: "Correct. Use coin control to keep buckets separate." },
        { text: "The KYC UTXO becomes anonymous.", ok: false, why: "Wrong. It taints the private UTXO instead." },
        { text: "It reduces the transaction's vbytes to zero.", ok: false, why: "Wrong. More inputs increase vbytes." }
      ]),
    29: uc(29, "adv", "Advanced", "Duress PIN & Wipe Behavior", "Test Real vs Decoy passphrase and learn why a wipe PIN never erases on-chain coins.", "../v2/assets/uc29-face-wipe.svg",
      "Plausible deniability with a small funded decoy wallet.",
      "Not a substitute for physical opsec.",
      "A wipe PIN only erases the device; coins stay on-chain and recover from paper/steel.",
      "", "",
      "If you trigger a hardware wallet's Wipe PIN, what happens to your bitcoin?",
      [
        { text: "Nothing on-chain—the device is wiped, and coins recover from your offline backup.", ok: true, why: "Correct. Coins live on the blockchain, not inside the device." },
        { text: "The coins are permanently burned on the blockchain.", ok: false, why: "Wrong." },
        { text: "The coins move to your decoy wallet automatically.", ok: false, why: "Wrong. No on-chain transaction occurs." }
      ]),
    30: uc(30, "adv", "Advanced", "BIP-85 Child Seed Minter", "Derive real 12-word or 24-word deterministic children at m/83696968'/39'/0'/…", "../v2/assets/uc30-face-child.svg",
      "Real BIP-85 derivation from one master parent seed.",
      "Never expose the parent seed to hot devices.",
      "Parent derives child deterministically, but a leaked child cannot reveal the parent.",
      "", "",
      "If a BIP-85 child seed on your phone is compromised, is your parent vault exposed?",
      [
        { text: "No—HMAC-SHA512 derivation is one-way; only that child is compromised.", ok: true, why: "Correct." },
        { text: "Yes—the parent can be reversed from the child.", ok: false, why: "Wrong." },
        { text: "Yes—all other child indices share the same private key.", ok: false, why: "Wrong. Each index is cryptographically isolated." }
      ]),
    31: uc(31, "adv", "Advanced", "SLIP-39 for People (Multi-Group)", "Configure family/org SLIP-39 group thresholds (e.g. Spouse + 2-of-3 Kids).", "../v2/assets/uc7-face-slip39-papers.svg",
      "Multi-group SLIP-39 thresholds for organizations and families.",
      "Combine is recovery, not cosigning.",
      "SLIP-39 lets you require e.g. Group A (1-of-1) AND Group B (2-of-3) to recover one secret.",
      "../slip39.html", "Open SLIP-39 Room",
      "In a 2-of-2 multi-group SLIP-39 setup, what happens if Group A loses its share?",
      [
        { text: "Recovery fails—both groups' thresholds must be met.", ok: true, why: "Correct. Design group thresholds carefully." },
        { text: "Group B can sign transactions anyway.", ok: false, why: "Wrong. SLIP-39 shares cannot sign; they only reconstruct the secret." },
        { text: "BIP-39 automatically fills in the missing group.", ok: false, why: "Wrong." }
      ]),
    32: uc(32, "odd", "Specialist", "SeedXOR All-Parts Split", "XOR-split 12–24 words into N full-looking phrases; test any subset vs all parts.", "../v2/assets/uc32-face-n-of-n.svg",
      "N-of-N all-parts XOR split where every part looks like a valid BIP-39 phrase.",
      "Not 2-of-3 Shamir; missing ANY single part loses everything.",
      "Every SeedXOR part is required—do not confuse N-of-N with M-of-N.",
      "", "",
      "How many SeedXOR parts are required to recover the original phrase?",
      [
        { text: "All N parts (N-of-N). Missing even one makes recovery impossible.", ok: true, why: "Correct." },
        { text: "Any 2 of 3 parts.", ok: false, why: "Wrong. That's Shamir/SLIP-39, not SeedXOR." },
        { text: "Any 1 part plus the passphrase.", ok: false, why: "Wrong." }
      ]),
    33: uc(33, "odd", "Specialist", "90-Day Relative Timelock", "Scrub 0–90 days: watch heir spend fail at Day 45, unlock at Day 90, and reset.", "../v2/assets/uc33-face-clock.svg",
      "OP_CHECKSEQUENCEVERIFY (CSV) inheritance decay.",
      "Not an on-chain broadcast.",
      "Owner check-ins reset the relative timer; only prolonged inactivity unlocks the heir path.",
      "", "",
      "How does the owner prevent an heir from spending via a 90-day timelock?",
      [
        { text: "By refreshing/spending to reset the on-chain relative clock before 90 days.", ok: true, why: "Correct." },
        { text: "By deleting the heir's watch-only app.", ok: false, why: "Wrong. The timelock is enforced by Bitcoin consensus script." },
        { text: "By changing the BIP-39 wordlist.", ok: false, why: "Wrong." }
      ]),
    34: uc(34, "odd", "Specialist", "Output Descriptor Dissector", "Refresh live descriptors from your Vault HUD, paste custom ones, and test xprv refusal.", "../v2/assets/uc34-face-recipe.svg",
      "Reading modern output descriptors safely.",
      "Refuses xprv/private keys.",
      "Descriptors encode script type, threshold, fingerprints, paths, and xpubs unambiguously.",
      "../index.html#tools", "Open Descriptor Tool",
      "What does sortedmulti(2, ...) guarantee in a multisig descriptor?",
      [
        { text: "Public keys are sorted lexicographically (BIP-67) so every cosigner builds the same address.", ok: true, why: "Correct." },
        { text: "Transactions sort by lowest fee.", ok: false, why: "Wrong." },
        { text: "Keys are encrypted with AES-256.", ok: false, why: "Wrong." }
      ]),
    35: uc(35, "odd", "Specialist", "Electrum vs BIP-39 Diff", "Run live PBKDF2-HMAC-SHA512 on the same 12 words with 'mnemonic' vs 'electrum' salt.", "../v2/assets/uc35-face-two-apps.svg",
      "Seed version prefixes and PBKDF2 salt differences.",
      "Not a live wallet sweeper.",
      "Same words + different standard ('electrum' vs 'mnemonic' salt) = completely different wallet.",
      "", "",
      "Why might 12 valid English words fail to restore in a standard BIP-39 wallet?",
      [
        { text: "They may be an Electrum v2 seed using a different PBKDF2 salt.", ok: true, why: "Correct. Always record which wallet standard created a seed." },
        { text: "Electrum uses 500-word lists.", ok: false, why: "Wrong. Electrum uses the same 2048-word English list." },
        { text: "Electrum seeds only work on Mainnet.", ok: false, why: "Wrong." }
      ])
  };

  var BOSSES = {
    "boss-w1": {
      id: "boss-w1", world: "start", title: "Boss 1: The Empty Restore Panic",
      brief: "A friend typed their 12-word backup into a new phone and got 'Invalid Checksum'. Diagnose without leaking secrets.",
      artifactType: "broken-phrase",
      rounds: [
        {
          prompt: "Step 1: They offer to text you a photo of their handwritten 12 words so you can check it. What do you say?",
          opts: [
            { text: "Stop! Never photograph or text a seed. Check word #12 offline against the BIP-39 wordlist.", delta: 0, ok: true, why: "Saved! Keeping the phrase off messaging/cloud servers preserves security." },
            { text: "Sure, text the photo and delete it afterward.", delta: -45, ok: false, why: "Breach! Cloud backups and chat servers retain deleted photos." },
            { text: "Paste the 12 words into an online block explorer to check.", delta: -45, ok: false, why: "Never paste mnemonics into any website." }
          ]
        },
        {
          prompt: "Step 2: Word #7 was 'marble' vs 'maple'. After fixing it, checksum passes—but balance shows 0. What next?",
          opts: [
            { text: "Verify the derivation path (e.g. BIP-84 bc1q vs BIP-44 1…) before panicking.", delta: 0, ok: true, why: "Exact! Path mismatch is the #1 cause of empty-looking valid restores." },
            { text: "Assume funds were stolen and discard the seed.", delta: -35, ok: false, why: "Premature! Valid words on the wrong path always look empty." },
            { text: "Add a random 25th word to see if balance appears.", delta: -30, ok: false, why: "Wrong—a new passphrase derives an even newer empty wallet." }
          ]
        },
        {
          prompt: "Step 3: Funds appear! What habit prevents this panic next time?",
          opts: [
            { text: "Always run a dry-run restore test and record the wallet standard/path before funding.", delta: 0, ok: true, why: "Mastered! Tested backups never surprise you." },
            { text: "Store a plaintext copy in email drafts.", delta: -40, ok: false, why: "Critical leak! Email drafts are cloud-synced." },
            { text: "Skip checksums by using 11 words instead of 12.", delta: -40, ok: false, why: "Invalid BIP-39." }
          ]
        }
      ]
    },
    "boss-w2": {
      id: "boss-w2", world: "keys", title: "Boss 2: The Silent Passphrase Typo",
      brief: "Your hardware wallet prompts for your 25th-word passphrase, and the vault opens with 0.00 BTC.",
      rounds: [
        {
          prompt: "Round 1: Why didn't the device say 'Wrong passphrase'?",
          opts: [
            { text: "BIP-39 has no passphrase checksum—any typo silently derives a different valid wallet.", delta: 0, ok: true, why: "Correct diagnosis." },
            { text: "The firmware update wiped your bitcoin.", delta: -40, ok: false, why: "Wrong—passphrases are case/space-sensitive." },
            { text: "Passphrases expire after 1 year.", delta: -35, ok: false, why: "Wrong." }
          ]
        },
        {
          prompt: "Round 2: Before flashing the next firmware update, what must you verify?",
          opts: [
            { text: "Compare the SHA-256 hash & developer signature against the official release.", delta: 0, ok: true, why: "Supply-chain verified." },
            { text: "Click any download link from social media.", delta: -45, ok: false, why: "Supply-chain compromise risk." },
            { text: "Type your 24 words into the desktop updater app.", delta: -45, ok: false, why: "Never type hardware seeds into a laptop." }
          ]
        },
        {
          prompt: "Round 3: Where should your passphrase be stored?",
          opts: [
            { text: "Memorized + backed up physically separate from the 24-word metal plate.", delta: 0, ok: true, why: "Zero single point of theft or amnesia." },
            { text: "Engraved on the exact same metal plate as the 24 words.", delta: -35, ok: false, why: "Defeats 2FA separation." },
            { text: "Nowhere—rely 100% on memory forever.", delta: -30, ok: false, why: "Head injury or amnesia = permanent loss." }
          ]
        }
      ]
    },
    "boss-w3": {
      id: "boss-w3", world: "watch", title: "Boss 3: Clipboard Poisoning Ambush",
      brief: "You copy your bc1q receive address to withdraw from an exchange, but malware swaps it in the clipboard.",
      artifactType: "poison-addr",
      rounds: [
        {
          prompt: "Round 1: You glance at the first 4 and last 4 characters and they match. Safe to send?",
          opts: [
            { text: "No! Address-poisoning matches prefix & suffix. Verify the full middle on your hardware screen.", delta: 0, ok: true, why: "Caught the spoof!" },
            { text: "Yes, 4+4 characters is enough.", delta: -50, ok: false, why: "Funds sent to attacker." },
            { text: "Yes, if the address still starts with bc1q.", delta: -50, ok: false, why: "All Native SegWit addresses start with bc1q." }
          ]
        },
        {
          prompt: "Round 2: A vendor asks for your account zpub to 'verify you have funds'.",
          opts: [
            { text: "Refuse—share only a single invoice address or signed message.", delta: 0, ok: true, why: "Protected full account history." },
            { text: "Send the zpub; it's public anyway.", delta: -35, ok: false, why: "Leaked all past and future balances." },
            { text: "Send your xprv instead.", delta: -50, ok: false, why: "Total theft!" }
          ]
        },
        {
          prompt: "Round 3: You want recurring donations without address reuse.",
          opts: [
            { text: "Use Silent Payments / BIP-47 reusable payment codes.", delta: 0, ok: true, why: "Unlinkable recurring receives." },
            { text: "Post one static bc1q address forever.", delta: -25, ok: false, why: "Links every donor on-chain." },
            { text: "Post your zpub on your website.", delta: -40, ok: false, why: "Exposes your entire account." }
          ]
        }
      ]
    },
    "boss-w4": {
      id: "boss-w4", world: "custody", title: "Boss 4: Exchange Halt & Hot-Phone Breach",
      brief: "An exchange halts withdrawals while a browser extension targets hot wallets. Re-architect a $120k stack.",
      rounds: [
        {
          prompt: "Round 1: Where should $119k of the $120k live?",
          opts: [
            { text: "Offline hardware signer or 2-of-3 multisig—never on an exchange or phone.", delta: 0, ok: true, why: "Blast radius contained." },
            { text: "Split across two exchanges.", delta: -45, ok: false, why: "Both are still IOUs." },
            { text: "In a browser extension hot wallet.", delta: -45, ok: false, why: "Exposed to extension malware." }
          ]
        },
        {
          prompt: "Round 2: What belongs in the hot mobile wallet?",
          opts: [
            { text: "Only small daily spending ($200–$500).", delta: 0, ok: true, why: "Loss is survivable if phone is lost." },
            { text: "Your entire savings for convenience.", delta: -45, ok: false, why: "Single phone malware = total loss." },
            { text: "Your 2-of-3 multisig vault map AND 2 seeds.", delta: -45, ok: false, why: "Hot phone = 2-of-3 compromise." }
          ]
        },
        {
          prompt: "Round 3: You upgrade to 2-of-3 multisig. What critical file must be backed up with each seed?",
          opts: [
            { text: "The output descriptor / vault map.", delta: 0, ok: true, why: "Required for recovery." },
            { text: "Nothing, 2 seeds are enough.", delta: -35, ok: false, why: "Cannot reconstruct script without all 3 xpubs." },
            { text: "Your exchange API key.", delta: -30, ok: false, why: "Unrelated." }
          ]
        }
      ]
    },
    "boss-w5": {
      id: "boss-w5", world: "shared", title: "Boss 5: Missing Vault Map & Air-Gap Leak",
      brief: "One cosigner device died. Recover a 2-of-3 air-gapped vault without ever exposing seeds online.",
      rounds: [
        {
          prompt: "Round 1: How do you sign the recovery spend?",
          opts: [
            { text: "Build unsigned PSBT on watch-only, pass via QR/SD to 2 offline signers.", delta: 0, ok: true, why: "Air-gap preserved." },
            { text: "Type 2 seeds into an online web wallet.", delta: -50, ok: false, why: "Air-gap destroyed." },
            { text: "Connect both hardware devices to a public cafe PC.", delta: -35, ok: false, why: "Avoid untrusted hosts." }
          ]
        },
        {
          prompt: "Round 2: Mempool API times out when checking the vault balance.",
          opts: [
            { text: "Treat balance as Unknown—retry or check your own node.", delta: 0, ok: true, why: "Fail-closed." },
            { text: "Assume balance is 0 BTC and panic.", delta: -30, ok: false, why: "Unknown != 0." },
            { text: "Paste your seeds into the explorer to force a rescan.", delta: -50, ok: false, why: "Total breach!" }
          ]
        },
        {
          prompt: "Round 3: Why did you need the vault map alongside the 2 surviving seeds?",
          opts: [
            { text: "To know M, N, BIP-67 sort order, and the 3rd cosigner's xpub.", delta: 0, ok: true, why: "Complete recovery." },
            { text: "To decrypt the BIP-39 wordlist.", delta: -30, ok: false, why: "Wordlists are public." },
            { text: "To bypass the 2-of-3 threshold.", delta: -30, ok: false, why: "Consensus enforces 2-of-3." }
          ]
        }
      ]
    },
    "boss-w6": {
      id: "boss-w6", world: "life", title: "Boss 6: 2 AM House Fire & Heir Call",
      brief: "Audit a family's custody plan before disaster strikes.",
      rounds: [
        {
          prompt: "Round 1: Both 2-of-3 keys are in one home safe. Fix it.",
          opts: [
            { text: "Separate keys geographically (e.g. Home, Bank Box, Trusted Heir/Attorney).", delta: 0, ok: true, why: "Fireproof geographic quorum." },
            { text: "Put both in a plastic binder.", delta: -45, ok: false, why: "Melts in 800°C fire." },
            { text: "Put both on aluminum plates in the same safe.", delta: -40, ok: false, why: "Aluminum melts at 660°C and same-site risk remains." }
          ]
        },
        {
          prompt: "Round 2: What should the Heir Recovery Packet contain?",
          opts: [
            { text: "Locations of keys, vault map, and step-by-step recovery guide (never all seeds together).", delta: 0, ok: true, why: "Usable and safe." },
            { text: "All 3 seeds in one envelope.", delta: -45, ok: false, why: "Single point of theft." },
            { text: "Nothing—let heirs figure it out.", delta: -35, ok: false, why: "Heirs fail without a map." }
          ]
        },
        {
          prompt: "Round 3: How often should you run a non-destructive custody fire-drill?",
          opts: [
            { text: "Annually—verify seals, watch-only addresses, and heir contacts.", delta: 0, ok: true, why: "Long-term durability." },
            { text: "Never—set and forget for 20 years.", delta: -30, ok: false, why: "Bitrot and forgotten paths." },
            { text: "Type all seeds into a browser every month.", delta: -45, ok: false, why: "Unnecessary online exposure." }
          ]
        }
      ]
    },
    "boss-w7": {
      id: "boss-w7", world: "adv", title: "Boss 7: KYC Merge & High-Fee Dust Trap",
      brief: "You need to pay 0.04 BTC during a 60 sat/vB fee spike without doxxing your private P2P stack.",
      rounds: [
        {
          prompt: "Round 1: Which UTXOs should you select?",
          opts: [
            { text: "One clean 0.05 BTC UTXO from the same privacy bucket.", delta: 0, ok: true, why: "Avoids CIOH merge and minimizes vbytes." },
            { text: "Merge KYC + P2P + 10 dust UTXOs.", delta: -50, ok: false, why: "Doxxes P2P coins and wastes fees." },
            { text: "Send 100 dust UTXOs first.", delta: -40, ok: false, why: "Huge fee waste." }
          ]
        },
        {
          prompt: "Round 2: Where does the 0.01 BTC leftover go?",
          opts: [
            { text: "To your wallet's internal change address (m/84'/…/1/i).", delta: 0, ok: true, why: "Exact UTXO accounting." },
            { text: "Back to the sender.", delta: -30, ok: false, why: "Wrong." },
            { text: "It stays unspent on the input UTXO.", delta: -30, ok: false, why: "UTXOs are consumed in full." }
          ]
        },
        {
          prompt: "Round 3: You need a throwaway hot seed derived from your master vault.",
          opts: [
            { text: "Derive a one-way BIP-85 child seed.", delta: 0, ok: true, why: "Master stays safe if child leaks." },
            { text: "Reuse your master 24 words on your phone.", delta: -40, ok: false, why: "Exposes master vault." },
            { text: "Share your master xprv with the phone.", delta: -50, ok: false, why: "Total compromise." }
          ]
        }
      ]
    },
    "boss-w8": {
      id: "boss-w8", world: "odd", title: "Boss 8: Forgotten SeedXOR Card & Expiring Timelock",
      brief: "An heir tries to spend a 90-day timelock at Day 45, and a user lost 1 of 3 SeedXOR parts.",
      rounds: [
        {
          prompt: "Round 1: Why did the Day-45 heir spend fail?",
          opts: [
            { text: "OP_CSV relative timelock blocks spending until Day 90.", delta: 0, ok: true, why: "Working as designed." },
            { text: "The heir used the wrong BIP-39 wordlist.", delta: -35, ok: false, why: "Wrong." },
            { text: "The owner's node is offline.", delta: -30, ok: false, why: "Timelocks are enforced by all Bitcoin nodes." }
          ]
        },
        {
          prompt: "Round 2: The user has 2 of 3 SeedXOR parts. Can they recover?",
          opts: [
            { text: "No—SeedXOR is N-of-N (all parts required), unlike 2-of-3 Shamir.", delta: 0, ok: true, why: "Critical distinction." },
            { text: "Yes—any 2 parts reconstruct XOR.", delta: -45, ok: false, why: "Mathematically impossible." },
            { text: "Yes—if they also have the zpub.", delta: -40, ok: false, why: "zpub cannot recover missing XOR entropy." }
          ]
        },
        {
          prompt: "Round 3: Same 12 words work in Electrum but show 0 in a BIP-39 app.",
          opts: [
            { text: "Electrum v2 uses a different PBKDF2 salt ('electrum') than BIP-39 ('mnemonic').", delta: 0, ok: true, why: "Exact root cause." },
            { text: "BIP-39 only supports 24 words.", ok: false, delta: -30, why: "Wrong." },
            { text: "Electrum seeds are encrypted with your OS password.", delta: -30, ok: false, why: "Wrong." }
          ]
        }
      ]
    }
  };

  global.V3Data = {
    WORLDS: WORLDS,
    PLAYLISTS: PLAYLISTS,
    UCS: UCS,
    BOSSES: BOSSES,
    getWorld: function (id) {
      return WORLDS.find(function (w) { return w.id === id; }) || WORLDS[0];
    },
    getPlaylist: function (id) {
      return PLAYLISTS.find(function (p) { return p.id === id; }) || PLAYLISTS[0];
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
