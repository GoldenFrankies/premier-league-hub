/* =========================================================
   PREMIER LEAGUE HUB — Extra Cards Database (151 Players)
   - Premier League (14 ทีมนอก Big Six): 70 Players
   - La Liga (8 สโมสรชั้นนำ): 30 Players
   - Ligue 1 (6 สโมสรชั้นนำ): 17 Players
   - Bundesliga (6 สโมสรชั้นนำ): 17 Players
   - Serie A (6 สโมสรชั้นนำ): 17 Players
   - โลโก้สโมสรจาก ESPN CDN • รูปนักเตะจริงจาก FotMob CDN
   ========================================================= */

(function (global) {
  "use strict";

  const EXTRA_CLUB_LOGOS = {
    // Premier League (14 ทีมนอก Big Six)
    Newcastle: "https://a.espncdn.com/i/teamlogos/soccer/500/361.png",
    "Aston Villa": "https://a.espncdn.com/i/teamlogos/soccer/500/362.png",
    Brighton: "https://a.espncdn.com/i/teamlogos/soccer/500/331.png",
    "West Ham": "https://a.espncdn.com/i/teamlogos/soccer/500/371.png",
    "Crystal Palace": "https://a.espncdn.com/i/teamlogos/soccer/500/384.png",
    Fulham: "https://a.espncdn.com/i/teamlogos/soccer/500/370.png",
    Brentford: "https://a.espncdn.com/i/teamlogos/soccer/500/337.png",
    Bournemouth: "https://a.espncdn.com/i/teamlogos/soccer/500/349.png",
    "Nottm Forest": "https://a.espncdn.com/i/teamlogos/soccer/500/393.png",
    Everton: "https://a.espncdn.com/i/teamlogos/soccer/500/368.png",
    Wolves: "https://a.espncdn.com/i/teamlogos/soccer/500/380.png",
    Leeds: "https://a.espncdn.com/i/teamlogos/soccer/500/357.png",
    Sunderland: "https://a.espncdn.com/i/teamlogos/soccer/500/366.png",
    Ipswich: "https://a.espncdn.com/i/teamlogos/soccer/500/373.png",

    // La Liga (8 สโมสร)
    "Real Madrid": "https://a.espncdn.com/i/teamlogos/soccer/500/86.png",
    Barcelona: "https://a.espncdn.com/i/teamlogos/soccer/500/83.png",
    "Atlético Madrid": "https://a.espncdn.com/i/teamlogos/soccer/500/1068.png",
    "Athletic Club": "https://a.espncdn.com/i/teamlogos/soccer/500/93.png",
    Villarreal: "https://a.espncdn.com/i/teamlogos/soccer/500/102.png",
    "Real Sociedad": "https://a.espncdn.com/i/teamlogos/soccer/500/89.png",
    "Real Betis": "https://a.espncdn.com/i/teamlogos/soccer/500/244.png",
    Valencia: "https://a.espncdn.com/i/teamlogos/soccer/500/94.png",

    // Ligue 1 (6 สโมสร)
    PSG: "https://a.espncdn.com/i/teamlogos/soccer/500/160.png",
    Marseille: "https://a.espncdn.com/i/teamlogos/soccer/500/176.png",
    Monaco: "https://a.espncdn.com/i/teamlogos/soccer/500/174.png",
    Lyon: "https://a.espncdn.com/i/teamlogos/soccer/500/167.png",
    Lille: "https://a.espncdn.com/i/teamlogos/soccer/500/166.png",
    Nice: "https://a.espncdn.com/i/teamlogos/soccer/500/2502.png",

    // Bundesliga (6 สโมสร)
    "Bayern Munich": "https://a.espncdn.com/i/teamlogos/soccer/500/132.png",
    "Borussia Dortmund": "https://a.espncdn.com/i/teamlogos/soccer/500/124.png",
    "Bayer Leverkusen": "https://a.espncdn.com/i/teamlogos/soccer/500/131.png",
    "RB Leipzig": "https://a.espncdn.com/i/teamlogos/soccer/500/11420.png",
    "VfB Stuttgart": "https://a.espncdn.com/i/teamlogos/soccer/500/134.png",
    "Eintracht Frankfurt": "https://a.espncdn.com/i/teamlogos/soccer/500/125.png",

    // Serie A (6 สโมสร)
    "Inter Milan": "https://a.espncdn.com/i/teamlogos/soccer/500/110.png",
    "AC Milan": "https://a.espncdn.com/i/teamlogos/soccer/500/103.png",
    Juventus: "https://a.espncdn.com/i/teamlogos/soccer/500/111.png",
    Napoli: "https://a.espncdn.com/i/teamlogos/soccer/500/114.png",
    Atalanta: "https://a.espncdn.com/i/teamlogos/soccer/500/105.png",
    "AS Roma": "https://a.espncdn.com/i/teamlogos/soccer/500/104.png",
  };

  const EXTRA_CARDS_DATA = [
    // =========================================================
    // PREMIER LEAGUE (14 ทีมนอก Big Six) — 70 คน
    // =========================================================

    // --- Newcastle United (6) ---
    { id: "pl-gordon", name: "Anthony Gordon", ovr: 86, pos: "LW", club: "Newcastle", espnTeamId: 361, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 906937 },
    { id: "pl-joelinton", name: "Joelinton", ovr: 84, pos: "CM", club: "Newcastle", espnTeamId: 361, league: "PL_OTHER", iso: "br", country: "BRAZIL", imgId: 535936 },
    { id: "pl-botman", name: "Sven Botman", ovr: 84, pos: "CB", club: "Newcastle", espnTeamId: 361, league: "PL_OTHER", iso: "nl", country: "NETHERLANDS", imgId: 956682 },
    { id: "pl-pope", name: "Nick Pope", ovr: 84, pos: "GK", club: "Newcastle", espnTeamId: 361, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 280484 },
    { id: "pl-trippier", name: "Kieran Trippier", ovr: 82, pos: "RB", club: "Newcastle", espnTeamId: 361, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 191869 },
    { id: "pl-lewishall", name: "Lewis Hall", ovr: 80, pos: "LB", club: "Newcastle", espnTeamId: 361, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 1197655 },

    // --- Aston Villa (6) ---
    { id: "pl-watkins", name: "Ollie Watkins", ovr: 87, pos: "ST", club: "Aston Villa", espnTeamId: 362, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 540088 },
    { id: "pl-pautorres", name: "Pau Torres", ovr: 84, pos: "CB", club: "Aston Villa", espnTeamId: 362, league: "PL_OTHER", iso: "es", country: "SPAIN", imgId: 792645 },
    { id: "pl-aonana", name: "Amadou Onana", ovr: 83, pos: "CDM", club: "Aston Villa", espnTeamId: 362, league: "PL_OTHER", iso: "be", country: "BELGIUM", imgId: 1185748 },
    { id: "pl-mcginn", name: "John McGinn", ovr: 82, pos: "CM", club: "Aston Villa", espnTeamId: 362, league: "PL_OTHER", iso: "gb-sct", country: "SCOTLAND", imgId: 356406 },
    { id: "pl-bailey", name: "Leon Bailey", ovr: 82, pos: "RW", club: "Aston Villa", espnTeamId: 362, league: "PL_OTHER", iso: "jm", country: "JAMAICA", imgId: 671331 },
    { id: "pl-digne", name: "Lucas Digne", ovr: 81, pos: "LB", club: "Aston Villa", espnTeamId: 362, league: "PL_OTHER", iso: "fr", country: "FRANCE", imgId: 210111 },

    // --- Brighton & Hove Albion (6) ---
    { id: "pl-mitoma", name: "Kaoru Mitoma", ovr: 85, pos: "LW", club: "Brighton", espnTeamId: 331, league: "PL_OTHER", iso: "jp", country: "JAPAN", imgId: 862608 },
    { id: "pl-verbruggen", name: "Bart Verbruggen", ovr: 82, pos: "GK", club: "Brighton", espnTeamId: 331, league: "PL_OTHER", iso: "nl", country: "NETHERLANDS", imgId: 1131987 },
    { id: "pl-estupinan", name: "Pervis Estupiñán", ovr: 81, pos: "LB", club: "Brighton", espnTeamId: 331, league: "PL_OTHER", iso: "ec", country: "ECUADOR", imgId: 688278 },
    { id: "pl-minteh", name: "Yankuba Minteh", ovr: 79, pos: "RW", club: "Brighton", espnTeamId: 331, league: "PL_OTHER", iso: "gm", country: "GAMBIA", imgId: 1400227 },
    { id: "pl-rutter", name: "Georginio Rutter", ovr: 79, pos: "CAM", club: "Brighton", espnTeamId: 331, league: "PL_OTHER", iso: "fr", country: "FRANCE", imgId: 956925 },
    { id: "pl-hinshelwood", name: "Jack Hinshelwood", ovr: 76, pos: "CM", club: "Brighton", espnTeamId: 331, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 1251334 },

    // --- West Ham United (6) ---
    { id: "pl-bowen", name: "Jarrod Bowen", ovr: 86, pos: "RW", club: "West Ham", espnTeamId: 371, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 523825 },
    { id: "pl-paqueta", name: "Lucas Paquetá", ovr: 84, pos: "CAM", club: "West Ham", espnTeamId: 371, league: "PL_OTHER", iso: "br", country: "BRAZIL", imgId: 766435 },
    { id: "pl-soucek", name: "Tomáš Souček", ovr: 81, pos: "CDM", club: "West Ham", espnTeamId: 371, league: "PL_OTHER", iso: "cz", country: "CZECHIA", imgId: 524437 },
    { id: "pl-wanbissaka", name: "Aaron Wan-Bissaka", ovr: 80, pos: "RB", club: "West Ham", espnTeamId: 371, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 760320 },
    { id: "pl-kilman", name: "Max Kilman", ovr: 80, pos: "CB", club: "West Ham", espnTeamId: 371, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 865931 },
    { id: "pl-areola", name: "Alphonse Areola", ovr: 79, pos: "GK", club: "West Ham", espnTeamId: 371, league: "PL_OTHER", iso: "fr", country: "FRANCE", imgId: 210164 },

    // --- Crystal Palace (6) ---
    { id: "pl-mateta", name: "Jean-Philippe Mateta", ovr: 84, pos: "ST", club: "Crystal Palace", espnTeamId: 384, league: "PL_OTHER", iso: "fr", country: "FRANCE", imgId: 706297 },
    { id: "pl-wharton", name: "Adam Wharton", ovr: 82, pos: "CDM", club: "Crystal Palace", espnTeamId: 384, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 1296650 },
    { id: "pl-munoz", name: "Daniel Muñoz", ovr: 82, pos: "RWB", club: "Crystal Palace", espnTeamId: 384, league: "PL_OTHER", iso: "co", country: "COLOMBIA", imgId: 859282 },
    { id: "pl-dhenderson", name: "Dean Henderson", ovr: 81, pos: "GK", club: "Crystal Palace", espnTeamId: 384, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 719330 },
    { id: "pl-isarr", name: "Ismaïla Sarr", ovr: 80, pos: "RW", club: "Crystal Palace", espnTeamId: 384, league: "PL_OTHER", iso: "sn", country: "SENEGAL", imgId: 771294 },
    { id: "pl-mitchell", name: "Tyrick Mitchell", ovr: 77, pos: "LWB", club: "Crystal Palace", espnTeamId: 384, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 1120224 },

    // --- Fulham (6) ---
    { id: "pl-arobinson", name: "Antonee Robinson", ovr: 84, pos: "LB", club: "Fulham", espnTeamId: 370, league: "PL_OTHER", iso: "us", country: "USA", imgId: 662428 },
    { id: "pl-leno", name: "Bernd Leno", ovr: 83, pos: "GK", club: "Fulham", espnTeamId: 370, league: "PL_OTHER", iso: "de", country: "GERMANY", imgId: 215168 },
    { id: "pl-smithrowe", name: "Emile Smith Rowe", ovr: 81, pos: "CAM", club: "Fulham", espnTeamId: 370, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 889534 },
    { id: "pl-iwobi", name: "Alex Iwobi", ovr: 81, pos: "LW", club: "Fulham", espnTeamId: 370, league: "PL_OTHER", iso: "ng", country: "NIGERIA", imgId: 604785 },
    { id: "pl-rjimenez", name: "Raúl Jiménez", ovr: 80, pos: "ST", club: "Fulham", espnTeamId: 370, league: "PL_OTHER", iso: "mx", country: "MEXICO", imgId: 292313 },
    { id: "pl-bassey", name: "Calvin Bassey", ovr: 79, pos: "CB", club: "Fulham", espnTeamId: 370, league: "PL_OTHER", iso: "ng", country: "NIGERIA", imgId: 877401 },

    // --- Brentford (5) ---
    { id: "pl-wissa", name: "Yoane Wissa", ovr: 84, pos: "ST", club: "Brentford", espnTeamId: 337, league: "PL_OTHER", iso: "cd", country: "DR CONGO", imgId: 666857 },
    { id: "pl-damsgaard", name: "Mikkel Damsgaard", ovr: 81, pos: "CAM", club: "Brentford", espnTeamId: 337, league: "PL_OTHER", iso: "dk", country: "DENMARK", imgId: 888912 },
    { id: "pl-ncollins", name: "Nathan Collins", ovr: 80, pos: "CB", club: "Brentford", espnTeamId: 337, league: "PL_OTHER", iso: "ie", country: "IRELAND", imgId: 961306 },
    { id: "pl-flekken", name: "Mark Flekken", ovr: 80, pos: "GK", club: "Brentford", espnTeamId: 337, league: "PL_OTHER", iso: "nl", country: "NETHERLANDS", imgId: 330643 },
    { id: "pl-schade", name: "Kevin Schade", ovr: 77, pos: "LW", club: "Brentford", espnTeamId: 337, league: "PL_OTHER", iso: "de", country: "GERMANY", imgId: 1083796 },

    // --- AFC Bournemouth (5) ---
    { id: "pl-kluivert", name: "Justin Kluivert", ovr: 83, pos: "CAM", club: "Bournemouth", espnTeamId: 349, league: "PL_OTHER", iso: "nl", country: "NETHERLANDS", imgId: 794253 },
    { id: "pl-evanilson", name: "Evanilson", ovr: 82, pos: "ST", club: "Bournemouth", espnTeamId: 349, league: "PL_OTHER", iso: "br", country: "BRAZIL", imgId: 1098096 },
    { id: "pl-zabarnyi", name: "Illia Zabarnyi", ovr: 82, pos: "CB", club: "Bournemouth", espnTeamId: 349, league: "PL_OTHER", iso: "ua", country: "UKRAINE", imgId: 1140003 },
    { id: "pl-tadams", name: "Tyler Adams", ovr: 79, pos: "CDM", club: "Bournemouth", espnTeamId: 349, league: "PL_OTHER", iso: "us", country: "USA", imgId: 729769 },
    { id: "pl-lewiscook", name: "Lewis Cook", ovr: 77, pos: "CM", club: "Bournemouth", espnTeamId: 349, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 562724 },

    // --- Nottingham Forest (6) ---
    { id: "pl-gibbswhite", name: "Morgan Gibbs-White", ovr: 85, pos: "CAM", club: "Nottm Forest", espnTeamId: 393, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 789502 },
    { id: "pl-murillo", name: "Murillo", ovr: 84, pos: "CB", club: "Nottm Forest", espnTeamId: 393, league: "PL_OTHER", iso: "br", country: "BRAZIL", imgId: 1458711 },
    { id: "pl-cwood", name: "Chris Wood", ovr: 84, pos: "ST", club: "Nottm Forest", espnTeamId: 393, league: "PL_OTHER", iso: "nz", country: "NEW ZEALAND", imgId: 169719 },
    { id: "pl-sels", name: "Matz Sels", ovr: 83, pos: "GK", club: "Nottm Forest", espnTeamId: 393, league: "PL_OTHER", iso: "be", country: "BELGIUM", imgId: 181069 },
    { id: "pl-elanga", name: "Anthony Elanga", ovr: 81, pos: "RW", club: "Nottm Forest", espnTeamId: 393, league: "PL_OTHER", iso: "se", country: "SWEDEN", imgId: 1050166 },
    { id: "pl-aina", name: "Ola Aina", ovr: 80, pos: "RB", club: "Nottm Forest", espnTeamId: 393, league: "PL_OTHER", iso: "ng", country: "NIGERIA", imgId: 682548 },

    // --- Everton (5) ---
    { id: "pl-pickford", name: "Jordan Pickford", ovr: 85, pos: "GK", club: "Everton", espnTeamId: 368, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 303919 },
    { id: "pl-branthwaite", name: "Jarrad Branthwaite", ovr: 83, pos: "CB", club: "Everton", espnTeamId: 368, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 1030829 },
    { id: "pl-mcneil", name: "Dwight McNeil", ovr: 80, pos: "LW", club: "Everton", espnTeamId: 368, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 939542 },
    { id: "pl-tarkowski", name: "James Tarkowski", ovr: 79, pos: "CB", club: "Everton", espnTeamId: 368, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 243138 },
    { id: "pl-mykolenko", name: "Vitalii Mykolenko", ovr: 77, pos: "LB", club: "Everton", espnTeamId: 368, league: "PL_OTHER", iso: "ua", country: "UKRAINE", imgId: 874025 },

    // --- Wolverhampton Wanderers (5) ---
    { id: "pl-jgomes", name: "João Gomes", ovr: 82, pos: "CM", club: "Wolves", espnTeamId: 380, league: "PL_OTHER", iso: "br", country: "BRAZIL", imgId: 1174672 },
    { id: "pl-strandlarsen", name: "Jørgen Strand Larsen", ovr: 80, pos: "ST", club: "Wolves", espnTeamId: 380, league: "PL_OTHER", iso: "no", country: "NORWAY", imgId: 821100 },
    { id: "pl-josesa", name: "José Sá", ovr: 79, pos: "GK", club: "Wolves", espnTeamId: 380, league: "PL_OTHER", iso: "pt", country: "PORTUGAL", imgId: 416175 },
    { id: "pl-hwang", name: "Hwang Hee-Chan", ovr: 79, pos: "LW", club: "Wolves", espnTeamId: 380, league: "PL_OTHER", iso: "kr", country: "SOUTH KOREA", imgId: 620026 },
    { id: "pl-rgomes", name: "Rodrigo Gomes", ovr: 75, pos: "RWB", club: "Wolves", espnTeamId: 380, league: "PL_OTHER", iso: "pt", country: "PORTUGAL", imgId: 1192166 },

    // --- Leeds United (3) ---
    { id: "pl-tanaka", name: "Ao Tanaka", ovr: 77, pos: "CM", club: "Leeds", espnTeamId: 357, league: "PL_OTHER", iso: "jp", country: "JAPAN", imgId: 935728 },
    { id: "pl-ampadu", name: "Ethan Ampadu", ovr: 77, pos: "CDM", club: "Leeds", espnTeamId: 357, league: "PL_OTHER", iso: "gb-wls", country: "WALES", imgId: 780432 },
    { id: "pl-gnonto", name: "Wilfried Gnonto", ovr: 76, pos: "RW", club: "Leeds", espnTeamId: 357, league: "PL_OTHER", iso: "it", country: "ITALY", imgId: 1107286 },

    // --- Sunderland (3) ---
    { id: "pl-jbellingham", name: "Jobe Bellingham", ovr: 77, pos: "CM", club: "Sunderland", espnTeamId: 366, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 1287373 },
    { id: "pl-ballard", name: "Dan Ballard", ovr: 75, pos: "CB", club: "Sunderland", espnTeamId: 366, league: "PL_OTHER", iso: "gb-nir", country: "N. IRELAND", imgId: 974268 },
    { id: "pl-rigg", name: "Chris Rigg", ovr: 73, pos: "CM", club: "Sunderland", espnTeamId: 366, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 1327319 },

    // --- Ipswich Town (2) ---
    { id: "pl-delap", name: "Liam Delap", ovr: 77, pos: "ST", club: "Ipswich", espnTeamId: 373, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 1113903 },
    { id: "pl-hutchinson", name: "Omari Hutchinson", ovr: 76, pos: "RW", club: "Ipswich", espnTeamId: 373, league: "PL_OTHER", iso: "gb-eng", country: "ENGLAND", imgId: 1215652 },

    // =========================================================
    // LA LIGA (8 สโมสรชั้นนำ) — 30 คน
    // =========================================================

    // --- Real Madrid (7) ---
    { id: "ll-vinicius", name: "Vinícius Júnior", ovr: 92, pos: "LW", club: "Real Madrid", espnTeamId: 86, league: "LA_LIGA", iso: "br", country: "BRAZIL", imgId: 846033 },
    { id: "ll-valverde", name: "Federico Valverde", ovr: 90, pos: "CM", club: "Real Madrid", espnTeamId: 86, league: "LA_LIGA", iso: "uy", country: "URUGUAY", imgId: 743533 },
    { id: "ll-courtois", name: "Thibaut Courtois", ovr: 90, pos: "GK", club: "Real Madrid", espnTeamId: 86, league: "LA_LIGA", iso: "be", country: "BELGIUM", imgId: 170323 },
    { id: "ll-rodrygo", name: "Rodrygo", ovr: 88, pos: "RW", club: "Real Madrid", espnTeamId: 86, league: "LA_LIGA", iso: "br", country: "BRAZIL", imgId: 895362 },
    { id: "ll-tchouameni", name: "Aurélien Tchouaméni", ovr: 86, pos: "CDM", club: "Real Madrid", espnTeamId: 86, league: "LA_LIGA", iso: "fr", country: "FRANCE", imgId: 914458 },
    { id: "ll-camavinga", name: "Eduardo Camavinga", ovr: 85, pos: "CM", club: "Real Madrid", espnTeamId: 86, league: "LA_LIGA", iso: "fr", country: "FRANCE", imgId: 1015185 },
    { id: "ll-guler", name: "Arda Güler", ovr: 82, pos: "CAM", club: "Real Madrid", espnTeamId: 86, league: "LA_LIGA", iso: "tr", country: "TURKEY", imgId: 1253890 },

    // --- Barcelona (7) ---
    { id: "ll-pedri", name: "Pedri", ovr: 90, pos: "CM", club: "Barcelona", espnTeamId: 83, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 1083323 },
    { id: "ll-raphinha", name: "Raphinha", ovr: 90, pos: "LW", club: "Barcelona", espnTeamId: 83, league: "LA_LIGA", iso: "br", country: "BRAZIL", imgId: 696679 },
    { id: "ll-lewandowski", name: "Robert Lewandowski", ovr: 90, pos: "ST", club: "Barcelona", espnTeamId: 83, league: "LA_LIGA", iso: "pl", country: "POLAND", imgId: 93447 },
    { id: "ll-olmo", name: "Dani Olmo", ovr: 86, pos: "CAM", club: "Barcelona", espnTeamId: 83, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 614834 },
    { id: "ll-kounde", name: "Jules Koundé", ovr: 86, pos: "RB", club: "Barcelona", espnTeamId: 83, league: "LA_LIGA", iso: "fr", country: "FRANCE", imgId: 705450 },
    { id: "ll-cubarsi", name: "Pau Cubarsí", ovr: 84, pos: "CB", club: "Barcelona", espnTeamId: 83, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 1532137 },
    { id: "ll-gavi", name: "Gavi", ovr: 84, pos: "CM", club: "Barcelona", espnTeamId: 83, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 1279040 },

    // --- Atlético Madrid (5) ---
    { id: "ll-jalvarez", name: "Julián Álvarez", ovr: 90, pos: "ST", club: "Atlético Madrid", espnTeamId: 1068, league: "LA_LIGA", iso: "ar", country: "ARGENTINA", imgId: 974753 },
    { id: "ll-griezmann", name: "Antoine Griezmann", ovr: 88, pos: "CAM", club: "Atlético Madrid", espnTeamId: 1068, league: "LA_LIGA", iso: "fr", country: "FRANCE", imgId: 184138 },
    { id: "ll-oblak", name: "Jan Oblak", ovr: 88, pos: "GK", club: "Atlético Madrid", espnTeamId: 1068, league: "LA_LIGA", iso: "si", country: "SLOVENIA", imgId: 177126 },
    { id: "ll-mllorente", name: "Marcos Llorente", ovr: 84, pos: "RB", club: "Atlético Madrid", espnTeamId: 1068, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 602563 },
    { id: "ll-pbarrios", name: "Pablo Barrios", ovr: 80, pos: "CM", club: "Atlético Madrid", espnTeamId: 1068, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 1338192 },

    // --- Athletic Club (3) ---
    { id: "ll-nwilliams", name: "Nico Williams", ovr: 87, pos: "LW", club: "Athletic Club", espnTeamId: 93, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 1202110 },
    { id: "ll-sancet", name: "Oihan Sancet", ovr: 85, pos: "CAM", club: "Athletic Club", espnTeamId: 93, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 950545 },
    { id: "ll-usimon", name: "Unai Simón", ovr: 85, pos: "GK", club: "Athletic Club", espnTeamId: 93, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 660625 },

    // --- Villarreal (3) ---
    { id: "ll-baena", name: "Álex Baena", ovr: 85, pos: "LW", club: "Villarreal", espnTeamId: 102, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 942372 },
    { id: "ll-ayoze", name: "Ayoze Pérez", ovr: 82, pos: "ST", club: "Villarreal", espnTeamId: 102, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 479020 },
    { id: "ll-ypino", name: "Yeremy Pino", ovr: 77, pos: "RW", club: "Villarreal", espnTeamId: 102, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 1047676 },

    // --- Real Sociedad (2) ---
    { id: "ll-kubo", name: "Takefusa Kubo", ovr: 84, pos: "RW", club: "Real Sociedad", espnTeamId: 89, league: "LA_LIGA", iso: "jp", country: "JAPAN", imgId: 848289 },
    { id: "ll-oyarzabal", name: "Mikel Oyarzabal", ovr: 84, pos: "ST", club: "Real Sociedad", espnTeamId: 89, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 678234 },

    // --- Real Betis (2) ---
    { id: "ll-isco", name: "Isco", ovr: 85, pos: "CAM", club: "Real Betis", espnTeamId: 244, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 191315 },
    { id: "ll-jcardoso", name: "Johnny Cardoso", ovr: 77, pos: "CDM", club: "Real Betis", espnTeamId: 244, league: "LA_LIGA", iso: "us", country: "USA", imgId: 1173678 },

    // --- Valencia (1) ---
    { id: "ll-jguerra", name: "Javi Guerra", ovr: 77, pos: "CM", club: "Valencia", espnTeamId: 94, league: "LA_LIGA", iso: "es", country: "SPAIN", imgId: 1284429 },

    // =========================================================
    // LIGUE 1 (6 สโมสรชั้นนำ) — 17 คน
    // =========================================================

    // --- PSG (5) ---
    { id: "l1-dembele", name: "Ousmane Dembélé", ovr: 90, pos: "RW", club: "PSG", espnTeamId: 160, league: "LIGUE_1", iso: "fr", country: "FRANCE", imgId: 692984 },
    { id: "l1-hakimi", name: "Achraf Hakimi", ovr: 89, pos: "RB", club: "PSG", espnTeamId: 160, league: "LIGUE_1", iso: "ma", country: "MOROCCO", imgId: 770881 },
    { id: "l1-vitinha", name: "Vitinha", ovr: 88, pos: "CM", club: "PSG", espnTeamId: 160, league: "LIGUE_1", iso: "pt", country: "PORTUGAL", imgId: 1061249 },
    { id: "l1-kvaratskhelia", name: "Khvicha Kvaratskhelia", ovr: 88, pos: "LW", club: "PSG", espnTeamId: 160, league: "LIGUE_1", iso: "ge", country: "GEORGIA", imgId: 900433 },
    { id: "l1-nunomendes", name: "Nuno Mendes", ovr: 86, pos: "LB", club: "PSG", espnTeamId: 160, league: "LIGUE_1", iso: "pt", country: "PORTUGAL", imgId: 1158945 },

    // --- Marseille (3) ---
    { id: "l1-greenwood", name: "Mason Greenwood", ovr: 84, pos: "RW", club: "Marseille", espnTeamId: 176, league: "LIGUE_1", iso: "gb-eng", country: "ENGLAND", imgId: 950473 },
    { id: "l1-rabiot", name: "Adrien Rabiot", ovr: 83, pos: "CM", club: "Marseille", espnTeamId: 176, league: "LIGUE_1", iso: "fr", country: "FRANCE", imgId: 352879 },
    { id: "l1-balerdi", name: "Leonardo Balerdi", ovr: 81, pos: "CB", club: "Marseille", espnTeamId: 176, league: "LIGUE_1", iso: "ar", country: "ARGENTINA", imgId: 958464 },

    // --- Monaco (3) ---
    { id: "l1-zakaria", name: "Denis Zakaria", ovr: 82, pos: "CDM", club: "Monaco", espnTeamId: 174, league: "LIGUE_1", iso: "ch", country: "SWITZERLAND", imgId: 598355 },
    { id: "l1-akliouche", name: "Maghnes Akliouche", ovr: 81, pos: "RW", club: "Monaco", espnTeamId: 174, league: "LIGUE_1", iso: "fr", country: "FRANCE", imgId: 1305618 },
    { id: "l1-minamino", name: "Takumi Minamino", ovr: 80, pos: "CAM", club: "Monaco", espnTeamId: 174, league: "LIGUE_1", iso: "jp", country: "JAPAN", imgId: 408943 },

    // --- Lyon (2) ---
    { id: "l1-tolisso", name: "Corentin Tolisso", ovr: 81, pos: "CM", club: "Lyon", espnTeamId: 167, league: "LIGUE_1", iso: "fr", country: "FRANCE", imgId: 473852 },
    { id: "l1-malickfofana", name: "Malick Fofana", ovr: 77, pos: "LW", club: "Lyon", espnTeamId: 167, league: "LIGUE_1", iso: "be", country: "BELGIUM", imgId: 1364069 },

    // --- Lille (2) ---
    { id: "l1-chevalier", name: "Lucas Chevalier", ovr: 83, pos: "GK", club: "Lille", espnTeamId: 166, league: "LIGUE_1", iso: "fr", country: "FRANCE", imgId: 1177131 },
    { id: "l1-diakite", name: "Bafodé Diakité", ovr: 80, pos: "CB", club: "Lille", espnTeamId: 166, league: "LIGUE_1", iso: "fr", country: "FRANCE", imgId: 979752 },

    // --- Nice (2) ---
    { id: "l1-bulka", name: "Marcin Bułka", ovr: 81, pos: "GK", club: "Nice", espnTeamId: 2502, league: "LIGUE_1", iso: "pl", country: "POLAND", imgId: 863455 },
    { id: "l1-guessand", name: "Evann Guessand", ovr: 77, pos: "ST", club: "Nice", espnTeamId: 2502, league: "LIGUE_1", iso: "ci", country: "IVORY COAST", imgId: 1087966 },

    // =========================================================
    // BUNDESLIGA (6 สโมสรชั้นนำ) — 17 คน
    // =========================================================

    // --- Bayern Munich (5) ---
    { id: "bl-kane", name: "Harry Kane", ovr: 91, pos: "ST", club: "Bayern Munich", espnTeamId: 132, league: "BUNDESLIGA", iso: "gb-eng", country: "ENGLAND", imgId: 194165 },
    { id: "bl-musiala", name: "Jamal Musiala", ovr: 90, pos: "CAM", club: "Bayern Munich", espnTeamId: 132, league: "BUNDESLIGA", iso: "de", country: "GERMANY", imgId: 1156141 },
    { id: "bl-kimmich", name: "Joshua Kimmich", ovr: 88, pos: "CDM", club: "Bayern Munich", espnTeamId: 132, league: "BUNDESLIGA", iso: "de", country: "GERMANY", imgId: 460632 },
    { id: "bl-olise", name: "Michael Olise", ovr: 87, pos: "RW", club: "Bayern Munich", espnTeamId: 132, league: "BUNDESLIGA", iso: "fr", country: "FRANCE", imgId: 1029063 },
    { id: "bl-davies", name: "Alphonso Davies", ovr: 85, pos: "LB", club: "Bayern Munich", espnTeamId: 132, league: "BUNDESLIGA", iso: "ca", country: "CANADA", imgId: 751202 },

    // --- Borussia Dortmund (3) ---
    { id: "bl-kobel", name: "Gregor Kobel", ovr: 86, pos: "GK", club: "Borussia Dortmund", espnTeamId: 124, league: "BUNDESLIGA", iso: "ch", country: "SWITZERLAND", imgId: 764018 },
    { id: "bl-guirassy", name: "Serhou Guirassy", ovr: 85, pos: "ST", club: "Borussia Dortmund", espnTeamId: 124, league: "BUNDESLIGA", iso: "gn", country: "GUINEA", imgId: 448540 },
    { id: "bl-schlotterbeck", name: "Nico Schlotterbeck", ovr: 85, pos: "CB", club: "Borussia Dortmund", espnTeamId: 124, league: "BUNDESLIGA", iso: "de", country: "GERMANY", imgId: 1002058 },

    // --- Bayer Leverkusen (3) ---
    { id: "bl-grimaldo", name: "Alejandro Grimaldo", ovr: 86, pos: "LWB", club: "Bayer Leverkusen", espnTeamId: 131, league: "BUNDESLIGA", iso: "es", country: "SPAIN", imgId: 288406 },
    { id: "bl-palacios", name: "Exequiel Palacios", ovr: 83, pos: "CM", club: "Bayer Leverkusen", espnTeamId: 131, league: "BUNDESLIGA", iso: "ar", country: "ARGENTINA", imgId: 693599 },
    { id: "bl-schick", name: "Patrik Schick", ovr: 82, pos: "ST", club: "Bayer Leverkusen", espnTeamId: 131, league: "BUNDESLIGA", iso: "cz", country: "CZECHIA", imgId: 540097 },

    // --- RB Leipzig (2) ---
    { id: "bl-openda", name: "Loïs Openda", ovr: 84, pos: "ST", club: "RB Leipzig", espnTeamId: 11420, league: "BUNDESLIGA", iso: "be", country: "BELGIUM", imgId: 747767 },
    { id: "bl-nusa", name: "Antonio Nusa", ovr: 77, pos: "LW", club: "RB Leipzig", espnTeamId: 11420, league: "BUNDESLIGA", iso: "no", country: "NORWAY", imgId: 1248482 },

    // --- VfB Stuttgart (2) ---
    { id: "bl-stiller", name: "Angelo Stiller", ovr: 81, pos: "CDM", club: "VfB Stuttgart", espnTeamId: 134, league: "BUNDESLIGA", iso: "de", country: "GERMANY", imgId: 1071186 },
    { id: "bl-undav", name: "Deniz Undav", ovr: 81, pos: "ST", club: "VfB Stuttgart", espnTeamId: 134, league: "BUNDESLIGA", iso: "de", country: "GERMANY", imgId: 661519 },

    // --- Eintracht Frankfurt (2) ---
    { id: "bl-hlarsson", name: "Hugo Larsson", ovr: 79, pos: "CM", club: "Eintracht Frankfurt", espnTeamId: 125, league: "BUNDESLIGA", iso: "se", country: "SWEDEN", imgId: 1339269 },
    { id: "bl-canuzun", name: "Can Uzun", ovr: 76, pos: "CAM", club: "Eintracht Frankfurt", espnTeamId: 125, league: "BUNDESLIGA", iso: "tr", country: "TURKEY", imgId: 1367924 },

    // =========================================================
    // SERIE A (6 สโมสรชั้นนำ) — 17 คน
    // =========================================================

    // --- Inter Milan (4) ---
    { id: "sa-lautaro", name: "Lautaro Martínez", ovr: 90, pos: "ST", club: "Inter Milan", espnTeamId: 110, league: "SERIE_A", iso: "ar", country: "ARGENTINA", imgId: 690230 },
    { id: "sa-barella", name: "Nicolò Barella", ovr: 88, pos: "CM", club: "Inter Milan", espnTeamId: 110, league: "SERIE_A", iso: "it", country: "ITALY", imgId: 541820 },
    { id: "sa-bastoni", name: "Alessandro Bastoni", ovr: 88, pos: "CB", club: "Inter Milan", espnTeamId: 110, league: "SERIE_A", iso: "it", country: "ITALY", imgId: 805451 },
    { id: "sa-dimarco", name: "Federico Dimarco", ovr: 86, pos: "LWB", club: "Inter Milan", espnTeamId: 110, league: "SERIE_A", iso: "it", country: "ITALY", imgId: 605224 },

    // --- AC Milan (3) ---
    { id: "sa-leao", name: "Rafael Leão", ovr: 87, pos: "LW", club: "AC Milan", espnTeamId: 103, league: "SERIE_A", iso: "pt", country: "PORTUGAL", imgId: 848844 },
    { id: "sa-maignan", name: "Mike Maignan", ovr: 86, pos: "GK", club: "AC Milan", espnTeamId: 103, league: "SERIE_A", iso: "fr", country: "FRANCE", imgId: 466439 },
    { id: "sa-pulisic", name: "Christian Pulisic", ovr: 85, pos: "RW", club: "AC Milan", espnTeamId: 103, league: "SERIE_A", iso: "us", country: "USA", imgId: 688295 },

    // --- Juventus (3) ---
    { id: "sa-bremer", name: "Bremer", ovr: 86, pos: "CB", club: "Juventus", espnTeamId: 111, league: "SERIE_A", iso: "br", country: "BRAZIL", imgId: 857269 },
    { id: "sa-yildiz", name: "Kenan Yıldız", ovr: 83, pos: "LW", club: "Juventus", espnTeamId: 111, league: "SERIE_A", iso: "tr", country: "TURKEY", imgId: 1412132 },
    { id: "sa-cambiaso", name: "Andrea Cambiaso", ovr: 82, pos: "LB", club: "Juventus", espnTeamId: 111, league: "SERIE_A", iso: "it", country: "ITALY", imgId: 1078846 },

    // --- Napoli (3) ---
    { id: "sa-mctominay", name: "Scott McTominay", ovr: 84, pos: "CM", club: "Napoli", espnTeamId: 114, league: "SERIE_A", iso: "gb-sct", country: "SCOTLAND", imgId: 843099 },
    { id: "sa-buongiorno", name: "Alessandro Buongiorno", ovr: 83, pos: "CB", club: "Napoli", espnTeamId: 114, league: "SERIE_A", iso: "it", country: "ITALY", imgId: 823018 },
    { id: "sa-gilmour", name: "Billy Gilmour", ovr: 77, pos: "CDM", club: "Napoli", espnTeamId: 114, league: "SERIE_A", iso: "gb-sct", country: "SCOTLAND", imgId: 942549 },

    // --- Atalanta (2) ---
    { id: "sa-lookman", name: "Ademola Lookman", ovr: 85, pos: "LW", club: "Atalanta", espnTeamId: 105, league: "SERIE_A", iso: "ng", country: "NIGERIA", imgId: 690516 },
    { id: "sa-retegui", name: "Mateo Retegui", ovr: 82, pos: "ST", club: "Atalanta", espnTeamId: 105, league: "SERIE_A", iso: "it", country: "ITALY", imgId: 905546 },

    // --- AS Roma (2) ---
    { id: "sa-dybala", name: "Paulo Dybala", ovr: 86, pos: "CAM", club: "AS Roma", espnTeamId: 104, league: "SERIE_A", iso: "ar", country: "ARGENTINA", imgId: 325916 },
    { id: "sa-pisilli", name: "Niccolò Pisilli", ovr: 75, pos: "CM", club: "AS Roma", espnTeamId: 104, league: "SERIE_A", iso: "it", country: "ITALY", imgId: 1451196 },
  ];

  global.EXTRA_CLUB_LOGOS = EXTRA_CLUB_LOGOS;
  global.EXTRA_CARDS_DATA = EXTRA_CARDS_DATA;
})(window);
