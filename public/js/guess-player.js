/* =========================================================
   PREMIER LEAGUE HUB — WHO'S THAT CARD? (Shadow Player Quiz)
   Uses CARD_POOL (335 real footballers, excluding Special Edition)
   Synced with Cloud KV & Pack Vault via window.PLHubPacks
   ========================================================= */

(function () {
  "use strict";

  const MAX_LIVES = 5;
  const MAX_HINTS = 5;

  const PACK_LABELS = {
    gold: "🏆 Gold Pack +1 ใบ",
    platinum: "💎 Platinum Pack +1 ใบ",
    silver: "🛡️ Silver Pack +1 ใบ",
  };

  function normalizeText(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/ø/gi, "o")
      .replace(/đ/gi, "d")
      .replace(/ł/gi, "l")
      .replace(/[^a-z0-9\s]/gi, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h >>> 0);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getLeagueLabel(card) {
    if (card.tier === "icon") return "♛ PHANTOM ICON (ตำนาน)";
    if (card.tier === "worldstar") return "★ WORLD STAR";
    switch (card.league) {
      case "PL_OTHER":
        return "Premier League";
      case "LA_LIGA":
        return "La Liga (สเปน)";
      case "LIGUE_1":
        return "Ligue 1 (ฝรั่งเศส)";
      case "BUNDESLIGA":
        return "Bundesliga (เยอรมัน)";
      case "SERIE_A":
        return "Serie A (อิตาลี)";
      case "REST_OF_WORLD":
        return "Rest of World";
      default:
        return "Premier League (Big Six)";
    }
  }

  function getDailyRewardTier(hintsUsed) {
    if (hintsUsed <= 0) return "gold";
    if (hintsUsed <= 2) return "platinum";
    return "silver";
  }

  function initGuessGame() {
    const api = window.PLHubPacks;
    if (!api) return;

    const sectionEl = document.getElementById("guess-section");
    if (!sectionEl) return;

    const allCards = api
      .getCardPool()
      .filter(
        (c) =>
          c.tier !== "special" &&
          c.tier !== "wc26prime" &&
          c.tier !== "primetrio" &&
          c.tier !== "natprime" &&
          c.tier !== "godmode" &&
          c.tier !== "phantomduo"
      );
    if (!allCards.length) return;

    // สำหรับรอบประจำวัน เลือกจากนักเตะที่รู้จักกว้างขวาง (OVR >= 82)
    const dailyEligible = allCards.filter((c) => c.ovr >= 82);
    const searchable = allCards.map((c) => ({
      card: c,
      normName: normalizeText(c.name),
      normShort: normalizeText(c.short),
    }));

    // DOM Elements
    const statStreakEl = document.getElementById("guess-stat-streak");
    const statBestEl = document.getElementById("guess-stat-best");
    const statTotalEl = document.getElementById("guess-stat-total");
    const modeBadgeEl = document.getElementById("guess-mode-badge");
    const livesEl = document.getElementById("guess-lives");
    const stageEl = document.getElementById("guess-card-stage");
    const rewardPreviewEl = document.getElementById("guess-reward-preview");
    const hintCountEl = document.getElementById("guess-hint-count");
    const hintBtn = document.getElementById("btn-guess-hint");
    const hintsGridEl = document.getElementById("guess-hints-grid");
    const formEl = document.getElementById("guess-form");
    const inputEl = document.getElementById("guess-player-input");
    const submitBtn = document.getElementById("btn-guess-submit");
    const acEl = document.getElementById("guess-autocomplete");
    const feedbackEl = document.getElementById("guess-feedback");
    const wrongListEl = document.getElementById("guess-wrong-list");
    const giveUpBtn = document.getElementById("btn-guess-giveup");
    const nextBtn = document.getElementById("btn-guess-next");

    let round = {
      mode: "daily", // "daily" | "endless"
      target: null,
      hintsUsed: 0,
      livesLeft: MAX_LIVES,
      wrongGuesses: [],
      status: "playing", // "playing" | "won" | "lost"
    };

    let recentIds = [];
    let acMatches = [];
    let acActiveIdx = -1;

    function pickDailyTarget(dateKey) {
      const pool = dailyEligible.length ? dailyEligible : allCards;
      const idx = hashString(`plhub-shadow-daily-${dateKey}`) % pool.length;
      return pool[idx];
    }

    function pickRandomTarget() {
      const candidates = allCards.filter((c) => !recentIds.includes(c.id));
      const pool = candidates.length ? candidates : allCards;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      recentIds.push(chosen.id);
      if (recentIds.length > 25) recentIds.shift();
      return chosen;
    }

    function renderStats() {
      const gs = api.getGuessState();
      if (statStreakEl) statStreakEl.textContent = String(gs.streak || 0);
      if (statBestEl) statBestEl.textContent = String(gs.bestStreak || 0);
      if (statTotalEl) statTotalEl.textContent = String(gs.totalSolved || 0);
    }

    function renderLives() {
      if (!livesEl) return;
      let html = "";
      for (let i = 0; i < MAX_LIVES; i++) {
        const lost = i >= round.livesLeft;
        html += `<span class="guess-life-dot${lost ? " is-lost" : ""}" title="${lost ? "ใช้ไปแล้ว" : "โอกาสคงเหลือ"}"></span>`;
      }
      livesEl.innerHTML = html;
    }

    function renderRewardPreview() {
      if (!rewardPreviewEl) return;
      if (round.mode !== "daily") {
        const gs = api.getGuessState();
        const today = api.getThaiDateKey();
        if (gs.dailyDate === today) {
          const rewardText = gs.dailyWon && gs.dailyReward && PACK_LABELS[gs.dailyReward]
            ? `รับรางวัลวันนี้แล้ว (${PACK_LABELS[gs.dailyReward]}) • รีเซ็ตเที่ยงคืนเวลาไทย`
            : "จบรอบรับซองประจำวันแล้ว • เล่นโหมดไม่จำกัดเก็บ Streak ได้เลย!";
          rewardPreviewEl.innerHTML = `<span class="guess-reward-pill">${escapeHtml(rewardText)}</span>`;
        } else {
          rewardPreviewEl.innerHTML = "";
        }
        return;
      }

      const activeTier = getDailyRewardTier(round.hintsUsed);
      const tiers = [
        { key: "gold", label: "0 คำใบ้ = Gold Pack" },
        { key: "platinum", label: "1–2 คำใบ้ = Platinum Pack" },
        { key: "silver", label: "3+ คำใบ้ = Silver Pack" },
      ];
      rewardPreviewEl.innerHTML = tiers
        .map((t) => {
          const cls = `guess-reward-pill is-${t.key}${t.key === activeTier ? " is-current" : " is-dim"}`;
          return `<span class="${cls}">${t.label}</span>`;
        })
        .join("");
    }

    function renderStage() {
      if (!stageEl || !round.target) return;
      const card = round.target;

      if (round.status === "playing") {
        const blurCls = round.hintsUsed >= 5 ? " is-blur-hint" : "";
        const imgSrc = api.playerImgUrl(card);
        const fallbackSrc = api.clubLogoUrl(card);
        stageEl.innerHTML = `
          <div class="guess-shadow-card${blurCls}">
            <div class="guess-shadow-inner">
              <span class="guess-shadow-q">?</span>
              <img
                class="guess-shadow-photo"
                src="${imgSrc}"
                alt="นักเตะปริศนา"
                draggable="false"
                referrerpolicy="no-referrer"
                onerror="this.onerror=null;this.src='${fallbackSrc}';"
              />
              <div class="guess-shadow-label">${round.hintsUsed >= 5 ? "BLUR REVEAL" : "WHO'S THAT CARD?"}</div>
            </div>
          </div>
        `;
      } else {
        stageEl.innerHTML = `
          <div class="guess-revealed-wrap">
            ${api.buildHexCardHTML(card, { ownedCount: 1 })}
          </div>
        `;
      }
    }

    function renderHints() {
      if (!hintsGridEl || !round.target) return;
      const card = round.target;
      const unlocked = round.status === "playing" ? round.hintsUsed : MAX_HINTS;

      if (hintCountEl) hintCountEl.textContent = String(round.hintsUsed);
      if (hintBtn) {
        hintBtn.disabled = round.status !== "playing" || round.hintsUsed >= MAX_HINTS;
        hintBtn.textContent =
          round.hintsUsed >= MAX_HINTS ? "💡 เปิดคำใบ้ครบแล้ว" : `💡 ขอคำใบ้เพิ่ม (${round.hintsUsed}/${MAX_HINTS})`;
      }

      const hintContents = {
        1: escapeHtml(getLeagueLabel(card)),
        2: `<img class="hint-inline-icon" src="${api.flagUrl(card.iso, 40)}" alt="${escapeHtml(card.country)}" /><span>${escapeHtml(card.country)}</span>`,
        3: `<span>${escapeHtml(card.pos)} (${escapeHtml(api.getPosThai(card.pos))}) • OVR ${card.ovr}</span>`,
        4: `<img class="hint-inline-icon" src="${api.clubLogoUrl(card)}" alt="${escapeHtml(card.club)}" /><span>${escapeHtml(card.club)}</span>`,
        5: `<span>คลายเงาเป็นภาพเบลอแล้ว!</span>`,
      };

      hintsGridEl.querySelectorAll(".guess-hint-slot").forEach((slot) => {
        const step = Number(slot.getAttribute("data-hint-step"));
        const valEl = slot.querySelector(".hint-step-val");
        if (step <= unlocked) {
          slot.classList.remove("is-locked");
          slot.classList.add("is-unlocked");
          if (valEl) valEl.innerHTML = hintContents[step] || "-";
        } else {
          slot.classList.add("is-locked");
          slot.classList.remove("is-unlocked");
          if (valEl) valEl.textContent = "ล็อกอยู่";
        }
      });
    }

    function renderWrongList() {
      if (!wrongListEl) return;
      if (!round.wrongGuesses.length) {
        wrongListEl.classList.add("hidden");
        wrongListEl.innerHTML = "";
        return;
      }
      wrongListEl.classList.remove("hidden");
      wrongListEl.innerHTML =
        `<span>ทายไปแล้ว:</span>` +
        round.wrongGuesses.map((name) => `<span class="guess-wrong-tag">${escapeHtml(name)}</span>`).join("");
    }

    function setFeedback(type, htmlMsg) {
      if (!feedbackEl) return;
      if (!htmlMsg) {
        feedbackEl.className = "guess-feedback hidden";
        feedbackEl.innerHTML = "";
        return;
      }
      feedbackEl.className = `guess-feedback is-${type}`;
      feedbackEl.innerHTML = htmlMsg;
    }

    function updateControlsState() {
      const playing = round.status === "playing";
      if (inputEl) inputEl.disabled = !playing;
      if (submitBtn) submitBtn.disabled = !playing;
      if (giveUpBtn) giveUpBtn.disabled = !playing;
      if (nextBtn) {
        nextBtn.classList.toggle("hidden", playing);
        nextBtn.textContent =
          round.mode === "daily" ? "▶ เล่นต่อ (โหมดไม่จำกัด)" : "▶ ข้อถัดไป";
      }
      if (modeBadgeEl) {
        const isDaily = round.mode === "daily";
        modeBadgeEl.classList.toggle("is-daily", isDaily);
        modeBadgeEl.textContent = isDaily
          ? "🎁 รอบประจำวัน • รับซองฟรี"
          : "🔥 โหมดไม่จำกัด • เก็บ Streak";
      }
    }

    function closeAutocomplete() {
      acMatches = [];
      acActiveIdx = -1;
      if (acEl) {
        acEl.classList.add("hidden");
        acEl.innerHTML = "";
      }
    }

    function renderAutocomplete(query) {
      if (!acEl || round.status !== "playing") {
        closeAutocomplete();
        return;
      }
      const normQ = normalizeText(query);
      if (!normQ) {
        closeAutocomplete();
        return;
      }

      const wrongNorms = new Set(round.wrongGuesses.map(normalizeText));
      const starts = [];
      const includes = [];

      for (let i = 0; i < searchable.length; i++) {
        const item = searchable[i];
        if (wrongNorms.has(item.normName)) continue;
        if (item.normName.startsWith(normQ) || item.normShort.startsWith(normQ)) {
          starts.push(item.card);
        } else if (item.normName.includes(normQ) || item.normShort.includes(normQ)) {
          includes.push(item.card);
        }
      }

      acMatches = [...starts, ...includes].slice(0, 8);
      acActiveIdx = acMatches.length ? 0 : -1;

      if (!acMatches.length) {
        closeAutocomplete();
        return;
      }

      acEl.innerHTML = acMatches
        .map(
          (c, idx) => `
          <button type="button" class="guess-ac-item${idx === acActiveIdx ? " is-active" : ""}" data-ac-idx="${idx}" role="option">
            <span>${escapeHtml(c.name)}</span>
            <span class="guess-ac-pos">${escapeHtml(c.pos)}</span>
          </button>
        `
        )
        .join("");
      acEl.classList.remove("hidden");
    }

    function highlightAcItem() {
      if (!acEl) return;
      acEl.querySelectorAll(".guess-ac-item").forEach((el, idx) => {
        el.classList.toggle("is-active", idx === acActiveIdx);
      });
    }

    function startRound(forceEndless = false) {
      const gs = api.getGuessState();
      const today = api.getThaiDateKey();
      const canPlayDaily = !forceEndless && gs.dailyDate !== today;

      round = {
        mode: canPlayDaily ? "daily" : "endless",
        target: canPlayDaily ? pickDailyTarget(today) : pickRandomTarget(),
        hintsUsed: 0,
        livesLeft: MAX_LIVES,
        wrongGuesses: [],
        status: "playing",
      };

      if (inputEl) inputEl.value = "";
      closeAutocomplete();
      setFeedback("", "");
      renderStats();
      renderLives();
      renderStage();
      renderHints();
      renderWrongList();
      renderRewardPreview();
      updateControlsState();
    }

    function finishWin() {
      round.status = "won";
      const gs = api.getGuessState();
      const nextStreak = (gs.streak || 0) + 1;
      const nextBest = Math.max(gs.bestStreak || 0, nextStreak);
      const nextTotal = (gs.totalSolved || 0) + 1;
      const patch = {
        streak: nextStreak,
        bestStreak: nextBest,
        totalSolved: nextTotal,
      };

      let rewardMsg = "";
      if (round.mode === "daily") {
        const rewardPack = getDailyRewardTier(round.hintsUsed);
        patch.dailyDate = api.getThaiDateKey();
        patch.dailyWon = true;
        patch.dailyReward = rewardPack;
        api.grantPack(rewardPack, 1);
        rewardMsg = ` • รับรางวัลฟรี <strong>${PACK_LABELS[rewardPack]}</strong> เข้าคลังแล้ว!`;
        api.showToast(`🎉 ทายถูก ${round.target.name}! รับฟรี ${PACK_LABELS[rewardPack]}`);
      } else {
        api.showToast(`✅ ถูกต้อง! ${round.target.name} (Streak ${nextStreak} ข้อติด)`);
      }

      api.updateGuessState(patch);
      closeAutocomplete();
      setFeedback(
        "win",
        `🎉 ถูกต้อง! นี่คือ <strong>${escapeHtml(round.target.name)}</strong> (${escapeHtml(round.target.club)} • OVR ${round.target.ovr})${rewardMsg}`
      );
      renderStats();
      renderStage();
      renderHints();
      renderRewardPreview();
      updateControlsState();
    }

    function finishLose(gaveUp = false) {
      round.status = "lost";
      const patch = { streak: 0 };
      if (round.mode === "daily") {
        patch.dailyDate = api.getThaiDateKey();
        patch.dailyWon = false;
        patch.dailyReward = "";
      }
      api.updateGuessState(patch);
      closeAutocomplete();
      const prefix = gaveUp ? "🏳️ เฉลยคำตอบ:" : "❌ หมดโอกาสแล้ว! เฉลยคือ";
      setFeedback(
        "lose",
        `${prefix} <strong>${escapeHtml(round.target.name)}</strong> (${escapeHtml(round.target.club)} • ${escapeHtml(round.target.pos)} • OVR ${round.target.ovr})`
      );
      renderStats();
      renderStage();
      renderHints();
      renderRewardPreview();
      updateControlsState();
    }

    function submitGuessCard(chosenCard) {
      if (round.status !== "playing" || !chosenCard) return;

      if (chosenCard.id === round.target.id) {
        finishWin();
        return;
      }

      const normChosen = normalizeText(chosenCard.name);
      if (round.wrongGuesses.some((n) => normalizeText(n) === normChosen)) {
        setFeedback("wrong", `คุณทาย <strong>${escapeHtml(chosenCard.name)}</strong> ไปแล้ว ลองชื่ออื่นดูครับ`);
        return;
      }

      round.wrongGuesses.push(chosenCard.name);
      round.livesLeft = Math.max(0, round.livesLeft - 1);
      if (inputEl) inputEl.value = "";
      closeAutocomplete();
      renderLives();
      renderWrongList();

      if (round.livesLeft <= 0) {
        finishLose(false);
      } else {
        setFeedback(
          "wrong",
          `ยังไม่ใช่ <strong>${escapeHtml(chosenCard.name)}</strong> — เหลือโอกาสอีก ${round.livesLeft} ครั้ง (กด 💡 ขอคำใบ้เพิ่มได้)`
        );
      }
    }

    // Event Listeners
    if (hintBtn) {
      hintBtn.addEventListener("click", () => {
        if (round.status !== "playing" || round.hintsUsed >= MAX_HINTS) return;
        round.hintsUsed += 1;
        renderHints();
        renderRewardPreview();
        if (round.hintsUsed === 5) renderStage();
      });
    }

    if (inputEl) {
      inputEl.addEventListener("input", () => {
        renderAutocomplete(inputEl.value);
      });

      inputEl.addEventListener("keydown", (e) => {
        if (!acMatches.length) return;
        if (e.key === "ArrowDown") {
          e.preventDefault();
          acActiveIdx = (acActiveIdx + 1) % acMatches.length;
          highlightAcItem();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          acActiveIdx = (acActiveIdx - 1 + acMatches.length) % acMatches.length;
          highlightAcItem();
        } else if (e.key === "Escape") {
          closeAutocomplete();
        }
      });
    }

    if (acEl) {
      acEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-ac-idx]");
        if (!btn) return;
        const idx = Number(btn.getAttribute("data-ac-idx"));
        const card = acMatches[idx];
        if (card) submitGuessCard(card);
      });
    }

    document.addEventListener("click", (e) => {
      if (formEl && !formEl.contains(e.target)) {
        closeAutocomplete();
      }
    });

    if (formEl) {
      formEl.addEventListener("submit", (e) => {
        e.preventDefault();
        if (round.status !== "playing") return;
        const raw = (inputEl?.value || "").trim();
        if (!raw) return;

        const normRaw = normalizeText(raw);
        let matched =
          searchable.find((s) => s.normName === normRaw || s.normShort === normRaw)?.card || null;
        if (!matched && acMatches.length) {
          matched = acMatches[acActiveIdx >= 0 ? acActiveIdx : 0];
        }
        if (!matched) {
          matched = searchable.find((s) => s.normName.includes(normRaw) || s.normShort.includes(normRaw))?.card || null;
        }

        if (!matched) {
          setFeedback("wrong", `ไม่พบนักเตะชื่อ "${escapeHtml(raw)}" ในระบบ ลองพิมพ์ชื่อภาษาอังกฤษแล้วเลือกจากลิสต์ครับ`);
          return;
        }

        submitGuessCard(matched);
      });
    }

    if (giveUpBtn) {
      giveUpBtn.addEventListener("click", () => {
        if (round.status !== "playing") return;
        finishLose(true);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        startRound(true);
      });
    }

    // รีเฟรชสถานะอัตโนมัติเมื่อ Login / Logout / Cloud Sync / Admin Reset
    window.addEventListener("plhub:state-changed", () => {
      const gs = api.getGuessState();
      const today = api.getThaiDateKey();
      renderStats();
      // ถ้าบัญชีใหม่ยังไม่เล่นรอบประจำวัน และตอนนี้ยังอยู่โหมด endless (หรือ Admin เพิ่งกดรีเซ็ต) → สลับกลับมารอบประจำวันให้เลย
      if (gs.dailyDate !== today && round.mode !== "daily") {
        startRound(false);
      } else if (gs.dailyDate === today && round.mode === "daily" && round.status === "playing") {
        startRound(true);
      } else {
        renderRewardPreview();
      }
    });

    startRound(false);
  }

  document.addEventListener("DOMContentLoaded", initGuessGame);
})();
