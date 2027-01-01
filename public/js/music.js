/* =========================================================
   PREMIER LEAGUE HUB — Music Quiz Reward Bridge (jew × PL Packs)
   Listens for JEW_QUIZ_COMPLETE from https://jew-song-quiz.onrender.com
   Awards packs across ALL 5 modes with NO daily cap (synced to Cloud KV / localStorage)
   ========================================================= */

(function () {
  "use strict";

  const STORAGE_KEY = "pl_hub_packs_predictor_2627_v4";
  const CLOUD_API_BASE = "https://premier-league-hub-discord-notifier.frangbam1230.workers.dev";
  const CLOUD_SESSION_KEY = "pl_hub_cloud_session_v1";
  const CLOUD_CACHE_KEY = "pl_hub_packs_cloud_cache_v1";
  const ALLOWED_ORIGINS = new Set([
    "https://jew-song-quiz.onrender.com",
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
  ]);

  const PACK_LABELS = {
    daily: "Daily Pack",
    silver: "Silver Pack",
    platinum: "Platinum Pack",
    gold: "Gold Pack",
  };

  const MODE_LABELS = {
    classic: "🎧 ทายจากอินโทร",
    flash01: "⚡ โหมดเทพ 0.1 วิ",
    rush60: "⏱️ รัวท่อนฮุก 60 วิ",
    daily: "📅 เพลงประจำวัน",
    multiplayer: "👥 แข่งสดกับเพื่อน",
  };

  const processedRounds = new Set();
  let sessionPacksEarned = 0;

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

  function isAdminSession(sess) {
    return Boolean(sess?.token && (sess.isAdmin || sess.slot === 0));
  }

  function createDefaultState() {
    return {
      welcomeGranted: true,
      dailyClaimedDate: "",
      dupPoints: 0,
      packs: { daily: 0, silver: 0, platinum: 0, gold: 1, mystery: 0, newyear: 0 },
      collection: {},
      predictions: {},
      cityWinClaimed: {},
      guess: { dailyDate: "", dailyWon: false, dailyReward: "", streak: 0, bestStreak: 0, totalSolved: 0 },
    };
  }

  function normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== "object") return base;
    return {
      ...base,
      ...raw,
      packs: {
        daily: Number(raw.packs?.daily) || 0,
        silver: Number(raw.packs?.silver) || 0,
        platinum: Number(raw.packs?.platinum) || 0,
        gold: Number(raw.packs?.gold) || 0,
        mystery: Number(raw.packs?.mystery) || 0,
        newyear: Number(raw.packs?.newyear) || 0,
      },
      collection: { ...(raw.collection || {}) },
      predictions: { ...(raw.predictions || {}) },
      cityWinClaimed: { ...(raw.cityWinClaimed || {}) },
      guess: { ...base.guess, ...(raw.guess || {}) },
    };
  }

  function loadLocalState(sess) {
    try {
      const key = sess?.token ? CLOUD_CACHE_KEY : STORAGE_KEY;
      const raw = localStorage.getItem(key);
      if (raw) return normalizeState(JSON.parse(raw));
    } catch {
      // ignore
    }
    return createDefaultState();
  }

  let cloudSession = loadCloudSession();
  let state = loadLocalState(cloudSession);

  function renderHeaderUI(popPackTypes = []) {
    const accPill = document.getElementById("music-account-pill");
    const sessPill = document.getElementById("music-session-earned");
    const isCloud = Boolean(cloudSession?.token);
    const isAdmin = isAdminSession(cloudSession);

    if (accPill) {
      accPill.classList.toggle("is-cloud", isCloud && !isAdmin);
      accPill.classList.toggle("is-admin", isAdmin);
      accPill.textContent = isAdmin
        ? `🛡️ ${cloudSession.displayName || "ADMIN"} (ซอง ∞)`
        : isCloud
          ? `☁️ ${cloudSession.displayName || `VIP #${String(cloudSession.slot || 1).padStart(2, "0")}`}`
          : "👤 โหมดผู้เยี่ยมชม";
    }

    if (sessPill) {
      sessPill.textContent = `🎁 รอบนี้รับแล้ว: +${sessionPacksEarned} ซอง`;
      sessPill.classList.toggle("has-earned", sessionPacksEarned > 0);
    }

    ["daily", "silver", "platinum", "gold"].forEach((t) => {
      const el = document.getElementById(`mw-${t}`);
      if (!el) return;
      el.textContent = isAdmin ? "∞" : String(state.packs[t] || 0);
      if (popPackTypes.includes(t)) {
        const chip = el.closest(".wallet-chip");
        if (chip) {
          chip.classList.remove("is-pop");
          void chip.offsetWidth;
          chip.classList.add("is-pop");
        }
      }
    });
  }

  async function refreshCloudState() {
    cloudSession = loadCloudSession();
    if (!cloudSession?.token) {
      state = loadLocalState(null);
      renderHeaderUI();
      return state;
    }
    try {
      const res = await fetch(`${CLOUD_API_BASE}/api/packs/state`, {
        headers: { Authorization: `Bearer ${cloudSession.token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.ok) {
          if (data.state) {
            state = normalizeState(data.state);
            localStorage.setItem(CLOUD_CACHE_KEY, JSON.stringify(state));
          }
        }
      }
    } catch {
      state = loadLocalState(cloudSession);
    }
    renderHeaderUI();
    return state;
  }

  async function persistState() {
    cloudSession = loadCloudSession();
    if (cloudSession?.token) {
      localStorage.setItem(CLOUD_CACHE_KEY, JSON.stringify(state));
      try {
        await fetch(`${CLOUD_API_BASE}/api/packs/sync`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${cloudSession.token}`,
          },
          body: JSON.stringify({ state }),
        });
      } catch {
        // cached locally until next sync
      }
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }

  function calculateQuizRewards(payload) {
    const mode = String(payload.mode || "classic");
    const score = Math.max(0, Number(payload.score) || 0);
    const totalSongs = Math.max(1, Number(payload.totalSongs) || 10);
    const correctCount = Math.max(0, Number(payload.correctCount) || 0);
    const maxScore = Math.max(10, Number(payload.maxScore) || totalSongs * 10);
    const pct = Math.min(100, Math.round((score / maxScore) * 100));
    const rank = Number(payload.rank) || 0;
    const playerCount = Number(payload.playerCount) || 1;

    const rewards = { daily: 0, silver: 0, platinum: 0, gold: 0 };
    const notes = [];

    if (mode === "rush60") {
      if (correctCount >= 20) {
        rewards.gold += 3;
        notes.push("รัวเทพ 20+ เพลง!");
      } else if (correctCount >= 16) {
        rewards.gold += 2;
        notes.push("หูไวมาก 16+ เพลง!");
      } else if (correctCount >= 12) {
        rewards.gold += 1;
        notes.push("12+ เพลงใน 60 วิ!");
      } else if (correctCount >= 9) {
        rewards.platinum += 1;
      } else if (correctCount >= 6) {
        rewards.silver += 1;
      } else if (correctCount >= 3) {
        rewards.daily += 1;
      }
    } else if (mode === "daily") {
      if (score >= 46) {
        rewards.gold += 2;
        notes.push("เพลงประจำวันระดับเทพ!");
      } else if (score >= 40) {
        rewards.gold += 1;
      } else if (score >= 30) {
        rewards.platinum += 1;
      } else if (score >= 20) {
        rewards.silver += 1;
      } else if (score >= 10) {
        rewards.daily += 1;
      }
    } else if (mode === "flash01") {
      if (pct >= 95) {
        rewards.gold += 2;
        rewards.platinum += 1;
        notes.push("หูเทพ 0.1 วิ ระดับตำนาน!");
      } else if (pct >= 85) {
        rewards.gold += 2;
      } else if (pct >= 70) {
        rewards.gold += 1;
      } else if (pct >= 50) {
        rewards.platinum += 1;
      } else if (pct >= 30) {
        rewards.silver += 1;
      }
      if (totalSongs >= 15 && pct >= 60) {
        rewards.gold += 1;
        notes.push("โบนัสรอบยาว 15+ เพลง");
      }
    } else if (mode === "multiplayer") {
      if (pct >= 85) rewards.gold += 1;
      else if (pct >= 70) rewards.platinum += 1;
      else if (pct >= 50) rewards.silver += 1;
      else if (pct >= 30) rewards.daily += 1;

      if (playerCount >= 2 && score > 0) {
        if (rank === 1) {
          rewards.gold += 1;
          notes.push("🥇 แชมป์ห้อง!");
        } else if (rank === 2) {
          rewards.platinum += 1;
          notes.push("🥈 รองแชมป์ห้อง!");
        } else if (rank === 3) {
          rewards.silver += 1;
          notes.push("🥉 อันดับ 3 ของห้อง!");
        }
      }
    } else {
      // classic (ทายจากอินโทร)
      if (pct >= 95) {
        rewards.gold += 2;
        notes.push("หูทองคำ 95%+!");
      } else if (pct >= 85) {
        rewards.gold += 1;
      } else if (pct >= 70) {
        rewards.platinum += 1;
      } else if (pct >= 50) {
        rewards.silver += 1;
      } else if (pct >= 30) {
        rewards.daily += 1;
      }
      if (totalSongs >= 15) {
        if (pct >= 85) {
          rewards.gold += 1;
          notes.push("โบนัสรอบยาว 15+ เพลง");
        } else if (pct >= 60) {
          rewards.platinum += 1;
          notes.push("โบนัสรอบยาว 15+ เพลง");
        }
      }
    }

    const totalPacks = rewards.daily + rewards.silver + rewards.platinum + rewards.gold;
    return { rewards, totalPacks, pct, mode, score, maxScore, correctCount, totalSongs, notes };
  }

  function formatRewardSummary(rewards) {
    const parts = [];
    if (rewards.gold > 0) parts.push(`+${rewards.gold} ${PACK_LABELS.gold}`);
    if (rewards.platinum > 0) parts.push(`+${rewards.platinum} ${PACK_LABELS.platinum}`);
    if (rewards.silver > 0) parts.push(`+${rewards.silver} ${PACK_LABELS.silver}`);
    if (rewards.daily > 0) parts.push(`+${rewards.daily} ${PACK_LABELS.daily}`);
    return parts.join(" • ");
  }

  function showRewardToast(calc) {
    const stack = document.getElementById("music-toast-stack");
    if (!stack) return;

    const modeTitle = MODE_LABELS[calc.mode] || "🎵 ทายเพลง (jew)";
    const scoreDesc =
      calc.mode === "rush60"
        ? `ตอบถูก ${calc.correctCount} เพลงใน 60 วิ`
        : `${calc.score} / ${calc.maxScore} คะแนน (${calc.pct}%)`;
    const bonusTag = calc.notes.length ? ` • ${calc.notes.join(" / ")}` : "";

    const toast = document.createElement("div");
    toast.className = `music-reward-toast${calc.totalPacks === 0 ? " is-neutral" : ""}`;

    if (calc.totalPacks > 0) {
      toast.innerHTML = `
        <div class="mrt-top">
          <span class="mrt-title">🎉 จบเกม ${modeTitle} — รับซองการ์ดแล้ว!</span>
          <button type="button" class="mrt-close" aria-label="ปิด">✕</button>
        </div>
        <div class="mrt-body">${scoreDesc}${bonusTag}</div>
        <div class="mrt-packs">🎁 ${formatRewardSummary(calc.rewards)}</div>
        <a href="packs.html#packs-vault" class="mrt-link">ไปเปิดซองใน PL Packs →</a>
      `;
    } else {
      toast.innerHTML = `
        <div class="mrt-top">
          <span class="mrt-title">🎵 จบเกม ${modeTitle}</span>
          <button type="button" class="mrt-close" aria-label="ปิด">✕</button>
        </div>
        <div class="mrt-body">${scoreDesc} — อีกนิดเดียว! ทำคะแนนให้ถึงเกณฑ์เพื่อรับซองการ์ดฟรีนะ</div>
      `;
    }

    toast.querySelector(".mrt-close")?.addEventListener("click", () => toast.remove());
    stack.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.opacity = "0";
        toast.style.transition = "opacity 0.25s ease";
        setTimeout(() => toast.remove(), 260);
      }
    }, 9000);
  }

  async function handleQuizComplete(payload) {
    const roundId = String(payload.roundId || "");
    if (roundId && processedRounds.has(roundId)) return;
    if (roundId) processedRounds.add(roundId);

    const calc = calculateQuizRewards(payload);
    if (calc.totalPacks > 0) {
      // โหลด state ล่าสุดจากคลาวด์ก่อนบวกซอง เพื่อไม่ให้ทับข้อมูลที่เปิดซองไว้ในแท็บอื่น
      await refreshCloudState();
      const popped = [];
      ["daily", "silver", "platinum", "gold"].forEach((t) => {
        if (calc.rewards[t] > 0) {
          state.packs[t] = (state.packs[t] || 0) + calc.rewards[t];
          popped.push(t);
        }
      });
      sessionPacksEarned += calc.totalPacks;
      await persistState();
      renderHeaderUI(popped);
    }

    showRewardToast(calc);
  }

  function bindUI() {
    const frame = document.getElementById("jew-quiz-frame");
    const loader = document.getElementById("music-loader");
    if (frame && loader) {
      frame.addEventListener("load", () => {
        loader.classList.add("is-ready");
      });
      // Safety fallback in case onload already fired
      setTimeout(() => loader.classList.add("is-ready"), 18000);
    }

    const modal = document.getElementById("music-rules-modal");
    const openBtn = document.getElementById("btn-music-rules");
    const closeBtn = document.getElementById("btn-close-rules");
    const closeX = document.getElementById("btn-close-rules-x");

    const closeModal = () => modal?.classList.add("hidden");
    openBtn?.addEventListener("click", () => modal?.classList.remove("hidden"));
    closeBtn?.addEventListener("click", closeModal);
    closeX?.addEventListener("click", closeModal);
    modal?.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    window.addEventListener("message", (event) => {
      if (!ALLOWED_ORIGINS.has(event.origin)) return;
      const data = event.data;
      if (!data || data.type !== "JEW_QUIZ_COMPLETE") return;
      handleQuizComplete(data);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindUI();
    renderHeaderUI();
    refreshCloudState();
  });
})();
