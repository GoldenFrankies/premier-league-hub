/* =========================================================
   PREMIER LEAGUE HUB — Packs (Walkout) & Match Predictor
   Season 2026/27 Roster • 0 THB Free Stack • ESPN Public API
   Synced 100% from all 6 Big Six data.js (173 players + Local Photos)
   + 70 PL (Other) + 30 La Liga + 17 Ligue 1 + 17 Bundesliga + 17 Serie A (extra-cards.js)
   + 8 World Star + 6 MSN & BBC PRIME + 8 NATIONAL PRIME + 12 GOD MODE ECLIPSE + 6 PHANTOM DUO + 36 26 WC PRIME (FWD/MID/DEF) + 6 Phantom Icon + 4 Immortal Icon + 5 Special Edition = 415 Cards Total
   ========================================================= */

(function () {
  "use strict";

  const STORAGE_KEY = "pl_hub_packs_predictor_2627_v4";
  const CLOUD_API_BASE = "https://premier-league-hub-discord-notifier.frangbam1230.workers.dev";
  const CLOUD_SESSION_KEY = "pl_hub_cloud_session_v1";
  const CLOUD_CACHE_KEY = "pl_hub_packs_cloud_cache_v1";
  const MANCITY_ID = "382";
  const BIG_SIX_IDS = new Set(["382", "359", "364", "363", "360", "367"]);

  const CLUB_LOGOS = {
    "Man City": "images/crests/mancity.png",
    Arsenal: "images/crests/arsenal.png",
    Liverpool: "images/crests/liverpool.png",
    Chelsea: "images/crests/chelsea.png",
    "Man Utd": "images/crests/manutd.png",
    Spurs: "images/crests/spurs.png",
    ...(typeof EXTRA_CLUB_LOGOS !== "undefined" ? EXTRA_CLUB_LOGOS : {}),
  };

  function clubLogoUrl(card) {
    if (card && card.club && CLUB_LOGOS[card.club]) return CLUB_LOGOS[card.club];
    if (card && card.espnTeamId) {
      return `https://a.espncdn.com/i/teamlogos/soccer/500/${card.espnTeamId}.png`;
    }
    return "images/crests/premier_league.png";
  }

  const POS_THAI = {
    GK: "ผู้รักษาประตู",
    CB: "เซ็นเตอร์แบ็ก",
    LB: "แบ็กซ้าย",
    LWB: "วิงแบ็กซ้าย",
    RB: "แบ็กขวา",
    RWB: "วิงแบ็กขวา",
    CDM: "กองกลางตัวรับ",
    CM: "กองกลาง",
    CAM: "กองกลางตัวรุก",
    LW: "ปีกซ้าย",
    RW: "ปีกขวา",
    ST: "กองหน้าตัวเป้า",
  };

  const NAT_CODE_MAP = {
    ALG: { iso: "dz", country: "ALGERIA" },
    ARG: { iso: "ar", country: "ARGENTINA" },
    AUS: { iso: "au", country: "AUSTRALIA" },
    AUT: { iso: "at", country: "AUSTRIA" },
    BEL: { iso: "be", country: "BELGIUM" },
    BRA: { iso: "br", country: "BRAZIL" },
    CIV: { iso: "ci", country: "IVORY COAST" },
    CMR: { iso: "cm", country: "CAMEROON" },
    COL: { iso: "co", country: "COLOMBIA" },
    CRO: { iso: "hr", country: "CROATIA" },
    CZE: { iso: "cz", country: "CZECHIA" },
    DEN: { iso: "dk", country: "DENMARK" },
    ECU: { iso: "ec", country: "ECUADOR" },
    EGY: { iso: "eg", country: "EGYPT" },
    ENG: { iso: "gb-eng", country: "ENGLAND" },
    ESP: { iso: "es", country: "SPAIN" },
    FRA: { iso: "fr", country: "FRANCE" },
    GEO: { iso: "ge", country: "GEORGIA" },
    GER: { iso: "de", country: "GERMANY" },
    GHA: { iso: "gh", country: "GHANA" },
    GRE: { iso: "gr", country: "GREECE" },
    HUN: { iso: "hu", country: "HUNGARY" },
    IRL: { iso: "ie", country: "IRELAND" },
    ITA: { iso: "it", country: "ITALY" },
    JPN: { iso: "jp", country: "JAPAN" },
    KOR: { iso: "kr", country: "SOUTH KOREA" },
    MAR: { iso: "ma", country: "MOROCCO" },
    NED: { iso: "nl", country: "NETHERLANDS" },
    NGA: { iso: "ng", country: "NIGERIA" },
    NIR: { iso: "gb-nir", country: "N. IRELAND" },
    NOR: { iso: "no", country: "NORWAY" },
    POL: { iso: "pl", country: "POLAND" },
    POR: { iso: "pt", country: "PORTUGAL" },
    SCO: { iso: "gb-sct", country: "SCOTLAND" },
    SEN: { iso: "sn", country: "SENEGAL" },
    SRB: { iso: "rs", country: "SERBIA" },
    SUI: { iso: "ch", country: "SWITZERLAND" },
    SVK: { iso: "sk", country: "SLOVAKIA" },
    SVN: { iso: "si", country: "SLOVENIA" },
    SWE: { iso: "se", country: "SWEDEN" },
    TUR: { iso: "tr", country: "TURKEY" },
    UKR: { iso: "ua", country: "UKRAINE" },
    URU: { iso: "uy", country: "URUGUAY" },
    USA: { iso: "us", country: "USA" },
    UZB: { iso: "uz", country: "UZBEKISTAN" },
    WAL: { iso: "gb-wls", country: "WALES" },
  };

  const TIER_LABELS = {
    bronze: "BRONZE",
    silver: "SILVER",
    platinum: "PLATINUM",
    gold: "GOLD",
    worldstar: "WORLD STAR",
    wc26prime: "26 WC PRIME",
    primetrio: "PRIME TRIO",
    natprime: "NATIONAL PRIME",
    godmode: "GOD MODE • ECLIPSE",
    phantomduo: "PHANTOM DUO • ROYAL RELIC",
    icon: "PHANTOM ICON",
    immortal: "IMMORTAL ICON • HALL OF FAME",
    special: "SPECIAL EDITION",
  };

  const DUP_POINTS = {
    bronze: 1,
    silver: 1,
    platinum: 2,
    gold: 3,
    worldstar: 5,
    wc26prime: 5,
    primetrio: 5,
    natprime: 5,
    godmode: 5,
    phantomduo: 5,
    icon: 5,
    immortal: 10,
    special: 0,
  };

  /* อัตราออกจริง 100% (ปรับบูสต์ตัวดี/แรร์ขึ้น x2 ทุกซองปกติ + แพ็คปีใหม่ x3) */
  const PACK_RATES = {
    daily: {
      name: "Daily Free Pack",
      tag: "DAILY FREE",
      title: "Daily Free Pack (แจกฟรีวันละ 3 ใบ • เรทแรร์ x2!)",
      odds: [
        { tier: "bronze", label: "Bronze (68-77)", pct: 42, color: "#d98a4e" },
        { tier: "silver", label: "Silver (78-83)", pct: 38, color: "#cbd5e1" },
        { tier: "platinum", label: "Platinum (84-89)", pct: 13.42, color: "#38bdf8" },
        { tier: "gold", label: "Gold (90-92)", pct: 4, color: "#facc15" },
        { tier: "worldstar", label: "★ WORLD STAR (93-94)", pct: 1, color: "#c084fc" },
        { tier: "wc26prime", label: "🏆 26 WC PRIME (94-96)", pct: 0.5, color: "#10b981" },
        { tier: "primetrio", label: "🔥 MSN & BBC PRIME (96-98)", pct: 0.3, color: "#fb7185" },
        { tier: "natprime", label: "🌟 NATIONAL PRIME (96-99)", pct: 0.24, color: "#38bdf8" },
        { tier: "godmode", label: "👑 GOD MODE • ECLIPSE (100-102)", pct: 0.2, color: "#e2e8f0" },
        { tier: "phantomduo", label: "⚡ PHANTOM DUO • ROYAL RELIC (104-105)", pct: 0.16, color: "#f5d07a" },
        { tier: "icon", label: "♛ PHANTOM ICON (107-109)", pct: 0.12, color: "#fef08a" },
        { tier: "immortal", label: "🏛️ IMMORTAL ICON (110 • /7)", pct: 0.06, color: "#fffbeb" },
      ],
    },
    silver: {
      name: "Silver Pack",
      tag: "SILVER REWARD",
      title: "Silver Pack (แจกฟรีวันละ 2 ใบ + ทายถูกคู่ทั่วไป • เรทแรร์ x2!)",
      odds: [
        { tier: "silver", label: "Silver (78-83)", pct: 57.84, color: "#cbd5e1" },
        { tier: "platinum", label: "Platinum (84-89)", pct: 24, color: "#38bdf8" },
        { tier: "gold", label: "Gold (90-92)", pct: 12, color: "#facc15" },
        { tier: "worldstar", label: "★ WORLD STAR (93-94)", pct: 2, color: "#c084fc" },
        { tier: "wc26prime", label: "🏆 26 WC PRIME (94-96)", pct: 1.2, color: "#10b981" },
        { tier: "primetrio", label: "🔥 MSN & BBC PRIME (96-98)", pct: 0.9, color: "#fb7185" },
        { tier: "natprime", label: "🌟 NATIONAL PRIME (96-99)", pct: 0.7, color: "#38bdf8" },
        { tier: "godmode", label: "👑 GOD MODE • ECLIPSE (100-102)", pct: 0.5, color: "#e2e8f0" },
        { tier: "phantomduo", label: "⚡ PHANTOM DUO • ROYAL RELIC (104-105)", pct: 0.4, color: "#f5d07a" },
        { tier: "icon", label: "♛ PHANTOM ICON (107-109)", pct: 0.3, color: "#fef08a" },
        { tier: "immortal", label: "🏛️ IMMORTAL ICON (110 • /7)", pct: 0.16, color: "#fffbeb" },
      ],
    },
    platinum: {
      name: "Platinum Pack",
      tag: "PLATINUM BIG SIX",
      title: "Platinum Pack (แจกฟรีวันละ 1 ใบ + ทายถูกคู่มี Big Six • เรทแรร์ x2!)",
      odds: [
        { tier: "platinum", label: "Platinum (84-89)", pct: 47.9, color: "#38bdf8" },
        { tier: "gold", label: "Gold (90-92)", pct: 28, color: "#facc15" },
        { tier: "worldstar", label: "★ WORLD STAR (93-94)", pct: 8, color: "#c084fc" },
        { tier: "wc26prime", label: "🏆 26 WC PRIME (94-96)", pct: 4.4, color: "#10b981" },
        { tier: "primetrio", label: "🔥 MSN & BBC PRIME (96-98)", pct: 3.2, color: "#fb7185" },
        { tier: "natprime", label: "🌟 NATIONAL PRIME (96-99)", pct: 2.6, color: "#38bdf8" },
        { tier: "godmode", label: "👑 GOD MODE • ECLIPSE (100-102)", pct: 2, color: "#e2e8f0" },
        { tier: "phantomduo", label: "⚡ PHANTOM DUO • ROYAL RELIC (104-105)", pct: 1.8, color: "#f5d07a" },
        { tier: "icon", label: "♛ PHANTOM ICON (107-109)", pct: 1.4, color: "#fef08a" },
        { tier: "immortal", label: "🏛️ IMMORTAL ICON (110 • /7)", pct: 0.7, color: "#fffbeb" },
      ],
    },
    gold: {
      name: "Gold Pack",
      tag: "GOLD BIG MATCH",
      title: "Gold Pack (แจกฟรีวันละ 1 ใบ + แมนซิชนะทุกนัด • เรทแรร์ x2!)",
      odds: [
        { tier: "gold", label: "Gold (90-92)", pct: 30, color: "#facc15" },
        { tier: "worldstar", label: "★ WORLD STAR (93-94)", pct: 18.4, color: "#c084fc" },
        { tier: "wc26prime", label: "🏆 26 WC PRIME (94-96)", pct: 15, color: "#10b981" },
        { tier: "primetrio", label: "🔥 MSN & BBC PRIME (96-98)", pct: 11, color: "#fb7185" },
        { tier: "natprime", label: "🌟 NATIONAL PRIME (96-99)", pct: 9, color: "#38bdf8" },
        { tier: "godmode", label: "👑 GOD MODE • ECLIPSE (100-102)", pct: 7, color: "#e2e8f0" },
        { tier: "phantomduo", label: "⚡ PHANTOM DUO • ROYAL RELIC (104-105)", pct: 5, color: "#f5d07a" },
        { tier: "icon", label: "♛ PHANTOM ICON (107-109)", pct: 3, color: "#fef08a" },
        { tier: "immortal", label: "🏛️ IMMORTAL ICON (110 • /7)", pct: 1.6, color: "#fffbeb" },
      ],
    },
    newyear: {
      name: "แพ็คปีใหม่ x3",
      tag: "NEW YEAR 2027 • x3",
      title: "🎆 แพ็คพิเศษปีใหม่ 2027 (เรทตำนาน & โอกาส 1/1 ง่ายขึ้น 3 เท่า!)",
      odds: [
        { tier: "gold", label: "Gold (90-92)", pct: 18, color: "#facc15" },
        { tier: "worldstar", label: "★ WORLD STAR (93-94)", pct: 17.6, color: "#c084fc" },
        { tier: "wc26prime", label: "🏆 26 WC PRIME (94-96)", pct: 16, color: "#10b981" },
        { tier: "primetrio", label: "🔥 MSN & BBC PRIME (96-98)", pct: 12.5, color: "#fb7185" },
        { tier: "natprime", label: "🌟 NATIONAL PRIME (96-99)", pct: 11, color: "#38bdf8" },
        { tier: "godmode", label: "👑 GOD MODE • ECLIPSE (100-102)", pct: 10.5, color: "#e2e8f0" },
        { tier: "phantomduo", label: "⚡ PHANTOM DUO • ROYAL RELIC (104-105)", pct: 7.5, color: "#f5d07a" },
        { tier: "icon", label: "♛ PHANTOM ICON (107-109)", pct: 4.5, color: "#fef08a" },
        { tier: "immortal", label: "🏛️ IMMORTAL ICON (110 • /7 • โอกาส 1/1 30%!)", pct: 2.4, color: "#fffbeb" },
      ],
    },
    mystery: {
      name: "กล่องปริศนา ???",
      tag: "SYSTEM ERROR ???",
      title: "กล่องปริศนา ??? (คนละ 3 ใบ • เรทนักเตะทุกคนเท่ากัน 100%)",
      odds: [],
    },
  };

  /* =========================================================
     ฐานข้อมูลการ์ด 411 ใบ:
     - SPECIAL EDITION (5) + PHANTOM ICON (6) + PHANTOM DUO (6) + GOD MODE ECLIPSE (12) + NATIONAL PRIME (8) + MSN & BBC PRIME (6) + 26 WC PRIME (36) + WORLD STAR (8)
     - Big Six 173 คน ดึงสดจาก js/data.js ทั้ง 6 สโมสร + Extra 5 ลีก 151 คนจาก extra-cards.js
     ========================================================= */
  const SPECIAL_CARDS = [
    // --- SPECIAL EDITION (5 การ์ดภาพเต็มใบ ไร้สแตด เปิดได้เฉพาะปุ่ม "แพ็คพิเศษ") ---
    { id: "sp-kid-1", name: "Special Collection #1", short: "SPECIAL #1", ovr: 0, pos: "", tier: "special", theme: "gold", club: "SPECIAL EDITION", fullArt: true, photo: "images/special/kid-1.jpg", stats: [] },
    { id: "sp-kid-2", name: "Special Collection #2", short: "SPECIAL #2", ovr: 0, pos: "", tier: "special", theme: "crimson", club: "SPECIAL EDITION", fullArt: true, photo: "images/special/kid-2.jpg", stats: [] },
    { id: "sp-kid-3", name: "Special Collection #3", short: "SPECIAL #3", ovr: 0, pos: "", tier: "special", theme: "sapphire", club: "SPECIAL EDITION", fullArt: true, photo: "images/special/kid-3.jpg", stats: [] },
    { id: "sp-kid-4", name: "Special Collection #4", short: "SPECIAL #4", ovr: 0, pos: "", tier: "special", theme: "amethyst", club: "SPECIAL EDITION", fullArt: true, photo: "images/special/kid-4.jpg", stats: [] },
    { id: "sp-kid-5", name: "Special Collection #5", short: "SPECIAL #5", ovr: 0, pos: "", tier: "special", theme: "pink", club: "SPECIAL EDITION", fullArt: true, photo: "images/special/kid-5.jpg", stats: [] },

    // --- #1 IMMORTAL ICON • HALL OF FAME (4 สุดยอดตำนานตลอดกาล พื้นหินอ่อนขาว-ทอง 24K — ALL OVR 110 • เลขรัน /7 + แจ็กพอต 1/1) ---
    { id: "imm-zidane", name: "Zinedine Zidane (IMMORTAL)", short: "ZIDANE", ovr: 110, pos: "CAM", tier: "immortal", primeTag: "✦ IMMORTAL ICON • HALL OF FAME ✦", club: "IMMORTAL ICON", league: "IMMORTAL_ICON", iso: "fr", country: "FRANCE", photo: "images/immortal-icon/imm-zidane.jpg", stats: [97, 104, 110, 109, 84, 99] },
    { id: "imm-r9", name: "Ronaldo Nazário R9 (IMMORTAL)", short: "RONALDO R9", ovr: 110, pos: "ST", tier: "immortal", primeTag: "✦ IMMORTAL ICON • HALL OF FAME ✦", club: "IMMORTAL ICON", league: "IMMORTAL_ICON", iso: "br", country: "BRAZIL", photo: "images/immortal-icon/imm-r9.jpg", stats: [110, 110, 96, 109, 54, 101] },
    { id: "imm-ronaldinho", name: "Ronaldinho (IMMORTAL)", short: "RONALDINHO", ovr: 110, pos: "LW", tier: "immortal", primeTag: "✦ IMMORTAL ICON • HALL OF FAME ✦", club: "IMMORTAL ICON", league: "IMMORTAL_ICON", iso: "br", country: "BRAZIL", photo: "images/immortal-icon/imm-ronaldinho.jpg", stats: [106, 105, 107, 110, 58, 91] },
    { id: "imm-beckenbauer", name: "Franz Beckenbauer (IMMORTAL)", short: "BECKENBAUER", ovr: 110, pos: "CB", tier: "immortal", primeTag: "✦ IMMORTAL ICON • HALL OF FAME ✦", club: "IMMORTAL ICON", league: "IMMORTAL_ICON", iso: "de", country: "GERMANY", photo: "images/immortal-icon/imm-beckenbauer.jpg", stats: [98, 88, 106, 99, 110, 106] },

    // --- #2 PHANTOM ICON (6 ตำนานอมตะตลอดกาล — OVR 107-109) ---
    { id: "ic-pele", name: "Pelé", short: "PELÉ", ovr: 109, pos: "CAM", tier: "icon", club: "PHANTOM ICON", iso: "br", country: "BRAZIL", imgId: 1758797, stats: [105, 109, 104, 109, 70, 90] },
    { id: "ic-maradona", name: "Diego Maradona", short: "MARADONA", ovr: 109, pos: "CAM", tier: "icon", club: "PHANTOM ICON", iso: "ar", country: "ARGENTINA", imgId: 158546, stats: [103, 105, 108, 109, 50, 86] },
    { id: "ic-cruyff", name: "Johan Cruyff", short: "CRUYFF", ovr: 108, pos: "CAM", tier: "icon", club: "PHANTOM ICON", iso: "nl", country: "NETHERLANDS", photo: "images/phantom-icon/ic-cruyff.png", stats: [104, 104, 107, 109, 58, 84] },
    { id: "ic-maldini", name: "Paolo Maldini", short: "MALDINI", ovr: 108, pos: "CB", tier: "icon", club: "PHANTOM ICON", iso: "it", country: "ITALY", photo: "images/phantom-icon/ic-maldini.png", stats: [98, 70, 90, 88, 109, 106] },
    { id: "ic-henry", name: "Thierry Henry", short: "HENRY", ovr: 107, pos: "ST", tier: "icon", club: "PHANTOM ICON", iso: "fr", country: "FRANCE", imgId: 30626, stats: [109, 107, 97, 104, 56, 92] },
    { id: "ic-buffon", name: "Gianluigi Buffon", short: "BUFFON", ovr: 107, pos: "GK", tier: "icon", club: "PHANTOM ICON", iso: "it", country: "ITALY", photo: "images/phantom-icon/ic-buffon.png", stats: [107, 105, 96, 108, 74, 107] },

    // --- #2 PHANTOM DUO • ROYAL RELIC (6 การ์ดคู่หูระดับตำนาน — อันดับ 2 OVR 104-105) ---
    { id: "duo-messi-neymar", name: "Messi × Neymar Jr (PHANTOM DUO)", short: "MESSI × NEYMAR", ovr: 105, pos: "RW×LW", tier: "phantomduo", duoScene: "low", primeYear: "FCB '15 • #10×#11", primeTag: "✦ PHANTOM DUO • ROYAL RELIC ✦", club: "PHANTOM DUO", league: "PHANTOM_DUO", iso: "ar", iso2: "br", country: "ARGENTINA × BRAZIL", photo: "images/phantom-duo/duo-messi-neymar.jpg", stats: [102, 103, 104, 106, 52, 82] },
    { id: "duo-ronaldo-marcelo", name: "Ronaldo × Marcelo (PHANTOM DUO)", short: "RONALDO × MARCELO", ovr: 105, pos: "LW×LB", tier: "phantomduo", primeYear: "RMA • #7×#12", primeTag: "✦ PHANTOM DUO • ROYAL RELIC ✦", club: "PHANTOM DUO", league: "PHANTOM_DUO", iso: "pt", iso2: "br", country: "PORTUGAL × BRAZIL", photo: "images/phantom-duo/duo-ronaldo-marcelo.png", stats: [101, 103, 97, 102, 89, 99] },
    { id: "duo-kdb-haaland", name: "De Bruyne × Haaland (PHANTOM DUO)", short: "KDB × HAALAND", ovr: 105, pos: "CAM×ST", tier: "phantomduo", duoScene: "top", primeYear: "MCI '23 • TREBLE", primeTag: "✦ PHANTOM DUO • ROYAL RELIC ✦", club: "PHANTOM DUO", league: "PHANTOM_DUO", iso: "be", iso2: "no", country: "BELGIUM × NORWAY", photo: "images/phantom-duo/duo-kdb-haaland.jpg", stats: [97, 105, 105, 96, 74, 103] },
    { id: "duo-kroos-modric", name: "Kroos × Modrić (PHANTOM DUO)", short: "KROOS × MODRIĆ", ovr: 105, pos: "CM×CM", tier: "phantomduo", primeYear: "RMA • UCL ×5", primeTag: "✦ PHANTOM DUO • ROYAL RELIC ✦", club: "PHANTOM DUO", league: "PHANTOM_DUO", iso: "de", iso2: "hr", country: "GERMANY × CROATIA", photo: "images/phantom-duo/duo-kroos-modric.png", stats: [89, 95, 106, 102, 90, 88] },
    { id: "duo-son-kane", name: "Son × Kane (PHANTOM DUO)", short: "SON × KANE", ovr: 104, pos: "LW×ST", tier: "phantomduo", primeYear: "TOT • PL RECORD", primeTag: "✦ PHANTOM DUO • ROYAL RELIC ✦", club: "PHANTOM DUO", league: "PHANTOM_DUO", iso: "kr", iso2: "gb-eng", country: "SOUTH KOREA × ENGLAND", photo: "images/phantom-duo/duo-son-kane.png", stats: [99, 105, 99, 98, 64, 93] },
    { id: "duo-salah-mane", name: "Salah × Mané (PHANTOM DUO)", short: "SALAH × MANÉ", ovr: 104, pos: "RW×LW", tier: "phantomduo", duoScene: "top", primeYear: "LIV '19 • UCL", primeTag: "✦ PHANTOM DUO • ROYAL RELIC ✦", club: "PHANTOM DUO", league: "PHANTOM_DUO", iso: "eg", iso2: "sn", country: "EGYPT × SENEGAL", photo: "images/phantom-duo/duo-salah-mane.jpg", stats: [104, 102, 95, 102, 62, 91] },

    // --- #2 GOD MODE • ECLIPSE (12 การ์ดร่างเทพ CARBON ECLIPSE ULTRA — อันดับ 2 OVR 100-102) ---
    { id: "gm-ronaldo", name: "Cristiano Ronaldo (ECLIPSE)", short: "RONALDO", ovr: 102, pos: "LW", tier: "godmode", primeYear: "UCL x5", primeTag: "✦ GOD MODE • ECLIPSE ✦", club: "GOD MODE ECLIPSE", league: "GOD_MODE", iso: "pt", country: "PORTUGAL", photo: "images/god-mode/gm-ronaldo.png", stats: [95, 102, 86, 94, 41, 98] },
    { id: "gm-messi", name: "Lionel Messi (ECLIPSE)", short: "MESSI", ovr: 102, pos: "RW", tier: "godmode", primeYear: "GOAT #10", primeTag: "✦ GOD MODE • ECLIPSE ✦", club: "GOD MODE ECLIPSE", league: "GOD_MODE", iso: "ar", country: "ARGENTINA", photo: "images/god-mode/gm-messi.png", stats: [96, 100, 101, 102, 39, 76] },
    { id: "gm-dembele", name: "Ousmane Dembélé (ECLIPSE)", short: "DEMBÉLÉ", ovr: 101, pos: "RW", tier: "godmode", primeYear: "BALLON D'OR", primeTag: "✦ GOD MODE • ECLIPSE ✦", club: "GOD MODE ECLIPSE", league: "GOD_MODE", iso: "fr", country: "FRANCE", photo: "images/god-mode/gm-dembele.png", stats: [101, 93, 95, 101, 44, 72] },
    { id: "gm-mbappe", name: "Kylian Mbappé (ECLIPSE)", short: "MBAPPÉ", ovr: 101, pos: "ST", tier: "godmode", primeYear: "BACK #10", primeTag: "✦ GOD MODE • ECLIPSE ✦", club: "GOD MODE ECLIPSE", league: "GOD_MODE", iso: "fr", country: "FRANCE", photo: "images/god-mode/gm-mbappe.png", stats: [102, 98, 86, 97, 39, 83] },
    { id: "gm-neymar", name: "Neymar Jr (ECLIPSE)", short: "NEYMAR JR", ovr: 101, pos: "LW", tier: "godmode", primeYear: "BACK #10", primeTag: "✦ GOD MODE • ECLIPSE ✦", club: "GOD MODE ECLIPSE", league: "GOD_MODE", iso: "br", country: "BRAZIL", photo: "images/god-mode/gm-neymar.png", stats: [97, 93, 94, 102, 38, 69] },
    { id: "gm-kdb", name: "Kevin De Bruyne (ECLIPSE)", short: "DE BRUYNE", ovr: 101, pos: "CAM", tier: "godmode", primeYear: "TOTY KING", primeTag: "✦ GOD MODE • ECLIPSE ✦", club: "GOD MODE ECLIPSE", league: "GOD_MODE", iso: "be", country: "BELGIUM", photo: "images/god-mode/gm-kdb.png", stats: [84, 95, 102, 93, 72, 87] },
    { id: "gm-haaland", name: "Erling Haaland (ECLIPSE)", short: "HAALAND", ovr: 101, pos: "ST", tier: "godmode", primeYear: "VIKING #9", primeTag: "✦ GOD MODE • ECLIPSE ✦", club: "GOD MODE ECLIPSE", league: "GOD_MODE", iso: "no", country: "NORWAY", photo: "images/god-mode/gm-haaland.png", stats: [94, 102, 76, 86, 48, 99] },
    { id: "gm-zlatan", name: "Zlatan Ibrahimović (ECLIPSE)", short: "IBRAHIMOVIĆ", ovr: 101, pos: "ST", tier: "godmode", primeYear: "GOD MODE", primeTag: "✦ GOD MODE • ECLIPSE ✦", club: "GOD MODE ECLIPSE", league: "GOD_MODE", iso: "se", country: "SWEDEN", photo: "images/god-mode/gm-zlatan.png", stats: [85, 101, 88, 95, 44, 99] },
    { id: "gm-salah", name: "Mohamed Salah (ECLIPSE)", short: "MO SALAH", ovr: 100, pos: "RW", tier: "godmode", primeYear: "KING #11", primeTag: "✦ GOD MODE • ECLIPSE ✦", club: "GOD MODE ECLIPSE", league: "GOD_MODE", iso: "eg", country: "EGYPT", photo: "images/god-mode/gm-salah.png", stats: [96, 98, 89, 96, 52, 83] },
    { id: "gm-aguero", name: "Sergio Agüero (ECLIPSE)", short: "AGÜERO", ovr: 100, pos: "ST", tier: "godmode", primeYear: "93:20 ICON", primeTag: "✦ GOD MODE • ECLIPSE ✦", club: "GOD MODE ECLIPSE", league: "GOD_MODE", iso: "ar", country: "ARGENTINA", photo: "images/god-mode/gm-aguero.png", stats: [94, 100, 84, 95, 40, 84] },
    { id: "gm-bellingham", name: "Jude Bellingham (ECLIPSE)", short: "BELLINGHAM", ovr: 100, pos: "CAM", tier: "godmode", primeYear: "BELLIGOL #5", primeTag: "✦ GOD MODE • ECLIPSE ✦", club: "GOD MODE ECLIPSE", league: "GOD_MODE", iso: "gb-eng", country: "ENGLAND", photo: "images/god-mode/gm-bellingham.png", stats: [89, 94, 93, 96, 84, 94] },
    { id: "gm-vinicius", name: "Vinícius Júnior (ECLIPSE)", short: "VINÍCIUS JR", ovr: 100, pos: "LW", tier: "godmode", primeYear: "UCL KING", primeTag: "✦ GOD MODE • ECLIPSE ✦", club: "GOD MODE ECLIPSE", league: "GOD_MODE", iso: "br", country: "BRAZIL", photo: "images/god-mode/gm-vinicius.png", stats: [101, 92, 87, 100, 38, 76] },

    // --- #3 NATIONAL PRIME (8 ตำนานร่างทองทีมชาติ — อันดับ 3 OVR 96-99) ---
    { id: "nat-messi", name: "Lionel Messi (ARG '22)", short: "MESSI", ovr: 99, pos: "RW", tier: "natprime", primeYear: "ARG '22", primeTag: "NATIONAL PRIME • WC '22", club: "NATIONAL PRIME", league: "NATIONAL_PRIME", iso: "ar", country: "ARGENTINA", photo: "images/national-prime/nat-messi.png", stats: [85, 96, 99, 99, 38, 74] },
    { id: "nat-ronaldo", name: "Cristiano Ronaldo (POR '16)", short: "RONALDO", ovr: 98, pos: "LW", tier: "natprime", primeYear: "POR '16", primeTag: "NATIONAL PRIME • EURO '16", club: "NATIONAL PRIME", league: "NATIONAL_PRIME", iso: "pt", country: "PORTUGAL", photo: "images/national-prime/nat-ronaldo.png", stats: [94, 99, 84, 91, 39, 95] },
    { id: "nat-r9", name: "Ronaldo Nazário (BRA '02)", short: "RONALDO R9", ovr: 98, pos: "ST", tier: "natprime", primeYear: "BRA '02", primeTag: "NATIONAL PRIME • WC '02", club: "NATIONAL PRIME", league: "NATIONAL_PRIME", iso: "br", country: "BRAZIL", photo: "images/national-prime/nat-r9.png", stats: [97, 98, 81, 96, 36, 86] },
    { id: "nat-zidane", name: "Zinedine Zidane (FRA '98)", short: "ZIDANE", ovr: 98, pos: "CAM", tier: "natprime", primeYear: "FRA '98", primeTag: "NATIONAL PRIME • WC '98", club: "NATIONAL PRIME", league: "NATIONAL_PRIME", iso: "fr", country: "FRANCE", photo: "images/national-prime/nat-zidane.png", stats: [79, 88, 97, 98, 72, 89] },
    { id: "nat-ronaldinho", name: "Ronaldinho (BRA '02)", short: "RONALDINHO", ovr: 97, pos: "CAM", tier: "natprime", primeYear: "BRA '02", primeTag: "NATIONAL PRIME • WC '02", club: "NATIONAL PRIME", league: "NATIONAL_PRIME", iso: "br", country: "BRAZIL", photo: "images/national-prime/nat-ronaldinho.png", stats: [91, 89, 93, 99, 41, 77] },
    { id: "nat-mbappe", name: "Kylian Mbappé (FRA '22)", short: "MBAPPÉ", ovr: 97, pos: "ST", tier: "natprime", primeYear: "FRA '22", primeTag: "NATIONAL PRIME • WC '22", club: "NATIONAL PRIME", league: "NATIONAL_PRIME", iso: "fr", country: "FRANCE", photo: "images/national-prime/nat-mbappe.png", stats: [99, 95, 83, 94, 37, 79] },
    { id: "nat-neymar", name: "Neymar Jr (BRA '14)", short: "NEYMAR JR", ovr: 96, pos: "LW", tier: "natprime", primeYear: "BRA '14", primeTag: "NATIONAL PRIME • BRAZIL", club: "NATIONAL PRIME", league: "NATIONAL_PRIME", iso: "br", country: "BRAZIL", photo: "images/national-prime/nat-neymar.png", stats: [92, 87, 88, 97, 35, 64] },
    { id: "nat-modric", name: "Luka Modrić (CRO '18)", short: "MODRIĆ", ovr: 96, pos: "CM", tier: "natprime", primeYear: "CRO '18", primeTag: "NATIONAL PRIME • WC '18", club: "NATIONAL PRIME", league: "NATIONAL_PRIME", iso: "hr", country: "CROATIA", photo: "images/national-prime/nat-modric.png", stats: [77, 81, 97, 93, 83, 71] },

    // --- #3 MSN '15 & BBC '17 PRIME TRIO (6 ตำนานสามประสานสโมสร — อันดับ 3 OVR 96-98) ---
    { id: "prime-msn-messi", name: "Lionel Messi (MSN '15)", short: "MESSI", ovr: 98, pos: "RW", tier: "primetrio", theme: "msn", primeYear: "MSN '15", primeTag: "MSN '15 PRIME", club: "MSN '15 PRIME", league: "PRIME_TRIO", iso: "ar", country: "ARGENTINA", photo: "images/prime-trio/prime-msn-messi.png", stats: [93, 96, 95, 99, 38, 68] },
    { id: "prime-msn-suarez", name: "Luis Suárez (MSN '15)", short: "LUIS SUÁREZ", ovr: 97, pos: "ST", tier: "primetrio", theme: "msn", primeYear: "MSN '15", primeTag: "MSN '15 PRIME", club: "MSN '15 PRIME", league: "PRIME_TRIO", iso: "uy", country: "URUGUAY", photo: "images/prime-trio/prime-msn-suarez.png", stats: [87, 98, 86, 92, 52, 91] },
    { id: "prime-msn-neymar", name: "Neymar Jr (MSN '15)", short: "NEYMAR JR", ovr: 97, pos: "LW", tier: "primetrio", theme: "msn", primeYear: "MSN '15", primeTag: "MSN '15 PRIME", club: "MSN '15 PRIME", league: "PRIME_TRIO", iso: "br", country: "BRAZIL", photo: "images/prime-trio/prime-msn-neymar.png", stats: [95, 90, 88, 98, 36, 63] },
    { id: "prime-bbc-ronaldo", name: "Cristiano Ronaldo (BBC '17)", short: "RONALDO", ovr: 98, pos: "LW", tier: "primetrio", theme: "bbc", primeYear: "BBC '17", primeTag: "BBC '17 PRIME", club: "BBC '17 PRIME", league: "PRIME_TRIO", iso: "pt", country: "PORTUGAL", photo: "images/prime-trio/prime-bbc-ronaldo.png", stats: [94, 98, 84, 91, 38, 93] },
    { id: "prime-bbc-bale", name: "Gareth Bale (BBC '16)", short: "GARETH BALE", ovr: 96, pos: "RW", tier: "primetrio", theme: "bbc", primeYear: "BBC '16", primeTag: "BBC '16 PRIME", club: "BBC '17 PRIME", league: "PRIME_TRIO", iso: "gb-wls", country: "WALES", photo: "images/prime-trio/prime-bbc-bale.png", stats: [98, 93, 86, 89, 58, 88] },
    { id: "prime-bbc-benzema", name: "Karim Benzema (BBC '17)", short: "BENZEMA", ovr: 96, pos: "ST", tier: "primetrio", theme: "bbc", primeYear: "BBC '17", primeTag: "BBC '17 PRIME", club: "BBC '17 PRIME", league: "PRIME_TRIO", iso: "fr", country: "FRANCE", photo: "images/prime-trio/prime-bbc-benzema.png", stats: [85, 93, 89, 91, 44, 84] },

    // --- #4 26 WC PRIME (36 นักเตะฟุตบอลโลก 2026 เสื้อทีมชาติ — อันดับ 4 OVR 94-96) ---
    // กองหน้า (12 คน)
    { id: "wc26-mbappe", name: "Kylian Mbappé", short: "MBAPPÉ", ovr: 96, pos: "ST", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "fr", country: "FRANCE", photo: "images/wc26/wc26-mbappe.png", stats: [98, 93, 82, 93, 37, 79] },
    { id: "wc26-haaland", name: "Erling Haaland", short: "HAALAND", ovr: 96, pos: "ST", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "no", country: "NORWAY", photo: "images/wc26/wc26-haaland.png", stats: [91, 97, 72, 83, 46, 94] },
    { id: "wc26-yamal", name: "Lamine Yamal", short: "LAMINE YAMAL", ovr: 96, pos: "RW", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "es", country: "SPAIN", photo: "images/wc26/wc26-yamal.png", stats: [93, 86, 91, 97, 42, 66] },
    { id: "wc26-messi", name: "Lionel Messi", short: "MESSI", ovr: 95, pos: "RW", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "ar", country: "ARGENTINA", photo: "images/wc26/wc26-messi.png", stats: [78, 92, 96, 96, 35, 65] },
    { id: "wc26-vinicius", name: "Vinícius Júnior", short: "VINÍCIUS JR", ovr: 95, pos: "LW", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "br", country: "BRAZIL", photo: "images/wc26/wc26-vinicius.png", stats: [97, 88, 83, 96, 34, 72] },
    { id: "wc26-kane", name: "Harry Kane", short: "HARRY KANE", ovr: 95, pos: "ST", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "gb-eng", country: "ENGLAND", photo: "images/wc26/wc26-kane.png", stats: [74, 96, 89, 86, 52, 87] },
    { id: "wc26-lautaro", name: "Lautaro Martínez", short: "LAUTARO", ovr: 95, pos: "ST", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "ar", country: "ARGENTINA", photo: "images/wc26/wc26-lautaro.png", stats: [87, 93, 79, 89, 53, 87] },
    { id: "wc26-saka", name: "Bukayo Saka", short: "BUKAYO SAKA", ovr: 95, pos: "RW", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "gb-eng", country: "ENGLAND", photo: "images/wc26/wc26-saka.png", stats: [90, 88, 90, 93, 62, 78] },
    { id: "wc26-raphinha", name: "Raphinha", short: "RAPHINHA", ovr: 95, pos: "RW", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "br", country: "BRAZIL", photo: "images/wc26/wc26-raphinha.png", stats: [94, 89, 87, 92, 56, 77] },
    { id: "wc26-ronaldo", name: "Cristiano Ronaldo", short: "RONALDO", ovr: 95, pos: "ST", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "pt", country: "PORTUGAL", photo: "images/wc26/wc26-ronaldo.png", stats: [82, 95, 81, 86, 36, 84] },
    { id: "wc26-alvarez", name: "Julián Álvarez", short: "J. ÁLVAREZ", ovr: 94, pos: "ST", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "ar", country: "ARGENTINA", photo: "images/wc26/wc26-alvarez.png", stats: [89, 91, 84, 90, 58, 82] },
    { id: "wc26-nwilliams", name: "Nico Williams", short: "NICO WILLIAMS", ovr: 94, pos: "LW", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "es", country: "SPAIN", photo: "images/wc26/wc26-nwilliams.png", stats: [96, 83, 84, 93, 42, 71] },

    // กองกลาง (12 คน)
    { id: "wc26-rodri", name: "Rodri", short: "RODRI", ovr: 96, pos: "CDM", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "es", country: "SPAIN", photo: "images/wc26/wc26-rodri.png", stats: [74, 85, 94, 88, 94, 93] },
    { id: "wc26-bellingham", name: "Jude Bellingham", short: "BELLINGHAM", ovr: 96, pos: "CAM", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "gb-eng", country: "ENGLAND", photo: "images/wc26/wc26-bellingham.png", stats: [86, 90, 89, 93, 82, 90] },
    { id: "wc26-pedri", name: "Pedri", short: "PEDRI", ovr: 95, pos: "CM", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "es", country: "SPAIN", photo: "images/wc26/wc26-pedri.png", stats: [83, 79, 95, 96, 75, 72] },
    { id: "wc26-valverde", name: "Federico Valverde", short: "VALVERDE", ovr: 95, pos: "CM", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "uy", country: "URUGUAY", photo: "images/wc26/wc26-valverde.png", stats: [92, 89, 89, 87, 85, 91] },
    { id: "wc26-wirtz", name: "Florian Wirtz", short: "FLORIAN WIRTZ", ovr: 95, pos: "CAM", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "de", country: "GERMANY", photo: "images/wc26/wc26-wirtz.png", stats: [88, 86, 92, 96, 58, 69] },
    { id: "wc26-palmer", name: "Cole Palmer", short: "COLE PALMER", ovr: 95, pos: "CAM", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "gb-eng", country: "ENGLAND", photo: "images/wc26/wc26-palmer.png", stats: [84, 91, 92, 93, 52, 70] },
    { id: "wc26-rice", name: "Declan Rice", short: "DECLAN RICE", ovr: 95, pos: "CDM", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "gb-eng", country: "ENGLAND", photo: "images/wc26/wc26-rice.png", stats: [81, 78, 87, 84, 93, 93] },
    { id: "wc26-kimmich", name: "Joshua Kimmich", short: "KIMMICH", ovr: 94, pos: "CDM", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "de", country: "GERMANY", photo: "images/wc26/wc26-kimmich.png", stats: [76, 78, 93, 87, 89, 83] },
    { id: "wc26-olmo", name: "Dani Olmo", short: "DANI OLMO", ovr: 94, pos: "CAM", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "es", country: "SPAIN", photo: "images/wc26/wc26-olmo.png", stats: [84, 87, 90, 93, 59, 71] },
    { id: "wc26-odegaard", name: "Martin Ødegaard", short: "ØDEGAARD", ovr: 94, pos: "CAM", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "no", country: "NORWAY", photo: "images/wc26/wc26-odegaard.png", stats: [80, 84, 95, 93, 66, 71] },
    { id: "wc26-barella", name: "Nicolò Barella", short: "BARELLA", ovr: 94, pos: "CM", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "it", country: "ITALY", photo: "images/wc26/wc26-barella.png", stats: [85, 81, 90, 91, 84, 83] },
    { id: "wc26-bruno", name: "Bruno Fernandes", short: "BRUNO", ovr: 94, pos: "CAM", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "pt", country: "PORTUGAL", photo: "images/wc26/wc26-bruno.png", stats: [77, 89, 95, 88, 70, 77] },

    // กองหลัง (12 คน)
    { id: "wc26-vandijk", name: "Virgil van Dijk", short: "VAN DIJK", ovr: 96, pos: "CB", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "nl", country: "NETHERLANDS", photo: "images/wc26/wc26-vandijk.png", stats: [84, 62, 79, 77, 97, 96] },
    { id: "wc26-hakimi", name: "Achraf Hakimi", short: "HAKIMI", ovr: 95, pos: "RB", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "ma", country: "MOROCCO", photo: "images/wc26/wc26-hakimi.png", stats: [97, 79, 86, 89, 86, 84] },
    { id: "wc26-carvajal", name: "Dani Carvajal", short: "CARVAJAL", ovr: 95, pos: "RB", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "es", country: "SPAIN", photo: "images/wc26/wc26-carvajal.png", stats: [87, 70, 86, 85, 92, 88] },
    { id: "wc26-gvardiol", name: "Joško Gvardiol", short: "GVARDIOL", ovr: 95, pos: "LB", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "hr", country: "CROATIA", photo: "images/wc26/wc26-gvardiol.png", stats: [87, 72, 82, 85, 92, 91] },
    { id: "wc26-dias", name: "Rúben Dias", short: "RÚBEN DIAS", ovr: 95, pos: "CB", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "pt", country: "PORTUGAL", photo: "images/wc26/wc26-dias.png", stats: [77, 52, 78, 75, 95, 94] },
    { id: "wc26-rudiger", name: "Antonio Rüdiger", short: "RÜDIGER", ovr: 95, pos: "CB", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "de", country: "GERMANY", photo: "images/wc26/wc26-rudiger.png", stats: [90, 56, 74, 74, 94, 95] },
    { id: "wc26-romero", name: "Cristian Romero", short: "C. ROMERO", ovr: 95, pos: "CB", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "ar", country: "ARGENTINA", photo: "images/wc26/wc26-romero.png", stats: [82, 54, 75, 76, 95, 93] },
    { id: "wc26-marquinhos", name: "Marquinhos", short: "MARQUINHOS", ovr: 94, pos: "CB", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "br", country: "BRAZIL", photo: "images/wc26/wc26-marquinhos.png", stats: [83, 56, 81, 80, 94, 88] },
    { id: "wc26-trent", name: "Trent Alexander-Arnold", short: "ALEXANDER-ARNOLD", ovr: 94, pos: "RB", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "gb-eng", country: "ENGLAND", photo: "images/wc26/wc26-trent.png", stats: [83, 80, 97, 86, 83, 79] },
    { id: "wc26-kounde", name: "Jules Koundé", short: "KOUNDÉ", ovr: 94, pos: "RB", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "fr", country: "FRANCE", photo: "images/wc26/wc26-kounde.png", stats: [89, 60, 80, 83, 93, 88] },
    { id: "wc26-dimarco", name: "Federico Dimarco", short: "DIMARCO", ovr: 94, pos: "LWB", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "it", country: "ITALY", photo: "images/wc26/wc26-dimarco.png", stats: [87, 82, 93, 86, 84, 79] },
    { id: "wc26-davies", name: "Alphonso Davies", short: "DAVIES", ovr: 94, pos: "LB", tier: "wc26prime", season: "26 WC", club: "26 WC PRIME", league: "WC26_PRIME", iso: "ca", country: "CANADA", photo: "images/wc26/wc26-davies.png", stats: [98, 70, 82, 90, 84, 82] },

    // --- #5 WORLD STAR (8 ซูเปอร์สตาร์ยุคปัจจุบัน — อันดับ 5 OVR 93-94) ---
    { id: "ws-messi", name: "Lionel Messi", short: "MESSI", ovr: 94, pos: "RW", tier: "worldstar", club: "WORLD STAR", iso: "ar", country: "ARGENTINA", imgId: 30981, stats: [76, 90, 94, 95, 34, 64] },
    { id: "ws-mbappe", name: "Kylian Mbappé", short: "MBAPPÉ", ovr: 94, pos: "ST", tier: "worldstar", club: "WORLD STAR", iso: "fr", country: "FRANCE", imgId: 701154, stats: [97, 91, 80, 92, 36, 77] },
    { id: "ws-haaland", name: "Erling Haaland", short: "HAALAND", ovr: 94, pos: "ST", tier: "worldstar", club: "WORLD STAR", iso: "no", country: "NORWAY", photo: "mancity/images/players/haaland.png", stats: [89, 95, 70, 81, 45, 92] },
    { id: "ws-yamal", name: "Lamine Yamal", short: "LAMINE YAMAL", ovr: 94, pos: "RW", tier: "worldstar", club: "WORLD STAR", iso: "es", country: "SPAIN", imgId: 1467236, stats: [91, 84, 89, 95, 41, 64] },
    { id: "ws-ronaldo", name: "Cristiano Ronaldo", short: "RONALDO", ovr: 93, pos: "ST", tier: "worldstar", club: "WORLD STAR", iso: "pt", country: "PORTUGAL", imgId: 30893, stats: [79, 93, 78, 84, 34, 82] },
    { id: "ws-bellingham", name: "Jude Bellingham", short: "BELLINGHAM", ovr: 93, pos: "CAM", tier: "worldstar", club: "WORLD STAR", iso: "gb-eng", country: "ENGLAND", imgId: 1077894, stats: [83, 87, 86, 90, 79, 87] },
    { id: "ws-neymar", name: "Neymar Jr", short: "NEYMAR JR", ovr: 93, pos: "LW", tier: "worldstar", club: "WORLD STAR", iso: "br", country: "BRAZIL", imgId: 19533, stats: [86, 85, 88, 94, 34, 60] },
    { id: "ws-son", name: "Son Heung-min", short: "SON HEUNG-MIN", ovr: 93, pos: "LW", tier: "worldstar", club: "WORLD STAR", iso: "kr", country: "SOUTH KOREA", imgId: 212867, stats: [89, 91, 83, 88, 44, 72] },
  ];

  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function clampStat(val) {
    return Math.max(38, Math.min(99, Math.round(val)));
  }

  function buildPlayerStats(ovr, pos, seedKey) {
    const h = hashSeed(seedKey);
    const jitter = (idx) => ((h >> (idx * 3)) % 7) - 3; // -3..+3
    const templates = {
      GK: [0, -2, -5, 1, -30, -1],
      CB: [-10, -34, -14, -14, 1, 0],
      LB: [-1, -20, -6, -4, -2, -3],
      LWB: [1, -16, -4, -2, -4, -3],
      RB: [-1, -20, -6, -4, -2, -3],
      RWB: [1, -16, -4, -2, -4, -3],
      CDM: [-8, -14, -3, -4, 0, -1],
      CM: [-7, -8, 1, 0, -9, -7],
      CAM: [-5, -3, 1, 2, -32, -16],
      LW: [5, -4, -6, 3, -38, -14],
      RW: [5, -4, -6, 3, -38, -14],
      ST: [1, 2, -12, -3, -40, -2],
    };
    const off = templates[pos] || templates.CM;
    return off.map((delta, i) => clampStat(ovr + delta + jitter(i)));
  }

  function formatShortCardName(fullName) {
    const clean = (fullName || "").trim();
    if (clean.length <= 13) return clean.toUpperCase();
    const parts = clean.split(/\s+/);
    if (parts.length === 1) return clean.toUpperCase();
    const prefixes = new Set(["van", "de", "da", "do", "dos", "del", "di", "al", "el", "mac", "mc", "o'", "le", "la"]);
    if (parts.length >= 3 && prefixes.has(parts[parts.length - 2].toLowerCase())) {
      const tail = parts.slice(-2).join(" ");
      if (parts.length >= 4 && prefixes.has(parts[parts.length - 3].toLowerCase())) {
        return parts.slice(-3).join(" ").toUpperCase();
      }
      return tail.toUpperCase();
    }
    return parts[parts.length - 1].toUpperCase();
  }

  function tierFromOvr(ovr) {
    if (ovr >= 90) return "gold";
    if (ovr >= 84) return "platinum";
    if (ovr >= 78) return "silver";
    return "bronze";
  }

  function buildBigSixCardsFromClubData() {
    const sources = [
      { club: "Man City", slug: "mancity", data: typeof MANCITY_DATA !== "undefined" ? MANCITY_DATA : null },
      { club: "Arsenal", slug: "arsenal", data: typeof ARSENAL_DATA !== "undefined" ? ARSENAL_DATA : null },
      { club: "Liverpool", slug: "liverpool", data: typeof LIVERPOOL_DATA !== "undefined" ? LIVERPOOL_DATA : null },
      { club: "Chelsea", slug: "chelsea", data: typeof CHELSEA_DATA !== "undefined" ? CHELSEA_DATA : null },
      { club: "Man Utd", slug: "manutd", data: typeof MANUTD_DATA !== "undefined" ? MANUTD_DATA : null },
      { club: "Spurs", slug: "spurs", data: typeof SPURS_DATA !== "undefined" ? SPURS_DATA : null },
    ];

    const cards = [];
    const seenIds = new Set(SPECIAL_CARDS.map((c) => c.id));
    sources.forEach(({ club, slug, data }) => {
      if (!data || !Array.isArray(data.squad)) return;
      data.squad.forEach((p) => {
        if (slug === "mancity" && p.id === "haaland") return; // อัปเกรดขึ้น WORLD STAR (OVR 96) แล้ว
        const cardId = `${slug}-${p.id}`;
        if (seenIds.has(cardId)) return;
        seenIds.add(cardId);
        const ovr = Number(p.ovr) || 75;
        const pos = p.cardPos || "CM";
        const nat = NAT_CODE_MAP[p.natCode] || { iso: "gb-eng", country: p.natCode || "ENGLAND" };
        cards.push({
          id: cardId,
          name: p.name,
          short: formatShortCardName(p.name),
          ovr,
          pos,
          tier: tierFromOvr(ovr),
          club,
          league: "PL_BIG6",
          iso: nat.iso,
          country: nat.country,
          photo: `${slug}/${p.photo}`,
          stats: buildPlayerStats(ovr, pos, cardId),
        });
      });
    });

    if (typeof EXTRA_CARDS_DATA !== "undefined" && Array.isArray(EXTRA_CARDS_DATA)) {
      EXTRA_CARDS_DATA.forEach((p) => {
        if (!p || !p.id || seenIds.has(p.id)) return;
        seenIds.add(p.id);
        const ovr = Number(p.ovr) || 75;
        const pos = p.pos || "CM";
        cards.push({
          id: p.id,
          name: p.name,
          short: p.short || formatShortCardName(p.name),
          ovr,
          pos,
          tier: tierFromOvr(ovr),
          club: p.club,
          espnTeamId: p.espnTeamId,
          league: p.league || "PL_OTHER",
          iso: p.iso || "gb-eng",
          country: p.country || "ENGLAND",
          imgId: p.imgId,
          photo: p.photo || "",
          stats: Array.isArray(p.stats) && p.stats.length === 6 ? p.stats : buildPlayerStats(ovr, pos, p.id),
        });
      });
    }

    const tierRank = { special: 0, immortal: 1, icon: 2, phantomduo: 3, godmode: 4, natprime: 5, primetrio: 6, wc26prime: 7, worldstar: 8, gold: 9, platinum: 10, silver: 11, bronze: 12 };
    return [...SPECIAL_CARDS, ...cards].sort((a, b) => {
      const tr = (tierRank[a.tier] ?? 9) - (tierRank[b.tier] ?? 9);
      if (tr !== 0) return tr;
      if (b.ovr !== a.ovr) return b.ovr - a.ovr;
      return a.name.localeCompare(b.name);
    });
  }

  const CARD_POOL = buildBigSixCardsFromClubData();

  /* =========================================================
     State & Persistence (localStorage)
     - รีเซ็ตเที่ยงคืนเวลาไทยทุกวัน: กดรับ +3 Daily + 2 Silver + 1 Platinum + 1 Gold (7 ใบ/วัน)
     ========================================================= */
  function getThaiDateKey(dateObj) {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Bangkok",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(dateObj || new Date());
  }

  function createDefaultState() {
    return {
      welcomeGranted: true,
      dailyClaimedDate: "",
      dupPoints: 0,
      packs: {
        daily: 0,
        silver: 0,
        platinum: 0,
        gold: 1, // โบนัสเข้าสุ่มครั้งแรก รับ Gold Pack ฟรี 1 ใบ!
        mystery: 0, // เฉพาะ VIP #01 & #02 (เติมจากคลาวด์)
        newyear: 0, // แพ็คพิเศษปีใหม่ 2027 (เรท x3)
      },
      collection: {},
      predictions: {},
      cityWinClaimed: {},
      guess: {
        dailyDate: "",
        dailyWon: false,
        dailyReward: "",
        streak: 0,
        bestStreak: 0,
        totalSolved: 0,
      },
    };
  }

  let isBrandNewUser = false;
  let cloudSyncTimer = null;
  let lastCloudSyncLabel = "ซิงค์คลาวด์อัตโนมัติเปิดอยู่";

  function loadCloudSession() {
    try {
      const raw = localStorage.getItem(CLOUD_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed?.token ? parsed : null;
    } catch {
      return null;
    }
  }

  let cloudSession = loadCloudSession();

  function saveCloudSession(sess) {
    cloudSession = sess;
    try {
      if (sess) {
        localStorage.setItem(CLOUD_SESSION_KEY, JSON.stringify(sess));
      } else {
        localStorage.removeItem(CLOUD_SESSION_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }

  function normalizeLoadedState(parsed) {
    const base = createDefaultState();
    if (!parsed || typeof parsed !== "object") return base;
    const cleanedCollection = { ...(parsed.collection || {}) };
    delete cleanedCollection["sp-jew"];
    return {
      ...base,
      ...parsed,
      packs: {
        daily: parsed.packs?.daily ?? 0,
        silver: parsed.packs?.silver ?? 0,
        platinum: parsed.packs?.platinum ?? 0,
        gold: parsed.packs?.gold ?? 0,
        mystery: parsed.packs?.mystery !== undefined ? parsed.packs.mystery : 0,
        newyear: parsed.packs?.newyear !== undefined ? parsed.packs.newyear : 0,
      },
      collection: cleanedCollection,
      predictions: { ...(parsed.predictions || {}) },
      cityWinClaimed: { ...(parsed.cityWinClaimed || {}) },
      guess: {
        ...base.guess,
        ...(parsed.guess && typeof parsed.guess === "object" ? parsed.guess : {}),
      },
    };
  }

  function loadGuestState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        isBrandNewUser = true;
        const fresh = createDefaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      return normalizeLoadedState(JSON.parse(raw));
    } catch {
      isBrandNewUser = true;
      return createDefaultState();
    }
  }

  function loadState() {
    if (cloudSession) {
      try {
        const raw = localStorage.getItem(CLOUD_CACHE_KEY);
        if (raw) return normalizeLoadedState(JSON.parse(raw));
      } catch {
        // fallback to guest state until cloud fetch returns
      }
    }
    return loadGuestState();
  }

  let state = loadState();
  let matchesCache = [];
  let activeMatchFilter = "all";
  let activeTierFilter = "all";
  let activeClubFilter = "all";
  let onlyOwnedFilter = false;

  let walkoutTimers = [];
  let currentWalkoutCard = null;
  let currentWalkoutPackType = null;
  let currentWalkoutIsNew = false;
  let currentWalkoutSerial = null;
  let currentWalkoutBatch = [];
  let currentDupMsg = "";
  let currentAdminLockNote = "";
  let globalOneOfOneOwners = {};
  let globalSerialRegistry = {};
  let isOpeningPack = false;
  let adminLockConfig = {
    cardId: "",
    triggerAt: 1,
    repeatCount: 1, // 0 = ∞ ล็อคตลอด
    pullsSinceLock: 0,
    triggeredCount: 0,
    activeTier: "immortal",
    searchQuery: "",
  };

  function formatSyncTime(iso) {
    try {
      const t = new Date(iso || Date.now()).toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
        timeZone: "Asia/Bangkok",
      });
      return `ซิงค์คลาวด์ล่าสุด ${t} น.`;
    } catch {
      return "ซิงค์คลาวด์เรียบร้อย";
    }
  }

  async function pushStateToCloud(showSuccessToast = false) {
    if (!cloudSession?.token) return false;
    try {
      const res = await fetch(`${CLOUD_API_BASE}/api/packs/sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cloudSession.token}`,
        },
        body: JSON.stringify({ state }),
      });
      if (res.status === 401) {
        saveCloudSession(null);
        localStorage.removeItem(CLOUD_CACHE_KEY);
        state = loadGuestState();
        renderAccountUI();
        renderPackInventory();
        renderCollection();
        renderPredictorMatches();
        showToast("เซสชันคลาวด์หมดอายุ กรุณากรอกรหัสเข้าสู่ระบบใหม่");
        return false;
      }
      const data = await res.json();
      if (data?.ok) {
        applyGlobalSerialPayload(data);
        lastCloudSyncLabel = formatSyncTime(data.updatedAt);
        const syncEl = document.getElementById("account-sync-status");
        if (syncEl) syncEl.textContent = lastCloudSyncLabel;
        if (showSuccessToast) showToast("☁️ ซิงค์ข้อมูลขึ้นคลาวด์เรียบร้อยแล้ว!");
        return true;
      }
    } catch {
      if (showSuccessToast) showToast("เชื่อมต่อคลาวด์ไม่สำเร็จ ข้อมูลยังเซฟไว้ในเครื่องแล้ว");
    }
    return false;
  }

  function scheduleCloudSync() {
    if (!cloudSession?.token) return;
    if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(() => {
      pushStateToCloud(false);
    }, 550);
  }

  function saveState() {
    try {
      if (cloudSession?.token) {
        localStorage.setItem(CLOUD_CACHE_KEY, JSON.stringify(state));
        scheduleCloudSync();
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch {
      // ignore storage quota errors
    }
  }

  function isAdminSession() {
    return Boolean(cloudSession?.token && (cloudSession.isAdmin || cloudSession.slot === 0));
  }

  function hasMysteryAccess() {
    return Boolean(
      cloudSession?.token && (cloudSession.slot === 1 || cloudSession.slot === 2 || isAdminSession())
    );
  }

  function canRollOneOfOne() {
    return Boolean(cloudSession?.token && (cloudSession.slot === 1 || cloudSession.slot === 2));
  }

  function isRealVipSession() {
    return Boolean(cloudSession?.token && !isAdminSession() && Number(cloudSession.slot) >= 1);
  }

  function applyGlobalSerialPayload(data) {
    if (!data || typeof data !== "object") return;
    if (data.globalSerials && typeof data.globalSerials === "object") {
      globalSerialRegistry = data.globalSerials;
    } else if (data.registry && typeof data.registry === "object") {
      globalSerialRegistry = data.registry;
    }
    if (data.globalOneOfOne && typeof data.globalOneOfOne === "object") {
      globalOneOfOneOwners = data.globalOneOfOne;
    } else if (data.owners && typeof data.owners === "object") {
      globalOneOfOneOwners = data.owners;
    }
  }

  function getGlobalImmortalEntry(cardId) {
    const entry = globalSerialRegistry && globalSerialRegistry[cardId];
    return {
      oneOfOne: (entry && entry.oneOfOne) || (globalOneOfOneOwners && globalOneOfOneOwners[cardId]) || null,
      nums: (entry && entry.nums && typeof entry.nums === "object") ? entry.nums : {},
    };
  }

  function getGlobalRemainingSerialNums(cardId) {
    const { nums } = getGlobalImmortalEntry(cardId);
    const free = [];
    for (let n = 1; n <= IMMORTAL_MAX_SERIAL; n++) {
      if (!nums[String(n)]) free.push(n);
    }
    return free;
  }

  function isImmortalSoldOutForCurrentUser(cardId) {
    // ADMIN โหมดทดสอบเปิดได้ตลอดไม่โดน Sold Out และไม่ตัดโควตาจริงของเซิร์ฟเวอร์
    if (isAdminSession()) return false;
    const freeNums = getGlobalRemainingSerialNums(cardId);
    if (freeNums.length > 0) return false;
    // ถ้าครบ 7/7 ทั้งระบบแล้ว ถือว่า SOLD OUT สำหรับทุกคน (ยกเว้นถ้ามี 1/1 ว่างสำหรับ VIP #01/#02? แบบ 2 Sold Out แท้เมื่อ 7/7 หมด)
    return true;
  }

  async function fetchGlobalOneOfOne() {
    try {
      const res = await fetch(`${CLOUD_API_BASE}/api/packs/global-serials`);
      if (!res.ok) return;
      const data = await res.json();
      if (data?.ok) {
        applyGlobalSerialPayload(data);
      }
    } catch {
      // ignore offline
    }
  }

  function renderAccountUI() {
    const pillBtn = document.getElementById("btn-cloud-account");
    const pillIcon = document.getElementById("account-pill-icon");
    const pillLabel = document.getElementById("account-pill-label");
    const modeBadge = document.getElementById("account-mode-badge");
    const guestView = document.getElementById("account-guest-view");
    const loggedView = document.getElementById("account-logged-view");
    const connName = document.getElementById("account-connected-name");
    const slotBadge = document.getElementById("account-slot-badge");
    const syncEl = document.getElementById("account-sync-status");
    const nameInput = document.getElementById("input-display-name");

    const isCloud = Boolean(cloudSession?.token);
    const isAdmin = isAdminSession();
    if (pillBtn) pillBtn.classList.toggle("is-logged-in", isCloud);
    if (pillIcon) pillIcon.textContent = isAdmin ? "🛡️" : isCloud ? "☁️" : "🔐";
    if (pillLabel) pillLabel.textContent = isCloud ? (cloudSession.displayName || (isAdmin ? "ADMIN" : "คลาวด์")) : "เข้าสู่ระบบ";

    if (modeBadge) {
      modeBadge.classList.toggle("is-cloud", isCloud);
      modeBadge.textContent = isAdmin ? "🛡️ โหมดผู้ดูแลระบบ (ADMIN)" : isCloud ? "☁️ โหมดบัญชีคลาวด์" : "👤 โหมดผู้เยี่ยมชม";
    }
    if (guestView) guestView.classList.toggle("hidden", isCloud);
    if (loggedView) loggedView.classList.toggle("hidden", !isCloud);

    const adminBox = document.getElementById("admin-tools-box");
    if (adminBox) adminBox.classList.toggle("hidden", !isAdmin);

    const vaultLockBar = document.getElementById("admin-vault-lock-bar");
    if (vaultLockBar) vaultLockBar.classList.toggle("hidden", !isAdmin);
    if (isAdmin) renderAdminLockBar();

    if (isCloud) {
      const slotText = isAdmin ? "ADMIN" : `VIP #${String(cloudSession.slot || 1).padStart(2, "0")}`;
      if (connName) connName.textContent = cloudSession.displayName || slotText;
      if (slotBadge) slotBadge.textContent = slotText;
      if (syncEl) syncEl.textContent = lastCloudSyncLabel;
      if (nameInput && document.activeElement !== nameInput) {
        nameInput.value = cloudSession.displayName || "";
      }
    }
  }

  function openAccountModal() {
    const errEl = document.getElementById("account-error-msg");
    if (errEl) errEl.classList.add("hidden");
    renderAccountUI();
    const modal = document.getElementById("account-modal");
    if (modal) modal.classList.remove("hidden");
  }

  function closeAccountModal() {
    const modal = document.getElementById("account-modal");
    if (modal) modal.classList.add("hidden");
  }

  async function syncFromCloudOnLoad() {
    if (!cloudSession?.token) return;
    try {
      const res = await fetch(`${CLOUD_API_BASE}/api/packs/state`, {
        headers: { Authorization: `Bearer ${cloudSession.token}` },
      });
      if (res.status === 401) {
        saveCloudSession(null);
        localStorage.removeItem(CLOUD_CACHE_KEY);
        state = loadGuestState();
        renderAccountUI();
        renderPackInventory();
        renderCollection();
        renderPredictorMatches();
        return;
      }
      const data = await res.json();
      if (data?.ok) {
        saveCloudSession({
          ...cloudSession,
          slot: data.slot !== undefined ? data.slot : cloudSession.slot,
          isAdmin: Boolean(data.isAdmin || data.slot === 0),
          displayName: data.displayName || cloudSession.displayName,
        });
        if (data.state) {
          state = normalizeLoadedState(data.state);
          localStorage.setItem(CLOUD_CACHE_KEY, JSON.stringify(state));
        } else {
          await pushStateToCloud(false);
        }
        applyGlobalSerialPayload(data);
        await grantVipDuoBonusIfEligible();
        if (data.updatedAt) lastCloudSyncLabel = formatSyncTime(data.updatedAt);
        renderAccountUI();
        renderPackInventory();
        renderCollection();
        evaluateFinishedPredictions();
        renderPredictorMatches();
        window.dispatchEvent(new CustomEvent("plhub:state-changed"));
      }
    } catch {
      // keep cached cloud state when offline
    }
  }

  async function handleCloudLogin(e) {
    e.preventDefault();
    const input = document.getElementById("input-access-code");
    const errEl = document.getElementById("account-error-msg");
    const submitBtn = document.getElementById("btn-cloud-login");
    const code = (input?.value || "").trim();
    if (!code) return;

    if (errEl) errEl.classList.add("hidden");
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "กำลังตรวจสอบรหัส...";
    }

    try {
      const guestSnapshot = loadGuestState();
      const hasGuestProgress =
        Object.keys(guestSnapshot.collection || {}).length > 0 ||
        Object.keys(guestSnapshot.predictions || {}).length > 0;
      const initialForNewAccount = hasGuestProgress
        ? { ...guestSnapshot, dailyClaimedDate: "" }
        : null;
      const res = await fetch(`${CLOUD_API_BASE}/api/packs/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, initialState: initialForNewAccount }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        if (errEl) {
          errEl.textContent = data?.error || "รหัสผ่านไม่ถูกต้อง";
          errEl.classList.remove("hidden");
        }
        return;
      }

      saveCloudSession({
        token: data.token,
        slot: data.slot,
        isAdmin: Boolean(data.isAdmin || data.slot === 0),
        displayName: data.displayName,
      });

      if (data.state) {
        state = normalizeLoadedState(data.state);
      } else {
        state = createDefaultState();
        await pushStateToCloud(false);
      }
      applyGlobalSerialPayload(data);
      localStorage.setItem(CLOUD_CACHE_KEY, JSON.stringify(state));
      await grantVipDuoBonusIfEligible();

      lastCloudSyncLabel = formatSyncTime(data.updatedAt);
      if (input) input.value = "";
      renderAccountUI();
      renderPackInventory();
      renderCollection();
      evaluateFinishedPredictions();
      renderPredictorMatches();
      window.dispatchEvent(new CustomEvent("plhub:state-changed"));
      closeAccountModal();

      showToast(
        data.migrated
          ? `☁️ เข้าสู่ระบบ ${data.displayName} สำเร็จ! โอนการ์ดจากเครื่องนี้ขึ้นคลาวด์แล้ว`
          : `☁️ ยินดีต้อนรับกลับ ${data.displayName}! โหลดข้อมูลจากคลาวด์เรียบร้อย`
      );
    } catch {
      if (errEl) {
        errEl.textContent = "เชื่อมต่อเซิร์ฟเวอร์คลาวด์ไม่สำเร็จ กรุณาลองใหม่";
        errEl.classList.remove("hidden");
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "🔐 เข้าสู่ระบบ & ซิงค์คลาวด์";
      }
    }
  }

  async function handleCloudSaveProfile(e) {
    e.preventDefault();
    if (!cloudSession?.token) return;
    const input = document.getElementById("input-display-name");
    const btn = document.getElementById("btn-save-display-name");
    const displayName = (input?.value || "").trim();
    if (!displayName) return;

    if (btn) btn.disabled = true;
    try {
      const res = await fetch(`${CLOUD_API_BASE}/api/packs/profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${cloudSession.token}`,
        },
        body: JSON.stringify({ displayName }),
      });
      const data = await res.json();
      if (data?.ok) {
        saveCloudSession({ ...cloudSession, displayName: data.displayName });
        renderAccountUI();
        showToast(`✅ เปลี่ยนชื่อเล่นเป็น "${data.displayName}" เรียบร้อย!`);
      } else {
        showToast(data?.error || "บันทึกชื่อไม่สำเร็จ");
      }
    } catch {
      showToast("เชื่อมต่อคลาวด์ไม่สำเร็จ กรุณาลองใหม่");
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function handleCloudLogout() {
    if (cloudSession?.token) {
      await pushStateToCloud(false);
      fetch(`${CLOUD_API_BASE}/api/packs/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${cloudSession.token}` },
      }).catch(() => {});
    }
    saveCloudSession(null);
    localStorage.removeItem(CLOUD_CACHE_KEY);
    adminLockConfig.cardId = "";
    adminLockConfig.pullsSinceLock = 0;
    adminLockConfig.triggeredCount = 0;
    currentAdminLockNote = "";
    state = loadGuestState();
    renderAccountUI();
    renderPackInventory();
    renderCollection();
    renderPredictorMatches();
    window.dispatchEvent(new CustomEvent("plhub:state-changed"));
    closeAccountModal();
    showToast("ออกจากระบบแล้ว กลับสู่โหมดผู้เยี่ยมชม (ข้อมูลคลาวด์ยังอยู่ครบ 100%)");
  }

  function showToast(message) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const item = document.createElement("div");
    item.className = "toast-item";
    item.textContent = message;
    container.appendChild(item);
    setTimeout(() => {
      item.style.opacity = "0";
      item.style.transition = "opacity 0.25s ease";
      setTimeout(() => item.remove(), 260);
    }, 3800);
  }

  function flagUrl(iso, size = 80) {
    return `https://flagcdn.com/w${size}/${iso}.png`;
  }

  function playerImgUrl(card) {
    if (card && card.photo) return card.photo;
    return `https://images.fotmob.com/image_resources/playerimages/${card.imgId}.png`;
  }

  /* =========================================================
     Daily Bundle Claim (3 Daily + 2 Silver + 1 Platinum + 1 Gold) & Midnight Timer
     ========================================================= */
  function isDailyClaimedToday() {
    return state.dailyClaimedDate === getThaiDateKey();
  }

  function claimDailyBundle() {
    const todayTH = getThaiDateKey();
    if (state.dailyClaimedDate === todayTH) {
      showToast("คุณรับแพ็คฟรีประจำวันนี้ไปแล้ว รอรีเซ็ตเที่ยงคืนเวลาไทยนะ!");
      return;
    }

    state.dailyClaimedDate = todayTH;
    state.packs.daily = (state.packs.daily || 0) + 3;
    state.packs.silver = (state.packs.silver || 0) + 2;
    state.packs.platinum = (state.packs.platinum || 0) + 1;
    state.packs.gold = (state.packs.gold || 0) + 1;
    saveState();
    renderPackInventory();
    showToast("🎁 รับแพ็คฟรีประจำวันสำเร็จ! (+3 Daily, +2 Silver, +1 Platinum, +1 Gold)");
  }

  function updateDailyCountdown() {
    const now = new Date();
    const bkkNow = new Date(now.getTime() + 7 * 3600000);
    const nextMidnight = new Date(bkkNow);
    nextMidnight.setUTCHours(24, 0, 0, 0);
    const diffSec = Math.max(0, Math.floor((nextMidnight.getTime() - bkkNow.getTime()) / 1000));

    const hrs = String(Math.floor(diffSec / 3600)).padStart(2, "0");
    const mins = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
    const secs = String(diffSec % 60).padStart(2, "0");

    const timerEl = document.getElementById("daily-reset-timer");
    if (timerEl) timerEl.textContent = `รีเซ็ตใน ${hrs}:${mins}:${secs}`;

    // อัปเดตปุ่มรับสิทธิ์ทันทีที่ข้ามเที่ยงคืนเวลาไทย
    const heroBtn = document.getElementById("btn-hero-open-daily");
    if (heroBtn && !isDailyClaimedToday() && heroBtn.disabled) {
      renderPackInventory();
    }
  }

  /* =========================================================
     Pack Inventory & Real Drop Rate RNG
     ========================================================= */
  function getPackCount(packType) {
    return state.packs[packType] || 0;
  }

  function renderPackInventory() {
    const daily = state.packs.daily || 0;
    const silver = state.packs.silver || 0;
    const platinum = state.packs.platinum || 0;
    const gold = state.packs.gold || 0;
    const total = daily + silver + platinum + gold;

    const isAdmin = isAdminSession();
    const navTotal = document.getElementById("nav-total-packs");
    if (navTotal) navTotal.textContent = isAdmin ? "∞ ซอง (ADMIN)" : `${total} ซองพร้อมสุ่ม`;

    const claimed = isDailyClaimedToday();
    const heroDaily = document.getElementById("hero-daily-left");
    if (heroDaily) {
      heroDaily.textContent = claimed ? "รับสิทธิ์วันนี้ครบแล้ว ✓" : "3 Daily + 2 Silver + 1 Platinum + 1 Gold";
    }

    const heroBtn = document.getElementById("btn-hero-open-daily");
    if (heroBtn) {
      heroBtn.disabled = claimed;
      heroBtn.textContent = claimed ? "รับแพ็คฟรีวันนี้แล้ว" : "🎁 รับแพ็คฟรีประจำวัน (7 ใบ)";
    }

    const dupBadge = document.getElementById("dup-meter-badge");
    if (dupBadge) {
      dupBadge.textContent = `♻️ แต้มการ์ดซ้ำ: ${state.dupPoints || 0} / 5 (ครบ 5 รับ Silver Pack ฟรี)`;
    }

    const map = { daily, silver, platinum, gold };
    Object.keys(map).forEach((type) => {
      const qtyEl = document.getElementById(`qty-${type}`);
      if (qtyEl) {
        qtyEl.textContent = isAdmin ? "∞ ไม่จำกัด" : `${map[type]} ใบ`;
        qtyEl.classList.toggle("has-pack", isAdmin || map[type] > 0);
      }
      const btn = document.querySelector(`[data-open-pack="${type}"]`);
      if (btn) btn.disabled = !isAdmin && map[type] <= 0;
      const allBtn = document.querySelector(`[data-open-all="${type}"]`);
      if (allBtn) {
        const showAll = isAdmin || map[type] >= 2;
        allBtn.classList.toggle("hidden", !showAll);
        allBtn.disabled = !showAll;
        allBtn.textContent = isAdmin ? "⚡ เปิด x10" : `⚡ ทั้งหมด (${map[type]})`;
      }
    });

    const canMystery = hasMysteryAccess();
    const mystery = state.packs.mystery || 0;
    const mysteryQty = document.getElementById("qty-mystery");
    const mysteryBtn = document.getElementById("btn-open-mystery-pack");
    const mysteryAllBtn = document.getElementById("btn-open-all-mystery");
    const mysteryText = document.getElementById("mystery-btn-text");
    if (mysteryBtn) {
      mysteryBtn.classList.toggle("hidden", !canMystery);
      mysteryBtn.disabled = !canMystery || (!isAdmin && mystery <= 0);
    }
    if (mysteryAllBtn) {
      const showMysteryAll = canMystery && (isAdmin || mystery >= 2);
      mysteryAllBtn.classList.toggle("hidden", !showMysteryAll);
      mysteryAllBtn.textContent = isAdmin ? "⚡ เปิด x10" : `⚡ เปิดทั้งหมด (${mystery})`;
    }
    if (mysteryQty) mysteryQty.textContent = isAdmin ? "∞" : `${mystery}`;
    if (mysteryText) mysteryText.textContent = isAdmin || mystery > 0 ? "กล่องปริศนา ???" : "เปิดครบแล้ว";

    const newyear = state.packs.newyear || 0;
    const canNewYear = hasMysteryAccess() || newyear > 0;
    const nyBtn = document.getElementById("btn-open-newyear-pack");
    const nyAllBtn = document.getElementById("btn-open-all-newyear");
    const nyRateBtn = document.getElementById("btn-rate-newyear");
    const nyQty = document.getElementById("qty-newyear");
    const nyText = document.getElementById("newyear-btn-text");
    if (nyBtn) {
      nyBtn.classList.toggle("hidden", !canNewYear);
      nyBtn.disabled = !canNewYear || (!isAdmin && newyear <= 0);
    }
    if (nyAllBtn) {
      const showNyAll = canNewYear && (isAdmin || newyear >= 2);
      nyAllBtn.classList.toggle("hidden", !showNyAll);
      nyAllBtn.textContent = isAdmin ? "⚡ เปิด x10" : `⚡ เปิดทั้งหมด (${newyear})`;
    }
    if (nyRateBtn) nyRateBtn.classList.toggle("hidden", !canNewYear);
    if (nyQty) nyQty.textContent = isAdmin ? "∞" : `${newyear}`;
    if (nyText) nyText.textContent = isAdmin || newyear > 0 ? "แพ็คปีใหม่ x3" : "เปิดครบแล้ว";
  }

  function normalizeSearchText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function renderAdminLockBar() {
    const bar = document.getElementById("admin-vault-lock-bar");
    if (!bar) return;

    const lockedCard = adminLockConfig.cardId
      ? CARD_POOL.find((c) => c.id === adminLockConfig.cardId)
      : null;
    const isLocked = Boolean(lockedCard);

    bar.classList.toggle("is-locked-active", isLocked);

    const statusPill = document.getElementById("avl-status-pill");
    const quickUnlock = document.getElementById("btn-avl-quick-unlock");
    const modalStatus = document.getElementById("admin-modal-lock-status");
    const summaryText = document.getElementById("avl-summary-text");
    const progressTrack = document.getElementById("avl-progress-track");
    const progressFill = document.getElementById("avl-progress-fill");
    const selectEl = document.getElementById("avl-card-select");

    if (selectEl && selectEl.value !== (adminLockConfig.cardId || "")) {
      selectEl.value = adminLockConfig.cardId || "";
    }
    if (quickUnlock) quickUnlock.classList.toggle("hidden", !isLocked);

    const triggerAt = Math.max(1, Math.min(99, Number(adminLockConfig.triggerAt) || 1));
    const repeatCount = Math.max(0, Math.min(99, Number(adminLockConfig.repeatCount) || 0));
    const pulls = adminLockConfig.pullsSinceLock || 0;
    const triggered = adminLockConfig.triggeredCount || 0;

    const triggerInput = document.getElementById("avl-trigger-input");
    if (triggerInput && document.activeElement !== triggerInput) {
      triggerInput.value = String(triggerAt);
    }
    const repeatInput = document.getElementById("avl-repeat-input");
    if (repeatInput && document.activeElement !== repeatInput) {
      repeatInput.type = repeatCount === 0 ? "text" : "number";
      repeatInput.value = repeatCount === 0 ? "∞" : String(repeatCount);
      repeatInput.classList.toggle("is-infinite", repeatCount === 0);
    }

    document.querySelectorAll("#avl-trigger-presets [data-trigger-val]").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.getAttribute("data-trigger-val")) === triggerAt);
    });
    document.querySelectorAll("#avl-repeat-presets [data-repeat-val]").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.getAttribute("data-repeat-val")) === repeatCount);
    });
    document.querySelectorAll("#avl-tier-pills [data-avl-tier]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-avl-tier") === adminLockConfig.activeTier);
    });

    if (isLocked) {
      const waitRemaining = Math.max(0, triggerAt - 1 - pulls);
      const repeatLabel = repeatCount === 0 ? "∞ ตลอด" : `${repeatCount} ครั้ง`;
      let pillMsg = "";
      let descHtml = "";
      let pct = 0;

      if (waitRemaining > 0) {
        pillMsg = `🎯 ${lockedCard.short} (${lockedCard.ovr}) • ครั้งที่ ${triggerAt} (${pulls}/${triggerAt})`;
        descHtml = `กำลังล็อค <strong>${lockedCard.name} (${lockedCard.ovr} ${lockedCard.pos})</strong> • เปิดไปแล้ว <strong>${pulls}/${triggerAt}</strong> ครั้ง (สุ่มปกติอีก ${waitRemaining} ครั้ง → <strong>ครั้งที่ ${triggerAt} ออกชัวร์!</strong> • ล็อคออก ${repeatLabel})`;
        pct = Math.min(100, Math.round((pulls / triggerAt) * 100));
      } else {
        const remLocks = repeatCount === 0 ? "∞" : Math.max(1, repeatCount - triggered);
        pillMsg =
          repeatCount === 0
            ? `🎯 ${lockedCard.short} (${lockedCard.ovr}) • ออกทันที (∞)`
            : `🎯 ${lockedCard.short} (${lockedCard.ovr}) • ออกทันที (เหลือ ${remLocks}/${repeatCount})`;
        descHtml =
          repeatCount === 0
            ? `พร้อมออกทันที! <strong>${lockedCard.name} (${lockedCard.ovr} ${lockedCard.pos})</strong> จะออกทุกครั้งที่กดสุ่มซอง (ออกแล้ว ${triggered} ครั้ง • ล็อค ∞ ตลอดจนกว่าจะกดปลดล็อค)`
            : `พร้อมออกทันที! <strong>${lockedCard.name} (${lockedCard.ovr} ${lockedCard.pos})</strong> จะออกในครั้งถัดไปแน่นอน (ออกแล้ว ${triggered}/${repeatCount} ครั้ง • เหลือล็อคอีก ${remLocks} ครั้งแล้วปลดล็อคอัตโนมัติ)`;
        pct =
          repeatCount === 0
            ? 100
            : Math.min(100, Math.round(((pulls + 1) / (triggerAt - 1 + repeatCount)) * 100));
      }

      if (statusPill) {
        statusPill.textContent = pillMsg;
        statusPill.classList.add("is-active");
      }
      if (modalStatus) modalStatus.textContent = pillMsg;
      if (summaryText) summaryText.innerHTML = descHtml;
      if (progressTrack) progressTrack.classList.remove("hidden");
      if (progressFill) progressFill.style.width = `${pct}%`;
    } else {
      if (statusPill) {
        statusPill.textContent = "🎲 สุ่มตามเรทปกติ";
        statusPill.classList.remove("is-active");
      }
      if (modalStatus) modalStatus.textContent = "🎯 ระบบล็อคตัวเปิดอยู่ที่ใต้ตู้สุ่มการ์ดด้านหน้าแล้ว";
      if (summaryText) {
        summaryText.textContent =
          "เลือกนักเตะด้านบน ตั้งจำนวนครั้งที่เปิดถึงจะออก แล้วกดสุ่มจากแพ็คไหนก็ได้ (Daily / Silver / Platinum / Gold)";
      }
      if (progressTrack) progressTrack.classList.add("hidden");
      if (progressFill) progressFill.style.width = "0%";
    }

    renderAdminLockChips();
  }

  function renderAdminLockChips() {
    const grid = document.getElementById("avl-chips-grid");
    if (!grid) return;

    const q = normalizeSearchText(adminLockConfig.searchQuery);
    const eligible = CARD_POOL.filter((c) => c.tier !== "special");
    let matches = [];

    if (q) {
      matches = eligible.filter((c) => {
        const hay = normalizeSearchText(`${c.name} ${c.short} ${c.club} ${c.pos} ${c.ovr} ${c.country} ${c.tier}`);
        return hay.includes(q);
      });
    } else if (adminLockConfig.activeTier === "all") {
      matches = eligible.slice(0, 24);
    } else {
      matches = eligible.filter((c) => c.tier === adminLockConfig.activeTier);
    }

    const displayList = matches.slice(0, 24);
    if (displayList.length === 0) {
      grid.innerHTML = `<div class="avl-chips-empty">ไม่พบนักเตะที่ตรงกับ "${adminLockConfig.searchQuery}" ลองพิมพ์ชื่ออื่นหรือเลือกจากรายการด้านขวา</div>`;
      return;
    }

    grid.innerHTML = displayList
      .map((c) => {
        const selected = adminLockConfig.cardId === c.id ? " is-selected" : "";
        return `<button type="button" class="avl-card-chip tier-${c.tier}${selected}" data-avl-pick="${c.id}" title="${c.name} • ${c.club} (${c.ovr} ${c.pos})">
          <span class="avl-chip-ovr">${c.ovr}</span>
          <span class="avl-chip-pos">${c.pos}</span>
          <span>${c.short}</span>
        </button>`;
      })
      .join("");
  }

  function setAdminLockCard(cardId, showNotice = true) {
    if (!isAdminSession()) return;
    adminLockConfig.cardId = cardId || "";
    adminLockConfig.pullsSinceLock = 0;
    adminLockConfig.triggeredCount = 0;
    renderAdminLockBar();
    if (!showNotice) return;
    if (adminLockConfig.cardId) {
      const c = CARD_POOL.find((x) => x.id === adminLockConfig.cardId);
      const tAt = adminLockConfig.triggerAt;
      const rep = adminLockConfig.repeatCount === 0 ? "∞ ตลอด" : `${adminLockConfig.repeatCount} ครั้ง`;
      const timing = tAt <= 1 ? "ออกทันทีครั้งถัดไป" : `ออกในครั้งที่ ${tAt}`;
      showToast(`🎯 [ADMIN] ล็อค ${c ? c.name : cardId} • ${timing} (${rep})`);
    } else {
      showToast("🔓 [ADMIN] ปลดล็อคแล้ว กลับไปสุ่มตามเรทปกติ");
    }
  }

  function rollCardFromPack(packType) {
    currentAdminLockNote = "";
    if (isAdminSession() && adminLockConfig.cardId) {
      const forced = CARD_POOL.find((c) => c.id === adminLockConfig.cardId);
      if (forced) {
        const triggerAt = Math.max(1, Number(adminLockConfig.triggerAt) || 1);
        const repeatCount = Math.max(0, Number(adminLockConfig.repeatCount) || 0);
        adminLockConfig.pullsSinceLock += 1;

        if (adminLockConfig.pullsSinceLock >= triggerAt) {
          adminLockConfig.triggeredCount += 1;
          const hitNum = adminLockConfig.triggeredCount;
          if (repeatCount > 0 && hitNum >= repeatCount) {
            currentAdminLockNote = `🎯 [ADMIN] ล็อค ${forced.short} ออกครบ ${repeatCount} ครั้งแล้ว → ปลดล็อคกลับสู่สุ่มปกติ`;
            adminLockConfig.cardId = "";
            adminLockConfig.pullsSinceLock = 0;
            adminLockConfig.triggeredCount = 0;
          } else if (repeatCount === 0) {
            currentAdminLockNote = `🎯 [ADMIN] ล็อค ${forced.short} ออกแล้วครั้งที่ ${hitNum} (ล็อค ∞ ตลอด)`;
          } else {
            const left = repeatCount - hitNum;
            currentAdminLockNote = `🎯 [ADMIN] ล็อค ${forced.short} ออกแล้ว (${hitNum}/${repeatCount}) • เหลือล็อคอีก ${left} ครั้ง`;
          }
          renderAdminLockBar();
          return forced;
        } else {
          const leftToTrigger = triggerAt - adminLockConfig.pullsSinceLock;
          currentAdminLockNote =
            leftToTrigger === 1
              ? `🎯 [ADMIN] นับล็อค ${forced.short}: ${adminLockConfig.pullsSinceLock}/${triggerAt} • ครั้งถัดไปออกแน่นอน!`
              : `🎯 [ADMIN] นับล็อค ${forced.short}: ${adminLockConfig.pullsSinceLock}/${triggerAt} • อีก ${leftToTrigger} ครั้งออกชัวร์`;
          renderAdminLockBar();
        }
      }
    }

    if (packType === "mystery") {
      // เรทเท่ากันหมดทุกคน 100% (ตัด Immortal ที่ Sold Out ครบ 7/7 ทั้งระบบออกสำหรับผู้เล่นทั่วไป/VIP)
      const equalPool = CARD_POOL.filter(
        (c) => c.tier !== "special" && (c.tier !== "immortal" || !isImmortalSoldOutForCurrentUser(c.id))
      );
      return equalPool[Math.floor(Math.random() * equalPool.length)];
    }

    const odds = (PACK_RATES[packType] || PACK_RATES.daily).odds;
    let roll = Math.random() * 100;
    let chosenTier = odds[0].tier;

    for (const o of odds) {
      roll -= o.pct;
      if (roll <= 0) {
        chosenTier = o.tier;
        break;
      }
    }

    let candidates = CARD_POOL.filter((c) => c.tier === chosenTier);
    if (chosenTier === "immortal" && !isAdminSession()) {
      const availableImm = candidates.filter((c) => !isImmortalSoldOutForCurrentUser(c.id));
      if (availableImm.length > 0) {
        candidates = availableImm;
      } else {
        // Immortal ครบ 7/7 ทั้ง 4 ใบแล้ว (Sold Out แท้ 100%) → ปัดไปออก PHANTOM ICON แทน
        candidates = CARD_POOL.filter((c) => c.tier === "icon");
      }
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  async function grantVipDuoBonusIfEligible() {
    if (!cloudSession?.token) return;
    if (cloudSession.slot !== 1 && cloudSession.slot !== 2) return;
    if (!state.cityWinClaimed || typeof state.cityWinClaimed !== "object") {
      state.cityWinClaimed = {};
    }
    let changed = false;
    const bonusKeyV1 = "vip_duo_gift_5_v1";
    if (!state.cityWinClaimed[bonusKeyV1]) {
      state.cityWinClaimed[bonusKeyV1] = true;
      state.packs.gold = (state.packs.gold || 0) + 5;
      changed = true;
    }
    const bonusKeyV2 = "vip_allpacks_gift_5_v2";
    if (!state.cityWinClaimed[bonusKeyV2]) {
      state.cityWinClaimed[bonusKeyV2] = true;
      state.packs.daily = (state.packs.daily || 0) + 5;
      state.packs.silver = (state.packs.silver || 0) + 5;
      state.packs.platinum = (state.packs.platinum || 0) + 5;
      state.packs.gold = (state.packs.gold || 0) + 5;
      state.packs.mystery = (state.packs.mystery || 0) + 5;
      changed = true;
    }
    const bonusKeyV3 = "vip_allpacks_gift_6_v3";
    if (!state.cityWinClaimed[bonusKeyV3]) {
      state.cityWinClaimed[bonusKeyV3] = true;
      state.packs.daily = (state.packs.daily || 0) + 6;
      state.packs.silver = (state.packs.silver || 0) + 6;
      state.packs.platinum = (state.packs.platinum || 0) + 6;
      state.packs.gold = (state.packs.gold || 0) + 6;
      state.packs.mystery = (state.packs.mystery || 0) + 6;
      changed = true;
    }
    const bonusKeyV4 = "vip_allpacks_gift_6_v4";
    if (!state.cityWinClaimed[bonusKeyV4]) {
      state.cityWinClaimed[bonusKeyV4] = true;
      state.packs.daily = (state.packs.daily || 0) + 6;
      state.packs.silver = (state.packs.silver || 0) + 6;
      state.packs.platinum = (state.packs.platinum || 0) + 6;
      state.packs.gold = (state.packs.gold || 0) + 6;
      state.packs.mystery = (state.packs.mystery || 0) + 6;
      changed = true;
    }
    const bonusKeyV5 = "vip_allpacks_gift_6_v5";
    if (!state.cityWinClaimed[bonusKeyV5]) {
      state.cityWinClaimed[bonusKeyV5] = true;
      state.packs.daily = (state.packs.daily || 0) + 6;
      state.packs.silver = (state.packs.silver || 0) + 6;
      state.packs.platinum = (state.packs.platinum || 0) + 6;
      state.packs.gold = (state.packs.gold || 0) + 6;
      state.packs.mystery = (state.packs.mystery || 0) + 6;
      changed = true;
    }
    const bonusKeyV6 = "vip_allpacks_gift_6_v6";
    if (!state.cityWinClaimed[bonusKeyV6]) {
      state.cityWinClaimed[bonusKeyV6] = true;
      state.packs.daily = (state.packs.daily || 0) + 6;
      state.packs.silver = (state.packs.silver || 0) + 6;
      state.packs.platinum = (state.packs.platinum || 0) + 6;
      state.packs.gold = (state.packs.gold || 0) + 6;
      state.packs.mystery = (state.packs.mystery || 0) + 6;
      changed = true;
    }
    const bonusKeyV7 = "vip_allpacks_gift_10_v7";
    if (!state.cityWinClaimed[bonusKeyV7]) {
      state.cityWinClaimed[bonusKeyV7] = true;
      state.packs.daily = (state.packs.daily || 0) + 10;
      state.packs.silver = (state.packs.silver || 0) + 10;
      state.packs.platinum = (state.packs.platinum || 0) + 10;
      state.packs.gold = (state.packs.gold || 0) + 10;
      state.packs.mystery = (state.packs.mystery || 0) + 10;
      changed = true;
    }
    const bonusKeyV8 = "vip_allpacks_gift_10_v8";
    if (!state.cityWinClaimed[bonusKeyV8]) {
      state.cityWinClaimed[bonusKeyV8] = true;
      state.packs.daily = (state.packs.daily || 0) + 10;
      state.packs.silver = (state.packs.silver || 0) + 10;
      state.packs.platinum = (state.packs.platinum || 0) + 10;
      state.packs.gold = (state.packs.gold || 0) + 10;
      state.packs.mystery = (state.packs.mystery || 0) + 10;
      changed = true;
    }
    const bonusKeyV9 = "vip_allpacks_gift_15_v9";
    if (!state.cityWinClaimed[bonusKeyV9]) {
      state.cityWinClaimed[bonusKeyV9] = true;
      state.packs.daily = (state.packs.daily || 0) + 15;
      state.packs.silver = (state.packs.silver || 0) + 15;
      state.packs.platinum = (state.packs.platinum || 0) + 15;
      state.packs.gold = (state.packs.gold || 0) + 15;
      state.packs.mystery = (state.packs.mystery || 0) + 15;
      changed = true;
    }
    const bonusKeyV10 = "vip_allpacks_gift_5_v10";
    if (!state.cityWinClaimed[bonusKeyV10]) {
      state.cityWinClaimed[bonusKeyV10] = true;
      state.packs.daily = (state.packs.daily || 0) + 5;
      state.packs.silver = (state.packs.silver || 0) + 5;
      state.packs.platinum = (state.packs.platinum || 0) + 5;
      state.packs.gold = (state.packs.gold || 0) + 5;
      state.packs.mystery = (state.packs.mystery || 0) + 5;
      changed = true;
    }
    const bonusKeyV11 = "vip_allpacks_gift_5_v11";
    if (!state.cityWinClaimed[bonusKeyV11]) {
      state.cityWinClaimed[bonusKeyV11] = true;
      state.packs.daily = (state.packs.daily || 0) + 5;
      state.packs.silver = (state.packs.silver || 0) + 5;
      state.packs.platinum = (state.packs.platinum || 0) + 5;
      state.packs.gold = (state.packs.gold || 0) + 5;
      state.packs.mystery = (state.packs.mystery || 0) + 5;
      changed = true;
    }
    const bonusKeyV12 = "vip_ny2027_gift_5_v12";
    if (!state.cityWinClaimed[bonusKeyV12]) {
      state.cityWinClaimed[bonusKeyV12] = true;
      state.packs.daily = (state.packs.daily || 0) + 5;
      state.packs.silver = (state.packs.silver || 0) + 5;
      state.packs.platinum = (state.packs.platinum || 0) + 5;
      state.packs.gold = (state.packs.gold || 0) + 5;
      state.packs.mystery = (state.packs.mystery || 0) + 5;
      state.packs.newyear = (state.packs.newyear || 0) + 5;
      changed = true;
    }
    const bonusKeyV13 = "vip_ny2027_gift_3_v13";
    if (!state.cityWinClaimed[bonusKeyV13]) {
      state.cityWinClaimed[bonusKeyV13] = true;
      state.packs.daily = (state.packs.daily || 0) + 3;
      state.packs.silver = (state.packs.silver || 0) + 3;
      state.packs.platinum = (state.packs.platinum || 0) + 3;
      state.packs.gold = (state.packs.gold || 0) + 3;
      state.packs.mystery = (state.packs.mystery || 0) + 3;
      state.packs.newyear = (state.packs.newyear || 0) + 3;
      changed = true;
    }
    const bonusKeyV14 = "vip_ny2027_gift_5_v14";
    if (!state.cityWinClaimed[bonusKeyV14]) {
      state.cityWinClaimed[bonusKeyV14] = true;
      state.packs.daily = (state.packs.daily || 0) + 5;
      state.packs.silver = (state.packs.silver || 0) + 5;
      state.packs.platinum = (state.packs.platinum || 0) + 5;
      state.packs.gold = (state.packs.gold || 0) + 5;
      state.packs.mystery = (state.packs.mystery || 0) + 5;
      state.packs.newyear = (state.packs.newyear || 0) + 5;
      changed = true;
    }
    const bonusKeyV15 = "vip_ny2027_gift_5_v15";
    if (!state.cityWinClaimed[bonusKeyV15]) {
      state.cityWinClaimed[bonusKeyV15] = true;
      state.packs.daily = (state.packs.daily || 0) + 5;
      state.packs.silver = (state.packs.silver || 0) + 5;
      state.packs.platinum = (state.packs.platinum || 0) + 5;
      state.packs.gold = (state.packs.gold || 0) + 5;
      state.packs.mystery = (state.packs.mystery || 0) + 5;
      state.packs.newyear = (state.packs.newyear || 0) + 5;
      changed = true;
    }
    if (!changed) return;
    localStorage.setItem(CLOUD_CACHE_KEY, JSON.stringify(state));
    await pushStateToCloud(false);
    showToast(`🎆 สวัสดีปีใหม่ ${cloudSession.displayName || "VIP"}! รับฟรีเพิ่ม +5 ซองทุกแบบ (รวม 🎆 แพ็คปีใหม่ x3)!`);
  }

  /* =========================================================
     IMMORTAL ICON • Smart Pool / 7 + Secret 1/1 Serial System
     Stored in state.cityWinClaimed (auto-synced to Cloud KV • 0 THB)
     ========================================================= */
  const IMMORTAL_MAX_SERIAL = 7;
  const IMMORTAL_ONE_OF_ONE_CHANCE = 0.1;

  function getImmortalSerialState(cardId) {
    const store = (state && state.cityWinClaimed) || {};
    const raw = store[`imm_s_${cardId}`];
    const nums =
      typeof raw === "string" && raw
        ? raw
            .split(",")
            .map((x) => parseInt(x, 10))
            .filter((n) => n >= 1 && n <= IMMORTAL_MAX_SERIAL)
        : [];
    const uniqueSorted = [...new Set(nums)].sort((a, b) => a - b);
    const oneOfOne = Boolean(store[`imm_1of1_${cardId}`]);
    return { nums: uniqueSorted, oneOfOne };
  }

  function formatImmortalBestSerial(cardId) {
    const { nums, oneOfOne } = getImmortalSerialState(cardId);
    if (oneOfOne) return { text: "1/1", isOneOfOne: true };
    if (nums.length > 0) return { text: `${nums[0]}/${IMMORTAL_MAX_SERIAL}`, isOneOfOne: false };
    return { text: `?/${IMMORTAL_MAX_SERIAL}`, isOneOfOne: false };
  }

  async function claimImmortalSerial(cardId, packType = "gold") {
    if (!state.cityWinClaimed || typeof state.cityWinClaimed !== "object") {
      state.cityWinClaimed = {};
    }
    const cur = getImmortalSerialState(cardId);

    // 1) บัญชี VIP จริง (slot >= 1): จองเลข 1/7-7/7 และ 1/1 แบบ Global บน Cloudflare KV (ไม่ซ้ำใครทั้งเซิร์ฟเวอร์)
    if (isRealVipSession()) {
      const entry = getGlobalImmortalEntry(cardId);
      const oneOfOneChance =
        packType === "newyear"
          ? Math.min(0.95, IMMORTAL_ONE_OF_ONE_CHANCE * 3) // แพ็คปีใหม่ x3: โอกาสติด 1/1 เพิ่มจาก 10% -> 30%!
          : IMMORTAL_ONE_OF_ONE_CHANCE;
      const tryOneOfOne = canRollOneOfOne() && !cur.oneOfOne && !entry.oneOfOne && Math.random() < oneOfOneChance;
      try {
        const res = await fetch(`${CLOUD_API_BASE}/api/packs/claim-immortal-serial`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${cloudSession.token}`,
          },
          body: JSON.stringify({ cardId, tryOneOfOne }),
        });
        const data = await res.json();
        applyGlobalSerialPayload(data);

        if (res.ok && data?.ok && data.claimed) {
          if (data.isOneOfOne) {
            state.cityWinClaimed[`imm_1of1_${cardId}`] = true;
            return {
              serialText: "1/1",
              isOneOfOne: true,
              isNewSerial: true,
              ownedTotal: cur.nums.length,
              completedAll: cur.nums.length >= IMMORTAL_MAX_SERIAL,
            };
          }
          const picked = Number(data.serialNum);
          const nextNums = [...new Set([...cur.nums, picked])].sort((a, b) => a - b);
          state.cityWinClaimed[`imm_s_${cardId}`] = nextNums.join(",");
          return {
            serialText: `${picked}/${IMMORTAL_MAX_SERIAL}`,
            isOneOfOne: false,
            isNewSerial: true,
            ownedTotal: nextNums.length,
            completedAll: nextNums.length >= IMMORTAL_MAX_SERIAL,
          };
        }

        if (res.ok && data?.ok && data.soldOut) {
          return {
            soldOut: true,
            serialText: cur.oneOfOne ? "1/1" : cur.nums.length ? `${cur.nums[0]}/${IMMORTAL_MAX_SERIAL}` : `?/${IMMORTAL_MAX_SERIAL}`,
            isOneOfOne: cur.oneOfOne,
            isNewSerial: false,
            ownedTotal: cur.nums.length,
            completedAll: true,
          };
        }
      } catch {
        // กรณีออฟไลน์ไม่จองเลข Global ซ้ำ
      }
    }

    // 2) โหมดทดสอบ ADMIN (slot 0) หรือผู้เยี่ยมชม: สุ่มเลขเก็บเฉพาะในรหัสตัวเอง (ไม่นับและไม่ตัดโควตาจริงของเซิร์ฟเวอร์)
    const remaining = [];
    for (let n = 1; n <= IMMORTAL_MAX_SERIAL; n++) {
      if (!cur.nums.includes(n)) remaining.push(n);
    }
    if (remaining.length > 0) {
      const picked = remaining[Math.floor(Math.random() * remaining.length)];
      const nextNums = [...cur.nums, picked].sort((a, b) => a - b);
      state.cityWinClaimed[`imm_s_${cardId}`] = nextNums.join(",");
      return {
        serialText: `${picked}/${IMMORTAL_MAX_SERIAL}`,
        isOneOfOne: false,
        isNewSerial: true,
        isSandbox: isAdminSession(),
        ownedTotal: nextNums.length,
        completedAll: nextNums.length >= IMMORTAL_MAX_SERIAL,
      };
    }
    return {
      serialText: cur.oneOfOne ? "1/1" : `1/${IMMORTAL_MAX_SERIAL}`,
      isOneOfOne: cur.oneOfOne,
      isNewSerial: false,
      isSandbox: isAdminSession(),
      ownedTotal: cur.nums.length,
      completedAll: true,
    };
  }

  /* =========================================================
     Hexagonal EA FC Card Builder
     ========================================================= */
  function buildHexCardHTML(card, options = {}) {
    const ownedCount = options.ownedCount || 0;
    const locked = Boolean(options.locked);
    const extraClass = options.extraClass || "";
    const allowInspect = Boolean(options.allowInspect && !locked);

    let emblemHtml = "";
    if (card.tier === "special") {
      emblemHtml = `<span class="hex-club-badge special-badge" title="SPECIAL EDITION">♥</span>`;
    } else if (card.tier === "immortal") {
      emblemHtml = `<span class="hex-club-badge immortal-badge" title="IMMORTAL ICON • HALL OF FAME">✦</span>`;
    } else if (card.tier === "phantomduo") {
      emblemHtml = `<span class="hex-club-badge phantomduo-badge" title="PHANTOM DUO • ROYAL RELIC">∞</span>`;
    } else if (card.tier === "godmode") {
      emblemHtml = `<span class="hex-club-badge godmode-badge" title="GOD MODE • ECLIPSE">👑</span>`;
    } else if (card.tier === "natprime") {
      emblemHtml = `<span class="hex-club-badge natprime-badge" title="NATIONAL PRIME">🌟</span>`;
    } else if (card.tier === "primetrio") {
      emblemHtml =
        card.theme === "bbc"
          ? `<span class="hex-club-badge bbc-badge" title="BBC '17 PRIME">👑</span>`
          : `<span class="hex-club-badge msn-badge" title="MSN '15 PRIME">🔥</span>`;
    } else if (card.tier === "icon") {
      emblemHtml = `<span class="hex-club-badge icon-badge" title="PHANTOM ICON">♛</span>`;
    } else if (card.tier === "wc26prime") {
      emblemHtml = `<span class="hex-club-badge wc26-badge" title="26 WC PRIME">🏆</span>`;
    } else if (card.tier === "worldstar") {
      emblemHtml = `<span class="hex-club-badge ws-badge" title="WORLD STAR">★</span>`;
    } else {
      emblemHtml = `<img class="hex-club-logo" src="${clubLogoUrl(card)}" alt="${card.club}" loading="lazy" decoding="async" referrerpolicy="no-referrer" />`;
    }

    const dupBadge = ownedCount > 1 ? `<span class="hex-dup-badge">x${ownedCount}</span>` : "";
    const inspectAttr = allowInspect ? `data-inspect-card="${card.id}"` : "";

    if (locked) {
      return `
        <div class="hex-card-shell tier-${card.tier} is-locked ${extraClass}" aria-label="การ์ดที่ยังไม่ปลดล็อก">
          <div class="hex-card hex-card-mystery">
            <div class="hex-card-glare"></div>
            <div class="hex-mystery-wrap">
              <span class="hex-mystery-q">?</span>
            </div>
          </div>
        </div>
      `;
    }

    if (card.fullArt) {
      const themeClass = card.theme ? `theme-${card.theme}` : "";
      return `
        <div class="hex-card-shell tier-${card.tier} ${themeClass} ${extraClass}" ${inspectAttr}>
          <div class="hex-card hex-card-fullart">
            <div class="hex-card-glare"></div>
            <img class="hex-fullart-img" src="${playerImgUrl(card)}" alt="${card.name}" loading="lazy" decoding="async" />
          </div>
        </div>
      `;
    }

    const themeClass = card.theme ? `theme-${card.theme}` : "";
    const duoSceneClass =
      card.duoScene === "low"
        ? "duo-scene duo-scene-low"
        : card.duoScene
          ? "duo-scene"
          : "";
    let primeRibbonHtml = card.primeYear ? `<span class="prime-year-ribbon">${card.primeYear}</span>` : "";
    let oneOfOneClass = "";
    if (card.tier === "immortal") {
      const serialInfo = options.forceSerial
        ? { text: options.forceSerial, isOneOfOne: Boolean(options.forceOneOfOne) }
        : formatImmortalBestSerial(card.id);
      primeRibbonHtml = `<span class="prime-year-ribbon">${serialInfo.text}</span>`;
      if (serialInfo.isOneOfOne) oneOfOneClass = "is-one-of-one";
    }
    const godmodeFxHtml =
      card.tier === "godmode"
        ? `<div class="gm-eclipse-rays"></div><div class="gm-eclipse-ring"></div><div class="gm-stardust"></div><div class="gm-inner-frame"></div>`
        : card.tier === "phantomduo"
          ? `<div class="duo-inner-frame"></div>`
          : "";
    const flagsHtml = card.iso2
      ? `<div class="hex-dual-flags"><img class="hex-flag-img" src="${flagUrl(card.iso, 80)}" alt="${card.country}" loading="lazy" decoding="async" /><img class="hex-flag-img" src="${flagUrl(card.iso2, 80)}" alt="${card.country}" loading="lazy" decoding="async" /></div>`
      : `<img class="hex-flag-img" src="${flagUrl(card.iso, 80)}" alt="${card.country}" loading="lazy" decoding="async" />`;

    const photoInnerHtml =
      card.tier === "immortal"
        ? `<div class="imm-medallion"><img src="${playerImgUrl(card)}" alt="${card.name}" /></div>`
        : `<img src="${playerImgUrl(card)}" alt="${card.name}" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='${clubLogoUrl(card)}';" />`;

    return `
      <div class="hex-card-shell tier-${card.tier} ${themeClass} ${duoSceneClass} ${oneOfOneClass} ${extraClass}" data-card-id="${card.id}" ${inspectAttr}>
        <div class="hex-card">
          ${godmodeFxHtml}
          <div class="hex-card-glare"></div>
          ${primeRibbonHtml}
          ${dupBadge}
          <div class="hex-top-left">
            <span class="hex-ovr">${card.ovr}</span>
            <span class="hex-pos">${card.pos}</span>
            ${flagsHtml}
            ${emblemHtml}
          </div>
          <div class="hex-photo-wrap">
            ${photoInnerHtml}
          </div>
          <div class="hex-name-bar">
            <span class="hex-player-name">${card.short}</span>
            <span class="hex-tier-tag">${card.primeTag || TIER_LABELS[card.tier]}</span>
          </div>
          <div class="hex-stats-grid">
            <div><b>${card.stats[0]}</b><span>PAC</span></div><div><b>${card.stats[3]}</b><span>DRI</span></div>
            <div><b>${card.stats[1]}</b><span>SHO</span></div><div><b>${card.stats[4]}</b><span>DEF</span></div>
            <div><b>${card.stats[2]}</b><span>PAS</span></div><div><b>${card.stats[5]}</b><span>PHY</span></div>
          </div>
        </div>
      </div>
    `;
  }

  /* =========================================================
     Walkout Style Pack Opening (6 Tiers Lighting)
     ========================================================= */
  function clearWalkoutTimers() {
    walkoutTimers.forEach((id) => clearTimeout(id));
    walkoutTimers = [];
  }

  const TIER_PRIORITY = {
    immortal: 12,
    icon: 11,
    phantomduo: 10,
    godmode: 9,
    natprime: 8,
    primetrio: 7,
    wc26prime: 6,
    worldstar: 5,
    gold: 4,
    platinum: 3,
    silver: 2,
    bronze: 1,
    special: 0,
  };

  function comparePullEntries(a, b) {
    const tDiff = (TIER_PRIORITY[b.card.tier] || 0) - (TIER_PRIORITY[a.card.tier] || 0);
    if (tDiff !== 0) return tDiff;
    const oneDiff = (b.serial?.isOneOfOne ? 1 : 0) - (a.serial?.isOneOfOne ? 1 : 0);
    if (oneDiff !== 0) return oneDiff;
    const ovrDiff = (b.card.ovr || 0) - (a.card.ovr || 0);
    if (ovrDiff !== 0) return ovrDiff;
    return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
  }

  function showWalkoutScene(sceneId) {
    ["scene-pack", "scene-nation", "scene-position", "scene-club", "scene-reveal", "scene-batch"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("hidden", id !== sceneId);
    });
  }

  function renderBatchGridScene() {
    const grid = document.getElementById("walkout-batch-grid");
    const title = document.getElementById("walkout-batch-title");
    const kicker = document.getElementById("walkout-batch-kicker");
    const meta = document.getElementById("walkout-batch-meta");
    if (!grid || !currentWalkoutBatch.length) return;

    const packInfo = PACK_RATES[currentWalkoutPackType];
    if (kicker) kicker.textContent = packInfo ? `${packInfo.name.toUpperCase()} • OPEN ALL` : "OPEN ALL SUMMARY";
    if (title) title.textContent = `การ์ดทั้งหมดที่เปิดได้ (${currentWalkoutBatch.length} ใบ)`;
    if (meta) meta.textContent = currentDupMsg || "";

    grid.innerHTML = currentWalkoutBatch
      .map((entry, idx) => {
        let tagText = entry.isNew ? "✨ NEW" : "ซ้ำ";
        let tagClass = entry.isNew ? "is-new" : "";
        if (idx === 0) {
          tagText = entry.serial?.isOneOfOne ? "🏆 BEST • 1/1" : "🏆 ใบที่ดีที่สุด";
          tagClass = "is-best";
        } else if (entry.serial?.isOneOfOne) {
          tagText = "✦ 1/1 JACKPOT";
          tagClass = "is-best";
        } else if (entry.serial?.serialText && entry.serial.isNewSerial) {
          tagText = `🏛️ ${entry.serial.serialText}`;
          tagClass = "is-best";
        }
        const cardHtml = buildHexCardHTML(entry.card, {
          ownedCount: entry.countAfter,
          forceSerial: entry.serial ? entry.serial.serialText : null,
          forceOneOfOne: entry.serial ? entry.serial.isOneOfOne : false,
        });
        return `<div class="batch-card-item"><span class="batch-card-tag ${tagClass}">${tagText}</span>${cardHtml}</div>`;
      })
      .join("");

    showWalkoutScene("scene-batch");
  }

  function spawnParticles(tier, theme) {
    const box = document.getElementById("walkout-particles");
    if (!box) return;
    box.innerHTML = "";
    if (tier === "bronze" || tier === "silver") return;

    const specialPalettes = {
      gold: ["#fef9c3", "#fde047", "#f59e0b", "#fbbf24", "#ffffff"],
      crimson: ["#ffe4e6", "#fda4af", "#f43f5e", "#e11d48", "#ffffff"],
      sapphire: ["#e0f2fe", "#7dd3fc", "#38bdf8", "#2563eb", "#ffffff"],
      amethyst: ["#f3e8ff", "#d8b4fe", "#c084fc", "#9333ea", "#ffffff"],
      pink: ["#fdf2f8", "#fbcfe8", "#f472b6", "#ec4899", "#ffffff"],
    };

    const palette =
      tier === "special"
        ? specialPalettes[theme] || specialPalettes.pink
        : tier === "immortal"
          ? ["#fffdf5", "#fef08a", "#e5b84b", "#f5d07a", "#ffffff"]
          : tier === "phantomduo"
          ? ["#fffbeb", "#f5d07a", "#eab308", "#38bdf8", "#fb7185"]
          : tier === "godmode"
          ? ["#ffffff", "#fef08a", "#e2e8f0", "#d4af37", "#94a3b8"]
          : tier === "natprime"
            ? ["#fef08a", "#38bdf8", "#f59e0b", "#7dd3fc", "#ffffff"]
            : tier === "primetrio"
              ? theme === "bbc"
                ? ["#ffffff", "#fef08a", "#c084fc", "#f59e0b", "#fef9c3"]
                : ["#fb7185", "#e11d48", "#3b82f6", "#fde047", "#ffffff"]
              : tier === "icon"
                ? ["#fef08a", "#e5b84b", "#f59e0b", "#ffffff"]
                : tier === "wc26prime"
                  ? ["#10b981", "#34d399", "#fde047", "#facc15", "#ffffff"]
                  : tier === "worldstar"
                    ? ["#c084fc", "#38bdf8", "#facc15", "#f472b6", "#ffffff"]
                    : tier === "gold"
                      ? ["#facc15", "#fde68a", "#f59e0b", "#ffffff"]
                      : ["#38bdf8", "#bae6fd", "#60a5fa"];

    const count =
      tier === "immortal" || tier === "phantomduo" || tier === "godmode" || tier === "primetrio" || tier === "natprime"
        ? 48
        : tier === "special" || tier === "worldstar" || tier === "wc26prime" || tier === "icon"
          ? 38
          : tier === "gold"
            ? 24
            : 14;
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      s.className = "w-spark";
      s.style.left = `${Math.random() * 100}%`;
      s.style.background = palette[i % palette.length];
      s.style.boxShadow = `0 0 9px ${palette[i % palette.length]}`;
      s.style.animationDuration = `${2.1 + Math.random() * 2.4}s`;
      s.style.animationDelay = `${Math.random() * 2}s`;
      box.appendChild(s);
    }
  }

  function triggerFlash(tier, theme) {
    const flash = document.getElementById("walkout-flash");
    const topTiers = ["immortal", "icon", "phantomduo", "godmode", "special"];
    if (!flash || !topTiers.includes(tier)) return;
    const specialFlashes = {
      gold: "radial-gradient(circle, rgba(254, 240, 138, 0.68) 0%, rgba(245, 158, 11, 0.30) 44%, transparent 74%)",
      crimson: "radial-gradient(circle, rgba(254, 205, 211, 0.68) 0%, rgba(225, 29, 72, 0.30) 44%, transparent 74%)",
      sapphire: "radial-gradient(circle, rgba(186, 230, 253, 0.68) 0%, rgba(37, 99, 235, 0.30) 44%, transparent 74%)",
      amethyst: "radial-gradient(circle, rgba(233, 213, 255, 0.68) 0%, rgba(147, 51, 234, 0.30) 44%, transparent 74%)",
      pink: "radial-gradient(circle, rgba(251, 207, 232, 0.68) 0%, rgba(236, 72, 153, 0.30) 44%, transparent 74%)",
    };
    flash.style.background =
      tier === "special"
        ? specialFlashes[theme] || specialFlashes.pink
        : tier === "immortal"
          ? "radial-gradient(circle, rgba(255, 252, 240, 0.72) 0%, rgba(245, 208, 122, 0.34) 44%, transparent 74%)"
          : tier === "phantomduo"
          ? "radial-gradient(circle, rgba(245, 208, 122, 0.72) 0%, rgba(180, 130, 40, 0.32) 44%, transparent 74%)"
          : tier === "godmode"
            ? "radial-gradient(circle, rgba(254, 240, 138, 0.68) 0%, rgba(212, 175, 55, 0.28) 44%, transparent 74%)"
            : "radial-gradient(circle, rgba(254, 240, 138, 0.74) 0%, rgba(212, 175, 55, 0.34) 44%, transparent 74%)";
    flash.classList.remove("trigger");
    void flash.offsetWidth;
    flash.classList.add("trigger");
  }

  function revealFinalWalkoutCard() {
    clearWalkoutTimers();
    if (!currentWalkoutCard) return;

    const card = currentWalkoutCard;
    const countNow = state.collection[card.id] || 1;

    const skipBtn = document.getElementById("btn-walkout-skip");
    if (skipBtn) skipBtn.classList.add("hidden");

    const doorsEl = document.getElementById("walkout-doors");
    if (doorsEl) {
      if (card.tier === "immortal") {
        doorsEl.classList.remove("hidden", "is-rumble");
        doorsEl.classList.add("is-open");
      } else {
        doorsEl.classList.add("hidden");
        doorsEl.classList.remove("is-rumble", "is-open");
      }
    }

    const badge = document.getElementById("walkout-new-badge");
    if (badge) {
      badge.classList.remove(
        "is-dup",
        "is-immortal",
        "is-icon",
        "is-phantomduo",
        "is-godmode",
        "is-wc26prime",
        "is-natprime",
        "is-primetrio-msn",
        "is-primetrio-bbc",
        "is-special",
        "is-special-gold",
        "is-special-crimson",
        "is-special-sapphire",
        "is-special-amethyst",
        "is-special-pink"
      );
      if (card.tier === "special") {
        badge.textContent = currentWalkoutIsNew ? "✨ SPECIAL EDITION UNLOCKED!" : "✨ SPECIAL EDITION";
        badge.classList.add(card.theme ? `is-special-${card.theme}` : "is-special");
      } else if (card.tier === "immortal" && currentWalkoutSerial && currentWalkoutSerial.isOneOfOne && currentWalkoutSerial.isNewSerial) {
        badge.textContent = "✦ IMMORTAL ICON • 1/1 ONE OF ONE JACKPOT! ✦";
        badge.classList.add("is-immortal");
      } else if (card.tier === "immortal" && (currentWalkoutIsNew || (currentWalkoutSerial && currentWalkoutSerial.isNewSerial))) {
        const sTxt = currentWalkoutSerial ? ` (${currentWalkoutSerial.serialText})` : "";
        badge.textContent = `🏛️ IMMORTAL ICON UNLOCKED!${sTxt}`;
        badge.classList.add("is-immortal");
      } else if (card.tier === "phantomduo" && currentWalkoutIsNew) {
        badge.textContent = "⚡ PHANTOM DUO • ROYAL RELIC UNLOCKED!";
        badge.classList.add("is-phantomduo");
      } else if (card.tier === "godmode" && currentWalkoutIsNew) {
        badge.textContent = "👑 GOD MODE • ECLIPSE UNLOCKED!";
        badge.classList.add("is-godmode");
      } else if (card.tier === "natprime" && currentWalkoutIsNew) {
        badge.textContent = "🌟 NATIONAL PRIME LEGEND UNLOCKED!";
        badge.classList.add("is-natprime");
      } else if (card.tier === "primetrio" && currentWalkoutIsNew) {
        badge.textContent = card.theme === "bbc" ? "👑 BBC PRIME LEGEND UNLOCKED!" : "🔥 MSN PRIME LEGEND UNLOCKED!";
        badge.classList.add(card.theme === "bbc" ? "is-primetrio-bbc" : "is-primetrio-msn");
      } else if (card.tier === "icon" && currentWalkoutIsNew) {
        badge.textContent = "♛ PHANTOM ICON UNLOCKED!";
        badge.classList.add("is-icon");
      } else if (card.tier === "wc26prime" && currentWalkoutIsNew) {
        badge.textContent = "🏆 26 WC PRIME UNLOCKED!";
        badge.classList.add("is-wc26prime");
      } else if (currentWalkoutIsNew) {
        badge.textContent = "✨ NEW CARD!";
      } else {
        badge.textContent = `DUPLICATE (x${countNow})`;
        badge.classList.add("is-dup");
      }
    }

    const mount = document.getElementById("walkout-card-mount");
    if (mount) {
      mount.innerHTML = buildHexCardHTML(card, {
        ownedCount: countNow,
        forceSerial: currentWalkoutSerial ? currentWalkoutSerial.serialText : null,
        forceOneOfOne: currentWalkoutSerial ? currentWalkoutSerial.isOneOfOne : false,
      });
    }

    const dupNote = document.getElementById("walkout-dup-note");
    if (dupNote) {
      if (currentDupMsg) {
        dupNote.textContent = currentDupMsg;
        dupNote.classList.remove("hidden");
      } else {
        dupNote.classList.add("hidden");
      }
    }

    const lockNote = document.getElementById("walkout-admin-lock-note");
    if (lockNote) {
      if (isAdminSession() && currentAdminLockNote) {
        lockNote.textContent = currentAdminLockNote;
        lockNote.classList.remove("hidden");
      } else {
        lockNote.textContent = "";
        lockNote.classList.add("hidden");
      }
    }

    const againBtn = document.getElementById("btn-walkout-again");
    const openAllBtn = document.getElementById("btn-walkout-open-all");
    const othersBtn = document.getElementById("btn-walkout-others");
    const batchPill = document.getElementById("walkout-batch-pill");

    const isBatch = currentWalkoutBatch.length > 1;
    if (batchPill) {
      batchPill.classList.toggle("hidden", !isBatch);
      if (isBatch) {
        batchPill.textContent = `🏆 ใบที่ดีที่สุดจากทั้งหมด ${currentWalkoutBatch.length} ใบ`;
      }
    }
    if (othersBtn) {
      othersBtn.classList.toggle("hidden", !isBatch);
      if (isBatch) {
        othersBtn.textContent = `🃏 แสดงใบอื่นๆ (${currentWalkoutBatch.length - 1} ใบ)`;
      }
    }

    if (againBtn) {
      if (currentWalkoutPackType === "special") {
        const specialCards = CARD_POOL.filter((c) => c.tier === "special");
        const remaining = specialCards.filter((c) => !(state.collection[c.id] > 0)).length;
        againBtn.classList.remove("hidden");
        againBtn.textContent = remaining > 0 ? `เปิดแพ็คพิเศษต่อ (เหลืออีก ${remaining} ใบใหม่)` : "เปิดแพ็คพิเศษอีกครั้ง";
      } else if (isAdminSession()) {
        againBtn.classList.remove("hidden");
        againBtn.textContent = `สุ่ม ${PACK_RATES[currentWalkoutPackType].name} ต่อ (∞)`;
      } else {
        const left = getPackCount(currentWalkoutPackType);
        againBtn.classList.toggle("hidden", left <= 0);
        againBtn.textContent = `สุ่ม ${PACK_RATES[currentWalkoutPackType].name} ต่อ (${left})`;
      }
    }

    if (openAllBtn) {
      if (currentWalkoutPackType === "special") {
        openAllBtn.classList.add("hidden");
      } else if (isAdminSession()) {
        openAllBtn.classList.remove("hidden");
        openAllBtn.textContent = "⚡ เปิด x10 (∞)";
      } else {
        const left = getPackCount(currentWalkoutPackType);
        openAllBtn.classList.toggle("hidden", left < 2);
        openAllBtn.textContent = `⚡ เปิดทั้งหมด (${left})`;
      }
    }

    triggerFlash(card.tier, card.theme);
    showWalkoutScene("scene-reveal");
  }

  async function openPack(packType, openCount = 1) {
    if (isOpeningPack) return;
    if ((packType === "mystery" || packType === "newyear") && !hasMysteryAccess() && getPackCount(packType) <= 0) {
      return;
    }
    const isAdmin = isAdminSession();
    const available = getPackCount(packType);
    if (!isAdmin && available <= 0) {
      showToast("คุณไม่มีแพ็คประเภทนี้เหลืออยู่ กดรับแพ็คฟรีประจำวันหรือทายผลบอลเพิ่มได้เลย!");
      return;
    }

    const qty = isAdmin
      ? Math.max(1, Math.min(30, Number(openCount) || 1))
      : Math.max(1, Math.min(available, Number(openCount) || 1));

    isOpeningPack = true;
    try {
      if (!isAdmin) {
        state.packs[packType] = Math.max(0, (state.packs[packType] || 0) - qty);
      }

      const batchEntries = [];
      let newCardsTotal = 0;
      let dupCardsTotal = 0;
      let dupPointsGained = 0;
      let bonusSilverGained = 0;
      let oneOfOneHitCard = null;
      let lastSingleMsg = "";

      for (let i = 0; i < qty; i++) {
        let pulled = rollCardFromPack(packType);
        let serialInfo = null;

        // ถ้าระหว่างสุ่มเกิดชนจังหวะใบนั้น Sold Out พอดีบนเซิร์ฟเวอร์ ให้สลับสุ่มใบอื่นที่ยังว่างทันที (Sold Out แท้ 100%)
        if (pulled.tier === "immortal") {
          let attempts = 0;
          while (pulled.tier === "immortal" && attempts < 4) {
            serialInfo = await claimImmortalSerial(pulled.id, packType);
            if (!serialInfo?.soldOut) break;
            attempts += 1;
            const otherImm = CARD_POOL.filter(
              (c) => c.tier === "immortal" && c.id !== pulled.id && !isImmortalSoldOutForCurrentUser(c.id)
            );
            if (otherImm.length > 0) {
              pulled = otherImm[Math.floor(Math.random() * otherImm.length)];
            } else {
              const iconPool = CARD_POOL.filter((c) => c.tier === "icon");
              pulled = iconPool[Math.floor(Math.random() * iconPool.length)];
              serialInfo = null;
              break;
            }
          }
        }

        const prevCount = state.collection[pulled.id] || 0;
        state.collection[pulled.id] = prevCount + 1;
        const isNew = prevCount === 0;
        if (isNew) newCardsTotal += 1;
        else dupCardsTotal += 1;

        if (pulled.tier === "immortal" && serialInfo) {
          if (serialInfo.isOneOfOne && serialInfo.isNewSerial) {
            oneOfOneHitCard = pulled;
            lastSingleMsg = `✦ แจ็กพอตลับ ONE OF ONE (1/1)! ใบเดียวในระบบ — ล็อกเป็นของคุณถาวรแล้ว ✦`;
          } else if (serialInfo.isNewSerial && prevCount > 0) {
            lastSingleMsg = `🏛️ ปลดล็อกเลขรันใหม่ ${serialInfo.serialText}! (สะสมเลขรันแล้ว ${serialInfo.ownedTotal}/${IMMORTAL_MAX_SERIAL})`;
          } else if (!serialInfo.isNewSerial) {
            const pts = DUP_POINTS[pulled.tier] || 10;
            dupPointsGained += pts;
            state.dupPoints = (state.dupPoints || 0) + pts;
            let bonus = 0;
            while (state.dupPoints >= 5) {
              state.dupPoints -= 5;
              state.packs.silver = (state.packs.silver || 0) + 1;
              bonus += 1;
              bonusSilverGained += 1;
            }
            lastSingleMsg =
              bonus > 0
                ? `♻️ ครบเลขรัน 7/7 แล้ว! +${pts} แต้ม → รับฟรี +${bonus} Silver Pack!`
                : `♻️ ครบเลขรัน 7/7 แล้ว! +${pts} แต้ม (สะสม ${state.dupPoints}/5)`;
          }
        } else if (prevCount > 0 && pulled.tier !== "special") {
          const pts = DUP_POINTS[pulled.tier] || 1;
          dupPointsGained += pts;
          state.dupPoints = (state.dupPoints || 0) + pts;
          let bonus = 0;
          while (state.dupPoints >= 5) {
            state.dupPoints -= 5;
            state.packs.silver = (state.packs.silver || 0) + 1;
            bonus += 1;
            bonusSilverGained += 1;
          }
          lastSingleMsg =
            bonus > 0
              ? `♻️ การ์ดซ้ำ! +${pts} แต้ม → ครบ 5 แต้ม รับฟรี +${bonus} Silver Pack!`
              : `♻️ การ์ดซ้ำ! +${pts} แต้ม (สะสม ${state.dupPoints}/5 ครบ 5 รับ Silver Pack ฟรี)`;
        }

        batchEntries.push({
          card: pulled,
          isNew,
          countAfter: state.collection[pulled.id],
          serial: serialInfo,
        });
      }

      batchEntries.sort(comparePullEntries);
      const bestEntry = batchEntries[0];
      const card = bestEntry.card;

      currentWalkoutBatch = qty > 1 ? batchEntries : [];
      currentWalkoutCard = card;
      currentWalkoutPackType = packType;
      currentWalkoutIsNew = bestEntry.isNew;
      currentWalkoutSerial = bestEntry.serial;

      if (qty > 1) {
        const parts = [`เปิด ${qty} ใบ • ใหม่ ${newCardsTotal} ใบ • ซ้ำ ${dupCardsTotal} ใบ`];
        if (bonusSilverGained > 0) {
          parts.push(`รับฟรี +${bonusSilverGained} Silver Pack!`);
        } else if (dupPointsGained > 0) {
          parts.push(`+${dupPointsGained} แต้มซ้ำ (${state.dupPoints}/5)`);
        }
        if (oneOfOneHitCard) {
          parts.unshift(`✦ แจ็กพอต 1/1 (${oneOfOneHitCard.short})! ✦`);
        }
        currentDupMsg = parts.join(" • ");
      } else {
        currentDupMsg = lastSingleMsg;
      }

      saveState();
      renderPackInventory();
      renderCollection();

    const modal = document.getElementById("walkout-modal");
    const stage = document.getElementById("walkout-stage");
    const ring = document.getElementById("walkout-ring");
    const skipBtn = document.getElementById("btn-walkout-skip");

    const stageTierKey = card.tier === "primetrio" ? `primetrio-${card.theme || "msn"}` : card.tier;
    if (modal) modal.className = `walkout-backdrop bg-${stageTierKey}`;
    if (stage) stage.className = `walkout-stage glow-${stageTierKey}`;
    if (skipBtn) skipBtn.classList.remove("hidden");

    if (ring) {
      if (
        card.tier === "immortal" ||
        card.tier === "phantomduo" ||
        card.tier === "godmode" ||
        card.tier === "natprime" ||
        card.tier === "primetrio" ||
        card.tier === "wc26prime" ||
        card.tier === "worldstar" ||
        card.tier === "gold" ||
        card.tier === "platinum"
      ) {
        ring.style.borderColor =
          card.tier === "immortal"
            ? "#fef3c7"
            : card.tier === "phantomduo"
            ? "#f5d07a"
            : card.tier === "godmode"
            ? "#fef08a"
            : card.tier === "natprime"
              ? "#38bdf8"
              : card.tier === "primetrio"
                ? card.theme === "bbc"
                  ? "#fef08a"
                  : "#fb7185"
                : card.tier === "wc26prime"
                  ? "#34d399"
                  : card.tier === "worldstar"
                    ? "#c084fc"
                    : card.tier === "gold"
                      ? "#facc15"
                      : "#38bdf8";
        ring.classList.add("pulse");
      } else {
        ring.classList.remove("pulse");
      }
    }

    spawnParticles(card.tier, card.theme);

    const packBox = document.getElementById("walkout-pack-box");
    if (packBox) {
      packBox.classList.toggle("is-mystery-glitch", packType === "mystery");
      packBox.classList.toggle("is-newyear-pack", packType === "newyear");
    }
    document.getElementById("wp-tag").textContent = PACK_RATES[packType].tag;
    document.getElementById("wp-title").textContent =
      packType === "mystery" ? "???" : packType === "newyear" ? "2027" : "WALKOUT";
    document.getElementById("walkout-flag-img").src = flagUrl(card.iso, 320);
    document.getElementById("walkout-country").textContent = card.country;
    document.getElementById("walkout-pos").textContent = card.pos;
    document.getElementById("walkout-pos-thai").textContent = POS_THAI[card.pos] || card.pos;

    const clubKicker = document.getElementById("walkout-club-kicker");
    const clubEmblem = document.getElementById("walkout-club-emblem");
    const clubName = document.getElementById("walkout-club-name");

    if (card.tier === "immortal") {
      clubKicker.textContent = "WHITE MARBLE • HALL OF FAME";
      clubEmblem.innerHTML = `<div class="walkout-immortal-crest">🏛️</div>`;
      clubName.textContent = "IMMORTAL ICON";
    } else if (card.tier === "icon") {
      clubKicker.textContent = "LEGENDARY TIER";
      clubEmblem.innerHTML = `<div class="walkout-icon-crest">♛</div>`;
      clubName.textContent = "PHANTOM ICON";
    } else if (card.tier === "phantomduo") {
      clubKicker.textContent = "ROYAL RELIC • ICONIC DUO";
      clubEmblem.innerHTML = `<div class="walkout-phantomduo-crest">∞</div>`;
      clubName.textContent = "PHANTOM DUO";
    } else if (card.tier === "godmode") {
      clubKicker.textContent = "CARBON ECLIPSE ULTRA • GOD MODE";
      clubEmblem.innerHTML = `<div class="walkout-godmode-crest">👑</div>`;
      clubName.textContent = "GOD MODE • ECLIPSE";
    } else if (card.tier === "natprime") {
      clubKicker.textContent = `${card.country} • NATIONAL TEAM PRIME`;
      clubEmblem.innerHTML = `<div class="walkout-natprime-crest">🌟</div>`;
      clubName.textContent = card.primeTag || "NATIONAL PRIME";
    } else if (card.tier === "primetrio") {
      const isBbc = card.theme === "bbc";
      clubKicker.textContent = isBbc ? "REAL MADRID • UCL THREE-PEAT" : "FC BARCELONA • TREBLE 2014/15";
      clubEmblem.innerHTML = isBbc
        ? `<div class="walkout-bbc-crest">👑</div>`
        : `<div class="walkout-msn-crest">🔥</div>`;
      clubName.textContent = card.primeTag || (isBbc ? "BBC '17 PRIME" : "MSN '15 PRIME");
    } else if (card.tier === "wc26prime") {
      clubKicker.textContent = "WORLD CUP 2026 • PRIME";
      clubEmblem.innerHTML = `<div class="walkout-wc26-crest">🏆</div>`;
      clubName.textContent = "26 WC PRIME";
    } else if (card.tier === "worldstar") {
      clubKicker.textContent = "SPECIAL EDITION";
      clubEmblem.innerHTML = `<div class="walkout-ws-star">★</div>`;
      clubName.textContent = "WORLD STAR";
    } else {
      const LEAGUE_KICKERS = {
        LA_LIGA: "LA LIGA CLUB",
        LIGUE_1: "LIGUE 1 CLUB",
        BUNDESLIGA: "BUNDESLIGA CLUB",
        SERIE_A: "SERIE A CLUB",
        REST_OF_WORLD: "WORLD CLUB",
      };
      clubKicker.textContent = LEAGUE_KICKERS[card.league] || "PREMIER LEAGUE CLUB";
      clubEmblem.innerHTML = `<img src="${clubLogoUrl(card)}" alt="${card.club}" />`;
      clubName.textContent = card.club.toUpperCase();
    }

    document.body.style.overflow = "hidden";
    clearWalkoutTimers();

    const doorsEl = document.getElementById("walkout-doors");
    if (card.tier === "immortal" && doorsEl) {
      ["scene-pack", "scene-nation", "scene-position", "scene-club", "scene-reveal", "scene-batch"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.classList.add("hidden");
      });
      doorsEl.classList.remove("hidden", "is-rumble", "is-open");
      void doorsEl.offsetWidth;

      walkoutTimers.push(
        setTimeout(() => {
          doorsEl.classList.add("is-rumble");
        }, 120)
      );
      walkoutTimers.push(
        setTimeout(() => {
          doorsEl.classList.remove("is-rumble");
          doorsEl.classList.add("is-open");
          triggerFlash("immortal");
          showWalkoutScene("scene-nation");
        }, 1200)
      );
      walkoutTimers.push(setTimeout(() => showWalkoutScene("scene-position"), 2400));
      walkoutTimers.push(setTimeout(() => showWalkoutScene("scene-club"), 3500));
      walkoutTimers.push(setTimeout(() => revealFinalWalkoutCard(), 4700));
    } else {
      if (doorsEl) {
        doorsEl.classList.add("hidden");
        doorsEl.classList.remove("is-rumble", "is-open");
      }
      showWalkoutScene("scene-pack");

      walkoutTimers.push(setTimeout(() => showWalkoutScene("scene-nation"), 850));
      walkoutTimers.push(setTimeout(() => showWalkoutScene("scene-position"), 1850));
      walkoutTimers.push(setTimeout(() => showWalkoutScene("scene-club"), 2850));
      walkoutTimers.push(setTimeout(() => revealFinalWalkoutCard(), 3950));
    }
    } finally {
      isOpeningPack = false;
    }
  }

  let lastSpecialId = null;

  function openSpecialPack() {
    const specialCards = CARD_POOL.filter((c) => c.tier === "special");
    if (specialCards.length === 0) return;

    // สุ่มใบที่ยังไม่มีก่อนเสมอ (ไม่ซ้ำจนครบทั้ง 5 ใบ) ถ้าครบแล้วสุ่มไม่ให้ซ้ำใบก่อนหน้า
    const unowned = specialCards.filter((c) => !(state.collection[c.id] > 0));
    let pool = unowned.length > 0 ? unowned : specialCards.filter((c) => c.id !== lastSpecialId);
    if (pool.length === 0) pool = specialCards;
    const card = pool[Math.floor(Math.random() * pool.length)];
    lastSpecialId = card.id;

    const prevCount = state.collection[card.id] || 0;
    if (prevCount === 0) {
      state.collection[card.id] = 1;
      saveState();
      renderCollection();
    }

    currentDupMsg = "";
    currentAdminLockNote = "";
    currentWalkoutBatch = [];
    currentWalkoutCard = card;
    currentWalkoutPackType = "special";
    currentWalkoutIsNew = prevCount === 0;

    const themeRingColors = {
      gold: "#f59e0b",
      crimson: "#f43f5e",
      sapphire: "#38bdf8",
      amethyst: "#c084fc",
      pink: "#f472b6",
    };
    const themeIcons = {
      gold: "⚖️",
      crimson: "⚖️",
      sapphire: "⚖️",
      amethyst: "⚖️",
      pink: "💖",
    };

    const modal = document.getElementById("walkout-modal");
    const stage = document.getElementById("walkout-stage");
    const ring = document.getElementById("walkout-ring");
    const skipBtn = document.getElementById("btn-walkout-skip");

    const theme = card.theme || "pink";
    if (modal) modal.className = `walkout-backdrop bg-special-${theme}`;
    if (stage) stage.className = `walkout-stage glow-special-${theme}`;
    if (skipBtn) skipBtn.classList.remove("hidden");

    if (ring) {
      ring.style.borderColor = themeRingColors[theme] || "#f472b6";
      ring.classList.add("pulse");
    }

    spawnParticles("special", theme);

    const packBox = document.getElementById("walkout-pack-box");
    if (packBox) packBox.classList.remove("is-mystery-glitch", "is-newyear-pack");
    document.getElementById("wp-tag").textContent = "SPECIAL PACK";
    document.getElementById("wp-title").textContent = "SPECIAL";

    const clubKicker = document.getElementById("walkout-club-kicker");
    const clubEmblem = document.getElementById("walkout-club-emblem");
    const clubName = document.getElementById("walkout-club-name");

    clubKicker.textContent = "SPECIAL COLLECTION";
    clubEmblem.innerHTML = `<div class="walkout-special-crest">${themeIcons[card.theme] || "✨"}</div>`;
    clubName.textContent = "SPECIAL EDITION";

    document.body.style.overflow = "hidden";
    clearWalkoutTimers();
    showWalkoutScene("scene-pack");

    walkoutTimers.push(setTimeout(() => showWalkoutScene("scene-club"), 850));
    walkoutTimers.push(setTimeout(() => revealFinalWalkoutCard(), 1950));
  }

  function closeWalkoutModal() {
    clearWalkoutTimers();
    const doorsEl = document.getElementById("walkout-doors");
    if (doorsEl) {
      doorsEl.classList.add("hidden");
      doorsEl.classList.remove("is-rumble", "is-open");
    }
    const modal = document.getElementById("walkout-modal");
    if (modal) modal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  /* =========================================================
     Drop Rate Modal & Inspect Card Modal
     ========================================================= */
  function openRateModal(packType) {
    const info = PACK_RATES[packType];
    if (!info) return;
    document.getElementById("rate-modal-title").textContent = info.title;
    document.getElementById("rate-modal-body").innerHTML = info.odds
      .map(
        (o) => `
          <div class="rate-row"><span style="color:${o.color};">${o.label}</span><span>${o.pct}%</span></div>
          <div class="rate-track"><div class="rate-fill" style="width:${Math.max(o.pct, 2)}%;background:${o.color};"></div></div>
        `
      )
      .join("");
    document.getElementById("rate-modal").classList.remove("hidden");
  }

  let currentInspectCardId = null;

  function openInspectModal(cardId) {
    const card = CARD_POOL.find((c) => c.id === cardId);
    if (!card) return;
    const count = state.collection[card.id] || 0;
    const adminMode = isAdminSession();
    if (count <= 0 && !adminMode) return;
    currentInspectCardId = card.id;
    document.getElementById("inspect-card-mount").innerHTML = buildHexCardHTML(card, { ownedCount: count });
    const countNote = count > 0 ? `สะสมแล้ว x${count}` : "โหมดแอดมิน • ยังไม่ได้สุ่ม";
    document.getElementById("inspect-meta").textContent = card.fullArt
      ? count > 0
        ? "SPECIAL EDITION • คอลเลกชันพิเศษ"
        : "SPECIAL EDITION • คอลเลกชันพิเศษ (โหมดแอดมิน • ยังไม่ได้สุ่ม)"
      : `${card.name} • ${card.club} • OVR ${card.ovr} (${countNote})`;
    const serialTray = document.getElementById("inspect-serial-tray");
    if (serialTray) {
      if (card.tier === "immortal") {
        const sState = getImmortalSerialState(card.id);
        const gEntry = getGlobalImmortalEntry(card.id);
        const globalOwner = gEntry.oneOfOne;
        const freeGlobalNums = getGlobalRemainingSerialNums(card.id);
        const mySlot = isRealVipSession() ? Number(cloudSession.slot) : -1;
        const chips = [];
        if (sState.oneOfOne) {
          chips.push(`<span class="imm-serial-chip is-oneofone" title="คุณเป็นเจ้าของ 1/1 ใบเดียวในระบบ">✦ 1/1 ✦</span>`);
        } else if (globalOwner) {
          chips.push(`<span class="imm-serial-chip is-claimed-other" title="มีเจ้าของแล้วทั้งระบบ">🔒 1/1 (${globalOwner.displayName || "VIP"})</span>`);
        }
        for (let n = 1; n <= IMMORTAL_MAX_SERIAL; n++) {
          const numOwner = gEntry.nums[String(n)];
          const ownedByMe = sState.nums.includes(n);
          const takenByOther = Boolean(numOwner && (isAdminSession() || numOwner.slot !== mySlot));
          if (ownedByMe) {
            chips.push(`<span class="imm-serial-chip is-owned" title="ของคุณ">${n}/${IMMORTAL_MAX_SERIAL}</span>`);
          } else if (takenByOther) {
            chips.push(`<span class="imm-serial-chip is-claimed-other" title="ออกแล้วโดย ${numOwner.displayName || "VIP"}">🔒 ${n}/${IMMORTAL_MAX_SERIAL}</span>`);
          } else {
            chips.push(`<span class="imm-serial-chip" title="ยังว่างอยู่">${n}/${IMMORTAL_MAX_SERIAL}</span>`);
          }
        }
        const availNote =
          freeGlobalNums.length === 0
            ? `🔒 SOLD OUT (ออกครบ 7/7 ทั้งระบบแล้ว)`
            : `เหลือว่างทั้งระบบ ${freeGlobalNums.length}/${IMMORTAL_MAX_SERIAL}`;
        const adminNote = isAdminSession() ? ` • 🛡️ โหมดทดสอบ ADMIN (ไม่ตัดโควตาจริง)` : "";
        let statusLine = "";
        if (sState.oneOfOne) {
          statusLine = `✦ คุณเป็นเจ้าของ 1/1 ใบเดียวในระบบ! • ${availNote}${adminNote}`;
        } else if (globalOwner) {
          statusLine = `🔒 1/1 ออกแล้วโดย ${globalOwner.displayName || "VIP"} • ${availNote}${adminNote}`;
        } else if (canRollOneOfOne()) {
          statusLine = `${availNote} • ✦ 1/1 ยังว่าง (เฉพาะ VIP #01 & #02)`;
        } else {
          statusLine = `${availNote}${adminNote}`;
        }
        serialTray.innerHTML = `<div class="imm-serial-tray-label">${statusLine}</div><div class="imm-serial-chips">${chips.join("")}</div>`;
        serialTray.classList.remove("hidden");
      } else {
        serialTray.innerHTML = "";
        serialTray.classList.add("hidden");
      }
    }
    const lockThisBtn = document.getElementById("btn-admin-lock-this");
    if (lockThisBtn) {
      const showLock = adminMode && card.tier !== "special";
      lockThisBtn.classList.toggle("hidden", !showLock);
      if (showLock) {
        const isLockedHere = adminLockConfig.cardId === card.id;
        lockThisBtn.textContent = isLockedHere ? "🔓 ปลดล็อคใบนี้" : "🎯 ล็อคเปิดใบนี้";
      }
    }
    const removeBtn = document.getElementById("btn-admin-remove-card");
    if (removeBtn) removeBtn.classList.toggle("hidden", !(adminMode && count > 0));
    document.getElementById("inspect-modal").classList.remove("hidden");
  }

  /* =========================================================
     Collection Binder Rendering
     ========================================================= */
  function renderCollection() {
    const grid = document.getElementById("collection-grid");
    if (!grid) return;

    const totalCards = CARD_POOL.length;
    const ownedUnique = CARD_POOL.filter((c) => (state.collection[c.id] || 0) > 0).length;
    const pct = Math.round((ownedUnique / totalCards) * 100);

    const countLbl = document.getElementById("collection-count-label");
    const pctLbl = document.getElementById("collection-percent-label");
    const fill = document.getElementById("collection-progress-fill");

    if (countLbl) countLbl.textContent = `สะสมแล้ว ${ownedUnique} / ${totalCards} ใบ`;
    if (pctLbl) pctLbl.textContent = `${pct}%`;
    if (fill) fill.style.width = `${pct}%`;

    const filtered = CARD_POOL.filter((card) => {
      if (activeTierFilter !== "all" && card.tier !== activeTierFilter) return false;
      if (activeClubFilter !== "all") {
        if (activeClubFilter.startsWith("LEAGUE:")) {
          if (card.league !== activeClubFilter.slice(7)) return false;
        } else if (card.club !== activeClubFilter) {
          return false;
        }
      }
      if (onlyOwnedFilter && !(state.collection[card.id] > 0)) return false;
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="predictor-loading">ยังไม่มีการ์ดที่ตรงกับเงื่อนไขที่เลือก ลองสุ่มการ์ดเพื่อสะสมเพิ่ม!</div>`;
      return;
    }

    const adminMode = isAdminSession();
    grid.innerHTML = filtered
      .map((card) => {
        const count = state.collection[card.id] || 0;
        return buildHexCardHTML(card, {
          ownedCount: count,
          locked: !adminMode && count === 0,
          extraClass: adminMode && count === 0 ? "is-admin-preview" : "",
          allowInspect: true,
        });
      })
      .join("");
  }

  /* =========================================================
     ESPN Live API Premier League Match Predictor
     ========================================================= */
  function formatYMD(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return `${y}${m}${d}`;
  }

  function formatThaiMatchDate(isoStr) {
    if (!isoStr) return "-";
    try {
      const d = new Date(isoStr);
      const datePart = new Intl.DateTimeFormat("th-TH", {
        timeZone: "Asia/Bangkok",
        weekday: "short",
        day: "numeric",
        month: "short",
      }).format(d);
      const timePart = new Intl.DateTimeFormat("th-TH", {
        timeZone: "Asia/Bangkok",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(d);
      return `${datePart} • ${timePart} น.`;
    } catch {
      return "-";
    }
  }

  function getMatchRewardTier(homeId, awayId) {
    const count = (BIG_SIX_IDS.has(String(homeId)) ? 1 : 0) + (BIG_SIX_IDS.has(String(awayId)) ? 1 : 0);
    if (count === 2) return { tier: "gold", label: "Gold Pack" };
    if (count === 1) return { tier: "platinum", label: "Platinum Pack" };
    return { tier: "silver", label: "Silver Pack" };
  }

  function parseEspnEvents(events) {
    const seen = new Set();
    const list = [];

    (events || []).forEach((ev) => {
      if (!ev || !ev.id || seen.has(ev.id)) return;
      const comp = ev.competitions && ev.competitions[0];
      if (!comp || !comp.competitors || comp.competitors.length < 2) return;

      const home = comp.competitors.find((c) => c.homeAway === "home") || comp.competitors[0];
      const away = comp.competitors.find((c) => c.homeAway === "away") || comp.competitors[1];
      if (!home || !away) return;

      seen.add(ev.id);

      const statusType = (comp.status && comp.status.type) || (ev.status && ev.status.type) || {};
      const matchState = statusType.state || "pre";
      const statusDetail = statusType.shortDetail || statusType.description || "";

      const homeScore = home.score !== undefined ? Number(home.score) : null;
      const awayScore = away.score !== undefined ? Number(away.score) : null;
      let actualOutcome = null;
      if (matchState === "post" && homeScore !== null && awayScore !== null) {
        if (homeScore > awayScore) actualOutcome = "home";
        else if (awayScore > homeScore) actualOutcome = "away";
        else actualOutcome = "draw";
      }

      const homeId = String(home.team.id);
      const awayId = String(away.team.id);
      const reward = getMatchRewardTier(homeId, awayId);
      const isManCity = homeId === MANCITY_ID || awayId === MANCITY_ID;
      const manCityWon =
        matchState === "post" &&
        ((homeId === MANCITY_ID && actualOutcome === "home") ||
          (awayId === MANCITY_ID && actualOutcome === "away"));

      list.push({
        id: String(ev.id),
        date: ev.date,
        venue: (comp.venue && comp.venue.fullName) || "Premier League",
        state: matchState,
        statusDetail,
        actualOutcome,
        isManCity,
        manCityWon,
        rewardTier: reward.tier,
        rewardLabel: reward.label,
        home: {
          id: homeId,
          name: home.team.shortDisplayName || home.team.displayName,
          logo: home.team.logo || `https://a.espncdn.com/i/teamlogos/soccer/500/${homeId}.png`,
          score: homeScore,
        },
        away: {
          id: awayId,
          name: away.team.shortDisplayName || away.team.displayName,
          logo: away.team.logo || `https://a.espncdn.com/i/teamlogos/soccer/500/${awayId}.png`,
          score: awayScore,
        },
      });
    });

    list.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    return list;
  }

  async function fetchPremierLeagueMatches() {
    const grid = document.getElementById("predictor-grid");
    if (grid) {
      grid.innerHTML = `<div class="predictor-loading"><span class="hero-skel-dot"></span><span>กำลังดึงตารางแข่งพรีเมียร์ลีกจาก ESPN API...</span></div>`;
    }

    const now = new Date();
    const fromDate = new Date(now.getTime() - 7 * 86400000);
    const toDate = new Date(now.getTime() + 21 * 86400000);
    const rangeParam = `${formatYMD(fromDate)}-${formatYMD(toDate)}`;

    const urls = [
      "https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard",
      `https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard?dates=${rangeParam}`,
    ];

    let combinedEvents = [];
    for (const url of urls) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const data = await res.json();
        if (Array.isArray(data.events) && data.events.length > 0) {
          combinedEvents = combinedEvents.concat(data.events);
        }
      } catch {
        // continue fallback
      }
    }

    matchesCache = parseEspnEvents(combinedEvents);
    evaluateFinishedPredictions();
    renderPredictorMatches();
  }

  function evaluateFinishedPredictions() {
    const newlyRewarded = [];
    const cityWinRewards = [];
    let stateChanged = false;

    if (!state.cityWinClaimed) state.cityWinClaimed = {};

    matchesCache.forEach((m) => {
      // โบนัสพิเศษ: ทุกนัดที่ Man City แข่งแล้วชนะ รับ Gold Pack ฟรี 1 ใบอัตโนมัติ
      if (m.isManCity && m.manCityWon && !state.cityWinClaimed[m.id]) {
        state.packs.gold = (state.packs.gold || 0) + 1;
        state.cityWinClaimed[m.id] = true;
        stateChanged = true;
        cityWinRewards.push(`${m.home.name} ${m.home.score}-${m.away.score} ${m.away.name}`);
      }

      const pred = state.predictions[m.id];
      if (!pred || pred.rewarded) return;
      if (m.state === "post" && m.actualOutcome) {
        if (pred.pick === m.actualOutcome) {
          state.packs[m.rewardTier] = (state.packs[m.rewardTier] || 0) + 1;
          pred.rewarded = true;
          stateChanged = true;
          newlyRewarded.push(`${m.home.name} vs ${m.away.name} (+1 ${m.rewardLabel})`);
        } else {
          pred.rewarded = true;
          stateChanged = true;
        }
      }
    });

    if (stateChanged) {
      saveState();
      renderPackInventory();
    }

    if (cityWinRewards.length > 0) {
      showToast(`🩵 Man City ชนะ! รับฟรี +${cityWinRewards.length} Gold Pack (${cityWinRewards.join(", ")})`);
    }
    if (newlyRewarded.length > 0) {
      showToast(`🎉 ทายผลถูก! ได้รับรางวัล: ${newlyRewarded.join(", ")}`);
    }
  }

  function handlePick(matchId, pickValue) {
    const match = matchesCache.find((m) => m.id === matchId);
    if (!match) return;
    if (match.state !== "pre") {
      showToast("คู่นี้เริ่มแข่งไปแล้ว ไม่สามารถเปลี่ยนคำทายได้");
      return;
    }

    state.predictions[matchId] = {
      pick: pickValue,
      rewardTier: match.rewardTier,
      rewarded: false,
    };
    saveState();
    renderPredictorMatches();

    const pickText =
      pickValue === "home" ? match.home.name : pickValue === "away" ? match.away.name : "เสมอ";
    showToast(`บันทึกคำทาย: ${pickText} (ทายถูกรับ ${match.rewardLabel})`);
  }

  function renderPredictorMatches() {
    const grid = document.getElementById("predictor-grid");
    if (!grid) return;

    let totalPicked = 0;
    let totalCorrect = 0;
    matchesCache.forEach((m) => {
      const p = state.predictions[m.id];
      if (p) {
        totalPicked += 1;
        if (m.state === "post" && m.actualOutcome && p.pick === m.actualOutcome) {
          totalCorrect += 1;
        }
      }
    });

    const summaryBadge = document.getElementById("pred-summary-badge");
    if (summaryBadge) {
      summaryBadge.textContent = `ทายแล้ว ${totalPicked} คู่ • ถูก ${totalCorrect} คู่`;
    }

    const filtered = matchesCache.filter((m) => {
      if (activeMatchFilter === "upcoming") return m.state === "pre";
      if (activeMatchFilter === "live") return m.state === "in";
      if (activeMatchFilter === "finished") return m.state === "post";
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="predictor-loading">ยังไม่มีแมตช์ในหมวดหมู่นี้ช่วงเวลาปัจจุบัน</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((m) => {
        const pred = state.predictions[m.id];
        const locked = m.state !== "pre";
        const isLive = m.state === "in";
        const isPost = m.state === "post";

        const scoreBar =
          isLive || isPost
            ? `<div class="pred-score-strip ${isLive ? "is-live" : ""}">
                <span>${m.home.score ?? 0}</span>
                <span>-</span>
                <span>${m.away.score ?? 0}</span>
                <span style="font-size:0.76rem;font-weight:600;margin-left:6px;">${m.statusDetail}</span>
              </div>`
            : "";

        function btnClass(side) {
          const classes = ["pick-btn"];
          if (pred && pred.pick === side) {
            classes.push("selected");
            if (isPost && m.actualOutcome) {
              classes.push(m.actualOutcome === side ? "is-correct" : "is-wrong");
            }
          }
          return classes.join(" ");
        }

        let footerStatus = `<span class="pred-result-tag pending">เลือกทีมที่คิดว่าจะชนะหรือเสมอ</span>`;
        if (pred) {
          if (isPost && m.actualOutcome) {
            footerStatus =
              pred.pick === m.actualOutcome
                ? `<span class="pred-result-tag win">✅ ทายถูก! ได้รับ ${m.rewardLabel} แล้ว</span>`
                : `<span class="pred-result-tag lose">❌ ทายผิด</span>`;
          } else if (isLive) {
            footerStatus = `<span class="pred-result-tag pending">🔴 กำลังแข่งขัน (ล็อกคำทายแล้ว)</span>`;
          } else {
            footerStatus = `<span class="pred-result-tag pending">✔ บันทึกคำทายแล้ว (เปลี่ยนได้ก่อนแข่ง)</span>`;
          }
        } else if (locked) {
          footerStatus = `<span class="pred-result-tag">ปิดรับทายผลแล้ว</span>`;
        }

        let cityBonusBar = "";
        if (m.isManCity) {
          if (m.manCityWon) {
            cityBonusBar = `<div class="pred-city-bonus is-won">🩵 Man City ชนะ! รับโบนัส +1 Gold Pack แล้ว</div>`;
          } else if (isPost) {
            cityBonusBar = `<div class="pred-city-bonus is-missed">🩵 โบนัสแมนซิชนะ +1 Gold Pack (นัดนี้ไม่ชนะ)</div>`;
          } else {
            cityBonusBar = `<div class="pred-city-bonus">🩵 พิเศษ! นัดนี้ Man City ชนะ รับฟรีทันที +1 Gold Pack</div>`;
          }
        }

        return `
          <article class="pred-card tier-${m.rewardTier}">
            <div class="pred-top-row">
              <span class="pred-reward-badge ${m.rewardTier}">
                ทายผลเพื่อรับรางวัล • ${m.rewardLabel}
              </span>
              <span class="pred-time-meta">${formatThaiMatchDate(m.date)}</span>
            </div>

            ${cityBonusBar}
            ${scoreBar}

            <div class="pred-pick-grid">
              <button
                type="button"
                class="${btnClass("home")}"
                data-pick-match="${m.id}"
                data-pick-val="home"
                ${locked ? "disabled" : ""}
              >
                <img class="pick-logo" src="${m.home.logo}" alt="${m.home.name}" loading="lazy" />
                <span class="pick-team-name">${m.home.name}</span>
              </button>

              <button
                type="button"
                class="${btnClass("draw")}"
                data-pick-match="${m.id}"
                data-pick-val="draw"
                ${locked ? "disabled" : ""}
              >
                <span class="pick-draw-label">เสมอ</span>
                <span class="pick-draw-sub">DRAW</span>
              </button>

              <button
                type="button"
                class="${btnClass("away")}"
                data-pick-match="${m.id}"
                data-pick-val="away"
                ${locked ? "disabled" : ""}
              >
                <img class="pick-logo" src="${m.away.logo}" alt="${m.away.name}" loading="lazy" />
                <span class="pick-team-name">${m.away.name}</span>
              </button>
            </div>

            <div class="pred-footer">
              <span>${m.venue}</span>
              ${footerStatus}
            </div>
          </article>
        `;
      })
      .join("");
  }

  /* =========================================================
     Event Bindings & Init
     ========================================================= */
  function bindEvents() {
    const heroDailyBtn = document.getElementById("btn-hero-open-daily");
    if (heroDailyBtn) heroDailyBtn.addEventListener("click", claimDailyBundle);

    const specialPackBtn = document.getElementById("btn-open-special-pack");
    if (specialPackBtn) specialPackBtn.addEventListener("click", openSpecialPack);

    document.querySelectorAll("[data-open-pack]").forEach((btn) => {
      btn.addEventListener("click", () => openPack(btn.getAttribute("data-open-pack"), 1));
    });

    document.querySelectorAll("[data-open-all]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.getAttribute("data-open-all");
        const qty = isAdminSession() ? 10 : getPackCount(type);
        if (qty >= 2) openPack(type, qty);
        else if (qty === 1) openPack(type, 1);
      });
    });

    const mysteryAllBtn = document.getElementById("btn-open-all-mystery");
    if (mysteryAllBtn) {
      mysteryAllBtn.addEventListener("click", () => {
        const qty = isAdminSession() ? 10 : getPackCount("mystery");
        if (qty >= 2) openPack("mystery", qty);
        else if (qty === 1) openPack("mystery", 1);
      });
    }

    const newyearPackBtn = document.getElementById("btn-open-newyear-pack");
    if (newyearPackBtn) {
      newyearPackBtn.addEventListener("click", () => openPack("newyear", 1));
    }

    const newyearAllBtn = document.getElementById("btn-open-all-newyear");
    if (newyearAllBtn) {
      newyearAllBtn.addEventListener("click", () => {
        const qty = isAdminSession() ? 10 : getPackCount("newyear");
        if (qty >= 2) openPack("newyear", qty);
        else if (qty === 1) openPack("newyear", 1);
      });
    }

    document.querySelectorAll("[data-rate-modal]").forEach((btn) => {
      btn.addEventListener("click", () => openRateModal(btn.getAttribute("data-rate-modal")));
    });

    const rateModal = document.getElementById("rate-modal");
    const closeRateBtn = document.getElementById("btn-close-rate");
    if (closeRateBtn) closeRateBtn.addEventListener("click", () => rateModal.classList.add("hidden"));
    if (rateModal) {
      rateModal.addEventListener("click", (e) => {
        if (e.target === rateModal) rateModal.classList.add("hidden");
      });
    }

    const inspectModal = document.getElementById("inspect-modal");
    const closeInspectBtn = document.getElementById("btn-close-inspect");
    if (closeInspectBtn) closeInspectBtn.addEventListener("click", () => inspectModal.classList.add("hidden"));
    if (inspectModal) {
      inspectModal.addEventListener("click", (e) => {
        if (e.target === inspectModal) inspectModal.classList.add("hidden");
      });
    }

    const skipBtn = document.getElementById("btn-walkout-skip");
    if (skipBtn) skipBtn.addEventListener("click", revealFinalWalkoutCard);

    const closeBtn = document.getElementById("btn-walkout-close");
    if (closeBtn) closeBtn.addEventListener("click", closeWalkoutModal);

    const againBtn = document.getElementById("btn-walkout-again");
    if (againBtn) {
      againBtn.addEventListener("click", () => {
        if (currentWalkoutPackType === "special") {
          openSpecialPack();
        } else if (currentWalkoutPackType && (isAdminSession() || getPackCount(currentWalkoutPackType) > 0)) {
          openPack(currentWalkoutPackType, 1);
        } else {
          closeWalkoutModal();
        }
      });
    }

    const walkoutOpenAllBtn = document.getElementById("btn-walkout-open-all");
    if (walkoutOpenAllBtn) {
      walkoutOpenAllBtn.addEventListener("click", () => {
        if (!currentWalkoutPackType || currentWalkoutPackType === "special") return;
        const qty = isAdminSession() ? 10 : getPackCount(currentWalkoutPackType);
        if (qty >= 2) openPack(currentWalkoutPackType, qty);
        else if (qty === 1) openPack(currentWalkoutPackType, 1);
      });
    }

    const walkoutOthersBtn = document.getElementById("btn-walkout-others");
    if (walkoutOthersBtn) {
      walkoutOthersBtn.addEventListener("click", renderBatchGridScene);
    }

    const batchBackBtn = document.getElementById("btn-batch-back-best");
    if (batchBackBtn) {
      batchBackBtn.addEventListener("click", () => showWalkoutScene("scene-reveal"));
    }

    const batchCloseBtn = document.getElementById("btn-batch-close");
    if (batchCloseBtn) {
      batchCloseBtn.addEventListener("click", closeWalkoutModal);
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeWalkoutModal();
        if (rateModal) rateModal.classList.add("hidden");
        if (inspectModal) inspectModal.classList.add("hidden");
      }
    });

    const predGrid = document.getElementById("predictor-grid");
    if (predGrid) {
      predGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-pick-match]");
        if (!btn || btn.disabled) return;
        handlePick(btn.getAttribute("data-pick-match"), btn.getAttribute("data-pick-val"));
      });
    }

    const predFilterBar = document.getElementById("predictor-filter-bar");
    if (predFilterBar) {
      predFilterBar.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-match-filter]");
        if (!btn) return;
        activeMatchFilter = btn.getAttribute("data-match-filter");
        predFilterBar.querySelectorAll(".filter-pill").forEach((el) => el.classList.remove("active"));
        btn.classList.add("active");
        renderPredictorMatches();
      });
    }

    const refreshBtn = document.getElementById("btn-refresh-matches");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        fetchPremierLeagueMatches();
        showToast("กำลังอัปเดตตารางแข่งและผลบอลล่าสุด...");
      });
    }

    const tierBar = document.getElementById("tier-filter-pills");
    if (tierBar) {
      tierBar.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-tier]");
        if (!btn) return;
        activeTierFilter = btn.getAttribute("data-tier");
        tierBar.querySelectorAll(".filter-pill").forEach((el) => el.classList.remove("active"));
        btn.classList.add("active");
        renderCollection();
      });
    }

    const clubSelect = document.getElementById("club-filter-select");
    if (clubSelect) {
      clubSelect.addEventListener("change", (e) => {
        activeClubFilter = e.target.value;
        renderCollection();
      });
    }

    const ownedToggle = document.getElementById("only-owned-toggle");
    if (ownedToggle) {
      ownedToggle.addEventListener("change", (e) => {
        onlyOwnedFilter = e.target.checked;
        renderCollection();
      });
    }

    const colGrid = document.getElementById("collection-grid");
    if (colGrid) {
      colGrid.addEventListener("click", (e) => {
        const cardEl = e.target.closest("[data-inspect-card]");
        if (!cardEl) return;
        openInspectModal(cardEl.getAttribute("data-inspect-card"));
      });
    }

    // Cloud Account Modal Events
    const accountBtn = document.getElementById("btn-cloud-account");
    if (accountBtn) accountBtn.addEventListener("click", openAccountModal);

    const closeAccBtn = document.getElementById("btn-close-account");
    if (closeAccBtn) closeAccBtn.addEventListener("click", closeAccountModal);

    const accModal = document.getElementById("account-modal");
    if (accModal) {
      accModal.addEventListener("click", (e) => {
        if (e.target === accModal) closeAccountModal();
      });
    }

    const loginForm = document.getElementById("cloud-login-form");
    if (loginForm) loginForm.addEventListener("submit", handleCloudLogin);

    const profileForm = document.getElementById("cloud-profile-form");
    if (profileForm) profileForm.addEventListener("submit", handleCloudSaveProfile);

    const syncNowBtn = document.getElementById("btn-cloud-sync-now");
    if (syncNowBtn) syncNowBtn.addEventListener("click", () => pushStateToCloud(true));

    const logoutBtn = document.getElementById("btn-cloud-logout");
    if (logoutBtn) logoutBtn.addEventListener("click", handleCloudLogout);

    const mysteryPackBtn = document.getElementById("btn-open-mystery-pack");
    if (mysteryPackBtn) mysteryPackBtn.addEventListener("click", () => openPack("mystery"));

    // Admin Test Tool Events (ทำงานเฉพาะเมื่อล็อกอินด้วยบัญชี ADMIN เท่านั้น)
    const adminClearCardsBtn = document.getElementById("btn-admin-clear-cards");
    if (adminClearCardsBtn) {
      adminClearCardsBtn.addEventListener("click", () => {
        if (!isAdminSession()) return;
        state.collection = {};
        state.dupPoints = 0;
        saveState();
        renderPackInventory();
        renderCollection();
        showToast("🛡️ [ADMIN] รีการ์ดทั้งหมดเรียบร้อย (สมุดสะสม 0 ใบ พร้อมสุ่มใหม่!)");
      });
    }

    const adminRemoveCardBtn = document.getElementById("btn-admin-remove-card");
    if (adminRemoveCardBtn) {
      adminRemoveCardBtn.addEventListener("click", () => {
        if (!isAdminSession() || !currentInspectCardId) return;
        const card = CARD_POOL.find((c) => c.id === currentInspectCardId);
        delete state.collection[currentInspectCardId];
        if (state.cityWinClaimed) {
          delete state.cityWinClaimed[`imm_s_${currentInspectCardId}`];
          delete state.cityWinClaimed[`imm_1of1_${currentInspectCardId}`];
        }
        currentInspectCardId = null;
        saveState();
        renderCollection();
        document.getElementById("inspect-modal").classList.add("hidden");
        showToast(`🛡️ [ADMIN] รีการ์ด ${card ? card.name : ""} ออกจากสมุดสะสมแล้ว`);
      });
    }

    const adminResetDailyBtn = document.getElementById("btn-admin-reset-daily");
    if (adminResetDailyBtn) {
      adminResetDailyBtn.addEventListener("click", () => {
        if (!isAdminSession()) return;
        state.dailyClaimedDate = "";
        if (state.guess) {
          state.guess.dailyDate = "";
          state.guess.dailyWon = false;
          state.guess.dailyReward = "";
        }
        saveState();
        renderPackInventory();
        window.dispatchEvent(new CustomEvent("plhub:state-changed"));
        showToast("🛡️ [ADMIN] รีเซ็ตสิทธิ์รับแพ็คฟรี & ทายนักเตะประจำวันแล้ว!");
      });
    }

    const adminLockThisBtn = document.getElementById("btn-admin-lock-this");
    if (adminLockThisBtn) {
      adminLockThisBtn.addEventListener("click", () => {
        if (!isAdminSession() || !currentInspectCardId) return;
        const card = CARD_POOL.find((c) => c.id === currentInspectCardId);
        if (!card) return;
        if (adminLockConfig.cardId === card.id) {
          setAdminLockCard("", true);
          adminLockThisBtn.textContent = "🎯 ล็อคเปิดใบนี้";
        } else {
          adminLockConfig.activeTier = card.tier;
          setAdminLockCard(card.id, true);
          adminLockThisBtn.textContent = "🔓 ปลดล็อคใบนี้";
          document.getElementById("inspect-modal").classList.add("hidden");
        }
      });
    }

    // Populate Vault Admin Force-Pull Card Select
    const avlSelect = document.getElementById("avl-card-select");
    if (avlSelect) {
      const tierGroups = [
        { tier: "immortal", label: "🏛️ IMMORTAL ICON (110)" },
        { tier: "icon", label: "♛ PHANTOM ICON (107-109)" },
        { tier: "phantomduo", label: "⚡ PHANTOM DUO (104-105)" },
        { tier: "godmode", label: "👑 GOD MODE • ECLIPSE (100-102)" },
        { tier: "natprime", label: "🌟 NATIONAL PRIME (96-99)" },
        { tier: "primetrio", label: "🔥 MSN & BBC PRIME (96-98)" },
        { tier: "wc26prime", label: "🏆 26 WC PRIME (94-96)" },
        { tier: "worldstar", label: "★ WORLD STAR (93-94)" },
        { tier: "gold", label: "Gold (90-92)" },
        { tier: "platinum", label: "Platinum (84-89)" },
        { tier: "silver", label: "Silver (78-83)" },
        { tier: "bronze", label: "Bronze (68-77)" },
      ];
      tierGroups.forEach((grp) => {
        const list = CARD_POOL.filter((c) => c.tier === grp.tier);
        if (!list.length) return;
        const og = document.createElement("optgroup");
        og.label = grp.label;
        list.forEach((c) => {
          const opt = document.createElement("option");
          opt.value = c.id;
          opt.textContent = `${c.ovr} ${c.pos} • ${c.name}`;
          og.appendChild(opt);
        });
        avlSelect.appendChild(og);
      });
      avlSelect.addEventListener("change", () => {
        if (!isAdminSession()) {
          avlSelect.value = "";
          return;
        }
        setAdminLockCard(avlSelect.value || "", true);
      });
    }

    const avlTierPills = document.getElementById("avl-tier-pills");
    if (avlTierPills) {
      avlTierPills.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-avl-tier]");
        if (!btn) return;
        adminLockConfig.activeTier = btn.getAttribute("data-avl-tier") || "immortal";
        adminLockConfig.searchQuery = "";
        const searchInput = document.getElementById("avl-search-input");
        const clearSearchBtn = document.getElementById("btn-avl-search-clear");
        if (searchInput) searchInput.value = "";
        if (clearSearchBtn) clearSearchBtn.classList.add("hidden");
        renderAdminLockBar();
      });
    }

    const avlSearchInput = document.getElementById("avl-search-input");
    const avlSearchClear = document.getElementById("btn-avl-search-clear");
    if (avlSearchInput) {
      avlSearchInput.addEventListener("input", () => {
        adminLockConfig.searchQuery = avlSearchInput.value || "";
        if (avlSearchClear) avlSearchClear.classList.toggle("hidden", !adminLockConfig.searchQuery.trim());
        renderAdminLockChips();
      });
    }
    if (avlSearchClear) {
      avlSearchClear.addEventListener("click", () => {
        adminLockConfig.searchQuery = "";
        if (avlSearchInput) {
          avlSearchInput.value = "";
          avlSearchInput.focus();
        }
        avlSearchClear.classList.add("hidden");
        renderAdminLockChips();
      });
    }

    const avlChipsGrid = document.getElementById("avl-chips-grid");
    if (avlChipsGrid) {
      avlChipsGrid.addEventListener("click", (e) => {
        const chip = e.target.closest("[data-avl-pick]");
        if (!chip || !isAdminSession()) return;
        const pickedId = chip.getAttribute("data-avl-pick");
        if (adminLockConfig.cardId === pickedId) {
          setAdminLockCard("", true);
        } else {
          setAdminLockCard(pickedId, true);
        }
      });
    }

    function updateTriggerAt(val) {
      const n = Math.max(1, Math.min(99, parseInt(val, 10) || 1));
      adminLockConfig.triggerAt = n;
      adminLockConfig.pullsSinceLock = 0;
      adminLockConfig.triggeredCount = 0;
      renderAdminLockBar();
    }

    function updateRepeatCount(val) {
      const parsed = parseInt(val, 10);
      const n = Number.isNaN(parsed) ? 1 : Math.max(0, Math.min(99, parsed));
      adminLockConfig.repeatCount = n;
      adminLockConfig.triggeredCount = 0;
      renderAdminLockBar();
    }

    const avlTriggerInput = document.getElementById("avl-trigger-input");
    if (avlTriggerInput) {
      avlTriggerInput.addEventListener("change", () => updateTriggerAt(avlTriggerInput.value));
    }
    document.getElementById("btn-avl-trigger-minus")?.addEventListener("click", () => {
      updateTriggerAt((adminLockConfig.triggerAt || 1) - 1);
    });
    document.getElementById("btn-avl-trigger-plus")?.addEventListener("click", () => {
      updateTriggerAt((adminLockConfig.triggerAt || 1) + 1);
    });
    document.getElementById("avl-trigger-presets")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-trigger-val]");
      if (!btn) return;
      updateTriggerAt(btn.getAttribute("data-trigger-val"));
    });

    const avlRepeatInput = document.getElementById("avl-repeat-input");
    if (avlRepeatInput) {
      avlRepeatInput.addEventListener("focus", () => {
        if (adminLockConfig.repeatCount === 0) {
          avlRepeatInput.type = "number";
          avlRepeatInput.value = "1";
          avlRepeatInput.classList.remove("is-infinite");
        }
      });
      avlRepeatInput.addEventListener("change", () => updateRepeatCount(avlRepeatInput.value));
      avlRepeatInput.addEventListener("blur", () => renderAdminLockBar());
    }
    document.getElementById("btn-avl-repeat-minus")?.addEventListener("click", () => {
      const cur = adminLockConfig.repeatCount === 0 ? 7 : adminLockConfig.repeatCount;
      updateRepeatCount(Math.max(1, cur - 1));
    });
    document.getElementById("btn-avl-repeat-plus")?.addEventListener("click", () => {
      const cur = adminLockConfig.repeatCount === 0 ? 0 : adminLockConfig.repeatCount;
      updateRepeatCount(cur + 1);
    });
    document.getElementById("avl-repeat-presets")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-repeat-val]");
      if (!btn) return;
      updateRepeatCount(btn.getAttribute("data-repeat-val"));
    });

    const avlToggleBtn = document.getElementById("btn-avl-toggle");
    if (avlToggleBtn) {
      avlToggleBtn.addEventListener("click", () => {
        const bar = document.getElementById("admin-vault-lock-bar");
        if (!bar) return;
        const collapsed = bar.classList.toggle("is-collapsed");
        avlToggleBtn.setAttribute("aria-expanded", String(!collapsed));
        avlToggleBtn.textContent = collapsed ? "กางออก ▼" : "พับเก็บ ▲";
      });
    }

    document.getElementById("btn-avl-open-now")?.addEventListener("click", () => {
      if (!isAdminSession()) return;
      openPack("gold");
    });

    document.getElementById("btn-avl-reset-count")?.addEventListener("click", () => {
      if (!isAdminSession()) return;
      adminLockConfig.pullsSinceLock = 0;
      adminLockConfig.triggeredCount = 0;
      renderAdminLockBar();
      showToast("🔄 [ADMIN] รีเซ็ตตัวนับจำนวนครั้งกลับเป็น 0 แล้ว");
    });

    document.getElementById("btn-avl-clear-lock")?.addEventListener("click", () => setAdminLockCard("", true));
    document.getElementById("btn-avl-quick-unlock")?.addEventListener("click", () => setAdminLockCard("", true));

    document.getElementById("btn-admin-jump-lock")?.addEventListener("click", () => {
      closeAccountModal();
      const bar = document.getElementById("admin-vault-lock-bar");
      if (bar) {
        bar.classList.remove("is-collapsed");
        if (avlToggleBtn) {
          avlToggleBtn.setAttribute("aria-expanded", "true");
          avlToggleBtn.textContent = "พับเก็บ ▲";
        }
        bar.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });

    const adminUnlockAllBtn = document.getElementById("btn-admin-unlock-all");
    if (adminUnlockAllBtn) {
      adminUnlockAllBtn.addEventListener("click", () => {
        if (!isAdminSession()) return;
        CARD_POOL.forEach((c) => {
          if (!(state.collection[c.id] > 0)) state.collection[c.id] = 1;
        });
        saveState();
        renderCollection();
        showToast(`🛡️ [ADMIN] ปลดล็อกการ์ดครบทั้งหมด ${CARD_POOL.length} ใบแล้ว!`);
      });
    }

    const adminResetAllBtn = document.getElementById("btn-admin-reset-all");
    if (adminResetAllBtn) {
      adminResetAllBtn.addEventListener("click", () => {
        if (!isAdminSession()) return;
        state = {
          welcomeGranted: true,
          dailyClaimedDate: "",
          dupPoints: 0,
          packs: { daily: 20, silver: 20, platinum: 20, gold: 20, mystery: 20, newyear: 20 },
          collection: {},
          predictions: {},
          cityWinClaimed: {},
          guess: {
            dailyDate: "",
            dailyWon: false,
            dailyReward: "",
            streak: 0,
            bestStreak: 0,
            totalSolved: 0,
          },
        };
        saveState();
        renderPackInventory();
        renderCollection();
        renderPredictorMatches();
        window.dispatchEvent(new CustomEvent("plhub:state-changed"));
        showToast("🛡️ [ADMIN] รีเซ็ตข้อมูลทดสอบทั้งหมดเรียบร้อย (ซอง ∞ ไม่จำกัด)");
      });
    }
  }

  function init() {
    // การ์ดโชว์ตัวอย่างตรง Hero (Thierry Henry PHANTOM ICON อยู่นิ่งๆ สง่าๆ)
    const heroMount = document.getElementById("hero-showcase-mount");
    if (heroMount) {
      const showcaseCard = CARD_POOL.find((c) => c.id === "ic-henry") || CARD_POOL[0];
      heroMount.innerHTML = buildHexCardHTML(showcaseCard, { ownedCount: 1, extraClass: "showcase-card-main" });
    }

    bindEvents();
    renderAccountUI();
    renderPackInventory();
    renderCollection();
    updateDailyCountdown();
    setInterval(updateDailyCountdown, 1000);
    fetchPremierLeagueMatches();
    fetchGlobalOneOfOne();
    syncFromCloudOnLoad();

    if (isBrandNewUser && !cloudSession) {
      showToast("🎉 ยินดีต้อนรับสมาชิกใหม่! รับฟรี 1 Gold Pack ทันที + อย่าลืมกดรับแพ็คฟรีประจำวัน 7 ใบ!");
    }
  }

  // Public bridge สำหรับโมดูลเสริมในหน้า packs.html (เช่น เกมทายนักเตะจากเงา)
  window.PLHubPacks = {
    getCardPool: () => CARD_POOL,
    buildHexCardHTML: (card, opts) => buildHexCardHTML(card, opts),
    clubLogoUrl: (card) => clubLogoUrl(card),
    flagUrl: (iso, size) => flagUrl(iso, size),
    playerImgUrl: (card) => playerImgUrl(card),
    getPosThai: (pos) => POS_THAI[pos] || pos,
    getThaiDateKey: () => getThaiDateKey(),
    isAdmin: () => isAdminSession(),
    showToast: (msg) => showToast(msg),
    getGuessState: () => ({
      dailyDate: "",
      dailyWon: false,
      dailyReward: "",
      streak: 0,
      bestStreak: 0,
      totalSolved: 0,
      ...(state.guess || {}),
    }),
    updateGuessState: (patch) => {
      state.guess = {
        ...window.PLHubPacks.getGuessState(),
        ...(patch || {}),
      };
      saveState();
    },
    grantPack: (packType, qty = 1) => {
      if (!state.packs || typeof state.packs[packType] !== "number") return;
      state.packs[packType] += qty;
      saveState();
      renderPackInventory();
    },
  };

  document.addEventListener("DOMContentLoaded", init);
})();
