/**
 * bip39lab V3 Canonical Data:
 * - 8 Worlds
 * - All 36 Use Cases (including UC9)
 * - 5 Goal Playlists
 * - 8 Multi-Turn Boss Incidents
 */
(function (global) {
  "use strict";

  var WORLDS = [
    { id: "start", order: 1, title: "First Vault", subtitle: "Mint words, protect paper, prove restore works.", badge: "Starter", ucs: [1, 2, 16], bossId: "boss-w1" },
    { id: "keys", order: 2, title: "Keys & Entropy", subtitle: "Passphrases, dice entropy, metal fireproofing, firmware hashes.", badge: "Core", ucs: [3, 14, 15, 20, 22], bossId: "boss-w2" },
    { id: "watch", order: 3, title: "Addresses & Privacy", subtitle: "Derivation paths, watch-only, zpub privacy, poison & silent payments.", badge: "Privacy", ucs: [4, 5, 9, 19, 25], bossId: "boss-w3" },
    { id: "custody", order: 4, title: "Custody Spectrum", subtitle: "Exchange IOU vs hot phone vs hardware signer vs tiered wealth.", badge: "Strategy", ucs: [11, 12, 13, 17], bossId: "boss-w4" },
    { id: "shared", order: 5, title: "Shared & Air-Gap", subtitle: "2-of-3 multisig, Shamir/SLIP-39, PSBT air-gap, opt-in mempool.", badge: "Intermediate", ucs: [6, 7, 8, 10, 21, 23], bossId: "boss-w5" },
    { id: "life", order: 6, title: "Time & Inheritance", subtitle: "Geographic split, heir recovery packet, annual fire-drills.", badge: "Durability", ucs: [18, 24, 36], bossId: "boss-w6" },
    { id: "adv", order: 7, title: "Advanced Chain Mechanics", subtitle: "Own node, UTXO coin control, CIOH privacy, duress PIN, BIP-85, binary.", badge: "Advanced", ucs: [26, 27, 28, 29, 30, 31], bossId: "boss-w7" },
    { id: "odd", order: 8, title: "Edge Recoveries", subtitle: "SeedXOR N-of-N, 90-day timelocks, output descriptors, Electrum vs BIP-39.", badge: "Specialist", ucs: [32, 33, 34, 35], bossId: "boss-w8" }
  ];

  var PLAYLISTS = [
    { id: "first15", title: "First 15 Minutes", desc: "Generate, write down, prove restore, explore paths & watch-only.", ucs: [1, 2, 16, 4, 5] },
    { id: "off-exchange", title: "Move Off an Exchange", desc: "Leave IOUs, tier your stack, spot poisoned addresses, sign air-gapped.", ucs: [11, 12, 13, 17, 19, 8] },
    { id: "family-inheritance", title: "Family & Inheritance", desc: "2-of-3 quorum, geographic split, heir packet, timelock, fire-drills.", ucs: [6, 18, 24, 33, 36] },
    { id: "privacy-utxo", title: "Privacy & Coin Control", desc: "Watch-only leaks, zpub exposure, silent payments, own node, UTXO CIOH.", ucs: [5, 9, 25, 26, 27, 28] },
    { id: "deep-recovery", title: "Deep Recovery & Edge Cases", desc: "Passphrases, Shamir/SLIP-39, BIP-85, SeedXOR, descriptors, Electrum.", ucs: [3, 7, 30, 32, 34, 35] }
  ];

  function uc(id, world, level, title, tagline, is, isnt, aha, roomHref, roomLabel, q, opts) {
    return {
      id: id, world: world, level: level, title: title, tagline: tagline,
      is: is, isnt: isnt, aha: aha, roomHref: roomHref || "", roomLabel: roomLabel || "",
      quiz: { q: q, opts: opts }
    };
  }

  var UCS = {
    1: uc(1, "start", "Starter", "First Vault & Checksum", "Mint a 12-word phrase, break its last word, and watch the checksum catch it.",
      "Offline practice phrase generation + live BIP-39 checksum verification.",
      "Not a funded wallet. Never fund practice words.",
      "The 12th word embeds a SHA-256 checksum; a single wrong word fails validation.",
      "../index.html", "Open Classic Lab",
      "Why did changing the 12th word trigger an invalid checksum?",
      [
        { text: "The last word encodes SHA-256 checksum bits of the entropy.", ok: true, why: "Correct. BIP-39 catches almost all single-word typos." },
        { text: "Bitcoin nodes reject any phrase with more than 11 words.", ok: false, why: "Wrong. Nodes never see your mnemonic." }
      ]),
    2: uc(2, "start", "Starter", "Paper Backup vs Photo", "See why cloud photos & notes apps silently leak seeds while paper stays offline.",
      "Handwritten backup discipline and leak-vector comparison.",
      "Not a cloud backup or screenshot workflow.",
      "A single cloud-synced photo copies your entire vault to third-party servers.",
      "", "",
      "Which backup medium has zero digital attack surface?",
      [
        { text: "Handwritten paper or stamped metal kept offline.", ok: true, why: "Correct. No camera, no cloud sync, no clipboard." },
        { text: "An encrypted screenshot in phone photos.", ok: false, why: "Wrong. Cloud sync and malware target photo libraries." }
      ]),
    16: uc(16, "start", "Starter", "Prove Restore Works", "Hide the phrase, restore from memory/notes, and verify the exact bc1q address matches.",
      "Dry-run recovery verification before ever receiving funds.",
      "Not a live mainnet sweep.",
      "A backup you have never tested is a hope, not a recovery plan.",
      "../index.html", "Open Classic Lab",
      "When should you test restoring a new wallet's backup?",
      [
        { text: "Before sending significant funds, verifying the same receive address.", ok: true, why: "Correct. Prove the backup reproduces the exact same address." },
        { text: "Only years later when the hardware breaks.", ok: false, why: "Wrong. Discovering a typo years later means permanent loss." }
      ]),
    3: uc(3, "keys", "Core", "25th-Word Passphrase", "Type a 1-character passphrase typo and watch a brand-new empty vault appear.",
      "BIP-39 passphrase derivation (same words + different passphrase = different wallet).",
      "Not a password reset; there is no 'wrong passphrase' error.",
      "Every passphrase is valid and silently opens a distinct wallet.",
      "../index.html", "Open Classic Lab",
      "What happens if you mistype one letter of your BIP-39 passphrase during restore?",
      [
        { text: "It silently derives a completely different, empty wallet.", ok: true, why: "Correct. There is no checksum on the passphrase." },
        { text: "The wallet refuses to open and says 'Incorrect password'.", ok: false, why: "Wrong. BIP-39 treats any string as valid." }
      ]),
    14: uc(14, "keys", "Core", "Dice & Entropy Strength", "Roll 5 vs 99 dice or pick human patterns to see real bit-strength.",
      "Real entropy-to-mnemonic derivation and brute-force resistance.",
      "Not a recommendation to invent your own words.",
      "Humans are terrible RNGs; 128–256 bits of true randomness is non-negotiable.",
      "../index.html#tools", "Open Entropy Tool",
      "Why is picking 12 favorite words from the wordlist dangerous?",
      [
        { text: "Human patterns collapse entropy and are easily cracked.", ok: true, why: "Correct. Attackers dictionary-search human patterns." },
        { text: "BIP-39 forbids words starting with the same letter.", ok: false, why: "Wrong. Randomness is the issue, not starting letters." }
      ]),
    15: uc(15, "keys", "Core", "Hardware + Passphrase 2FA", "Test what an attacker gets if they steal your metal plate without your passphrase.",
      "Two-factor custody: something you have (seed) + something you know (passphrase).",
      "Not an excuse to skip backing up the passphrase.",
      "Splitting seed and passphrase defeats physical theft—unless you forget the passphrase.",
      "", "",
      "If a thief finds your 24-word metal plate but NOT your passphrase, can they spend?",
      [
        { text: "No—without the passphrase they only see the decoy/default wallet.", ok: true, why: "Correct. Both factors are required." },
        { text: "Yes—the passphrase only protects the mobile app UI.", ok: false, why: "Wrong. A BIP-39 passphrase changes the cryptographic seed." }
      ]),
    20: uc(20, "keys", "Core", "Fire, Flood & Acid Lab", "Stress-test paper, laminated cards, aluminum, steel, and titanium.",
      "Physical durability trade-offs for long-term seed storage.",
      "Not a product endorsement.",
      "House fires reach ~800°C: paper and aluminum melt; stainless steel/titanium survive.",
      "", "",
      "Why does stamped stainless steel outperform laminated paper in a house fire?",
      [
        { text: "Steel melts around 1400°C+, surviving typical 800°C house fires.", ok: true, why: "Correct. Plastic lamination melts onto paper." },
        { text: "Steel blocks wireless NFC signals from the seed.", ok: false, why: "Wrong. Paper has no NFC chip either." }
      ]),
    22: uc(22, "keys", "Core", "Firmware Hash Verification", "Catch a 1-byte tampered firmware SHA-256 digest before flashing.",
      "Supply-chain verification via cryptographic checksums.",
      "Not a live firmware flasher.",
      "If one hex character in the SHA-256 hash differs, refuse the update.",
      "", "",
      "What does a mismatched SHA-256 firmware hash indicate?",
      [
        { text: "The file is corrupted or tampered with—do not install.", ok: true, why: "Correct. Even 1 bit changed flips ~50% of the SHA-256 output." },
        { text: "Normal compression differences between mirrors.", ok: false, why: "Wrong. Identical binaries always produce identical SHA-256 hashes." }
      ]),
    4: uc(4, "watch", "Privacy", "Derivation Path Explorer", "Switch BIP-44/49/84/86, account, change, and index without changing words.",
      "HD tree navigation: one seed derives billions of deterministic addresses.",
      "Not a separate seed per address.",
      "Same words + different path = different address; keep the path noted with your backup.",
      "../index.html", "Open Classic Lab",
      "If you restore the right 12 words but see 0 balance, what is a common cause?",
      [
        { text: "The wallet scanned the wrong derivation path (e.g. BIP-44 vs BIP-84).", ok: true, why: "Correct. Script type / path mismatch hides funds." },
        { text: "Bitcoin addresses expire after 30 days.", ok: false, why: "Wrong. Addresses never expire." }
      ]),
    5: uc(5, "watch", "Privacy", "Watch-Only Binoculars", "Export an account zpub/xpub + QR and prove it can monitor but never spend.",
      "Public extended key export for safe daily balance monitoring.",
      "Never export xprv to a networked phone.",
      "Watch-only lets you receive and audit balances while keeping signing keys offline.",
      "../index.html", "Open Watch-Only",
      "Can a watch-only wallet holding your zpub sign a transaction?",
      [
        { text: "No—zpub contains public keys only, zero private signing capability.", ok: true, why: "Correct. It is strictly read/receive-only." },
        { text: "Yes, if you enter your phone's PIN.", ok: false, why: "Wrong. Private keys are mathematically absent." }
      ]),
    9: uc(9, "watch", "Privacy", "Chain-Camera & zpub Leaks", "Compare sharing 1 address vs sharing an account zpub with a third party.",
      "Privacy impact of extended public keys vs single receive addresses.",
      "Not a block explorer.",
      "Sharing a zpub lets an observer link every past and future address in that account.",
      "", "",
      "What is the privacy risk of pasting your zpub into a random website?",
      [
        { text: "They can derive and monitor your entire account's past and future addresses.", ok: true, why: "Correct. Never share a zpub unless you trust the viewer." },
        { text: "They can immediately spend your bitcoin.", ok: false, why: "Wrong. zpub leaks privacy, not spending keys." }
      ]),
    19: uc(19, "watch", "Privacy", "10s Address-Poisoning Spotter", "Spot the spoofed lookalike address before the 10-second timer runs out.",
      "Defending against clipboard malware and dust-attack lookalike addresses.",
      "Not a transaction broadcaster.",
      "Attackers match the first 4 and last 4 characters—always verify the middle.",
      "", "",
      "How do address-poisoning attackers trick victims?",
      [
        { text: "By matching the first & last few characters while altering the middle.", ok: true, why: "Correct. Never verify only the prefix and suffix." },
        { text: "By reversing your BIP-39 checksum.", ok: false, why: "Wrong. It's a visual copy-paste / history-list trick." }
      ]),
    25: uc(25, "watch", "Privacy", "Reusable Payment Codes", "Compare static address reuse against Silent Payments / BIP-47 unlinkability.",
      "Receiving donations repeatedly without linking all senders on-chain.",
      "Not a mixing service.",
      "Static addresses link every donor; Silent Payments derive a fresh output per sender.",
      "", "",
      "Why are Silent Payments superior to posting one static bc1q donation address?",
      [
        { text: "Each sender derives a unique on-chain address only the receiver can spend.", ok: true, why: "Correct. Prevents public balance and donor linkage." },
        { text: "They eliminate miner fees completely.", ok: false, why: "Wrong. Standard on-chain fees still apply." }
      ]),
    11: uc(11, "custody", "Strategy", "Exchange IOU vs Self-Custody", "Hit an exchange-held stack with a withdrawal freeze and see who holds the keys.",
      "Not your keys, not your coins: counterparty vs sovereign custody.",
      "Not financial advice.",
      "Exchange balances are legal IOUs, not UTXOs under your keys.",
      "", "",
      "What do you actually own when your bitcoin sits on a custodial exchange?",
      [
        { text: "An unsecured IOU subject to withdrawal freezes or insolvency.", ok: true, why: "Correct. The exchange controls the private keys." },
        { text: "A dedicated BIP-39 seed on the exchange's cold server.", ok: false, why: "Wrong. Exchanges pool funds and credit database rows." }
      ]),
    12: uc(12, "custody", "Strategy", "Hot Phone vs Hardware Signer", "Trigger phone spyware on a hot wallet vs an offline hardware signer.",
      "Separating signing keys from internet-connected devices.",
      "Not a hardware sales pitch.",
      "A phone wallet shares memory with browsers and apps; a hardware signer isolates keys.",
      "", "",
      "Why does a hardware signer protect against phone/laptop malware?",
      [
        { text: "Private keys never leave the dedicated chip; you verify amounts on its screen.", ok: true, why: "Correct. Malware cannot extract the seed." },
        { text: "Hardware signers encrypt your ISP's Wi-Fi traffic.", ok: false, why: "Wrong. It isolates keys and signing." }
      ]),
    13: uc(13, "custody", "Strategy", "Tiered Custody Portfolio", "Allocate $200 / $10k / $250k across tiers and survive 4 attack scenarios.",
      "Matching security complexity to stack size.",
      "Not a one-size-fits-all prescription.",
      "Keep daily spending small on hot devices; move life savings to cold/multisig.",
      "", "",
      "What is the best reason to split funds between a hot wallet and cold vault?",
      [
        { text: "Daily convenience stays fast while major savings stay insulated from phone compromises.", ok: true, why: "Correct. Blast-radius containment." },
        { text: "It doubles your bitcoin supply.", ok: false, why: "Wrong." }
      ]),
    17: uc(17, "custody", "Strategy", "Upgrade Path: Single to Quorum", "Simulate upgrading a growing stack from single-sig to 2-of-3 without losing sleep.",
      "Graduating custody as value grows.",
      "Not a live wallet migration.",
      "Eliminate single points of failure before a single lost/stolen key becomes catastrophic.",
      "../multisig.html", "Open Multisig Room",
      "What single point of failure does 2-of-3 multisig eliminate?",
      [
        { text: "Both single-key theft and single-key accidental loss.", ok: true, why: "Correct. 1 stolen key can't spend; 1 lost key still recovers." },
        { text: "Needing to pay on-chain miner fees.", ok: false, why: "Wrong." }
      ]),
    6: uc(6, "shared", "Intermediate", "2-of-3 Multisig & Vault Map", "Build a 2-of-3 P2WSH vault, break restore without the map, then rebuild with it.",
      "Separate cosigner seeds + mandatory output descriptor / vault map.",
      "Not Shamir secret sharing.",
      "In multisig, having 2-of-3 seeds is NOT enough—you also need the vault map (all 3 xpubs).",
      "../multisig.html", "Open Multisig Room",
      "If you have 2 of 3 multisig seeds but lost the 3rd xpub and vault map, can you rebuild?",
      [
        { text: "No—every cosigner's public key is required to reconstruct the script.", ok: true, why: "Correct. Always back up the vault map alongside each seed." },
        { text: "Yes—any 2 seeds automatically guess the 3rd.", ok: false, why: "Wrong. Public keys cannot be guessed from the other two." }
      ]),
    7: uc(7, "shared", "Intermediate", "Shamir & SLIP-39 Shares", "Split a secret 2-of-3, fail with 1 share, fail with wrong passphrase, recover with 2.",
      "Threshold secret reconstruction (GF(256) Shamir & SLIP-39).",
      "Shares cannot sign transactions individually like multisig.",
      "Shamir/SLIP-39 reconstructs ONE single-sig key at recovery time; multisig never combines keys.",
      "../slip39.html", "Open SLIP-39 Room",
      "How does Shamir/SLIP-39 differ from 2-of-3 multisig?",
      [
        { text: "Shares must be combined to rebuild one key; multisig keys sign independently.", ok: true, why: "Correct. Different security & signing models." },
        { text: "Shamir shares each have their own independent bitcoin address.", ok: false, why: "Wrong." }
      ]),
    8: uc(8, "shared", "Intermediate", "Air-Gap PSBT River", "Pass an unsigned PSBT across the air-gap, inspect it offline, and avoid the seed trap.",
      "BIP-174 Partially Signed Bitcoin Transaction workflow.",
      "Does not broadcast real transactions.",
      "Unsigned PSBTs cross the air-gap safely; seeds NEVER touch the online computer.",
      "../index.html#tools", "Open PSBT Inspector",
      "Which artifact is safe to carry from an online watch-only machine to an offline signer?",
      [
        { text: "An unsigned PSBT (via QR or SD card).", ok: true, why: "Correct. It contains no private keys." },
        { text: "Your 24-word mnemonic phrase.", ok: false, why: "Wrong. Never type your seed into an online machine." }
      ]),
    10: uc(10, "shared", "Intermediate", "Opt-In Mempool & Unknown != 0", "Query live fee bands opt-in, then simulate an outage to prove Unknown != 0 BTC.",
      "Address-only mempool lookups and fail-closed UI.",
      "Never sends mnemonics or xprvs over the network.",
      "A timed-out or failed API lookup means balance is UNKNOWN—never assume 0 BTC.",
      "../network.html", "Open Network Room",
      "If a block explorer times out when checking your address, what is your balance?",
      [
        { text: "Unknown—network failure never proves a zero balance.", ok: true, why: "Correct. Fail-closed UI prevents panic." },
        { text: "Zero—your coins were swept.", ok: false, why: "Wrong." }
      ]),
    21: uc(21, "shared", "Intermediate", "Collaborative Custody Quorum", "Test 2-of-3 (You + You + Provider) against provider bankruptcy or refusal.",
      "Assisted multisig where the provider holds 1 key and you hold 2.",
      "Not custodial—provider cannot spend alone.",
      "With 2 keys under your control, you can always recover even if the provider vanishes.",
      "../multisig.html", "Open Multisig Room",
      "In a 2-of-3 collaborative vault where you hold 2 keys, what happens if the company shuts down?",
      [
        { text: "You sign with your 2 keys and move funds without them.", ok: true, why: "Correct. Sovereign exit." },
        { text: "Your funds are locked forever.", ok: false, why: "Wrong." }
      ]),
    23: uc(23, "shared", "Intermediate", "Multi-Vendor Hardware Quorum", "Simulate a firmware bug in Vendor A under single-vendor vs 3-vendor multisig.",
      "Reducing correlated hardware/firmware risk.",
      "Not required for small balances.",
      "Diverse vendors in a 2-of-3 quorum mean one vendor bug cannot drain your vault.",
      "", "",
      "Why mix hardware vendors in a high-value 2-of-3 multisig?",
      [
        { text: "A single-vendor RNG or firmware flaw cannot compromise 2 keys at once.", ok: true, why: "Correct. Defense in depth." },
        { text: "It makes transactions 3x faster to confirm.", ok: false, why: "Wrong." }
      ]),
    18: uc(18, "life", "Durability", "Geo-Map Disaster Simulator", "Place keys and vault maps across 4 locations, then strike with Fire, Theft, or Incapacity.",
      "Geographic distribution vs single-location risk.",
      "Not legal advice.",
      "Never store 2-of-3 keys—or a seed + passphrase—under the same roof.",
      "", "",
      "What happens if all 3 keys of a 2-of-3 vault are kept in the same home safe?",
      [
        { text: "One house fire or burglary defeats the entire multisig.", ok: true, why: "Correct. Geographic separation is essential." },
        { text: "Nothing—multisig still protects against physical theft.", ok: false, why: "Wrong." }
      ]),
    24: uc(24, "life", "Durability", "Heir Recovery Packet", "Build a non-secret instruction packet so your family can recover without you.",
      "Actionable documentation for non-technical heirs.",
      "Never put your seed inside the public instruction letter.",
      "Heirs need to know WHAT exists, WHERE parts live, and HOW to combine them.",
      "", "",
      "Should your inheritance instruction letter contain your 24-word seed?",
      [
        { text: "No—keep instructions separate from the secret material.", ok: true, why: "Correct. Finding the letter alone shouldn't grant spending power." },
        { text: "Yes—put everything in one email.", ok: false, why: "Wrong." }
      ]),
    36: uc(36, "life", "Durability", "Annual Custody Fire-Drill", "Run a 10-minute annual check: verify metal legibility, firmware, and heir readiness.",
      "Scheduled maintenance for long-term self-custody.",
      "Do not type your live seed into a browser during a fire-drill.",
      "Verify tamper seals, watch-only addresses, and heir contact info once a year.",
      "", "",
      "What is the safest way to verify your cold backup during an annual fire-drill?",
      [
        { text: "Check physical integrity/seals and confirm a watch-only receive address on-device.", ok: true, why: "Correct. Zero online seed exposure." },
        { text: "Type the 24 words into a web form every year.", ok: false, why: "Wrong." }
      ]),
    26: uc(26, "adv", "Advanced", "Own Node vs Public Server", "Inspect what metadata a public Electrum server logs vs your own full node.",
      "Network-level privacy and independent UTXO verification.",
      "Not a live Bitcoin Core installer.",
      "Public servers see your IP + every address you query; your own node leaks nothing.",
      "../network.html", "Open Network Room",
      "What does a public wallet server learn when your wallet syncs?",
      [
        { text: "Your IP address linked to every address in your wallet.", ok: true, why: "Correct. Running your own node eliminates this leak." },
        { text: "Your 24-word mnemonic.", ok: false, why: "Wrong. Public servers see addresses/xpubs, not mnemonics." }
      ]),
    27: uc(27, "adv", "Advanced", "UTXO Coin-Control Table", "Select UTXOs to pay 0.04 BTC, watch vbyte fees, and derive a real change address.",
      "How Bitcoin spends discrete UTXOs and returns change to m/84'/…/1/0.",
      "Not an account-balance model like a bank.",
      "Small dust UTXOs can cost more in fees to spend than they are worth.",
      "", "",
      "Where does leftover sats from a 0.05 BTC UTXO go when you pay 0.04 BTC?",
      [
        { text: "To a fresh change address (chain /1/i) derived from your same seed, minus miner fee.", ok: true, why: "Correct." },
        { text: "It stays on the original address automatically.", ok: false, why: "Wrong. Inputs are consumed in full." }
      ]),
    28: uc(28, "adv", "Advanced", "UTXO Link Graph (CIOH)", "Merge a KYC exchange UTXO with a P2P UTXO and watch the cluster graph turn red.",
      "Common-Input-Ownership Heuristic (CIOH) on-chain.",
      "Not a CoinJoin coordinator.",
      "Spending two UTXOs in the same transaction publicly links their ownership forever.",
      "", "",
      "What happens when you combine a KYC UTXO and a private P2P UTXO in one transaction?",
      [
        { text: "Chain analysis links both UTXOs to the same owner.", ok: true, why: "Correct. Use coin control to keep buckets separate." },
        { text: "The KYC UTXO becomes anonymous.", ok: false, why: "Wrong." }
      ]),
    29: uc(29, "adv", "Advanced", "Duress PIN & Decoy Vault", "Test Real vs Decoy passphrase vs Wipe PIN under physical coercion.",
      "Plausible deniability with a small funded decoy wallet.",
      "Not a substitute for physical opsec.",
      "A decoy passphrase opens a believable small wallet while keeping your main vault hidden.",
      "", "",
      "Why should a duress/decoy wallet hold a realistic small balance?",
      [
        { text: "An obviously empty wallet won't satisfy an attacker.", ok: true, why: "Correct. Plausible deniability requires plausibility." },
        { text: "Empty wallets cannot be derived in BIP-39.", ok: false, why: "Wrong." }
      ]),
    30: uc(30, "adv", "Advanced", "BIP-85 Child Seed Minter", "Derive real deterministic child mnemonics at m/83696968'/39'/0'/12'/i' and prove one-wayness.",
      "Real BIP-85 derivation from one master parent seed.",
      "Never expose the parent seed to hot devices.",
      "Parent derives child deterministically, but a leaked child cannot reveal the parent.",
      "", "",
      "If a BIP-85 child seed on your phone is compromised, is your parent vault exposed?",
      [
        { text: "No—HMAC-SHA512 derivation is one-way; only that child is compromised.", ok: true, why: "Correct." },
        { text: "Yes—the parent can be reversed from the child.", ok: false, why: "Wrong." }
      ]),
    31: uc(31, "adv", "Advanced", "Entropy Binary & Checksum Bits", "Inspect raw entropy bytes, 11-bit word slices, and the SHA-256 checksum tail.",
      "Exact bit-level anatomy of BIP-39 encoding.",
      "Not manual hand-math for real funds.",
      "12 words = 132 bits = 128 entropy bits + 4 checksum bits.",
      "../index.html#tools", "Open Entropy Tool",
      "How many bits does each BIP-39 word encode?",
      [
        { text: "11 bits (2^11 = 2048 words in the wordlist).", ok: true, why: "Correct." },
        { text: "8 bits (1 byte per word).", ok: false, why: "Wrong." }
      ]),
    32: uc(32, "odd", "Specialist", "SeedXOR All-Parts Split", "XOR-split your vault into 3 full-looking 12-word parts; lose 1 and watch recovery fail.",
      "N-of-N all-parts XOR split where every part looks like a valid BIP-39 phrase.",
      "Not 2-of-3 Shamir; missing ANY single part loses everything.",
      "Every SeedXOR part is required—do not confuse N-of-N with M-of-N.",
      "", "",
      "How many SeedXOR parts are required to recover the original phrase?",
      [
        { text: "All N parts (N-of-N). Missing even one makes recovery impossible.", ok: true, why: "Correct." },
        { text: "Any 2 of 3 parts.", ok: false, why: "Wrong. That's Shamir/SLIP-39, not SeedXOR." }
      ]),
    33: uc(33, "odd", "Specialist", "90-Day Relative Timelock", "Scrub the 0–90 day clock: watch heir spend fail at Day 45, unlock at Day 90, and reset.",
      "OP_CHECKSEQUENCEVERIFY (CSV) inheritance decay.",
      "Not an on-chain broadcast.",
      "Owner check-ins reset the relative timer; only prolonged inactivity unlocks the heir path.",
      "", "",
      "How does the owner prevent an heir from spending via a 90-day timelock?",
      [
        { text: "By refreshing/spending to reset the on-chain relative clock before 90 days.", ok: true, why: "Correct." },
        { text: "By calling a Bitcoin customer support line.", ok: false, why: "Wrong." }
      ]),
    34: uc(34, "odd", "Specialist", "Output Descriptor Dissector", "Click-to-dissect wsh(sortedmulti(...)) tokens and test private-key refusal.",
      "Reading modern output descriptors safely.",
      "Refuses xprv/private keys.",
      "Descriptors encode script type, threshold, fingerprints, paths, and xpubs unambiguously.",
      "../index.html#tools", "Open Descriptor Tool",
      "What does sortedmulti(2, ...) guarantee in a multisig descriptor?",
      [
        { text: "Public keys are sorted lexicographically (BIP-67) so every cosigner builds the same address.", ok: true, why: "Correct." },
        { text: "Transactions sort by lowest fee.", ok: false, why: "Wrong." }
      ]),
    35: uc(35, "odd", "Specialist", "Electrum vs BIP-39 Diff", "See why identical 12 words produce different addresses in Electrum v2 vs BIP-39.",
      "Seed version prefixes and PBKDF2 salt differences.",
      "Not a live wallet sweeper.",
      "Same words + different standard ('electrum' vs 'mnemonic' salt) = completely different wallet.",
      "", "",
      "Why might 12 valid English words fail to restore in a standard BIP-39 wallet?",
      [
        { text: "They may be an Electrum v2 seed using a different PBKDF2 salt.", ok: true, why: "Correct. Always record which wallet standard created a seed." },
        { text: "Electrum uses 500-word lists.", ok: false, why: "Wrong. Electrum uses the same 2048-word English list." }
      ])
  };

  var BOSSES = {
    "boss-w1": {
      id: "boss-w1", world: "start", title: "Boss 1: The Empty Restore Panic",
      brief: "A friend typed their 12-word backup into a new phone and got an 'Invalid Checksum' error. Guide them to recovery without leaking secrets.",
      rounds: [
        {
          prompt: "Step 1: They offer to text you a photo of their handwritten 12 words so you can check it. What do you say?",
          opts: [
            { text: "Stop! Never photograph or text a seed. Check word #12 offline against the BIP-39 wordlist.", delta: 0, ok: true, why: "Saved! Keeping the phrase off messaging/cloud servers preserves security." },
            { text: "Sure, text the photo and delete it afterward.", delta: -45, ok: false, why: "Breach! Cloud backups and chat servers retain deleted photos." }
          ]
        },
        {
          prompt: "Step 2: Word #7 was 'marble' vs 'maple'. After fixing it, checksum passes—but balance shows 0. What next?",
          opts: [
            { text: "Verify the derivation path (e.g. BIP-84 bc1q vs BIP-44 1…) before panicking.", delta: 0, ok: true, why: "Exact! Path mismatch is the #1 cause of empty-looking valid restores." },
            { text: "Assume funds were stolen and discard the seed.", delta: -35, ok: false, why: "Premature! Valid words on the wrong path always look empty." }
          ]
        },
        {
          prompt: "Step 3: Funds appear! What habit prevents this panic next time?",
          opts: [
            { text: "Always run a dry-run restore test and record the wallet standard/path before funding.", delta: 0, ok: true, why: "Mastered! Tested backups never surprise you." },
            { text: "Store a plaintext copy in email drafts.", delta: -40, ok: false, why: "Critical leak! Email drafts are cloud-synced." }
          ]
        }
      ]
    },
    "boss-w2": {
      id: "boss-w2", world: "keys", title: "Boss 2: The Silent Passphrase Typo",
      brief: "Your hardware wallet firmware update prompts for your 25th-word passphrase, and the vault opens with 0.00 BTC.",
      rounds: [
        {
          prompt: "Round 1: Why didn't the device say 'Wrong passphrase'?",
          opts: [
            { text: "BIP-39 has no passphrase checksum—any typo silently derives a different valid wallet.", delta: 0, ok: true, why: "Correct diagnosis." },
            { text: "The firmware update wiped your bitcoin.", delta: -40, ok: false, why: "Wrong—passphrases are case/space-sensitive." }
          ]
        },
        {
          prompt: "Round 2: Before flashing the next firmware update, what must you verify?",
          opts: [
            { text: "Compare the SHA-256 hash & developer signature against the official release.", delta: 0, ok: true, why: "Supply-chain verified." },
            { text: "Click any download link from social media.", delta: -45, ok: false, why: "Supply-chain compromise risk." }
          ]
        },
        {
          prompt: "Round 3: Where should your passphrase be stored?",
          opts: [
            { text: "Memorized + backed up physically separate from the 24-word metal plate.", delta: 0, ok: true, why: "Zero single point of theft or amnesia." },
            { text: "Engraved on the exact same metal plate as the 24 words.", delta: -35, ok: false, why: "Defeats 2FA separation." }
          ]
        }
      ]
    },
    "boss-w3": {
      id: "boss-w3", world: "watch", title: "Boss 3: Clipboard Poisoning Ambush",
      brief: "You copy your bc1q receive address to withdraw from an exchange, but malware swaps it in the clipboard.",
      rounds: [
        {
          prompt: "Round 1: You glance at the first 4 and last 4 characters and they match. Safe to send?",
          opts: [
            { text: "No! Address-poisoning matches prefix & suffix. Verify the full middle on your hardware screen.", delta: 0, ok: true, why: "Caught the spoof!" },
            { text: "Yes, 4+4 characters is enough.", delta: -50, ok: false, why: "Funds sent to attacker." }
          ]
        },
        {
          prompt: "Round 2: A vendor asks for your account zpub to 'verify you have funds'.",
          opts: [
            { text: "Refuse—share only a single invoice address or signed message.", delta: 0, ok: true, why: "Protected full account history." },
            { text: "Send the zpub; it's public anyway.", delta: -35, ok: false, why: "Leaked all past and future balances." }
          ]
        },
        {
          prompt: "Round 3: You want recurring donations without address reuse.",
          opts: [
            { text: "Use Silent Payments / BIP-47 reusable payment codes.", delta: 0, ok: true, why: "Unlinkable recurring receives." },
            { text: "Post one static bc1q address forever.", delta: -25, ok: false, why: "Links every donor on-chain." }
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
            { text: "Split across two exchanges.", delta: -45, ok: false, why: "Both are still IOUs." }
          ]
        },
        {
          prompt: "Round 2: What belongs in the hot mobile wallet?",
          opts: [
            { text: "Only small daily spending ($200–$500).", delta: 0, ok: true, why: "Loss is survivable if phone is lost." },
            { text: "Your entire savings for convenience.", delta: -45, ok: false, why: "Single phone malware = total loss." }
          ]
        },
        {
          prompt: "Round 3: You upgrade to 2-of-3 multisig. What critical file must be backed up with each seed?",
          opts: [
            { text: "The output descriptor / vault map.", delta: 0, ok: true, why: "Required for recovery." },
            { text: "Nothing, 2 seeds are enough.", delta: -35, ok: false, why: "Cannot reconstruct script without all 3 xpubs." }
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
            { text: "Type 2 seeds into an online web wallet.", delta: -50, ok: false, why: "Air-gap destroyed." }
          ]
        },
        {
          prompt: "Round 2: Mempool API times out when checking the vault balance.",
          opts: [
            { text: "Treat balance as Unknown—retry or check your own node.", delta: 0, ok: true, why: "Fail-closed." },
            { text: "Assume balance is 0 BTC and panic.", delta: -30, ok: false, why: "Unknown != 0." }
          ]
        },
        {
          prompt: "Round 3: Why did you need the vault map alongside the 2 surviving seeds?",
          opts: [
            { text: "To know M, N, BIP-67 sort order, and the 3rd cosigner's xpub.", delta: 0, ok: true, why: "Complete recovery." },
            { text: "To decrypt the BIP-39 wordlist.", delta: -30, ok: false, why: "Wordlists are public." }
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
            { text: "Put both in a plastic binder.", delta: -45, ok: false, why: "Melts in 800°C fire." }
          ]
        },
        {
          prompt: "Round 2: What should the Heir Recovery Packet contain?",
          opts: [
            { text: "Locations of keys, vault map, and step-by-step recovery guide (never all seeds together).", delta: 0, ok: true, why: "Usable and safe." },
            { text: "All 3 seeds in one envelope.", delta: -45, ok: false, why: "Single point of theft." }
          ]
        },
        {
          prompt: "Round 3: How often should you run a non-destructive custody fire-drill?",
          opts: [
            { text: "Annually—verify seals, watch-only addresses, and heir contacts.", delta: 0, ok: true, why: "Long-term durability." },
            { text: "Never—set and forget for 20 years.", delta: -30, ok: false, why: "Bitrot and forgotten paths." }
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
            { text: "Merge KYC + P2P + 10 dust UTXOs.", delta: -50, ok: false, why: "Doxxes P2P coins and wastes fees." }
          ]
        },
        {
          prompt: "Round 2: Where does the 0.01 BTC leftover go?",
          opts: [
            { text: "To your wallet's internal change address (m/84'/…/1/i).", delta: 0, ok: true, why: "Exact UTXO accounting." },
            { text: "Back to the sender.", delta: -30, ok: false, why: "Wrong." }
          ]
        },
        {
          prompt: "Round 3: You need a throwaway hot seed derived from your master vault.",
          opts: [
            { text: "Derive a one-way BIP-85 child seed.", delta: 0, ok: true, why: "Master stays safe if child leaks." },
            { text: "Reuse your master 24 words on your phone.", delta: -40, ok: false, why: "Exposes master vault." }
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
            { text: "The heir used the wrong BIP-39 wordlist.", delta: -35, ok: false, why: "Wrong." }
          ]
        },
        {
          prompt: "Round 2: The user has 2 of 3 SeedXOR parts. Can they recover?",
          opts: [
            { text: "No—SeedXOR is N-of-N (all parts required), unlike 2-of-3 Shamir.", delta: 0, ok: true, why: "Critical distinction." },
            { text: "Yes—any 2 parts reconstruct XOR.", delta: -45, ok: false, why: "Mathematically impossible." }
          ]
        },
        {
          prompt: "Round 3: Same 12 words work in Electrum but show 0 in a BIP-39 app.",
          opts: [
            { text: "Electrum v2 uses a different PBKDF2 salt ('electrum') than BIP-39 ('mnemonic').", delta: 0, ok: true, why: "Exact root cause." },
            { text: "BIP-39 only supports 24 words.", delta: -30, ok: false, why: "Wrong." }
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
