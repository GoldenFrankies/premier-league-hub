/* =========================================================
   PREMIER LEAGUE HUB — Packs (Walkout) & Match Predictor
   Season 2026/27 Roster • 0 THB Free Stack • ESPN Public API
   64 Verified FotMob Cards: Big Six (54) + World Star (7) + Phantom Icon (3)
   ========================================================= */

(function () {
  "use strict";

  const STORAGE_KEY = "pl_hub_packs_predictor_2627_v3";
  const BIG_SIX_IDS = new Set(["382", "359", "364", "363", "360", "367"]);

  const CLUB_LOGOS = {
    "Man City": "https://a.espncdn.com/i/teamlogos/soccer/500/382.png",
    Arsenal: "https://a.espncdn.com/i/teamlogos/soccer/500/359.png",
    Liverpool: "https://a.espncdn.com/i/teamlogos/soccer/500/364.png",
    Chelsea: "https://a.espncdn.com/i/teamlogos/soccer/500/363.png",
    "Man Utd": "https://a.espncdn.com/i/teamlogos/soccer/500/360.png",
    Spurs: "https://a.espncdn.com/i/teamlogos/soccer/500/367.png",
  };

  const POS_THAI = {
    GK: "ผู้รักษาประตู",
    CB: "เซ็นเตอร์แบ็ก",
    LB: "แบ็กซ้าย",
    RB: "แบ็กขวา",
    CDM: "กองกลางตัวรับ",
    CM: "กองกลาง",
    CAM: "กองกลางตัวรุก",
    LW: "ปีกซ้าย",
    RW: "ปีกขวา",
    ST: "กองหน้าตัวเป้า",
  };

  const TIER_LABELS = {
    bronze: "BRONZE",
    silver: "SILVER",
    platinum: "PLATINUM",
    gold: "GOLD",
    worldstar: "WORLD STAR",
    icon: "PHANTOM ICON",
  };

  const DUP_POINTS = {
    bronze: 1,
    silver: 1,
    platinum: 2,
    gold: 3,
    worldstar: 5,
    icon: 5,
  };

  /* อัตราออกจริง 100% (WORLD STAR ออกยาก • Gold Pack: WS 14% / Phantom Icon 3%) */
  const PACK_RATES = {
    daily: {
      name: "Daily Free Pack",
      tag: "DAILY FREE",
      title: "Daily Free Pack (แจกฟรีวันละ 3 ใบ)",
      odds: [
        { tier: "bronze", label: "Bronze (68-77)", pct: 50, color: "#d98a4e" },
        { tier: "silver", label: "Silver (78-83)", pct: 38, color: "#cbd5e1" },
        { tier: "platinum", label: "Platinum (84-89)", pct: 9.4, color: "#38bdf8" },
        { tier: "gold", label: "Gold (90-92)", pct: 2, color: "#facc15" },
        { tier: "worldstar", label: "WORLD STAR (94-97)", pct: 0.5, color: "#c084fc" },
        { tier: "icon", label: "♛ PHANTOM ICON (98-99)", pct: 0.1, color: "#fef08a" },
      ],
    },
    silver: {
      name: "Silver Pack",
      tag: "SILVER REWARD",
      title: "Silver Pack (แจกฟรีวันละ 1 ใบ + ทายถูกคู่ทั่วไป)",
      odds: [
        { tier: "silver", label: "Silver (78-83)", pct: 70, color: "#cbd5e1" },
        { tier: "platinum", label: "Platinum (84-89)", pct: 21.7, color: "#38bdf8" },
        { tier: "gold", label: "Gold (90-92)", pct: 7, color: "#facc15" },
        { tier: "worldstar", label: "WORLD STAR (94-97)", pct: 1, color: "#c084fc" },
        { tier: "icon", label: "♛ PHANTOM ICON (98-99)", pct: 0.3, color: "#fef08a" },
      ],
    },
    platinum: {
      name: "Platinum Pack",
      tag: "PLATINUM BIG SIX",
      title: "Platinum Pack (แจกฟรีวันละ 1 ใบ + ทายถูกคู่มี Big Six)",
      odds: [
        { tier: "platinum", label: "Platinum (84-89)", pct: 71, color: "#38bdf8" },
        { tier: "gold", label: "Gold (90-92)", pct: 24, color: "#facc15" },
        { tier: "worldstar", label: "WORLD STAR (94-97)", pct: 4, color: "#c084fc" },
        { tier: "icon", label: "♛ PHANTOM ICON (98-99)", pct: 1, color: "#fef08a" },
      ],
    },
    gold: {
      name: "Gold Pack",
      tag: "GOLD BIG MATCH",
      title: "Gold Pack (โบนัสครั้งแรก + ทายถูกคู่ Big Six ชนกัน)",
      odds: [
        { tier: "gold", label: "Gold (90-92)", pct: 83, color: "#facc15" },
        { tier: "worldstar", label: "WORLD STAR (94-97)", pct: 14, color: "#c084fc" },
        { tier: "icon", label: "♛ PHANTOM ICON (98-99)", pct: 3, color: "#fef08a" },
      ],
    },
  };

  /* =========================================================
     ฐานข้อมูลการ์ด 64 ใบ (อัปเดตฤดูกาล 2026/27 • รูป FotMob จริงทุกใบ)
     ========================================================= */
  const CARD_POOL = [
    // --- PHANTOM ICON (3 ตำนานการ์ดดำ-ทอง) ---
    { id: "ic-pele", name: "Pelé", short: "PELÉ", ovr: 99, pos: "CAM", tier: "icon", club: "PHANTOM ICON", iso: "br", country: "BRAZIL", imgId: 1758797, stats: [96, 98, 95, 99, 62, 79] },
    { id: "ic-maradona", name: "Diego Maradona", short: "MARADONA", ovr: 98, pos: "CAM", tier: "icon", club: "PHANTOM ICON", iso: "ar", country: "ARGENTINA", imgId: 158546, stats: [93, 95, 96, 99, 45, 78] },
    { id: "ic-henry", name: "Thierry Henry", short: "HENRY", ovr: 98, pos: "ST", tier: "icon", club: "PHANTOM ICON", iso: "fr", country: "FRANCE", imgId: 30626, stats: [98, 97, 89, 95, 53, 84] },

    // --- WORLD STAR (7 คน ยุคปัจจุบัน) ---
    { id: "ws-messi", name: "Lionel Messi", short: "MESSI", ovr: 97, pos: "RW", tier: "worldstar", club: "WORLD STAR", iso: "ar", country: "ARGENTINA", imgId: 30981, stats: [89, 95, 96, 98, 42, 68] },
    { id: "ws-ronaldo", name: "Cristiano Ronaldo", short: "RONALDO", ovr: 96, pos: "ST", tier: "worldstar", club: "WORLD STAR", iso: "pt", country: "PORTUGAL", imgId: 30893, stats: [91, 97, 86, 92, 40, 88] },
    { id: "ws-mbappe", name: "Kylian Mbappé", short: "MBAPPÉ", ovr: 96, pos: "ST", tier: "worldstar", club: "WORLD STAR", iso: "fr", country: "FRANCE", imgId: 701154, stats: [99, 94, 86, 96, 41, 82] },
    { id: "ws-neymar", name: "Neymar Jr", short: "NEYMAR JR", ovr: 95, pos: "LW", tier: "worldstar", club: "WORLD STAR", iso: "br", country: "BRAZIL", imgId: 19533, stats: [92, 90, 92, 98, 38, 66] },
    { id: "ws-yamal", name: "Lamine Yamal", short: "LAMINE YAMAL", ovr: 95, pos: "RW", tier: "worldstar", club: "WORLD STAR", iso: "es", country: "SPAIN", imgId: 1467236, stats: [94, 88, 91, 97, 45, 70] },
    { id: "ws-bellingham", name: "Jude Bellingham", short: "BELLINGHAM", ovr: 95, pos: "CAM", tier: "worldstar", club: "WORLD STAR", iso: "gb-eng", country: "ENGLAND", imgId: 1077894, stats: [88, 91, 90, 93, 82, 90] },
    { id: "ws-son", name: "Son Heung-min", short: "SON HEUNG-MIN", ovr: 94, pos: "LW", tier: "worldstar", club: "WORLD STAR", iso: "kr", country: "SOUTH KOREA", imgId: 212867, stats: [93, 94, 86, 91, 48, 76] },

    // --- GOLD (90-92) • 2026/27 ---
    { id: "g-haaland", name: "Erling Haaland", short: "HAALAND", ovr: 92, pos: "ST", tier: "gold", club: "Man City", iso: "no", country: "NORWAY", imgId: 737066, stats: [90, 95, 72, 83, 46, 91] },
    { id: "g-donnarumma", name: "Gianluigi Donnarumma", short: "DONNARUMMA", ovr: 91, pos: "GK", tier: "gold", club: "Man City", iso: "it", country: "ITALY", imgId: 618878, stats: [91, 86, 78, 92, 54, 89] },
    { id: "g-wirtz", name: "Florian Wirtz", short: "WIRTZ", ovr: 91, pos: "CAM", tier: "gold", club: "Liverpool", iso: "de", country: "GERMANY", imgId: 1152455, stats: [86, 85, 91, 93, 56, 70] },
    { id: "g-isak", name: "Alexander Isak", short: "ISAK", ovr: 90, pos: "ST", tier: "gold", club: "Liverpool", iso: "se", country: "SWEDEN", imgId: 690107, stats: [89, 91, 79, 88, 43, 80] },
    { id: "g-vandijk", name: "Virgil van Dijk", short: "VAN DIJK", ovr: 90, pos: "CB", tier: "gold", club: "Liverpool", iso: "nl", country: "NETHERLANDS", imgId: 209405, stats: [78, 62, 74, 73, 91, 88] },
    { id: "g-saka", name: "Bukayo Saka", short: "SAKA", ovr: 90, pos: "RW", tier: "gold", club: "Arsenal", iso: "gb-eng", country: "ENGLAND", imgId: 961995, stats: [88, 86, 87, 91, 63, 76] },
    { id: "g-palmer", name: "Cole Palmer", short: "PALMER", ovr: 90, pos: "CAM", tier: "gold", club: "Chelsea", iso: "gb-eng", country: "ENGLAND", imgId: 1096353, stats: [84, 89, 89, 90, 52, 72] },
    { id: "g-bruno", name: "Bruno Fernandes", short: "B. FERNANDES", ovr: 90, pos: "CAM", tier: "gold", club: "Man Utd", iso: "pt", country: "PORTUGAL", imgId: 422685, stats: [76, 87, 92, 86, 68, 78] },
    { id: "g-foden", name: "Phil Foden", short: "FODEN", ovr: 90, pos: "RW", tier: "gold", club: "Man City", iso: "gb-eng", country: "ENGLAND", imgId: 815006, stats: [87, 87, 88, 92, 57, 66] },

    // --- PLATINUM (84-89) • 2026/27 ---
    { id: "p-odegaard", name: "Martin Ødegaard", short: "ØDEGAARD", ovr: 89, pos: "CAM", tier: "platinum", club: "Arsenal", iso: "no", country: "NORWAY", imgId: 534670, stats: [77, 83, 91, 90, 67, 68] },
    { id: "p-alisson", name: "Alisson Becker", short: "ALISSON", ovr: 89, pos: "GK", tier: "platinum", club: "Liverpool", iso: "br", country: "BRAZIL", imgId: 319784, stats: [87, 86, 85, 89, 55, 88] },
    { id: "p-rice", name: "Declan Rice", short: "RICE", ovr: 88, pos: "CDM", tier: "platinum", club: "Arsenal", iso: "gb-eng", country: "ENGLAND", imgId: 654096, stats: [78, 75, 84, 82, 87, 86] },
    { id: "p-saliba", name: "William Saliba", short: "SALIBA", ovr: 88, pos: "CB", tier: "platinum", club: "Arsenal", iso: "fr", country: "FRANCE", imgId: 955406, stats: [83, 45, 74, 76, 89, 85] },
    { id: "p-dias", name: "Rúben Dias", short: "RÚBEN DIAS", ovr: 88, pos: "CB", tier: "platinum", club: "Man City", iso: "pt", country: "PORTUGAL", imgId: 614006, stats: [70, 44, 72, 71, 89, 88] },
    { id: "p-enzo", name: "Enzo Fernández", short: "ENZO", ovr: 88, pos: "CM", tier: "platinum", club: "Man City", iso: "ar", country: "ARGENTINA", imgId: 1137705, stats: [76, 80, 89, 86, 79, 81] },
    { id: "p-barcola", name: "Bradley Barcola", short: "BARCOLA", ovr: 88, pos: "LW", tier: "platinum", club: "Liverpool", iso: "fr", country: "FRANCE", imgId: 1297165, stats: [93, 83, 82, 90, 45, 72] },
    { id: "p-gabriel", name: "Gabriel Magalhães", short: "GABRIEL", ovr: 87, pos: "CB", tier: "platinum", club: "Arsenal", iso: "br", country: "BRAZIL", imgId: 795179, stats: [76, 52, 68, 70, 88, 87] },
    { id: "p-gyokeres", name: "Viktor Gyökeres", short: "GYÖKERES", ovr: 87, pos: "ST", tier: "platinum", club: "Arsenal", iso: "se", country: "SWEDEN", imgId: 664500, stats: [88, 88, 74, 82, 46, 89] },
    { id: "p-macallister", name: "Alexis Mac Allister", short: "MAC ALLISTER", ovr: 87, pos: "CM", tier: "platinum", club: "Liverpool", iso: "ar", country: "ARGENTINA", imgId: 831489, stats: [74, 83, 87, 86, 78, 79] },
    { id: "p-romero", name: "Cristian Romero", short: "ROMERO", ovr: 87, pos: "CB", tier: "platinum", club: "Spurs", iso: "ar", country: "ARGENTINA", imgId: 789066, stats: [78, 52, 69, 71, 88, 86] },
    { id: "p-tonali", name: "Sandro Tonali", short: "TONALI", ovr: 87, pos: "CDM", tier: "platinum", club: "Spurs", iso: "it", country: "ITALY", imgId: 867414, stats: [82, 76, 85, 83, 84, 85] },
    { id: "p-cherki", name: "Rayan Cherki", short: "CHERKI", ovr: 87, pos: "CAM", tier: "platinum", club: "Man City", iso: "fr", country: "FRANCE", imgId: 1104053, stats: [83, 82, 87, 92, 44, 71] },
    { id: "p-joaopedro", name: "João Pedro", short: "JOÃO PEDRO", ovr: 87, pos: "ST", tier: "platinum", club: "Chelsea", iso: "br", country: "BRAZIL", imgId: 1021382, stats: [85, 86, 80, 87, 50, 80] },
    { id: "p-gvardiol", name: "Joško Gvardiol", short: "GVARDIOL", ovr: 86, pos: "LB", tier: "platinum", club: "Man City", iso: "hr", country: "CROATIA", imgId: 1070712, stats: [82, 67, 78, 80, 86, 85] },
    { id: "p-caicedo", name: "Moisés Caicedo", short: "CAICEDO", ovr: 86, pos: "CDM", tier: "platinum", club: "Chelsea", iso: "ec", country: "ECUADOR", imgId: 1137668, stats: [80, 69, 82, 83, 85, 84] },
    { id: "p-vandeven", name: "Micky van de Ven", short: "VAN DE VEN", ovr: 86, pos: "CB", tier: "platinum", club: "Spurs", iso: "nl", country: "NETHERLANDS", imgId: 1097466, stats: [93, 51, 70, 74, 85, 83] },
    { id: "p-maddison", name: "James Maddison", short: "MADDISON", ovr: 86, pos: "CAM", tier: "platinum", club: "Spurs", iso: "gb-eng", country: "ENGLAND", imgId: 493165, stats: [76, 82, 88, 87, 56, 67] },
    { id: "p-szoboszlai", name: "Dominik Szoboszlai", short: "SZOBOSZLAI", ovr: 86, pos: "CAM", tier: "platinum", club: "Liverpool", iso: "hu", country: "HUNGARY", imgId: 846005, stats: [83, 84, 86, 84, 68, 81] },
    { id: "p-gravenberch", name: "Ryan Gravenberch", short: "GRAVENBERCH", ovr: 85, pos: "CDM", tier: "platinum", club: "Liverpool", iso: "nl", country: "NETHERLANDS", imgId: 956683, stats: [81, 73, 83, 86, 82, 82] },
    { id: "p-reece", name: "Reece James", short: "R. JAMES", ovr: 85, pos: "RB", tier: "platinum", club: "Chelsea", iso: "gb-eng", country: "ENGLAND", imgId: 807729, stats: [83, 74, 84, 83, 83, 84] },
    { id: "p-estevao", name: "Estêvão", short: "ESTÊVÃO", ovr: 85, pos: "RW", tier: "platinum", club: "Chelsea", iso: "br", country: "BRAZIL", imgId: 1580774, stats: [89, 81, 80, 90, 42, 65] },
    { id: "p-lisandro", name: "Lisandro Martínez", short: "L. MARTÍNEZ", ovr: 85, pos: "CB", tier: "platinum", club: "Man Utd", iso: "ar", country: "ARGENTINA", imgId: 847983, stats: [75, 58, 79, 78, 86, 84] },
    { id: "p-kulusevski", name: "Dejan Kulusevski", short: "KULUSEVSKI", ovr: 85, pos: "RW", tier: "platinum", club: "Spurs", iso: "se", country: "SWEDEN", imgId: 935379, stats: [81, 80, 84, 86, 62, 81] },
    { id: "p-eze", name: "Eberechi Eze", short: "EZE", ovr: 85, pos: "CAM", tier: "platinum", club: "Arsenal", iso: "gb-eng", country: "ENGLAND", imgId: 818975, stats: [83, 81, 82, 88, 52, 73] },
    { id: "p-mbeumo", name: "Bryan Mbeumo", short: "MBEUMO", ovr: 85, pos: "RW", tier: "platinum", club: "Man Utd", iso: "cm", country: "CAMEROON", imgId: 923312, stats: [90, 84, 80, 85, 51, 79] },
    { id: "p-semenyo", name: "Antoine Semenyo", short: "SEMENYO", ovr: 84, pos: "LW", tier: "platinum", club: "Man City", iso: "gh", country: "GHANA", imgId: 933576, stats: [91, 82, 76, 84, 49, 84] },
    { id: "p-sesko", name: "Benjamin Šeško", short: "ŠEŠKO", ovr: 84, pos: "ST", tier: "platinum", club: "Man Utd", iso: "si", country: "SLOVENIA", imgId: 1073977, stats: [88, 85, 72, 80, 44, 85] },
    { id: "p-mainoo", name: "Kobbie Mainoo", short: "MAINOO", ovr: 84, pos: "CM", tier: "platinum", club: "Man Utd", iso: "gb-eng", country: "ENGLAND", imgId: 1292810, stats: [79, 73, 82, 86, 78, 78] },

    // --- SILVER (78-83) • 2026/27 ---
    { id: "s-gakpo", name: "Cody Gakpo", short: "GAKPO", ovr: 83, pos: "LW", tier: "silver", club: "Liverpool", iso: "nl", country: "NETHERLANDS", imgId: 806552, stats: [86, 83, 79, 84, 48, 79] },
    { id: "s-porro", name: "Pedro Porro", short: "PEDRO PORRO", ovr: 83, pos: "RB", tier: "silver", club: "Spurs", iso: "es", country: "SPAIN", imgId: 941573, stats: [85, 76, 82, 82, 77, 75] },
    { id: "s-doku", name: "Jérémy Doku", short: "DOKU", ovr: 82, pos: "LW", tier: "silver", club: "Man City", iso: "be", country: "BELGIUM", imgId: 942368, stats: [94, 73, 76, 90, 38, 70] },
    { id: "s-timber", name: "Jurriën Timber", short: "TIMBER", ovr: 82, pos: "RB", tier: "silver", club: "Arsenal", iso: "nl", country: "NETHERLANDS", imgId: 942381, stats: [83, 62, 77, 81, 82, 80] },
    { id: "s-neto", name: "Pedro Neto", short: "PEDRO NETO", ovr: 82, pos: "RW", tier: "silver", club: "Chelsea", iso: "pt", country: "PORTUGAL", imgId: 843040, stats: [92, 78, 79, 86, 46, 68] },
    { id: "s-solanke", name: "Dominic Solanke", short: "SOLANKE", ovr: 82, pos: "ST", tier: "silver", club: "Spurs", iso: "gb-eng", country: "ENGLAND", imgId: 591734, stats: [82, 82, 74, 79, 51, 83] },
    { id: "s-jones", name: "Curtis Jones", short: "C. JONES", ovr: 81, pos: "CM", tier: "silver", club: "Liverpool", iso: "gb-eng", country: "ENGLAND", imgId: 933768, stats: [77, 76, 81, 84, 73, 76] },
    { id: "s-colwill", name: "Levi Colwill", short: "COLWILL", ovr: 81, pos: "CB", tier: "silver", club: "Chelsea", iso: "gb-eng", country: "ENGLAND", imgId: 1096400, stats: [78, 49, 75, 73, 82, 81] },
    { id: "s-amad", name: "Amad Diallo", short: "AMAD", ovr: 80, pos: "RW", tier: "silver", club: "Man Utd", iso: "ci", country: "IVORY COAST", imgId: 1070052, stats: [87, 76, 77, 86, 48, 63] },
    { id: "s-lewis", name: "Rico Lewis", short: "RICO LEWIS", ovr: 79, pos: "RB", tier: "silver", club: "Man City", iso: "gb-eng", country: "ENGLAND", imgId: 1288450, stats: [80, 64, 79, 82, 76, 71] },
    { id: "s-bradley", name: "Conor Bradley", short: "BRADLEY", ovr: 79, pos: "RB", tier: "silver", club: "Liverpool", iso: "gb-nir", country: "N. IRELAND", imgId: 1113690, stats: [84, 65, 75, 79, 77, 75] },

    // --- BRONZE (68-77) • 2026/27 ---
    { id: "b-yoro", name: "Leny Yoro", short: "LENY YORO", ovr: 77, pos: "CB", tier: "bronze", club: "Man Utd", iso: "fr", country: "FRANCE", imgId: 1358581, stats: [80, 42, 68, 69, 78, 77] },
    { id: "b-nwaneri", name: "Ethan Nwaneri", short: "NWANERI", ovr: 77, pos: "CAM", tier: "bronze", club: "Arsenal", iso: "gb-eng", country: "ENGLAND", imgId: 1254234, stats: [82, 75, 76, 83, 48, 66] },
    { id: "b-gray", name: "Archie Gray", short: "ARCHIE GRAY", ovr: 76, pos: "RB", tier: "bronze", club: "Spurs", iso: "gb-eng", country: "ENGLAND", imgId: 1323305, stats: [78, 61, 74, 76, 75, 74] },
    { id: "b-skelly", name: "Myles Lewis-Skelly", short: "LEWIS-SKELLY", ovr: 76, pos: "LB", tier: "bronze", club: "Arsenal", iso: "gb-eng", country: "ENGLAND", imgId: 1406436, stats: [81, 60, 74, 78, 75, 76] },
    { id: "b-bergvall", name: "Lucas Bergvall", short: "BERGVALL", ovr: 76, pos: "CM", tier: "bronze", club: "Spurs", iso: "se", country: "SWEDEN", imgId: 1386775, stats: [77, 68, 76, 79, 69, 73] },
    { id: "b-oreilly", name: "Nico O'Reilly", short: "O'REILLY", ovr: 75, pos: "CM", tier: "bronze", club: "Man City", iso: "gb-eng", country: "ENGLAND", imgId: 1300526, stats: [77, 68, 75, 77, 70, 76] },
    { id: "b-acheampong", name: "Josh Acheampong", short: "ACHEAMPONG", ovr: 74, pos: "RB", tier: "bronze", club: "Chelsea", iso: "gb-eng", country: "ENGLAND", imgId: 1400216, stats: [80, 54, 68, 72, 73, 74] },
  ];

  /* =========================================================
     State & Persistence (localStorage)
     - เข้าครั้งแรก: รับฟรี 1 Gold Pack ทันที!
     - ประจำวัน (รีเซ็ตเที่ยงคืนเวลาไทย): กดรับ +3 Daily + 1 Silver + 1 Platinum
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
      },
      collection: {},
      predictions: {},
    };
  }

  let isBrandNewUser = false;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        isBrandNewUser = true;
        const fresh = createDefaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return {
        ...base,
        ...parsed,
        packs: {
          daily: parsed.packs?.daily ?? 0,
          silver: parsed.packs?.silver ?? 0,
          platinum: parsed.packs?.platinum ?? 0,
          gold: parsed.packs?.gold ?? 0,
        },
        collection: { ...(parsed.collection || {}) },
        predictions: { ...(parsed.predictions || {}) },
      };
    } catch {
      isBrandNewUser = true;
      return createDefaultState();
    }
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
  let currentDupMsg = "";

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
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

  function playerImgUrl(imgId) {
    return `https://images.fotmob.com/image_resources/playerimages/${imgId}.png`;
  }

  /* =========================================================
     Daily Bundle Claim (3 Daily + 1 Silver + 1 Platinum) & Midnight Timer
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
    state.packs.silver = (state.packs.silver || 0) + 1;
    state.packs.platinum = (state.packs.platinum || 0) + 1;
    saveState();
    renderPackInventory();
    showToast("🎁 รับแพ็คฟรีประจำวันสำเร็จ! (+3 Daily, +1 Silver, +1 Platinum)");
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

    const navTotal = document.getElementById("nav-total-packs");
    if (navTotal) navTotal.textContent = `${total} ซองพร้อมสุ่ม`;

    const claimed = isDailyClaimedToday();
    const heroDaily = document.getElementById("hero-daily-left");
    if (heroDaily) {
      heroDaily.textContent = claimed ? "รับสิทธิ์วันนี้ครบแล้ว ✓" : "3 Daily + 1 Silver + 1 Platinum";
    }

    const heroBtn = document.getElementById("btn-hero-open-daily");
    if (heroBtn) {
      heroBtn.disabled = claimed;
      heroBtn.textContent = claimed ? "รับแพ็คฟรีวันนี้แล้ว" : "🎁 รับแพ็คฟรีประจำวัน (5 ใบ)";
    }

    const dupBadge = document.getElementById("dup-meter-badge");
    if (dupBadge) {
      dupBadge.textContent = `♻️ แต้มการ์ดซ้ำ: ${state.dupPoints || 0} / 5 (ครบ 5 รับ Silver Pack ฟรี)`;
    }

    const map = { daily, silver, platinum, gold };
    Object.keys(map).forEach((type) => {
      const qtyEl = document.getElementById(`qty-${type}`);
      if (qtyEl) {
        qtyEl.textContent = `${map[type]} ใบ`;
        qtyEl.classList.toggle("has-pack", map[type] > 0);
      }
      const btn = document.querySelector(`[data-open-pack="${type}"]`);
      if (btn) btn.disabled = map[type] <= 0;
    });
  }

  function rollCardFromPack(packType) {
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

    const candidates = CARD_POOL.filter((c) => c.tier === chosenTier);
    return candidates[Math.floor(Math.random() * candidates.length)];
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
    if (card.tier === "icon") {
      emblemHtml = `<span class="hex-club-badge icon-badge" title="PHANTOM ICON">♛</span>`;
    } else if (card.tier === "worldstar") {
      emblemHtml = `<span class="hex-club-badge ws-badge" title="WORLD STAR">★</span>`;
    } else {
      emblemHtml = `<img class="hex-club-logo" src="${CLUB_LOGOS[card.club]}" alt="${card.club}" loading="lazy" />`;
    }

    const dupBadge = ownedCount > 1 ? `<span class="hex-dup-badge">x${ownedCount}</span>` : "";
    const inspectAttr = allowInspect ? `data-inspect-card="${card.id}"` : "";

    return `
      <div class="hex-card-shell tier-${card.tier} ${locked ? "is-locked" : ""} ${extraClass}" ${inspectAttr}>
        <div class="hex-card">
          <div class="hex-card-glare"></div>
          ${dupBadge}
          <div class="hex-top-left">
            <span class="hex-ovr">${card.ovr}</span>
            <span class="hex-pos">${card.pos}</span>
            <img class="hex-flag-img" src="${flagUrl(card.iso, 80)}" alt="${card.country}" loading="lazy" />
            ${emblemHtml}
          </div>
          <div class="hex-photo-wrap">
            <img src="${playerImgUrl(card.imgId)}" alt="${card.name}" loading="lazy" />
          </div>
          <div class="hex-name-bar">
            <span class="hex-player-name">${card.short}</span>
            <span class="hex-tier-tag">${TIER_LABELS[card.tier]}</span>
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

  function showWalkoutScene(sceneId) {
    ["scene-pack", "scene-nation", "scene-position", "scene-club", "scene-reveal"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("hidden", id !== sceneId);
    });
  }

  function spawnParticles(tier) {
    const box = document.getElementById("walkout-particles");
    if (!box) return;
    box.innerHTML = "";
    if (tier === "bronze" || tier === "silver") return;

    const palette =
      tier === "icon"
        ? ["#fef08a", "#e5b84b", "#f59e0b", "#ffffff"]
        : tier === "worldstar"
          ? ["#c084fc", "#38bdf8", "#facc15", "#f472b6", "#ffffff"]
          : tier === "gold"
            ? ["#facc15", "#fde68a", "#f59e0b", "#ffffff"]
            : ["#38bdf8", "#bae6fd", "#60a5fa"];

    const count = tier === "worldstar" || tier === "icon" ? 36 : tier === "gold" ? 24 : 14;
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

  function triggerFlash(tier) {
    const flash = document.getElementById("walkout-flash");
    if (!flash || tier === "bronze" || tier === "silver") return;
    flash.style.background =
      tier === "icon"
        ? "radial-gradient(circle, #ffffff, #fef08a 45%, #000000 95%)"
        : tier === "worldstar"
          ? "radial-gradient(circle, #ffffff, #c084fc 60%, #38bdf8)"
          : tier === "gold"
            ? "radial-gradient(circle, #ffffff, #facc15 70%)"
            : "radial-gradient(circle, #ffffff, #38bdf8 70%)";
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

    const badge = document.getElementById("walkout-new-badge");
    if (badge) {
      badge.classList.remove("is-dup", "is-icon");
      if (card.tier === "icon" && currentWalkoutIsNew) {
        badge.textContent = "♛ PHANTOM ICON UNLOCKED!";
        badge.classList.add("is-icon");
      } else if (currentWalkoutIsNew) {
        badge.textContent = "✨ NEW CARD!";
      } else {
        badge.textContent = `DUPLICATE (x${countNow})`;
        badge.classList.add("is-dup");
      }
    }

    const mount = document.getElementById("walkout-card-mount");
    if (mount) {
      mount.innerHTML = buildHexCardHTML(card, { ownedCount: countNow });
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

    const againBtn = document.getElementById("btn-walkout-again");
    if (againBtn) {
      const left = getPackCount(currentWalkoutPackType);
      againBtn.classList.toggle("hidden", left <= 0);
      againBtn.textContent = `สุ่ม ${PACK_RATES[currentWalkoutPackType].name} ต่อ (${left})`;
    }

    triggerFlash(card.tier);
    showWalkoutScene("scene-reveal");
  }

  function openPack(packType) {
    if (getPackCount(packType) <= 0) {
      showToast("คุณไม่มีแพ็คประเภทนี้เหลืออยู่ กดรับแพ็คฟรีประจำวันหรือทายผลบอลเพิ่มได้เลย!");
      return;
    }

    state.packs[packType] = Math.max(0, (state.packs[packType] || 0) - 1);

    const card = rollCardFromPack(packType);
    const prevCount = state.collection[card.id] || 0;
    state.collection[card.id] = prevCount + 1;

    currentDupMsg = "";
    if (prevCount > 0) {
      const pts = DUP_POINTS[card.tier] || 1;
      state.dupPoints = (state.dupPoints || 0) + pts;
      let bonus = 0;
      while (state.dupPoints >= 5) {
        state.dupPoints -= 5;
        state.packs.silver = (state.packs.silver || 0) + 1;
        bonus += 1;
      }
      currentDupMsg =
        bonus > 0
          ? `♻️ การ์ดซ้ำ! +${pts} แต้ม → ครบ 5 แต้ม รับฟรี +${bonus} Silver Pack!`
          : `♻️ การ์ดซ้ำ! +${pts} แต้ม (สะสม ${state.dupPoints}/5 ครบ 5 รับ Silver Pack ฟรี)`;
    }

    saveState();
    renderPackInventory();
    renderCollection();

    currentWalkoutCard = card;
    currentWalkoutPackType = packType;
    currentWalkoutIsNew = prevCount === 0;

    const modal = document.getElementById("walkout-modal");
    const stage = document.getElementById("walkout-stage");
    const ring = document.getElementById("walkout-ring");
    const skipBtn = document.getElementById("btn-walkout-skip");

    if (modal) modal.className = `walkout-backdrop bg-${card.tier}`;
    if (stage) stage.className = `walkout-stage glow-${card.tier}`;
    if (skipBtn) skipBtn.classList.remove("hidden");

    if (ring) {
      if (card.tier === "worldstar" || card.tier === "gold" || card.tier === "platinum") {
        ring.style.borderColor =
          card.tier === "worldstar" ? "#c084fc" : card.tier === "gold" ? "#facc15" : "#38bdf8";
        ring.classList.add("pulse");
      } else {
        ring.classList.remove("pulse");
      }
    }

    spawnParticles(card.tier);

    document.getElementById("wp-tag").textContent = PACK_RATES[packType].tag;
    document.getElementById("wp-title").textContent = "WALKOUT";
    document.getElementById("walkout-flag-img").src = flagUrl(card.iso, 320);
    document.getElementById("walkout-country").textContent = card.country;
    document.getElementById("walkout-pos").textContent = card.pos;
    document.getElementById("walkout-pos-thai").textContent = POS_THAI[card.pos] || card.pos;

    const clubKicker = document.getElementById("walkout-club-kicker");
    const clubEmblem = document.getElementById("walkout-club-emblem");
    const clubName = document.getElementById("walkout-club-name");

    if (card.tier === "icon") {
      clubKicker.textContent = "LEGENDARY TIER";
      clubEmblem.innerHTML = `<div class="walkout-icon-crest">♛</div>`;
      clubName.textContent = "PHANTOM ICON";
    } else if (card.tier === "worldstar") {
      clubKicker.textContent = "SPECIAL EDITION";
      clubEmblem.innerHTML = `<div class="walkout-ws-star">★</div>`;
      clubName.textContent = "WORLD STAR";
    } else {
      clubKicker.textContent = "PREMIER LEAGUE CLUB";
      clubEmblem.innerHTML = `<img src="${CLUB_LOGOS[card.club]}" alt="${card.club}" />`;
      clubName.textContent = card.club.toUpperCase();
    }

    document.body.style.overflow = "hidden";
    clearWalkoutTimers();
    showWalkoutScene("scene-pack");

    walkoutTimers.push(setTimeout(() => showWalkoutScene("scene-nation"), 850));
    walkoutTimers.push(setTimeout(() => showWalkoutScene("scene-position"), 1850));
    walkoutTimers.push(setTimeout(() => showWalkoutScene("scene-club"), 2850));
    walkoutTimers.push(setTimeout(() => revealFinalWalkoutCard(), 3950));
  }

  function closeWalkoutModal() {
    clearWalkoutTimers();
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

  function openInspectModal(cardId) {
    const card = CARD_POOL.find((c) => c.id === cardId);
    if (!card) return;
    const count = state.collection[card.id] || 0;
    if (count <= 0) return;
    document.getElementById("inspect-card-mount").innerHTML = buildHexCardHTML(card, { ownedCount: count });
    document.getElementById("inspect-meta").textContent = `${card.name} • ${card.club} • OVR ${card.ovr} (สะสมแล้ว x${count})`;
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
      if (activeClubFilter !== "all" && card.club !== activeClubFilter) return false;
      if (onlyOwnedFilter && !(state.collection[card.id] > 0)) return false;
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="predictor-loading">ยังไม่มีการ์ดที่ตรงกับเงื่อนไขที่เลือก ลองสุ่มการ์ดเพื่อสะสมเพิ่ม!</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((card) => {
        const count = state.collection[card.id] || 0;
        return buildHexCardHTML(card, {
          ownedCount: count,
          locked: count === 0,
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

      list.push({
        id: String(ev.id),
        date: ev.date,
        venue: (comp.venue && comp.venue.fullName) || "Premier League",
        state: matchState,
        statusDetail,
        actualOutcome,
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
    let stateChanged = false;

    matchesCache.forEach((m) => {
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

        return `
          <article class="pred-card tier-${m.rewardTier}">
            <div class="pred-top-row">
              <span class="pred-reward-badge ${m.rewardTier}">
                ทายผลเพื่อรับรางวัล • ${m.rewardLabel}
              </span>
              <span class="pred-time-meta">${formatThaiMatchDate(m.date)}</span>
            </div>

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

    document.querySelectorAll("[data-open-pack]").forEach((btn) => {
      btn.addEventListener("click", () => openPack(btn.getAttribute("data-open-pack")));
    });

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
        if (currentWalkoutPackType && getPackCount(currentWalkoutPackType) > 0) {
          openPack(currentWalkoutPackType);
        } else {
          closeWalkoutModal();
        }
      });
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
  }

  function init() {
    // การ์ดโชว์ตัวอย่างตรง Hero (Thierry Henry PHANTOM ICON อยู่นิ่งๆ สง่าๆ)
    const heroMount = document.getElementById("hero-showcase-mount");
    if (heroMount) {
      heroMount.innerHTML = buildHexCardHTML(CARD_POOL[2], { ownedCount: 1, extraClass: "showcase-card-main" });
    }

    bindEvents();
    renderPackInventory();
    renderCollection();
    updateDailyCountdown();
    setInterval(updateDailyCountdown, 1000);
    fetchPremierLeagueMatches();

    if (isBrandNewUser) {
      showToast("🎉 ยินดีต้อนรับสมาชิกใหม่! รับฟรี 1 Gold Pack ทันที + อย่าลืมกดรับแพ็คฟรีประจำวัน 5 ใบ!");
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
