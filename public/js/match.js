// Premier League Hub — Matchday Detail Engine (All 20 Teams • ESPN Public API)
// Supports Upcoming Countdown, Live Scoreboard, Match Stats, Key Events, H2H, and Lineups

(function () {
  "use strict";

  const HUB_CACHE_KEY = "pl_hub_cache_v2";
  const SUMMARY_BASE = "https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/summary?event=";
  const STANDINGS_URL = "https://site.api.espn.com/apis/v2/sports/soccer/eng.1/standings";

  const BIG_SIX_MAP = {
    "382": { slug: "mancity", nameEn: "Man City", nameTh: "แมนเชสเตอร์ ซิตี้", crest: "images/crests/mancity.png", href: "mancity/index.html" },
    "363": { slug: "chelsea", nameEn: "Chelsea", nameTh: "เชลซี", crest: "images/crests/chelsea.png", href: "chelsea/index.html" },
    "364": { slug: "liverpool", nameEn: "Liverpool", nameTh: "ลิเวอร์พูล", crest: "images/crests/liverpool.png", href: "liverpool/index.html" },
    "359": { slug: "arsenal", nameEn: "Arsenal", nameTh: "อาร์เซนอล", crest: "images/crests/arsenal.png", href: "arsenal/index.html" },
    "360": { slug: "manutd", nameEn: "Man United", nameTh: "แมนเชสเตอร์ ยูไนเต็ด", crest: "images/crests/manutd.png", href: "manutd/index.html" },
    "367": { slug: "spurs", nameEn: "Spurs", nameTh: "ท็อตแน่ม ฮ็อทสเปอร์", crest: "images/crests/spurs.png", href: "spurs/index.html" }
  };

  const STAT_LABELS_TH = {
    possessionPct: "การครองบอล (%)",
    totalShots: "โอกาสยิงทั้งหมด",
    shotsOnTarget: "ยิงตรงกรอบ",
    wonCorners: "เตะมุม",
    foulsCommitted: "ทำฟาวล์",
    yellowCards: "ใบเหลือง",
    redCards: "ใบแดง",
    offsides: "ล้ำหน้า",
    saves: "เซฟประตู",
    accuratePasses: "จ่ายบอลสำเร็จ",
    passPct: "ความแม่นยำการจ่าย (%)"
  };

  const PHOTO_CACHE_KEY = "pl_hub_player_photo_v1";
  const POS_LABEL_TH = {
    G: "ผู้รักษาประตู",
    GK: "ผู้รักษาประตู",
    D: "กองหลัง",
    CD: "เซ็นเตอร์แบ็ก",
    "CD-L": "เซ็นเตอร์แบ็ก",
    "CD-R": "เซ็นเตอร์แบ็ก",
    CB: "เซ็นเตอร์แบ็ก",
    LB: "แบ็กซ้าย",
    RB: "แบ็กขวา",
    WB: "วิงแบ็ก",
    LWB: "วิงแบ็กซ้าย",
    RWB: "วิงแบ็กขวา",
    M: "กองกลาง",
    DM: "กองกลางตัวรับ",
    CDM: "กองกลางตัวรับ",
    CM: "กองกลาง",
    AM: "กองกลางตัวรุก",
    CAM: "กองกลางตัวรุก",
    LM: "ปีกซ้าย",
    RM: "ปีกขวา",
    F: "กองหน้า",
    CF: "กองหน้าตัวเป้า",
    ST: "กองหน้าตัวเป้า",
    LW: "ปีกซ้าย",
    RW: "ปีกขวา",
    SUB: "ตัวสำรอง"
  };

  const clubScriptPromises = new Map();
  let lastMotmRenderKey = "";

  let countdownTimer = null;
  let refreshTimer = null;
  let standingsById = new Map();

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getEventId() {
    const params = new URLSearchParams(window.location.search);
    return (params.get("id") || "").trim();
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
        weekday: "long",
        day: "numeric",
        month: "short",
        year: "numeric",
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

  function extractLogo(team) {
    const id = String(team?.id || "");
    if (BIG_SIX_MAP[id]) return BIG_SIX_MAP[id].crest;
    return team?.logo || team?.logos?.[0]?.href || "images/crests/premier_league.png";
  }

  function extractTeamName(team) {
    const id = String(team?.id || "");
    if (BIG_SIX_MAP[id]) return BIG_SIX_MAP[id].nameEn;
    return team?.shortDisplayName || team?.displayName || "Unknown";
  }

  function extractScore(compTeam) {
    if (compTeam?.score && typeof compTeam.score === "object") {
      return compTeam.score.displayValue ?? compTeam.score.value ?? "0";
    }
    return compTeam?.score ?? "0";
  }

  function parseFormString(formStr) {
    if (!formStr) return [];
    return String(formStr)
      .toUpperCase()
      .replace(/[^WDL]/g, "")
      .split("")
      .slice(-5);
  }

  function parseStandings(json) {
    const entries = json?.children?.[0]?.standings?.entries || [];
    const map = new Map();
    for (const entry of entries) {
      const team = entry.team || {};
      const stats = entry.stats || [];
      const id = String(team.id || "");
      const gf = getStatVal(stats, "pointsFor", 0);
      const ga = getStatVal(stats, "pointsAgainst", 0);
      const gd = getStatVal(stats, "pointDifferential", gf - ga);
      map.set(id, {
        pos: getStatVal(stats, "rank", 0),
        p: getStatVal(stats, "gamesPlayed", 0),
        w: getStatVal(stats, "wins", 0),
        d: getStatVal(stats, "ties", 0),
        l: getStatVal(stats, "losses", 0),
        gd,
        pts: getStatVal(stats, "points", 0)
      });
    }
    return map;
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

  function startCountdown(targetIso) {
    if (countdownTimer) clearInterval(countdownTimer);
    const targetMs = new Date(targetIso).getTime();
    if (!targetMs || Number.isNaN(targetMs)) return;

    const update = () => {
      const diff = Math.max(0, targetMs - Date.now());
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);

      const dEl = document.getElementById("cd-days");
      const hEl = document.getElementById("cd-hours");
      const mEl = document.getElementById("cd-mins");
      const sEl = document.getElementById("cd-secs");
      if (dEl) dEl.textContent = String(days).padStart(2, "0");
      if (hEl) hEl.textContent = String(hours).padStart(2, "0");
      if (mEl) mEl.textContent = String(mins).padStart(2, "0");
      if (sEl) sEl.textContent = String(secs).padStart(2, "0");
    };

    update();
    countdownTimer = setInterval(update, 1000);
  }

  function showHeroView(mode) {
    const views = ["view-loading", "view-countdown", "view-scoreboard", "view-error"];
    for (const id of views) {
      const el = document.getElementById(id);
      if (el) el.classList.toggle("hidden", id !== mode);
    }
  }

  function renderHero(match) {
    document.title = `${match.home.name} vs ${match.away.name} — Premier League Hub`;

    const navSub = document.getElementById("nav-match-sub");
    if (navSub) navSub.textContent = `${match.home.name.toUpperCase()} vs ${match.away.name.toUpperCase()} • PREMIER LEAGUE`;

    const compEl = document.getElementById("match-comp-label");
    if (compEl) compEl.textContent = match.leagueName || "ENGLISH PREMIER LEAGUE";

    const statusTextEl = document.getElementById("match-status-text");
    const statusDotEl = document.getElementById("match-status-dot");
    const navDotEl = document.getElementById("nav-live-dot");

    if (match.state === "live") {
      if (statusTextEl) statusTextEl.textContent = match.isHalftime ? "พักครึ่ง (HT)" : `LIVE ${match.clockText}`;
      if (statusDotEl) statusDotEl.classList.add("is-live");
      if (navDotEl) navDotEl.classList.add("is-live");
    } else if (match.state === "final") {
      if (statusTextEl) statusTextEl.textContent = "FULL TIME";
      if (statusDotEl) statusDotEl.classList.remove("is-live");
      if (navDotEl) navDotEl.classList.remove("is-live");
    } else {
      if (statusTextEl) statusTextEl.textContent = "NEXT MATCHDAY";
      if (statusDotEl) statusDotEl.classList.remove("is-live");
      if (navDotEl) navDotEl.classList.remove("is-live");
    }

    if (match.state === "upcoming") {
      showHeroView("view-countdown");
      const hc = document.getElementById("cd-home-crest");
      const ac = document.getElementById("cd-away-crest");
      const title = document.getElementById("cd-fixture-title");
      const meta = document.getElementById("cd-fixture-meta");
      if (hc) { hc.src = match.home.crest; hc.alt = match.home.name; }
      if (ac) { ac.src = match.away.crest; ac.alt = match.away.name; }
      if (title) title.innerHTML = `${escapeHtml(match.home.name)} <span class="vs-sep">vs</span> ${escapeHtml(match.away.name)}`;
      if (meta) meta.textContent = `${match.venue} • ${match.thai.full} (เวลาไทย)`;
      startCountdown(match.dateIso);
    } else {
      if (countdownTimer) clearInterval(countdownTimer);
      showHeroView("view-scoreboard");
      const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
      const setImg = (id, src, alt) => { const el = document.getElementById(id); if (el) { el.src = src; el.alt = alt; } };

      setTxt("sb-home-name", match.home.name);
      setTxt("sb-home-sub", match.home.bigSix ? match.home.bigSix.nameTh : "เจ้าบ้าน (Home)");
      setImg("sb-home-crest", match.home.crest, match.home.name);

      setTxt("sb-away-name", match.away.name);
      setTxt("sb-away-sub", match.away.bigSix ? match.away.bigSix.nameTh : "ทีมเยือน (Away)");
      setImg("sb-away-crest", match.away.crest, match.away.name);

      setTxt("sb-home-score", match.home.score);
      setTxt("sb-away-score", match.away.score);
      setTxt("sb-venue-line", `${match.venue} • ${match.thai.full}`);

      const pill = document.getElementById("sb-clock-pill");
      const dot = document.getElementById("sb-clock-dot");
      const txt = document.getElementById("sb-clock-text");
      if (match.state === "live") {
        if (pill) pill.classList.add("is-live");
        if (dot) dot.classList.add("is-live");
        if (txt) txt.textContent = match.isHalftime ? "พักครึ่ง" : match.clockText;
      } else {
        if (pill) pill.classList.remove("is-live");
        if (dot) dot.classList.remove("is-live");
        if (txt) txt.textContent = "จบเกม (FT)";
      }
    }

    // Banner key events ticker (goals & red cards)
    const eventsBar = document.getElementById("events-bar");
    const bannerList = document.getElementById("banner-events-list");
    const highlights = (match.keyEvents || []).filter((e) => e.isGoal || e.isRed);
    if (eventsBar && bannerList) {
      if (highlights.length > 0) {
        eventsBar.classList.remove("hidden");
        bannerList.innerHTML = highlights
          .slice(0, 8)
          .map((ev) => `<span class="event-chip">${ev.icon} ${escapeHtml(ev.clock)} ${escapeHtml(ev.player || ev.text)}</span>`)
          .join("");
      } else {
        eventsBar.classList.add("hidden");
      }
    }
  }

  function renderTeamOverviewCard(team, roleLabel) {
    const st = standingsById.get(team.id) || null;
    const pos = st ? `#${st.pos}` : "-";
    const pts = st ? st.pts : "-";
    const gd = st ? (st.gd > 0 ? `+${st.gd}` : `${st.gd}`) : "-";
    const record = st ? `แข่ง ${st.p} (ชนะ ${st.w} เสมอ ${st.d} แพ้ ${st.l})` : "Premier League";
    const formArr = team.form || [];
    const formHtml =
      formArr.length > 0
        ? formArr.map((r) => `<span class="form-pill ${r}">${escapeHtml(r)}</span>`).join("")
        : `<span class="form-pill empty">-</span>`.repeat(5);

    const hubBtn = team.bigSix
      ? `<a href="${team.bigSix.href}" class="club-enter-cta">เข้าหน้าสโมสร ${escapeHtml(team.name)} →</a>`
      : `<span class="team-compare-role">${escapeHtml(record)}</span>`;

    return `
      <div class="glass-panel">
        <div class="team-compare-head">
          <img src="${escapeHtml(team.crest)}" alt="${escapeHtml(team.name)}" class="team-compare-crest" />
          <div>
            <div class="team-compare-name">${escapeHtml(team.name)}</div>
            <div class="team-compare-role">${escapeHtml(roleLabel)}${team.bigSix ? ` • ${escapeHtml(team.bigSix.nameTh)}` : ""}</div>
          </div>
        </div>

        <div class="mini-stats-grid">
          <div class="mini-stat">
            <div class="mini-stat-val">${pos}</div>
            <div class="mini-stat-lbl">อันดับ</div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-val">${pts}</div>
            <div class="mini-stat-lbl">คะแนน</div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-val">${gd}</div>
            <div class="mini-stat-lbl">ผลต่าง</div>
          </div>
        </div>

        <div class="team-compare-foot">
          <div class="form-pills" aria-label="ฟอร์ม 5 นัดหลังสุด">${formHtml}</div>
          ${hubBtn}
        </div>
      </div>
    `;
  }

  function renderOverview(match) {
    const grid = document.getElementById("match-overview-grid");
    if (!grid) return;

    const facts = [
      { k: "รายการ", v: match.leagueName || "English Premier League" },
      { k: "เวลาแข่ง (ไทย)", v: match.thai.full },
      { k: "สนามแข่งขัน", v: match.venueCity ? `${match.venue} (${match.venueCity})` : match.venue },
      { k: "ผู้ตัดสิน", v: match.referee || "ยังไม่ประกาศ" },
      { k: "ผู้ชมในสนาม", v: match.attendance ? Number(match.attendance).toLocaleString("en-US") + " คน" : "-" }
    ];

    const centerCard = `
      <div class="glass-panel">
        <div class="panel-heading"><span>ข้อมูลแมตช์ (Match Info)</span></div>
        <div class="match-facts-list">
          ${facts
            .map(
              (f) => `
              <div class="match-fact-row">
                <span class="fact-key">${escapeHtml(f.k)}</span>
                <span class="fact-val">${escapeHtml(f.v)}</span>
              </div>
            `
            )
            .join("")}
        </div>
      </div>
    `;

    grid.innerHTML =
      renderTeamOverviewCard(match.home, "เจ้าบ้าน (Home)") +
      centerCard +
      renderTeamOverviewCard(match.away, "ทีมเยือน (Away)");
  }

  function renderStats(match) {
    const container = document.getElementById("match-stats-container");
    if (!container) return;

    if (!match.stats || match.stats.length === 0) {
      container.innerHTML = `<div class="panel-empty">สถิติการแข่งขันสด (ครองบอล, โอกาสยิง, เตะมุม ฯลฯ) จะแสดงอัตโนมัติเมื่อเริ่มการแข่งขัน</div>`;
      return;
    }

    container.innerHTML = `
      <div class="stat-bar-list">
        ${match.stats
          .map((s) => {
            const hNum = parseFloat(String(s.home).replace(/[^0-9.]/g, "")) || 0;
            const aNum = parseFloat(String(s.away).replace(/[^0-9.]/g, "")) || 0;
            const total = hNum + aNum;
            const hPct = total > 0 ? Math.round((hNum / total) * 100) : 50;
            const aPct = 100 - hPct;

            return `
              <div class="stat-bar-item">
                <div class="stat-bar-top">
                  <span class="stat-bar-val home">${escapeHtml(s.home)}</span>
                  <span class="stat-bar-label">${escapeHtml(s.label)}</span>
                  <span class="stat-bar-val away">${escapeHtml(s.away)}</span>
                </div>
                <div class="stat-bar-track">
                  <div class="stat-bar-fill-home" style="width:${hPct}%"></div>
                  <div class="stat-bar-fill-away" style="width:${aPct}%"></div>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderTimelineOrH2H(match) {
    const container = document.getElementById("match-timeline-container");
    const titleEl = document.getElementById("timeline-panel-title");
    if (!container) return;

    if (match.keyEvents && match.keyEvents.length > 0) {
      if (titleEl) titleEl.textContent = "ไทม์ไลน์เหตุการณ์สำคัญ (Key Events)";
      container.innerHTML = `
        <div class="timeline-list">
          ${match.keyEvents
            .map(
              (ev) => `
              <div class="timeline-row">
                <div class="timeline-min">${escapeHtml(ev.clock || "-")}</div>
                <div>
                  <div class="timeline-desc">${ev.icon} ${escapeHtml(ev.player || ev.typeText)}</div>
                  ${ev.text ? `<div class="timeline-sub">${escapeHtml(ev.text)}</div>` : ""}
                </div>
              </div>
            `
            )
            .join("")}
        </div>
      `;
      return;
    }

    if (match.h2h && match.h2h.length > 0) {
      if (titleEl) titleEl.textContent = "สถิติการพบกันล่าสุด (Head-to-Head)";
      container.innerHTML = `
        <div class="h2h-list">
          ${match.h2h
            .slice(0, 6)
            .map(
              (g) => `
              <div class="h2h-row">
                <div>
                  <div>${escapeHtml(g.label)}</div>
                  <div class="h2h-date">${escapeHtml(g.date)}</div>
                </div>
                <div class="h2h-score">${escapeHtml(g.score)}</div>
              </div>
            `
            )
            .join("")}
        </div>
      `;
      return;
    }

    if (titleEl) titleEl.textContent = "ไทม์ไลน์เหตุการณ์ (Key Events)";
    container.innerHTML = `<div class="panel-empty">ยังไม่มีเหตุการณ์สำคัญ — ไทม์ไลน์ประตู ใบเหลือง/แดง และการเปลี่ยนตัวจะอัปเดตสดเมื่อเกมเริ่ม</div>`;
  }

  function renderLineups(match) {
    const container = document.getElementById("lineups-container");
    if (!container) return;

    if (!match.rosters || match.rosters.length === 0) {
      container.innerHTML = `
        <div class="glass-panel" style="grid-column: 1 / -1;">
          <div class="panel-empty">ยังไม่มีประกาศรายชื่อ 11 ตัวจริง — ระบบจะดึงรายชื่ออัตโนมัติก่อนเริ่มแข่งขันประมาณ 1 ชั่วโมง</div>
        </div>
      `;
      return;
    }

    container.innerHTML = match.rosters
      .map((r) => {
        const renderPlayers = (list) =>
          list
            .map(
              (p) => `
              <div class="player-row">
                <div class="player-left">
                  <span class="player-num">${escapeHtml(p.jersey || "-")}</span>
                  <span>${escapeHtml(p.name)}</span>
                </div>
                <span class="player-pos">${escapeHtml(p.pos || "-")}</span>
              </div>
            `
            )
            .join("");

        return `
          <div class="glass-panel">
            <div class="lineup-header">
              <div class="lineup-team-id">
                <img src="${escapeHtml(r.crest)}" alt="${escapeHtml(r.teamName)}" />
                <strong>${escapeHtml(r.teamName)}</strong>
              </div>
              ${r.formation ? `<span class="formation-pill">${escapeHtml(r.formation)}</span>` : ""}
            </div>

            <div class="lineup-subhead">11 ตัวจริง (Starting XI)</div>
            <div class="player-list">
              ${r.starters.length ? renderPlayers(r.starters) : `<div class="panel-empty">รอประกาศตัวจริง</div>`}
            </div>

            ${
              r.subs.length
                ? `<div class="lineup-subhead">ตัวสำรอง (Substitutes)</div><div class="player-list">${renderPlayers(r.subs)}</div>`
                : ""
            }
          </div>
        `;
      })
      .join("");
  }

  function normalizePlayerName(name) {
    return String(name || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function getLoadedClubData(slug) {
    if (slug === "mancity" && typeof MANCITY_DATA !== "undefined") return MANCITY_DATA;
    if (slug === "arsenal" && typeof ARSENAL_DATA !== "undefined") return ARSENAL_DATA;
    if (slug === "liverpool" && typeof LIVERPOOL_DATA !== "undefined") return LIVERPOOL_DATA;
    if (slug === "chelsea" && typeof CHELSEA_DATA !== "undefined") return CHELSEA_DATA;
    if (slug === "manutd" && typeof MANUTD_DATA !== "undefined") return MANUTD_DATA;
    if (slug === "spurs" && typeof SPURS_DATA !== "undefined") return SPURS_DATA;
    return null;
  }

  function loadBigSixClubData(slug) {
    const existing = getLoadedClubData(slug);
    if (existing) return Promise.resolve(existing);
    if (clubScriptPromises.has(slug)) return clubScriptPromises.get(slug);

    const promise = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = `${slug}/js/data.js`;
      script.async = true;
      script.onload = () => resolve(getLoadedClubData(slug));
      script.onerror = () => resolve(null);
      document.head.appendChild(script);
    });
    clubScriptPromises.set(slug, promise);
    return promise;
  }

  function readPhotoCache() {
    try {
      const raw = localStorage.getItem(PHOTO_CACHE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function writePhotoCache(key, url) {
    try {
      const cache = readPhotoCache();
      cache[key] = url || "";
      const keys = Object.keys(cache);
      if (keys.length > 160) {
        delete cache[keys[0]];
      }
      localStorage.setItem(PHOTO_CACHE_KEY, JSON.stringify(cache));
    } catch {
      // ignore storage quota errors
    }
  }

  async function resolvePlayerPhoto(player) {
    // 1) Local Big Six cutout photo (instant, crisp PNG)
    const bigSix = BIG_SIX_MAP[String(player.teamId || "")];
    if (bigSix) {
      const data = await loadBigSixClubData(bigSix.slug);
      const squad = Array.isArray(data?.squad) ? data.squad : [];
      if (squad.length > 0) {
        const targetNorm = normalizePlayerName(player.name);
        const targetParts = targetNorm.split(" ").filter(Boolean);
        const targetLast = targetParts[targetParts.length - 1] || "";

        let found = squad.find((p) => normalizePlayerName(p.name) === targetNorm);
        if (!found && targetLast.length >= 3) {
          found = squad.find((p) => {
            const pNorm = normalizePlayerName(p.name);
            const pParts = pNorm.split(" ").filter(Boolean);
            const pLast = pParts[pParts.length - 1] || "";
            return pLast === targetLast && (!targetParts[0] || !pParts[0] || pParts[0][0] === targetParts[0][0]);
          });
        }
        if (!found && player.jersey) {
          found = squad.find((p) => String(p.number) === String(player.jersey));
        }
        if (found?.photo) {
          return `${bigSix.slug}/${found.photo}`;
        }
      }
    }

    // 1.5) Extra Cards FotMob Cutout (151 players across PL Other & Top 5 Leagues)
    const targetNorm = normalizePlayerName(player.name);
    if (targetNorm && typeof EXTRA_CARDS_DATA !== "undefined" && Array.isArray(EXTRA_CARDS_DATA)) {
      const targetParts = targetNorm.split(" ").filter(Boolean);
      const targetLast = targetParts[targetParts.length - 1] || "";
      let extraFound = EXTRA_CARDS_DATA.find((p) => normalizePlayerName(p.name) === targetNorm);
      if (!extraFound && targetLast.length >= 3) {
        extraFound = EXTRA_CARDS_DATA.find((p) => {
          const pNorm = normalizePlayerName(p.name);
          const pParts = pNorm.split(" ").filter(Boolean);
          const pLast = pParts[pParts.length - 1] || "";
          return pLast === targetLast && (!targetParts[0] || !pParts[0] || pParts[0][0] === targetParts[0][0]);
        });
      }
      if (extraFound) {
        if (extraFound.photo) return extraFound.photo;
        if (extraFound.imgId) {
          return `https://images.fotmob.com/image_resources/playerimages/${extraFound.imgId}.png`;
        }
      }
    }

    // 2) Wikipedia REST API thumbnail (CORS *, works for all 20 PL clubs)
    const cacheKey = normalizePlayerName(player.name);
    if (!cacheKey) return null;
    const cache = readPhotoCache();
    if (Object.prototype.hasOwnProperty.call(cache, cacheKey)) {
      return cache[cacheKey] || null;
    }

    const title = String(player.name || "").trim().replace(/\s+/g, "_");
    const wikiJson = await fetchJsonSafe(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
    );
    const thumb = wikiJson?.thumbnail?.source || null;
    writePhotoCache(cacheKey, thumb);
    return thumb;
  }

  function computeManOfTheMatch(match) {
    if (!match || (match.state !== "final" && match.state !== "live")) return null;
    if (!Array.isArray(match.rosters) || match.rosters.length === 0) return null;

    const homeScore = Number(match.home.score) || 0;
    const awayScore = Number(match.away.score) || 0;
    const isDraw = homeScore === awayScore;
    const winnerTeamId = isDraw ? null : homeScore > awayScore ? match.home.id : match.away.id;

    let best = null;

    for (const r of match.rosters) {
      const teamId = String(r.teamId || "");
      const isWinner = Boolean(winnerTeamId && teamId === winnerTeamId);
      const teamConceded = teamId === match.home.id ? awayScore : homeScore;

      for (const p of r.allPlayers || []) {
        const st = p.statsMap || {};
        const apps = Number(st.appearances) || 0;
        const subIns = Number(st.subIns) || 0;
        if (!p.starter && apps <= 0 && subIns <= 0) continue;

        const goals = Number(st.totalGoals) || 0;
        const assists = Number(st.goalAssists) || 0;
        const sog = Number(st.shotsOnTarget) || 0;
        const shots = Number(st.totalShots) || 0;
        const saves = Number(st.saves) || 0;
        const ga = Number(st.goalsConceded) || 0;
        const yc = Number(st.yellowCards) || 0;
        const rc = Number(st.redCards) || 0;
        const og = Number(st.ownGoals) || 0;
        const fc = Number(st.foulsCommitted) || 0;
        const fa = Number(st.foulsSuffered) || 0;

        const posUpper = String(p.pos || "").toUpperCase();
        const isGK = posUpper === "G" || posUpper === "GK";
        const isDef = posUpper.startsWith("D") || posUpper === "CB" || posUpper === "LB" || posUpper === "RB" || posUpper.includes("WB") || posUpper.startsWith("CD");

        let rating = p.starter ? 6.2 : 6.0;

        if (goals > 0) {
          rating += 1.15;
          if (goals >= 2) rating += 1.05;
          if (goals >= 3) rating += (goals - 2) * 0.95;
        }
        rating += assists * 0.75;
        rating += Math.min(0.9, sog * 0.18);
        rating += Math.min(0.25, Math.max(0, shots - sog) * 0.04);
        rating += Math.min(0.25, fa * 0.05);

        if (isGK) {
          rating += Math.min(1.8, saves * 0.3);
          if (p.starter && teamConceded === 0 && ga === 0) rating += 0.75;
          rating -= ga * 0.22;
        } else if (isDef && p.starter && teamConceded === 0) {
          rating += 0.45;
        }

        if (isWinner) rating += 0.35;
        else if (isDraw) rating += 0.1;

        rating -= yc * 0.3;
        rating -= rc * 1.4;
        rating -= og * 0.9;
        rating -= Math.min(0.2, fc * 0.05);

        rating = Math.max(5.0, Math.min(9.9, Math.round(rating * 10) / 10));

        const candidate = {
          name: p.name,
          jersey: p.jersey,
          pos: p.pos,
          posTh: POS_LABEL_TH[posUpper] || p.pos || "ผู้เล่น",
          teamId,
          teamName: r.teamName,
          teamCrest: r.crest,
          rating,
          isWinner,
          starter: p.starter,
          goals,
          assists,
          sog,
          saves,
          cleanSheet: (isGK || isDef) && p.starter && teamConceded === 0
        };

        if (
          !best ||
          candidate.rating > best.rating ||
          (candidate.rating === best.rating && candidate.goals > best.goals) ||
          (candidate.rating === best.rating && candidate.goals === best.goals && candidate.assists > best.assists) ||
          (candidate.rating === best.rating && candidate.goals === best.goals && candidate.assists === best.assists && candidate.isWinner && !best.isWinner)
        ) {
          best = candidate;
        }
      }
    }

    return best;
  }

  function renderManOfTheMatch(match) {
    const section = document.getElementById("motm-section");
    if (!section) return;

    const motm = computeManOfTheMatch(match);
    if (!motm) {
      section.classList.add("hidden");
      return;
    }

    section.classList.remove("hidden");

    const banner = document.getElementById("motm-banner");
    const badgeEl = document.getElementById("motm-badge");
    const subTagEl = document.getElementById("motm-sub-tag");
    const nameEl = document.getElementById("motm-name");
    const clubCrestEl = document.getElementById("motm-club-crest");
    const clubNameEl = document.getElementById("motm-club-name");
    const posEl = document.getElementById("motm-pos");
    const statsEl = document.getElementById("motm-stats");
    const jerseyEl = document.getElementById("motm-jersey");
    const ratingBox = document.getElementById("motm-rating-box");
    const ratingValEl = document.getElementById("motm-rating");
    const photoEl = document.getElementById("motm-photo");

    const isLive = match.state === "live";
    if (banner) banner.classList.toggle("is-live-leader", isLive);
    if (badgeEl) badgeEl.textContent = isLive ? "⚡ LIVE LEADER" : "★ MAN OF THE MATCH";
    if (subTagEl) subTagEl.textContent = isLive ? "ผู้เล่นเด่นสุด ณ ตอนนี้ (ESPN)" : "คำนวณจากสถิติ ESPN";
    if (nameEl) nameEl.textContent = motm.name;
    if (clubCrestEl) {
      clubCrestEl.src = motm.teamCrest;
      clubCrestEl.alt = motm.teamName;
    }
    if (clubNameEl) clubNameEl.textContent = motm.teamName;
    if (posEl) posEl.textContent = motm.posTh;

    if (jerseyEl) {
      if (motm.jersey) {
        jerseyEl.textContent = `#${motm.jersey}`;
        jerseyEl.classList.remove("hidden");
      } else {
        jerseyEl.classList.add("hidden");
      }
    }

    if (ratingValEl) ratingValEl.textContent = motm.rating.toFixed(1);
    if (ratingBox) {
      ratingBox.classList.remove("rating-gold", "rating-cyan", "rating-mint");
      if (motm.rating >= 8.5) ratingBox.classList.add("rating-gold");
      else if (motm.rating >= 7.5) ratingBox.classList.add("rating-cyan");
      else ratingBox.classList.add("rating-mint");
    }

    if (statsEl) {
      const chips = [];
      if (motm.goals > 0) chips.push(`⚽ ${motm.goals} ประตู`);
      if (motm.assists > 0) chips.push(`🅰️ ${motm.assists} แอสซิสต์`);
      if (motm.saves > 0) chips.push(`🧤 ${motm.saves} เซฟ`);
      if (motm.cleanSheet) chips.push("🛡️ คลีนชีต");
      if (motm.sog > 0 && chips.length < 3) chips.push(`🎯 ตรงกรอบ ${motm.sog}`);
      statsEl.innerHTML = chips
        .map((c) => `<span class="motm-stat-chip">${escapeHtml(c)}</span>`)
        .join("");
    }

    // Resolve player portrait (avoid re-fetching on 30s/60s poll if same player)
    const renderKey = `${motm.teamId}:${motm.name}`;
    if (photoEl && renderKey !== lastMotmRenderKey) {
      lastMotmRenderKey = renderKey;
      photoEl.src = motm.teamCrest;
      photoEl.alt = motm.name;
      photoEl.classList.add("is-crest-fallback");

      resolvePlayerPhoto(motm).then((url) => {
        if (!url || lastMotmRenderKey !== renderKey) return;
        const probe = new Image();
        probe.onload = () => {
          if (lastMotmRenderKey !== renderKey) return;
          photoEl.src = url;
          photoEl.classList.remove("is-crest-fallback");
        };
        probe.src = url;
      });
    }
  }

  function parseSummary(json) {
    const comp = json?.header?.competitions?.[0];
    if (!comp) return null;

    const competitors = comp.competitors || [];
    const homeRaw = competitors.find((c) => c.homeAway === "home") || competitors[0];
    const awayRaw = competitors.find((c) => c.homeAway === "away") || competitors[1];
    if (!homeRaw || !awayRaw) return null;

    const statusObj = comp.status || {};
    const stateRaw = statusObj?.type?.state || "pre";
    const completed = Boolean(statusObj?.type?.completed) || stateRaw === "post";
    const isLive = stateRaw === "in" && !completed;
    const clockInfo = formatMatchClock(statusObj);

    const homeId = String(homeRaw.team?.id || "");
    const awayId = String(awayRaw.team?.id || "");

    // Venue & Officials
    const venueObj = json?.gameInfo?.venue || comp.venue || {};
    const venue = venueObj.fullName || "Premier League Stadium";
    const venueCity = venueObj.address?.city || "";
    const attendance = json?.gameInfo?.attendance || null;
    const refObj = (json?.gameInfo?.officials || []).find((o) =>
      String(o?.position?.displayName || "").toLowerCase().includes("referee")
    ) || json?.gameInfo?.officials?.[0];
    const referee = refObj?.displayName || null;

    // Key Events
    const rawEvents = Array.isArray(json?.keyEvents) && json.keyEvents.length > 0
      ? json.keyEvents
      : (comp.details || []);

    const keyEvents = rawEvents.map((ev) => {
      const typeText = String(ev?.type?.text || "");
      const lower = typeText.toLowerCase();
      const isGoal = Boolean(ev.scoringPlay) || lower.includes("goal");
      const isRed = Boolean(ev.redCard) || lower.includes("red card");
      const isYellow = Boolean(ev.yellowCard) || lower.includes("yellow card");
      const isSub = lower.includes("substitution");
      const icon = isGoal ? "⚽" : isRed ? "🟥" : isYellow ? "🟨" : isSub ? "🔄" : "•";
      const athlete =
        ev.participants?.[0]?.athlete?.displayName ||
        ev.athletesInvolved?.[0]?.displayName ||
        "";
      return {
        clock: ev.clock?.displayValue || "",
        typeText,
        text: ev.shortText || ev.text || typeText,
        player: athlete,
        isGoal,
        isRed,
        icon
      };
    });

    // Stats (boxscore.teams)
    const boxTeams = json?.boxscore?.teams || [];
    const homeBox = boxTeams.find((t) => String(t.team?.id) === homeId) || boxTeams[0];
    const awayBox = boxTeams.find((t) => String(t.team?.id) === awayId) || boxTeams[1];
    const stats = [];
    if (homeBox?.statistics?.length && awayBox?.statistics?.length) {
      const awayMap = new Map(awayBox.statistics.map((s) => [s.name, s.displayValue]));
      const preferredOrder = Object.keys(STAT_LABELS_TH);
      const seen = new Set();
      for (const key of preferredOrder) {
        const hs = homeBox.statistics.find((s) => s.name === key);
        if (hs && awayMap.has(key)) {
          seen.add(key);
          stats.push({
            label: STAT_LABELS_TH[key],
            home: hs.displayValue,
            away: awayMap.get(key)
          });
        }
      }
      // Fallback if ESPN uses different stat keys
      if (stats.length === 0) {
        for (const hs of homeBox.statistics.slice(0, 8)) {
          if (awayMap.has(hs.name) && !seen.has(hs.name)) {
            stats.push({
              label: hs.label || hs.name,
              home: hs.displayValue,
              away: awayMap.get(hs.name)
            });
          }
        }
      }
    }

    // Rosters / Lineups
    const rawRosters = json?.rosters || [];
    const rosters = rawRosters
      .filter((r) => Array.isArray(r.roster) && r.roster.length > 0)
      .map((r) => {
        const players = r.roster.map((p) => {
          const statsMap = {};
          for (const st of p.stats || []) {
            if (st?.name) {
              const val = Number(st.value);
              statsMap[st.name] = Number.isNaN(val) ? 0 : val;
            }
          }
          return {
            starter: Boolean(p.starter),
            jersey: p.jersey || "",
            name: p.athlete?.displayName || p.athlete?.shortName || "Player",
            pos: p.position?.abbreviation || "",
            statsMap
          };
        });
        return {
          teamId: String(r.team?.id || ""),
          teamName: extractTeamName(r.team),
          crest: extractLogo(r.team),
          formation: r.formation || "",
          allPlayers: players,
          starters: players.filter((p) => p.starter),
          subs: players.filter((p) => !p.starter)
        };
      });

    // Head-to-Head
    const h2h = [];
    const h2hEvents = json?.headToHeadGames?.[0]?.events || [];
    for (const ev of h2hEvents) {
      const d = ev.gameDate ? formatThaiDateTime(ev.gameDate).date : "-";
      const score = ev.score || `${ev.homeTeamScore ?? "-"} - ${ev.awayTeamScore ?? "-"}`;
      const oppName = ev.opponent?.displayName || ev.opponent?.shortDisplayName || "";
      const label = oppName ? `${extractTeamName(homeRaw.team)} ${ev.atVs || "vs"} ${oppName}` : "Head-to-Head";
      h2h.push({ date: d, score, label });
    }

    return {
      id: String(comp.id || ""),
      leagueName: json?.header?.league?.name || "English Premier League",
      dateIso: comp.date,
      thai: formatThaiDateTime(comp.date),
      venue,
      venueCity,
      attendance,
      referee,
      state: isLive ? "live" : completed ? "final" : "upcoming",
      isHalftime: isLive && clockInfo.isHalftime,
      clockText: isLive ? clockInfo.text : completed ? "FT" : "",
      home: {
        id: homeId,
        name: extractTeamName(homeRaw.team),
        crest: extractLogo(homeRaw.team),
        score: extractScore(homeRaw),
        form: parseFormString(homeRaw.form),
        bigSix: BIG_SIX_MAP[homeId] || null
      },
      away: {
        id: awayId,
        name: extractTeamName(awayRaw.team),
        crest: extractLogo(awayRaw.team),
        score: extractScore(awayRaw),
        form: parseFormString(awayRaw.form),
        bigSix: BIG_SIX_MAP[awayId] || null
      },
      keyEvents,
      stats,
      rosters,
      h2h
    };
  }

  function tryInstantPreviewFromHubCache(eventId) {
    try {
      const raw = localStorage.getItem(HUB_CACHE_KEY);
      if (!raw) return;
      const cached = JSON.parse(raw);
      if (Array.isArray(cached?.standings)) {
        for (const row of cached.standings) {
          standingsById.set(String(row.espnId), row);
        }
      }
      const found = (cached?.matches || []).find((m) => String(m.id) === String(eventId));
      if (!found) return;

      renderHero({
        id: found.id,
        leagueName: "English Premier League",
        dateIso: found.dateIso,
        thai: formatThaiDateTime(found.dateIso),
        venue: found.venue || "Premier League Stadium",
        state: found.state,
        isHalftime: found.isHalftime,
        clockText: found.clockText,
        home: {
          id: found.home.id,
          name: found.home.name,
          crest: found.home.crest || "images/crests/premier_league.png",
          score: found.home.score,
          bigSix: BIG_SIX_MAP[found.home.id] || null
        },
        away: {
          id: found.away.id,
          name: found.away.name,
          crest: found.away.crest || "images/crests/premier_league.png",
          score: found.away.score,
          bigSix: BIG_SIX_MAP[found.away.id] || null
        },
        keyEvents: []
      });
    } catch {
      // ignore cache errors
    }
  }

  async function syncMatch(eventId) {
    const [summaryJson, standingsJson] = await Promise.all([
      fetchJsonSafe(`${SUMMARY_BASE}${encodeURIComponent(eventId)}`),
      fetchJsonSafe(STANDINGS_URL)
    ]);

    if (standingsJson) {
      standingsById = parseStandings(standingsJson);
    }

    const match = summaryJson ? parseSummary(summaryJson) : null;
    if (!match) {
      // ถ้าไม่มี cache preview แสดง error view
      const cdHidden = document.getElementById("view-countdown")?.classList.contains("hidden");
      const sbHidden = document.getElementById("view-scoreboard")?.classList.contains("hidden");
      if (cdHidden && sbHidden) {
        showHeroView("view-error");
      }
      return;
    }

    renderHero(match);
    renderManOfTheMatch(match);
    renderOverview(match);
    renderStats(match);
    renderTimelineOrH2H(match);
    renderLineups(match);

    const updEl = document.getElementById("match-updated-label");
    if (updEl) {
      const t = new Date().toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Bangkok"
      });
      updEl.textContent = `อัปเดตล่าสุด ${t} น. (เวลาไทย)`;
    }

    // รีเฟรชไวขึ้นเมื่อกำลังแข่งสด (30 วิ), ปกติ 60 วิ
    if (refreshTimer) clearInterval(refreshTimer);
    refreshTimer = setInterval(() => syncMatch(eventId), match.state === "live" ? 30000 : 60000);
  }

  function init() {
    const eventId = getEventId();
    if (!eventId) {
      showHeroView("view-error");
      return;
    }
    tryInstantPreviewFromHubCache(eventId);
    syncMatch(eventId);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
