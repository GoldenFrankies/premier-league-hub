/* =========================================================
   PREMIER LEAGUE HUB — Extra Cards Database (100 Players)
   - Premier League (14 ทีมนอก Big Six): 70 Players
   - La Liga (8 สโมสรชั้นนำ): 30 Players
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
  ];

  global.EXTRA_CLUB_LOGOS = EXTRA_CLUB_LOGOS;
  global.EXTRA_CARDS_DATA = EXTRA_CARDS_DATA;
})(window);
