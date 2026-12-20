/**
 * PREMIER LEAGUE HUB — Unified Big Six Discord Matchday Notifier (Cloudflare Worker — 0 THB)
 * 1 Worker + 1 Cron Trigger ดูแลครบทั้ง 6 สโมสร Big Six (Man City, Chelsea, Liverpool, Arsenal, Man Utd, Spurs)
 * ใช้ ESPN Public API (ฟรี 100% ไม่ต้องใช้ API Key ฟุตบอล)
 *
 * สถาปัตยกรรมประหยัดโควต้า Cloudflare Free Plan:
 *  - ดึง ESPN Scoreboard กลางรอบเดียว (PL + UCL + UEL + FA Cup + Carabao Cup = 5 subrequests)
 *  - Cache match summary ตาม event.id ในรอบเดียวกัน (กรณี Big Six เจอกันเอง ดึง summary แค่ครั้งเดียว)
 *  - ใช้ KV Namespace ร่วมกัน (STATE_KV) โดยแยก prefix ตามชื่อทีม (mancity:, chelsea:, liverpool:, arsenal:, manutd:, spurs:)
 *  - แยก Discord Webhook ผ่าน Worker Secrets:
 *    WEBHOOK_MANCITY, WEBHOOK_CHELSEA, WEBHOOK_LIVERPOOL, WEBHOOK_ARSENAL, WEBHOOK_MANUTD, WEBHOOK_SPURS
 */

const GOLD_HEX = 0xe5b84b;
const YELLOW_HEX = 0xf59e0b;
const RED_HEX = 0xef4444;
const SUB_HEX = 0x10b981;

const LEAGUES = [
  { slug: "eng.1", fallbackName: "Premier League" },
  { slug: "uefa.champions", fallbackName: "UEFA Champions League" },
  { slug: "uefa.europa", fallbackName: "UEFA Europa League" },
  { slug: "eng.fa", fallbackName: "FA Cup" },
  { slug: "eng.league_cup", fallbackName: "Carabao Cup" }
];

const CLUBS = [
  {
    slug: "mancity",
    espnId: "382",
    shortName: "MAN CITY",
    thaiNickname: "เรือใบสีฟ้า",
    fullName: "Manchester City",
    defaultStadium: "Etihad Stadium",
    secretKey: "WEBHOOK_MANCITY",
    accentHex: 0x6cabdd,
    darkHex: 0x1c2c5b,
    avatarUrl: "https://a.espncdn.com/i/teamlogos/soccer/500/382.png"
  },
  {
    slug: "chelsea",
    espnId: "363",
    shortName: "CHELSEA",
    thaiNickname: "สิงห์บลูส์",
    fullName: "Chelsea",
    defaultStadium: "Stamford Bridge",
    secretKey: "WEBHOOK_CHELSEA",
    accentHex: 0x3b82f6,
    darkHex: 0x034694,
    avatarUrl: "https://a.espncdn.com/i/teamlogos/soccer/500/363.png"
  },
  {
    slug: "liverpool",
    espnId: "364",
    shortName: "LIVERPOOL",
    thaiNickname: "หงส์แดง",
    fullName: "Liverpool",
    defaultStadium: "Anfield",
    secretKey: "WEBHOOK_LIVERPOOL",
    accentHex: 0xc8102e,
    darkHex: 0x7f0b1d,
    avatarUrl: "https://a.espncdn.com/i/teamlogos/soccer/500/364.png"
  },
  {
    slug: "arsenal",
    espnId: "359",
    shortName: "ARSENAL",
    thaiNickname: "ปืนใหญ่",
    fullName: "Arsenal",
    defaultStadium: "Emirates Stadium",
    secretKey: "WEBHOOK_ARSENAL",
    accentHex: 0xef0107,
    darkHex: 0x9c0a0e,
    avatarUrl: "https://a.espncdn.com/i/teamlogos/soccer/500/359.png"
  },
  {
    slug: "manutd",
    espnId: "360",
    shortName: "MAN UTD",
    thaiNickname: "ปีศาจแดง",
    fullName: "Manchester United",
    defaultStadium: "Old Trafford",
    secretKey: "WEBHOOK_MANUTD",
    accentHex: 0xda291c,
    darkHex: 0x8a1510,
    avatarUrl: "https://a.espncdn.com/i/teamlogos/soccer/500/360.png"
  },
  {
    slug: "spurs",
    espnId: "367",
    shortName: "SPURS",
    thaiNickname: "ไก่เดือยทอง",
    fullName: "Tottenham Hotspur",
    defaultStadium: "Tottenham Hotspur Stadium",
    secretKey: "WEBHOOK_SPURS",
    accentHex: 0x93c5fd,
    darkHex: 0x132257,
    avatarUrl: "https://a.espncdn.com/i/teamlogos/soccer/500/367.png"
  }
];

async function sendDiscordEmbed(webhookUrl, club, embed) {
  if (!webhookUrl) return false;
  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: `${club.shortName} MATCHDAY`,
        avatar_url: club.avatarUrl,
        embeds: [embed]
      })
    });
    if (!res.ok) {
      console.error(`[Discord] ${club.slug} webhook HTTP ${res.status}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`[Discord] ${club.slug} fetch error:`, err?.message || err);
    return false;
  }
}

function formatScorerTag(team, isOwnGoal) {
  if (isOwnGoal) return " (OG)";
  const cleanTeam = String(team || "").trim();
  return cleanTeam ? ` (${cleanTeam})` : "";
}

function buildPreMatchEmbed(club, { opponent, competition, stadium, kickoffThai }) {
  return {
    title: `⏰ แจ้งเตือนก่อนแข่ง! ${club.shortName} vs ${opponent}`,
    description: `การแข่งขันกำลังจะเริ่มในอีกไม่ถึง 1 ชั่วโมง เตรียมเชียร์${club.thaiNickname}ได้เลย!`,
    color: club.accentHex,
    thumbnail: { url: club.avatarUrl },
    fields: [
      { name: "รายการ", value: competition, inline: true },
      { name: "สนาม", value: stadium, inline: true },
      { name: "เวลาคิกออฟ", value: kickoffThai, inline: false }
    ],
    footer: { text: `${club.shortName} • Premier League Hub Matchday Notifier` },
    timestamp: new Date().toISOString()
  };
}

function buildLineupEmbed(club, { opponent, competition, stadium, kickoffThai, starters, subs }) {
  const xiLines = starters
    .slice(0, 11)
    .map((p) => `\`#${String(p.jersey || "-").padStart(2, " ")}\` **${p.name}**${p.captain ? " *(C)*" : ""}`)
    .join("\n");
  const subLines = subs.length
    ? subs.map((p) => (p.jersey ? `#${p.jersey} ${p.name}` : p.name)).join(" • ")
    : "-";

  return {
    title: `📋 11 ตัวจริง ${club.shortName} พบ ${opponent}`,
    description: `**${competition}** • ${stadium}${kickoffThai ? `\n🕒 คิกออฟ: ${kickoffThai}` : ""}`,
    color: club.accentHex,
    thumbnail: { url: club.avatarUrl },
    fields: [
      { name: "⚽ Starting XI (11 ตัวจริง)", value: xiLines || "-", inline: false },
      { name: "🔄 ตัวสำรอง (Subs)", value: subLines, inline: false }
    ],
    footer: { text: `${club.shortName} • Official Starting XI` },
    timestamp: new Date().toISOString()
  };
}

function buildKickoffEmbed(club, { homeName, awayName, competition, stadium }) {
  return {
    title: `📣 KICK-OFF! ${homeName} vs ${awayName}`,
    description: `เริ่มการแข่งขันแล้ว! **${competition}**\n🏟️ ${stadium}`,
    color: club.darkHex,
    thumbnail: { url: club.avatarUrl },
    footer: { text: `${club.shortName} • Live Kick-off` },
    timestamp: new Date().toISOString()
  };
}

function buildGoalEmbed(club, { scorer, team, minute, homeName, homeScore, awayName, awayScore, detail, isOwnGoal }) {
  const tag = formatScorerTag(team, isOwnGoal);
  const minText = minute ? `นาทีที่ ${minute} — ` : "";
  return {
    title: `⚽ GOAL!! ${minText}${scorer}${tag}`,
    description: detail || (isOwnGoal ? "ทำเข้าประตูตัวเอง (OG)" : "ทำประตูได้สำเร็จ!"),
    color: club.accentHex,
    fields: [
      { name: "สกอร์ล่าสุด", value: `**${homeName} ${homeScore} - ${awayScore} ${awayName}**`, inline: false }
    ],
    footer: { text: `${club.shortName} • Live Goal Alert` },
    timestamp: new Date().toISOString()
  };
}

function buildCardEmbed(club, { cardType, player, team, minute }) {
  const isRed = cardType === "red";
  const cleanTeam = String(team || "").trim();
  const teamTag = cleanTeam ? ` (${cleanTeam})` : "";
  return {
    title: `${isRed ? "🟥 ใบแดง!" : "🟨 ใบเหลือง"} ${minute ? `นาทีที่ ${minute}` : ""}`.trim(),
    description: `**${player}**${teamTag} ได้รับ${isRed ? "ใบแดงไล่ออกจากสนาม" : "ใบเหลือง"}`,
    color: isRed ? RED_HEX : YELLOW_HEX,
    footer: { text: `${club.shortName} • Live Card Alert` },
    timestamp: new Date().toISOString()
  };
}

function buildSubEmbed(club, { playerIn, playerOut, team, minute, detail }) {
  const cleanTeam = String(team || "").trim();
  const teamTag = cleanTeam ? ` (${cleanTeam})` : "";
  const lines = [];
  if (playerIn) lines.push(`🟢 **เข้า (IN):** ${playerIn}`);
  if (playerOut) lines.push(`🔴 **ออก (OUT):** ${playerOut}`);
  const desc = lines.length ? lines.join("\n") : (detail || "มีการเปลี่ยนตัวผู้เล่น");
  return {
    title: `🔄 เปลี่ยนตัวผู้เล่น${teamTag} ${minute ? `นาทีที่ ${minute}` : ""}`.trim(),
    description: desc,
    color: SUB_HEX,
    footer: { text: `${club.shortName} • Live Substitution` },
    timestamp: new Date().toISOString()
  };
}

function buildHalfTimeEmbed(club, { homeName, homeScore, awayName, awayScore, competition, scorersText }) {
  const fields = [
    { name: "สกอร์พักครึ่ง", value: `**${homeName} ${homeScore} - ${awayScore} ${awayName}**`, inline: false }
  ];
  if (scorersText) {
    fields.push({ name: "⚽ ผู้ทำประตูครึ่งแรก", value: scorersText, inline: false });
  }
  return {
    title: `⏸️ พักครึ่ง! ${homeName} ${homeScore} - ${awayScore} ${awayName}`,
    description: competition ? `จบครึ่งแรก • ${competition}` : "จบครึ่งแรก เตรียมลุ้นต่อในครึ่งหลัง!",
    color: club.accentHex,
    fields,
    footer: { text: `${club.shortName} • Half-Time Summary` },
    timestamp: new Date().toISOString()
  };
}

function buildFullTimeEmbed(club, { homeName, homeScore, awayName, awayScore, competition, scorersText, motmName, motmRating, motmSummary }) {
  const fields = [];
  if (scorersText) {
    fields.push({ name: "⚽ ผู้ทำประตู", value: scorersText, inline: false });
  }
  const motmValue = motmName
    ? `**${motmName}** — คะแนน **${motmRating} / 10**${motmSummary ? `\n${motmSummary}` : ""}`
    : "คำนวณจากสถิติจริงในเกม";
  fields.push({
    name: "★ Man of the Match",
    value: motmValue,
    inline: false
  });
  return {
    title: `🏁 จบเกม! ${homeName} ${homeScore} - ${awayScore} ${awayName}`,
    description: competition ? `สรุปผลการแข่งขันเต็มเวลา • ${competition}` : "สรุปผลการแข่งขันเต็มเวลา",
    color: GOLD_HEX,
    thumbnail: { url: club.avatarUrl },
    fields,
    footer: { text: `${club.shortName} • Full-Time Summary` },
    timestamp: new Date().toISOString()
  };
}

function getStatVal(statsArr, name, fallback = 0) {
  if (!Array.isArray(statsArr)) return fallback;
  const found = statsArr.find((s) => s.name === name);
  if (!found) return fallback;
  const num = Number(found.value);
  return Number.isFinite(num) ? num : fallback;
}

function computeClubMotmFromSummary(sum, clubEspnId) {
  const rosters = sum?.rosters || [];
  const clubRoster = rosters.find((r) => String(r.team?.id) === String(clubEspnId));
  if (!clubRoster || !Array.isArray(clubRoster.roster)) return null;

  const played = clubRoster.roster.filter((p) => p.starter || p.subbedIn);
  if (!played.length) return null;

  const evGoals = new Map();
  for (const ke of sum?.keyEvents || []) {
    const t = (ke.type?.text || "").toLowerCase();
    if (!t.includes("goal") || t.includes("own goal") || /own goal/i.test(ke.text || "")) continue;
    const tid = ke.team?.id ? String(ke.team.id) : "";
    if (tid && tid !== String(clubEspnId)) continue;
    const aid = ke.participants?.[0]?.athlete?.id ? String(ke.participants[0].athlete.id) : "";
    if (aid) evGoals.set(aid, (evGoals.get(aid) || 0) + 1);
  }

  let best = null;
  for (const entry of played) {
    const athlete = entry.athlete || {};
    const name = athlete.displayName || athlete.shortName || "";
    if (!name) continue;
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

    const statParts = [];
    if (goals > 0) statParts.push(`ยิง ${goals} ประตู`);
    if (assists > 0) statParts.push(`แอสซิสต์ ${assists}`);
    if (shotsOnTarget > 0) statParts.push(`ยิงเข้ากรอบ ${shotsOnTarget}`);
    if (saves > 0) statParts.push(`เซฟ ${saves} ครั้ง`);

    if (!best || score > best.scoreNum || (score === best.scoreNum && goals > best.goals)) {
      best = {
        name,
        scoreNum: score,
        rating: score.toFixed(1),
        goals,
        assists,
        summary: statParts.join(" • ")
      };
    }
  }
  return best;
}

function resolveEventTeamName(ke, home, away) {
  const direct = ke?.team?.shortDisplayName || ke?.team?.displayName || ke?.team?.abbreviation || "";
  if (direct) return direct;
  const tid = ke?.team?.id ? String(ke.team.id) : "";
  if (tid && home?.team?.id && String(home.team.id) === tid) {
    return home.team.shortDisplayName || home.team.displayName || "";
  }
  if (tid && away?.team?.id && String(away.team.id) === tid) {
    return away.team.shortDisplayName || away.team.displayName || "";
  }
  return "";
}

function extractClubLineupFromSummary(sum, clubEspnId) {
  const rosters = sum?.rosters || [];
  const clubRoster = rosters.find((r) => String(r.team?.id) === String(clubEspnId));
  if (!clubRoster || !Array.isArray(clubRoster.roster)) return null;
  const starters = [];
  const subs = [];
  for (const item of clubRoster.roster) {
    const entry = {
      name: item.athlete?.displayName || item.athlete?.shortName || "",
      jersey: item.jersey || item.athlete?.jersey || "",
      captain: Boolean(item.captain)
    };
    if (!entry.name) continue;
    if (item.starter) starters.push(entry);
    else subs.push(entry);
  }
  if (starters.length < 11) return null;
  return { starters, subs };
}

function formatUtcDate(dateObj) {
  const y = dateObj.getUTCFullYear();
  const m = String(dateObj.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getUTCDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

async function fetchCentralScoreboards() {
  const todayUtc = formatUtcDate(new Date());

  // 1) ดึง Scoreboard หลักแบบไม่ใส่ ?dates= (ESPN คืนแมตช์รอบปัจจุบัน/สดครบถ้วนกว่าแบบช่วงวันที่)
  const urls = LEAGUES.map((lg) => ({
    lg,
    url: `https://site.api.espn.com/apis/site/v2/sports/soccer/${lg.slug}/scoreboard`
  }));
  // เสริม Premier League รายวันแบบ single-day ป้องกันช่วงรอยต่อเปลี่ยนวัน UTC
  urls.push({
    lg: LEAGUES[0],
    url: `https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard?dates=${todayUtc}`
  });

  const results = await Promise.all(
    urls.map(async ({ lg, url }) => {
      try {
        const res = await fetch(url);
        if (!res.ok) return [];
        const json = await res.json();
        const leagueName = json?.leagues?.[0]?.name || lg.fallbackName;
        return (json?.events || []).map((ev) => ({
          event: ev,
          leagueSlug: lg.slug,
          leagueName
        }));
      } catch {
        return [];
      }
    })
  );

  // Deduplicate by event.id
  const map = new Map();
  for (const list of results) {
    for (const item of list) {
      if (item?.event?.id) map.set(String(item.event.id), item);
    }
  }
  return Array.from(map.values());
}

async function getEventSummaryCached(summaryCache, leagueSlug, eventId) {
  const key = `${leagueSlug}:${eventId}`;
  if (summaryCache.has(key)) return summaryCache.get(key);
  try {
    const res = await fetch(
      `https://site.api.espn.com/apis/site/v2/sports/soccer/${leagueSlug}/summary?event=${eventId}`
    );
    const data = res.ok ? await res.json() : null;
    summaryCache.set(key, data);
    return data;
  } catch {
    summaryCache.set(key, null);
    return null;
  }
}

async function processClub(club, allItems, env, summaryCache) {
  const webhookUrl = env[club.secretKey];
  if (!webhookUrl) {
    return { club: club.slug, status: "skipped_no_webhook" };
  }
  if (!env.STATE_KV) {
    return { club: club.slug, status: "missing_kv" };
  }

  const kvKey = (suffix) => `${club.slug}:${suffix}`;
  const clubItems = allItems.filter(({ event }) => {
    const competitors = event.competitions?.[0]?.competitors || [];
    return competitors.some((c) => String(c.team?.id) === club.espnId);
  });

  if (!clubItems.length) {
    return { club: club.slug, status: "no_match_today" };
  }

  const nowMs = Date.now();

  // 1) Pre-match (60 นาที) + Starting XI (ตั้งแต่ 90 นาทีก่อนแข่ง)
  const upcomingItem = clubItems.find(({ event }) => {
    const st = event.competitions?.[0]?.status?.type?.state;
    const diffMin = (new Date(event.date).getTime() - nowMs) / 60000;
    return (st === "pre" && diffMin > 0 && diffMin <= 90) || (st === "in" && diffMin >= -15);
  });

  if (upcomingItem) {
    const { event: upEv, leagueSlug, leagueName } = upcomingItem;
    const comp = upEv.competitions[0];
    const opp = comp.competitors.find((c) => String(c.team?.id) !== club.espnId);
    const kickoffThai = new Date(upEv.date).toLocaleString("th-TH", { timeZone: "Asia/Bangkok" });
    const diffMin = (new Date(upEv.date).getTime() - nowMs) / 60000;

    // 1a) ก่อนแข่ง 60 นาที
    const preKey = kvKey(`pre_${upEv.id}`);
    if (diffMin > 0 && diffMin <= 60 && !(await env.STATE_KV.get(preKey))) {
      const sent = await sendDiscordEmbed(
        webhookUrl,
        club,
        buildPreMatchEmbed(club, {
          opponent: opp?.team?.shortDisplayName || "Opponent",
          competition: leagueName,
          stadium: comp.venue?.fullName || club.defaultStadium,
          kickoffThai
        })
      );
      if (sent) await env.STATE_KV.put(preKey, "1", { expirationTtl: 86400 });
    }

    // 1b) รายชื่อ 11 ตัวจริง (แบบข้อความ)
    const lineupKey = kvKey(`lineup_${upEv.id}`);
    if (!(await env.STATE_KV.get(lineupKey))) {
      const sum = await getEventSummaryCached(summaryCache, leagueSlug, upEv.id);
      const lineup = sum ? extractClubLineupFromSummary(sum, club.espnId) : null;
      if (lineup) {
        const sent = await sendDiscordEmbed(
          webhookUrl,
          club,
          buildLineupEmbed(club, {
            opponent: opp?.team?.shortDisplayName || "Opponent",
            competition: leagueName,
            stadium: comp.venue?.fullName || club.defaultStadium,
            kickoffThai,
            starters: lineup.starters,
            subs: lineup.subs
          })
        );
        if (sent) await env.STATE_KV.put(lineupKey, "1", { expirationTtl: 86400 });
      }
    }
  }

  // 2) แมตช์สด (Kick-off / ประตู / ใบเหลือง-แดง / พักครึ่ง) หรือ เพิ่งจบเกม (FT)
  const liveOrRecentItem = clubItems.find(({ event }) => {
    const st = event.competitions?.[0]?.status?.type?.state;
    const ageHours = (nowMs - new Date(event.date).getTime()) / 3600000;
    return st === "in" || (st === "post" && ageHours >= 0 && ageHours <= 4);
  });

  if (!liveOrRecentItem) {
    return { club: club.slug, status: "idle" };
  }

  const { event: liveEv, leagueSlug, leagueName } = liveOrRecentItem;
  const comp = liveEv.competitions[0];
  const home = comp.competitors.find((c) => c.homeAway === "home");
  const away = comp.competitors.find((c) => c.homeAway === "away");
  const homeName = home?.team?.shortDisplayName || "HOME";
  const awayName = away?.team?.shortDisplayName || "AWAY";
  const homeScore = home?.score ?? "0";
  const awayScore = away?.score ?? "0";

  // 2a) Kick-off
  if (comp.status?.type?.state === "in") {
    const koKey = kvKey(`ko_${liveEv.id}`);
    if (!(await env.STATE_KV.get(koKey))) {
      const sent = await sendDiscordEmbed(
        webhookUrl,
        club,
        buildKickoffEmbed(club, {
          homeName,
          awayName,
          competition: leagueName,
          stadium: comp.venue?.fullName || club.defaultStadium
        })
      );
      if (sent) await env.STATE_KV.put(koKey, "1", { expirationTtl: 86400 });
    }
  }

  const sum = await getEventSummaryCached(summaryCache, leagueSlug, liveEv.id);
  if (!sum) {
    return { club: club.slug, status: "summary_unavailable" };
  }

  // 2b) ประตู (OG แสดง (OG) ชัดเจน ไม่มีวงเล็บว่าง), ใบเหลือง/ใบแดง และเปลี่ยนตัวผู้เล่น (เฉพาะระหว่างแข่งสด)
  const isMatchLive = comp.status?.type?.state === "in";
  for (const ke of sum?.keyEvents || []) {
    const t = (ke.type?.text || "").toLowerCase();
    const isGoal = t.includes("goal");
    const isYellow = t.includes("yellow");
    const isRed = t.includes("red");
    const isSub = t.includes("substitution") || String(ke.type?.type || "").toLowerCase() === "substitution";
    if (!isGoal && !isYellow && !isRed && !(isSub && isMatchLive)) continue;

    const evKey = kvKey(`ev_${liveEv.id}_${ke.id || ke.clock?.displayValue}_${t}`);
    if (await env.STATE_KV.get(evKey)) continue;

    const player = ke.participants?.[0]?.athlete?.displayName || ke.shortText || "Player";
    const team = resolveEventTeamName(ke, home, away);
    const minute = ke.clock?.displayValue || "";
    const isOwnGoal = t.includes("own goal") || /own goal/i.test(ke.text || "");

    let sent = false;
    if (isGoal) {
      sent = await sendDiscordEmbed(
        webhookUrl,
        club,
        buildGoalEmbed(club, {
          scorer: player,
          team,
          minute,
          homeName,
          homeScore,
          awayName,
          awayScore,
          detail: ke.text,
          isOwnGoal
        })
      );
    } else if (isSub) {
      const playerIn = ke.participants?.[0]?.athlete?.displayName || "";
      const playerOut = ke.participants?.[1]?.athlete?.displayName || "";
      sent = await sendDiscordEmbed(
        webhookUrl,
        club,
        buildSubEmbed(club, {
          playerIn,
          playerOut,
          team,
          minute,
          detail: ke.text
        })
      );
    } else {
      sent = await sendDiscordEmbed(
        webhookUrl,
        club,
        buildCardEmbed(club, {
          cardType: isRed ? "red" : "yellow",
          player,
          team,
          minute
        })
      );
    }
    if (sent) await env.STATE_KV.put(evKey, "1", { expirationTtl: 86400 });
  }

  // 2c) พักครึ่ง (Half-Time)
  const stTypeName = String(comp.status?.type?.name || "").toUpperCase();
  const stShort = String(comp.status?.type?.shortDetail || "").toUpperCase();
  const stDesc = String(comp.status?.type?.description || "").toLowerCase();
  const isHalfTime =
    stTypeName === "STATUS_HALFTIME" ||
    stShort === "HT" ||
    stDesc.includes("halftime") ||
    stDesc.includes("half time");

  if (isHalfTime) {
    const htKey = kvKey(`ht_${liveEv.id}`);
    if (!(await env.STATE_KV.get(htKey))) {
      const goalLines = (sum?.keyEvents || [])
        .filter((ke) => (ke.type?.text || "").toLowerCase().includes("goal"))
        .map((ke) => {
          const p = ke.participants?.[0]?.athlete?.displayName || ke.shortText || "Player";
          const tName = resolveEventTeamName(ke, home, away);
          const isOG = (ke.type?.text || "").toLowerCase().includes("own goal") || /own goal/i.test(ke.text || "");
          const tag = formatScorerTag(tName, isOG);
          const m = ke.clock?.displayValue || "";
          return `• ${m} **${p}**${tag}`;
        });
      const sent = await sendDiscordEmbed(
        webhookUrl,
        club,
        buildHalfTimeEmbed(club, {
          homeName,
          homeScore,
          awayName,
          awayScore,
          competition: leagueName,
          scorersText: goalLines.join("\n")
        })
      );
      if (sent) await env.STATE_KV.put(htKey, "1", { expirationTtl: 86400 });
    }
  }

  // 3) จบเกม (Full-Time + ผู้ทำประตู + MOTM คำนวณจากสถิติจริง)
  if (comp.status?.type?.state === "post") {
    const ftKey = kvKey(`ft_${liveEv.id}`);
    if (!(await env.STATE_KV.get(ftKey))) {
      const goalLines = (sum?.keyEvents || [])
        .filter((ke) => (ke.type?.text || "").toLowerCase().includes("goal"))
        .map((ke) => {
          const p = ke.participants?.[0]?.athlete?.displayName || ke.shortText || "Player";
          const tName = resolveEventTeamName(ke, home, away);
          const isOG = (ke.type?.text || "").toLowerCase().includes("own goal") || /own goal/i.test(ke.text || "");
          const tag = formatScorerTag(tName, isOG);
          const m = ke.clock?.displayValue || "";
          return `• ${m} **${p}**${tag}`;
        });
      const motm = computeClubMotmFromSummary(sum, club.espnId);
      const sent = await sendDiscordEmbed(
        webhookUrl,
        club,
        buildFullTimeEmbed(club, {
          homeName,
          homeScore,
          awayName,
          awayScore,
          competition: leagueName,
          scorersText: goalLines.join("\n"),
          motmName: motm?.name || "",
          motmRating: motm?.rating || "",
          motmSummary: motm?.summary || ""
        })
      );
      if (sent) await env.STATE_KV.put(ftKey, "1", { expirationTtl: 86400 });
    }
  }

  return { club: club.slug, status: comp.status?.type?.state || "checked", eventId: liveEv.id };
}

async function runAllClubsCheck(env) {
  const allItems = await fetchCentralScoreboards();
  const summaryCache = new Map();
  const results = [];

  for (const club of CLUBS) {
    const r = await processClub(club, allItems, env, summaryCache);
    results.push(r);
  }

  return {
    ok: true,
    checkedAt: new Date().toISOString(),
    totalScoreboardEvents: allItems.length,
    clubs: results
  };
}

/* =========================================================
   PACKS CLOUD ACCOUNT API (0 THB Free Stack — Cloudflare KV)
   Keys: packs_user:{u}, packs_data:{u}, packs_sess:{token}
   ========================================================= */
const PACKS_SESSION_TTL = 60 * 60 * 24 * 30; // 30 days
const PACKS_MAX_STATE_BYTES = 65536; // 64 KB cap

function isAllowedOrigin(origin) {
  if (!origin) return false;
  try {
    const u = new URL(origin);
    if (u.hostname === "premier-league-hub.pages.dev" || u.hostname.endsWith(".premier-league-hub.pages.dev")) {
      return true;
    }
    if (u.hostname === "localhost" || u.hostname === "127.0.0.1") {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function corsHeadersFor(request) {
  const origin = request.headers.get("Origin") || "";
  const allowOrigin = isAllowedOrigin(origin) ? origin : "https://premier-league-hub.pages.dev";
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function jsonWithCors(request, body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeadersFor(request)
    }
  });
}

function randomHex(byteLen = 16) {
  const bytes = new Uint8Array(byteLen);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const hashBuf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuf), (b) => b.toString(16).padStart(2, "0")).join("");
}

function normalizeAccessCode(raw) {
  return String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
}

function getBearerToken(request) {
  const auth = request.headers.get("Authorization") || "";
  const match = auth.match(/^Bearer\s+([a-zA-Z0-9_-]{16,128})$/);
  return match ? match[1] : "";
}

function sanitizePacksState(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const cleaned = {
    welcomeGranted: Boolean(raw.welcomeGranted),
    dailyClaimedDate: typeof raw.dailyClaimedDate === "string" ? raw.dailyClaimedDate.slice(0, 16) : "",
    dupPoints: Number.isFinite(Number(raw.dupPoints)) ? Math.max(0, Math.min(999, Math.floor(Number(raw.dupPoints)))) : 0,
    packs: {
      daily: Math.max(0, Math.min(999, Math.floor(Number(raw.packs?.daily) || 0))),
      silver: Math.max(0, Math.min(999, Math.floor(Number(raw.packs?.silver) || 0))),
      platinum: Math.max(0, Math.min(999, Math.floor(Number(raw.packs?.platinum) || 0))),
      gold: Math.max(0, Math.min(999, Math.floor(Number(raw.packs?.gold) || 0))),
      mystery: raw.packs && raw.packs.mystery !== undefined
        ? Math.max(0, Math.min(99, Math.floor(Number(raw.packs.mystery) || 0)))
        : 0
    },
    collection: raw.collection && typeof raw.collection === "object" && !Array.isArray(raw.collection) ? raw.collection : {},
    predictions: raw.predictions && typeof raw.predictions === "object" && !Array.isArray(raw.predictions) ? raw.predictions : {},
    cityWinClaimed: raw.cityWinClaimed && typeof raw.cityWinClaimed === "object" && !Array.isArray(raw.cityWinClaimed) ? raw.cityWinClaimed : {}
  };
  const serialized = JSON.stringify(cleaned);
  if (serialized.length > PACKS_MAX_STATE_BYTES) return null;
  return cleaned;
}

async function handlePacksApi(request, env, url) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeadersFor(request) });
  }
  if (!env.STATE_KV) {
    return jsonWithCors(request, { ok: false, error: "ระบบจัดเก็บคลาวด์ไม่พร้อมใช้งาน" }, 500);
  }

  const path = url.pathname;

  // POST /api/packs/login (Pre-issued VIP Access Code)
  if (path === "/api/packs/login" && request.method === "POST") {
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonWithCors(request, { ok: false, error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
    }

    const code = normalizeAccessCode(body.code);
    if (code.length < 6 || code.length > 40) {
      return jsonWithCors(request, { ok: false, error: "กรุณากรอกรหัสผ่านให้ถูกต้อง" }, 400);
    }

    const codeHash = await sha256Hex(`plhub_v1:${code}`);
    const codeKey = `packs_code:${codeHash}`;
    const codeRaw = await env.STATE_KV.get(codeKey);
    if (!codeRaw) {
      return jsonWithCors(request, { ok: false, error: "รหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง" }, 401);
    }

    let account;
    try {
      account = JSON.parse(codeRaw);
    } catch {
      return jsonWithCors(request, { ok: false, error: "ข้อมูลบัญชีเสียหาย" }, 500);
    }

    const dataKey = `packs_data:${codeHash}`;
    let savedState = null;
    let updatedAt = null;
    let migrated = false;

    const dataRaw = await env.STATE_KV.get(dataKey);
    if (dataRaw) {
      try {
        const parsed = JSON.parse(dataRaw);
        savedState = parsed.state || null;
        updatedAt = parsed.updatedAt || null;
      } catch {
        // ignore corrupt state
      }
    } else if (body.initialState) {
      // โอนข้อมูลจากโหมดผู้เยี่ยมชมขึ้นคลาวด์อัตโนมัติเมื่อใช้รหัสนี้ครั้งแรก (พร้อมเก็บวันที่รับสิทธิ์รายวันกันปั๊มซอง)
      const initial = sanitizePacksState(body.initialState);
      if (initial) {
        updatedAt = new Date().toISOString();
        await env.STATE_KV.put(dataKey, JSON.stringify({ state: initial, updatedAt }));
        savedState = initial;
        migrated = true;
      }
    }

    const isAdmin = Boolean(account.isAdmin || account.slot === 0);
    const defaultLabel = isAdmin ? "ADMIN" : `VIP #${String(account.slot).padStart(2, "0")}`;

    const token = `${crypto.randomUUID().replace(/-/g, "")}${randomHex(12)}`;
    await env.STATE_KV.put(
      `packs_sess:${token}`,
      JSON.stringify({ codeHash, slot: account.slot, isAdmin }),
      { expirationTtl: PACKS_SESSION_TTL }
    );

    return jsonWithCors(request, {
      ok: true,
      token,
      slot: account.slot,
      isAdmin,
      displayName: account.displayName || defaultLabel,
      state: savedState,
      updatedAt,
      migrated
    });
  }

  // Authenticated routes: /api/packs/state, /api/packs/sync, /api/packs/profile, /api/packs/logout
  const token = getBearerToken(request);
  if (!token) {
    return jsonWithCors(request, { ok: false, error: "กรุณาเข้าสู่ระบบก่อน" }, 401);
  }

  const sessRaw = await env.STATE_KV.get(`packs_sess:${token}`);
  if (!sessRaw) {
    return jsonWithCors(request, { ok: false, error: "เซสชันหมดอายุ กรุณากรอกรหัสเข้าสู่ระบบใหม่" }, 401);
  }

  let sess;
  try {
    sess = JSON.parse(sessRaw);
  } catch {
    return jsonWithCors(request, { ok: false, error: "เซสชันไม่ถูกต้อง" }, 401);
  }
  const { codeHash, slot } = sess;
  let isAdmin = Boolean(sess.isAdmin || slot === 0);

  if (path === "/api/packs/state" && request.method === "GET") {
    const [codeRaw, dataRaw] = await Promise.all([
      env.STATE_KV.get(`packs_code:${codeHash}`),
      env.STATE_KV.get(`packs_data:${codeHash}`)
    ]);
    let displayName = isAdmin ? "ADMIN" : `VIP #${String(slot || 1).padStart(2, "0")}`;
    if (codeRaw) {
      try {
        const acc = JSON.parse(codeRaw);
        if (acc.isAdmin || acc.slot === 0) isAdmin = true;
        displayName = acc.displayName || (isAdmin ? "ADMIN" : displayName);
      } catch {
        // ignore
      }
    }
    let savedState = null;
    let updatedAt = null;
    if (dataRaw) {
      try {
        const parsed = JSON.parse(dataRaw);
        savedState = parsed.state || null;
        updatedAt = parsed.updatedAt || null;
      } catch {
        // ignore
      }
    }
    return jsonWithCors(request, { ok: true, slot, isAdmin, displayName, state: savedState, updatedAt });
  }

  if (path === "/api/packs/sync" && request.method === "POST") {
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonWithCors(request, { ok: false, error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
    }
    const cleanState = sanitizePacksState(body.state);
    if (!cleanState) {
      return jsonWithCors(request, { ok: false, error: "ข้อมูลไม่ถูกต้องหรือขนาดใหญ่เกินกำหนด" }, 400);
    }
    const updatedAt = new Date().toISOString();
    await env.STATE_KV.put(`packs_data:${codeHash}`, JSON.stringify({ state: cleanState, updatedAt }));
    return jsonWithCors(request, { ok: true, updatedAt });
  }

  if (path === "/api/packs/profile" && request.method === "POST") {
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonWithCors(request, { ok: false, error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
    }
    const displayName = String(body.displayName || "").trim().slice(0, 20);
    if (!displayName) {
      return jsonWithCors(request, { ok: false, error: "กรุณากรอกชื่อเล่น (1-20 ตัวอักษร)" }, 400);
    }
    const codeKey = `packs_code:${codeHash}`;
    const codeRaw = await env.STATE_KV.get(codeKey);
    if (!codeRaw) {
      return jsonWithCors(request, { ok: false, error: "ไม่พบบัญชี" }, 404);
    }
    const account = JSON.parse(codeRaw);
    account.displayName = displayName;
    await env.STATE_KV.put(codeKey, JSON.stringify(account));
    return jsonWithCors(request, { ok: true, displayName });
  }

  if (path === "/api/packs/logout" && request.method === "POST") {
    await env.STATE_KV.delete(`packs_sess:${token}`);
    return jsonWithCors(request, { ok: true });
  }

  return jsonWithCors(request, { ok: false, error: "ไม่พบเส้นทาง API" }, 404);
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runAllClubsCheck(env));
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/packs/")) {
      return handlePacksApi(request, env, url);
    }
    if (url.pathname === "/health") {
      const configured = CLUBS.filter((c) => Boolean(env[c.secretKey])).map((c) => c.slug);
      return Response.json({ ok: true, service: "premier-league-hub-discord-notifier", configuredClubs: configured });
    }
    return new Response("Premier League Hub Discord Notifier is running via Cron Trigger.", { status: 200 });
  }
};
