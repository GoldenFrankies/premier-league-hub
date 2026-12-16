// ตัวเชื่อมต่อข้อมูลฟุตบอลจริงแบบเรียลไทม์ (ESPN Public API — ฟรี 100% ไม่ต้องใช้ API Key)
// ดึง: ตารางคะแนนจริง (PL + UCL), โปรแกรมแข่งจริง, สกอร์สด/นัดล่าสุด, เหตุการณ์ในเกม, ฟอร์ม 5 นัด, และคำนวณเรตติ้ง/MOTM อัตโนมัติ

(function (global) {
  "use strict";

  const MAN_CITY_ESPN_ID = "382";
  const ENDPOINTS = {
    team: `https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/teams/${MAN_CITY_ESPN_ID}`,
    schedulePast: `https://site.api.espn.com/apis/site/v2/sports/soccer/all/teams/${MAN_CITY_ESPN_ID}/schedule`,
    scheduleUpcoming: `https://site.api.espn.com/apis/site/v2/sports/soccer/all/teams/${MAN_CITY_ESPN_ID}/schedule?fixture=true`,
    plStandings: `https://site.api.espn.com/apis/v2/sports/soccer/eng.1/standings`,
    uclStandings: `https://site.api.espn.com/apis/v2/sports/soccer/uefa.champions/standings`
  };

  function formatThaiDateTime(iso) {
    try {
      const d = new Date(iso);
      const datePart = d.toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Bangkok"
      });
      const timePart = d.toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Bangkok"
      });
      return { date: datePart, time: `${timePart} น.`, full: `${datePart} • ${timePart} น. (เวลาไทย)` };
    } catch {
      return { date: "-", time: "-", full: "-" };
    }
  }

  function formatMatchClock(statusObj) {
    const typeName = String(statusObj?.type?.name || "").toUpperCase();
    const shortDetail = String(statusObj?.type?.shortDetail || "").toUpperCase();
    const desc = String(statusObj?.type?.description || "").toLowerCase();
    if (
      typeName === "STATUS_HALFTIME" ||
      shortDetail === "HT" ||
      desc.includes("halftime") ||
      desc.includes("half time")
    ) {
      return "พักครึ่ง";
    }
    return statusObj?.displayClock || statusObj?.type?.shortDetail || "";
  }

  function getStatVal(stats, name, fallback = 0) {
    const found = (stats || []).find((s) => s.name === name);
    if (!found) return fallback;
    const num = Number(found.value);
    return Number.isNaN(num) ? (found.displayValue ?? fallback) : num;
  }

  function parseStandingsEntries(json) {
    const entries = json?.children?.[0]?.standings?.entries || [];
    return entries
      .map((entry) => {
        const team = entry.team || {};
        const stats = entry.stats || [];
        const rank = getStatVal(stats, "rank", 0);
        const p = getStatVal(stats, "gamesPlayed", 0);
        const w = getStatVal(stats, "wins", 0);
        const d = getStatVal(stats, "ties", 0);
        const l = getStatVal(stats, "losses", 0);
        const gf = getStatVal(stats, "pointsFor", 0);
        const ga = getStatVal(stats, "pointsAgainst", 0);
        const pts = getStatVal(stats, "points", 0);
        const isCity = String(team.id) === MAN_CITY_ESPN_ID;
        const logo = team.logos?.[0]?.href || (isCity ? "images/crests/mancity.png" : "");

        return {
          pos: rank,
          team: team.shortDisplayName || team.displayName || "Unknown",
          thai: isCity ? "แมนเชสเตอร์ ซิตี้" : (team.displayName || ""),
          crest: isCity ? "images/crests/mancity.png" : logo,
          p,
          w,
          d,
          l,
          gf,
          ga,
          pts,
          form: [],
          isCity
        };
      })
      .sort((a, b) => a.pos - b.pos);
  }

  function normalizePlayerName(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/gi, "")
      .toLowerCase()
      .trim();
  }

  function matchLocalPlayerPhoto(playerName, fallbackSquad, jerseyNumber, espnHeadshot) {
    const norm = normalizePlayerName(playerName);
    const tokens = norm.split(/\s+/).filter((t) => t.length >= 4);
    const allPlayers = fallbackSquad || [];

    let match = allPlayers.find((p) => normalizePlayerName(p.name) === norm);
    if (!match) {
      match = allPlayers.find((p) => {
        const pn = normalizePlayerName(p.name);
        const last = pn.split(/\s+/).pop();
        return last && last.length >= 4 && norm.includes(last);
      });
    }
    if (!match && tokens.length) {
      match = allPlayers.find((p) => {
        const pn = normalizePlayerName(p.name);
        const pTokens = pn.split(/\s+/).filter((t) => t.length >= 4);
        return tokens.some((t) => pTokens.includes(t) || normalizePlayerName(p.id) === t);
      });
    }
    if (!match && jerseyNumber) {
      const jStr = String(jerseyNumber).trim();
      match = allPlayers.find((p) => String(p.number) === jStr);
    }

    return {
      id: match?.id || "",
      photo: match?.photo || espnHeadshot || "",
      thaiName: match?.thaiName || playerName,
      number: match?.number || jerseyNumber || "-",
      position: match?.position || "MID"
    };
  }

  function extractLineupsFromSummary(summary) {
    const rosters = summary?.rosters || [];
    if (!rosters.length) return [];

    const teams = rosters.map((r) => {
      const team = r.team || {};
      const isCity = String(team.id) === MAN_CITY_ESPN_ID;
      const entries = Array.isArray(r.roster) ? r.roster : [];

      const mapEntry = (entry) => {
        const athlete = entry.athlete || {};
        const fullName = athlete.displayName || "Player";
        const shortName =
          athlete.shortName ||
          (fullName.includes(" ") ? fullName.split(" ").slice(-1)[0] : fullName);
        const statsArr = entry.stats || [];
        return {
          id: athlete.id || fullName,
          name: fullName,
          shortName: shortName.replace(/^[A-Z]\.\s*/, ""),
          jersey: entry.jersey || "-",
          position: entry.position?.abbreviation || "",
          formationPlace: entry.formationPlace ? Number(entry.formationPlace) : 99,
          starter: Boolean(entry.starter),
          subbedIn: Boolean(entry.subbedIn),
          subbedOut: Boolean(entry.subbedOut),
          goals: getStatVal(statsArr, "totalGoals", 0),
          assists: getStatVal(statsArr, "goalAssists", 0),
          yellowCards: getStatVal(statsArr, "yellowCards", 0),
          redCards: getStatVal(statsArr, "redCards", 0)
        };
      };

      const mapped = entries.map(mapEntry);
      const starters = mapped
        .filter((p) => p.starter)
        .sort((a, b) => a.formationPlace - b.formationPlace);
      const subs = mapped.filter((p) => !p.starter);

      return {
        teamId: String(team.id || ""),
        isCity,
        homeAway: r.homeAway || "",
        name: team.shortDisplayName || team.displayName || (isCity ? "Man City" : "Opponent"),
        crest: isCity ? "images/crests/mancity.png" : (team.logos?.[0]?.href || ""),
        formation: r.formation || "",
        starters,
        subs
      };
    });

    // จัดให้ Man City ขึ้นเป็นแท็บแรกเสมอ
    teams.sort((a, b) => (b.isCity ? 1 : 0) - (a.isCity ? 1 : 0));
    return teams;
  }

  function parseMatchSummaryToRatings(summary, fallbackSquad) {
    const rosters = summary?.rosters || [];
    const mciRoster = rosters.find((r) => String(r.team?.id) === MAN_CITY_ESPN_ID);
    const keyEvents = summary?.keyEvents || [];
    const lineups = extractLineupsFromSummary(summary);

    // แปลงเหตุการณ์ในเกม (ประตู / ใบเหลือง / ใบแดง)
    const events = keyEvents
      .filter((ev) => {
        const t = (ev.type?.text || "").toLowerCase();
        return t.includes("goal") || t.includes("yellow") || t.includes("red");
      })
      .map((ev) => {
        const t = (ev.type?.text || "").toLowerCase();
        const type = t.includes("goal") ? "goal" : t.includes("red") ? "red" : "yellow";
        const teamAbbr =
          String(ev.team?.id) === MAN_CITY_ESPN_ID
            ? "MCI"
            : (ev.team?.abbreviation || ev.team?.shortDisplayName || "OPP");
        const player = ev.participants?.[0]?.athlete?.displayName || ev.shortText || "Player";
        return {
          minute: ev.clock?.displayValue || "",
          type,
          team: teamAbbr,
          player,
          detail: ev.text || ev.shortText || ""
        };
      });

    if (!mciRoster || !Array.isArray(mciRoster.roster) || !mciRoster.roster.length) {
      return { events, playerRatings: null, lineups };
    }

    // คำนวณเรตติ้งอัตโนมัติจากสถิติจริงในเกม (ไม่ใช้ระบบโหวต)
    const starters = mciRoster.roster.filter((p) => p.starter || p.subbedIn);
    const playerRatings = starters.map((entry) => {
      const athlete = entry.athlete || {};
      const name = athlete.displayName || "Player";
      const local = matchLocalPlayerPhoto(name, fallbackSquad, entry.jersey, athlete.headshot?.href);
      const statsArr = entry.stats || [];

      const goals = getStatVal(statsArr, "totalGoals", 0);
      const assists = getStatVal(statsArr, "goalAssists", 0);
      const shotsOnTarget = getStatVal(statsArr, "shotsOnTarget", 0);
      const saves = getStatVal(statsArr, "saves", 0);
      const yellowCards = getStatVal(statsArr, "yellowCards", 0);
      const redCards = getStatVal(statsArr, "redCards", 0);

      // สูตรเรตติ้งอิงสถิติจริง (ฐาน 6.6 + ประตู + แอสซิสต์ + ยิงเข้ากรอบ + เซฟ - ใบเหลือง/แดง)
      let score = 6.6;
      score += goals * 1.15;
      score += assists * 0.75;
      score += Math.min(shotsOnTarget, 4) * 0.22;
      score += Math.min(saves, 6) * 0.25;
      score -= yellowCards * 0.35;
      score -= redCards * 1.8;
      if (entry.starter) score += 0.25;
      score = Math.max(4.5, Math.min(9.9, Number(score.toFixed(1))));

      const cards = [];
      if (yellowCards > 0) cards.push("yellow");
      if (redCards > 0) cards.push("red");

      const statParts = [];
      if (goals > 0) statParts.push(`ยิง ${goals} ประตู`);
      if (assists > 0) statParts.push(`แอสซิสต์ ${assists}`);
      if (shotsOnTarget > 0) statParts.push(`ยิงเข้ากรอบ ${shotsOnTarget}`);
      if (saves > 0) statParts.push(`เซฟ ${saves} ครั้ง`);
      if (!statParts.length) statParts.push(entry.starter ? "ลงตัวจริง • สถิติเกมจริง" : "ลงตัวสำรอง");

      return {
        id: athlete.id || name.toLowerCase().replace(/\s+/g, ""),
        number: entry.jersey || local.number,
        name,
        thaiName: local.thaiName,
        position: entry.position?.abbreviation || local.position,
        photo: local.photo || "images/crests/mancity.png",
        rating: score,
        goals,
        assists,
        keyStat: statParts.join(" • "),
        cards
      };
    });

    return { events, playerRatings: playerRatings.length ? playerRatings : null, lineups };
  }

  async function fetchLiveManCityData(currentData) {
    const results = await Promise.allSettled([
      fetch(ENDPOINTS.schedulePast).then((r) => r.json()),
      fetch(ENDPOINTS.scheduleUpcoming).then((r) => r.json()),
      fetch(ENDPOINTS.plStandings).then((r) => r.json()),
      fetch(ENDPOINTS.uclStandings).then((r) => r.json())
    ]);

    const schedPastJson = results[0].status === "fulfilled" ? results[0].value : null;
    const schedUpcomingJson = results[1].status === "fulfilled" ? results[1].value : null;
    const plJson = results[2].status === "fulfilled" ? results[2].value : null;
    const uclJson = results[3].status === "fulfilled" ? results[3].value : null;

    const patch = {
      fetchedAt: formatThaiDateTime(new Date().toISOString()).full
    };

    // 1. ตารางคะแนนจริง (Premier League 20 ทีม + UCL League Phase)
    const plTable = plJson ? parseStandingsEntries(plJson) : [];
    const uclTable = uclJson ? parseStandingsEntries(uclJson) : [];

    if (plTable.length || uclTable.length) {
      const mciPl = plTable.find((r) => r.isCity);
      const mciUcl = uclTable.find((r) => r.isCity);

      patch.standings = {
        ...currentData.standings,
        updatedLabel: `ข้อมูลจริงจาก ESPN Live • อัปเดต ${patch.fetchedAt}`,
        premierLeague: plTable.length ? plTable : currentData.standings.premierLeague,
        championsLeague: uclTable.length ? uclTable.slice(0, 16) : currentData.standings.championsLeague,
        overview: [
          {
            key: "pl",
            competition: "Premier League",
            thaiLabel: "พรีเมียร์ลีก อังกฤษ (ข้อมูลจริง)",
            rankText: mciPl ? `อันดับ ${mciPl.pos}` : "-",
            pointsText: mciPl ? `${mciPl.pts} คะแนน (แข่ง ${mciPl.p} นัด)` : "-",
            statusBadge: mciPl && mciPl.pos === 1 ? "จ่าฝูงลีก" : mciPl && mciPl.pos <= 4 ? "โซนท็อป 4 UCL" : "กำลังลุ้นอันดับ",
            statusType: mciPl && mciPl.pos === 1 ? "gold" : "blue"
          },
          {
            key: "ucl",
            competition: "UEFA Champions League",
            thaiLabel: "ยูฟ่า แชมเปียนส์ลีก (ข้อมูลจริง)",
            rankText: mciUcl ? `อันดับ ${mciUcl.pos}` : "-",
            pointsText: mciUcl ? `${mciUcl.pts} คะแนน (แข่ง ${mciUcl.p} นัด)` : "-",
            statusBadge:
              mciUcl && mciUcl.pos <= 8
                ? "Top 8 เข้ารอบ 16 ทีมอัตโนมัติ"
                : mciUcl && mciUcl.pos <= 24
                ? "โซนเพลย์ออฟ (อันดับ 9–24)"
                : "ลุ้นเข้ารอบ",
            statusType: mciUcl && mciUcl.pos <= 8 ? "green" : "blue"
          },
          currentData.standings.overview[2],
          currentData.standings.overview[3]
        ]
      };
    }

    // 2. รวมโปรแกรมแข่ง & ผลจริงจากทุกรายการ (รวมโปรแกรมล่วงหน้า fixture=true)
    const rawEvents = [
      ...(schedPastJson?.events || []),
      ...(schedUpcomingJson?.events || [])
    ];
    // Deduplicate by event id
    const eventMap = new Map();
    rawEvents.forEach((ev) => {
      if (ev && ev.id) eventMap.set(ev.id, ev);
    });
    const allEvents = Array.from(eventMap.values()).sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    const nowMs = Date.now();
    const liveEvent = allEvents.find((ev) => ev.competitions?.[0]?.status?.type?.state === "in");
    const completedEvents = allEvents.filter((ev) => ev.competitions?.[0]?.status?.type?.state === "post");

    // อัปเดตบอลถ้วยในประเทศ (FA Cup & Carabao Cup) จากข้อมูลสด ESPN จริง
    function translateRoundThai(raw) {
      const s = String(raw || "").trim();
      const l = s.toLowerCase();
      if (l.includes("quarter")) return "รอบ 8 ทีมสุดท้าย";
      if (l.includes("semi")) return "รอบรองชนะเลิศ";
      if (l.includes("final") && !l.includes("quarter") && !l.includes("semi")) return "รอบชิงชนะเลิศ";
      if (l.includes("third round") || l.includes("3rd")) return "รอบ 3";
      if (l.includes("fourth round") || l.includes("4th")) return "รอบ 4";
      if (l.includes("fifth round") || l.includes("5th")) return "รอบ 5";
      return s || "กำลังแข่งขัน";
    }

    function buildCupLiveInfo(slug, compName, thaiLabel, fallbackOverview, fallbackCup) {
      const cupEvents = allEvents.filter((ev) => (ev.league?.slug || "") === slug);
      if (!cupEvents.length) return { overview: fallbackOverview, cupCard: fallbackCup };

      const liveCup = cupEvents.find((ev) => ev.competitions?.[0]?.status?.type?.state === "in");
      const upCup = cupEvents.find(
        (ev) => ev.competitions?.[0]?.status?.type?.state === "pre" && new Date(ev.date).getTime() > nowMs - 3600000
      );
      const postCups = cupEvents.filter((ev) => ev.competitions?.[0]?.status?.type?.state === "post");
      const ev = liveCup || upCup || postCups[postCups.length - 1];
      if (!ev) return { overview: fallbackOverview, cupCard: fallbackCup };

      const comp = ev.competitions[0];
      const state = comp.status?.type?.state || "pre";
      const clock = formatMatchClock(comp.status);
      const liveLabel = clock === "พักครึ่ง" ? "พักครึ่ง" : `LIVE ${clock}`;
      const home = comp.competitors.find((c) => c.homeAway === "home");
      const away = comp.competitors.find((c) => c.homeAway === "away");
      const isHome = String(home?.team?.id) === MAN_CITY_ESPN_ID;
      const opp = isHome ? away : home;
      const homeName = (home?.team?.shortDisplayName || "HOME").toUpperCase();
      const awayName = (away?.team?.shortDisplayName || "AWAY").toUpperCase();
      const oppName = opp?.team?.shortDisplayName || opp?.team?.displayName || "Opponent";
      const oppCrest = opp?.team?.logos?.[0]?.href || "images/crests/premier_league.png";
      const hScore = Number(home?.score?.displayValue ?? home?.score?.value ?? 0);
      const aScore = Number(away?.score?.displayValue ?? away?.score?.value ?? 0);
      const dt = formatThaiDateTime(ev.date);
      const rawStage = comp.notes?.[0]?.headline || ev.seasonType?.name || "";
      const stageThai = translateRoundThai(rawStage);
      const venueName = comp.venue?.fullName || "Stadium";

      if (state === "in") {
        return {
          overview: {
            key: "cups",
            competition: compName,
            thaiLabel: `${thaiLabel} (กำลังแข่งสด)`,
            rankText: liveLabel,
            pointsText: `${homeName} ${hScore} - ${aScore} ${awayName}`,
            statusBadge: `🔴 กำลังแข่งสดพบ ${oppName}`,
            statusType: "gold"
          },
          cupCard: {
            name: `${compName} 2026/27`,
            thaiName: thaiLabel,
            stage: `🔴 ${liveLabel}`,
            nextMatch: `${homeName} ${hScore} - ${aScore} ${awayName}`,
            date: `กำลังแข่งขันสด • ${dt.date}`,
            venue: `${isHome ? "เหย้า" : "เยือน"} • ${venueName}`,
            opponentCrest: oppCrest,
            summary: `กำลังแข่งขันสดรายการ ${compName} (${stageThai}) พบ ${oppName}`
          }
        };
      }

      if (state === "pre") {
        return {
          overview: {
            key: "cups",
            competition: compName,
            thaiLabel: `${thaiLabel} (ข้อมูลจริง)`,
            rankText: stageThai,
            pointsText: `พบ ${oppName} (${dt.date})`,
            statusBadge: `${isHome ? "เหย้า" : "เยือน"} • ${dt.time}`,
            statusType: "blue"
          },
          cupCard: {
            name: `${compName} 2026/27`,
            thaiName: thaiLabel,
            stage: stageThai,
            nextMatch: `${homeName} vs ${awayName}`,
            date: `${dt.date} • ${dt.time}`,
            venue: `${isHome ? "เหย้า" : "เยือน"} • ${venueName}`,
            opponentCrest: oppCrest,
            summary: `โปรแกรมนัดถัดไปรายการ ${compName} (${stageThai}) พบ ${oppName}`
          }
        };
      }

      const mciScore = isHome ? hScore : aScore;
      const oppScore = isHome ? aScore : hScore;
      const resLabel = mciScore > oppScore ? "ชนะผ่านเข้ารอบ" : mciScore < oppScore ? "พ่ายตกรอบ" : "เสมอ";
      return {
        overview: {
          key: "cups",
          competition: compName,
          thaiLabel: `${thaiLabel} (ข้อมูลจริง)`,
          rankText: stageThai,
          pointsText: `${homeName} ${hScore} - ${aScore} ${awayName}`,
          statusBadge: resLabel,
          statusType: mciScore >= oppScore ? "green" : "blue"
        },
        cupCard: {
          name: `${compName} 2026/27`,
          thaiName: thaiLabel,
          stage: `${stageThai} • จบเกม`,
          nextMatch: `${homeName} ${hScore} - ${aScore} ${awayName}`,
          date: `${dt.date} • จบการแข่งขัน`,
          venue: `${isHome ? "เหย้า" : "เยือน"} • ${venueName}`,
          opponentCrest: oppCrest,
          summary: `ผลนัดล่าสุดรายการ ${compName} (${stageThai}): ${homeName} ${hScore} - ${aScore} ${awayName}`
        }
      };
    }

    if (allEvents.length) {
      const baseStandings = patch.standings || { ...currentData.standings };
      const faInfo = buildCupLiveInfo(
        "eng.fa",
        "FA Cup",
        "เอฟเอ คัพ อังกฤษ",
        baseStandings.overview[2],
        baseStandings.domesticCups[0]
      );
      const carabaoInfo = buildCupLiveInfo(
        "eng.league_cup",
        "Carabao Cup",
        "คาราบาว คัพ (EFL Cup)",
        baseStandings.overview[3],
        baseStandings.domesticCups[1]
      );
      baseStandings.overview = [
        baseStandings.overview[0],
        baseStandings.overview[1],
        faInfo.overview,
        carabaoInfo.overview
      ];
      baseStandings.domesticCups = [carabaoInfo.cupCard, faInfo.cupCard];
      patch.standings = baseStandings;
    }
    const upcomingEvents = allEvents.filter(
      (ev) => ev.competitions?.[0]?.status?.type?.state === "pre" && new Date(ev.date).getTime() > nowMs - 3600000
    );

    // ฟอร์ม 5 นัดหลังสุดจริง
    if (completedEvents.length) {
      patch.recentForm = completedEvents.slice(-5).map((ev) => {
        const comp = ev.competitions[0];
        const mci = comp.competitors.find((c) => String(c.team?.id) === MAN_CITY_ESPN_ID);
        const opp = comp.competitors.find((c) => String(c.team?.id) !== MAN_CITY_ESPN_ID);
        const ms = Number(mci?.score?.value ?? mci?.score?.displayValue ?? 0);
        const os = Number(opp?.score?.value ?? opp?.score?.displayValue ?? 0);
        if (ms > os) return "W";
        if (ms < os) return "L";
        return "D";
      });
    }

    // โปรแกรมแข่งล่วงหน้าทั้งหมด (สูงสุด 10 นัดสำหรับหน้า รายการแข่งขัน และ 4 นัดสำหรับหน้าแรก)
    if (upcomingEvents.length) {
      const mappedUpcoming = upcomingEvents.slice(0, 10).map((ev) => {
        const comp = ev.competitions[0];
        const home = comp.competitors.find((c) => c.homeAway === "home");
        const away = comp.competitors.find((c) => c.homeAway === "away");
        const isHome = String(home?.team?.id) === MAN_CITY_ESPN_ID;
        const opp = isHome ? away : home;
        const dt = formatThaiDateTime(ev.date);
        return {
          id: ev.id,
          leagueSlug: ev.league?.slug || "eng.1",
          date: dt.date,
          time: dt.time,
          competition: ev.league?.shortName || ev.seasonType?.name || "Matchday",
          opponent: opp?.team?.shortDisplayName || opp?.team?.displayName || "Opponent",
          opponentThai: opp?.team?.displayName || "",
          opponentCrest: opp?.team?.logos?.[0]?.href || "images/crests/premier_league.png",
          venue: `${isHome ? "เหย้า" : "เยือน"} • ${comp.venue?.fullName || "Stadium"}`,
          isHome
        };
      });
      patch.upcomingFixtures = mappedUpcoming.slice(0, 4);
      patch.allUpcomingFixtures = mappedUpcoming;
    }

    // ผลการแข่งขันล่าสุด + แมตช์สด (สำหรับหน้ารายการแข่งขัน กดดูคะแนน & MOTM รายแมตช์)
    const recentList = [...(liveEvent ? [liveEvent] : []), ...completedEvents.slice(-8).reverse()];
    if (recentList.length) {
      patch.recentMatches = recentList.map((ev) => {
        const comp = ev.competitions[0];
        const home = comp.competitors.find((c) => c.homeAway === "home");
        const away = comp.competitors.find((c) => c.homeAway === "away");
        const dt = formatThaiDateTime(ev.date);
        const hScore = Number(home?.score?.displayValue ?? home?.score?.value ?? 0);
        const aScore = Number(away?.score?.displayValue ?? away?.score?.value ?? 0);
        const isHomeCity = String(home?.team?.id) === MAN_CITY_ESPN_ID;
        const mciScore = isHomeCity ? hScore : aScore;
        const oppScore = isHomeCity ? aScore : hScore;
        const resultCode = comp.status?.type?.state === "in" ? "LIVE" : mciScore > oppScore ? "W" : mciScore < oppScore ? "L" : "D";

        return {
          id: ev.id,
          leagueSlug: ev.league?.slug || "eng.1",
          state: comp.status?.type?.state || "post",
          clock: formatMatchClock(comp.status) || "FT",
          competition: ev.league?.shortName || ev.seasonType?.name || "Matchday",
          date: dt.date,
          time: dt.time,
          venue: comp.venue?.fullName || "Stadium",
          resultCode,
          homeName: (home?.team?.shortDisplayName || "HOME").toUpperCase(),
          homeCrest: String(home?.team?.id) === MAN_CITY_ESPN_ID ? "images/crests/mancity.png" : (home?.team?.logos?.[0]?.href || ""),
          homeScore: hScore,
          awayName: (away?.team?.shortDisplayName || "AWAY").toUpperCase(),
          awayCrest: String(away?.team?.id) === MAN_CITY_ESPN_ID ? "images/crests/mancity.png" : (away?.team?.logos?.[0]?.href || ""),
          awayScore: aScore
        };
      });
    }

    // นัดสด หรือ นัดถัดไป + ผลนัดล่าสุดจริง
    const activeMatchEv = liveEvent || completedEvents[completedEvents.length - 1];
    const nextEv = upcomingEvents[0];

    if (activeMatchEv || nextEv) {
      const nextComp = nextEv?.competitions?.[0];
      const nextHome = nextComp?.competitors?.find((c) => c.homeAway === "home");
      const nextAway = nextComp?.competitors?.find((c) => c.homeAway === "away");
      const nextIsHome = String(nextHome?.team?.id) === MAN_CITY_ESPN_ID;
      const nextOpp = nextIsHome ? nextAway : nextHome;

      const baseMatch = { ...currentData.liveMatch };
      if (nextEv) {
        baseMatch.nextKickoffISO = nextEv.date;
        baseMatch.nextOpponent = (nextOpp?.team?.shortDisplayName || "OPPONENT").toUpperCase();
        baseMatch.nextOpponentThai = nextOpp?.team?.displayName || "";
        baseMatch.nextOpponentCrest = nextOpp?.team?.logos?.[0]?.href || baseMatch.nextOpponentCrest;
        baseMatch.nextCompetition = nextEv.league?.name || nextEv.seasonType?.name || "PREMIER LEAGUE";
        baseMatch.nextVenue = nextComp?.venue?.fullName || "Etihad Stadium";
      }

      if (activeMatchEv) {
        const comp = activeMatchEv.competitions[0];
        const home = comp.competitors.find((c) => c.homeAway === "home");
        const away = comp.competitors.find((c) => c.homeAway === "away");
        const dt = formatThaiDateTime(activeMatchEv.date);

        baseMatch.status = liveEvent ? "LIVE" : "UPCOMING";
        baseMatch.minute = formatMatchClock(comp.status);
        baseMatch.competition = (activeMatchEv.league?.name || activeMatchEv.seasonType?.name || "PREMIER LEAGUE").toUpperCase();
        baseMatch.stadium = comp.venue?.fullName || "Etihad Stadium";
        baseMatch.dateThai = dt.full;
        baseMatch.homeTeam = {
          name: (home?.team?.shortDisplayName || "HOME").toUpperCase(),
          thaiName: String(home?.team?.id) === MAN_CITY_ESPN_ID ? "แมนเชสเตอร์ ซิตี้" : (home?.team?.displayName || ""),
          short: home?.team?.abbreviation || "HOM",
          score: Number(home?.score?.displayValue ?? home?.score?.value ?? 0),
          crest: String(home?.team?.id) === MAN_CITY_ESPN_ID ? "images/crests/mancity.png" : (home?.team?.logos?.[0]?.href || "")
        };
        baseMatch.awayTeam = {
          name: (away?.team?.shortDisplayName || "AWAY").toUpperCase(),
          thaiName: String(away?.team?.id) === MAN_CITY_ESPN_ID ? "แมนเชสเตอร์ ซิตี้" : (away?.team?.displayName || ""),
          short: away?.team?.abbreviation || "AWY",
          score: Number(away?.score?.displayValue ?? away?.score?.value ?? 0),
          crest: String(away?.team?.id) === MAN_CITY_ESPN_ID ? "images/crests/mancity.png" : (away?.team?.logos?.[0]?.href || "")
        };
        baseMatch.latestResultLabel = `${baseMatch.homeTeam.name} ${baseMatch.homeTeam.score} - ${baseMatch.awayTeam.score} ${baseMatch.awayTeam.name} (${dt.date})`;

        // ดึง Summary ของแมตช์จริงเพื่อเอา Events & คำนวณเรตติ้ง/MOTM จริง
        const leagueSlug = activeMatchEv.league?.slug || "eng.1";
        try {
          const sumRes = await fetch(
            `https://site.api.espn.com/apis/site/v2/sports/soccer/${leagueSlug}/summary?event=${activeMatchEv.id}`
          );
          if (sumRes.ok) {
            const sumJson = await sumRes.json();
            const parsed = parseMatchSummaryToRatings(sumJson, currentData.squad);
            if (parsed.events.length) baseMatch.events = parsed.events;
            if (parsed.playerRatings) baseMatch.playerRatings = parsed.playerRatings;
            if (parsed.lineups && parsed.lineups.length) baseMatch.lineups = parsed.lineups;
          }
        } catch (err) {
          console.warn("ดึง summary แมตช์ไม่สำเร็จ ใช้ข้อมูลล่าสุดในระบบแทน:", err);
        }
      }

      patch.liveMatch = baseMatch;
    }

    patch.completedMatchRefs = completedEvents.map((ev) => ({
      id: ev.id,
      leagueSlug: ev.league?.slug || "eng.1"
    }));

    return patch;
  }

  async function fetchMatchDetailById(eventId, leagueSlug, squad) {
    const slug = leagueSlug || "eng.1";
    const res = await fetch(
      `https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/summary?event=${eventId}`
    );
    if (!res.ok) throw new Error("Summary unavailable");
    const json = await res.json();
    return parseMatchSummaryToRatings(json, squad);
  }

  // รวมสถิติจริงของนักเตะแมนซิ "ครบทุกรายการ" (PL + UCL + FA Cup + Carabao Cup) จากทุกนัดที่แข่งจบแล้วในฤดูกาลนี้
  async function fetchAllCompSquadStats(matchRefs, baseSquad) {
    if (!Array.isArray(matchRefs) || !matchRefs.length || !Array.isArray(baseSquad)) return null;

    const totals = {};
    const BATCH_SIZE = 6;

    for (let i = 0; i < matchRefs.length; i += BATCH_SIZE) {
      const batch = matchRefs.slice(i, i + BATCH_SIZE);
      const responses = await Promise.allSettled(
        batch.map((m) =>
          fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/${m.leagueSlug}/summary?event=${m.id}`)
            .then((r) => (r.ok ? r.json() : null))
        )
      );

      for (const res of responses) {
        if (res.status !== "fulfilled" || !res.value) continue;
        const sum = res.value;
        const rosters = sum.rosters || [];
        const mciRoster = rosters.find((r) => String(r.team?.id) === MAN_CITY_ESPN_ID);
        if (!mciRoster || !Array.isArray(mciRoster.roster)) continue;

        // นับประตูจาก keyEvents สำรองเผื่อบางนัดบอลถ้วย ESPN ไม่อัปเดต stats array
        const evGoals = new Map();
        for (const ke of sum.keyEvents || []) {
          const t = (ke.type?.text || "").toLowerCase();
          if (!t.includes("goal") || t.includes("own goal") || /own goal/i.test(ke.text || "")) continue;
          const tid = ke.team?.id ? String(ke.team.id) : "";
          if (tid && tid !== MAN_CITY_ESPN_ID) continue;
          const aid = ke.participants?.[0]?.athlete?.id ? String(ke.participants[0].athlete.id) : "";
          if (aid) evGoals.set(aid, (evGoals.get(aid) || 0) + 1);
        }

        const played = mciRoster.roster.filter((p) => p.starter || p.subbedIn);
        for (const entry of played) {
          const athlete = entry.athlete || {};
          const name = athlete.displayName || "";
          const local = matchLocalPlayerPhoto(name, baseSquad, entry.jersey);
          if (!local.id) continue;

          const statsArr = entry.stats || [];
          const statGoals = getStatVal(statsArr, "totalGoals", 0);
          const goals = Math.max(statGoals, athlete.id ? (evGoals.get(String(athlete.id)) || 0) : 0);
          const assists = getStatVal(statsArr, "goalAssists", 0);
          const shotsOnTarget = getStatVal(statsArr, "shotsOnTarget", 0);
          const saves = getStatVal(statsArr, "saves", 0);
          const yellowCards = getStatVal(statsArr, "yellowCards", 0);
          const redCards = getStatVal(statsArr, "redCards", 0);

          let score = 6.6;
          score += goals * 1.15;
          score += assists * 0.75;
          score += Math.min(shotsOnTarget, 4) * 0.22;
          score += Math.min(saves, 6) * 0.25;
          score -= yellowCards * 0.35;
          score -= redCards * 1.8;
          if (entry.starter) score += 0.25;
          score = Math.max(4.5, Math.min(9.9, Number(score.toFixed(1))));

          if (!totals[local.id]) {
            totals[local.id] = { apps: 0, goals: 0, assists: 0, ratingSum: 0, ratingCount: 0 };
          }
          totals[local.id].apps += 1;
          totals[local.id].goals += goals;
          totals[local.id].assists += assists;
          totals[local.id].ratingSum += score;
          totals[local.id].ratingCount += 1;
        }
      }
    }

    const result = {};
    for (const [id, t] of Object.entries(totals)) {
      result[id] = {
        apps: t.apps,
        goals: t.goals,
        assists: t.assists,
        rating: t.ratingCount ? Number((t.ratingSum / t.ratingCount).toFixed(1)) : 7.0
      };
    }
    return Object.keys(result).length ? result : null;
  }

  global.FRANKY_LIVE_API = {
    fetchLiveManCityData,
    fetchMatchDetailById,
    fetchAllCompSquadStats
  };
})(window);
