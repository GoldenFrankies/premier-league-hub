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
const VAR_HEX = 0xf97316;
const SMART_CLEAN_DELAY_MS = 24 * 60 * 60 * 1000; // ลบข้อความระหว่างแข่งหลังจบเกม 24 ชม. (เหลือไว้เฉพาะสรุปผล FT)
const SMART_CLEAN_MAX_DELETES_PER_RUN = 15; // จำกัดลบไม่เกิน 15 ข้อความต่อรอบ Cron (ปลอดภัยจาก limit 50 subrequests)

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

async function sendDiscordEmbedWithId(webhookUrl, club, embed) {
  if (!webhookUrl) return { ok: false, messageId: null };
  try {
    const sep = webhookUrl.includes("?") ? "&" : "?";
    const res = await fetch(`${webhookUrl}${sep}wait=true`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: `${club.shortName} MATCHDAY`,
        avatar_url: club.avatarUrl,
        embeds: [embed]
      })
    });
    if (!res.ok) {
      console.error(`[Discord] ${club.slug} webhook(wait) HTTP ${res.status}`);
      return { ok: false, messageId: null };
    }
    let messageId = null;
    try {
      const data = await res.json();
      if (data && data.id) messageId = String(data.id);
    } catch {
      // ignore json parse error
    }
    return { ok: true, messageId };
  } catch (err) {
    console.error(`[Discord] ${club.slug} fetch(wait) error:`, err?.message || err);
    return { ok: false, messageId: null };
  }
}

async function deleteDiscordMessage(webhookUrl, messageId) {
  if (!webhookUrl || !messageId) return false;
  try {
    const base = String(webhookUrl).split("?")[0].replace(/\/+$/, "");
    const res = await fetch(`${base}/messages/${encodeURIComponent(messageId)}`, {
      method: "DELETE"
    });
    if (!res.ok && res.status !== 404) {
      console.error(`[Discord] delete message ${messageId} HTTP ${res.status}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`[Discord] delete message ${messageId} error:`, err?.message || err);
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

function buildDisallowedGoalEmbed(club, { scorer, team, minute, homeName, homeScore, awayName, awayScore, reason, isOwnGoal }) {
  const tag = formatScorerTag(team, isOwnGoal);
  const minText = minute ? `นาทีที่ ${minute} — ` : "";
  const reasonLine = reason || "เข้าแต่ล้ำหน้า / ถูก VAR ริบประตู (ไม่นับเป็นประตู)";
  return {
    title: `🚫 ยกเลิกประตู! (ล้ำหน้า / VAR) ${minText}${scorer}${tag}`,
    description: `ลูกยิงของ **${scorer}**${tag} ${reasonLine}`,
    color: VAR_HEX,
    fields: [
      { name: "สกอร์ล่าสุด (ปรับกลับแล้ว)", value: `**${homeName} ${homeScore} - ${awayScore} ${awayName}**`, inline: false }
    ],
    footer: { text: `${club.shortName} • VAR Disallowed Goal` },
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

function classifyKeyEvent(ke) {
  const typeText = String(ke?.type?.text || "").toLowerCase();
  const typeSlug = String(ke?.type?.type || "").toLowerCase();
  const typeId = String(ke?.type?.id || "");
  const fullText = String(ke?.text || "").toLowerCase();

  // ตัดเหตุการณ์ที่ถูก VAR ยกเลิก/ริบคืนออกทั้งหมด
  if (
    /\b(overturn|cancel|rescind|disallow|no goal)\b/i.test(typeText) ||
    /\b(overturn|cancel|rescind|disallow)\b/i.test(typeSlug)
  ) {
    return { kind: "ignore" };
  }

  // 1) ประตู (รวม Penalty - Scored, Own Goal, Header, Free Kick ฯลฯ)
  const isGoal =
    Boolean(ke?.scoringPlay) ||
    typeId === "70" ||
    typeId === "98" ||
    typeId === "137" ||
    typeSlug === "penalty---scored" ||
    typeSlug === "own-goal" ||
    /\bgoal\b/.test(typeText) ||
    typeText.includes("penalty - scored");
  if (isGoal) {
    const isOwnGoal =
      typeSlug === "own-goal" ||
      /\bown goal\b/i.test(typeText) ||
      /\bown goal\b/i.test(fullText);
    const isPenalty =
      typeId === "98" ||
      typeSlug === "penalty---scored" ||
      /\bpenalty\b/i.test(typeText);
    return { kind: "goal", isOwnGoal, isPenalty };
  }

  // 2) ใบแดง (ใช้ word-boundary / type.id เท่านั้น ป้องกันคำว่า "scored" / "injured" / "cleared" ที่มี "red")
  const isRed =
    Boolean(ke?.redCard) ||
    typeId === "93" ||
    typeSlug === "red-card" ||
    typeSlug === "second-yellow-card" ||
    /\bred\s*card\b/.test(typeText) ||
    /\bsecond\s*yellow\b/.test(typeText);
  if (isRed) return { kind: "red" };

  // 3) ใบเหลือง
  const isYellow =
    Boolean(ke?.yellowCard) ||
    typeId === "94" ||
    typeSlug === "yellow-card" ||
    /\byellow\s*card\b/.test(typeText);
  if (isYellow) return { kind: "yellow" };

  // 4) เปลี่ยนตัวผู้เล่น
  const isSub =
    typeId === "76" ||
    typeSlug === "substitution" ||
    /\bsubstitution\b/.test(typeText);
  if (isSub) return { kind: "sub" };

  return { kind: "ignore" };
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
    const cls = classifyKeyEvent(ke);
    if (cls.kind !== "goal" || cls.isOwnGoal) continue;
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

async function fetchFreshJson(url) {
  const sep = url.includes("?") ? "&" : "?";
  const freshUrl = `${url}${sep}_t=${Date.now()}`;
  const res = await fetch(freshUrl, {
    headers: { "Cache-Control": "no-cache" },
    cf: { cacheTtl: 0, cacheEverything: false }
  });
  if (!res.ok) return null;
  return res.json();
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
        const json = await fetchFreshJson(url);
        if (!json) return [];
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
  const promise = (async () => {
    try {
      return await fetchFreshJson(
        `https://site.api.espn.com/apis/site/v2/sports/soccer/${leagueSlug}/summary?event=${eventId}`
      );
    } catch {
      return null;
    }
  })();
  summaryCache.set(key, promise);
  return promise;
}

async function loadClubMatchState(env, clubSlug, eventId, isPostMatch) {
  const matchKey = `${clubSlug}:match_${eventId}`;
  const raw = await env.STATE_KV.get(matchKey);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      return {
        matchKey,
        state: {
          pre: Boolean(parsed.pre),
          lineup: Boolean(parsed.lineup),
          ko: Boolean(parsed.ko),
          ht: Boolean(parsed.ht),
          ft: Boolean(parsed.ft),
          sent: parsed.sent && typeof parsed.sent === "object" ? parsed.sent : {},
          goalMsgs: parsed.goalMsgs && typeof parsed.goalMsgs === "object" ? parsed.goalMsgs : {},
          cleanMsgs: Array.isArray(parsed.cleanMsgs) ? parsed.cleanMsgs : []
        }
      };
    } catch {
      // fall through to fresh state
    }
  }

  // ป้องกันการส่งซ้ำสำหรับแมตช์ที่เพิ่งจบไปก่อนอัปเกรดโครงสร้างคีย์ KV
  if (isPostMatch) {
    const legacyFt = await env.STATE_KV.get(`${clubSlug}:ft_${eventId}`);
    if (legacyFt) {
      return {
        matchKey,
        state: { pre: true, lineup: true, ko: true, ht: true, ft: true, sent: {}, goalMsgs: {}, cleanMsgs: [], legacySkipped: true }
      };
    }
  }

  return {
    matchKey,
    state: { pre: false, lineup: false, ko: false, ht: false, ft: false, sent: {}, goalMsgs: {}, cleanMsgs: [] }
  };
}

function buildGoalLines(sum, home, away) {
  return (sum?.keyEvents || [])
    .filter((ke) => classifyKeyEvent(ke).kind === "goal")
    .map((ke) => {
      const cls = classifyKeyEvent(ke);
      const p = ke.participants?.[0]?.athlete?.displayName || ke.shortText || "Player";
      const tName = resolveEventTeamName(ke, home, away);
      const tag = formatScorerTag(tName, cls.isOwnGoal);
      const penTag = cls.isPenalty ? " (Pen)" : "";
      const m = ke.clock?.displayValue || "";
      return `• ${m} **${p}**${tag}${penTag}`;
    });
}

async function processClub(club, allItems, env, summaryCache) {
  const webhookUrl = env[club.secretKey];
  if (!webhookUrl) {
    return { club: club.slug, status: "skipped_no_webhook" };
  }
  if (!env.STATE_KV) {
    return { club: club.slug, status: "missing_kv" };
  }

  const clubItems = allItems.filter(({ event }) => {
    const competitors = event.competitions?.[0]?.competitors || [];
    return competitors.some((c) => String(c.team?.id) === club.espnId);
  });

  if (!clubItems.length) {
    return { club: club.slug, status: "no_match_today" };
  }

  const nowMs = Date.now();
  const matchStates = new Map();

  async function getMatchCtx(eventId, isPostMatch) {
    if (!matchStates.has(eventId)) {
      const loaded = await loadClubMatchState(env, club.slug, eventId, isPostMatch);
      matchStates.set(eventId, { ...loaded, dirty: false });
    }
    return matchStates.get(eventId);
  }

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
    const ctx = await getMatchCtx(upEv.id, false);

    // 1a) ก่อนแข่ง 60 นาที
    if (diffMin > 0 && diffMin <= 60 && !ctx.state.pre) {
      const resPre = await sendDiscordEmbedWithId(
        webhookUrl,
        club,
        buildPreMatchEmbed(club, {
          opponent: opp?.team?.shortDisplayName || "Opponent",
          competition: leagueName,
          stadium: comp.venue?.fullName || club.defaultStadium,
          kickoffThai
        })
      );
      if (resPre.ok) {
        ctx.state.pre = true;
        if (resPre.messageId) ctx.state.cleanMsgs.push(resPre.messageId);
        ctx.dirty = true;
      }
    }

    // 1b) รายชื่อ 11 ตัวจริง (แบบข้อความ)
    if (!ctx.state.lineup) {
      const sum = await getEventSummaryCached(summaryCache, leagueSlug, upEv.id);
      const lineup = sum ? extractClubLineupFromSummary(sum, club.espnId) : null;
      if (lineup) {
        const resLineup = await sendDiscordEmbedWithId(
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
        if (resLineup.ok) {
          ctx.state.lineup = true;
          if (resLineup.messageId) ctx.state.cleanMsgs.push(resLineup.messageId);
          ctx.dirty = true;
        }
      }
    }
  }

  // 2) แมตช์สด (Kick-off / ประตู / ใบเหลือง-แดง / พักครึ่ง) หรือ เพิ่งจบเกม (FT)
  const liveOrRecentItem = clubItems.find(({ event }) => {
    const st = event.competitions?.[0]?.status?.type?.state;
    const ageHours = (nowMs - new Date(event.date).getTime()) / 3600000;
    return st === "in" || (st === "post" && ageHours >= 0 && ageHours <= 4);
  });

  if (liveOrRecentItem) {
    const { event: liveEv, leagueSlug, leagueName } = liveOrRecentItem;
    const comp = liveEv.competitions[0];
    const isPost = comp.status?.type?.state === "post";
    const isMatchLive = comp.status?.type?.state === "in";
    const ctx = await getMatchCtx(liveEv.id, isPost);

    if (!ctx.state.legacySkipped) {
      const home = comp.competitors.find((c) => c.homeAway === "home");
      const away = comp.competitors.find((c) => c.homeAway === "away");
      const homeName = home?.team?.shortDisplayName || "HOME";
      const awayName = away?.team?.shortDisplayName || "AWAY";
      const homeScore = home?.score ?? "0";
      const awayScore = away?.score ?? "0";

      // 2a) Kick-off
      if (isMatchLive && !ctx.state.ko) {
        const resKo = await sendDiscordEmbedWithId(
          webhookUrl,
          club,
          buildKickoffEmbed(club, {
            homeName,
            awayName,
            competition: leagueName,
            stadium: comp.venue?.fullName || club.defaultStadium
          })
        );
        if (resKo.ok) {
          ctx.state.ko = true;
          if (resKo.messageId) ctx.state.cleanMsgs.push(resKo.messageId);
          ctx.dirty = true;
        }
      }

      const sum = await getEventSummaryCached(summaryCache, leagueSlug, liveEv.id);
      if (sum) {
        const keyEvents = Array.isArray(sum?.keyEvents) ? sum.keyEvents : [];

        // 2b-0) ตรวจสอบประตูที่เคยส่งไปแล้วว่าถูก VAR ริบ / ล้ำหน้ายกเลิกหรือไม่
        const activeGoalEvIds = new Set();
        for (const ke of keyEvents) {
          const cls = classifyKeyEvent(ke);
          if (cls.kind === "goal") {
            activeGoalEvIds.add(`${ke.id || ke.clock?.displayValue || ""}_goal`);
          }
        }

        const trackedGoalEntries = Object.entries(ctx.state.goalMsgs || {});
        for (const [evId, info] of trackedGoalEntries) {
          if (activeGoalEvIds.has(evId)) continue;
          const varFlagKey = `${evId}_var`;
          if (ctx.state.sent[varFlagKey]) {
            delete ctx.state.goalMsgs[evId];
            ctx.dirty = true;
            continue;
          }

          // หาเหตุผลจาก keyEvent เดิม (ถ้ายังอยู่ในรายการแต่ถูกเปลี่ยนเป็น disallowed/overturned) หรือข้อความ VAR/offside
          const matchingKe = keyEvents.find(
            (ke) =>
              (info.keId && String(ke.id || "") === String(info.keId)) ||
              (info.minute && String(ke.clock?.displayValue || "") === String(info.minute) &&
                /\b(offside|overturn|disallow|cancel|rescind|no goal|var)\b/i.test(`${ke.type?.text || ""} ${ke.text || ""}`))
          );
          const rawReasonText = `${matchingKe?.type?.text || ""} ${matchingKe?.text || ""}`.toLowerCase();
          const reason = rawReasonText.includes("offside")
            ? "ยิงเข้าแต่**ล้ำหน้า (Offside)** — ถูกยกเลิกประตู!"
            : rawReasonText.includes("handball")
              ? "ยิงเข้าแต่**แฮนด์บอล (Handball)** — ถูก VAR ยกเลิกประตู!"
              : rawReasonText.includes("foul")
                ? "ยิงเข้าแต่**ฟาวล์ก่อนหน้า (Foul)** — ถูก VAR ยกเลิกประตู!"
                : "ยิงเข้าแต่**ล้ำหน้า / ถูก VAR ริบประตู** (ไม่นับเป็นประตู)";

          // 1) ลบข้อความ GOAL เดิมออกจากห้อง Discord
          if (info.msgId) {
            await deleteDiscordMessage(webhookUrl, info.msgId);
            ctx.state.cleanMsgs = ctx.state.cleanMsgs.filter((id) => id !== info.msgId);
          }

          // 2) ส่งข้อความใหม่แจ้งว่าเข้าแต่ล้ำหน้า / ถูกยกเลิกประตู พร้อมสกอร์ล่าสุดที่ปรับกลับแล้ว
          const resVar = await sendDiscordEmbedWithId(
            webhookUrl,
            club,
            buildDisallowedGoalEmbed(club, {
              scorer: info.scorer || "Player",
              team: info.team || "",
              minute: info.minute || "",
              homeName,
              homeScore,
              awayName,
              awayScore,
              reason,
              isOwnGoal: Boolean(info.isOwnGoal)
            })
          );

          if (resVar.ok) {
            ctx.state.sent[varFlagKey] = 1;
            if (resVar.messageId) ctx.state.cleanMsgs.push(resVar.messageId);
            delete ctx.state.goalMsgs[evId];
            ctx.dirty = true;
          }
        }

        // 2b) ประตู (รวมจุดโทษ + OG), ใบเหลือง/ใบแดง และเปลี่ยนตัวผู้เล่น (เฉพาะระหว่างแข่งสด)
        for (const ke of keyEvents) {
          const cls = classifyKeyEvent(ke);
          if (cls.kind === "ignore") continue;
          if (cls.kind === "sub" && !isMatchLive) continue;

          const evId = `${ke.id || ke.clock?.displayValue || ""}_${cls.kind}`;
          if (ctx.state.sent[evId]) continue;

          const player = ke.participants?.[0]?.athlete?.displayName || ke.shortText || "Player";
          const team = resolveEventTeamName(ke, home, away);
          const minute = ke.clock?.displayValue || "";

          let sent = false;
          if (cls.kind === "goal") {
            const penaltyNote = cls.isPenalty ? "ยิงจุดโทษเข้าประตู! (Penalty)" : "";
            const resGoal = await sendDiscordEmbedWithId(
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
                detail: ke.text || penaltyNote,
                isOwnGoal: cls.isOwnGoal
              })
            );
            sent = resGoal.ok;
            if (sent) {
              if (resGoal.messageId) ctx.state.cleanMsgs.push(resGoal.messageId);
              ctx.state.goalMsgs[evId] = {
                msgId: resGoal.messageId || "",
                keId: String(ke.id || ""),
                scorer: player,
                team,
                minute,
                isOwnGoal: Boolean(cls.isOwnGoal)
              };
            }
          } else if (cls.kind === "sub") {
            const playerIn = ke.participants?.[0]?.athlete?.displayName || "";
            const playerOut = ke.participants?.[1]?.athlete?.displayName || "";
            const resSub = await sendDiscordEmbedWithId(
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
            sent = resSub.ok;
            if (sent && resSub.messageId) ctx.state.cleanMsgs.push(resSub.messageId);
          } else if (cls.kind === "red" || cls.kind === "yellow") {
            const resCard = await sendDiscordEmbedWithId(
              webhookUrl,
              club,
              buildCardEmbed(club, {
                cardType: cls.kind,
                player,
                team,
                minute
              })
            );
            sent = resCard.ok;
            if (sent && resCard.messageId) ctx.state.cleanMsgs.push(resCard.messageId);
          }

          if (sent) {
            ctx.state.sent[evId] = 1;
            ctx.dirty = true;
          }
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

        if (isHalfTime && !ctx.state.ht) {
          const goalLines = buildGoalLines(sum, home, away);
          const resHt = await sendDiscordEmbedWithId(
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
          if (resHt.ok) {
            ctx.state.ht = true;
            if (resHt.messageId) ctx.state.cleanMsgs.push(resHt.messageId);
            ctx.dirty = true;
          }
        }

        // 3) จบเกม (Full-Time + ผู้ทำประตู + MOTM คำนวณจากสถิติจริง — เก็บการ์ดนี้ไว้ไม่ลบตอน Smart Clean)
        if (isPost && !ctx.state.ft) {
          const goalLines = buildGoalLines(sum, home, away);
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
          if (sent) {
            ctx.state.ft = true;
            if (ctx.state.cleanMsgs.length > 0) {
              await enqueueSmartCleanup(env, club.slug, liveEv.id, ctx.state.cleanMsgs);
              ctx.state.cleanMsgs = [];
            }
            ctx.dirty = true;
          }
        }
      }
    }
  }

  // บันทึกสถานะแมตช์ลง KV เพียง 1 ครั้งต่อแมตช์ที่อัปเดต (ลด subrequests จาก 40+ เหลือ 1)
  for (const ctx of matchStates.values()) {
    if (ctx.dirty) {
      const toSave = {
        pre: ctx.state.pre,
        lineup: ctx.state.lineup,
        ko: ctx.state.ko,
        ht: ctx.state.ht,
        ft: ctx.state.ft,
        sent: ctx.state.sent,
        goalMsgs: ctx.state.goalMsgs,
        cleanMsgs: ctx.state.cleanMsgs
      };
      await env.STATE_KV.put(ctx.matchKey, JSON.stringify(toSave), { expirationTtl: 86400 });
    }
  }

  if (!liveOrRecentItem) {
    return { club: club.slug, status: "idle" };
  }
  const st = liveOrRecentItem.event.competitions?.[0]?.status?.type?.state || "checked";
  return { club: club.slug, status: st, eventId: liveOrRecentItem.event.id };
}

async function enqueueSmartCleanup(env, clubSlug, eventId, msgIds) {
  const uniqueIds = [...new Set((msgIds || []).filter(Boolean))];
  if (!uniqueIds.length || !env.STATE_KV) return;
  const queueKey = `${clubSlug}:cleanup_queue`;
  let queue = [];
  try {
    const raw = await env.STATE_KV.get(queueKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) queue = parsed;
    }
  } catch {
    queue = [];
  }
  queue.push({
    eventId: String(eventId || ""),
    cleanAfterMs: Date.now() + SMART_CLEAN_DELAY_MS,
    msgIds: uniqueIds
  });
  await env.STATE_KV.put(queueKey, JSON.stringify(queue), { expirationTtl: 60 * 60 * 24 * 7 });
}

async function runSmartCleanupPass(env) {
  if (!env.STATE_KV) return { deleted: 0 };
  const nowMs = Date.now();
  let remainingBudget = SMART_CLEAN_MAX_DELETES_PER_RUN;
  let totalDeleted = 0;

  for (const club of CLUBS) {
    if (remainingBudget <= 0) break;
    const webhookUrl = env[club.secretKey];
    if (!webhookUrl) continue;

    const queueKey = `${club.slug}:cleanup_queue`;
    let queue = null;
    try {
      const raw = await env.STATE_KV.get(queueKey);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || !parsed.length) continue;
      queue = parsed;
    } catch {
      continue;
    }

    let changed = false;
    const nextQueue = [];
    for (const job of queue) {
      const ids = Array.isArray(job?.msgIds) ? job.msgIds.filter(Boolean) : [];
      if (!ids.length) {
        changed = true;
        continue;
      }
      if (nowMs < Number(job.cleanAfterMs || 0) || remainingBudget <= 0) {
        nextQueue.push({ ...job, msgIds: ids });
        continue;
      }

      const toDelete = ids.slice(0, remainingBudget);
      const leftover = ids.slice(remainingBudget);
      for (const msgId of toDelete) {
        await deleteDiscordMessage(webhookUrl, msgId);
        remainingBudget -= 1;
        totalDeleted += 1;
      }
      changed = true;
      if (leftover.length > 0) {
        nextQueue.push({ ...job, msgIds: leftover });
      }
    }

    if (changed) {
      if (nextQueue.length > 0) {
        await env.STATE_KV.put(queueKey, JSON.stringify(nextQueue), { expirationTtl: 60 * 60 * 24 * 7 });
      } else {
        await env.STATE_KV.delete(queueKey);
      }
    }
  }

  return { deleted: totalDeleted };
}

async function runAllClubsCheck(env) {
  const allItems = await fetchCentralScoreboards();
  const summaryCache = new Map();

  // รันทั้ง 6 สโมสรแบบขนาน ลดเวลาหน่วงรวมให้เหลือไม่ถึง 1 วินาที
  const results = await Promise.all(
    CLUBS.map((club) => processClub(club, allItems, env, summaryCache))
  );

  const hasLiveMatch = results.some((r) => r.status === "in");

  // รัน Smart Clean เฉพาะช่วงไม่มีแมตช์สด (ลบข้อความระหว่างแข่งหลังจบเกม 24 ชม. เหลือไว้เฉพาะการ์ด FT)
  let cleanup = { deleted: 0 };
  if (!hasLiveMatch) {
    cleanup = await runSmartCleanupPass(env);
  }

  return {
    ok: true,
    checkedAt: new Date().toISOString(),
    totalScoreboardEvents: allItems.length,
    hasLiveMatch,
    smartCleaned: cleanup.deleted,
    clubs: results
  };
}

/* =========================================================
   PACKS CLOUD ACCOUNT API (0 THB Free Stack — Cloudflare KV)
   Keys: packs_user:{u}, packs_data:{u}, packs_sess:{token}
   ========================================================= */
const PACKS_SESSION_TTL = 60 * 60 * 24 * 30; // 30 days
const PACKS_MAX_STATE_BYTES = 65536; // 64 KB cap
const GLOBAL_ONE_OF_ONE_KEY = "packs_global_1of1";
const GLOBAL_SERIALS_KEY = "packs_global_serials";
const IMMORTAL_MAX_SERIAL = 7;
const IMMORTAL_CARD_IDS = new Set(["imm-zidane", "imm-r9", "imm-ronaldinho", "imm-beckenbauer"]);

function createEmptyCardSerialEntry() {
  return { oneOfOne: null, nums: {} };
}

async function loadGlobalSerialRegistry(env) {
  const registry = {};
  for (const id of IMMORTAL_CARD_IDS) {
    registry[id] = createEmptyCardSerialEntry();
  }
  if (!env.STATE_KV) return registry;

  try {
    const raw = await env.STATE_KV.get(GLOBAL_SERIALS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        for (const id of IMMORTAL_CARD_IDS) {
          const entry = parsed[id];
          if (entry && typeof entry === "object") {
            registry[id] = {
              oneOfOne: entry.oneOfOne && typeof entry.oneOfOne === "object" ? entry.oneOfOne : null,
              nums: entry.nums && typeof entry.nums === "object" && !Array.isArray(entry.nums) ? { ...entry.nums } : {}
            };
          }
        }
      }
    }
  } catch {
    // ignore corrupt registry
  }

  // ย้ายข้อมูลจาก packs_global_1of1 เดิม (ถ้ามี) มาผสานอัตโนมัติ
  try {
    const legacyRaw = await env.STATE_KV.get(GLOBAL_ONE_OF_ONE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      if (legacy && typeof legacy === "object") {
        let migrated = false;
        for (const id of IMMORTAL_CARD_IDS) {
          if (legacy[id] && !registry[id].oneOfOne) {
            registry[id].oneOfOne = legacy[id];
            migrated = true;
          }
        }
        if (migrated) {
          await env.STATE_KV.put(GLOBAL_SERIALS_KEY, JSON.stringify(registry));
        }
      }
    }
  } catch {
    // ignore
  }

  return registry;
}

async function saveGlobalSerialRegistry(env, registry) {
  if (!env.STATE_KV) return;
  await env.STATE_KV.put(GLOBAL_SERIALS_KEY, JSON.stringify(registry || {}));
  // ซิงค์ mirror ไปยัง packs_global_1of1 ด้วยเพื่อความเข้ากันได้ย้อนหลัง
  const oneOfOneMap = {};
  for (const id of IMMORTAL_CARD_IDS) {
    if (registry?.[id]?.oneOfOne) oneOfOneMap[id] = registry[id].oneOfOne;
  }
  await env.STATE_KV.put(GLOBAL_ONE_OF_ONE_KEY, JSON.stringify(oneOfOneMap));
}

function extractOneOfOneMap(registry) {
  const map = {};
  for (const id of IMMORTAL_CARD_IDS) {
    if (registry?.[id]?.oneOfOne) map[id] = registry[id].oneOfOne;
  }
  return map;
}

async function enforceGlobalSerialOwnership(env, stateObj, slot, displayName) {
  const registry = await loadGlobalSerialRegistry(env);
  // บัญชี ADMIN (slot 0) เป็นโหมดทดสอบอิสระ — ห้ามไปยุ่งหรือจองเลขในโควตาจริงของเซิร์ฟเวอร์เด็ดขาด
  if (slot === 0) {
    return { registry, owners: extractOneOfOneMap(registry), changed: false };
  }
  if (!stateObj || !stateObj.cityWinClaimed || typeof stateObj.cityWinClaimed !== "object") {
    return { registry, owners: extractOneOfOneMap(registry), changed: false };
  }

  const isVipOneTwo = slot === 1 || slot === 2;
  const label = displayName || `VIP #${String(slot || 1).padStart(2, "0")}`;
  let registryChanged = false;

  for (const key of Object.keys(stateObj.cityWinClaimed)) {
    if (key.startsWith("imm_1of1_")) {
      const cardId = key.slice("imm_1of1_".length);
      if (!isVipOneTwo || !IMMORTAL_CARD_IDS.has(cardId)) {
        delete stateObj.cityWinClaimed[key];
        continue;
      }
      if (stateObj.cityWinClaimed[key]) {
        const entry = registry[cardId];
        if (!entry.oneOfOne) {
          entry.oneOfOne = { slot, displayName: label, claimedAt: new Date().toISOString() };
          registryChanged = true;
        } else if (entry.oneOfOne.slot !== slot) {
          delete stateObj.cityWinClaimed[key];
        }
      }
    } else if (key.startsWith("imm_s_")) {
      const cardId = key.slice("imm_s_".length);
      if (!IMMORTAL_CARD_IDS.has(cardId)) {
        delete stateObj.cityWinClaimed[key];
        continue;
      }
      const raw = stateObj.cityWinClaimed[key];
      const nums =
        typeof raw === "string" && raw
          ? [...new Set(raw.split(",").map((x) => parseInt(x, 10)).filter((n) => n >= 1 && n <= IMMORTAL_MAX_SERIAL))].sort((a, b) => a - b)
          : [];
      const entry = registry[cardId];
      const validNums = [];
      for (const n of nums) {
        const nKey = String(n);
        const owner = entry.nums[nKey];
        if (!owner) {
          entry.nums[nKey] = { slot, displayName: label, claimedAt: new Date().toISOString() };
          registryChanged = true;
          validNums.push(n);
        } else if (owner.slot === slot) {
          validNums.push(n);
        }
        // ถ้าเลขนี้มี VIP คนอื่นถืออยู่แล้ว จะไม่ให้บัญชีนี้ถือซ้ำ
      }
      if (validNums.length > 0) {
        stateObj.cityWinClaimed[key] = validNums.join(",");
      } else {
        delete stateObj.cityWinClaimed[key];
      }
    }
  }

  if (registryChanged) {
    await saveGlobalSerialRegistry(env, registry);
  }
  return { registry, owners: extractOneOfOneMap(registry), changed: registryChanged };
}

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
        : 0,
      newyear: raw.packs && raw.packs.newyear !== undefined
        ? Math.max(0, Math.min(99, Math.floor(Number(raw.packs.newyear) || 0)))
        : 0
    },
    collection: raw.collection && typeof raw.collection === "object" && !Array.isArray(raw.collection) ? raw.collection : {},
    predictions: raw.predictions && typeof raw.predictions === "object" && !Array.isArray(raw.predictions) ? raw.predictions : {},
    cityWinClaimed: raw.cityWinClaimed && typeof raw.cityWinClaimed === "object" && !Array.isArray(raw.cityWinClaimed) ? raw.cityWinClaimed : {},
    guess: raw.guess && typeof raw.guess === "object" && !Array.isArray(raw.guess)
      ? {
          dailyDate: typeof raw.guess.dailyDate === "string" ? raw.guess.dailyDate.slice(0, 16) : "",
          dailyWon: Boolean(raw.guess.dailyWon),
          dailyReward: typeof raw.guess.dailyReward === "string" ? raw.guess.dailyReward.slice(0, 16) : "",
          streak: Math.max(0, Math.min(9999, Math.floor(Number(raw.guess.streak) || 0))),
          bestStreak: Math.max(0, Math.min(9999, Math.floor(Number(raw.guess.bestStreak) || 0))),
          totalSolved: Math.max(0, Math.min(99999, Math.floor(Number(raw.guess.totalSolved) || 0)))
        }
      : { dailyDate: "", dailyWon: false, dailyReward: "", streak: 0, bestStreak: 0, totalSolved: 0 }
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

  // GET /api/packs/one-of-one & GET /api/packs/global-serials (Public read-only Global /7 & 1/1 registry)
  if ((path === "/api/packs/one-of-one" || path === "/api/packs/global-serials") && request.method === "GET") {
    const registry = await loadGlobalSerialRegistry(env);
    return jsonWithCors(request, { ok: true, owners: extractOneOfOneMap(registry), registry });
  }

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
    const resolvedDisplayName = account.displayName || defaultLabel;

    const { registry: globalSerials, owners: globalOneOfOne } = await enforceGlobalSerialOwnership(
      env,
      savedState,
      account.slot,
      resolvedDisplayName
    );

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
      displayName: resolvedDisplayName,
      state: savedState,
      globalOneOfOne,
      globalSerials,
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
    const { registry: globalSerials, owners: globalOneOfOne } = await enforceGlobalSerialOwnership(
      env,
      savedState,
      slot,
      displayName
    );
    return jsonWithCors(request, { ok: true, slot, isAdmin, displayName, state: savedState, globalOneOfOne, globalSerials, updatedAt });
  }

  if (path === "/api/packs/claim-immortal-serial" && request.method === "POST") {
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonWithCors(request, { ok: false, error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
    }
    const cardId = String(body.cardId || "").trim();
    const tryOneOfOne = Boolean(body.tryOneOfOne);
    const registry = await loadGlobalSerialRegistry(env);

    // บัญชี ADMIN (slot 0) เป็นโหมดทดสอบ — ไม่นับและไม่ตัดโควตาจริงของเซิร์ฟเวอร์
    if (isAdmin || slot === 0) {
      return jsonWithCors(request, {
        ok: true,
        sandbox: true,
        claimed: false,
        registry,
        owners: extractOneOfOneMap(registry)
      });
    }
    if (!IMMORTAL_CARD_IDS.has(cardId)) {
      return jsonWithCors(request, { ok: false, error: "การ์ดนี้ไม่รองรับระบบเลขรัน" }, 400);
    }

    let displayName = `VIP #${String(slot).padStart(2, "0")}`;
    const codeRaw = await env.STATE_KV.get(`packs_code:${codeHash}`);
    if (codeRaw) {
      try {
        const acc = JSON.parse(codeRaw);
        if (acc.displayName) displayName = acc.displayName;
      } catch {
        // ignore
      }
    }

    const entry = registry[cardId] || createEmptyCardSerialEntry();
    registry[cardId] = entry;

    // 1) ถ้าสุ่มติด 1/1 และเป็น VIP #01 หรือ VIP #02 และ 1/1 ยังว่างอยู่ทั้งระบบ
    if (tryOneOfOne && (slot === 1 || slot === 2) && !entry.oneOfOne) {
      entry.oneOfOne = { slot, displayName, claimedAt: new Date().toISOString() };
      await saveGlobalSerialRegistry(env, registry);
      return jsonWithCors(request, {
        ok: true,
        claimed: true,
        isOneOfOne: true,
        serialText: "1/1",
        owner: entry.oneOfOne,
        registry,
        owners: extractOneOfOneMap(registry)
      });
    }

    // 2) สุ่มจากเลข 1..7 ที่ยังไม่มีเจ้าของเลยทั้งเซิร์ฟเวอร์
    const available = [];
    for (let n = 1; n <= IMMORTAL_MAX_SERIAL; n++) {
      if (!entry.nums[String(n)]) available.push(n);
    }

    if (available.length > 0) {
      const picked = available[Math.floor(Math.random() * available.length)];
      entry.nums[String(picked)] = { slot, displayName, claimedAt: new Date().toISOString() };
      await saveGlobalSerialRegistry(env, registry);
      return jsonWithCors(request, {
        ok: true,
        claimed: true,
        isOneOfOne: false,
        serialNum: picked,
        serialText: `${picked}/${IMMORTAL_MAX_SERIAL}`,
        owner: entry.nums[String(picked)],
        registry,
        owners: extractOneOfOneMap(registry)
      });
    }

    // 3) ครบ 7/7 ทั้งระบบแล้ว (SOLD OUT!)
    return jsonWithCors(request, {
      ok: true,
      claimed: false,
      soldOut: true,
      registry,
      owners: extractOneOfOneMap(registry)
    });
  }

  if (path === "/api/packs/claim-one-of-one" && request.method === "POST") {
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonWithCors(request, { ok: false, error: "รูปแบบข้อมูลไม่ถูกต้อง" }, 400);
    }
    const cardId = String(body.cardId || "").trim();
    const registry = await loadGlobalSerialRegistry(env);

    // บังคับให้ออกได้เฉพาะ VIP #01 (slot 1) และ VIP #02 (slot 2) เท่านั้น
    if (slot !== 1 && slot !== 2) {
      return jsonWithCors(request, { ok: true, claimed: false, reason: "vip_only", owners: extractOneOfOneMap(registry), registry });
    }
    if (!IMMORTAL_CARD_IDS.has(cardId)) {
      return jsonWithCors(request, { ok: false, error: "การ์ดนี้ไม่รองรับเลข 1/1" }, 400);
    }
    const entry = registry[cardId] || createEmptyCardSerialEntry();
    registry[cardId] = entry;
    if (entry.oneOfOne) {
      return jsonWithCors(request, {
        ok: true,
        claimed: false,
        alreadyClaimed: true,
        owner: entry.oneOfOne,
        owners: extractOneOfOneMap(registry),
        registry
      });
    }

    let displayName = `VIP #${String(slot).padStart(2, "0")}`;
    const codeRaw = await env.STATE_KV.get(`packs_code:${codeHash}`);
    if (codeRaw) {
      try {
        const acc = JSON.parse(codeRaw);
        if (acc.displayName) displayName = acc.displayName;
      } catch {
        // ignore
      }
    }

    entry.oneOfOne = {
      slot,
      displayName,
      claimedAt: new Date().toISOString()
    };
    await saveGlobalSerialRegistry(env, registry);
    return jsonWithCors(request, { ok: true, claimed: true, owner: entry.oneOfOne, owners: extractOneOfOneMap(registry), registry });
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
    let displayName = isAdmin ? "ADMIN" : `VIP #${String(slot || 1).padStart(2, "0")}`;
    const codeRaw = await env.STATE_KV.get(`packs_code:${codeHash}`);
    if (codeRaw) {
      try {
        const acc = JSON.parse(codeRaw);
        if (acc.displayName) displayName = acc.displayName;
      } catch {
        // ignore
      }
    }
    const { registry: globalSerials, owners: globalOneOfOne } = await enforceGlobalSerialOwnership(env, cleanState, slot, displayName);
    const updatedAt = new Date().toISOString();
    await env.STATE_KV.put(`packs_data:${codeHash}`, JSON.stringify({ state: cleanState, updatedAt }));
    return jsonWithCors(request, { ok: true, updatedAt, globalOneOfOne, globalSerials });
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
    ctx.waitUntil(
      (async () => {
        const firstPass = await runAllClubsCheck(env);
        if (firstPass?.hasLiveMatch) {
          // ช่วงแข่งสดเช็กซ้ำรอบที่ 2 ที่วินาทีที่ 25 ทำให้แจ้งเตือนไวขึ้น 2 เท่า (~ทุก 25-30 วิ)
          await new Promise((resolve) => setTimeout(resolve, 25000));
          await runAllClubsCheck(env);
        }
      })()
    );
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
