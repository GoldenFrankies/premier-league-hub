// Premier League Hub — Live Data Engine (ESPN Public API — 0 THB Free Stack)
// Zero-flash localStorage cache + Big Six Club Cards + Matchweek Live Hub + 20-Team Standings

(function () {
  "use strict";

  const CACHE_KEY = "pl_hub_cache_v2";
  const REFRESH_MS = 60000;

  const BIG_SIX = [
    {
      slug: "mancity",
      espnId: "382",
      nameEn: "Man City",
      nameTh: "แมนเชสเตอร์ ซิตี้",
      crest: "images/crests/mancity.png",
      href: "mancity/index.html",
      accent: "#6cabdd",
      glow: "rgba(108, 171, 221, 0.25)"
    },
    {
      slug: "chelsea",
      espnId: "363",
      nameEn: "Chelsea",
      nameTh: "เชลซี",
      crest: "images/crests/chelsea.png",
      href: "chelsea/index.html",
      accent: "#3b82f6",
      glow: "rgba(59, 130, 246, 0.25)"
    },
    {
      slug: "liverpool",
      espnId: "364",
      nameEn: "Liverpool",
      nameTh: "ลิเวอร์พูล",
      crest: "images/crests/liverpool.png",
      href: "liverpool/index.html",
      accent: "#ef4444",
      glow: "rgba(239, 68, 68, 0.25)"
    },
    {
      slug: "arsenal",
      espnId: "359",
      nameEn: "Arsenal",
      nameTh: "อาร์เซนอล",
      crest: "images/crests/arsenal.png",
      href: "arsenal/index.html",
      accent: "#f43f5e",
      glow: "rgba(244, 63, 94, 0.25)"
    },
    {
      slug: "manutd",
      espnId: "360",
      nameEn: "Man United",
      nameTh: "แมนเชสเตอร์ ยูไนเต็ด",
      crest: "images/crests/manutd.png",
      href: "manutd/index.html",
      accent: "#dc2626",
      glow: "rgba(220, 38, 38, 0.25)"
    },
    {
      slug: "spurs",
      espnId: "367",
      nameEn: "Spurs",
      nameTh: "ท็อตแน่ม ฮ็อทสเปอร์",
      crest: "images/crests/spurs.png",
      href: "spurs/index.html",
      accent: "#cbd5e1",
      glow: "rgba(203, 213, 225, 0.22)"
    }
  ];

  const BIG_SIX_BY_ID = new Map(BIG_SIX.map((c) => [c.espnId, c]));

  let currentFilter = "all";
  let lastState = {
    standings: [],
    matches: [],
    forms: {},
    seasonName: "Premier League • อังกฤษ",
    updatedAt: null
  };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getStatVal(stats, name, fallback = 0) {
    const found = (stats || []).find((s) => s.name === name);
    if (!found) return fallback;
    const num = Number(found.value);
    return Number.isNaN(num) ? (found.displayValue ?? fallback) : num;
  }

  function formatThaiDateTime(iso) {
    try {
      const d = new Date(iso);
      const date = d.toLocaleDateString("th-TH", {
        weekday: "short",
        day: "numeric",
        month: "short",
        timeZone: "Asia/Bangkok"
      });
      const time = d.toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Bangkok"
      });
      return { date, time: `${time} น.`, full: `${date} • ${time} น.` };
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
      return { text: "พักครึ่ง", isHalftime: true };
    }
    const clock = statusObj?.displayClock || statusObj?.type?.shortDetail || "LIVE";
    return { text: clock, isHalftime: false };
  }

  function formatDateParam(dateObj) {
    const y = dateObj.getUTCFullYear();
    const m = String(dateObj.getUTCMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getUTCDate()).padStart(2, "0");
    return `${y}${m}${d}`;
  }

  const SCOREBOARD_URL = "https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/scoreboard";

  function getScoreboardRangeUrl(daysBack = 7, daysForward = 30) {
    const now = new Date();
    const start = new Date(now.getTime() - daysBack * 86400000);
    const end = new Date(now.getTime() + daysForward * 86400000);
    return `${SCOREBOARD_URL}?dates=${formatDateParam(start)}-${formatDateParam(end)}`;
  }

  function parseStandings(json) {
    const entries = json?.children?.[0]?.standings?.entries || [];
    const seasonName = json?.children?.[0]?.name || "Premier League • อังกฤษ";
    const rows = entries
      .map((entry) => {
        const team = entry.team || {};
        const stats = entry.stats || [];
        const espnId = String(team.id || "");
        const bigSix = BIG_SIX_BY_ID.get(espnId) || null;
        const gf = getStatVal(stats, "pointsFor", 0);
        const ga = getStatVal(stats, "pointsAgainst", 0);
        const gd = getStatVal(stats, "pointDifferential", gf - ga);

        return {
          pos: getStatVal(stats, "rank", 0),
          espnId,
          name: bigSix ? bigSix.nameEn : (team.shortDisplayName || team.displayName || "Unknown"),
          fullName: team.displayName || "",
          crest: bigSix ? bigSix.crest : (team.logos?.[0]?.href || ""),
          p: getStatVal(stats, "gamesPlayed", 0),
          w: getStatVal(stats, "wins", 0),
          d: getStatVal(stats, "ties", 0),
          l: getStatVal(stats, "losses", 0),
          gf,
          ga,
          gd,
          pts: getStatVal(stats, "points", 0),
          bigSixSlug: bigSix ? bigSix.slug : null,
          bigSixHref: bigSix ? bigSix.href : null
        };
      })
      .sort((a, b) => a.pos - b.pos);

    return { rows, seasonName };
  }

  function extractScoreValue(competitor) {
    if (competitor?.score && typeof competitor.score === "object") {
      return competitor.score.displayValue ?? competitor.score.value ?? "0";
    }
    return competitor?.score ?? "0";
  }

  function extractTeamLogo(team) {
    return team?.logo || team?.logos?.[0]?.href || "";
  }

  function parseMatches(json) {
    const events = json?.events || [];
    return events
      .map((ev) => {
        const comp = ev.competitions?.[0];
        if (!comp) return null;
        const competitors = comp.competitors || [];
        const home = competitors.find((c) => c.homeAway === "home") || competitors[0];
        const away = competitors.find((c) => c.homeAway === "away") || competitors[1];
        if (!home || !away) return null;

        const statusObj = comp.status || ev.status || {};
        const state = statusObj?.type?.state || "pre"; // pre | in | post
        const completed = Boolean(statusObj?.type?.completed) || state === "post";
        const isLive = state === "in" && !completed;
        const clockInfo = formatMatchClock(statusObj);

        const homeId = String(home.team?.id || "");
        const awayId = String(away.team?.id || "");
        const homeBig = BIG_SIX_BY_ID.get(homeId) || null;
        const awayBig = BIG_SIX_BY_ID.get(awayId) || null;

        return {
          id: String(ev.id || ""),
          dateIso: ev.date,
          timestamp: new Date(ev.date).getTime() || 0,
          thai: formatThaiDateTime(ev.date),
          venue: comp.venue?.fullName || "Premier League Stadium",
          state: isLive ? "live" : completed ? "final" : "upcoming",
          isHalftime: isLive && clockInfo.isHalftime,
          clockText: isLive ? clockInfo.text : completed ? "FT" : "",
          isBigSix: Boolean(homeBig || awayBig),
          home: {
            id: homeId,
            name: homeBig ? homeBig.nameEn : (home.team?.shortDisplayName || home.team?.displayName || "Home"),
            crest: homeBig ? homeBig.crest : extractTeamLogo(home.team),
            score: extractScoreValue(home),
            href: homeBig ? homeBig.href : null
          },
          away: {
            id: awayId,
            name: awayBig ? awayBig.nameEn : (away.team?.shortDisplayName || away.team?.displayName || "Away"),
            crest: awayBig ? awayBig.crest : extractTeamLogo(away.team),
            score: extractScoreValue(away),
            href: awayBig ? awayBig.href : null
          }
        };
      })
      .filter(Boolean)
      .sort((a, b) => {
        // คู่กำลังแข่งอยู่บนสุด ตามด้วยโปรแกรมถัดไป และจบเกมล่าสุด
        const rank = (m) => (m.state === "live" ? 0 : m.state === "upcoming" ? 1 : 2);
        const rDiff = rank(a) - rank(b);
        if (rDiff !== 0) return rDiff;
        if (a.state === "final") return b.timestamp - a.timestamp;
        return a.timestamp - b.timestamp;
      });
  }

  function extractMatchesFromSchedules(scheduleEntries) {
    const byId = new Map();
    for (const { sched } of scheduleEntries) {
      const events = sched?.events || [];
      for (const ev of events) {
        const id = String(ev?.id || "");
        if (id && !byId.has(id)) {
          byId.set(id, ev);
        }
      }
    }
    const allParsed = parseMatches({ events: Array.from(byId.values()) });
    const liveOrUpcoming = allParsed.filter((m) => m.state === "live" || m.state === "upcoming");
    if (liveOrUpcoming.length > 0) {
      return liveOrUpcoming.slice(0, 10);
    }
    return allParsed.filter((m) => m.state === "final").slice(0, 10);
  }

  function parseClubForm(scheduleJson, teamId) {
    const events = scheduleJson?.events || [];
    const finished = events
      .filter((ev) => {
        const comp = ev.competitions?.[0];
        const st = comp?.status?.type || ev.status?.type;
        return Boolean(st?.completed) || st?.state === "post";
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-5);

    return finished.map((ev) => {
      const comp = ev.competitions?.[0];
      const competitors = comp?.competitors || [];
      const me = competitors.find((c) => String(c.team?.id) === String(teamId));
      const opp = competitors.find((c) => String(c.team?.id) !== String(teamId));
      if (!me || !opp) return "-";
      const myScore = Number(me.score?.value ?? me.score);
      const oppScore = Number(opp.score?.value ?? opp.score);
      if (Number.isNaN(myScore) || Number.isNaN(oppScore)) return "-";
      if (myScore > oppScore) return "W";
      if (myScore < oppScore) return "L";
      return "D";
    });
  }

  function loadCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.standings)) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function saveCache(state) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }

  function showReadyHero() {
    const loadingEl = document.getElementById("view-hero-loading");
    const readyEl = document.getElementById("view-hero-ready");
    if (loadingEl) loadingEl.classList.add("hidden");
    if (readyEl) readyEl.classList.remove("hidden");
  }

  function renderHeroKpis() {
    const leader = lastState.standings[0];
    const leaderEl = document.getElementById("kpi-leader");
    const leaderPtsEl = document.getElementById("kpi-leader-pts");
    if (leader && leaderEl && leaderPtsEl) {
      leaderEl.innerHTML = `${leader.crest ? `<img src="${escapeHtml(leader.crest)}" alt="${escapeHtml(leader.name)}" />` : ""}<span>${escapeHtml(leader.name)}</span>`;
      leaderPtsEl.textContent = `${leader.pts} คะแนน • แข่ง ${leader.p} นัด`;
    }

    const liveMatches = lastState.matches.filter((m) => m.state === "live");
    const liveCountEl = document.getElementById("kpi-live-count");
    const mwCountEl = document.getElementById("kpi-matchweek-count");
    if (liveCountEl) liveCountEl.textContent = `${liveMatches.length} คู่`;
    if (mwCountEl) mwCountEl.textContent = `โปรแกรมรอบนี้ ${lastState.matches.length} คู่`;

    const syncDot = document.getElementById("hub-sync-dot");
    const syncText = document.getElementById("hub-sync-text");
    const navDot = document.getElementById("nav-live-dot");
    if (liveMatches.length > 0) {
      if (syncDot) syncDot.classList.add("is-live");
      if (navDot) navDot.classList.add("is-live");
      if (syncText) syncText.textContent = `LIVE ${liveMatches.length} คู่`;
    } else {
      if (syncDot) syncDot.classList.remove("is-live");
      if (navDot) navDot.classList.remove("is-live");
      if (syncText) syncText.textContent = "LIVE DATA READY";
    }

    const seasonEl = document.getElementById("hub-season-label");
    if (seasonEl && lastState.seasonName) {
      seasonEl.textContent = lastState.seasonName;
    }

    const updatedEl = document.getElementById("kpi-updated-time");
    if (updatedEl && lastState.updatedAt) {
      try {
        const t = new Date(lastState.updatedAt).toLocaleTimeString("th-TH", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
          timeZone: "Asia/Bangkok"
        });
        updatedEl.textContent = `${t} น.`;
      } catch {
        updatedEl.textContent = "LIVE";
      }
    }
  }

  function renderBigSixCards() {
    const grid = document.getElementById("bigsix-grid");
    if (!grid) return;

    const standingMap = new Map(lastState.standings.map((r) => [r.espnId, r]));

    grid.innerHTML = BIG_SIX.map((club) => {
      const st = standingMap.get(club.espnId);
      const pos = st ? `#${st.pos}` : "-";
      const pts = st ? st.pts : "-";
      const played = st ? st.p : "-";
      const gdVal = st ? (st.gd > 0 ? `+${st.gd}` : `${st.gd}`) : "-";
      const formArr = lastState.forms?.[club.espnId] || [];

      const formHtml =
        formArr.length > 0
          ? formArr
              .map((res) => `<span class="form-pill ${res === "W" || res === "D" || res === "L" ? res : "empty"}">${escapeHtml(res)}</span>`)
              .join("")
          : `<span class="form-pill empty">-</span>`.repeat(5);

      return `
        <a href="${club.href}" class="club-card" style="--club-accent: ${club.accent}; --club-glow: ${club.glow};">
          <div class="club-card-top">
            <div class="club-identity">
              <div class="club-crest-box">
                <img src="${club.crest}" alt="${escapeHtml(club.nameEn)}" loading="lazy" />
              </div>
              <div class="club-names">
                <div class="club-name-en">${escapeHtml(club.nameEn)}</div>
                <div class="club-name-th">${escapeHtml(club.nameTh)}</div>
              </div>
            </div>
            <div class="club-rank-badge">
              <span class="club-rank-num">${pos}</span>
              <span class="club-rank-lbl">อันดับ</span>
            </div>
          </div>

          <div class="club-stats-row">
            <div class="club-stat-item">
              <div class="club-stat-val">${pts}</div>
              <div class="club-stat-lbl">คะแนน</div>
            </div>
            <div class="club-stat-item">
              <div class="club-stat-val">${played}</div>
              <div class="club-stat-lbl">แข่ง</div>
            </div>
            <div class="club-stat-item">
              <div class="club-stat-val">${gdVal}</div>
              <div class="club-stat-lbl">ผลต่าง</div>
            </div>
          </div>

          <div class="club-card-bottom">
            <div class="form-pills" aria-label="ฟอร์ม 5 นัดหลังสุด">${formHtml}</div>
            <span class="club-enter-cta">เข้าหน้าสโมสร →</span>
          </div>
        </a>
      `;
    }).join("");
  }

  function renderMatches() {
    const grid = document.getElementById("matches-grid");
    if (!grid) return;

    const filtered = lastState.matches.filter((m) => {
      if (currentFilter === "all") return true;
      return m.state === currentFilter;
    });

    if (filtered.length === 0) {
      const msgMap = {
        live: "ยังไม่มีคู่พรีเมียร์ลีกที่กำลังแข่งขันอยู่ในขณะนี้",
        upcoming: "ยังไม่มีโปรแกรมแข่งรอบถัดไปในช่วงเวลานี้",
        final: "ยังไม่มีผลการแข่งขันล่าสุดในช่วงเวลานี้",
        all: "ไม่พบโปรแกรมการแข่งขันในช่วงเวลานี้"
      };
      grid.innerHTML = `<div class="empty-state">${msgMap[currentFilter] || msgMap.all}</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((m) => {
        let badgeHtml = `<span class="match-badge upcoming">${escapeHtml(m.thai.time)}</span>`;
        if (m.state === "live") {
          badgeHtml = m.isHalftime
            ? `<span class="match-badge halftime">พักครึ่ง</span>`
            : `<span class="match-badge live"><span class="live-dot is-live"></span>${escapeHtml(m.clockText)}</span>`;
        } else if (m.state === "final") {
          badgeHtml = `<span class="match-badge final">จบเกม (FT)</span>`;
        }

        const scoreBoxHtml =
          m.state === "upcoming"
            ? `<div class="match-score-box upcoming">VS</div>`
            : `<div class="match-score-box">${escapeHtml(m.home.score)} - ${escapeHtml(m.away.score)}</div>`;

        const homeNameHtml = m.home.href
          ? `<a href="${m.home.href}" class="match-team-name bigsix-link">${escapeHtml(m.home.name)}</a>`
          : `<span class="match-team-name">${escapeHtml(m.home.name)}</span>`;

        const awayNameHtml = m.away.href
          ? `<a href="${m.away.href}" class="match-team-name bigsix-link">${escapeHtml(m.away.name)}</a>`
          : `<span class="match-team-name">${escapeHtml(m.away.name)}</span>`;

        const matchHref = m.id ? `match.html?id=${encodeURIComponent(m.id)}` : "";

        return `
          <article class="match-card ${m.isBigSix ? "is-bigsix" : ""} ${m.state === "live" ? "is-live" : ""} ${matchHref ? "is-clickable" : ""}" ${matchHref ? `data-match-href="${matchHref}" role="link" tabindex="0" aria-label="ดูรายละเอียดแมตช์ ${escapeHtml(m.home.name)} พบ ${escapeHtml(m.away.name)}"` : ""}>
            <div class="match-card-meta">
              <span class="match-time-text">${escapeHtml(m.thai.full)} (เวลาไทย)</span>
              ${badgeHtml}
            </div>

            <div class="match-row-grid">
              <div class="match-team home">
                ${homeNameHtml}
                ${m.home.crest ? `<img src="${escapeHtml(m.home.crest)}" alt="${escapeHtml(m.home.name)}" class="match-team-crest" loading="lazy" />` : ""}
              </div>

              ${scoreBoxHtml}

              <div class="match-team away">
                ${m.away.crest ? `<img src="${escapeHtml(m.away.crest)}" alt="${escapeHtml(m.away.name)}" class="match-team-crest" loading="lazy" />` : ""}
                ${awayNameHtml}
              </div>
            </div>

            <div class="match-venue">
              <span class="match-venue-name">🏟️ ${escapeHtml(m.venue)}</span>
              <span class="match-venue-right">
                ${m.isBigSix ? `<span class="bigsix-tag">BIG SIX</span>` : ""}
                ${matchHref ? `<span class="match-detail-cta">ดูแมตช์ →</span>` : ""}
              </span>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderStandings() {
    const tbody = document.getElementById("standings-tbody");
    if (!tbody) return;

    if (!lastState.standings.length) {
      tbody.innerHTML = `<tr><td colspan="10" style="padding: 28px; color: var(--text-secondary);">ไม่พบข้อมูลตารางคะแนน</td></tr>`;
      return;
    }

    tbody.innerHTML = lastState.standings
      .map((row) => {
        let zoneClass = "";
        if (row.pos >= 1 && row.pos <= 4) zoneClass = "zone-ucl";
        else if (row.pos === 5) zoneClass = "zone-uel";
        else if (row.pos >= 18) zoneClass = "zone-rel";

        const gdClass = row.gd > 0 ? "gd-pos" : row.gd < 0 ? "gd-neg" : "";
        const gdStr = row.gd > 0 ? `+${row.gd}` : `${row.gd}`;

        const teamNameHtml = row.bigSixHref
          ? `<a href="${row.bigSixHref}" class="team-cell-link">${escapeHtml(row.name)} <span class="bigsix-tag">HUB</span></a>`
          : `<span>${escapeHtml(row.name)}</span>`;

        return `
          <tr class="${zoneClass} ${row.bigSixHref ? "is-bigsix" : ""}">
            <td class="pos-cell">${row.pos}</td>
            <td class="team-cell">
              <div class="team-cell-inner">
                ${row.crest ? `<img src="${escapeHtml(row.crest)}" alt="${escapeHtml(row.name)}" class="team-cell-crest" loading="lazy" />` : ""}
                ${teamNameHtml}
              </div>
            </td>
            <td>${row.p}</td>
            <td>${row.w}</td>
            <td>${row.d}</td>
            <td>${row.l}</td>
            <td>${row.gf}</td>
            <td>${row.ga}</td>
            <td class="${gdClass}">${gdStr}</td>
            <td class="pts-cell">${row.pts}</td>
          </tr>
        `;
      })
      .join("");
  }

  function renderAll() {
    showReadyHero();
    renderHeroKpis();
    renderBigSixCards();
    renderMatches();
    renderStandings();
  }

  async function fetchJsonSafe(url) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async function syncData() {
    // 1) ดึง scoreboard โดยไม่ใส่ ?dates= เพื่อให้ ESPN คืนรอบปัจจุบัน/ถัดไปตามเวลาเซิร์ฟเวอร์
    const [standingsJson, scoreboardJson] = await Promise.all([
      fetchJsonSafe("https://site.api.espn.com/apis/v2/sports/soccer/eng.1/standings"),
      fetchJsonSafe(SCOREBOARD_URL)
    ]);

    if (standingsJson) {
      const parsed = parseStandings(standingsJson);
      if (parsed.rows.length) {
        lastState.standings = parsed.rows;
        lastState.seasonName = parsed.seasonName;
      }
    }

    let matches = scoreboardJson ? parseMatches(scoreboardJson) : [];

    // 2) Fallback แรก: ถ้าได้ 0 คู่ ให้ลองดึงช่วงกว้างขึ้น (-7 ถึง +30 วัน)
    if (matches.length === 0) {
      const wideJson = await fetchJsonSafe(getScoreboardRangeUrl(7, 30));
      if (wideJson) {
        matches = parseMatches(wideJson);
      }
    }

    if (matches.length > 0) {
      lastState.matches = matches;
    }

    lastState.updatedAt = new Date().toISOString();
    renderAll();

    // 3) ดึง schedule ของ Big Six แบบขนานเบื้องหลัง (ใช้ทำฟอร์ม 5 นัดหลังสุด และเป็น fallback โปรแกรมแข่ง)
    const scheduleEntries = await Promise.all(
      BIG_SIX.map(async (club) => {
        const sched = await fetchJsonSafe(
          `https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/teams/${club.espnId}/schedule`
        );
        return { club, sched };
      })
    );

    const formsObj = {};
    for (const { club, sched } of scheduleEntries) {
      formsObj[club.espnId] = sched
        ? parseClubForm(sched, club.espnId)
        : (lastState.forms?.[club.espnId] || []);
    }
    lastState.forms = formsObj;

    // 4) Fallback สุดท้าย: ถ้า scoreboard ทั้งสองรอบยังได้ 0 คู่ ให้ดึงแมตช์ถัดไป/ล่าสุดจาก Big Six schedule
    if (matches.length === 0) {
      const fallbackMatches = extractMatchesFromSchedules(scheduleEntries);
      if (fallbackMatches.length > 0) {
        lastState.matches = fallbackMatches;
      } else if (scoreboardJson) {
        lastState.matches = [];
      }
      renderHeroKpis();
      renderMatches();
    }

    saveCache(lastState);
    renderBigSixCards();
  }

  function bindFilterTabs() {
    const tabs = document.querySelectorAll(".filter-tab");
    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter || "all";
        tabs.forEach((t) => t.classList.toggle("active", t === btn));
        renderMatches();
      });
    });
  }

  function bindMatchCardClicks() {
    const grid = document.getElementById("matches-grid");
    if (!grid) return;

    grid.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      const card = e.target.closest(".match-card[data-match-href]");
      if (!card) return;
      window.location.href = card.dataset.matchHref;
    });

    grid.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (e.target.closest("a")) return;
      const card = e.target.closest(".match-card[data-match-href]");
      if (!card) return;
      e.preventDefault();
      window.location.href = card.dataset.matchHref;
    });
  }

  function init() {
    bindFilterTabs();
    bindMatchCardClicks();

    // Zero-flash: แสดงข้อมูลจาก localStorage cache ทันทีหากมี
    const cached = loadCache();
    if (cached && cached.standings && cached.standings.length > 0) {
      lastState = cached;
      renderAll();
    } else {
      // แสดงการ์ดโครง Big Six ไว้รอข้อมูลสด
      renderBigSixCards();
    }

    syncData();
    setInterval(syncData, REFRESH_MS);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
