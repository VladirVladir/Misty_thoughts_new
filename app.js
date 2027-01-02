(function () {
  const STORAGE_KEY = "mysli_i_shalosti_v2_modular";
  const ONBOARD_DAY_KEY = "mysli_i_shalosti_v2_onboard_day";
  const ONBOARD_NIGHT_KEY = "mysli_i_shalosti_v2_onboard_night";
  const DAY_MS = 864e5;
  const S = window.APP_STICKERS;
  const BASE_DAY_CATEGORIES = S.BASE_DAY_CATEGORIES;
  const BIOHAZARD_DAY_CATEGORY = S.BIOHAZARD_DAY_CATEGORY;
  const ALL_DAY_STICKERS = S.ALL_DAY_STICKERS;
  const NIGHT_STICKERS = S.NIGHT_STICKERS;
  const DAY_STICKER_MAP = S.DAY_STICKER_MAP;
  const NIGHT_STICKER_MAP = S.NIGHT_STICKER_MAP;
  const canvas = document.getElementById("mistCanvas");
  const ctx = canvas.getContext("2d");
  const stickerOverlay = document.getElementById("stickerOverlay");
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  function generateAppIcons() {
    try {
      const ic = document.createElement("canvas");
      ic.width = 180;
      ic.height = 180;
      const ictx = ic.getContext("2d");
      const bg = ictx.createRadialGradient(90, 68, 12, 90, 90, 125);
      bg.addColorStop(0, "#f7f9fc");
      bg.addColorStop(0.6, "#dfe7f2");
      bg.addColorStop(1, "#c5d3e6");
      ictx.fillStyle = bg;
      ictx.fillRect(0, 0, 180, 180);
      ictx.fillStyle = "#ffffff";
      ictx.strokeStyle = "rgba(130,152,184,0.45)";
      ictx.lineWidth = 3;
      ictx.beginPath();
      ictx.arc(90, 94, 46, 0, Math.PI * 2);
      ictx.fill();
      ictx.stroke();
      ictx.strokeStyle = "#6aa374";
      ictx.lineWidth = 4;
      ictx.lineCap = "round";
      ictx.beginPath();
      ictx.moveTo(90, 92);
      ictx.lineTo(90, 68);
      ictx.stroke();
      ictx.fillStyle = "#8fd19e";
      ictx.beginPath();
      ictx.ellipse(79, 73, 10, 5.5, -0.45, 0, Math.PI * 2);
      ictx.ellipse(101, 69, 10, 5.5, 0.45, 0, Math.PI * 2);
      ictx.fill();
      ictx.fillStyle = "#475569";
      ictx.beginPath();
      ictx.arc(75, 107, 3.6, 0, Math.PI * 2);
      ictx.arc(105, 107, 3.6, 0, Math.PI * 2);
      ictx.fill();
      ictx.fillStyle = "rgba(244, 154, 178, 0.65)";
      ictx.beginPath();
      ictx.ellipse(66, 113, 5, 3, 0, 0, Math.PI * 2);
      ictx.ellipse(114, 113, 5, 3, 0, 0, Math.PI * 2);
      ictx.fill();
      const dataUrl = ic.toDataURL("image/png");
      const fav = document.getElementById("dynamicFavicon");
      const appIc = document.getElementById("dynamicAppleIcon");
      fav && (fav.href = dataUrl);
      appIc && (appIc.href = dataUrl);
    } catch (e) {}
  }
  const HORN_STYLES = ["curved", "straight", "tiny"];
  const HORN_TINTS = ["#e3a1cc", "#f2b885", "#c8a6f2", "#99d1f5", "#f59bb5", "#ffe08c"];
  const BIOHAZARD_SPECIAL_IMPS = [
    {
      type: "bh_unit",
      label: "Капсула БИО-01",
      tint: "#a3e635",
      stickerId: "bh_symbol",
    },
    {
      type: "bh_hazard",
      label: "Контейнер Опасности",
      tint: "#eab308",
      stickerId: "bh_barrel",
    },
    {
      type: "bh_reactor",
      label: "Реакторный блок",
      tint: "#38bdf8",
      stickerId: "bh_radar",
    },
  ];
  function defaultState() {
    const now = Date.now();
    return {
      mode: "day",
      soundEnabled: true,
      pack: "cyberpunk",
      lang: "ru",
      perWorldTheme: true,
      gifts: {
        lastDropAt: 0,
        inventory: {},
      },
      day: {
        activeSpaceId: "space_1",
        theme: "morning",
        spaces: [
          {
            id: "space_1",
            name: "Пространство 1",
            thoughts: [
              {
                id: "th_hint_1",
                stickerId: "d_sprout",
                emoji: "",
                title: "Погладь меня 🤍",
                note: "Поводи пальцем по кружочку — я зажмурюсь и замурлычу. А если уйти на денёк, у меня вырастут милые усики!",
                createdAt: now,
                lastInteractedAt: now,
                children: [],
              },
              {
                id: "th_hint_2",
                stickerId: "d_compass",
                emoji: "",
                title: "Миры внутри мыслей",
                note: "Нажми на меня и выбери «Войти в мир», или просто перетащи одну мысль прямо внутрь другой!",
                createdAt: now,
                lastInteractedAt: now,
                children: [],
              },
              {
                id: "th_hint_3",
                stickerId: "d_sparkle",
                emoji: "",
                title: "Подарки и гардероб 🎁",
                note: "Раз в 30 минут в тумане появляется подарок. Каждый подарок даёт 1 расходуемый эффект — нажми на плечики в редактировании, чтобы надеть!",
                createdAt: now,
                lastInteractedAt: now,
                children: [],
              },
            ],
          },
        ],
      },
      night: {
        activeWorldId: "nworld_1",
        theme: "midnight",
        worlds: [
          {
            id: "nworld_1",
            habit: "тревожусь",
            imps: [],
          },
        ],
        historyLog: [],
      },
    };
  }
  function loadState() {
    const def = defaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return def;
      return {
        mode: parsed.mode === "night" ? "night" : "day",
        lang: parsed.lang === "en" ? "en" : "ru",
        perWorldTheme: parsed.perWorldTheme !== false,
        soundEnabled: parsed.soundEnabled !== false,
        gifts: {
          lastDropAt: Number(parsed.gifts?.lastDropAt || 0),
          pending: parsed.gifts?.pending,
          welcome: !!parsed.gifts?.welcome,
          inventory:
            parsed.gifts && typeof parsed.gifts.inventory === "object" && parsed.gifts.inventory !== null
              ? parsed.gifts.inventory
              : {},
        },
        pack: ["royal", "biohazard", "cyberpunk"].includes(parsed.pack)
          ? parsed.pack
          : parsed.shop?.royalActive
            ? "royal"
            : parsed.shop?.biohazardActive
              ? "biohazard"
              : "cyberpunk",
        day: {
          scenes: parsed.day?.scenes,
          activeSpaceId: parsed.day?.activeSpaceId || def.day.activeSpaceId,
          theme: parsed.day?.theme || "morning",
          spaces:
            Array.isArray(parsed.day?.spaces) && parsed.day.spaces.length ? parsed.day.spaces : def.day.spaces,
        },
        night: {
          scenes: parsed.night?.scenes,
          activeWorldId: parsed.night?.activeWorldId || def.night.activeWorldId,
          theme: parsed.night?.theme || "midnight",
          worlds:
            Array.isArray(parsed.night?.worlds) && parsed.night.worlds.length
              ? parsed.night.worlds
              : def.night.worlds,
          historyLog: Array.isArray(parsed.night?.historyLog) ? parsed.night.historyLog : [],
        },
      };
    } catch (e) {
      return def;
    }
  }
  let state = loadState();
  let dayPath = [];
  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast("Не удалось сохранить изменения на устройстве");
    }
  }
  function getThoughtAgeStage(th) {
    if (!th) return 0;
    const ref = th.lastInteractedAt || th.createdAt || Date.now();
    const diff = Date.now() - ref;
    if (diff >= DAY_MS * 2) return 2;
    if (diff >= DAY_MS) return 1;
    return 0;
  }
  function touchThought(th) {
    if (!th) return;
    th.lastInteractedAt = Date.now();
    const c = creatures.find((item) => item.id === th.id);
    c && (c.ageStage = 0);
  }
  function renderAnyIconToElement(el, item) {
    if (!el) return;
    if (item.face && faceArt.has(item.face)) {
      el.innerHTML = faceArt.get(item.face);
      return;
    }
    if (item.emoji && item.emoji.trim()) {
      el.innerHTML = "<span class=creature-emoji></span>";
      el.firstChild.textContent = item.emoji.trim();
      return;
    }
    const svg =
      DAY_STICKER_MAP.get(item.stickerId) || NIGHT_STICKER_MAP.get(item.stickerId) || ALL_DAY_STICKERS[0].svg;
    el.innerHTML = svg;
  }
  let audioCtx = null;
  let toastTimer = null;
  let lastDeletedBackup = null;
  function showToast(msg, withUndo = false) {
    const el = document.getElementById("toastPill");
    el.innerHTML = "";
    const span = document.createElement("span");
    span.textContent = msg;
    el.appendChild(span);
    if (withUndo && lastDeletedBackup) {
      const undoBtn = document.createElement("button");
      undoBtn.type = "button";
      undoBtn.className = "toast-undo-btn";
      undoBtn.textContent = "Отменить";
      undoBtn.addEventListener("click", () => {
        restoreLastDeleted();
        el.classList.remove("show");
      });
      el.appendChild(undoBtn);
    }
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(
      () => {
        el.classList.remove("show");
        lastDeletedBackup = null;
      },
      withUndo ? 4500 : 2300,
    );
  }
  function restoreLastDeleted() {
    if (!lastDeletedBackup) return;
    const backup = lastDeletedBackup;
    lastDeletedBackup = null;
    if (backup.mode === "day") {
      const sp = state.day.spaces.find((s) => s.id === backup.spaceId) || getActiveDaySpace();
      let targetList = sp.thoughts;
      for (const pid of backup.path) {
        const found = targetList.find((item) => item.id === pid);
        if (found) {
          Array.isArray(found.children) || (found.children = []);
          targetList = found.children;
        }
      }
      targetList.push(backup.item);
    } else {
      const w = state.night.worlds.find((item) => item.id === backup.worldId) || getActiveNightWorld();
      w.imps.push(backup.item);
      backup.historyItem && state.night.historyLog.push(backup.historyItem);
    }
    saveState();
    playAsmrSound("spawn");
    renderTopHeader();
    syncCreaturesWithState(backup.item.id);
    showToast("Возвращено в туман ✦");
  }
  function getActiveDaySpace() {
    let sp = state.day.spaces.find((s) => s.id === state.day.activeSpaceId);
    if (!sp) {
      sp = state.day.spaces[0];
      state.day.activeSpaceId = sp.id;
    }
    Array.isArray(sp.thoughts) || (sp.thoughts = []);
    return sp;
  }
  function findThoughtById(list, id) {
    for (const item of list) {
      if (item.id === id) return item;
      if (Array.isArray(item.children)) {
        const found = findThoughtById(item.children, id);
        if (found) return found;
      }
    }
    return null;
  }
  function removeThoughtById(list, id) {
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        list.splice(i, 1);
        return true;
      }
      if (Array.isArray(list[i].children) && removeThoughtById(list[i].children, id)) return true;
    }
    return false;
  }
  function getCurrentDayThoughtList() {
    const sp = getActiveDaySpace();
    let list = sp.thoughts;
    const validPath = [];
    for (const id of dayPath) {
      const found = list.find((item) => item.id === id);
      if (!found) break;
      Array.isArray(found.children) || (found.children = []);
      list = found.children;
      validPath.push(id);
    }
    dayPath = validPath;
    return list;
  }
  function getActiveNightWorld() {
    let w = state.night.worlds.find((item) => item.id === state.night.activeWorldId);
    if (!w) {
      w = state.night.worlds[0];
      state.night.activeWorldId = w.id;
    }
    Array.isArray(w.imps) || (w.imps = []);
    return w;
  }
  function getLocalDateKey(ts = Date.now()) {
    const d = new Date(ts);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function formatBirthTime(ts = Date.now()) {
    const d = new Date(ts);
    return `Появилась в ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }
  function makeRandomImpData() {
    const candidates = packInfo().imps;
    if (candidates.length > 0 && Math.random() < 0.65) {
      const spec = candidates[Math.floor(Math.random() * candidates.length)];
      return {
        id: `imp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        stickerId: spec.stickerId,
        hornStyle: "curved",
        tint: spec.tint,
        packVariant: spec.type,
        sourcePack: state.pack,
        packLabel: spec.label,
        createdAt: Date.now(),
      };
    }
    const st = NIGHT_STICKERS[Math.floor(Math.random() * NIGHT_STICKERS.length)];
    const hornStyle = HORN_STYLES[Math.floor(Math.random() * HORN_STYLES.length)];
    const tint = HORN_TINTS[Math.floor(Math.random() * HORN_TINTS.length)];
    return {
      id: `imp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      stickerId: st.id,
      hornStyle: hornStyle,
      tint: tint,
      createdAt: Date.now(),
    };
  }
  const GIFT_ITEMS = [
    {
      id: "none",
      icon: "✨",
      nameRu: "Без рамки",
      nameEn: "No aura",
      descRu: "Классический облик",
      descEn: "Classic look",
      pack: "base",
    },
    {
      id: "golden_idea",
      icon: "💡",
      nameRu: "Золотая идея",
      nameEn: "Golden Idea",
      descRu: "Сияющие лучи и золотой ореол",
      descEn: "Radiant golden rays & halo",
      pack: "base",
    },
    {
      id: "fire_frame",
      icon: "🔥",
      nameRu: "Живое пламя",
      nameEn: "Living Flame",
      descRu: "Языки огня строго по контуру",
      descEn: "Contour-adaptive fire frame",
      pack: "base",
    },
    {
      id: "dirty_trail",
      icon: "🌫️",
      nameRu: "Шлейф грязной мысли",
      nameEn: "Smoky Trail",
      descRu: "Густой дымный шлейф и облачка",
      descEn: "Dense smoky trail & clouds",
      pack: "base",
    },
    {
      id: "cosmic_orbit",
      icon: "🪐",
      nameRu: "Космическая орбита",
      nameEn: "Cosmic Orbit",
      descRu: "Кольцо сатурна и яркая звезда",
      descEn: "Planetary ring & bright star",
      pack: "base",
    },
    {
      id: "toxic_spores",
      icon: "☣️",
      nameRu: "Токсичные споры",
      nameEn: "Toxic Spores",
      descRu: "Biohazard • Кислотное свечение",
      descEn: "Biohazard • Acidic spore glow",
      pack: "biohazard",
    },
    {
      id: "hazard_frame",
      icon: "⚠️",
      nameRu: "Контур карантина",
      nameEn: "Quarantine Frame",
      descRu: "Biohazard • Сигнальная лента по краю",
      descEn: "Biohazard • Hazard stripes border",
      pack: "biohazard",
    },
  ];
  let floatingGiftBox = null;
  const GIFT_COOLDOWN_MS = 18e5;
  function getGiftCount(id) {
    if (id === "none") return 1 / 0;
    return Number((state.gifts && state.gifts.inventory && state.gifts.inventory[id]) || 0);
  }
  function trySpawnTimedGift(forceNow = false) {
    if (floatingGiftBox) return;
    const now = Date.now();
    if (!forceNow && state.gifts.lastDropAt && now - state.gifts.lastDropAt < GIFT_COOLDOWN_MS) return;
    const pool = GIFT_ITEMS.filter(
      (g) => g.id !== "none" && (!g.pack || g.pack === "base" || g.pack === state.pack),
    );
    const zeroPool = pool.filter((g) => getGiftCount(g.id) === 0);
    const chosen =
      GIFT_ITEMS.find((g) => g.id === state.gifts.pending) || pxPick(zeroPool.length ? zeroPool : pool);
    if (!chosen) return;
    state.gifts.pending = chosen.id;
    saveState();
    floatingGiftBox = {
      x: width * 0.5,
      y: Math.max(130, Math.min(height - bottomInset, height * 0.252)),
      phase: 0,
      giftId: chosen.id,
    };
  }
  function claimFloatingGift() {
    if (!floatingGiftBox) return;
    const gift = GIFT_ITEMS.find((g) => g.id === floatingGiftBox.giftId) || GIFT_ITEMS[1];
    state.gifts.inventory || (state.gifts.inventory = {});
    state.gifts.inventory[gift.id] = getGiftCount(gift.id) + 1;
    state.gifts.lastDropAt = Date.now();
    delete state.gifts.pending;
    pxSound("gift_" + gift.pack);
    saveState();
    spawnFireworkBurst(floatingGiftBox.x, floatingGiftBox.y);
    (gift.pack && gift.pack !== "base") || playAsmrSound("spawn");
    floatingGiftBox = null;
    const countNow = getGiftCount(gift.id);
    const label =
      state.lang === "en"
        ? `Gift received: ${gift.nameEn} (×${countNow}) 🎁`
        : `Подарок получен: ${gift.nameRu} (×${countNow}) 🎁`;
    showToast(label);
  }
  function getContourPoint(ang, radius, squareContour) {
    if (!squareContour)
      return {
        x: Math.cos(ang) * radius,
        y: Math.sin(ang) * radius,
      };
    const cornerR = radius * 0.62;
    const inner = radius - cornerR;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const maxC = Math.max(Math.abs(cos), Math.abs(sin)) || 1;
    const sx = (cos / maxC) * radius;
    const sy = (sin / maxC) * radius;
    if (Math.abs(sx) > inner && Math.abs(sy) > inner) {
      const cx = Math.sign(sx) * inner;
      const cy = Math.sign(sy) * inner;
      const dx = sx - cx;
      const dy = sy - cy;
      const len = Math.hypot(dx, dy) || 1;
      return {
        x: cx + (dx / len) * cornerR,
        y: cy + (dy / len) * cornerR,
      };
    }
    return {
      x: sx,
      y: sy,
    };
  }
  function strokeCreatureContour(r, squareContour) {
    ctx.beginPath();
    squareContour ? ctx.roundRect(-r, -r, r * 2, r * 2, r * 0.62) : ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  function drawBaseAura(c, r) {
    const aura = c.aura || "none";
    if (aura === "none") return;
    ctx.save();
    if (aura === "golden_idea") {
      const pulse = 1 + Math.sin(c.phase * 2.2) * 0.07;
      const g = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, (r + 26) * pulse);
      g.addColorStop(0, "rgba(255, 232, 128, 0.78)");
      g.addColorStop(0.55, "rgba(255, 192, 48, 0.34)");
      g.addColorStop(1, "rgba(255, 192, 48, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, (r + 26) * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 214, 92, 0.45)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 + c.phase * 0.45;
        const p1 = getContourPoint(ang, r + 4, true);
        const p2 = getContourPoint(ang, r + 14 + Math.sin(c.phase * 3 + i) * 3, true);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    } else if (aura === "fire_frame" || false) {
      const isShadow = false;
      const outerColor = isShadow ? "rgba(138, 79, 255, 0.55)" : "rgba(255, 94, 43, 0.62)";
      const midColor = isShadow ? "rgba(196, 130, 255, 0.78)" : "rgba(255, 168, 52, 0.82)";
      const coreColor = isShadow ? "rgba(242, 224, 255, 0.9)" : "rgba(255, 244, 179, 0.92)";
      ctx.strokeStyle = outerColor;
      ctx.lineWidth = 7;
      strokeCreatureContour(r + 2, true);
      const count = 16;
      for (let i = 0; i < count; i++) {
        const ang = (i * Math.PI * 2) / count + Math.sin(c.phase * 1.2 + i) * 0.08;
        const wave = Math.sin(c.phase * 7.5 + i * 1.9);
        const pt = getContourPoint(ang, r + 1.5, true);
        const flameH = 6.5 + wave * 2.8;
        const riseY = 3.2 * -Math.abs(wave) - 1.5;
        ctx.fillStyle = outerColor;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y + riseY, 5.2, flameH, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = midColor;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y + riseY * 0.7, 3.4, flameH * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();
        if (i % 2 === 0) {
          ctx.fillStyle = coreColor;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (aura === "dirty_trail") {
      const g = ctx.createRadialGradient(0, 0, r * 0.65, 0, 0, r + 22);
      g.addColorStop(0, "rgba(72, 78, 92, 0.58)");
      g.addColorStop(0.65, "rgba(94, 100, 114, 0.32)");
      g.addColorStop(1, "rgba(72, 78, 92, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r + 22, 0, Math.PI * 2);
      ctx.fill();
      for (let k = 0; k < 7; k++) {
        const ang = (k * Math.PI * 2) / 7 + c.phase * 0.9;
        const pt = getContourPoint(ang, r + 3 + Math.sin(c.phase * 3 + k) * 3, true);
        ctx.fillStyle = k % 2 === 0 ? "rgba(78, 84, 98, 0.52)" : "rgba(112, 118, 132, 0.44)";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 7.5 + Math.sin(c.phase * 4 + k) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let t = 1; t <= 4; t++) {
        const tx = -c.facing * (r * 0.6 + t * 11);
        const ty = 6 + Math.sin(c.phase * 4 - t * 1.1) * (4 + t);
        ctx.fillStyle = `rgba(74, 80, 94, ${0.52 - t * 0.09})`;
        ctx.beginPath();
        ctx.arc(tx, ty, 11 - t * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (aura === "cosmic_orbit") {
      ctx.save();
      ctx.rotate(-0.32);
      ctx.strokeStyle = "rgba(162, 148, 255, 0.72)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, r + 15, (r + 15) * 0.36, 0, 0, Math.PI * 2);
      ctx.stroke();
      const satX = Math.cos(c.phase * 1.8) * (r + 15);
      const satY = Math.sin(c.phase * 1.8) * (r + 15) * 0.36;
      ctx.fillStyle = "#ffd966";
      ctx.beginPath();
      ctx.arc(satX, satY, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (aura === "toxic_spores") {
      const g = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r + 24);
      g.addColorStop(0, "rgba(132, 204, 22, 0.58)");
      g.addColorStop(0.6, "rgba(163, 230, 53, 0.26)");
      g.addColorStop(1, "rgba(132, 204, 22, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r + 24, 0, Math.PI * 2);
      ctx.fill();
      for (let f = 0; f < 6; f++) {
        const ang = c.phase * 1.1 + (f * Math.PI * 2) / 6;
        const pt = getContourPoint(ang, r + 9 + Math.sin(c.phase * 2.5 + f) * 3, true);
        ctx.fillStyle = "#bef264";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (aura === "hazard_frame") {
      ctx.save();
      ctx.setLineDash([7, 5]);
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 3.5;
      strokeCreatureContour(r + 4, true);
      ctx.lineDashOffset = 6;
      ctx.strokeStyle = "#181c20";
      strokeCreatureContour(r + 4, true);
      ctx.restore();
    }
    ctx.restore();
  }
  let creatures = [];
  let particles = [];
  let ripples = [];
  let dustMotes = [];
  let mistBlobs = [];
  let dropTargetId = null;
  function initAtmosphere() {
    dustMotes = Array.from(
      {
        length: 42,
      },
      () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.1 + Math.random() * 2.1,
        speed: 0.14 + Math.random() * 0.25,
        drift: 0.25 * (Math.random() - 0.5),
        phase: Math.random() * Math.PI * 2,
      }),
    );
    mistBlobs = Array.from(
      {
        length: 6,
      },
      () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 150 + Math.random() * 140,
        vx: 0.14 * (Math.random() - 0.5),
        vy: 0.12 * (Math.random() - 0.5),
      }),
    );
  }
  function createCreature(data, spawnAtCenter) {
    const cx = spawnAtCenter
      ? width * 0.5 + 32 * (Math.random() - 0.5)
      : width * 0.5 + (Math.random() - 0.5) * (width * 0.46);
    const cy = spawnAtCenter
      ? height * 0.5 + 32 * (Math.random() - 0.5)
      : height * 0.5 + (Math.random() - 0.5) * (height * 0.34);
    const domEl = document.createElement("div");
    domEl.className = "creature-icon-wrap";
    renderAnyIconToElement(domEl, data);
    stickerOverlay.appendChild(domEl);
    const c = {
      id: data.id,
      stickerId: data.stickerId,
      emoji: data.emoji || "",
      hornStyle: data.hornStyle || "curved",
      tint: data.tint || "#e3a1cc",
      aura: data.aura || "none",
      packVariant: data.packVariant || null,
      packLabel: data.packLabel || null,
      sourcePack: data.sourcePack || null,
      title:
        state.mode !== "night" || data.title
          ? data.title || ""
          : (() => {
              const wObj = getActiveNightWorld();
              const bTime = data.createdAt ? new Date(data.createdAt) : new Date();
              const hhmm = `${String(bTime.getHours()).padStart(2, "0")}:${String(bTime.getMinutes()).padStart(2, "0")}`;
              return `«${wObj.habit}» • ${hhmm}`;
            })(),
      hasChildren: Array.isArray(data.children) && data.children.length > 0,
      ageStage: state.mode === "day" ? getThoughtAgeStage(data) : 0,
      domEl: domEl,
      x: Math.max(66, Math.min(width - 66, cx)),
      y: Math.max(120, Math.min(Math.max(130, height - bottomInset), cy)),
      vx: 0.35 * (Math.random() - 0.5),
      vy: 0.35 * (Math.random() - 0.5),
      radius: 34,
      phase: Math.random() * Math.PI * 2,
      legPhase: Math.random() * Math.PI * 2,
      tailPhase: Math.random() * Math.PI * 2,
      blinkTimer: 2.2 + Math.random() * 3.5,
      isBlinking: false,
      facing: Math.random() < 0.5 ? 1 : -1,
      behavior: "float",
      behaviorTimer: 2 + Math.random() * 4,
      actionElapsed: 0,
      auxTimer: 0,
      hopOffset: 0,
      hopVelocity: 0,
      spinAngle: 0,
      squashX: spawnAtCenter ? 0.45 : 1,
      squashY: spawnAtCenter ? 0.45 : 1,
      purrTimer: 0,
      partnerId: null,
      isDragging: false,
    };
    spawnAtCenter && spawnSmokePuff(c.x, c.y, 6);
    return c;
  }
  function matchCreatures(newestId) {
    const list = state.mode === "day" ? getCurrentDayThoughtList() : getActiveNightWorld().imps;
    const activeIds = new Set(list.map((item) => item.id));
    for (let i = creatures.length - 1; i >= 0; i--)
      if (!activeIds.has(creatures[i].id)) {
        creatures[i].domEl && creatures[i].domEl.remove();
        creatures.splice(i, 1);
      }
    const existingMap = new Map(creatures.map((c) => [c.id, c]));
    creatures = list.map((item) => {
      const prev = existingMap.get(item.id);
      if (prev) {
        prev.stickerId = item.stickerId;
        prev.title = item.title || "";
        const validAuras = new Set(GIFT_ITEMS.map((g) => g.id));
        prev.aura = validAuras.has(item.aura) ? item.aura : "none";
        prev.emoji = item.emoji || "";
        prev.packVariant = item.packVariant || null;
        prev.packLabel = item.packLabel || null;
        prev.sourcePack = item.sourcePack || null;
        if (state.mode === "night") {
          const wObj = getActiveNightWorld();
          const bTime = item.createdAt ? new Date(item.createdAt) : new Date();
          const hhmm = `${String(bTime.getHours()).padStart(2, "0")}:${String(bTime.getMinutes()).padStart(2, "0")}`;
          prev.title = `«${wObj.habit}» • ${hhmm}`;
        }
        prev.hasChildren = Array.isArray(item.children) && item.children.length > 0;
        prev.ageStage = state.mode === "day" ? getThoughtAgeStage(item) : 0;
        renderAnyIconToElement(prev.domEl, item);
        return prev;
      }
      return createCreature(item, item.id === newestId);
    });
  }
  const DAY_BEHAVIORS = [
    "walk",
    "flutter",
    "hop",
    "sit",
    "nap_side",
    "sleep_zzz",
    "spin",
    "wave",
    "peek_boo",
    "stretch",
    "dance",
    "bubbles",
    "sneeze",
    "look_around",
    "jelly",
    "umbrella",
    "read_book",
    "tea_sip",
    "catch_star",
    "yawn",
    "somersault",
    "self_hug",
    "whistle",
    "roll",
    "ponder",
    "ponder",
  ];
  const NIGHT_BEHAVIORS = [
    "walk",
    "tail_wag",
    "wink_grin",
    "flutter",
    "hop",
    "smoke_ring",
    "spin",
    "peek_boo",
    "stretch",
    "sleep_zzz",
    "tongue_tease",
    "juggle_sparks",
    "dance",
    "look_around",
    "purr_blush",
    "roll",
    "ponder",
  ];
  const BIOHAZARD_BEHAVIORS = ["bh_pulse", "bh_radar_scan", "bh_vent_gas", "bh_lockdown_shake"];
  function startMotion(c, type, customDuration) {
    c.behavior = type;
    c.partnerId = null;
    c.actionElapsed = 0;
    c.spinAngle = 0;
    if (type === "float") {
      c.behaviorTimer = customDuration || 4 + Math.random() * 4;
      c.hopOffset = 0;
    } else if (type === "walk" || false) {
      c.behaviorTimer = customDuration || 4.8;
      c.facing = c.x < width * 0.5 ? 1 : -1;
      c.auxTimer = 0.2;
    } else if (type === "flutter") {
      c.behaviorTimer = customDuration || 4.4;
      c.vy = -0.55;
    } else if (type === "hop") {
      c.behaviorTimer = customDuration || 2.8;
      c.hopVelocity = -4;
      c.squashX = 1.18;
      c.squashY = 0.82;
    } else if (type === "sleep_zzz") {
      c.behaviorTimer = customDuration || 5.6;
      c.auxTimer = 0.35;
    } else if (type === "spin" || type === "somersault" || false) {
      c.behaviorTimer = customDuration || 3.6;
      c.auxTimer = 0.16;
    } else if (type === "bubbles" || type === "smoke_ring") {
      c.behaviorTimer = customDuration || 4.5;
      c.auxTimer = 0.25;
    } else if (type === "dance" || type === "whistle" || false) {
      c.behaviorTimer = customDuration || 4.4;
      c.auxTimer = 0.32;
    } else if (type === "roll") {
      c.behaviorTimer = customDuration || 3.8;
      c.facing = c.x < width * 0.5 ? 1 : -1;
    } else if (type === "ponder") {
      c.behaviorTimer = customDuration || 5.4;
      c.ponderMood = "neutral";
      c.ponderTargetTitle = "";
      if (state.mode === "day") {
        const thObj = findThoughtById(getActiveDaySpace().thoughts, c.id);
        const relIds = thObj && Array.isArray(thObj.relatedIds) ? thObj.relatedIds : [];
        const oppIds = thObj && Array.isArray(thObj.oppositeIds) ? thObj.oppositeIds : [];
        if (relIds.length && (Math.random() < 0.65 || !oppIds.length)) {
          const targetTh = findThoughtById(
            getActiveDaySpace().thoughts,
            relIds[Math.floor(Math.random() * relIds.length)],
          );
          if (targetTh) {
            c.ponderMood = "love";
            c.ponderTargetTitle = `♥ ${targetTh.title || "Связь"}`;
          }
        } else if (oppIds.length) {
          const targetTh = findThoughtById(
            getActiveDaySpace().thoughts,
            oppIds[Math.floor(Math.random() * oppIds.length)],
          );
          if (targetTh) {
            c.ponderMood = "angry";
            c.ponderTargetTitle = `⚡ ${targetTh.title || "Антипод"}`;
          }
        }
      }
    } else if (type === "greeting_joy") {
      c.behaviorTimer = customDuration || 2.4;
      c.hopVelocity = -3.4;
      c.auxTimer = 0.25;
    } else if (type === "clash_brawl") {
      c.behaviorTimer = customDuration || 2.6;
      c.auxTimer = 0.14;
    } else c.behaviorTimer = customDuration || 4.2;
  }
  function pickNextBehavior(c) {
    if (c.behavior !== "float") {
      setBehavior(c, "float", 4 + Math.random() * 4);
      return;
    }
    const extraPool = packInfo().moves;
    if (extraPool.length > 0 && Math.random() < 0.52) {
      setBehavior(c, extraPool[Math.floor(Math.random() * extraPool.length)]);
      return;
    }
    const pool = state.mode === "day" ? DAY_BEHAVIORS : NIGHT_BEHAVIORS;
    setBehavior(c, pool[Math.floor(Math.random() * pool.length)]);
  }
  function spawnSmokePuff(x, y, count = 4, color = null) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.3 + Math.random() * 0.9;
      particles.push({
        x: x + 14 * (Math.random() - 0.5),
        y: y + 14 * (Math.random() - 0.5),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.35,
        r: 4 + Math.random() * 6,
        alpha: 0.72,
        color: color,
        type: "smoke",
      });
    }
  }
  function spawnSparkle(x, y, count = 3, color = "#ffd97d") {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.5 + Math.random() * 1.4;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.4,
        r: 2.5 + Math.random() * 2,
        alpha: 0.95,
        color: color,
        type: "sparkle",
      });
    }
  }
  function spawnHeartParticle(x, y, size = 9) {
    particles.push({
      x: x + 26 * (Math.random() - 0.5),
      y: y,
      vx: 0.85 * (Math.random() - 0.5),
      vy: -0.95 - Math.random() * 0.65,
      r: size,
      alpha: 0.98,
      phase: Math.random() * Math.PI * 2,
      type: "heart",
    });
  }
  function spawnBubble(x, y, isRing) {
    particles.push({
      x: x,
      y: y,
      vx: 0.55 * (Math.random() - 0.5),
      vy: -0.7 - Math.random() * 0.45,
      r: isRing ? 5 : 4 + Math.random() * 4,
      alpha: 0.85,
      phase: Math.random() * Math.PI * 2,
      type: isRing ? "ring" : "bubble",
    });
  }
  function spawnNote(x, y, symbol = "♪", color = null) {
    particles.push({
      x: x,
      y: y,
      vx: 0.65 * (Math.random() - 0.5),
      vy: -0.75 - Math.random() * 0.35,
      symbol: symbol,
      color: color,
      alpha: 0.92,
      phase: Math.random() * Math.PI * 2,
      type: "note",
    });
  }
  function spawnZzz(x, y) {
    particles.push({
      x: x,
      y: y,
      vx: 0.28,
      vy: -0.55,
      symbol: "z",
      alpha: 0.85,
      phase: Math.random() * Math.PI * 2,
      type: "note",
    });
  }
  function spawnFireworkBurst(x, y) {
    const colors = ["#ff7a93", "#ffd966", "#7ad7f0", "#b892ff", "#8ef0b2"];
    for (let i = 0; i < 12; i++) {
      const ang = (i * Math.PI * 2) / 12 + Math.random() * 0.25;
      const spd = 1.3 + Math.random() * 1.9;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2.8,
        alpha: 0.98,
        color: colors[i % colors.length],
        type: "sparkle",
      });
    }
  }
  function simulateMotion(dt) {
    for (const b of mistBlobs) {
      b.x += b.vx;
      b.y += b.vy;
      b.x < -b.r && (b.x = width + b.r);
      b.x > width + b.r && (b.x = -b.r);
      b.y < -b.r && (b.y = height + b.r);
      b.y > height + b.r && (b.y = -b.r);
    }
    for (const d of dustMotes) {
      d.phase += dt * 1.4;
      d.y -= d.speed;
      d.x += d.drift + Math.sin(d.phase) * 0.12;
      if (d.y < -10) {
        d.y = height + 10;
        d.x = Math.random() * width;
      }
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += dt * 95;
      rp.alpha -= dt * 0.72;
      rp.alpha <= 0 && ripples.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (p.type === "pack_response") p.age = (p.age || 0) + dt;
      p.phase !== void 0 && (p.phase += dt * 3);
      p.gravity && (p.vy += p.gravity);
      p.vrot && (p.rot += p.vrot);
      p.x += (p.vx || 0) + (p.type === "note" || p.type === "heart" ? Math.sin(p.phase || 0) * 0.32 : 0);
      p.y += p.vy || 0;
      p.alpha -= dt * (p.type === "ring" ? 0.34 : p.type === "heart" ? 0.38 : 0.48);
      p.type === "smoke" && (p.r += dt * 7);
      p.type === "ring" && (p.r += dt * 8.5);
      p.alpha <= 0 && particles.splice(i, 1);
    }
    const topSafe = 118;
    const bottomSafe = Math.max(120, height - bottomInset);
    for (const c of creatures) {
      c.phase += dt * 2.1;
      c.tailPhase += dt * (c.behavior === "tail_wag" ? 13 : 4.2);
      c.squashX += (1 - c.squashX) * Math.min(1, dt * 10);
      c.squashY += (1 - c.squashY) * Math.min(1, dt * 10);
      c.blinkTimer -= dt;
      if (c.blinkTimer <= 0)
        if (c.isBlinking) {
          c.isBlinking = false;
          c.blinkTimer = 2.6 + Math.random() * 3.8;
        } else {
          c.isBlinking = true;
          c.blinkTimer = 0.14;
        }
      if (c.purrTimer > 0) {
        c.purrTimer -= dt;
        Math.random() < dt * 3.5 && spawnPackResponse(c);
      }
      if (c.isDragging) continue;
      c.behaviorTimer -= dt;
      c.actionElapsed += dt;
      c.behaviorTimer <= 0 && pickNextBehavior(c);
      if (c.behavior === "float") {
        c.vx += Math.cos(c.phase * 0.7) * 0.008;
        c.vy += Math.sin(c.phase * 0.5) * 0.008;
        c.vx *= 0.985;
        c.vy *= 0.985;
        c.x += c.vx;
        c.y += c.vy;
        c.spinAngle *= 0.9;
      } else if (c.behavior === "walk") {
        c.legPhase += dt * 11;
        c.x += c.facing * 0.7;
        c.y += Math.sin(c.legPhase) * 0.34;
        c.x > width - 68 && (c.facing = -1);
        c.x < 68 && (c.facing = 1);
      } else if (c.behavior === "bh_pulse" || c.behavior === "bh_radar_scan") {
        c.spinAngle = Math.sin(c.actionElapsed * 3) * 0.12;
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnSparkle(c.x + 34 * (Math.random() - 0.5), c.y + 34 * (Math.random() - 0.5), 2, "#a3e635");
          c.auxTimer = 0.45;
        }
      } else if (c.behavior === "bh_vent_gas") {
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnSmokePuff(c.x, c.y + 10, 2, "rgba(132, 204, 22, 0.48)");
          c.auxTimer = 0.35;
        }
      } else if (c.behavior === "bh_lockdown_shake") c.x += Math.sin(c.actionElapsed * 28) * 0.9;
      else if (c.behavior === "flutter") {
        c.y += Math.sin(c.actionElapsed * 7) * 0.85 - 0.12;
        c.x += Math.cos(c.actionElapsed * 3) * 0.45;
      } else if (c.behavior === "hop") {
        c.hopVelocity += 0.24;
        c.hopOffset += c.hopVelocity;
        if (c.hopOffset >= 0) {
          c.hopOffset = 0;
          c.hopVelocity = -3.8;
          c.squashX = 1.18;
          c.squashY = 0.84;
        }
      } else if (c.behavior === "sleep_zzz") {
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnZzz(c.x + 14, c.y - 24);
          c.auxTimer = 1.15;
        }
      } else if (c.behavior === "spin" || c.behavior === "somersault") {
        c.spinAngle += dt * 5.2;
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnSparkle(c.x, c.y, 1, c.tint);
          c.auxTimer = 0.35;
        }
      } else if (c.behavior === "roll") {
        c.spinAngle += dt * 4.4 * c.facing;
        c.x += c.facing * 1.15;
        c.x > width - 68 && (c.facing = -1);
        c.x < 68 && (c.facing = 1);
      } else if (c.behavior === "bubbles" || c.behavior === "smoke_ring") {
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnBubble(c.x + c.facing * 20, c.y - 4, c.behavior === "smoke_ring");
          c.auxTimer = 0.9;
        }
      } else if (c.behavior === "dance" || c.behavior === "whistle" || false) {
        c.hopOffset = 5 * -Math.abs(Math.sin(c.actionElapsed * 7));
        c.spinAngle = Math.sin(c.actionElapsed * 7) * 0.14;
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnNote(c.x + 20 * (Math.random() - 0.5), c.y - 24, Math.random() < 0.5 ? "♪" : "♫");
          c.auxTimer = 0.95;
        }
      } else if (c.behavior === "stretch") {
        const st = Math.sin(c.actionElapsed * 2.5);
        c.squashX = 1 - st * 0.12;
        c.squashY = 1 + st * 0.16;
      } else if (c.behavior === "jelly") {
        const jw = Math.sin(c.actionElapsed * 9) * Math.exp(0.4 * -c.actionElapsed);
        c.squashX = 1 + jw * 0.18;
        c.squashY = 1 - jw * 0.18;
      } else {
        c.x += Math.cos(c.phase) * 0.15;
        c.y += Math.sin(c.phase * 0.8) * 0.15;
      }
      if (c.behavior === "greeting_joy") {
        c.hopOffset = 7 * -Math.abs(Math.sin(c.actionElapsed * 9));
        c.spinAngle = Math.sin(c.actionElapsed * 9) * 0.15;
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnHeartParticle(c.x, c.y - 24, 9);
          c.auxTimer = 0.45;
        }
      } else if (c.behavior === "clash_brawl") {
        c.x += Math.sin(c.actionElapsed * 32) * 1.4;
        c.y += Math.cos(c.actionElapsed * 27) * 1.1;
        c.spinAngle = Math.sin(c.actionElapsed * 25) * 0.25;
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnSmokePuff(c.x, c.y + 4, 2, "rgba(85, 92, 108, 0.72)");
          spawnSparkle(c.x + 26 * (Math.random() - 0.5), c.y - 16, 2, "#ff6b6b");
          c.auxTimer = 0.22;
        }
      }
      if (c.x < 62) {
        c.x = 62;
        c.vx = Math.abs(c.vx);
      }
      if (c.x > width - 62) {
        c.x = width - 62;
        c.vx = -Math.abs(c.vx);
      }
      if (c.y < topSafe) {
        c.y = topSafe;
        c.vy = Math.abs(c.vy);
      }
      if (c.y > bottomSafe) {
        c.y = bottomSafe;
        c.vy = -Math.abs(c.vy);
      }
      c.aura === "dirty_trail" && Math.random() < dt * 13
        ? spawnSmokePuff(c.x - c.facing * 18, c.y + 8, 2, "rgba(72, 78, 92, 0.68)")
        : c.aura === "golden_idea" && Math.random() < dt * 3.2
          ? spawnSparkle(c.x + 42 * (Math.random() - 0.5), c.y - 24, 1, "#ffe066")
          : c.aura === "fire_frame" &&
            Math.random() < dt * 3.5 &&
            spawnSparkle(c.x + 46 * (Math.random() - 0.5), c.y - 22, 1, "#ff9f43");
    }
    for (let i = 0; i < creatures.length; i++)
      for (let j = i + 1; j < creatures.length; j++) {
        const a = creatures[i];
        const b = creatures[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = 78;
        if (dist > 0.1 && dist < minDist && state.mode === "day" && !a.isDragging && !b.isDragging) {
          const spThoughts = getActiveDaySpace().thoughts;
          const thA = findThoughtById(spThoughts, a.id);
          findThoughtById(spThoughts, b.id);
          const relAB = getThoughtRelationKind(thA, b.id);
          if (relAB === "related" && a.behavior !== "greeting_joy" && b.behavior !== "greeting_joy") {
            setBehavior(a, "greeting_joy", 2.2);
            setBehavior(b, "greeting_joy", 2.2);
            spawnHeartParticle((a.x + b.x) * 0.5, (a.y + b.y) * 0.5 - 22, 12);
          } else if (relAB === "opposite" && a.behavior !== "clash_brawl" && b.behavior !== "clash_brawl") {
            setBehavior(a, "clash_brawl", 2.4);
            setBehavior(b, "clash_brawl", 2.4);
            spawnSmokePuff((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, 8, "rgba(90, 96, 112, 0.72)");
            spawnSparkle((a.x + b.x) * 0.5, (a.y + b.y) * 0.5 - 12, 5, "#ff5252");
          }
        }
        if (dist > 0.1 && dist < minDist) {
          const push = 0.018 * (minDist - dist);
          const nx = dx / dist;
          const ny = dy / dist;
          if (!a.isDragging) {
            a.x -= nx * push;
            a.y -= ny * push;
          }
          if (!b.isDragging) {
            b.x += nx * push;
            b.y += ny * push;
          }
        }
      }
  }
  function renderCreatures() {
    ctx.clearRect(0, 0, width, height);
    const isNight = state.mode === "night";
    const mistRGB = packInfo().mist;
    for (const b of mistBlobs) {
      const g = ctx.createRadialGradient(b.x, b.y, 10, b.x, b.y, b.r);
      g.addColorStop(0, `rgba(${mistRGB}, ${isNight ? 0.045 : 0.08})`);
      g.addColorStop(1, `rgba(${mistRGB}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const d of dustMotes) {
      const alpha = 0.24 + Math.sin(d.phase) * 0.16;
      ctx.fillStyle = isNight
        ? `rgba(255, 255, 255, ${Math.max(0.06, alpha)})`
        : `rgba(255, 255, 255, ${Math.max(0.15, alpha + 0.25)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const rp of ripples) {
      ctx.strokeStyle = isNight
        ? `rgba(216, 155, 194, ${Math.max(0, rp.alpha * 0.45)})`
        : `rgba(107, 132, 173, ${Math.max(0, rp.alpha * 0.38)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      if (p.type === "smoke") {
        ctx.fillStyle = p.color ? p.color : `rgba(${mistRGB}, 0.55)`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === "pack_response") {
        drawPackResponse(p);
      } else if (p.type === "heart") {
        const s = p.r / 10;
        ctx.translate(p.x, p.y);
        ctx.scale(s, s);
        ctx.fillStyle = "#ff6b9d";
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.bezierCurveTo(-10, -2, -9, -10, -3.5, -10);
        ctx.bezierCurveTo(-1, -10, 0, -7, 0, -7);
        ctx.bezierCurveTo(0, -7, 1, -10, 3.5, -10);
        ctx.bezierCurveTo(9, -10, 10, -2, 0, 6);
        ctx.fill();
      } else if (p.type === "sheet") {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 1;
        ctx.fillRect(-6, -8, 12, 16);
        ctx.strokeRect(-6, -8, 12, 16);
        ctx.strokeStyle = "#2f9e66";
        ctx.beginPath();
        ctx.moveTo(-3, 3);
        ctx.lineTo(0, -1);
        ctx.lineTo(3, -4);
        ctx.stroke();
      } else if (p.type === "ring" || p.type === "bubble") {
        ctx.strokeStyle = isNight ? "rgba(216, 155, 194, 0.8)" : "rgba(130, 175, 230, 0.85)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.type === "sparkle") {
        ctx.fillStyle = p.color || "#ffd97d";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === "note") {
        ctx.fillStyle = p.color || (isNight ? "#f2b8d8" : "#6b84ad");
        ctx.font = "700 13px -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(p.symbol || "♪", p.x, p.y);
      }
      ctx.restore();
    }
    for (const c of creatures) isNight ? drawNightImp(c) : drawDayThought(c);
    if (floatingGiftBox) {
      floatingGiftBox.phase += 0.04;
      const gx = floatingGiftBox.x;
      const gy = floatingGiftBox.y + Math.sin(floatingGiftBox.phase) * 6;
      ctx.save();
      ctx.translate(gx, gy);
      const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 38);
      glow.addColorStop(0, "rgba(255, 224, 102, 0.72)");
      glow.addColorStop(1, "rgba(255, 224, 102, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f26b84";
      ctx.beginPath();
      ctx.roundRect(-15, -10, 30, 24, 5);
      ctx.fill();
      ctx.fillStyle = "#ff859b";
      ctx.beginPath();
      ctx.roundRect(-17, -15, 34, 7, 3);
      ctx.fill();
      ctx.fillStyle = "#ffe066";
      ctx.fillRect(-3, -15, 6, 29);
      ctx.beginPath();
      ctx.arc(-5, -18, 4.5, 0, Math.PI * 2);
      ctx.arc(5, -18, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  function drawBiohazardVisor(r) {
    ctx.save();
    ctx.fillStyle = "#0f1310";
    ctx.strokeStyle = "#84cc16";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-15, 10, 30, 7, 3.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#a3e635";
    ctx.beginPath();
    ctx.roundRect(-11, 12.2, 9, 2.5, 1.2);
    ctx.roundRect(2, 12.2, 9, 2.5, 1.2);
    ctx.fill();
    ctx.restore();
  }
  function drawBioDay(c) {
    const bobY = Math.sin(c.phase) * 3.5;
    const drawX = c.x;
    const drawY = c.y + bobY + c.hopOffset;
    const r = c.radius;
    const isDropTarget = dropTargetId === c.id;
    const effPack = getEffectivePack(c);
    const squareContour = false;
    const isBio = effPack === "biohazard";
    const isSquare = squareContour || isBio;
    ctx.save();
    ctx.translate(drawX, drawY);
    if (c.hasChildren || isDropTarget) {
      ctx.save();
      ctx.rotate(c.phase * (isDropTarget ? 1.2 : 0.25));
      ctx.strokeStyle = isDropTarget ? "#e06377" : "rgba(82, 108, 152, 0.72)";
      ctx.lineWidth = isDropTarget ? 2.8 : 2.1;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, r + (isDropTarget ? 13 : 9), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    ctx.rotate(c.spinAngle);
    if (c.behavior === "flutter") {
      const flap = Math.sin(c.actionElapsed * 22) * 0.35;
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.beginPath();
      ctx.ellipse(-r - 5, -2, 10, 5.5, -0.3 + flap, 0, Math.PI * 2);
      ctx.ellipse(r + 5, -2, 10, 5.5, 0.3 - flap, 0, Math.PI * 2);
      ctx.fill();
    }
    if (c.behavior === "walk") {
      const step = Math.sin(c.legPhase) * 4.5;
      ctx.strokeStyle = squareContour ? "#3d526b" : "#7b8ca8";
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-7, r - 2);
      ctx.lineTo(-7 + step, r + 7);
      ctx.moveTo(7, r - 2);
      ctx.lineTo(7 - step, r + 7);
      ctx.stroke();
    }
    ctx.save();
    ctx.scale(c.squashX, c.squashY);
    drawCreatureAuraBack(c, r);
    const glow = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r + 14);
    glow.addColorStop(0, "rgba(255, 255, 255, 0.85)");
    glow.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r + 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isBio ? "#1c211b" : squareContour ? "#f4f7fa" : "#ffffff";
    ctx.strokeStyle = isBio
      ? "rgba(163, 230, 53, 0.78)"
      : squareContour
        ? "rgba(61, 82, 107, 0.65)"
        : "rgba(130, 152, 184, 0.42)";
    ctx.lineWidth = isSquare ? 2.1 : 1.6;
    ctx.beginPath();
    isSquare ? ctx.roundRect(-r, -r, r * 2, r * 2, 20) : ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    isBio ? drawBiohazardVisor(r) : drawDayFace(c, r);
    ctx.restore();
    if (c.behavior === "wave" || c.behavior === "self_hug") {
      const waveY = c.behavior === "wave" ? Math.sin(c.actionElapsed * 10) * 4 : 4;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "rgba(130, 150, 180, 0.6)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(c.facing * (r + 5), waveY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (c.behavior === "ponder") {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "rgba(130, 150, 180, 0.65)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(8, 17, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (c.behavior === "clash_brawl") {
        ctx.fillStyle = "rgba(88, 94, 108, 0.68)";
        ctx.beginPath();
        ctx.arc(-14, 4, 14, 0, Math.PI * 2);
        ctx.arc(14, 2, 15, 0, Math.PI * 2);
        ctx.arc(0, -10, 16, 0, Math.PI * 2);
        ctx.fill();
      }
      const labelText =
        c.ponderTargetTitle && c.ponderTargetTitle.trim()
          ? c.ponderTargetTitle.trim()
          : c.title && c.title.trim()
            ? c.title.trim()
            : "...";
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.strokeStyle = "rgba(130, 152, 184, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(10, -r - 7, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(15, -r - 14, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const boxW = 112;
      const boxH = 26;
      const boxX = 0.5 * -boxW + 8;
      const boxY = -r - 45 + Math.sin(c.actionElapsed * 2.4) * 2;
      ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
      ctx.strokeStyle = "rgba(125, 148, 184, 0.55)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 13);
      ctx.fill();
      ctx.stroke();
      ctx.font = "700 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
      const textW = ctx.measureText(labelText).width;
      const innerPad = 10;
      const maxTextW = boxW - innerPad * 2;
      ctx.beginPath();
      ctx.rect(boxX + innerPad, boxY, maxTextW, boxH);
      ctx.clip();
      ctx.fillStyle = "#2a3446";
      ctx.textBaseline = "middle";
      if (textW <= maxTextW) {
        ctx.textAlign = "center";
        ctx.fillText(labelText, boxX + boxW * 0.5, boxY + boxH * 0.5 + 0.5);
      } else {
        ctx.textAlign = "left";
        const gap = 28;
        const totalSpan = textW + gap;
        const speed = 26;
        const offset = (c.actionElapsed * speed) % totalSpan;
        const startX = boxX + innerPad - offset;
        ctx.fillText(labelText, startX, boxY + boxH * 0.5 + 0.5);
        ctx.fillText(labelText, startX + totalSpan, boxY + boxH * 0.5 + 0.5);
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function drawDayFace(c, r) {
    const eyeY = c.behavior === "ponder" ? 11.5 : 14;
    const lookX = c.behavior === "look_around" || false ? Math.sin(c.actionElapsed * 3.5) * 3 : 0;
    const isHappy = ["hop", "dance", "flutter"].includes(c.behavior);
    const isSleep = ["sleep_zzz", "nap_side"].includes(c.behavior) || c.purrTimer > 0 || c.isBlinking;
    const isLoveMood = c.ponderMood === "love" || c.behavior === "greeting_joy";
    const isAngryMood = c.ponderMood === "angry" || c.behavior === "clash_brawl";
    ctx.fillStyle = isAngryMood ? "#7f1d1d" : "#475569";
    ctx.strokeStyle = isAngryMood ? "#7f1d1d" : "#475569";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    if (c.ageStage >= 2) {
      ctx.strokeStyle = "rgba(120, 134, 156, 0.55)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-15, eyeY - 3);
      ctx.lineTo(-17, eyeY - 1);
      ctx.moveTo(15, eyeY - 3);
      ctx.lineTo(17, eyeY - 1);
      ctx.stroke();
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 1.6;
    }
    if (isAngryMood) {
      ctx.beginPath();
      ctx.moveTo(-13 + lookX, eyeY - 6);
      ctx.lineTo(-4 + lookX, eyeY - 2.5);
      ctx.moveTo(13 + lookX, eyeY - 6);
      ctx.lineTo(4 + lookX, eyeY - 2.5);
      ctx.stroke();
    } else if (isLoveMood) {
      ctx.fillStyle = "rgba(255, 107, 157, 0.72)";
      ctx.beginPath();
      ctx.ellipse(-13 + lookX, eyeY + 1.5, 3.6, 2.1, 0, 0, Math.PI * 2);
      ctx.ellipse(13 + lookX, eyeY + 1.5, 3.6, 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#475569";
    }
    if (isSleep) {
      ctx.beginPath();
      ctx.arc(-8 + lookX, eyeY, 2.3, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8 + lookX, eyeY, 2.3, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    } else if (isHappy) {
      ctx.beginPath();
      ctx.arc(-8 + lookX, eyeY + 1, 2.3, 1.1 * Math.PI, 1.9 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8 + lookX, eyeY + 1, 2.3, 1.1 * Math.PI, 1.9 * Math.PI);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-8 + lookX, eyeY, 1.9, 0, Math.PI * 2);
      ctx.arc(8 + lookX, eyeY, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    const blushAlpha = c.purrTimer > 0 || false ? 0.65 : 0.44;
    ctx.fillStyle = `rgba(244, 154, 178, ${blushAlpha})`;
    ctx.beginPath();
    ctx.ellipse(-13 + lookX, eyeY + 1.5, 3, 1.7, 0, 0, Math.PI * 2);
    ctx.ellipse(13 + lookX, eyeY + 1.5, 3, 1.7, 0, 0, Math.PI * 2);
    ctx.fill();
    if (c.ageStage >= 1) {
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lookX, eyeY + 2.5);
      ctx.quadraticCurveTo(-3.5 + lookX, eyeY + 1.5, -6 + lookX, eyeY + 3.5);
      ctx.moveTo(lookX, eyeY + 2.5);
      ctx.quadraticCurveTo(3.5 + lookX, eyeY + 1.5, 6 + lookX, eyeY + 3.5);
      ctx.stroke();
    }
    if (c.ageStage >= 2) {
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.7)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-7 + lookX, eyeY + 4);
      ctx.quadraticCurveTo(lookX, eyeY + 15, 7 + lookX, eyeY + 4);
      ctx.quadraticCurveTo(lookX, eyeY + 6, -7 + lookX, eyeY + 4);
      ctx.fill();
      ctx.stroke();
    } else if (["yawn", "whistle"].includes(c.behavior)) {
      ctx.beginPath();
      ctx.arc(lookX, eyeY + 2.5, 1.8, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(lookX, eyeY + 1.2, 2.8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }
  function drawClassicNight(c) {
    const bobY = Math.sin(c.phase) * 3.5;
    const drawX = c.x;
    const drawY = c.y + bobY + c.hopOffset;
    const r = c.radius;
    const effPack = getEffectivePack(c);
    const squareContour = false;
    const isBio = effPack === "biohazard";
    const isRoyal = effPack === "royal";
    const isSquare = squareContour || isBio || isRoyal;
    const accent = isRoyal ? "#eab308" : isBio ? "#a3e635" : c.tint || "#e3a1cc";
    ctx.save();
    ctx.translate(drawX, drawY);
    ctx.rotate(c.spinAngle);
    ctx.save();
    const tailWag = Math.sin(c.tailPhase) * 0.28;
    ctx.scale(-c.facing, 1);
    ctx.rotate(tailWag);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(r - 3, 8);
    ctx.quadraticCurveTo(r + 16, 4, r + 18, -8);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(r + 18, -13);
    ctx.lineTo(r + 23, -6);
    ctx.lineTo(r + 18, -4);
    ctx.lineTo(r + 13, -6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (c.behavior === "flutter") {
      const flap = Math.sin(c.actionElapsed * 22) * 0.38;
      ctx.fillStyle = "rgba(185, 154, 230, 0.72)";
      ctx.beginPath();
      ctx.ellipse(-r - 6, -3, 11, 5.5, -0.35 + flap, 0, Math.PI * 2);
      ctx.ellipse(r + 6, -3, 11, 5.5, 0.35 - flap, 0, Math.PI * 2);
      ctx.fill();
    }
    if (c.behavior === "walk") {
      const step = Math.sin(c.legPhase) * 4.5;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-7, r - 2);
      ctx.lineTo(-7 + step, r + 7);
      ctx.moveTo(7, r - 2);
      ctx.lineTo(7 - step, r + 7);
      ctx.stroke();
    }
    ctx.save();
    ctx.scale(c.squashX, c.squashY);
    ctx.save();
    ctx.fillStyle = accent;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 1;
    if (c.hornStyle === "straight") {
      ctx.beginPath();
      ctx.moveTo(-14, 5 - r);
      ctx.lineTo(-21, -r - 12);
      ctx.lineTo(-9, 2 - r);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(14, 5 - r);
      ctx.lineTo(21, -r - 12);
      ctx.lineTo(9, 2 - r);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(-14, 5 - r);
      ctx.quadraticCurveTo(-22, -r - 12, -25, -r - 8);
      ctx.quadraticCurveTo(-24, 1 - r, -19, 9 - r);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(14, 5 - r);
      ctx.quadraticCurveTo(22, -r - 12, 25, -r - 8);
      ctx.quadraticCurveTo(24, 1 - r, 19, 9 - r);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    drawCreatureAuraBack(c, r);
    const bodyGrad = ctx.createRadialGradient(-8, -10, 4, 0, 0, r);
    bodyGrad.addColorStop(0, isRoyal ? "#171922" : isBio ? "#1a2119" : squareContour ? "#2b3342" : "#363f5c");
    bodyGrad.addColorStop(1, isRoyal ? "#07080c" : isBio ? "#0c0f0b" : squareContour ? "#141820" : "#202638");
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = accent;
    ctx.lineWidth = isSquare ? 2.1 : 1.7;
    ctx.beginPath();
    isSquare ? ctx.roundRect(-r, -r, r * 2, r * 2, 20) : ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (isBio) drawBiohazardVisor(r);
    else if (isRoyal) {
      ctx.save();
      ctx.fillStyle = "#090b10";
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-15, 10, 30, 7, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.roundRect(-11, 12.2, 9, 2.5, 1.2);
      ctx.roundRect(2, 12.2, 9, 2.5, 1.2);
      ctx.fill();
      ctx.restore();
    } else drawNightFace(c);
    ctx.restore();
    if (c.behavior === "ponder") {
      const labelText = c.title && c.title.trim() ? c.title.trim() : "...";
      const boxW = 124;
      const boxH = 26;
      const boxX = 0.5 * -boxW + 6;
      const boxY = -r - 45 + Math.sin(c.actionElapsed * 2.4) * 2;
      ctx.fillStyle = "rgba(26, 32, 48, 0.94)";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 13);
      ctx.fill();
      ctx.stroke();
      ctx.font = "700 11px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(labelText, boxX + boxW * 0.5, boxY + boxH * 0.5 + 0.5);
    }
    ctx.restore();
  }
  function drawNightFace(c) {
    const eyeY = c.behavior === "ponder" ? 11.5 : 14;
    const lookX = c.behavior === "look_around" || false ? Math.sin(c.actionElapsed * 3.5) * 3 : 0;
    const isHappy = ["hop", "dance", "flutter"].includes(c.behavior);
    const isSleep = ["sleep_zzz"].includes(c.behavior) || c.purrTimer > 0 || c.isBlinking;
    ctx.fillStyle = "#eef2ff";
    ctx.strokeStyle = "#eef2ff";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    if (isSleep) {
      ctx.beginPath();
      ctx.arc(-8 + lookX, eyeY, 2.3, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8 + lookX, eyeY, 2.3, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    } else if (c.behavior === "wink_grin" || false) {
      ctx.beginPath();
      ctx.arc(-8, eyeY, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(5.5, eyeY);
      ctx.lineTo(10.5, eyeY);
      ctx.stroke();
    } else if (isHappy) {
      ctx.beginPath();
      ctx.arc(-8 + lookX, eyeY + 1, 2.3, 1.1 * Math.PI, 1.9 * Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8 + lookX, eyeY + 1, 2.3, 1.1 * Math.PI, 1.9 * Math.PI);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-8 + lookX, eyeY, 1.9, 0, Math.PI * 2);
      ctx.arc(8 + lookX, eyeY, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(lookX, eyeY + 1.2, 2.8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    if (c.behavior === "tongue_tease") {
      ctx.fillStyle = "#f27999";
      ctx.beginPath();
      ctx.arc(lookX, eyeY + 4.2, 2.1, 0, Math.PI);
      ctx.fill();
    }
    const blushAlpha = c.purrTimer > 0 || c.behavior === "purr_blush" || false ? 0.65 : 0.42;
    ctx.fillStyle = `rgba(238, 138, 182, ${blushAlpha})`;
    ctx.beginPath();
    ctx.ellipse(-12 + lookX, eyeY + 1.8, 2.8, 1.6, 0, 0, Math.PI * 2);
    ctx.ellipse(12 + lookX, eyeY + 1.8, 2.8, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  let activePointerId = null;
  let draggedCreature = null;
  let startPointerX = 0;
  let startPointerY = 0;
  let lastMoveX = 0;
  let lastMoveY = 0;
  let moveDistance = 0;
  let rubScore = 0;
  let isEdgeSwiping = false;
  const edgeSwipeIndicator = document.getElementById("edgeSwipeIndicator");
  function clearAnyTextSelection() {
    try {
      const sel = window.getSelection && window.getSelection();
      sel && sel.removeAllRanges && sel.removeAllRanges();
    } catch (e) {}
  }
  canvas.addEventListener("pointerdown", (e) => {
    clearAnyTextSelection();
    if (activePointerId !== null) return;
    activePointerId = e.pointerId;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    startPointerX = px;
    startPointerY = py;
    lastMoveX = px;
    lastMoveY = py;
    moveDistance = 0;
    rubScore = 0;
    dropTargetId = null;
    isEdgeSwiping = false;
    if (floatingGiftBox && Math.hypot(floatingGiftBox.x - px, floatingGiftBox.y - py) < 42) {
      activePointerId = null;
      claimFloatingGift();
      return;
    }
    let hit = null;
    let bestDist = 48;
    for (let i = creatures.length - 1; i >= 0; i--) {
      const d = Math.hypot(creatures[i].x - px, creatures[i].y - py);
      if (d < bestDist) {
        bestDist = d;
        hit = creatures[i];
      }
    }
    if (hit) {
      draggedCreature = hit;
      hit.isDragging = true;
      hit.squashX = 1.12;
      hit.squashY = 0.9;
    } else if (px < 140 && state.mode === "day" && dayPath.length > 0) isEdgeSwiping = true;
    else {
      ripples.push({
        x: px,
        y: py,
        r: 8,
        alpha: 0.7,
      });
      playAsmrSound("tap");
    }
  });
  canvas.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches && e.touches.length === 1) {
        const tx = e.touches[0].clientX;
        tx < 65 && e.preventDefault();
      }
    },
    {
      passive: false,
    },
  );
  canvas.addEventListener(
    "touchmove",
    (e) => {
      (isEdgeSwiping || draggedCreature) && e.preventDefault();
    },
    {
      passive: false,
    },
  );
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerId !== activePointerId) return;
    if (!draggedCreature) {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const dx = px - startPointerX;
      const dy = Math.abs(py - startPointerY);
      if (Math.abs(dx) > 36 && dy < 90)
        if (dx < -36 && state.mode === "day" && dayPath.length > 0) {
          isEdgeSwiping = true;
          edgeSwipeIndicator && edgeSwipeIndicator.classList.add("visible");
        } else dx > 42 && edgeSwipeIndicator && edgeSwipeIndicator.classList.remove("visible");
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const stepDist = Math.hypot(px - lastMoveX, py - lastMoveY);
    moveDistance += stepDist;
    lastMoveX = px;
    lastMoveY = py;
    const distFromCenter = Math.hypot(px - draggedCreature.x, py - draggedCreature.y);
    if (distFromCenter < 38 && moveDistance < 90) {
      rubScore += stepDist;
      if (rubScore > 42) {
        rubScore = 0;
        draggedCreature.purrTimer = 1.8;
        draggedCreature.squashX = 1.14;
        draggedCreature.squashY = 0.88;
        if (state.mode === "day") {
          const th = findThoughtById(getActiveDaySpace().thoughts, draggedCreature.id);
          if (th) {
            touchThought(th);
            saveState();
          }
        }
        playAsmrSound("purr");
      }
    } else {
      draggedCreature.x = Math.max(58, Math.min(width - 58, px));
      draggedCreature.y = Math.max(115, Math.min(height - bottomInset, py));
      dropTargetId = null;
      if (state.mode === "day")
        for (const other of creatures)
          if (
            other.id !== draggedCreature.id &&
            Math.hypot(other.x - draggedCreature.x, other.y - draggedCreature.y) < 46
          ) {
            dropTargetId = other.id;
            break;
          }
    }
  });
  function endPointer(e) {
    if (e.pointerId !== activePointerId) return;
    edgeSwipeIndicator && edgeSwipeIndicator.classList.remove("visible");
    if (isEdgeSwiping) {
      isEdgeSwiping = false;
      activePointerId = null;
      if (state.mode === "day" && dayPath.length > 0) {
        dayPath.pop();
        playAsmrSound("tap");
        applyVisualTheme();
        renderTopHeader();
        syncCreaturesWithState();
        showToast(state.lang === "en" ? "Returned to upper level" : "Возврат на уровень выше");
      }
      return;
    }
    if (!draggedCreature && activePointerId !== null) {
      const rect = canvas.getBoundingClientRect();
      const endX = (e.clientX || 0) - rect.left;
      const endY = (e.clientY || 0) - rect.top;
      const totalDx = endX - startPointerX;
      const totalDy = Math.abs(endY - startPointerY);
      if (totalDx > 52 && totalDy < 95 && moveDistance > 55) {
        activePointerId = null;
        if (state.mode === "day") {
          dayPath = [];
          const idx = state.day.spaces.findIndex((s) => s.id === state.day.activeSpaceId);
          const nextSp = state.day.spaces[(idx + 1) % state.day.spaces.length];
          if (nextSp) {
            state.day.activeSpaceId = nextSp.id;
            saveState();
            playAsmrSound("tap");
            applyVisualTheme();
            renderTopHeader();
            syncCreaturesWithState();
            showToast(`Мир: ${nextSp.name} →`);
          }
        } else {
          const idx = state.night.worlds.findIndex((w) => w.id === state.night.activeWorldId);
          const nextW = state.night.worlds[(idx + 1) % state.night.worlds.length];
          if (nextW) {
            state.night.activeWorldId = nextW.id;
            saveState();
            playAsmrSound("tap");
            applyVisualTheme();
            renderTopHeader();
            syncCreaturesWithState();
            showToast(`Мир: «${nextW.habit}» →`);
          }
        }
        return;
      }
    }
    if (draggedCreature) {
      const c = draggedCreature;
      c.isDragging = false;
      draggedCreature = null;
      if (state.mode === "day" && dropTargetId && moveDistance >= 14) {
        const targetId = dropTargetId;
        dropTargetId = null;
        const space = getActiveDaySpace();
        const movingThought = findThoughtById(space.thoughts, c.id);
        const targetThought = findThoughtById(space.thoughts, targetId);
        if (movingThought && targetThought && movingThought.id !== targetThought.id) {
          removeThoughtById(space.thoughts, movingThought.id);
          Array.isArray(targetThought.children) || (targetThought.children = []);
          targetThought.children.push(movingThought);
          touchThought(targetThought);
          saveState();
          spawnSmokePuff(c.x, c.y, 8);
          playAsmrSound("spawn");
          syncCreaturesWithState();
          showToast(`Перенесено в «${targetThought.title}» ✦`);
        }
      } else if (moveDistance < 10) {
        dropTargetId = null;
        playAsmrSound("tap");
        state.mode === "day" ? openThoughtViewModal(c.id) : openImpViewModal(c.id);
      } else dropTargetId = null;
    }
    activePointerId = null;
  }
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);
  function applyVisualTheme() {
    const isNight = state.mode === "night";
    let theme = getCurrentWorldTheme();
    document.body.setAttribute("data-mode", state.mode);
    document.body.setAttribute("data-theme", theme);
    document.getElementById("sunIconSvg").style.display = isNight ? "none" : "block";
    document.getElementById("moonIconSvg").style.display = isNight ? "block" : "none";
    const edgeColor = getComputedStyle(document.body).getPropertyValue("--bg-grad-2").trim();
    document.body.dataset.pack = state.pack;
    updateBounds();
    document.documentElement.style.backgroundColor = edgeColor;
    document.body.style.backgroundColor = edgeColor;
    const metaTheme = document.getElementById("metaThemeColor");
    metaTheme && metaTheme.setAttribute("content", edgeColor);
  }
  function renderWorlds() {
    const strip = document.getElementById("spacesStrip");
    const prefixEl = document.getElementById("worldPrefix");
    const titleEl = document.getElementById("worldTitleText");
    const badgeEl = document.getElementById("worldCountBadge");
    const pencilEl = document.getElementById("worldEditPencil");
    strip.innerHTML = "";
    if (state.mode === "day") {
      prefixEl.style.display = "none";
      badgeEl.style.display = "none";
      pencilEl.style.display = "none";
      if (dayPath.length > 0) {
        const backBtn = document.createElement("button");
        backBtn.type = "button";
        backBtn.className = "glass-circle-btn";
        backBtn.innerHTML =
          '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>';
        backBtn.addEventListener("click", () => {
          dayPath.pop();
          playAsmrSound("tap");
          applyVisualTheme();
          renderTopHeader();
          syncCreaturesWithState();
        });
        strip.appendChild(backBtn);
        const currentId = dayPath[dayPath.length - 1];
        const th = findThoughtById(getActiveDaySpace().thoughts, currentId);
        titleEl.textContent = th && th.title ? th.title : "Внутренний мир";
      } else {
        const sp = getActiveDaySpace();
        state.day.spaces.forEach((item, index) => {
          const pill = document.createElement("button");
          pill.type = "button";
          pill.className = "space-pill" + (item.id === sp.id ? " active" : "");
          pill.textContent = String(index + 1);
          pill.addEventListener("click", () => {
            state.day.activeSpaceId = item.id;
            dayPath = [];
            saveState();
            playAsmrSound("tap");
            applyVisualTheme();
            renderTopHeader();
            syncCreaturesWithState();
          });
          strip.appendChild(pill);
        });
        const addPill = document.createElement("button");
        addPill.type = "button";
        addPill.className = "space-pill";
        addPill.textContent = "+";
        addPill.addEventListener("click", () => {
          const num = state.day.spaces.length + 1;
          const newSp = {
            id: `space_${Date.now()}`,
            name: `Пространство ${num}`,
            theme: state.day.theme || "morning",
            thoughts: [],
          };
          state.day.spaces.push(newSp);
          state.day.activeSpaceId = newSp.id;
          dayPath = [];
          saveState();
          playAsmrSound("spawn");
          applyVisualTheme();
          renderTopHeader();
          syncCreaturesWithState();
        });
        strip.appendChild(addPill);
        titleEl.textContent = sp.name;
        requestAnimationFrame(() => {
          const act = strip.querySelector(".space-pill.active");
          act &&
            act.scrollIntoView &&
            act.scrollIntoView({
              behavior: "smooth",
              inline: "center",
              block: "nearest",
            });
        });
      }
    } else {
      const w = getActiveNightWorld();
      prefixEl.style.display = "inline";
      badgeEl.style.display = "inline-block";
      pencilEl.style.display = "inline-flex";
      badgeEl.textContent = String(w.imps.length);
      titleEl.textContent = w.habit;
      state.night.worlds.forEach((item, index) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = "space-pill" + (item.id === w.id ? " active" : "");
        pill.textContent = String(index + 1);
        pill.addEventListener("click", () => {
          state.night.activeWorldId = item.id;
          saveState();
          playAsmrSound("tap");
          applyVisualTheme();
          renderTopHeader();
          syncCreaturesWithState();
          trySpawnTimedGift(false);
        });
        strip.appendChild(pill);
      });
      const addNightPill = document.createElement("button");
      addNightPill.type = "button";
      addNightPill.className = "space-pill";
      addNightPill.textContent = "+";
      addNightPill.addEventListener("click", () => openNightWorldModal("create"));
      strip.appendChild(addNightPill);
      requestAnimationFrame(() => {
        const act = strip.querySelector(".space-pill.active");
        act &&
          act.scrollIntoView &&
          act.scrollIntoView({
            behavior: "smooth",
            inline: "center",
            block: "nearest",
          });
      });
    }
  }
  document.getElementById("worldNamePill")?.addEventListener("click", () => {
    state.mode === "night" ? openNightWorldModal("rename") : openRenameDayModal();
  });
  document.getElementById("modeToggleBtn")?.addEventListener("click", () => {
    state.mode = state.mode === "day" ? "night" : "day";
    saveState();
    playAsmrSound("tap");
    applyLanguageUI();
    applyVisualTheme();
    renderTopHeader();
    syncCreaturesWithState();
    trySpawnTimedGift(false);
    if (state.mode === "night")
      try {
        localStorage.getItem(ONBOARD_NIGHT_KEY) || openOnboarding("night");
      } catch (e) {}
  });
  document.getElementById("mainPlusBtn")?.addEventListener("click", () => {
    if (state.mode === "day") openThoughtFormModal("create");
    else {
      const w = getActiveNightWorld();
      const imp = makeRandomImpData();
      w.imps.push(imp);
      state.night.historyLog.push({
        id: imp.id,
        worldId: w.id,
        habit: w.habit,
        stickerId: imp.stickerId,
        tint: imp.tint,
        packLabel: imp.packLabel || "",
        dateKey: getLocalDateKey(imp.createdAt),
        createdAt: imp.createdAt,
      });
      saveState();
      playAsmrSound("spawn");
      renderTopHeader();
      syncCreaturesWithState(imp.id);
    }
  });
  const thoughtFormModal = document.getElementById("thoughtFormModal");
  const customEmojiInput = document.getElementById("customEmojiInput");
  const thoughtTitleInput = document.getElementById("thoughtTitleInput");
  const thoughtNoteInput = document.getElementById("thoughtNoteInput");
  let selectedCatId = "nature";
  let selectedStickerId = "d_sprout";
  let selectedAuraId = "none";
  let editingThoughtId = null;
  let wardrobeTargetMode = "day";
  let initialEquippedAuraId = "none";
  const wardrobeModal = document.getElementById("wardrobeModal");
  function openWardrobeModal(mode) {
    wardrobeTargetMode = mode || "day";
    const grid = document.getElementById("wardrobeGrid");
    grid.innerHTML = "";
    const isEn = state.lang === "en";
    GIFT_ITEMS.filter((it) => !it.face || getGiftCount(it.id) > 0 || it.id === initialFace)
      .sort(
        (a, b) =>
          Number(!!b.face) - Number(!!a.face) || Number(getGiftCount(b.id) > 0) - Number(getGiftCount(a.id) > 0),
      )
      .forEach((item) => {
        const qty = getGiftCount(item.id);
        const isCurrentlyEquipped =
          item.id !== "none" && item.id === (item.face ? initialFace : initialEquippedAuraId);
        const available = item.id === "none" || qty > 0 || isCurrentlyEquipped;
        const card = document.createElement("div");
        card.className =
          "wardrobe-item-card" +
          ((item.face ? selectedFace : selectedAuraId) === item.id ? " active" : "") +
          (available ? "" : " locked");
        const title = isEn ? item.nameEn : item.nameRu;
        let badgeHtml = "";
        item.id !== "none" &&
          (badgeHtml =
            isCurrentlyEquipped && qty > 0
              ? `<div style="font-size:11px;font-weight:800;color:var(--accent-color);margin-top:3px;">${isEn ? `Equipped • +${qty} left` : `Надето • в запасе: ${qty} шт.`}</div>`
              : isCurrentlyEquipped
                ? `<div style="font-size:11px;font-weight:800;color:var(--accent-color);margin-top:3px;">${isEn ? "Equipped (1)" : "Надето сейчас"}</div>`
                : qty > 0
                  ? `<div style="font-size:11px;font-weight:800;color:var(--accent-color);margin-top:3px;">${isEn ? `In stock: ${qty}` : `В наличии: ${qty} шт.`}</div>`
                  : `<div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${isEn ? "0 left • Drops in 🎁" : "0 шт. • Выпадает в 🎁"}</div>`);
        const desc = available
          ? isEn
            ? item.descEn
            : item.descRu
          : isEn
            ? "Single-use gift item"
            : "Одноразовый подарок";
        card.innerHTML = `<div style="font-size:22px;margin-bottom:4px;">${available ? item.icon : "🔒"}</div><div style="font-size:13px;font-weight:800;margin-bottom:2px;">${title}</div><div style="font-size:11px;color:var(--text-muted);">${desc}</div>${badgeHtml}`;
        card.addEventListener("click", () => {
          if (!available) {
            showToast(
              isEn ? "0 in stock — catch a gift 🎁 on screen" : "Закончились — поймайте подарок 🎁 на экране",
            );
            return;
          }
          item.face ? (selectedFace = selectedFace === item.id ? "" : item.id) : (selectedAuraId = item.id);
          openWardrobeModal(wardrobeTargetMode);
          playAsmrSound("tap");
        });
        grid.appendChild(card);
      });
    wardrobeModal.classList.add("open");
  }
  function consumeAuraIfChanged(newAuraId) {
    if (!newAuraId || newAuraId === "none") return;
    if (newAuraId === initialEquippedAuraId) return;
    const curQty = getGiftCount(newAuraId);
    curQty > 0 && (state.gifts.inventory[newAuraId] = curQty - 1);
  }
  document
    .getElementById("closeWardrobeModal")
    ?.addEventListener("click", () => wardrobeModal.classList.remove("open"));
  document.getElementById("saveWardrobeBtn")?.addEventListener("click", () => {
    if (wardrobeTargetMode === "night" && viewingImpId) {
      const imp = getActiveNightWorld().imps.find((it) => it.id === viewingImpId);
      if (imp) {
        consumeAuraIfChanged(selectedAuraId);
        imp.aura = selectedAuraId;
        applyFace(imp);
        initialFace = selectedFace;
        initialEquippedAuraId = selectedAuraId;
        saveState();
        syncCreaturesWithState();
        if (selectedAuraId !== "none" || selectedFace) {
          renderAnyIconToElement(document.getElementById("viewImpIcon"), imp);
          showToast(state.lang === "en" ? "Saved" : "Сохранено");
        }
      }
    }
    wardrobeModal.classList.remove("open");
    playAsmrSound("tap");
  });
  document.getElementById("openThoughtWardrobeBtn")?.addEventListener("click", () => {
    triggerFirstButtonOnboarding("wardrobe", () => openWardrobeModal("day"));
  });
  document.getElementById("openImpWardrobeBtn")?.addEventListener("click", () => {
    if (!viewingImpId) return;
    triggerFirstButtonOnboarding("wardrobe", () => {
      const imp = getActiveNightWorld().imps.find((it) => it.id === viewingImpId);
      selectedAuraId = (imp && imp.aura) || "none";
      initialEquippedAuraId = selectedAuraId;
      initialFace = selectedFace = imp?.face || "";
      openWardrobeModal("night");
    });
  });
  function renderDayStickerPicker() {
    const tabsEl = document.getElementById("dayCatTabs");
    const gridEl = document.getElementById("dayStickerGrid");
    tabsEl.innerHTML = "";
    gridEl.innerHTML = "";
    const cats = getAvailableDayCategories();
    cats.some((c) => c.id === selectedCatId) || (selectedCatId = cats[0].id);
    cats.forEach((cat) => {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "cat-tab" + (cat.id === selectedCatId ? " active" : "");
      tab.textContent = cat.label;
      tab.addEventListener("click", () => {
        selectedCatId = cat.id;
        renderDayStickerPicker();
      });
      tabsEl.appendChild(tab);
    });
    const currentCat = cats.find((c) => c.id === selectedCatId) || cats[0];
    currentCat.stickers.forEach((st) => {
      const cell = document.createElement("button");
      cell.type = "button";
      const isSelected = !customEmojiInput.value.trim() && st.id === selectedStickerId;
      cell.className = "sticker-cell" + (isSelected ? " selected" : "");
      cell.innerHTML = st.svg;
      cell.addEventListener("click", () => {
        selectedFace = "";
        selectedStickerId = st.id;
        customEmojiInput.value = "";
        renderDayStickerPicker();
      });
      gridEl.appendChild(cell);
    });
  }
  customEmojiInput.addEventListener("input", () => {
    selectedFace = "";
    renderDayStickerPicker();
  });
  function prepareThought(mode, targetId) {
    initialFace = selectedFace = (targetId && findThoughtById(getActiveDaySpace().thoughts, targetId)?.face) || "";
    editingThoughtId = mode === "edit" ? targetId : null;
    const cats = getAvailableDayCategories();
    if (mode === "edit" && targetId) {
      const th = findThoughtById(getActiveDaySpace().thoughts, targetId);
      if (!th) return;
      touchThought(th);
      document.getElementById("thoughtFormHeading").textContent = "Изменить мысль";
      document.getElementById("saveThoughtBtn").textContent = "Сохранить";
      thoughtTitleInput.value = th.title || "";
      thoughtNoteInput.value = th.note || "";
      customEmojiInput.value = th.emoji || "";
      selectedStickerId = th.stickerId || ALL_DAY_STICKERS[0].id;
      selectedAuraId = th.aura || "none";
      initialEquippedAuraId = selectedAuraId;
      selectedCatId = cats[0].id;
      cats.forEach((c) => {
        c.stickers.some((s) => s.id === selectedStickerId) && (selectedCatId = c.id);
      });
    } else {
      document.getElementById("thoughtFormHeading").textContent = "Новая мысль";
      document.getElementById("saveThoughtBtn").textContent = "Поселить в тумане";
      thoughtTitleInput.value = "";
      thoughtNoteInput.value = "";
      customEmojiInput.value = "";
      selectedCatId = cats[0].id;
      selectedStickerId = cats[0].stickers[0].id;
      selectedAuraId = "none";
      initialEquippedAuraId = "none";
    }
    renderDayStickerPicker();
    thoughtFormModal.classList.add("open");
  }
  document
    .getElementById("closeThoughtFormModal")
    ?.addEventListener("click", () => thoughtFormModal.classList.remove("open"));
  thoughtFormModal.addEventListener("click", (e) => {
    e.target === thoughtFormModal && thoughtFormModal.classList.remove("open");
  });
  document.getElementById("saveThoughtBtn")?.addEventListener("click", () => {
    const title = thoughtTitleInput.value.trim() || "Тихая мысль";
    const note = thoughtNoteInput.value.trim();
    const emoji = customEmojiInput.value.trim();
    const now = Date.now();
    if (editingThoughtId) {
      const th = findThoughtById(getActiveDaySpace().thoughts, editingThoughtId);
      if (th) {
        th.title = title;
        th.note = note;
        th.emoji = emoji;
        consumeAuraIfChanged(selectedAuraId);
        applyFace(th);
        saveExtras(th);
        th.stickerId = selectedStickerId;
        th.aura = selectedAuraId;
        initialEquippedAuraId = selectedAuraId;
        touchThought(th);
      }
      saveState();
      thoughtFormModal.classList.remove("open");
      playAsmrSound("tap");
      renderTopHeader();
      syncCreaturesWithState();
    } else {
      const newThought = {
        id: `th_${now}_${Math.random().toString(36).slice(2, 6)}`,
        stickerId: selectedStickerId,
        aura: selectedAuraId,
        emoji: emoji,
        title: title,
        note: note,
        createdAt: now,
        lastInteractedAt: now,
        children: [],
      };
      consumeAuraIfChanged(selectedAuraId);
      applyFace(newThought);
      saveExtras(newThought);
      getCurrentDayThoughtList().push(newThought);
      saveState();
      thoughtFormModal.classList.remove("open");
      playAsmrSound("spawn");
      syncCreaturesWithState(newThought.id);
    }
  });
  const thoughtViewModal = document.getElementById("thoughtViewModal");
  const dissolveThoughtBtn = document.getElementById("dissolveThoughtBtn");
  let viewingThoughtId = null;
  let confirmDissolveThought = false;
  let confirmThoughtTimer = null;
  function resetThoughtDeleteConfirm() {
    confirmDissolveThought = false;
    clearTimeout(confirmThoughtTimer);
    dissolveThoughtBtn.textContent = "Развеять";
    dissolveThoughtBtn.classList.remove("confirming");
  }
  function showThought(id) {
    const th = findThoughtById(getActiveDaySpace().thoughts, id);
    if (!th) return;
    const prevAge = getThoughtAgeStage(th);
    touchThought(th);
    saveState();
    viewingThoughtId = th.id;
    resetThoughtDeleteConfirm();
    renderAnyIconToElement(document.getElementById("viewThoughtIcon"), th);
    document.getElementById("viewThoughtTitle").textContent = th.title || "Без названия";
    const ageEl = document.getElementById("viewThoughtAge");
    if (prevAge >= 2) {
      ageEl.textContent = "Мудрая мысль • скучала с бородкой";
      ageEl.style.display = "inline-block";
    } else if (prevAge === 1) {
      ageEl.textContent = "Отрастила усики без внимания";
      ageEl.style.display = "inline-block";
    } else ageEl.style.display = "none";
    const noteEl = document.getElementById("viewThoughtNote");
    const normalActionsRow = document.getElementById("thoughtNormalActionsRow");
    noteEl.classList.remove("blurred-secret");
    if (th.note && th.note.trim()) {
      noteEl.textContent = th.note.trim();
      noteEl.style.display = "block";
    } else noteEl.style.display = "none";
    normalActionsRow && (normalActionsRow.style.display = "grid");
    thoughtViewModal.classList.add("open");
  }
  document
    .getElementById("closeThoughtViewModal")
    ?.addEventListener("click", () => thoughtViewModal.classList.remove("open"));
  thoughtViewModal.addEventListener("click", (e) => {
    e.target === thoughtViewModal && thoughtViewModal.classList.remove("open");
  });
  document.getElementById("enterWorldBtn")?.addEventListener("click", () => {
    if (!viewingThoughtId) return;
    dayPath.push(viewingThoughtId);
    thoughtViewModal.classList.remove("open");
    playAsmrSound("tap");
    applyLanguageUI();
    applyVisualTheme();
    renderTopHeader();
    syncCreaturesWithState();
    trySpawnTimedGift(false);
  });
  document.getElementById("editThoughtBtn")?.addEventListener("click", () => {
    if (!viewingThoughtId) return;
    const id = viewingThoughtId;
    thoughtViewModal.classList.remove("open");
    openThoughtFormModal("edit", id);
  });
  dissolveThoughtBtn.addEventListener("click", () => {
    if (!viewingThoughtId) return;
    if (!confirmDissolveThought) {
      confirmDissolveThought = true;
      dissolveThoughtBtn.textContent = "Точно?";
      dissolveThoughtBtn.classList.add("confirming");
      clearTimeout(confirmThoughtTimer);
      confirmThoughtTimer = setTimeout(resetThoughtDeleteConfirm, 3e3);
      return;
    }
    const space = getActiveDaySpace();
    const th = findThoughtById(space.thoughts, viewingThoughtId);
    th &&
      (lastDeletedBackup = {
        mode: "day",
        spaceId: space.id,
        path: [...dayPath],
        item: JSON.parse(JSON.stringify(th)),
      });
    const c = creatures.find((item) => item.id === viewingThoughtId);
    c && spawnSmokePuff(c.x, c.y, 10);
    removeThoughtById(space.thoughts, viewingThoughtId);
    saveState();
    thoughtViewModal.classList.remove("open");
    playAsmrSound("dissolve");
    syncCreaturesWithState();
    showToast("Мысль развеяна", true);
  });
  const nightWorldModal = document.getElementById("nightWorldModal");
  const nightHabitInput = document.getElementById("nightHabitInput");
  let nightModalMode = "create";
  function renderNightHabitChips() {
    const wrap = document.getElementById("nightHabitChips");
    let base = ["тревожусь", "откладываю дела", "трачу импульсивно", "залипаю в телефон", "ем сладкое на стрессе"];
    wrap.innerHTML = base.map((h) => `<span class="habit-chip" data-habit="${h}">${h}</span>`).join("");
    wrap.querySelectorAll(".habit-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        nightHabitInput.value = chip.getAttribute("data-habit") || "";
      });
    });
  }
  function openNightWorldModal(mode = "create") {
    nightModalMode = mode;
    renderNightHabitChips();
    if (nightModalMode === "rename") {
      document.getElementById("nightWorldModalTitle").textContent = "Изменить привычку";
      nightHabitInput.value = getActiveNightWorld().habit;
    } else {
      document.getElementById("nightWorldModalTitle").textContent = "Новый мир привычки";
      nightHabitInput.value = "";
    }
    nightWorldModal.classList.add("open");
  }
  document
    .getElementById("closeNightWorldModal")
    ?.addEventListener("click", () => nightWorldModal.classList.remove("open"));
  nightWorldModal.addEventListener("click", (e) => {
    e.target === nightWorldModal && nightWorldModal.classList.remove("open");
  });
  document.getElementById("saveNightWorldBtn")?.addEventListener("click", () => {
    const habit = nightHabitInput.value.trim() || "тревожусь";
    if (nightModalMode === "rename") getActiveNightWorld().habit = habit;
    else {
      const nw = {
        id: `nworld_${Date.now()}`,
        habit: habit,
        imps: [],
      };
      state.night.worlds.push(nw);
      state.night.activeWorldId = nw.id;
    }
    saveState();
    nightWorldModal.classList.remove("open");
    playAsmrSound("spawn");
    renderTopHeader();
    syncCreaturesWithState();
  });
  const impViewModal = document.getElementById("impViewModal");
  const dissolveImpBtn = document.getElementById("dissolveImpBtn");
  let viewingImpId = null;
  let confirmDissolveImp = false;
  let confirmImpTimer = null;
  function resetImpDeleteConfirm() {
    confirmDissolveImp = false;
    clearTimeout(confirmImpTimer);
    dissolveImpBtn.textContent = "Развеять";
    dissolveImpBtn.classList.remove("confirming");
  }
  function showImp(impId) {
    const imp = getActiveNightWorld().imps.find((item) => item.id === impId);
    if (!imp) return;
    viewingImpId = imp.id;
    resetImpDeleteConfirm();
    renderAnyIconToElement(document.getElementById("viewImpIcon"), imp);
    const impNormalRow = document.getElementById("impNormalActionsRow");
    const label = imp.packLabel;
    const prefix = label ? `${label} • ` : "";
    document.getElementById("viewImpTime").textContent = prefix + formatBirthTime(imp.createdAt);
    impNormalRow && (impNormalRow.style.display = "flex");
    impViewModal.classList.add("open");
  }
  document
    .getElementById("closeImpViewModal")
    ?.addEventListener("click", () => impViewModal.classList.remove("open"));
  impViewModal.addEventListener("click", (e) => {
    e.target === impViewModal && impViewModal.classList.remove("open");
  });
  dissolveImpBtn.addEventListener("click", () => {
    if (!viewingImpId) return;
    if (!confirmDissolveImp) {
      confirmDissolveImp = true;
      dissolveImpBtn.textContent = "Точно развеять?";
      dissolveImpBtn.classList.add("confirming");
      clearTimeout(confirmImpTimer);
      confirmImpTimer = setTimeout(resetImpDeleteConfirm, 3e3);
      return;
    }
    const w = getActiveNightWorld();
    const impObj = w.imps.find((item) => item.id === viewingImpId);
    const histObj = state.night.historyLog.find((h) => h.id === viewingImpId);
    impObj &&
      (lastDeletedBackup = {
        mode: "night",
        worldId: w.id,
        item: JSON.parse(JSON.stringify(impObj)),
        historyItem: histObj ? JSON.parse(JSON.stringify(histObj)) : null,
      });
    const c = creatures.find((item) => item.id === viewingImpId);
    c && spawnSmokePuff(c.x, c.y, 10, c.tint);
    w.imps = w.imps.filter((item) => item.id !== viewingImpId);
    state.night.historyLog = state.night.historyLog.filter((h) => h.id !== viewingImpId);
    saveState();
    impViewModal.classList.remove("open");
    playAsmrSound("dissolve");
    renderTopHeader();
    syncCreaturesWithState();
    showToast("Шалость развеяна", true);
  });
  const renameDayModal = document.getElementById("renameDayModal");
  const renameDayInput = document.getElementById("renameDayInput");
  function openRenameDayModal() {
    if (dayPath.length > 0) {
      const th = findThoughtById(getActiveDaySpace().thoughts, dayPath[dayPath.length - 1]);
      renameDayInput.value = th ? th.title : "";
    } else renameDayInput.value = getActiveDaySpace().name;
    renameDayModal.classList.add("open");
  }
  document
    .getElementById("closeRenameDayModal")
    ?.addEventListener("click", () => renameDayModal.classList.remove("open"));
  renameDayModal.addEventListener("click", (e) => {
    e.target === renameDayModal && renameDayModal.classList.remove("open");
  });
  document.getElementById("saveRenameDayBtn")?.addEventListener("click", () => {
    const val = renameDayInput.value.trim();
    if (val) {
      if (dayPath.length > 0) {
        const th = findThoughtById(getActiveDaySpace().thoughts, dayPath[dayPath.length - 1]);
        th && (th.title = val);
      } else getActiveDaySpace().name = val;
      saveState();
      renderTopHeader();
    }
    renameDayModal.classList.remove("open");
  });
  const settingsModal = document.getElementById("settingsModal");
  const shopModal = document.getElementById("shopModal");
  document.getElementById("openShopCircleBtn")?.addEventListener("click", () => {
    triggerFirstButtonOnboarding("shop", () => {
      renderShopUI();
      applyLanguageUI();
      playAsmrSound("tap");
      shopModal.classList.add("open");
    });
  });
  document.getElementById("closeShopModal")?.addEventListener("click", () => shopModal.classList.remove("open"));
  shopModal.addEventListener("click", (e) => {
    e.target === shopModal && shopModal.classList.remove("open");
  });
  document.getElementById("openSettingsBtn")?.addEventListener("click", () => {
    triggerFirstButtonOnboarding("settings", () => {
      document.getElementById("newDaySection").style.display = state.mode === "night" ? "block" : "none";
      document.getElementById("newDayConfirmRow").style.display = "none";
      document.getElementById("soundTogglePill").classList.toggle("on", state.soundEnabled);
      renderThemeCardsInSettings();
      renderOwnedPacksInSettings();
      applyLanguageUI();
      settingsModal.classList.add("open");
    });
  });
  document
    .getElementById("closeSettingsModal")
    ?.addEventListener("click", () => settingsModal.classList.remove("open"));
  settingsModal.addEventListener("click", (e) => {
    e.target === settingsModal && settingsModal.classList.remove("open");
  });
  document.getElementById("soundToggleRow")?.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    saveState();
    document.getElementById("soundTogglePill").classList.toggle("on", state.soundEnabled);
    state.soundEnabled && playAsmrSound("tap");
  });
  document.getElementById("renameCurrentSpaceBtn")?.addEventListener("click", () => {
    settingsModal.classList.remove("open");
    state.mode === "night" ? openNightWorldModal("rename") : openRenameDayModal();
  });
  document.getElementById("deleteCurrentSpaceBtn")?.addEventListener("click", () => {
    if (state.mode === "night") {
      if (state.night.worlds.length <= 1) {
        showToast("Нельзя удалить единственный мир");
        return;
      }
      const curNightId = getActiveNightWorld().id;
      state.night.worlds = state.night.worlds.filter((w) => w.id !== curNightId);
      state.night.activeWorldId = state.night.worlds[0].id;
    } else if (dayPath.length > 0) {
      const targetId = dayPath.pop();
      removeThoughtById(getActiveDaySpace().thoughts, targetId);
    } else {
      if (state.day.spaces.length <= 1) {
        showToast("Нельзя удалить единственное пространство");
        return;
      }
      const curDayId = getActiveDaySpace().id;
      state.day.spaces = state.day.spaces.filter((s) => s.id !== curDayId);
      state.day.activeSpaceId = state.day.spaces[0].id;
    }
    saveState();
    settingsModal.classList.remove("open");
    playAsmrSound("dissolve");
    renderTopHeader();
    syncCreaturesWithState();
  });
  document.getElementById("newDayBtn")?.addEventListener("click", () => {
    const row = document.getElementById("newDayConfirmRow");
    row.style.display = row.style.display === "none" ? "grid" : "none";
  });
  function resetNewDay(allWorlds) {
    creatures.forEach((c) => {
      spawnSmokePuff(c.x, c.y, 8, c.tint);
      spawnSparkle(c.x, c.y, 4, c.tint);
    });
    allWorlds
      ? state.night.worlds.forEach((w) => {
          w.imps = [];
        })
      : (getActiveNightWorld().imps = []);
    saveState();
    settingsModal.classList.remove("open");
    playAsmrSound("dissolve");
    renderTopHeader();
    syncCreaturesWithState();
    showToast("Новый день начался ✦");
  }
  document.getElementById("newDayCurrentBtn")?.addEventListener("click", () => resetNewDay(false));
  document.getElementById("newDayAllBtn")?.addEventListener("click", () => resetNewDay(true));
  const calendarModal = document.getElementById("calendarModal");
  let selectedCalDateKey = getLocalDateKey();
  function getCurrentWeekDays() {
    const now = new Date();
    const jsDay = now.getDay();
    const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + mondayOffset);
    const names = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
    return Array.from(
      {
        length: 7,
      },
      (_, i) => {
        const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
        return {
          dateKey: getLocalDateKey(d.getTime()),
          name: names[i],
          num: d.getDate(),
        };
      },
    );
  }
  function renderWeek() {
    const weekDays = getCurrentWeekDays();
    const weekKeys = new Set(weekDays.map((d) => d.dateKey));
    weekKeys.has(selectedCalDateKey) || (selectedCalDateKey = getLocalDateKey());
    const weekLogs = (state.night.historyLog || []).filter((item) => weekKeys.has(item.dateKey));
    const strip = document.getElementById("weekStrip");
    strip.innerHTML = "";
    weekDays.forEach((day) => {
      const count = weekLogs.filter((c) => c.dateKey === day.dateKey).length;
      const cell = document.createElement("div");
      cell.className =
        "day-cell" + (day.dateKey === selectedCalDateKey ? " selected" : "") + (count > 0 ? " has-items" : "");
      cell.innerHTML = `<span class="day-cell-name">${day.name}</span><span class="day-cell-num">${day.num}</span><span class="day-cell-dot"></span>`;
      cell.addEventListener("click", () => {
        selectedCalDateKey = day.dateKey;
        renderCalendarModal();
      });
      strip.appendChild(cell);
    });
    const selectedDayObj = weekDays.find((d) => d.dateKey === selectedCalDateKey) || weekDays[0];
    const todayKey = getLocalDateKey();
    document.getElementById("calDayLabel").textContent =
      selectedDayObj.dateKey === todayKey
        ? `Сегодня (${selectedDayObj.name}, ${selectedDayObj.num})`
        : `${selectedDayObj.name}, ${selectedDayObj.num}`;
    document.getElementById("calWeekTotal").textContent = `За неделю: ${weekLogs.length}`;
    const dayLogs = weekLogs.filter((item) => item.dateKey === selectedCalDateKey);
    const container = document.getElementById("calWorldsContainer");
    container.innerHTML = "";
    state.night.worlds.forEach((w) => {
      const items = dayLogs.filter((log) => log.worldId === w.id);
      const group = document.createElement("div");
      group.className = "cal-world-group";
      let chipsHtml = "";
      if (items.length === 0)
        chipsHtml = '<div style="font-size: 12px; color: var(--text-muted);">Тихий день — шалостей не было</div>';
      else {
        const chips = items.map((it) => {
          const svg =
            NIGHT_STICKER_MAP.get(it.stickerId) || DAY_STICKER_MAP.get(it.stickerId) || NIGHT_STICKERS[0].svg;
          const dtObj = new Date(it.createdAt);
          const tm = `${String(dtObj.getHours()).padStart(2, "0")}:${String(dtObj.getMinutes()).padStart(2, "0")}`;
          return `<span class="cal-imp-chip">${svg}<span>${tm}</span></span>`;
        });
        chipsHtml = `<div class="cal-imps-row">${chips.join("")}</div>`;
      }
      group.innerHTML = `<div class="cal-world-head"><span>Каждый раз когда я <strong>${escapeText(w.habit)}</strong></span><span class="world-count-badge">${items.length}</span></div>${chipsHtml}`;
      container.appendChild(group);
    });
  }
  document.getElementById("openCalendarBtn")?.addEventListener("click", () => {
    settingsModal.classList.remove("open");
    selectedCalDateKey = getLocalDateKey();
    renderCalendarModal();
    calendarModal.classList.add("open");
  });
  document
    .getElementById("closeCalendarModal")
    ?.addEventListener("click", () => calendarModal.classList.remove("open"));
  calendarModal.addEventListener("click", (e) => {
    e.target === calendarModal && calendarModal.classList.remove("open");
  });
  const onboardModal = document.getElementById("onboardModal");
  let activeOnboardType = "day";
  let pendingButtonCallback = null;
  const BUTTON_ONBOARDINGS = {
    settings: {
      icon: "⚙️",
      badgeRu: "Настройки мира",
      badgeEn: "World Settings",
      titleRu: "Стиль каждого мира и звук",
      titleEn: "Per-World Style & Sound",
      descRu:
        "Включай «Стиль на каждый мир отдельно», чтобы задавать свой оттенок тумана каждому пространству, управляй наборами, языком и звуками АСМР.",
      descEn:
        "Enable «Style per world separately» to give each space its own mist theme, manage owned packs, language, and ASMR sounds.",
    },
    wardrobe: {
      icon: "🧥",
      badgeRu: "Гардероб подарков",
      badgeEn: "Gift Wardrobe",
      titleRu: "Штучные эффекты и ауры",
      titleEn: "Single-Use Auras & Frames",
      descRu:
        "Пойманные в тумане подарки 🎁 дают по 1 заряду эффекта (золотая идея, живое пламя, шлейф и др.). Назначь эффект осознанно — при развеивании он сгорает.",
      descEn:
        "Gifts 🎁 caught in the mist grant 1 charge of an effect. Equip wisely — dissolving or replacing consumes it.",
    },
    modeToggle: {
      icon: "🌓",
      badgeRu: "День и Ночь",
      badgeEn: "Day & Night",
      titleRu: "Два режима тумана",
      titleEn: "Two Modes of Mist",
      descRu:
        "Солнце и луна переключают мир: Днём живут твои мысли, идеи и вложенные миры, а Ночью — трекер привычек и шалостей.",
      descEn: "Switch between Day (your thoughts, ideas & nested worlds) and Night (habit & mischief tracker).",
    },
    plusBtn: {
      icon: "✨",
      badgeRu: "Создать в тумане",
      badgeEn: "Create in Mist",
      titleRu: "Новая мысль или шалость",
      titleEn: "New Thought or Mischief",
      descRu: "Нажми «+», чтобы поселить новую мысль со стикером в Дневном мире или отметить шалость в Ночном.",
      descEn: "Tap «+» to release a new thought in Day mode or log a little imp in Night mode.",
    },
  };
  function triggerFirstButtonOnboarding(btnKey, proceedFn) {
    const storageKey = `mysli_v09_btn_seen_${btnKey}`;
    let seen = false;
    try {
      seen = !!localStorage.getItem(storageKey);
    } catch (e) {}
    if (seen || !BUTTON_ONBOARDINGS[btnKey]) {
      proceedFn && proceedFn();
      return;
    }
    try {
      localStorage.setItem(storageKey, "1");
    } catch (e) {}
    pendingButtonCallback = proceedFn || null;
    openOnboarding("btn_" + btnKey);
  }
  function openOnboarding(type) {
    activeOnboardType = type || state.mode;
    const visual = document.getElementById("onboardVisual");
    const badge = document.getElementById("onboardBadge");
    const title = document.getElementById("onboardTitle");
    const desc = document.getElementById("onboardDesc");
    const btn = document.getElementById("onboardNextBtn");
    const isEn = state.lang === "en";
    if (activeOnboardType.startsWith("btn_")) {
      const key = activeOnboardType.slice(4);
      const info = BUTTON_ONBOARDINGS[key];
      visual.innerHTML = `<span style="font-size: 38px;">${info.icon}</span>`;
      badge.textContent = isEn ? info.badgeEn : info.badgeRu;
      title.textContent = isEn ? info.titleEn : info.titleRu;
      desc.textContent = isEn ? info.descEn : info.descRu;
      btn.textContent = isEn ? "Continue" : "Продолжить";
      onboardModal.classList.add("open");
      return;
    }
    if (activeOnboardType === "day") {
      visual.innerHTML =
        '<svg width="46" height="46" viewBox="0 0 40 40"><path d="M20 31 V17" stroke="#6aa374" stroke-width="2.4" stroke-linecap="round"/><path d="M20 20 C13 19, 11 13, 17 11 C20 10, 20 16, 20 20 Z" fill="#8fd19e"/><path d="M20 17 C27 16, 29 10, 23 8 C20 7, 20 13, 20 17 Z" fill="#a8e3b5"/><ellipse cx="20" cy="31" rx="6" ry="2.5" fill="#d4c3ae"/></svg>';
      badge.textContent = isEn ? "Day Mode • Thoughts" : "День • Мысли";
      title.textContent = isEn ? "Everything is simple in Day World" : "Всё просто в Дневном мире";
      desc.textContent = isEn
        ? "Created a thought → assigned a sticker (its personality) → released it into the mist. Pet thoughts so they don’t grow whiskers, drag one into another to create inner worlds, and swipe right from the left edge to return."
        : "Создал мысль → назначил смайлик (это её индивидуальность) → отпустил в туман. Гладь мысли, чтобы у них не росли усики, перетаскивай одну в другую для создания миров и свайпай слева направо для возврата.";
      btn.textContent = isEn ? "Into the mist" : "Отпустить в туман";
    } else {
      visual.innerHTML =
        '<svg width="46" height="46" viewBox="0 0 40 40"><path d="M12 13 Q7 6 5 9 Q6 14 10 17 Z" fill="#d89bc2"/><path d="M28 13 Q33 6 35 9 Q34 14 30 17 Z" fill="#d89bc2"/><circle cx="20" cy="22" r="12" fill="#2a324b" stroke="#d89bc2" stroke-width="1.6"/><circle cx="16" cy="22" r="1.6" fill="#fff"/><circle cx="24" cy="22" r="1.6" fill="#fff"/><path d="M17.5 25 Q20 27.5 22.5 25" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>';
      badge.textContent = isEn ? "Night Mode • Mischief" : "Ночь • Шалости";
      title.textContent = isEn ? "Night World of Mischief" : "Ночной мир шалостей";
      desc.textContent = isEn
        ? "Created a bad habit space → slipped up & tapped plus → a little imp settled in your world. Start a new day in Settings each morning and track stats in Calendar."
        : "Создал пространство вредной привычки → согрешил — нажал плюсик → в мире поселилась шалость. Утром жми «✦ Начать новый день», а историю смотри в «📅 Календаре».";
      btn.textContent = isEn ? "Got it" : "Понятно";
    }
    onboardModal.classList.add("open");
  }
  document.getElementById("onboardNextBtn")?.addEventListener("click", () => {
    onboardModal.classList.remove("open");
    try {
      activeOnboardType === "day"
        ? localStorage.setItem(ONBOARD_DAY_KEY, "1")
        : activeOnboardType === "night" && localStorage.setItem(ONBOARD_NIGHT_KEY, "1");
    } catch (e) {}
    playAsmrSound("spawn");
    if (pendingButtonCallback) {
      const cb = pendingButtonCallback;
      pendingButtonCallback = null;
      setTimeout(cb, 120);
    }
  });
  document.getElementById("openHelpCircleBtn")?.addEventListener("click", () => {
    playAsmrSound("tap");
    openOnboarding(state.mode);
  });
  function copyTextToClipboard(text, successMsg) {
    if (!text) return;
    navigator.clipboard && navigator.clipboard.writeText
      ? navigator.clipboard
          .writeText(text)
          .then(() => {
            showToast(successMsg || "Скопировано в буфер обмена 📋");
          })
          .catch(() => {
            fallbackCopy(text, successMsg);
          })
      : fallbackCopy(text, successMsg);
  }
  function fallbackCopy(text, successMsg) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(successMsg || "Скопировано в буфер обмена 📋");
    } catch (e) {
      showToast("Не удалось скопировать");
    }
  }
  function collectAllThoughtsFlat(list, acc = []) {
    if (!Array.isArray(list)) return acc;
    for (const item of list) {
      acc.push(item);
      Array.isArray(item.children) && item.children.length && collectAllThoughtsFlat(item.children, acc);
    }
    return acc;
  }
  function buildAllNotesAndImpsExportText() {
    const lines = [];
    lines.push("=== МЫСЛИ (ДЕНЬ) ===");
    let tCount = 0;
    (state.day.spaces || []).forEach((sp) => {
      const flat = collectAllThoughtsFlat(sp.thoughts || []);
      if (flat.length) {
        lines.push(`Пространство: ${sp.name}`);
        flat.forEach((th) => {
          tCount++;
          lines.push(`• ${th.title || "Без названия"}${th.note ? ": " + th.note.trim() : ""}`);
        });
      }
    });
    tCount || lines.push("(пока пусто)");
    lines.push("");
    lines.push("=== ШАЛОСТИ (НОЧЬ) ===");
    let iCount = 0;
    (state.night.worlds || []).forEach((w) => {
      const imps = Array.isArray(w.imps) ? w.imps : [];
      if (imps.length) {
        lines.push(`Мир: Каждый раз когда я ${w.habit}`);
        imps.forEach((imp) => {
          iCount++;
          const tm = imp.createdAt ? formatBirthTime(imp.createdAt) : "";
          lines.push(`• ${imp.packLabel || imp.stickerId || "Шалость"} (${tm})`);
        });
      }
    });
    iCount || lines.push("(пока пусто)");
    return lines.join("\n");
  }
  document.getElementById("copyThoughtBtn")?.addEventListener("click", () => {
    if (!viewingThoughtId) return;
    const th = findThoughtById(getActiveDaySpace().thoughts, viewingThoughtId);
    if (!th) return;
    const txt =
      th.note && th.note.trim() ? `${th.title || "Без названия"}\n${th.note.trim()}` : th.title || "Без названия";
    copyTextToClipboard(txt, "Мысль скопирована 📋");
    playAsmrSound("tap");
  });
  document.getElementById("copyAllNotesBtn")?.addEventListener("click", () => {
    const fullText = buildAllNotesAndImpsExportText();
    copyTextToClipboard(fullText, "Все мысли и шалости скопированы 📋");
    playAsmrSound("tap");
  });
  const thoughtRelationModal = document.getElementById("thoughtRelationModal");
  let relationSourceId = null;
  function getThoughtRelationKind(sourceThought, targetId) {
    if (!sourceThought || !targetId) return "none";
    if (Array.isArray(sourceThought.relatedIds) && sourceThought.relatedIds.includes(targetId)) return "related";
    if (Array.isArray(sourceThought.oppositeIds) && sourceThought.oppositeIds.includes(targetId))
      return "opposite";
    return "none";
  }
  function setThoughtRelationKind(sourceThought, targetId, kind) {
    if (!sourceThought || !targetId || sourceThought.id === targetId) return;
    Array.isArray(sourceThought.relatedIds) || (sourceThought.relatedIds = []);
    Array.isArray(sourceThought.oppositeIds) || (sourceThought.oppositeIds = []);
    sourceThought.relatedIds = sourceThought.relatedIds.filter((id) => id !== targetId);
    sourceThought.oppositeIds = sourceThought.oppositeIds.filter((id) => id !== targetId);
    kind === "related"
      ? sourceThought.relatedIds.push(targetId)
      : kind === "opposite" && sourceThought.oppositeIds.push(targetId);
  }
  function openThoughtRelationModal(sourceId) {
    const sp = getActiveDaySpace();
    const src = findThoughtById(sp.thoughts, sourceId);
    if (!src) return;
    relationSourceId = sourceId;
    document.getElementById("relationSourceInfo").textContent = `Мысль: ${src.title || "Без названия"}`;
    const listEl = document.getElementById("thoughtRelationList");
    listEl.innerHTML = "";
    const peers = getCurrentDayThoughtList().filter((item) => item.id !== sourceId);
    if (peers.length === 0)
      listEl.innerHTML =
        '<div style="text-align:center;padding:16px;font-size:13px;color:var(--text-muted);">В этом уровне пока нет других мыслей для связей</div>';
    else {
      peers.forEach((peer) => {
        const curKind = getThoughtRelationKind(src, peer.id);
        const row = document.createElement("div");
        row.className = "relation-card";
        row.style.flexDirection = "column";
        row.style.alignItems = "stretch";
        row.style.gap = "8px";
        row.innerHTML = `  \n <div style="font-size:14px;font-weight:800;">${escapeText(peer.title || "Без названия")}</div>  \n <div class="btn-row-3" style="margin-top:0;">  \n <button type="button" class="${curKind === "related" ? "primary-btn" : "soft-btn"}" style="padding:7px 8px;font-size:12px;" data-rel-set="related" data-peer-id="${peer.id}">♥ Связанная</button>  \n <button type="button" class="${curKind === "opposite" ? "primary-btn" : "soft-btn"}" style="padding:7px 8px;font-size:12px;" data-rel-set="opposite" data-peer-id="${peer.id}">⚡ Антипод</button>  \n <button type="button" class="soft-btn" style="padding:7px 8px;font-size:12px;" data-rel-set="none" data-peer-id="${peer.id}">✕ Нет</button>  \n </div>  \n `;
        listEl.appendChild(row);
      });
      listEl.querySelectorAll("[data-rel-set]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const kind = btn.getAttribute("data-rel-set");
          const peerId = btn.getAttribute("data-peer-id");
          const peer = findThoughtById(sp.thoughts, peerId);
          setThoughtRelationKind(src, peerId, kind);
          peer && setThoughtRelationKind(peer, src.id, kind);
          saveState();
          playAsmrSound("tap");
          openThoughtRelationModal(sourceId);
          showToast(
            kind === "related" ? "Назначена связь ♥" : kind === "opposite" ? "Назначен антипод ⚡" : "Связь снята",
          );
        });
      });
    }
    thoughtRelationModal.classList.add("open");
  }
  document.getElementById("openThoughtRelationBtn")?.addEventListener("click", () => {
    if (!viewingThoughtId) return;
    const id = viewingThoughtId;
    thoughtViewModal.classList.remove("open");
    openThoughtRelationModal(id);
  });
  document
    .getElementById("closeThoughtRelationModal")
    ?.addEventListener("click", () => thoughtRelationModal.classList.remove("open"));
  thoughtRelationModal.addEventListener("click", (e) => {
    e.target === thoughtRelationModal && thoughtRelationModal.classList.remove("open");
  });
  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateBounds();
  }
  window.addEventListener("resize", resizeCanvas);
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1e3);
    lastTime = now;
    updateSimulation(dt);
    renderScene();
    requestAnimationFrame(loop);
  }
  function applyLanguageUI() {
    const isEn = state.lang === "en";
    document.getElementById("langRuBtn").classList.toggle("active", !isEn);
    document.getElementById("langEnBtn").classList.toggle("active", isEn);
    document.getElementById("worldPrefix").textContent = isEn ? "Every time I" : "Каждый раз когда я";
    document.getElementById("settingsModalTitle").textContent = isEn ? "Settings" : "Настройки";
    document.getElementById("shopModalTitle").textContent = isEn ? "Collections" : "Оформление";
    document.getElementById("enterWorldBtn").textContent = isEn ? "Enter world" : "Войти в мир";
    document.getElementById("editThoughtBtn").textContent = isEn ? "Edit" : "Изменить";
    document.getElementById("dissolveThoughtBtn").textContent = isEn ? "Dissolve" : "Развеять";
    document.getElementById("perWorldThemeLabel").textContent = isEn
      ? "Style per world separately"
      : "Стиль на каждый мир отдельно";
    document.getElementById("themeSectionLabel").textContent = isEn
      ? "Mist Background & Style"
      : "Фон и стиль тумана";
    document.getElementById("ownedPacksLabel").textContent = isEn ? "Collections" : "Наборы";
    document.getElementById("soundLabel").textContent = isEn ? "ASMR Sounds" : "Звуки АСМР";
    document.getElementById("langSectionLabel").textContent = isEn ? "Language / Язык" : "Язык / Language";
    document.getElementById("spaceManageLabel").textContent = isEn
      ? "Space Management"
      : "Управление пространством";
    document.getElementById("renameCurrentSpaceBtn").textContent = isEn ? "Rename" : "Переименовать";
    document.getElementById("deleteCurrentSpaceBtn").textContent = isEn ? "Delete world" : "Удалить мир";
    document.getElementById("newDayBtnLabel").textContent = isEn ? "Start a new day" : "Начать новый день";
    document.getElementById("calendarBtnLabel").textContent = isEn ? "Calendar" : "Календарь";
    document.getElementById("perWorldThemePill").classList.toggle("on", !!state.perWorldTheme);
  }
  document.getElementById("langRuBtn")?.addEventListener("click", () => {
    state.lang = "ru";
    saveState();
    applyLanguageUI();
    renderThemeCardsInSettings();
    renderOwnedPacksInSettings();
    playAsmrSound("tap");
  });
  document.getElementById("langEnBtn")?.addEventListener("click", () => {
    state.lang = "en";
    saveState();
    applyLanguageUI();
    renderThemeCardsInSettings();
    renderOwnedPacksInSettings();
    playAsmrSound("tap");
  });
  document.getElementById("perWorldThemeRow")?.addEventListener("click", () => {
    state.perWorldTheme = !state.perWorldTheme;
    saveState();
    applyLanguageUI();
    applyVisualTheme();
    renderThemeCardsInSettings();
    playAsmrSound("tap");
  });
  function bootApp() {
    if (window.__mysliBooted) return;
    window.__mysliBooted = true;
    try {
      initOffline();
      generateAppIcons();
      resizeCanvas();
      initAtmosphere();
      applyLanguageUI();
      applyVisualTheme();
      renderTopHeader();
      syncCreaturesWithState();
      placeHints();
      trySpawnTimedGift(false);
      requestAnimationFrame(loop);
    } catch (err) {
      console.error("Boot error:", err);
      const t = document.getElementById("toastPill");
      if (t) {
        t.textContent = "Ошибка запуска: " + (err && err.message ? err.message : err);
        t.classList.add("show");
      }
    }
  }
  const ROYAL_DAY_CATEGORY = {
    id: "royal",
    label: "👑 Royal Black",
    stickers: [
      {
        id: "ry_crown",
        svg: '<svg viewBox="0 0 40 40"><polygon points="8,27 10,13 16,19 20,9 24,19 30,13 32,27" fill="#eab308" stroke="#fef08a" stroke-width="1.3" stroke-linejoin="round"/><circle cx="20" cy="21" r="2.2" fill="#111827"/></svg>',
      },
      {
        id: "ry_crest",
        svg: '<svg viewBox="0 0 40 40"><path d="M20 7 L31 12 V21 C31 28, 25 32, 20 34 C15 32, 9 28, 9 21 V12 Z" fill="#18181b" stroke="#eab308" stroke-width="2"/><polygon points="20,14 22,19 27,20 22,22 20,27 18,22 13,20 18,19" fill="#facc15"/></svg>',
      },
      {
        id: "ry_diamond",
        svg: '<svg viewBox="0 0 40 40"><polygon points="13,10 27,10 33,18 20,31 7,18" fill="#eab308" stroke="#fef9c3" stroke-width="1.4" stroke-linejoin="round"/></svg>',
      },
      {
        id: "ry_scepter",
        svg: '<svg viewBox="0 0 40 40"><line x1="11" y1="29" x2="27" y2="13" stroke="#eab308" stroke-width="2.8" stroke-linecap="round"/><circle cx="28" cy="12" r="5" fill="#facc15" stroke="#fef08a" stroke-width="1.2"/></svg>',
      },
      {
        id: "ry_key",
        svg: '<svg viewBox="0 0 40 40"><circle cx="14" cy="16" r="5.5" fill="none" stroke="#facc15" stroke-width="2.4"/><path d="M18.5 20 L29 30 M25 26 L28 23" stroke="#facc15" stroke-width="2.4" stroke-linecap="round"/></svg>',
      },
      {
        id: "ry_ring",
        svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="8.5" fill="none" stroke="#eab308" stroke-width="2.6"/><polygon points="20,9 23.5,13.5 20,16 16.5,13.5" fill="#fef08a"/></svg>',
      },
    ],
  };
  GIFT_ITEMS.push(
    {
      id: "royal_gold_aura",
      icon: "👑",
      nameRu: "Золотая корона",
      nameEn: "Royal Gold",
      descRu: "Royal Black • Сияющее золото",
      descEn: "Royal Black • Golden radiance",
      pack: "royal",
    },
    {
      id: "obsidian_edge",
      icon: "🖤",
      nameRu: "Обсидиановый ореол",
      nameEn: "Obsidian Edge",
      descRu: "Royal Black • Тёмный контур",
      descEn: "Royal Black • Dark outline",
      pack: "royal",
    },
  );
  function drawClassicDay(c) {
    const effPack = getEffectivePack(c);
    if (effPack === "royal") {
      const bobY = Math.sin(c.phase) * 3.5;
      const drawX = c.x;
      const drawY = c.y + bobY + c.hopOffset;
      const r = c.radius;
      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.rotate(c.spinAngle);
      drawCreatureAuraBack(c, r);
      const g = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r + 18);
      g.addColorStop(0, "rgba(250, 204, 21, 0.45)");
      g.addColorStop(1, "rgba(234, 179, 8, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r + 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0c0e14";
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-r, -r, r * 2, r * 2, 14);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.fillStyle = "#090b10";
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-15, 10, 30, 7, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.roundRect(-11, 12.2, 9, 2.5, 1.2);
      ctx.roundRect(2, 12.2, 9, 2.5, 1.2);
      ctx.fill();
      ctx.restore();
      ctx.restore();
      return;
    }
    drawBioDay(c);
  }
  function simulateInteractions(dt) {
    if (isRoyalActive() && Math.random() < dt * 7) {
      const sx = 40 + Math.random() * Math.max(100, width - 80);
      const sy = 120 + Math.random() * Math.max(120, height - 220);
      spawnSparkle(sx, sy, 2, Math.random() < 0.5 ? "#facc15" : "#fef08a");
      particles.push({
        x: sx,
        y: sy,
        vx: 0.4 * (Math.random() - 0.5),
        vy: -0.35 - Math.random() * 0.4,
        symbol: "✦",
        color: "#eab308",
        alpha: 0.95,
        phase: Math.random() * Math.PI * 2,
        type: "note",
      });
    }
    const INTERACTION_CAP_SEC = 3.2;
    for (const c of creatures)
      if (["greeting_joy", "clash_brawl"].includes(c.behavior) && c.actionElapsed > INTERACTION_CAP_SEC) {
        c.partnerId = null;
        setBehavior(c, "float", 3.2 + Math.random() * 2.5);
      }
  }
  const nightStars = Array.from(
    {
      length: 48,
    },
    () => ({
      x: Math.random() * 390,
      y: Math.random() * 844 * 0.72,
      r: 0.7 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      spd: 1.4 + Math.random() * 2.2,
    }),
  );
  function drawDistinctNightMoon(pack) {
    const moonX = width - 58;
    const moonY = 96;
    ctx.save();
    if (pack === "royal") {
      const g = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, 46);
      g.addColorStop(0, "rgba(250, 204, 21, 0.42)");
      g.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(moonX, moonY, 14, 0.25 * Math.PI, 1.75 * Math.PI);
      ctx.quadraticCurveTo(moonX + 4, moonY, moonX, moonY + 14 * Math.sin(0.25 * Math.PI));
      ctx.fill();
    } else if (pack === "biohazard") {
      const g = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, 44);
      g.addColorStop(0, "rgba(163, 230, 53, 0.35)");
      g.addColorStop(1, "rgba(163, 230, 53, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#a3e635";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(163, 230, 53, 0.28)";
      ctx.beginPath();
      ctx.arc(moonX, moonY, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const mg = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, 40);
      mg.addColorStop(0, "rgba(226, 232, 240, 0.28)");
      mg.addColorStop(1, "rgba(226, 232, 240, 0)");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(241, 245, 249, 0.48)";
      ctx.beginPath();
      ctx.arc(moonX, moonY, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  function showThoughtEffect(id) {
    const c = creatures.find((item) => item.id === id);
    c && triggerPackClickEffect(c);
    return showThought(id);
  }
  function openImpViewModal(impId) {
    const c = creatures.find((item) => item.id === impId);
    c && triggerPackClickEffect(c);
    return showImp(impId);
  }
  function renderSky() {
    const isNight = state.mode === "night";
    const activePack = getActiveStylePack();
    if (isNight) {
      ctx.save();
      for (const st of nightStars) {
        const sx = (st.x / 390) * width;
        const sy = (st.y / 844) * height * 0.72;
        const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(performance.now() * 0.002 * st.spd + st.phase));
        ctx.fillStyle = `rgba(248, 250, 252, ${tw.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      drawDistinctNightMoon(activePack);
      ctx.restore();
    }
  }
  let currentWizardStep = 1;
  function setWizardStep(step) {
    currentWizardStep = Math.max(1, Math.min(3, step));
    document.getElementById("wizardStep1").classList.toggle("active", currentWizardStep === 1);
    document.getElementById("wizardStep2").classList.toggle("active", currentWizardStep === 2);
    document.getElementById("wizardStep3").classList.toggle("active", currentWizardStep === 3);
    document.querySelectorAll("[data-step-dot]").forEach((d) => {
      d.classList.toggle("active", Number(d.getAttribute("data-step-dot")) === currentWizardStep);
    });
    const heading = document.getElementById("thoughtFormHeading");
    heading.textContent = editingThoughtId
      ? `Изменить • Шаг ${currentWizardStep}/3`
      : currentWizardStep === 1
        ? "Шаг 1/3 • Название"
        : currentWizardStep === 2
          ? "Шаг 2/3 • Описание"
          : "Шаг 3/3 • Смайлик";
    currentWizardStep === 3 && renderDayStickerPicker();
  }
  function prepareWizard(mode, targetId) {
    prepareThought(mode, targetId);
    setWizardStep(1);
  }
  document.getElementById("wizardStep1NextBtn")?.addEventListener("click", () => {
    setWizardStep(2);
    playAsmrSound("tap");
  });
  document.getElementById("wizardStep2SkipBtn")?.addEventListener("click", () => {
    thoughtNoteInput.value = "";
    setWizardStep(3);
    playAsmrSound("tap");
  });
  document.getElementById("wizardStep2NextBtn")?.addEventListener("click", () => {
    setWizardStep(3);
    playAsmrSound("tap");
  });
  document.getElementById("wizardStep3BackBtn")?.addEventListener("click", () => {
    setWizardStep(2);
    playAsmrSound("tap");
  });
  document.getElementById("wizardStep3ToDescBtn")?.addEventListener("click", () => {
    setWizardStep(2);
    playAsmrSound("tap");
  });
  document.querySelectorAll("[data-step-dot]").forEach((dot) => {
    dot.addEventListener("click", () => {
      setWizardStep(Number(dot.getAttribute("data-step-dot")) || 1);
      playAsmrSound("tap");
    });
  });
  const PACK_STROKE = {
    base: "rgba(79, 156, 184, 0.82)",
    biohazard: "rgba(163, 230, 53, 0.88)",
    royal: "rgba(250, 204, 21, 0.92)",
    cyberpunk: "rgba(0, 240, 255, 0.92)",
  };
  function drawPackLinkStripes() {
    if (typeof creatures === "undefined" || !Array.isArray(creatures) || creatures.length < 2) return;
    if (typeof getActiveDaySpace !== "function" || typeof findThoughtById !== "function") return;
    const sp = getActiveDaySpace();
    if (!sp || !Array.isArray(sp.thoughts)) return;
    const pack = typeof getActiveStylePack === "function" ? getActiveStylePack() : "base";
    const byId = new Map(creatures.map((c) => [c.id, c]));
    const seen = new Set();
    ctx.save();
    for (const c of creatures) {
      const th = findThoughtById(sp.thoughts, c.id);
      if (!th) continue;
      const rels = Array.isArray(th.relatedIds) ? th.relatedIds : [];
      const opps = Array.isArray(th.oppositeIds) ? th.oppositeIds : [];
      for (const tid of [...rels, ...opps]) {
        const other = byId.get(tid);
        if (!other) continue;
        const pair = [c.id, other.id].sort().join("::");
        if (seen.has(pair)) continue;
        seen.add(pair);
        const isOpp = opps.includes(tid);
        const y1 = c.y + Math.sin(c.phase || 0) * 3.5 + (c.hopOffset || 0);
        const y2 = other.y + Math.sin(other.phase || 0) * 3.5 + (other.hopOffset || 0);
        const mx = (c.x + other.x) * 0.5;
        const my = (y1 + y2) * 0.5 - 14;
        const strokeColor = isOpp ? "rgba(255, 78, 118, 0.9)" : PACK_STROKE[pack] || PACK_STROKE.base;
        ctx.save();
        ctx.strokeStyle = strokeColor;
        ctx.shadowColor = strokeColor;
        ctx.shadowBlur = 11;
        ctx.lineWidth = 2.3;
        ctx.lineCap = "round";
        ctx.setLineDash(isOpp ? [6, 5] : []);
        ctx.beginPath();
        ctx.moveTo(c.x, y1);
        ctx.quadraticCurveTo(mx, my, other.x, y2);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(c.x, y1);
        ctx.quadraticCurveTo(mx, my, other.x, y2);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function lockStickerAnchor() {
    if (typeof creatures === "undefined" || !Array.isArray(creatures)) return;
    for (const c of creatures) {
      if (!c || !c.domEl) continue;
      const bobY = Math.sin(c.phase || 0) * 3.5;
      const hop = c.hopOffset || 0;
      const px = c.x;
      const py = c.y + bobY + hop - 5 * (c.squashY || 1);
      const rot = c.spinAngle || 0;
      const sx = c.squashX || 1;
      const sy = c.squashY || 1;
      c.domEl.style.left = "0px";
      c.domEl.style.top = "0px";
      c.domEl.style.marginLeft = "-18px";
      c.domEl.style.marginTop = "-18px";
      c.domEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${rot.toFixed(3)}rad) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    }
  }
  const TAG_PRESETS = [
    {
      id: "none",
      label: "Без тега",
      color: "",
    },
    {
      id: "content",
      label: "Контент",
      color: "#f43f5e",
    },
    {
      id: "tasks",
      label: "Дела",
      color: "#22c55e",
    },
    {
      id: "thoughts",
      label: "Мысли",
      color: "#38bdf8",
    },
    {
      id: "shopping",
      label: "Покупки",
      color: "#facc15",
    },
  ];
  let selectedTagId = "none";
  let activeTagFilter = "all";
  function getTagObj(tagId) {
    return TAG_PRESETS.find((t) => t.id === tagId) || TAG_PRESETS[0];
  }
  function renderThoughtTagPicker() {
    const wrap = document.getElementById("thoughtTagChips");
    if (!wrap) return;
    wrap.innerHTML = "";
    TAG_PRESETS.forEach((tag) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tag-bulb-chip" + (selectedTagId === tag.id ? " active" : "");
      tag.color
        ? (btn.innerHTML = `<span class="tag-bulb-dot" style="background:${tag.color};color:${tag.color};"></span><span>${tag.label}</span>`)
        : (btn.textContent = tag.label);
      btn.addEventListener("click", () => {
        selectedTagId = tag.id;
        renderThoughtTagPicker();
        playAsmrSound("tap");
      });
      wrap.appendChild(btn);
    });
  }
  function renderTagFilterStrip() {
    const strip = document.getElementById("tagFilterStrip");
    if (!strip) return;
    if (state.mode !== "day") {
      strip.innerHTML = "";
      return;
    }
    strip.innerHTML = "";
    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "tag-filter-bulb" + (activeTagFilter === "all" ? " active" : "");
    allBtn.title = "Все мысли";
    allBtn.textContent = "💡";
    allBtn.addEventListener("click", () => {
      activeTagFilter = "all";
      renderTagFilterStrip();
      syncCreaturesWithState();
      playAsmrSound("tap");
    });
    strip.appendChild(allBtn);
    TAG_PRESETS.filter((t) => t.id !== "none").forEach((tag) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tag-filter-bulb" + (activeTagFilter === tag.id ? " active" : "");
      b.title = tag.label;
      b.innerHTML = `<span class="tag-bulb-dot" style="width:11px;height:11px;background:${tag.color};color:${tag.color};"></span>`;
      b.addEventListener("click", () => {
        activeTagFilter = activeTagFilter === tag.id ? "all" : tag.id;
        renderTagFilterStrip();
        syncCreaturesWithState();
        playAsmrSound("tap");
        showToast(activeTagFilter === "all" ? "Показаны все мысли" : `Фильтр: 💡 ${tag.label}`);
      });
      strip.appendChild(b);
    });
  }
  function syncCreaturesWithState(newestId) {
    matchCreatures(newestId);
    if (state.mode === "day") {
      const list = getCurrentDayThoughtList();
      const byId = new Map(list.map((t) => [t.id, t]));
      for (let i = creatures.length - 1; i >= 0; i--) {
        const c = creatures[i];
        const th = byId.get(c.id);
        c.tagId = th && th.tagId ? th.tagId : "none";
        c.remindDate = th && th.remindDate ? th.remindDate : "";
        c.remindTime = th && th.remindTime ? th.remindTime : "";
        if (activeTagFilter !== "all" && c.tagId !== activeTagFilter) {
          c.domEl && c.domEl.remove();
          creatures.splice(i, 1);
        }
      }
    }
  }
  function updateThoughtReminderSummary() {
    const dVal = (document.getElementById("thoughtRemindDate")?.value || "").trim();
    const tVal = (document.getElementById("thoughtRemindTime")?.value || "").trim();
    const sumEl = document.getElementById("thoughtReminderSummary");
    if (!sumEl) return;
    if (dVal || tVal) {
      const dFmt = dVal ? dVal.split("-").reverse().slice(0, 2).join(".") : "Сегодня";
      sumEl.textContent = tVal ? `${dFmt} • ${tVal}` : dFmt;
    } else sumEl.textContent = "Не задано";
  }
  document.getElementById("toggleThoughtClockBtn")?.addEventListener("click", () => {
    const fields = document.getElementById("thoughtReminderFields");
    if (!fields) return;
    const isHidden = fields.style.display === "none";
    fields.style.display = isHidden ? "grid" : "none";
    if (isHidden) {
      const dInp = document.getElementById("thoughtRemindDate");
      dInp && !dInp.value && (dInp.value = getLocalDateKey());
      updateThoughtReminderSummary();
    }
    playAsmrSound("tap");
  });
  document.getElementById("thoughtRemindDate")?.addEventListener("change", updateThoughtReminderSummary);
  document.getElementById("thoughtRemindTime")?.addEventListener("change", updateThoughtReminderSummary);
  function updateHabitTriggerSummary() {
    const fields = document.getElementById("habitTriggerFields");
    const sumEl = document.getElementById("habitTriggerSummary");
    if (!sumEl || !fields) return;
    if (fields.style.display === "none") {
      sumEl.textContent = "Выкл";
      return;
    }
    const tm = document.getElementById("habitTriggerTime")?.value || "11:30";
    const rep = document.getElementById("habitTriggerRepeat")?.value === "once" ? "Один раз" : "Каждый день";
    sumEl.textContent = `${tm} • ${rep}`;
  }
  document.getElementById("toggleHabitClockBtn")?.addEventListener("click", () => {
    const fields = document.getElementById("habitTriggerFields");
    if (!fields) return;
    fields.style.display = fields.style.display === "none" ? "grid" : "none";
    updateHabitTriggerSummary();
    playAsmrSound("tap");
  });
  document.getElementById("habitTriggerTime")?.addEventListener("change", updateHabitTriggerSummary);
  document.getElementById("habitTriggerRepeat")?.addEventListener("change", updateHabitTriggerSummary);
  function openThoughtFormModal(mode, targetId) {
    prepareWizard(mode, targetId);
    const dInp = document.getElementById("thoughtRemindDate");
    const tInp = document.getElementById("thoughtRemindTime");
    const fields = document.getElementById("thoughtReminderFields");
    if (mode === "edit" && targetId) {
      const th = findThoughtById(getActiveDaySpace().thoughts, targetId);
      dInp && (dInp.value = (th && th.remindDate) || "");
      tInp && (tInp.value = (th && th.remindTime) || "");
      fields && (fields.style.display = th && (th.remindDate || th.remindTime) ? "grid" : "none");
      selectedTagId = th && th.tagId ? th.tagId : "none";
    } else {
      dInp && (dInp.value = "");
      tInp && (tInp.value = "");
      fields && (fields.style.display = "none");
      selectedTagId = "none";
    }
    updateThoughtReminderSummary();
    renderThoughtTagPicker();
  }
  function openThoughtViewModal(id) {
    showThoughtEffect(id);
    const th = findThoughtById(getActiveDaySpace().thoughts, id);
    if (!th) return;
    const ageEl = document.getElementById("viewThoughtAge");
    if (!ageEl) return;
    const parts = [];
    if (th.tagId && th.tagId !== "none") {
      const tg = getTagObj(th.tagId);
      parts.push(`💡 ${tg.label}`);
    }
    if (th.remindDate || th.remindTime) {
      const dFmt = th.remindDate ? th.remindDate.split("-").reverse().slice(0, 2).join(".") : "Сегодня";
      parts.push(`⏰ ${dFmt}${th.remindTime ? " " + th.remindTime : ""}`);
    }
    if (parts.length > 0) {
      const existing = ageEl.style.display !== "none" ? ageEl.textContent : "";
      ageEl.textContent = existing ? `${existing} • ${parts.join(" • ")}` : parts.join(" • ");
      ageEl.style.display = "inline-block";
    }
  }
  document.getElementById("bottomCalendarBtn")?.addEventListener("click", () => {
    selectedCalDateKey = getLocalDateKey();
    renderCalendarModal();
    calendarModal.classList.add("open");
    playAsmrSound("tap");
  });
  function collectDayRemindersByDate(dateKey) {
    const res = [];
    (state.day.spaces || []).forEach((sp) => {
      const flat = collectAllThoughtsFlat(sp.thoughts || []);
      flat.forEach((th) => {
        (th.remindDate === dateKey || (!th.remindDate && th.remindTime && dateKey === getLocalDateKey())) &&
          res.push({
            spaceName: sp.name,
            thought: th,
          });
      });
    });
    return res;
  }
  function renderCalendarModal() {
    renderWeek();
    const weekDays = getCurrentWeekDays();
    const cells = document.querySelectorAll("#weekStrip .day-cell");
    weekDays.forEach((d, idx) => {
      const rems = collectDayRemindersByDate(d.dateKey);
      rems.length > 0 && cells[idx] && cells[idx].classList.add("has-items");
    });
    const container = document.getElementById("calWorldsContainer");
    if (!container) return;
    const dayRems = collectDayRemindersByDate(selectedCalDateKey);
    const remGroup = document.createElement("div");
    remGroup.className = "cal-world-group";
    if (dayRems.length === 0)
      remGroup.innerHTML =
        '<div class="cal-world-head"><span>⏰ Напоминания (Мысли)</span><span class="world-count-badge">0</span></div><div style="font-size:12px;color:var(--text-muted);">На этот день напоминаний нет</div>';
    else {
      const itemsHtml = dayRems
        .map((r) => {
          const tg =
            r.thought.tagId && r.thought.tagId !== "none" ? `💡 ${getTagObj(r.thought.tagId).label} • ` : "";
          const tm = r.thought.remindTime ? `${r.thought.remindTime} ` : "";
          return `<span class="cal-imp-chip"><span>⏰ ${tm}${tg}${escapeText(r.thought.title || "Мысль")}</span></span>`;
        })
        .join("");
      remGroup.innerHTML = `<div class="cal-world-head"><span>⏰ Напоминания (Мысли)</span><span class="world-count-badge">${dayRems.length}</span></div><div class="cal-imps-row">${itemsHtml}</div>`;
    }
    container.prepend(remGroup);
  }
  function renderTopHeader() {
    renderWorlds();
    renderTagFilterStrip();
  }
  const EXTRA_SITUATION_CATEGORIES = [
    {
      id: "content_cat",
      label: "🎬 Контент",
      stickers: [
        {
          id: "cnt_clapper",
          svg: '<svg viewBox="0 0 40 40"><rect x="8" y="15" width="24" height="16" rx="2.5" fill="#334155"/><polygon points="8,15 32,15 30,9 10,9" fill="#f43f5e"/><line x1="14" y1="9" x2="12" y2="15" stroke="#fff" stroke-width="2"/><line x1="22" y1="9" x2="20" y2="15" stroke="#fff" stroke-width="2"/><line x1="28" y1="9" x2="26" y2="15" stroke="#fff" stroke-width="2"/></svg>',
        },
        {
          id: "cnt_mic",
          svg: '<svg viewBox="0 0 40 40"><rect x="15" y="8" width="10" height="15" rx="5" fill="#fb7185" stroke="#be123c" stroke-width="1.4"/><path d="M12 19 A8 8 0 0 0 28 19" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round"/><line x1="20" y1="27" x2="20" y2="32" stroke="#475569" stroke-width="2"/><line x1="15" y1="32" x2="25" y2="32" stroke="#475569" stroke-width="2" stroke-linecap="round"/></svg>',
        },
        {
          id: "cnt_play",
          svg: '<svg viewBox="0 0 40 40"><rect x="8" y="10" width="24" height="20" rx="5" fill="#f43f5e"/><polygon points="17,15 27,20 17,25" fill="#ffffff"/></svg>',
        },
        {
          id: "cnt_script",
          svg: '<svg viewBox="0 0 40 40"><rect x="10" y="8" width="20" height="24" rx="3" fill="#fffbeb" stroke="#d97706" stroke-width="1.4"/><line x1="14" y1="14" x2="26" y2="14" stroke="#d97706" stroke-width="1.8" stroke-linecap="round"/><line x1="14" y1="19" x2="24" y2="19" stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round"/><line x1="14" y1="24" x2="21" y2="24" stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round"/></svg>',
        },
        {
          id: "cnt_ringlight",
          svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="17" r="8.5" fill="none" stroke="#fde047" stroke-width="3.2"/><line x1="20" y1="26" x2="20" y2="33" stroke="#64748b" stroke-width="2.2" stroke-linecap="round"/><line x1="14" y1="33" x2="26" y2="33" stroke="#64748b" stroke-width="2" stroke-linecap="round"/></svg>',
        },
        {
          id: "cnt_trend",
          svg: '<svg viewBox="0 0 40 40"><path d="M9 28 L16 20 L21 23 L30 12" fill="none" stroke="#f43f5e" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><polyline points="24,12 30,12 30,18" fill="none" stroke="#f43f5e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        },
        {
          id: "cnt_podcast",
          svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="10" fill="none" stroke="#a855f7" stroke-width="1.8" stroke-dasharray="4 3"/><circle cx="20" cy="20" r="6" fill="none" stroke="#c084fc" stroke-width="1.8"/><circle cx="20" cy="20" r="2.6" fill="#a855f7"/></svg>',
        },
        {
          id: "cnt_like",
          svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11" fill="#ffe4e6"/><path d="M20 27 C14 23, 12 18, 15 15 C17 13, 19 14.5, 20 16 C21 14.5, 23 13, 25 15 C28 18, 26 23, 20 27 Z" fill="#f43f5e"/></svg>',
        },
        {
          id: "cnt_edit",
          svg: '<svg viewBox="0 0 40 40"><rect x="8" y="13" width="24" height="14" rx="3" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/><line x1="18" y1="10" x2="18" y2="30" stroke="#f43f5e" stroke-width="2" stroke-linecap="round"/><rect x="11" y="17" width="5" height="6" rx="1" fill="#38bdf8"/><rect x="21" y="17" width="8" height="6" rx="1" fill="#0284c7"/></svg>',
        },
        {
          id: "cnt_idea_bulb",
          svg: '<svg viewBox="0 0 40 40"><path d="M14 21 A6.5 6.5 0 1 1 26 21 L23.5 26 H16.5 Z" fill="#fef08a" stroke="#eab308" stroke-width="1.5"/><rect x="17" y="27" width="6" height="3.5" rx="1.2" fill="#64748b"/></svg>',
        },
      ],
    },
    {
      id: "shopping_cat",
      label: "🛍️ Покупки",
      stickers: [
        {
          id: "shp_bag",
          svg: '<svg viewBox="0 0 40 40"><rect x="10" y="14" width="20" height="17" rx="3.5" fill="#fbbf24" stroke="#d97706" stroke-width="1.4"/><path d="M15 14 V11 A5 5 0 0 1 25 11 V14" fill="none" stroke="#d97706" stroke-width="2"/></svg>',
        },
        {
          id: "shp_cart",
          svg: '<svg viewBox="0 0 40 40"><polyline points="8,12 13,12 16,24 29,24 31,15 14,15" fill="none" stroke="#0284c7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="17" cy="29" r="2.3" fill="#334155"/><circle cx="27" cy="29" r="2.3" fill="#334155"/></svg>',
        },
        {
          id: "shp_card",
          svg: '<svg viewBox="0 0 40 40"><rect x="8" y="12" width="24" height="16" rx="3" fill="#6366f1"/><rect x="8" y="16" width="24" height="3.5" fill="#312e81"/><rect x="12" y="22" width="6" height="3" rx="0.8" fill="#fde047"/></svg>',
        },
        {
          id: "shp_tag",
          svg: '<svg viewBox="0 0 40 40"><polygon points="10,12 21,12 31,22 22,31 10,19" fill="#f472b6" stroke="#db2777" stroke-width="1.4" stroke-linejoin="round"/><circle cx="15" cy="17" r="2" fill="#ffffff"/></svg>',
        },
        {
          id: "shp_sneaker",
          svg: '<svg viewBox="0 0 40 40"><path d="M9 25 H31 V28 H9 Z" fill="#e2e8f0"/><path d="M10 25 L13 16 L19 18 L24 21 L30 22 V25 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="1.2"/></svg>',
        },
        {
          id: "shp_grocery",
          svg: '<svg viewBox="0 0 40 40"><path d="M11 18 H29 L26 30 H14 Z" fill="#86efac" stroke="#16a34a" stroke-width="1.4"/><circle cx="16" cy="14" r="3.5" fill="#f87171"/><circle cx="23" cy="14" r="3.5" fill="#fde047"/></svg>',
        },
        {
          id: "shp_box",
          svg: '<svg viewBox="0 0 40 40"><rect x="10" y="14" width="20" height="16" rx="2.5" fill="#fdba74" stroke="#c2410c" stroke-width="1.4"/><line x1="10" y1="20" x2="30" y2="20" stroke="#c2410c" stroke-width="1.4"/><line x1="20" y1="14" x2="20" y2="30" stroke="#fff7ed" stroke-width="2.4"/></svg>',
        },
        {
          id: "shp_phone",
          svg: '<svg viewBox="0 0 40 40"><rect x="13" y="8" width="14" height="24" rx="3" fill="#1e293b" stroke="#64748b" stroke-width="1.4"/><rect x="15" y="11" width="10" height="16" rx="1" fill="#38bdf8"/><circle cx="20" cy="29.5" r="1.1" fill="#94a3b8"/></svg>',
        },
        {
          id: "shp_receipt",
          svg: '<svg viewBox="0 0 40 40"><path d="M12 9 H28 V31 L25 29 L22 31 L18 29 L15 31 L12 29 Z" fill="#ffffff" stroke="#94a3b8" stroke-width="1.4"/><line x1="15" y1="14" x2="25" y2="14" stroke="#64748b" stroke-width="1.6"/><line x1="15" y1="19" x2="23" y2="19" stroke="#94a3b8" stroke-width="1.6"/><line x1="15" y1="24" x2="21" y2="24" stroke="#22c55e" stroke-width="1.8"/></svg>',
        },
        {
          id: "shp_gift",
          svg: '<svg viewBox="0 0 40 40"><rect x="10" y="16" width="20" height="15" rx="2.5" fill="#a855f7"/><rect x="9" y="13" width="22" height="4" rx="1.2" fill="#c084fc"/><rect x="18.5" y="13" width="3" height="18" fill="#fde047"/></svg>',
        },
      ],
    },
    {
      id: "mood_cat",
      label: "✨ Состояния",
      stickers: [
        {
          id: "md_energy",
          svg: '<svg viewBox="0 0 40 40"><polygon points="22,7 11,22 20,22 18,33 29,18 20,18" fill="#facc15" stroke="#ca8a04" stroke-width="1.2" stroke-linejoin="round"/></svg>',
        },
        {
          id: "md_zen",
          svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="10.5" fill="#ccfbf1" stroke="#14b8a6" stroke-width="1.5"/><path d="M14 21 Q20 14 26 21 Q20 27 14 21 Z" fill="#2dd4bf"/></svg>',
        },
        {
          id: "md_sport",
          svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="10" fill="#fb923c" stroke="#c2410c" stroke-width="1.4"/><path d="M12 16 Q20 22 28 16 M12 24 Q20 18 28 24" fill="none" stroke="#fff7ed" stroke-width="1.5"/></svg>',
        },
        {
          id: "md_coffee",
          svg: '<svg viewBox="0 0 40 40"><path d="M11 16 H26 V24 A7.5 7.5 0 0 1 11 24 Z" fill="#b45309"/><path d="M26 18 H29 A2.5 2.5 0 0 1 29 23 H26" fill="none" stroke="#b45309" stroke-width="1.8"/><path d="M16 11 Q17 8 15 6 M21 11 Q22 8 20 6" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round"/></svg>',
        },
        {
          id: "md_sleep",
          svg: '<svg viewBox="0 0 40 40"><path d="M23 9 A10 10 0 1 0 30 26 A8 8 0 1 1 23 9 Z" fill="#818cf8"/><text x="24" y="16" font-size="8" font-weight="800" fill="#c7d2fe">z</text></svg>',
        },
        {
          id: "md_party",
          svg: '<svg viewBox="0 0 40 40"><polygon points="10,30 16,12 28,24" fill="#f472b6" stroke="#db2777" stroke-width="1.3" stroke-linejoin="round"/><circle cx="25" cy="11" r="2.2" fill="#facc15"/><circle cx="30" cy="16" r="2" fill="#38bdf8"/></svg>',
        },
        {
          id: "md_travel",
          svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="10.5" fill="#bae6fd" stroke="#0284c7" stroke-width="1.4"/><path d="M11 20 H29 M20 10 V30" stroke="#0284c7" stroke-width="1.3"/></svg>',
        },
        {
          id: "md_check",
          svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11" fill="#dcfce7" stroke="#22c55e" stroke-width="1.6"/><polyline points="14,20 18.5,24.5 26.5,15.5" fill="none" stroke="#16a34a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        },
        {
          id: "md_fire",
          svg: '<svg viewBox="0 0 40 40"><path d="M20 8 C26 15, 29 20, 27 26 A8 8 0 0 1 13 26 C11 20, 15 15, 20 8 Z" fill="#f97316"/><path d="M20 17 C23 21, 24 24, 23 27 A4 4 0 0 1 17 27 C16 24, 17 21, 20 17 Z" fill="#fde047"/></svg>',
        },
        {
          id: "md_music",
          svg: '<svg viewBox="0 0 40 40"><circle cx="14" cy="26" r="3.5" fill="#ec4899"/><circle cx="26" cy="23" r="3.5" fill="#ec4899"/><path d="M17.5 26 V12 L29.5 9 V23" fill="none" stroke="#ec4899" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        },
      ],
    },
  ];
  const CYBERPUNK_DAY_CATEGORY = {
    id: "cyberpunk",
    label: "⚡ Киберпанк",
    stickers: [
      {
        id: "cyb_visor",
        svg: '<svg viewBox="0 0 40 40"><rect x="7" y="13" width="26" height="14" rx="4" fill="#0f0a1e" stroke="#00f0ff" stroke-width="1.8"/><rect x="11" y="17" width="18" height="6" rx="2" fill="#ff2a85"/><line x1="13" y1="20" x2="27" y2="20" stroke="#00f0ff" stroke-width="1.4"/></svg>',
      },
      {
        id: "cyb_chip",
        svg: '<svg viewBox="0 0 40 40"><rect x="12" y="12" width="16" height="16" rx="2.5" fill="#160c2e" stroke="#00f0ff" stroke-width="1.6"/><rect x="16" y="16" width="8" height="8" rx="1" fill="#ff2a85"/><path d="M16 8 V12 M24 8 V12 M16 28 V32 M24 28 V32 M8 16 H12 M8 24 H12 M28 16 H32 M28 24 H32" stroke="#00f0ff" stroke-width="1.8" stroke-linecap="round"/></svg>',
      },
      {
        id: "cyb_katana",
        svg: '<svg viewBox="0 0 40 40"><line x1="10" y1="30" x2="29" y2="11" stroke="#00f0ff" stroke-width="2.8" stroke-linecap="round"/><line x1="13" y1="22" x2="18" y2="27" stroke="#ff2a85" stroke-width="2.6" stroke-linecap="round"/></svg>',
      },
      {
        id: "cyb_drone",
        svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="7" fill="#160c2e" stroke="#00f0ff" stroke-width="1.6"/><circle cx="20" cy="20" r="2.8" fill="#ff2a85"/><line x1="8" y1="14" x2="14" y2="17" stroke="#00f0ff" stroke-width="1.8"/><line x1="32" y1="14" x2="26" y2="17" stroke="#00f0ff" stroke-width="1.8"/></svg>',
      },
      {
        id: "cyb_skull",
        svg: '<svg viewBox="0 0 40 40"><rect x="11" y="10" width="18" height="16" rx="6" fill="#160c2e" stroke="#ff2a85" stroke-width="1.6"/><rect x="14" y="25" width="12" height="5" rx="1.5" fill="#160c2e" stroke="#ff2a85" stroke-width="1.4"/><circle cx="16.5" cy="18" r="2.2" fill="#00f0ff"/><circle cx="23.5" cy="18" r="2.2" fill="#00f0ff"/></svg>',
      },
      {
        id: "cyb_battery",
        svg: '<svg viewBox="0 0 40 40"><rect x="12" y="11" width="16" height="20" rx="2.5" fill="#0f0a1e" stroke="#00f0ff" stroke-width="1.6"/><rect x="17" y="8" width="6" height="3" fill="#00f0ff"/><rect x="15" y="15" width="10" height="4" fill="#ff2a85"/><rect x="15" y="21" width="10" height="4" fill="#00f0ff"/></svg>',
      },
      {
        id: "cyb_city",
        svg: '<svg viewBox="0 0 40 40"><rect x="9" y="18" width="6" height="13" fill="#1e1b4b" stroke="#00f0ff" stroke-width="1.2"/><rect x="17" y="11" width="7" height="20" fill="#1e1b4b" stroke="#ff2a85" stroke-width="1.2"/><rect x="26" y="15" width="5" height="16" fill="#1e1b4b" stroke="#00f0ff" stroke-width="1.2"/></svg>',
      },
      {
        id: "cyb_gamepad",
        svg: '<svg viewBox="0 0 40 40"><rect x="8" y="14" width="24" height="13" rx="6" fill="#160c2e" stroke="#00f0ff" stroke-width="1.6"/><line x1="14" y1="18" x2="14" y2="23" stroke="#ff2a85" stroke-width="2"/><line x1="11.5" y1="20.5" x2="16.5" y2="20.5" stroke="#ff2a85" stroke-width="2"/><circle cx="25" cy="19" r="1.5" fill="#00f0ff"/><circle cx="28" cy="21.5" r="1.5" fill="#ff2a85"/></svg>',
      },
      {
        id: "cyb_server",
        svg: '<svg viewBox="0 0 40 40"><rect x="11" y="9" width="18" height="22" rx="2.5" fill="#0f0a1e" stroke="#00f0ff" stroke-width="1.5"/><line x1="14" y1="15" x2="26" y2="15" stroke="#ff2a85" stroke-width="2"/><line x1="14" y1="20" x2="26" y2="20" stroke="#00f0ff" stroke-width="2"/><line x1="14" y1="25" x2="22" y2="25" stroke="#a855f7" stroke-width="2"/></svg>',
      },
      {
        id: "cyb_bolt",
        svg: '<svg viewBox="0 0 40 40"><polygon points="22,7 10,22 19,22 17,33 30,17 21,17" fill="#00f0ff" stroke="#ff2a85" stroke-width="1.3" stroke-linejoin="round"/></svg>',
      },
      {
        id: "cyb_holo",
        svg: '<svg viewBox="0 0 40 40"><polygon points="20,9 30,27 10,27" fill="none" stroke="#00f0ff" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="21" r="3" fill="#ff2a85"/></svg>',
      },
      {
        id: "cyb_helmet",
        svg: '<svg viewBox="0 0 40 40"><path d="M11 22 A9 9 0 0 1 29 22 V28 H11 Z" fill="#160c2e" stroke="#00f0ff" stroke-width="1.6"/><rect x="13" y="18" width="14" height="5" rx="2" fill="#ff2a85"/></svg>',
      },
    ],
  };
  ROYAL_DAY_CATEGORY &&
    ROYAL_DAY_CATEGORY.stickers.length < 12 &&
    ROYAL_DAY_CATEGORY.stickers.push(
      {
        id: "ry_lion",
        svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="10" fill="#18181b" stroke="#eab308" stroke-width="2"/><polygon points="20,12 24,18 20,27 16,18" fill="#facc15"/></svg>',
      },
      {
        id: "ry_sword",
        svg: '<svg viewBox="0 0 40 40"><line x1="20" y1="8" x2="20" y2="30" stroke="#fef08a" stroke-width="2.6" stroke-linecap="round"/><line x1="13" y1="24" x2="27" y2="24" stroke="#eab308" stroke-width="2.6" stroke-linecap="round"/></svg>',
      },
      {
        id: "ry_goblet",
        svg: '<svg viewBox="0 0 40 40"><path d="M13 10 H27 L24 20 A4 4 0 0 1 16 20 Z" fill="#eab308"/><line x1="20" y1="23" x2="20" y2="30" stroke="#eab308" stroke-width="2.4"/><line x1="15" y1="30" x2="25" y2="30" stroke="#fef08a" stroke-width="2.4" stroke-linecap="round"/></svg>',
      },
      {
        id: "ry_watch",
        svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="9.5" fill="#090b10" stroke="#eab308" stroke-width="2"/><line x1="20" y1="20" x2="20" y2="14" stroke="#facc15" stroke-width="1.8" stroke-linecap="round"/><line x1="20" y1="20" x2="25" y2="20" stroke="#fef08a" stroke-width="1.8" stroke-linecap="round"/></svg>',
      },
      {
        id: "ry_star",
        svg: '<svg viewBox="0 0 40 40"><polygon points="20,7 23,16 32,16 25,22 27,31 20,26 13,31 15,22 8,16 17,16" fill="#0c0e14" stroke="#eab308" stroke-width="1.8"/></svg>',
      },
      {
        id: "ry_seal",
        svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="10" fill="#eab308"/><circle cx="20" cy="20" r="6" fill="#090b10"/><circle cx="20" cy="20" r="2.5" fill="#fef08a"/></svg>',
      },
    );
  [...EXTRA_SITUATION_CATEGORIES, CYBERPUNK_DAY_CATEGORY, ROYAL_DAY_CATEGORY].forEach((cat) => {
    cat.stickers.forEach((st) => {
      ALL_DAY_STICKERS.some((x) => x.id === st.id) || ALL_DAY_STICKERS.push(st);
      DAY_STICKER_MAP.set(st.id, st.svg);
    });
  });
  GIFT_ITEMS.push(
    {
      id: "cyber_neon_grid",
      icon: "⚡",
      nameRu: "Неоновая сетка",
      nameEn: "Neon Grid",
      descRu: "Киберпанк • Циановое неоновое поле",
      descEn: "Cyberpunk • Cyan neon field",
      pack: "cyberpunk",
    },
    {
      id: "cyber_glitch_ring",
      icon: "👾",
      nameRu: "Глитч-контур",
      nameEn: "Glitch Ring",
      descRu: "Киберпанк • RGB-смещение по контуру",
      descEn: "Cyberpunk • RGB contour glitch",
      pack: "cyberpunk",
    },
  );
  function drawPackAura(c, r) {
    const aura = c.aura || "none";
    const effPack = getEffectivePack(c);
    const isSq = ["biohazard", "royal", "cyberpunk"].includes(effPack);
    ctx.save();
    if (aura === "cyber_neon_grid") {
      ctx.strokeStyle = "rgba(0, 240, 255, 0.85)";
      ctx.lineWidth = 2.6;
      strokeCreatureContour(r + 4, isSq);
      ctx.strokeStyle = "rgba(255, 42, 133, 0.65)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 4]);
      strokeCreatureContour(r + 9, isSq);
      ctx.setLineDash([]);
    } else if (aura === "cyber_glitch_ring") {
      const shift = Math.sin((c.phase || 0) * 14) * 3.2;
      ctx.strokeStyle = "rgba(0, 240, 255, 0.82)";
      ctx.lineWidth = 2.4;
      ctx.save();
      ctx.translate(shift, -1);
      strokeCreatureContour(r + 4, isSq);
      ctx.restore();
      ctx.strokeStyle = "rgba(255, 42, 133, 0.82)";
      ctx.lineWidth = 2.4;
      ctx.save();
      ctx.translate(-shift, 1);
      strokeCreatureContour(r + 4, isSq);
      ctx.restore();
    } else if (aura === "royal_gold_aura") {
      ctx.strokeStyle = "rgba(250, 204, 21, 0.9)";
      ctx.lineWidth = 3;
      strokeCreatureContour(r + 4, isSq);
      for (let i = 0; i < 6; i++) {
        const ang = (c.phase || 0) * 0.7 + (i * Math.PI) / 3;
        const pt = getContourPoint(ang, r + 10, isSq);
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (aura === "obsidian_edge") {
      ctx.strokeStyle = "rgba(15, 23, 42, 0.9)";
      ctx.lineWidth = 5;
      strokeCreatureContour(r + 3, isSq);
      ctx.strokeStyle = "rgba(234, 179, 8, 0.75)";
      ctx.lineWidth = 1.4;
      strokeCreatureContour(r + 6, isSq);
    }
    ctx.restore();
  }
  const CYBERPUNK_BEHAVIORS = [
    "cyb_glitch",
    "cyb_scanline",
    "cyb_overclock",
    "cyb_holo_pulse",
    "cyb_drone_orbit",
    "cyb_matrix_rain",
  ];
  BIOHAZARD_BEHAVIORS.push("bh_bio_surge", "bh_alarm_blink");
  const CYBERPUNK_SPECIAL_IMPS = [
    {
      type: "cyb_runner",
      label: "Нетраннер",
      tint: "#00f0ff",
      stickerId: "cyb_visor",
    },
    {
      type: "cyb_glitch_imp",
      label: "Глитч-бесёнок",
      tint: "#ff2a85",
      stickerId: "cyb_skull",
    },
    {
      type: "cyb_drone_imp",
      label: "Кибер-дрон",
      tint: "#a855f7",
      stickerId: "cyb_drone",
    },
  ];
  function simulateNeon(dt) {
    for (const c of creatures) {
      if (c.isDragging) continue;
      if (c.behavior === "cyb_glitch") {
        c.x += 2.6 * (Math.random() - 0.5);
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnSparkle(
            c.x + 32 * (Math.random() - 0.5),
            c.y + 32 * (Math.random() - 0.5),
            2,
            Math.random() < 0.5 ? "#00f0ff" : "#ff2a85",
          );
          c.auxTimer = 0.28;
        }
      } else if (c.behavior === "cyb_overclock" || c.behavior === "cyb_holo_pulse") {
        c.hopOffset = 4.5 * -Math.abs(Math.sin(c.actionElapsed * 9));
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnNote(c.x + 24 * (Math.random() - 0.5), c.y - 24, Math.random() < 0.5 ? "⚡" : "01", "#00f0ff");
          c.auxTimer = 0.55;
        }
      } else if (c.behavior === "cyb_matrix_rain" || c.behavior === "cyb_scanline") {
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnNote(c.x + 28 * (Math.random() - 0.5), c.y - 26, Math.random() < 0.5 ? "1" : "0", "#ff2a85");
          c.auxTimer = 0.35;
        }
      } else c.behavior === "cyb_drone_orbit" && (c.spinAngle = Math.sin(c.actionElapsed * 5) * 0.16);
    }
  }
  function drawDayThought(c) {
    const effPack = getEffectivePack(c);
    if (effPack === "cyberpunk") {
      const bobY = Math.sin(c.phase) * 3.5;
      const drawX = c.x;
      const drawY = c.y + bobY + c.hopOffset;
      const r = c.radius;
      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.rotate(c.spinAngle);
      drawCreatureAuraBack(c, r);
      const g = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r + 20);
      g.addColorStop(0, "rgba(0, 240, 255, 0.36)");
      g.addColorStop(0.6, "rgba(255, 42, 133, 0.18)");
      g.addColorStop(1, "rgba(0, 240, 255, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r + 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0e091c";
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-r, -r, r * 2, r * 2, 13);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#ff2a85";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10 - r, 5 - r);
      ctx.lineTo(r - 10, 5 - r);
      ctx.stroke();
      ctx.fillStyle = "#070410";
      ctx.strokeStyle = "#ff2a85";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-16, 10, 32, 7.5, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#00f0ff";
      ctx.beginPath();
      ctx.roundRect(-12, 12.4, 10, 2.6, 1.2);
      ctx.roundRect(2, 12.4, 10, 2.6, 1.2);
      ctx.fill();
      ctx.restore();
      return;
    }
    drawClassicDay(c);
  }
  function drawNightImp(c) {
    const effPack = getEffectivePack(c);
    if (effPack === "cyberpunk") {
      const bobY = Math.sin(c.phase) * 3.5;
      const drawX = c.x;
      const drawY = c.y + bobY + c.hopOffset;
      const r = c.radius;
      ctx.save();
      ctx.translate(drawX, drawY);
      ctx.rotate(c.spinAngle);
      drawCreatureAuraBack(c, r);
      ctx.fillStyle = "#ff2a85";
      ctx.beginPath();
      ctx.moveTo(-14, 4 - r);
      ctx.lineTo(-20, -r - 12);
      ctx.lineTo(-8, 2 - r);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(14, 4 - r);
      ctx.lineTo(20, -r - 12);
      ctx.lineTo(8, 2 - r);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#090514";
      ctx.strokeStyle = "#ff2a85";
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.roundRect(-r, -r, r * 2, r * 2, 13);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#00f0ff";
      ctx.beginPath();
      ctx.roundRect(-12, 12, 10, 2.8, 1.2);
      ctx.roundRect(2, 12, 10, 2.8, 1.2);
      ctx.fill();
      ctx.restore();
      return;
    }
    drawClassicNight(c);
  }
  function drawBadges() {
    if (state.mode !== "day" || !Array.isArray(creatures)) return;
    const sp = getActiveDaySpace();
    if (!sp || !Array.isArray(sp.thoughts)) return;
    for (const c of creatures) {
      const th = findThoughtById(sp.thoughts, c.id);
      const tagId = th && th.tagId ? th.tagId : c.tagId || "none";
      const rDate = th && th.remindDate ? th.remindDate : c.remindDate || "";
      const rTime = th && th.remindTime ? th.remindTime : c.remindTime || "";
      const todayKey = getLocalDateKey();
      const hasTag = tagId && tagId !== "none";
      const isDueDateToday = rDate ? rDate === todayKey : !!rTime;
      const hasRem = !!(rDate || rTime) && isDueDateToday;
      if (!hasTag && !hasRem) continue;
      const bobY = Math.sin(c.phase || 0) * 3.5;
      const drawX = c.x;
      const drawY = c.y + bobY + (c.hopOffset || 0);
      const r = c.radius || 34;
      if (hasTag) {
        const tag = getTagObj(tagId);
        if (tag && tag.color) {
          const bx = drawX - r * 0.78;
          const by = drawY - r * 0.78;
          const pulse = 0.88 + 0.16 * Math.sin((c.phase || 0) * 3.5);
          ctx.save();
          const g = ctx.createRadialGradient(bx, by, 2, bx, by, 16 * pulse);
          g.addColorStop(0, tag.color);
          g.addColorStop(0.55, tag.color + "88");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, 16 * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = tag.color;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(bx, by, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
      if (hasRem) {
        const dFmt = rDate ? rDate.split("-").reverse().slice(0, 2).join(".") : "";
        const remText = rTime ? `⏰ ${rTime}` : `⏰ ${dFmt}`;
        ctx.save();
        ctx.font = "700 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
        const tw = ctx.measureText(remText).width;
        const bw = Math.max(48, tw + 14);
        const bh = 20;
        const bx = drawX - bw * 0.5;
        const by = drawY + r + 6;
        ctx.fillStyle = "rgba(15, 20, 34, 0.88)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(remText, drawX, by + bh * 0.5 + 0.5);
        ctx.restore();
      }
    }
  }
  function checkDueThoughtReminders() {
    const now = new Date();
    const todayKey = getLocalDateKey(now.getTime());
    const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    let triggered = false;
    (state.day.spaces || []).forEach((sp) => {
      const flat = collectAllThoughtsFlat(sp.thoughts || []);
      flat.forEach((th) => {
        if (!th.remindTime && !th.remindDate) return;
        const targetDate = th.remindDate || todayKey;
        const targetTime = th.remindTime || "09:00";
        const stamp = `${targetDate} ${targetTime}`;
        if (targetDate === todayKey && hhmm >= targetTime && th.lastNotifiedStamp !== stamp) {
          th.lastNotifiedStamp = stamp;
          triggered = true;
          playAsmrSound("spawn");
          showToast(`⏰ Напоминание: ${th.title || "Мысль"}`);
        }
      });
    });
    triggered && saveState();
  }
  setInterval(checkDueThoughtReminders, 15e3);
  const ROYAL_EXTRA_STICKERS = [
    {
      id: "ry_throne",
      svg: '<svg viewBox="0 0 40 40"><rect x="12" y="10" width="16" height="14" rx="3" fill="#7f1d1d" stroke="#eab308" stroke-width="1.8"/><rect x="9" y="22" width="22" height="5" rx="2" fill="#eab308"/><rect x="11" y="27" width="3.5" height="6" rx="1" fill="#ca8a04"/><rect x="25.5" y="27" width="3.5" height="6" rx="1" fill="#ca8a04"/><circle cx="20" cy="16" r="2.6" fill="#fef08a"/></svg>',
    },
    {
      id: "ry_eagle",
      svg: '<svg viewBox="0 0 40 40"><path d="M7 16 Q13 11 18 17 L20 11 L22 17 Q27 11 33 16 Q29 24 23 23 L20 30 L17 23 Q11 24 7 16 Z" fill="#eab308" stroke="#fef08a" stroke-width="1.2" stroke-linejoin="round"/></svg>',
    },
    {
      id: "ry_ruby",
      svg: '<svg viewBox="0 0 40 40"><polygon points="14,9 26,9 32,17 20,32 8,17" fill="#dc2626" stroke="#facc15" stroke-width="1.8" stroke-linejoin="round"/><polyline points="8,17 32,17" fill="none" stroke="#fca5a5" stroke-width="1.2"/></svg>',
    },
    {
      id: "ry_queen",
      svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="10" r="2.2" fill="#fef08a"/><polygon points="12,26 11,14 16,19 20,12 24,19 29,14 28,26" fill="#eab308" stroke="#fef08a" stroke-width="1.2"/><rect x="11" y="26" width="18" height="4.5" rx="2" fill="#ca8a04"/></svg>',
    },
    {
      id: "ry_mask",
      svg: '<svg viewBox="0 0 40 40"><path d="M8 18 Q20 12 32 18 Q30 28 20 25 Q10 28 8 18 Z" fill="#18181b" stroke="#eab308" stroke-width="1.8"/><ellipse cx="15" cy="19.5" rx="3" ry="1.8" fill="#facc15"/><ellipse cx="25" cy="19.5" rx="3" ry="1.8" fill="#facc15"/></svg>',
    },
    {
      id: "ry_ingot",
      svg: '<svg viewBox="0 0 40 40"><polygon points="11,15 29,15 33,27 7,27" fill="#eab308" stroke="#fef08a" stroke-width="1.5" stroke-linejoin="round"/><line x1="14" y1="19" x2="26" y2="19" stroke="#fef9c3" stroke-width="1.6" stroke-linecap="round"/></svg>',
    },
    {
      id: "ry_coat",
      svg: '<svg viewBox="0 0 40 40"><line x1="10" y1="10" x2="30" y2="30" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/><line x1="30" y1="10" x2="10" y2="30" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/><path d="M20 10 L28 14 V22 C28 27, 24 30, 20 32 C16 30, 12 27, 12 22 V14 Z" fill="#090b10" stroke="#eab308" stroke-width="1.8"/></svg>',
    },
    {
      id: "ry_compass_gold",
      svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11" fill="#11131a" stroke="#eab308" stroke-width="1.8"/><polygon points="20,11 23,20 20,29 17,20" fill="#facc15"/><circle cx="20" cy="20" r="2" fill="#090b10"/></svg>',
    },
    {
      id: "ry_hourglass_gold",
      svg: '<svg viewBox="0 0 40 40"><path d="M12 9 H28 L20 20 L28 31 H12 L20 20 Z" fill="#18181b" stroke="#eab308" stroke-width="1.8" stroke-linejoin="round"/><polygon points="16,28 24,28 20,23" fill="#facc15"/></svg>',
    },
    {
      id: "ry_wings",
      svg: '<svg viewBox="0 0 40 40"><path d="M19 22 C13 22, 8 17, 7 11 C12 13, 16 15, 19 18 Z" fill="#facc15"/><path d="M21 22 C27 22, 32 17, 33 11 C28 13, 24 15, 21 18 Z" fill="#facc15"/><circle cx="20" cy="20" r="3.5" fill="#18181b" stroke="#eab308" stroke-width="1.6"/></svg>',
    },
  ];
  ROYAL_EXTRA_STICKERS.forEach((st) => {
    ROYAL_DAY_CATEGORY.stickers.some((x) => x.id === st.id) || ROYAL_DAY_CATEGORY.stickers.push(st);
    ALL_DAY_STICKERS.some((x) => x.id === st.id) || ALL_DAY_STICKERS.push(st);
    DAY_STICKER_MAP.set(st.id, st.svg);
  });
  const CYBERPUNK_EXTRA_STICKERS = [
    {
      id: "cyb_hand",
      svg: '<svg viewBox="0 0 40 40"><rect x="13" y="18" width="14" height="12" rx="3" fill="#160c2e" stroke="#00f0ff" stroke-width="1.6"/><line x1="15" y1="10" x2="15" y2="18" stroke="#ff2a85" stroke-width="2.4" stroke-linecap="round"/><line x1="20" y1="8" x2="20" y2="18" stroke="#00f0ff" stroke-width="2.4" stroke-linecap="round"/><line x1="25" y1="10" x2="25" y2="18" stroke="#ff2a85" stroke-width="2.4" stroke-linecap="round"/></svg>',
    },
    {
      id: "cyb_eye",
      svg: '<svg viewBox="0 0 40 40"><path d="M7 20 Q20 10 33 20 Q20 30 7 20 Z" fill="#0c0717" stroke="#00f0ff" stroke-width="1.8"/><circle cx="20" cy="20" r="5" fill="#ff2a85"/><circle cx="20" cy="20" r="2" fill="#00f0ff"/></svg>',
    },
    {
      id: "cyb_bike",
      svg: '<svg viewBox="0 0 40 40"><circle cx="12" cy="26" r="4.5" fill="none" stroke="#00f0ff" stroke-width="2"/><circle cx="28" cy="26" r="4.5" fill="none" stroke="#00f0ff" stroke-width="2"/><path d="M12 26 L18 17 H26 L28 26" fill="none" stroke="#ff2a85" stroke-width="2.4" stroke-linejoin="round"/></svg>',
    },
    {
      id: "cyb_disk",
      svg: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11" fill="#160c2e" stroke="#00f0ff" stroke-width="1.8"/><circle cx="20" cy="20" r="4" fill="#ff2a85"/><line x1="20" y1="9" x2="20" y2="16" stroke="#00f0ff" stroke-width="1.6"/></svg>',
    },
    {
      id: "cyb_cube",
      svg: '<svg viewBox="0 0 40 40"><polygon points="20,8 31,14 31,26 20,32 9,26 9,14" fill="#0f0a1e" stroke="#00f0ff" stroke-width="1.7" stroke-linejoin="round"/><polyline points="9,14 20,20 31,14" fill="none" stroke="#ff2a85" stroke-width="1.6"/><line x1="20" y1="20" x2="20" y2="32" stroke="#ff2a85" stroke-width="1.6"/></svg>',
    },
    {
      id: "cyb_tower",
      svg: '<svg viewBox="0 0 40 40"><polygon points="20,10 13,31 27,31" fill="none" stroke="#00f0ff" stroke-width="1.8" stroke-linejoin="round"/><circle cx="20" cy="10" r="2.6" fill="#ff2a85"/><path d="M13 13 A9 9 0 0 1 27 13" fill="none" stroke="#ff2a85" stroke-width="1.5" stroke-linecap="round"/></svg>',
    },
    {
      id: "cyb_mask",
      svg: '<svg viewBox="0 0 40 40"><polygon points="10,14 30,14 27,29 20,32 13,29" fill="#160c2e" stroke="#ff2a85" stroke-width="1.7" stroke-linejoin="round"/><rect x="13" y="18" width="14" height="4" rx="1.5" fill="#00f0ff"/></svg>',
    },
    {
      id: "cyb_crystal",
      svg: '<svg viewBox="0 0 40 40"><polygon points="20,7 29,18 20,33 11,18" fill="#0f0a1e" stroke="#00f0ff" stroke-width="1.8" stroke-linejoin="round"/><polygon points="20,12 24,18 20,27 16,18" fill="#ff2a85"/></svg>',
    },
    {
      id: "cyb_terminal",
      svg: '<svg viewBox="0 0 40 40"><rect x="8" y="10" width="24" height="20" rx="3" fill="#070410" stroke="#00ff9d" stroke-width="1.7"/><polyline points="13,17 17,20 13,23" fill="none" stroke="#00ff9d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="20" y1="23" x2="26" y2="23" stroke="#ff2a85" stroke-width="2" stroke-linecap="round"/></svg>',
    },
    {
      id: "cyb_dragon",
      svg: '<svg viewBox="0 0 40 40"><path d="M10 27 Q14 14 20 18 Q26 22 30 11" fill="none" stroke="#ff2a85" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="11" r="3" fill="#00f0ff"/><circle cx="10" cy="27" r="2.2" fill="#00ff9d"/></svg>',
    },
  ];
  CYBERPUNK_EXTRA_STICKERS.forEach((st) => {
    CYBERPUNK_DAY_CATEGORY.stickers.some((x) => x.id === st.id) || CYBERPUNK_DAY_CATEGORY.stickers.push(st);
    ALL_DAY_STICKERS.some((x) => x.id === st.id) || ALL_DAY_STICKERS.push(st);
    DAY_STICKER_MAP.set(st.id, st.svg);
  });
  const ROYAL_BEHAVIORS = [
    "ry_throne_aura",
    "ry_gold_rain",
    "ry_crown_float",
    "ry_scepter_wave",
    "ry_royal_salute",
    "ry_obsidian_pulse",
    "ry_diamond_spin",
    "ry_velvet_bow",
  ];
  CYBERPUNK_BEHAVIORS.push(
    "cyb_laser_sweep",
    "cyb_emp_burst",
    "cyb_cyber_dash",
    "cyb_neon_wave",
    "cyb_hack_stream",
    "cyb_hologram_clone",
  );
  const ROYAL_SPECIAL_IMPS = [
    {
      type: "royal_guard",
      label: "Королевский страж",
      tint: "#eab308",
      stickerId: "ry_crest",
    },
    {
      type: "royal_jester",
      label: "Золотой шут",
      tint: "#facc15",
      stickerId: "ry_mask",
    },
    {
      type: "royal_prince",
      label: "Тёмный принц",
      tint: "#fde047",
      stickerId: "ry_crown",
    },
    {
      type: "royal_knight",
      label: "Обсидиановый рыцарь",
      tint: "#d97706",
      stickerId: "ry_coat",
    },
    {
      type: "royal_treasurer",
      label: "Хранитель казны",
      tint: "#f59e0b",
      stickerId: "ry_ingot",
    },
    {
      type: "royal_shadow_lord",
      label: "Лорд теней",
      tint: "#fbbf24",
      stickerId: "ry_ruby",
    },
  ];
  CYBERPUNK_SPECIAL_IMPS.push(
    {
      type: "cyb_samurai",
      label: "Неон-самурай",
      tint: "#00f0ff",
      stickerId: "cyb_katana",
    },
    {
      type: "cyb_virus",
      label: "Вирус-призрак",
      tint: "#00ff9d",
      stickerId: "cyb_terminal",
    },
    {
      type: "cyb_hacker",
      label: "Хакер-бот",
      tint: "#ff2a85",
      stickerId: "cyb_chip",
    },
    {
      type: "cyb_phantom",
      label: "Кибер-фантом",
      tint: "#c084fc",
      stickerId: "cyb_mask",
    },
  );
  function simulateSpecial(dt) {
    for (const c of creatures) {
      if (c.isDragging) continue;
      if (c.behavior === "ry_gold_rain" || c.behavior === "ry_royal_salute") {
        c.hopOffset = 4 * -Math.abs(Math.sin(c.actionElapsed * 5.5));
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnSparkle(c.x + 44 * (Math.random() - 0.5), c.y - 28, 3, Math.random() < 0.5 ? "#facc15" : "#fef08a");
          spawnNote(
            c.x + 26 * (Math.random() - 0.5),
            c.y - 24,
            c.behavior === "ry_royal_salute" ? "👑" : "✦",
            "#facc15",
          );
          c.auxTimer = 0.45;
        }
      } else if (c.behavior === "ry_throne_aura" || c.behavior === "ry_crown_float") {
        c.hopOffset = Math.sin(c.actionElapsed * 3.5) * 3.5 - 4;
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnSparkle(c.x, c.y - 26, 2, "#fde047");
          c.auxTimer = 0.55;
        }
      } else if (c.behavior === "ry_scepter_wave" || c.behavior === "ry_velvet_bow")
        c.spinAngle = Math.sin(c.actionElapsed * 4.5) * 0.2;
      else if (c.behavior === "ry_obsidian_pulse") {
        const p = Math.sin(c.actionElapsed * 7);
        c.squashX = 1 + p * 0.1;
        c.squashY = 1 - p * 0.1;
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          ripples.push({
            x: c.x,
            y: c.y,
            r: 16,
            alpha: 0.72,
          });
          c.auxTimer = 1.1;
        }
      } else if (c.behavior === "ry_diamond_spin") {
        c.spinAngle += dt * 4.6;
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnSparkle(c.x, c.y, 2, "#fef08a");
          c.auxTimer = 0.28;
        }
      } else if (c.behavior === "cyb_laser_sweep") {
        c.spinAngle = Math.sin(c.actionElapsed * 6) * 0.12;
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnSparkle(
            c.x + Math.cos(c.actionElapsed * 8) * 28,
            c.y + Math.sin(c.actionElapsed * 8) * 18,
            2,
            "#00f0ff",
          );
          c.auxTimer = 0.22;
        }
      } else if (c.behavior === "cyb_emp_burst") {
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          ripples.push({
            x: c.x,
            y: c.y,
            r: 14,
            alpha: 0.85,
          });
          spawnSparkle(c.x, c.y, 4, "#00ff9d");
          c.auxTimer = 0.95;
        }
      } else if (c.behavior === "cyb_cyber_dash") {
        c.x += c.facing * 2.1;
        c.x > width - 68 && (c.facing = -1);
        c.x < 68 && (c.facing = 1);
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          spawnSparkle(c.x - c.facing * 24, c.y, 2, "#ff2a85");
          c.auxTimer = 0.18;
        }
      } else if (c.behavior === "cyb_neon_wave") {
        c.hopOffset = Math.sin(c.actionElapsed * 8) * 5;
        c.spinAngle = Math.cos(c.actionElapsed * 8) * 0.14;
      } else if (c.behavior === "cyb_hack_stream") {
        c.auxTimer -= dt;
        if (c.auxTimer <= 0) {
          const toks = ["0xFF", "101", "SYS", "⚡"];
          spawnNote(
            c.x + 30 * (Math.random() - 0.5),
            c.y - 26,
            toks[Math.floor(Math.random() * toks.length)],
            "#00ff9d",
          );
          c.auxTimer = 0.42;
        }
      } else c.behavior === "cyb_hologram_clone" && (c.x += Math.sin(c.actionElapsed * 22) * 0.9);
    }
  }
  function drawUniversalBadgesOverlay() {
    drawBadges();
    for (const c of creatures) {
      const bobY = Math.sin(c.phase || 0) * 3.5;
      const drawX = c.x;
      const drawY = c.y + bobY + (c.hopOffset || 0);
      const r = c.radius || 34;
      if (c.behavior === "ry_crown_float" || c.behavior === "ry_throne_aura") {
        ctx.save();
        ctx.translate(drawX, drawY - r - 12 + Math.sin((c.phase || 0) * 3) * 2.5);
        ctx.fillStyle = "#facc15";
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(-11, 5);
        ctx.lineTo(-9, -6);
        ctx.lineTo(-3, -1);
        ctx.lineTo(0, -9);
        ctx.lineTo(3, -1);
        ctx.lineTo(9, -6);
        ctx.lineTo(11, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (c.behavior === "cyb_laser_sweep") {
        const sweepY = drawY - r + ((c.actionElapsed * 70) % (r * 2));
        ctx.save();
        ctx.strokeStyle = "rgba(0, 240, 255, 0.85)";
        ctx.shadowColor = "#00f0ff";
        ctx.shadowBlur = 8;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(drawX - r - 4, sweepY);
        ctx.lineTo(drawX + r + 4, sweepY);
        ctx.stroke();
        ctx.restore();
      } else if (c.behavior === "cyb_hologram_clone") {
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.strokeStyle = "#ff2a85";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(drawX - r + 7, drawY - r - 4, r * 2, r * 2, 13);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
  const PX_PACKS = ["cyberpunk", "royal", "biohazard"];
  const pxR = (x, y) => x + Math.random() * (y - x);
  const pxPick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pxClamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pxHash = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  function pxActivePack() {
    try {
      const p = getActiveStylePack();
      return PX_PACKS.indexOf(p) >= 0 ? p : null;
    } catch (e) {
      return null;
    }
  }
  function pxThemePack() {
    let th = "";
    try {
      th = String(getCurrentWorldTheme() || "");
    } catch (e) {}
    if (th.indexOf("cyberpunk") === 0) return "cyberpunk";
    if (th.indexOf("royal") === 0) return "royal";
    if (th.indexOf("biohazard") === 0) return "biohazard";
    return null;
  }
  const pxSv = (s) => '<svg viewBox="0 0 40 40">' + s + "</svg>";
  const pxC = (cx, cy, r, f, s, w) =>
    '<circle cx="' +
    cx +
    '" cy="' +
    cy +
    '" r="' +
    r +
    '" fill="' +
    f +
    '"' +
    (s ? ' stroke="' + s + '" stroke-width="' + (w || 1.5) + '"' : "") +
    "/>";
  const pxRc = (x, y, w, h, rx, f, s, sw) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    rx +
    '" fill="' +
    f +
    '"' +
    (s ? ' stroke="' + s + '" stroke-width="' + (sw || 1.5) + '"' : "") +
    "/>";
  const pxP = (d, f, s, sw) =>
    '<path d="' +
    d +
    '" fill="' +
    f +
    '"' +
    (s
      ? ' stroke="' + s + '" stroke-width="' + (sw || 1.6) + '" stroke-linecap="round" stroke-linejoin="round"'
      : "") +
    "/>";
  const pxPg = (pts, f, s, sw) =>
    '<polygon points="' +
    pts +
    '" fill="' +
    f +
    '"' +
    (s ? ' stroke="' + s + '" stroke-width="' + (sw || 1.5) + '" stroke-linejoin="round"' : "") +
    "/>";
  const pxL = (x1, y1, x2, y2, s, sw) =>
    '<line x1="' +
    x1 +
    '" y1="' +
    y1 +
    '" x2="' +
    x2 +
    '" y2="' +
    y2 +
    '" stroke="' +
    s +
    '" stroke-width="' +
    (sw || 1.6) +
    '" stroke-linecap="round"/>';
  const pxSmile = (col, y) => pxP("M14 " + y + " Q20 " + (y + 5) + " 26 " + y, "none", col, 2);
  const PX_NEW_STICKERS = {
    cyberpunk: [
      [
        "cyb2_neon_cat",
        pxP("M10 31 V13 L16 19 H24 L30 13 V31 Z", "#160c2e", "#ff2a85", 2) +
          pxC(16, 25, 1.7, "#00f0ff") +
          pxC(24, 25, 1.7, "#00f0ff") +
          pxP("M18 28 Q20 30 22 28", "none", "#00f0ff", 1.4),
      ],
      [
        "cyb2_hologram",
        pxPg("14,32 26,32 23,25 17,25", "#160c2e", "#00f0ff", 1.6) +
          pxPg("20,25 9,8 31,8", "rgba(0,240,255,0.25)", "#00f0ff", 1.2) +
          pxC(20, 16, 3, "#ff2a85"),
      ],
      [
        "cyb2_battery",
        pxRc(9, 14, 20, 13, 3, "#160c2e", "#00f0ff", 1.8) +
          pxRc(29, 18, 3, 5, 1, "#00f0ff") +
          pxPg("20,15 15,21 19,21 18,26 24,19 20,19", "#00ff9d"),
      ],
      [
        "cyb2_ramen",
        pxP("M8 20 H32 C32 28 27 33 20 33 C13 33 8 28 8 20 Z", "#160c2e", "#ff6b35", 1.8) +
          pxP("M12 20 Q15 15 18 20 Q21 15 24 20 Q27 15 29 20", "none", "#fde047", 1.6) +
          pxL(24, 6, 30, 19, "#00f0ff", 1.6) +
          pxL(28, 6, 33, 18, "#ff2a85", 1.6),
      ],
      [
        "cyb2_vending",
        pxRc(10, 7, 20, 26, 3, "#160c2e", "#00f0ff", 1.8) +
          pxRc(13, 10, 14, 12, 1.5, "#0c0717", "#ff2a85", 1.2) +
          pxRc(14, 26, 12, 4, 1, "#00ff9d"),
      ],
      [
        "cyb2_firewall",
        pxRc(7, 9, 26, 22, 2, "#160c2e", "#ff6b35", 1.6) +
          pxL(7, 16, 33, 16, "#ff6b35", 1.2) +
          pxL(7, 23, 33, 23, "#ff6b35", 1.2) +
          pxL(17, 9, 17, 16, "#ff6b35", 1.2) +
          pxL(25, 16, 25, 23, "#ff6b35", 1.2) +
          pxP("M20 31 C15 27 18 23 20 19 C22 23 25 27 20 31 Z", "#ffd166"),
      ],
      [
        "cyb2_glitch_heart",
        pxP("M18 31 C9 25 7 17 12 13 C15 11 18 13 19 15 C20 13 23 11 26 13 C31 17 27 25 18 31 Z", "#00f0ff") +
          pxP(
            "M22 31 C13 25 11 17 16 13 C19 11 22 13 23 15 C24 13 27 11 30 13 C35 17 31 25 22 31 Z",
            "rgba(255,42,133,0.8)",
          ),
      ],
      [
        "cyb2_terminal",
        pxRc(6, 9, 28, 22, 3, "#0c0717", "#00ff9d", 1.8) +
          pxP("M11 16 L16 20 L11 24", "none", "#00ff9d", 2) +
          pxL(19, 25, 27, 25, "#00ff9d", 2),
      ],
      [
        "cyb2_face_robot",
        pxRc(8, 9, 24, 23, 5, "#1f1640", "#00f0ff", 1.8) +
          pxRc(12, 16, 6, 4, 1, "#00ff9d") +
          pxRc(22, 16, 6, 4, 1, "#00ff9d") +
          pxRc(13, 25, 14, 4, 1, "#0c0717", "#00f0ff", 1) +
          pxL(17, 25, 17, 29, "#00f0ff", 1) +
          pxL(23, 25, 23, 29, "#00f0ff", 1) +
          pxL(20, 9, 20, 4, "#ff2a85", 1.8) +
          pxC(20, 4, 1.8, "#ff2a85"),
      ],
      [
        "cyb2_face_visor",
        pxC(20, 20, 12, "#2a1847", "#e879f9", 1.6) +
          pxRc(9, 15, 22, 7, 3.5, "#ff2a85", "#00f0ff", 1.4) +
          pxSmile("#00f0ff", 27),
      ],
      [
        "cyb2_face_glitch",
        pxC(18, 20, 11, "rgba(0,240,255,0.7)") +
          pxC(22, 20, 11, "rgba(255,42,133,0.7)") +
          pxC(16, 17, 1.8, "#0c0717") +
          pxC(24, 17, 1.8, "#0c0717") +
          pxSmile("#0c0717", 24),
      ],
      [
        "cyb2_face_cyclops",
        pxC(20, 20, 12, "#160c2e", "#00f0ff", 1.6) +
          pxC(20, 18, 6, "#0c0717", "#ff2a85", 1.6) +
          pxC(20, 18, 2.6, "#ff2a85") +
          pxP("M14 27 Q20 31 26 27", "none", "#00f0ff", 1.8),
      ],
      [
        "cyb2_face_pixel",
        pxRc(8, 8, 24, 24, 2, "#00f0ff") +
          pxRc(13, 14, 4, 4, 0, "#0c0717") +
          pxRc(23, 14, 4, 4, 0, "#0c0717") +
          pxRc(12, 23, 4, 3, 0, "#0c0717") +
          pxRc(16, 26, 8, 3, 0, "#0c0717") +
          pxRc(24, 23, 4, 3, 0, "#0c0717"),
      ],
      [
        "cyb2_face_wink",
        pxC(20, 20, 12, "#ff2a85", "#00f0ff", 1.6) +
          pxC(15, 17, 2, "#0c0717") +
          pxP("M22 17 H28", "none", "#0c0717", 2) +
          pxP("M13 25 Q20 32 27 25", "none", "#0c0717", 2),
      ],
    ],
    royal: [
      [
        "ry2_candelabra",
        pxL(20, 32, 20, 18, "#eab308", 2.4) +
          pxP("M10 16 Q10 24 20 24 Q30 24 30 16", "none", "#eab308", 2.2) +
          pxRc(8, 10, 4, 7, 1, "#fef3c7") +
          pxRc(18, 8, 4, 9, 1, "#fef3c7") +
          pxRc(28, 10, 4, 7, 1, "#fef3c7") +
          pxP("M10 6 C8 9 12 9 10 6 M20 3 C17 7 23 7 20 3 M30 6 C28 9 32 9 30 6", "#facc15") +
          pxRc(14, 31, 12, 3, 1, "#eab308"),
      ],
      [
        "ry2_chess_king",
        pxP("M13 32 H27 L25 20 H15 Z", "#18181b", "#eab308", 1.8) +
          pxC(20, 16, 4.5, "#18181b", "#eab308", 1.8) +
          pxL(20, 6, 20, 11, "#facc15", 2) +
          pxL(17.5, 8, 22.5, 8, "#facc15", 2) +
          pxRc(11, 31, 18, 3, 1, "#eab308"),
      ],
      [
        "ry2_castle",
        pxRc(9, 16, 22, 16, 1, "#18181b", "#eab308", 1.8) +
          pxPg(
            "9,16 9,10 13,10 13,13 17,13 17,10 23,10 23,13 27,13 27,10 31,10 31,16",
            "#18181b",
            "#eab308",
            1.6,
          ) +
          pxP("M16 32 V25 A4 4 0 0 1 24 25 V32", "#eab308"),
      ],
      [
        "ry2_harp",
        pxP("M12 32 Q9 12 20 8 Q31 10 28 20 L12 32", "#18181b", "#eab308", 2) +
          pxL(15, 26, 22, 12, "#fef08a", 1.1) +
          pxL(18, 28, 24, 13, "#fef08a", 1.1) +
          pxL(21, 29, 26, 15, "#fef08a", 1.1),
      ],
      [
        "ry2_monocle",
        pxC(18, 17, 8.5, "rgba(250,204,21,0.15)", "#eab308", 2.4) +
          pxP("M24 23 Q30 27 27 34", "none", "#facc15", 1.6) +
          pxP("M13 14 Q15 11 19 11", "none", "#fef9c3", 1.4),
      ],
      [
        "ry2_wax_scroll",
        pxRc(10, 8, 20, 24, 3, "#fef3c7", "#b45309", 1.5) +
          pxL(14, 14, 26, 14, "#78350f", 1.4) +
          pxL(14, 19, 26, 19, "#78350f", 1.4) +
          pxC(25, 27, 4.5, "#b91c1c", "#fca5a5", 1.1) +
          pxPg(
            "25,24.6 25.9,26.5 28,26.8 26.4,28.2 26.8,30.2 25,29.2 23.2,30.2 23.6,28.2 22,26.8 24.1,26.5",
            "#facc15",
          ),
      ],
      [
        "ry2_pearls",
        pxP("M8 14 Q20 38 32 14", "none", "#fef08a", 1) +
          [
            [9, 17],
            [11.5, 22],
            [15, 26],
            [20, 28],
            [25, 26],
            [28.5, 22],
            [31, 17],
          ]
            .map((p) => pxC(p[0], p[1], 2.6, "#fff", "#d4d4d8", 0.8))
            .join(""),
      ],
      [
        "ry2_gem_goblet",
        pxP("M11 9 H29 L26 20 A6 6 0 0 1 14 20 Z", "#18181b", "#eab308", 2) +
          pxL(20, 26, 20, 31, "#eab308", 2.4) +
          pxRc(13, 31, 14, 3, 1, "#eab308") +
          pxPg("20,12 23,16 20,20 17,16", "#dc2626", "#fef08a", 1),
      ],
      [
        "ry2_face_king",
        pxC(20, 23, 11, "#fde68a", "#b45309", 1.5) +
          pxPg("10,15 11,6 16,11 20,5 24,11 29,6 30,15", "#eab308", "#fef08a", 1.4) +
          pxC(16, 22, 1.5, "#3b1d0a") +
          pxC(24, 22, 1.5, "#3b1d0a") +
          pxSmile("#3b1d0a", 27),
      ],
      [
        "ry2_face_monocle",
        pxC(20, 20, 12, "#18181b", "#eab308", 1.8) +
          pxC(15, 18, 1.8, "#facc15") +
          pxC(25, 18, 4.2, "none", "#facc15", 1.6) +
          pxC(25, 18, 1.8, "#facc15") +
          pxP("M29 21 Q32 26 30 32", "none", "#facc15", 1.2) +
          pxP("M14 26 Q20 30 26 26", "none", "#facc15", 1.8),
      ],
      [
        "ry2_face_mask",
        pxC(20, 21, 12, "#fde68a", "#b45309", 1.4) +
          pxP("M8 17 Q20 10 32 17 Q30 24 22 21 Q20 20 18 21 Q10 24 8 17 Z", "#18181b", "#eab308", 1.8) +
          pxC(14.5, 18, 1.6, "#facc15") +
          pxC(25.5, 18, 1.6, "#facc15") +
          pxP("M14 27 Q20 32 26 27", "none", "#7f1d1d", 2),
      ],
      [
        "ry2_face_queen",
        pxC(20, 23, 11, "#fde68a", "#b45309", 1.5) +
          pxP("M11 15 Q20 3 29 15 Z", "#eab308", "#fef08a", 1.4) +
          pxC(20, 10, 1.8, "#dc2626") +
          pxC(16, 22, 1.5, "#3b1d0a") +
          pxC(24, 22, 1.5, "#3b1d0a") +
          pxP("M15 27 Q20 31 25 27", "none", "#be123c", 2.2),
      ],
      [
        "ry2_face_golden",
        pxC(20, 20, 12, "#eab308", "#fef08a", 1.6) +
          pxRc(9, 15, 10, 6, 2, "#0c0a09") +
          pxRc(21, 15, 10, 6, 2, "#0c0a09") +
          pxL(19, 17, 21, 17, "#0c0a09", 1.6) +
          pxP("M13 26 Q20 32 27 26", "none", "#78350f", 2),
      ],
      [
        "ry2_face_count",
        pxC(20, 21, 11, "#e7e5e4", "#a8a29e", 1.3) +
          pxPg("6,34 13,17 17,26 20,19 23,26 27,17 34,34", "#18181b", "#eab308", 1.4) +
          pxC(16, 20, 1.6, "#991b1b") +
          pxC(24, 20, 1.6, "#991b1b") +
          pxP("M16 26 Q20 28 24 26", "none", "#18181b", 1.8) +
          pxPg("17.5,26.5 18.6,29.5 19.6,26.8", "#fff"),
      ],
    ],
    biohazard: [
      [
        "bh2_virus",
        pxC(20, 20, 8, "#365314", "#a3e635", 1.8) +
          [0, 1, 2, 3, 4, 5, 6, 7]
            .map((i) => {
              const an = (i * Math.PI) / 4;
              return (
                pxL(
                  20 + Math.cos(an) * 8,
                  20 + Math.sin(an) * 8,
                  20 + Math.cos(an) * 13,
                  20 + Math.sin(an) * 13,
                  "#a3e635",
                  2,
                ) + pxC(20 + Math.cos(an) * 13.5, 20 + Math.sin(an) * 13.5, 1.8, "#bef264")
              );
            })
            .join("") +
          pxC(17, 18, 1.6, "#d9f99d") +
          pxC(23, 22, 1.2, "#d9f99d"),
      ],
      [
        "bh2_test_tube",
        pxP("M15 8 V28 A5 5 0 0 0 25 28 V8", "#1c2419", "#a3e635", 1.8) +
          pxP("M15 21 H25 V28 A5 5 0 0 1 15 28 Z", "#84cc16") +
          pxL(13, 8, 27, 8, "#a3e635", 2) +
          pxC(19, 24, 1.3, "#d9f99d") +
          pxC(22, 21, 1, "#d9f99d"),
      ],
      [
        "bh2_petri",
        '<ellipse cx="20" cy="24" rx="14" ry="6" fill="#1c2419" stroke="#a3e635" stroke-width="1.6"/><ellipse cx="20" cy="21" rx="14" ry="6" fill="rgba(163,230,53,0.2)" stroke="#a3e635" stroke-width="1.6"/>' +
          pxC(15, 21, 2.4, "#84cc16") +
          pxC(22, 19, 3, "#bef264") +
          pxC(25, 23, 1.8, "#65a30d"),
      ],
      [
        "bh2_slime",
        pxP(
          "M9 20 C9 10 31 10 31 20 C31 24 28 25 27 24 C26 29 23 29 23 24 C22 26 18 26 17 24 C16 30 12 30 12 25 C10 25 9 23 9 20 Z",
          "#84cc16",
          "#bef264",
          1.4,
        ) +
          pxC(16, 17, 2.2, "#f7fee7") +
          pxC(24, 17, 2.2, "#f7fee7") +
          pxC(16.5, 17.5, 1, "#1a2e05") +
          pxC(24.5, 17.5, 1, "#1a2e05"),
      ],
      [
        "bh2_hazmat",
        pxC(20, 20, 12, "#eab308", "#713f12", 1.6) +
          pxC(20, 20, 8, "#0f1310", "#a3e635", 1.6) +
          pxP("M15 17 Q20 14 25 17", "none", "#bef264", 1.2) +
          pxRc(16, 31, 8, 4, 1, "#475569"),
      ],
      [
        "bh2_toxic_skull",
        pxC(20, 17, 10, "#d9f99d", "#4d7c0f", 1.5) +
          pxRc(14, 24, 12, 8, 2, "#d9f99d", "#4d7c0f", 1.3) +
          pxC(16, 17, 3, "#1a2e05") +
          pxC(24, 17, 3, "#1a2e05") +
          pxPg("20,20 18.5,23 21.5,23", "#1a2e05") +
          pxL(17, 27, 17, 31, "#4d7c0f", 1) +
          pxL(20, 27, 20, 31, "#4d7c0f", 1) +
          pxL(23, 27, 23, 31, "#4d7c0f", 1),
      ],
      [
        "bh2_vial_cross",
        pxRc(14, 9, 12, 22, 4, "#1c2419", "#a3e635", 1.8) +
          pxRc(17, 6, 6, 4, 1, "#475569") +
          pxRc(19, 15, 2, 10, 0, "#ef4444") +
          pxRc(16, 19, 8, 2, 0, "#ef4444"),
      ],
      [
        "bh2_drum_leak",
        pxRc(10, 9, 20, 22, 3, "#3f3f46", "#eab308", 1.6) +
          pxL(10, 15, 30, 15, "#eab308", 1.6) +
          pxL(10, 25, 30, 25, "#eab308", 1.6) +
          pxP("M26 31 C24 34 28 36 26 31", "#a3e635", "#a3e635", 1.4) +
          pxC(20, 20, 3, "#a3e635"),
      ],
      [
        "bh2_face_mask",
        pxC(20, 20, 12, "#d9f99d", "#4d7c0f", 1.4) +
          pxC(15, 16, 1.7, "#1a2e05") +
          pxC(25, 16, 1.7, "#1a2e05") +
          pxP("M9 21 H31 L28 31 Q20 34 12 31 Z", "#e2e8f0", "#64748b", 1.4) +
          pxL(14, 25, 26, 25, "#94a3b8", 1),
      ],
      [
        "bh2_face_gas",
        pxC(20, 19, 11, "#3f3f46", "#84cc16", 1.5) +
          pxC(15.5, 17, 3.6, "#a3e635", "#1c2419", 1.2) +
          pxC(24.5, 17, 3.6, "#a3e635", "#1c2419", 1.2) +
          pxRc(16, 24, 8, 9, 3, "#27272a", "#84cc16", 1.3) +
          pxL(18, 27, 22, 27, "#84cc16", 1) +
          pxL(18, 30, 22, 30, "#84cc16", 1),
      ],
      [
        "bh2_face_sick",
        pxC(20, 20, 12, "#a3e635", "#4d7c0f", 1.5) +
          pxL(12, 16, 17, 18, "#1a2e05", 1.8) +
          pxL(28, 16, 23, 18, "#1a2e05", 1.8) +
          pxP("M13 28 Q16 24 20 28 Q24 32 27 28", "none", "#1a2e05", 2) +
          pxC(30, 22, 2, "#38bdf8"),
      ],
      [
        "bh2_face_zombie",
        pxC(20, 20, 12, "#84cc16", "#365314", 1.5) +
          pxC(15, 17, 3.2, "#f7fee7", "#365314", 1) +
          pxC(25, 17, 2.2, "#f7fee7", "#365314", 1) +
          pxC(15.5, 17, 1, "#1a2e05") +
          pxC(25, 17, 0.8, "#1a2e05") +
          pxRc(13, 25, 14, 5, 1.5, "#1a2e05") +
          pxL(17, 25, 17, 30, "#d9f99d", 1.2) +
          pxL(23, 25, 23, 30, "#d9f99d", 1.2) +
          pxP("M27 9 L30 14", "none", "#365314", 1.6),
      ],
      [
        "bh2_face_dizzy",
        pxC(20, 20, 12, "#bef264", "#4d7c0f", 1.5) +
          pxP("M12 17 a3 3 0 1 1 3 3 a1.5 1.5 0 1 1 -1.5 -1.5", "none", "#1a2e05", 1.3) +
          pxP("M25 17 a3 3 0 1 1 3 3 a1.5 1.5 0 1 1 -1.5 -1.5", "none", "#1a2e05", 1.3) +
          pxP("M14 28 Q17 25 20 28 Q23 31 26 28", "none", "#1a2e05", 2),
      ],
      [
        "bh2_face_mutant",
        pxC(20, 21, 12, "#a3e635", "#4d7c0f", 1.5) +
          pxC(13, 18, 3, "#f7fee7", "#365314", 1) +
          pxC(27, 18, 3, "#f7fee7", "#365314", 1) +
          pxC(20, 12, 3.4, "#f7fee7", "#365314", 1) +
          pxC(13, 18, 1.2, "#7e22ce") +
          pxC(27, 18, 1.2, "#7e22ce") +
          pxC(20, 12, 1.4, "#7e22ce") +
          pxP("M13 27 Q20 33 27 27", "none", "#1a2e05", 2),
      ],
    ],
  };
  (function () {
    const cats = {
      cyberpunk: CYBERPUNK_DAY_CATEGORY,
      royal: ROYAL_DAY_CATEGORY,
      biohazard: BIOHAZARD_DAY_CATEGORY,
    };
    Object.keys(PX_NEW_STICKERS).forEach((pk) => {
      PX_NEW_STICKERS[pk].forEach((pair) => {
        const st = {
          id: pair[0],
          svg: pxSv(pair[1]),
        };
        cats[pk] && !cats[pk].stickers.some((x) => x.id === st.id) && cats[pk].stickers.push(st);
        ALL_DAY_STICKERS.some((x) => x.id === st.id) || ALL_DAY_STICKERS.push(st);
        DAY_STICKER_MAP.set(st.id, st.svg);
      });
    });
    CYBERPUNK_SPECIAL_IMPS.push(
      {
        type: "cyb2_ramen_chef",
        label: "Неон-рамён шеф",
        tint: "#ff6b35",
        stickerId: "cyb2_ramen",
      },
      {
        type: "cyb2_netrunner",
        label: "Нетраннер",
        tint: "#00ff9d",
        stickerId: "cyb2_face_robot",
      },
      {
        type: "cyb2_holo_idol",
        label: "Голо-айдол",
        tint: "#e879f9",
        stickerId: "cyb2_hologram",
      },
    );
    ROYAL_SPECIAL_IMPS.push(
      {
        type: "ry2_chess_king",
        label: "Шахматный король",
        tint: "#eab308",
        stickerId: "ry2_chess_king",
      },
      {
        type: "ry2_count",
        label: "Граф полуночи",
        tint: "#fbbf24",
        stickerId: "ry2_face_count",
      },
      {
        type: "ry2_harpist",
        label: "Придворный арфист",
        tint: "#facc15",
        stickerId: "ry2_harp",
      },
    );
    BIOHAZARD_SPECIAL_IMPS.push(
      {
        type: "bh2_hazmat",
        label: "Дезактиватор",
        tint: "#eab308",
        stickerId: "bh2_hazmat",
      },
      {
        type: "bh2_mutant",
        label: "Мутант-003",
        tint: "#a3e635",
        stickerId: "bh2_face_mutant",
      },
      {
        type: "bh2_virologist",
        label: "Вирусолог",
        tint: "#84cc16",
        stickerId: "bh2_virus",
      },
    );
  })();
  let pxMaster = null,
    pxNoiseBuf = null,
    pxAudioRef = null;
  function pxAudio() {
    if (!state.soundEnabled) return null;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      audioCtx.state === "suspended" && audioCtx.resume();
      if (pxAudioRef !== audioCtx) {
        pxAudioRef = audioCtx;
        const comp = audioCtx.createDynamicsCompressor();
        comp.threshold.value = -18;
        comp.ratio.value = 6;
        pxMaster = audioCtx.createGain();
        pxMaster.gain.value = 0.9;
        pxMaster.connect(comp);
        comp.connect(audioCtx.destination);
        const len = Math.floor(audioCtx.sampleRate * 1.5);
        pxNoiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        const d = pxNoiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }
  function pxTone(type, f0, f1, dur, vol, delay, opt) {
    const ac = audioCtx;
    const t0 = ac.currentTime + (delay || 0);
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    f1 && f1 !== f0 && o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur);
    g.gain.setValueAtTime(1e-4, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + ((opt && opt.atk) || 0.008));
    g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
    let node = o;
    if (opt && opt.lp) {
      const f = ac.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = opt.lp;
      o.connect(f);
      node = f;
    }
    node.connect(g);
    g.connect(pxMaster);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }
  function pxNoise(dur, vol, ftype, f0, f1, q, delay) {
    const ac = audioCtx;
    const t0 = ac.currentTime + (delay || 0);
    const s = ac.createBufferSource();
    s.buffer = pxNoiseBuf;
    const f = ac.createBiquadFilter();
    f.type = ftype;
    f.Q.value = q || 0.7;
    f.frequency.setValueAtTime(f0, t0);
    f1 && f1 !== f0 && f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(1e-4, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.01, dur / 3));
    g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);
    s.connect(f);
    f.connect(g);
    g.connect(pxMaster);
    s.start(t0, Math.random() * 0.8, dur + 0.05);
  }
  const PX_SND = {
    cyb_tap() {
      pxTone("square", 880, 1320, 0.06, 0.03);
      pxNoise(0.03, 0.03, "highpass", 4e3, 4e3);
    },
    cyb_chirp() {
      pxTone("sine", 1200, 2400, 0.09, 0.035);
      pxTone("sine", 1800, 900, 0.1, 0.02, 0.07);
    },
    cyb_laser() {
      pxTone("sawtooth", 2e3, 180, 0.2, 0.03, 0, {
        lp: 3500,
      });
    },
    cyb_glitch() {
      for (let i = 0; i < 4; i++) pxTone("square", pxR(200, 2400), 0, 0.03, 0.022, i * 0.035);
      pxNoise(0.12, 0.02, "bandpass", pxR(1500, 5e3), 0, 3);
    },
    cyb_arp() {
      [523, 659, 784, 1047].forEach((f, i) => pxTone("triangle", f, f, 0.1, 0.035, i * 0.055));
    },
    cyb_hum() {
      pxTone("sawtooth", 55, 68, 0.5, 0.04, 0, {
        lp: 260,
        atk: 0.12,
      });
      pxTone("sine", 110, 136, 0.5, 0.02, 0, {
        atk: 0.12,
      });
    },
    cyb_crush() {
      pxTone("square", 1200, 140, 0.32, 0.03, 0, {
        lp: 2500,
      });
      pxNoise(0.25, 0.02, "lowpass", 3e3, 300);
    },
    cyb_ok() {
      pxTone("sine", 660, 660, 0.09, 0.04);
      pxTone("sine", 990, 990, 0.16, 0.04, 0.09);
    },
    cyb_modem() {
      for (let i = 0; i < 5; i++) pxTone("square", pxPick([1200, 1800, 2100, 2400]), 0, 0.03, 0.018, i * 0.03);
    },
    ry_chime() {
      const b = pxPick([880, 988, 1175, 1319, 1568]);
      [1, 2.76, 5.4].forEach((m, i) => pxTone("sine", b * m, b * m, 0.9 - i * 0.2, 0.035 / (i + 1)));
    },
    ry_pluck() {
      const f = pxPick([392, 523, 659, 784]);
      pxTone("triangle", f, f, 0.5, 0.05, 0, {
        atk: 0.004,
      });
      pxTone("sine", f * 2, f * 2, 0.3, 0.02);
    },
    ry_harp() {
      [523, 659, 784, 988, 1175, 1319].forEach((f, i) =>
        pxTone("triangle", f, f, 0.45, 0.04, i * 0.06, {
          atk: 0.004,
        }),
      );
    },
    ry_coin() {
      pxTone("square", 2400, 2400, 0.05, 0.012);
      pxTone("sine", 3200, 3200, 0.22, 0.03, 0.04);
      pxNoise(0.05, 0.02, "highpass", 6e3, 6e3);
      pxTone("sine", 3800, 3800, 0.3, 0.02, 0.1);
    },
    ry_swell() {
      pxTone("triangle", 196, 196, 0.6, 0.04, 0, {
        lp: 700,
        atk: 0.18,
      });
      pxTone("triangle", 197.6, 197.6, 0.6, 0.04, 0, {
        lp: 700,
        atk: 0.18,
      });
    },
    ry_shimmer() {
      pxTone("sine", 1568, 784, 0.4, 0.03);
      pxTone("sine", 2093, 1046, 0.45, 0.02, 0.05);
      pxNoise(0.35, 0.012, "highpass", 5e3, 3e3);
    },
    ry_sword() {
      pxNoise(0.26, 0.05, "bandpass", 1800, 7e3, 2.5);
      pxTone("sine", 3200, 3200, 0.35, 0.02, 0.12);
    },
    ry_fanfare() {
      [
        [262, 0],
        [330, 0.14],
        [392, 0.28],
        [523, 0.42],
      ].forEach((p, i) =>
        pxTone("sawtooth", p[0], p[0], i === 3 ? 0.5 : 0.16, 0.035, p[1], {
          lp: 1400,
          atk: 0.02,
        }),
      );
    },
    ry_bell_low() {
      pxTone("sine", 261, 261, 1.1, 0.05);
      pxTone("sine", 626, 626, 0.8, 0.02);
      pxTone("sine", 523, 523, 0.9, 0.02);
    },
    ry_gold_hit() {
      [1568, 2093, 2637].forEach((f, i) => pxTone("sine", f, f * 1.01, 0.5, 0.025, i * 0.04));
    },
    bh_squelch() {
      pxTone("sine", 300, 110, 0.14, 0.05);
      pxNoise(0.12, 0.04, "lowpass", 900, 200, 0.8);
    },
    bh_pop() {
      pxTone("sine", pxR(500, 900), pxR(1200, 1800), 0.05, 0.045);
    },
    bh_bubbles() {
      for (let i = 0; i < 4; i++) pxTone("sine", pxR(350, 800), pxR(900, 1500), 0.06, 0.04, i * pxR(0.05, 0.09));
    },
    bh_cauldron() {
      pxNoise(0.45, 0.035, "lowpass", 260, 180, 0.9);
      pxTone("sine", 70, 85, 0.45, 0.04, 0, {
        atk: 0.1,
      });
      for (let i = 0; i < 3; i++) pxTone("sine", pxR(300, 600), pxR(700, 1100), 0.05, 0.03, 0.08 + i * 0.12);
    },
    bh_hiss() {
      pxNoise(0.5, 0.045, "highpass", 2500, 6e3, 0.8);
      pxTone("sine", 400, 100, 0.4, 0.025);
    },
    bh_geiger() {
      pxNoise(0.008, 0.07, "highpass", 1800, 1800);
      Math.random() < 0.5 && pxNoise(0.008, 0.06, "highpass", 2200, 2200, 0.7, 0.05 + Math.random() * 0.05);
    },
    bh_geiger_burst() {
      for (let i = 0; i < 6; i++) pxNoise(0.008, 0.05, "highpass", 1800, 1800, 0.7, i * pxR(0.08, 0.35));
    },
    bh_alarm() {
      pxTone("square", 880, 880, 0.09, 0.02, 0, {
        lp: 2e3,
      });
      pxTone("square", 660, 660, 0.09, 0.02, 0.11, {
        lp: 2e3,
      });
    },
    bh_splat() {
      pxNoise(0.16, 0.07, "lowpass", 1e3, 200, 0.8);
      pxTone("sine", 220, 60, 0.2, 0.06);
    },
    bh_sizzle() {
      pxNoise(0.38, 0.035, "highpass", 3500, 5500, 0.9);
      for (let i = 0; i < 5; i++) pxNoise(0.01, 0.04, "highpass", 3e3, 3e3, 0.7, Math.random() * 0.35);
    },
  };
  const PX_VAR = {
    cyberpunk: {
      tap: ["cyb_tap", "cyb_chirp", "cyb_laser", "cyb_glitch"],
      spawn: ["cyb_arp", "cyb_ok"],
      purr: ["cyb_hum"],
      dissolve: ["cyb_crush", "cyb_glitch"],
    },
    royal: {
      tap: ["ry_chime", "ry_pluck", "ry_coin", "ry_bell_low"],
      spawn: ["ry_harp", "ry_gold_hit"],
      purr: ["ry_swell"],
      dissolve: ["ry_shimmer"],
    },
    biohazard: {
      tap: ["bh_squelch", "bh_pop", "bh_geiger", "bh_sizzle"],
      spawn: ["bh_bubbles", "bh_splat"],
      purr: ["bh_cauldron"],
      dissolve: ["bh_hiss"],
    },
  };
  const PX_AMB = {
    cyberpunk: ["cyb_modem", "cyb_chirp"],
    royal: ["ry_chime", "ry_shimmer"],
    biohazard: ["bh_geiger_burst", "bh_bubbles", "bh_cauldron"],
  };
  function pxSound(name) {
    try {
      pxAudio() && PX_SND[name] && PX_SND[name]();
    } catch (e) {}
  }
  function playAsmrSound(kind) {
    const pack = pxActivePack();
    if (pack && state.soundEnabled) {
      const v = PX_VAR[pack];
      pxSound(pxPick(v[kind] || v.tap));
      return;
    }
  }
  (function pxAmbientTick() {
    setTimeout(pxAmbientTick, pxR(6e3, 13e3));
    try {
      if (document.hidden || !state.soundEnabled || !audioCtx || audioCtx.state !== "running") return;
      const pk = pxThemePack();
      pk && pxSound(pxPick(PX_AMB[pk]));
    } catch (e) {}
  })();
  const pxFx = [];
  function pxTouch(pack, x, y, strong) {
    pxFx.length > 14 && pxFx.shift();
    const f = {
      pack: pack,
      x: x,
      y: y,
      t: 0,
      strong: !!strong,
      life: strong ? (pack === "royal" ? 1.15 : pack === "biohazard" ? 1.25 : 0.95) : 0.55,
      d: {},
    };
    if (pack === "cyberpunk") {
      f.d.slices = Array.from(
        {
          length: strong ? 8 : 3,
        },
        () => ({
          dx: pxR(-70, 70),
          dy: pxR(-26, 26),
          w: pxR(14, 40),
          h: pxR(1.5, 4),
          c: Math.random() < 0.5 ? "#00f0ff" : "#ff2a85",
        }),
      );
      if (strong) {
        for (let i = 0; i < 6; i++)
          spawnNote(
            x + pxR(-26, 26),
            y + pxR(-20, 10),
            Math.random() < 0.5 ? "0" : "1",
            Math.random() < 0.5 ? "#00f0ff" : "#00ff9d",
          );
        spawnSparkle(x, y, 6, "#ff2a85");
      }
    } else if (pack === "royal") {
      const N = strong ? 10 : 4;
      f.d.shards = Array.from(
        {
          length: N,
        },
        (_, i) => ({
          a: (i / N) * Math.PI * 2 + pxR(-0.2, 0.2),
          sp: pxR(60, 110),
          s: pxR(3, 6.5),
          rot: pxR(0, 6),
        }),
      );
      f.d.coins = strong
        ? Array.from(
            {
              length: 7,
            },
            () => ({
              vx: pxR(-55, 55),
              vy: pxR(-150, -70),
              rot: pxR(0, 6),
              s: pxR(4, 6.5),
            }),
          )
        : [];
      strong && spawnSparkle(x, y, 10, "#facc15");
    } else {
      f.d.blobs = Array.from(
        {
          length: strong ? 12 : 4,
        },
        () => ({
          a: pxR(0, Math.PI * 2),
          sp: pxR(50, 140),
          s: pxR(2.5, 6),
          c: pxPick(["#a3e635", "#84cc16", "#bef264", "#65a30d"]),
        }),
      );
      f.d.bubbles = Array.from(
        {
          length: strong ? 5 : 2,
        },
        () => ({
          ox: pxR(-22, 22),
          sp: pxR(30, 70),
          r: pxR(2.5, 6),
        }),
      );
      strong && spawnSmokePuff(x, y, 6, "rgba(132, 204, 22, 0.6)");
    }
    pxFx.push(f);
    strong &&
      setTimeout(
        () => pxSound(pack === "cyberpunk" ? "cyb_modem" : pack === "royal" ? "ry_gold_hit" : "bh_splat"),
        40,
      );
  }
  function pxStar(s) {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(0, 0, s, 0);
    ctx.quadraticCurveTo(0, 0, 0, s);
    ctx.quadraticCurveTo(0, 0, -s, 0);
    ctx.quadraticCurveTo(0, 0, 0, -s);
    ctx.fill();
  }
  function pxDrawFx(f) {
    const e = Math.min(1, f.t / f.life),
      inv = 1 - e,
      ease = 1 - Math.pow(1 - e, 3);
    ctx.save();
    ctx.translate(f.x, f.y);
    if (f.pack === "cyberpunk") {
      const R = f.strong ? 18 + ease * 86 : 10 + ease * 46;
      ctx.globalAlpha = inv;
      ctx.lineWidth = f.strong ? 3 : 2;
      ctx.strokeStyle = "#00f0ff";
      ctx.beginPath();
      ctx.arc(-3, 0, R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#ff2a85";
      ctx.beginPath();
      ctx.arc(3, 0, R, 0, Math.PI * 2);
      ctx.stroke();
      f.d.slices.forEach((s) => {
        ctx.fillStyle = s.c;
        ctx.fillRect(s.dx * ease - s.w / 2, s.dy, s.w, s.h);
      });
      if (f.strong) {
        const k = 38 - 16 * ease,
          L = 9;
        ctx.strokeStyle = "#00ff9d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ].forEach((q) => {
          ctx.moveTo(q[0] * k, q[1] * (k - L));
          ctx.lineTo(q[0] * k, q[1] * k);
          ctx.lineTo(q[0] * (k - L), q[1] * k);
        });
        ctx.stroke();
      } else {
        ctx.fillStyle = "#00ff9d";
        const d = 6 + ease * 14;
        ctx.fillRect(-d, -1, 6, 2);
        ctx.fillRect(d - 6, -1, 6, 2);
        ctx.fillRect(-1, -d, 2, 6);
        ctx.fillRect(-1, d - 6, 2, 6);
      }
    } else if (f.pack === "royal") {
      ctx.globalAlpha = inv;
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 1 + 4 * inv;
      ctx.beginPath();
      ctx.arc(0, 0, 14 + ease * (f.strong ? 70 : 40), 0, Math.PI * 2);
      ctx.stroke();
      const e2 = pxClamp((e - 0.18) / 0.82, 0, 1);
      ctx.globalAlpha = 1 - e2;
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 8 + (1 - Math.pow(1 - e2, 3)) * (f.strong ? 52 : 28), 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = inv;
      f.d.shards.forEach((s) => {
        ctx.save();
        ctx.translate(Math.cos(s.a) * s.sp * ease, Math.sin(s.a) * s.sp * ease);
        ctx.rotate(s.rot + e * 5);
        ctx.fillStyle = "#facc15";
        ctx.strokeStyle = "#fef9c3";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 1.5 * -s.s);
        ctx.lineTo(s.s, 0);
        ctx.lineTo(0, s.s * 1.5);
        ctx.lineTo(-s.s, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      if (e < 0.5) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#fffbe0";
        pxStar(26 * Math.sin((e / 0.5) * Math.PI));
      }
      f.d.coins.forEach((c) => {
        const tt = f.t;
        ctx.globalAlpha = inv;
        ctx.fillStyle = "#eab308";
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(
          c.vx * tt,
          c.vy * tt + 130 * tt * tt,
          c.s * Math.abs(Math.cos(c.rot + tt * 9)) + 0.6,
          c.s,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        ctx.stroke();
      });
    } else {
      ctx.globalAlpha = 0.45 * inv;
      ctx.fillStyle = "rgba(132, 204, 22, 0.6)";
      ctx.beginPath();
      ctx.ellipse(0, 14, 30 * ease + 4, 10 * ease + 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = inv;
      ctx.strokeStyle = "#a3e635";
      ctx.lineWidth = 1 + 3 * inv;
      ctx.beginPath();
      ctx.arc(0, 0, 10 + ease * (f.strong ? 60 : 34), 0, Math.PI * 2);
      ctx.stroke();
      if (f.strong) {
        ctx.save();
        ctx.rotate(e * 3);
        ctx.strokeStyle = "#bef264";
        ctx.lineWidth = 2;
        for (let k = 0; k < 3; k++) {
          const an = (k * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.arc(
            Math.cos(an) * 10 * (0.6 + ease),
            Math.sin(an) * 10 * (0.6 + ease),
            6 * (1 - e * 0.4),
            0,
            Math.PI * 2,
          );
          ctx.stroke();
        }
        ctx.restore();
      }
      f.d.blobs.forEach((b) => {
        const tt = f.t;
        ctx.fillStyle = b.c;
        ctx.beginPath();
        ctx.arc(
          Math.cos(b.a) * b.sp * tt,
          Math.sin(b.a) * b.sp * tt + 110 * tt * tt,
          b.s * (1 - e * 0.6),
          0,
          Math.PI * 2,
        );
        ctx.fill();
      });
      ctx.strokeStyle = "#d9f99d";
      ctx.lineWidth = 1.2;
      f.d.bubbles.forEach((b) => {
        ctx.beginPath();
        ctx.arc(b.ox, -b.sp * f.t - 6, b.r, 0, Math.PI * 2);
        ctx.stroke();
      });
    }
    ctx.restore();
  }
  function triggerPackClickEffect(c) {
    if (!c) return;
    const pack = getEffectivePack(c);
    if (PX_PACKS.indexOf(pack) >= 0) {
      pxTouch(pack, c.x, c.y, true);
      spawnPackResponse(c, true);
      return;
    }
  }
  canvas.addEventListener("pointerdown", (e) => {
    try {
      const pack = pxActivePack();
      if (!pack || isEdgeSwiping) return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left,
        py = e.clientY - rect.top;
      if (floatingGiftBox && Math.hypot(floatingGiftBox.x - px, floatingGiftBox.y - py) < 42) return;
      for (const c of creatures) if (Math.hypot(c.x - px, c.y - py) < 48) return;
      pxTouch(pack, px, py, false);
    } catch (err) {}
  });
  const PX_BEH = {};
  function pxState(c) {
    (c.px && c.px.beh === c.behavior) ||
      (c.px = {
        beh: c.behavior,
        ox: c.x,
        oy: c.y,
      });
    return c.px;
  }
  const pxTick = (P, dt, every, fn) => {
    P.a = (P.a || 0) - dt;
    if (P.a <= 0) {
      P.a = every;
      fn();
    }
  };
  const pxHex = (cx, cy, s) => {
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const q = (k * Math.PI) / 3 + Math.PI / 6;
      const hx = cx + Math.cos(q) * s,
        hy = cy + Math.sin(q) * s;
      k ? ctx.lineTo(hx, hy) : ctx.moveTo(hx, hy);
    }
    ctx.closePath();
  };
  PX_BEH.cyb_neon_rain = {
    dur: 4.6,
    snd: "cyb_hum",
    sim(c, dt, P) {
      c.spinAngle = Math.sin(c.actionElapsed * 2) * 0.05;
      pxTick(P, dt, 0.28, () =>
        ripples.push({
          x: c.x + pxR(-26, 26),
          y: c.y + c.radius + 8,
          r: 4,
          alpha: 0.55,
        }),
      );
    },
    draw(c, x, y, r, t) {
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 16; i++) {
        const sx = x - 52 + pxHash(i + 3) * 104,
          ph = (t * 1.5 + pxHash(i * 7)) % 1,
          sy = y - r - 56 + ph * (r * 2 + 86);
        ctx.strokeStyle = i % 3 === 0 ? "#ff2a85" : "#00f0ff";
        ctx.globalAlpha = 0.25 + 0.55 * (1 - Math.abs(ph - 0.5) * 2);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 2.5, sy + 11);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = "#00f0ff";
      ctx.beginPath();
      ctx.ellipse(x, y + r + 8, 30 + Math.sin(t * 4) * 3, 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    },
  };
  PX_BEH.cyb_glitch_jump = {
    dur: 4.4,
    snd: "cyb_glitch",
    init(c, P) {
      P.g = [];
      P.a = 0.4;
    },
    sim(c, dt, P) {
      P.g = P.g || [];
      pxTick(P, dt, pxR(0.55, 0.95), () => {
        P.g.push({
          x: c.x,
          y: c.y,
          al: 0.7,
        });
        spawnSparkle(c.x, c.y, 4, "#00f0ff");
        c.x = pxClamp(c.x + pxR(-120, 120), 70, width - 70);
        c.y = pxClamp(c.y + pxR(-80, 80), 130, Math.max(130, height - bottomInset));
        spawnSparkle(c.x, c.y, 4, "#ff2a85");
        pxSound("cyb_glitch");
        c.squashX = 1.2;
        c.squashY = 0.85;
      });
      P.g.forEach((g) => {
        g.al -= dt * 1.1;
      });
      P.g = P.g.filter((g) => g.al > 0);
    },
    draw(c, x, y, r, t, P) {
      (P.g || []).forEach((g) => {
        ctx.globalAlpha = Math.max(0, g.al);
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#00f0ff";
        ctx.beginPath();
        ctx.roundRect(g.x - r - 3, g.y - r, r * 2, r * 2, 13);
        ctx.stroke();
        ctx.strokeStyle = "#ff2a85";
        ctx.beginPath();
        ctx.roundRect(g.x - r + 3, g.y - r + 2, r * 2, r * 2, 13);
        ctx.stroke();
      });
    },
  };
  PX_BEH.cyb_hoverboard = {
    dur: 5,
    sim(c, dt, P) {
      c.x += c.facing * 1.9;
      c.y += Math.sin(c.actionElapsed * 5) * 0.35;
      c.spinAngle = c.facing * 0.07;
      c.x > width - 68 && (c.facing = -1);
      c.x < 68 && (c.facing = 1);
      pxTick(P, dt, 0.14, () => spawnSparkle(c.x - c.facing * 22, c.y + c.radius + 8, 1, "#ff2a85"));
    },
    draw(c, x, y, r) {
      const f = c.facing || 1,
        by = y + r + 4;
      const g = ctx.createRadialGradient(x, by + 4, 2, x, by + 4, 34);
      g.addColorStop(0, "rgba(255,42,133,0.55)");
      g.addColorStop(1, "rgba(255,42,133,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, by + 5, 34, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#160c2e";
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(x - 27, by - 3, 54, 7, 3.5);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#ff2a85";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 18, by + 0.5);
      ctx.lineTo(x + 18, by + 0.5);
      ctx.stroke();
      ctx.strokeStyle = "#00f0ff";
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.6 - i * 0.15;
        ctx.beginPath();
        ctx.moveTo(x - f * (32 + i * 8), y - 6 + i * 8);
        ctx.lineTo(x - f * (46 + i * 12), y - 6 + i * 8);
        ctx.stroke();
      }
    },
  };
  PX_BEH.cyb_firewall = {
    dur: 4.4,
    snd: "cyb_laser",
    sim(c, dt, P) {
      const s = Math.sin(c.actionElapsed * 6);
      c.squashX = 1 + s * 0.04;
      c.squashY = 1 - s * 0.04;
      pxTick(P, dt, 0.8, () =>
        ripples.push({
          x: c.x,
          y: c.y,
          r: 18,
          alpha: 0.7,
        }),
      );
    },
    draw(c, x, y, r, t) {
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 8; i++) {
        const a = t * 0.9 + (i * Math.PI) / 4;
        ctx.globalAlpha = 0.45 + 0.4 * Math.sin(t * 5 + i);
        ctx.strokeStyle = i % 2 ? "#ff2a85" : "#00f0ff";
        pxHex(x + Math.cos(a) * (r + 16), y + Math.sin(a) * (r + 16), 7);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(x, y, r + 26, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      if (Math.sin(t * 8) > -0.3) {
        ctx.fillStyle = "#ff2a85";
        ctx.font = "700 9px monospace";
        ctx.textAlign = "center";
        ctx.fillText("FIREWALL", x, y - r - 34);
      }
    },
  };
  PX_BEH.cyb_download = {
    dur: 4.4,
    init(c, P) {
      P.done = false;
    },
    sim(c, dt, P) {
      P.p = Math.min(1, c.actionElapsed / 3.2);
      c.x += Math.sin(c.actionElapsed * 60) * 0.25;
      pxTick(P, dt, 0.3, () =>
        spawnNote(c.x + pxR(-20, 20), c.y - 26, Math.random() < 0.5 ? "0" : "1", "#00ff9d"),
      );
      if (P.p >= 1 && !P.done) {
        P.done = true;
        spawnSparkle(c.x, c.y - 20, 10, "#00ff9d");
        pxSound("cyb_ok");
      }
    },
    draw(c, x, y, r, t, P) {
      const p = P.p || 0,
        bx = x - 26,
        by = y - r - 30;
      ctx.fillStyle = "#0c0717";
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(bx, by, 52, 9, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = p >= 1 ? "#00ff9d" : "#ff2a85";
      ctx.fillRect(bx + 2, by + 2, 48 * p, 5);
      ctx.fillStyle = "#00f0ff";
      ctx.font = "700 9px monospace";
      ctx.textAlign = "center";
      ctx.fillText(p >= 1 ? "DONE" : Math.floor(p * 100) + "%", x, by - 3);
    },
  };
  PX_BEH.cyb_synth_dance = {
    dur: 4.6,
    snd: "cyb_arp",
    sim(c, dt, P) {
      c.hopOffset = 5 * -Math.abs(Math.sin(c.actionElapsed * 9));
      c.spinAngle = Math.sin(c.actionElapsed * 9) * 0.14;
      pxTick(P, dt, 0.5, () =>
        spawnNote(
          c.x + pxR(-20, 20),
          c.y - 26,
          pxPick(["♪", "♫", "♬"]),
          pxPick(["#ff2a85", "#00f0ff", "#e879f9"]),
        ),
      );
    },
    draw(c, x, y, r, t) {
      for (let i = 0; i < 9; i++) {
        const h = 6 + Math.abs(Math.sin(t * 9 + i * 0.9)) * 18;
        ctx.fillStyle = "hsl(" + (180 + i * 17) + ",100%,60%)";
        ctx.fillRect(x - 27 + i * 7, y + r + 16 - h, 5, h);
      }
    },
  };
  PX_BEH.ry_coin_flip = {
    dur: 4.4,
    init(c, P) {
      P.k = 0;
    },
    sim(c) {
      const s = c.actionElapsed * 3.1,
        k = Math.floor(s / Math.PI),
        P = pxState(c);
      if (k !== P.k) {
        P.k = k;
        pxSound("ry_coin");
        spawnSparkle(c.x + (c.facing || 1) * 18, c.y - 8, 3, "#facc15");
      }
    },
    draw(c, x, y, r, t) {
      const h = Math.abs(Math.sin(t * 3.1)) * 54,
        cx = x + (c.facing || 1) * r * 0.6,
        cy = y - r * 0.4 - h,
        rx = Math.max(1.2, Math.abs(Math.cos(t * 10)) * 8);
      ctx.fillStyle = "#eab308";
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (rx > 4) {
        ctx.fillStyle = "#78350f";
        ctx.font = "700 9px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("♛", cx, cy + 0.5);
      }
    },
  };
  PX_BEH.ry_waltz = {
    dur: 4.8,
    snd: "ry_harp",
    sim(c, dt, P) {
      const t = c.actionElapsed * 1.8,
        tx = pxClamp(P.ox + Math.cos(t) * 42, 70, width - 70),
        ty = pxClamp(P.oy + Math.sin(t) * 20, 130, Math.max(130, height - bottomInset));
      c.x += 0.12 * (tx - c.x);
      c.y += 0.12 * (ty - c.y);
      c.spinAngle = Math.sin(t * 2) * 0.2;
      pxTick(P, dt, 0.22, () => spawnSparkle(c.x, c.y + c.radius * 0.6, 1, pxPick(["#facc15", "#fef08a"])));
    },
    draw(c, x, y, r, t, P) {
      ctx.globalAlpha = 0.28;
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(P.ox, P.oy, 42, 20, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "#fde047";
      ctx.font = "700 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("♪", x + Math.cos(t * 3) * 28, y - r - 8 - Math.abs(Math.sin(t * 3)) * 8);
    },
  };
  PX_BEH.ry_knighting = {
    dur: 4.2,
    sim(c) {
      const P = pxState(c),
        s = Math.sin(c.actionElapsed * 3);
      if (s > 0.92 && !P.hit) {
        P.hit = true;
        pxSound("ry_sword");
        spawnSparkle(c.x + (c.facing || 1) * 30, c.y - 18, 6, "#fef08a");
      }
      s < 0.5 && (P.hit = false);
      c.spinAngle = s * 0.06;
    },
    draw(c, x, y, r, t) {
      const f = c.facing || 1;
      ctx.translate(x + f * r * 0.85, y + 2);
      ctx.scale(f, 1);
      ctx.rotate(0.35 + Math.sin(t * 3) * 0.9);
      ctx.fillStyle = "#e5e7eb";
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-2.5, -4);
      ctx.lineTo(0, -38);
      ctx.lineTo(2.5, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#eab308";
      ctx.fillRect(-8, -6, 16, 3.5);
      ctx.fillStyle = "#3f2a14";
      ctx.fillRect(-1.8, -3, 3.6, 9);
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(0, 8, 2.6, 0, Math.PI * 2);
      ctx.fill();
      if (Math.sin(t * 3) > 0.8) {
        ctx.fillStyle = "#fffbe0";
        ctx.translate(0, -38);
        pxStar(9);
      }
    },
  };
  PX_BEH.ry_fanfare = {
    dur: 4.2,
    snd: "ry_fanfare",
    sim(c, dt, P) {
      c.hopOffset = 3 * -Math.abs(Math.sin(c.actionElapsed * 5));
      pxTick(P, dt, 0.4, () =>
        spawnNote(c.x + (c.facing || 1) * (c.radius + 26), c.y - 16, pxPick(["♪", "♫"]), "#facc15"),
      );
    },
    draw(c, x, y, r, t) {
      const f = c.facing || 1;
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x + f * r * 0.55, y - 2);
      ctx.lineTo(x + f * (r + 20), y - 10);
      ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(x + f * (r + 18), y - 10);
      ctx.lineTo(x + f * (r + 30), y - 22);
      ctx.lineTo(x + f * (r + 30), y + 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 1.6;
      const a0 = f > 0 ? -0.8 : Math.PI - 0.8;
      for (let i = 0; i < 3; i++) {
        const e = (t * 1.4 + i / 3) % 1;
        ctx.globalAlpha = 1 - e;
        ctx.beginPath();
        ctx.arc(x + f * (r + 30), y - 10, 6 + e * 22, a0, a0 + 1.6);
        ctx.stroke();
      }
    },
  };
  PX_BEH.ry_candelabra = {
    dur: 4.8,
    snd: "ry_chime",
    sim(c, dt, P) {
      c.hopOffset = Math.sin(c.actionElapsed * 3) * 3 - 4;
      pxTick(P, dt, 0.5, () => spawnSparkle(c.x + pxR(-30, 30), c.y - 30, 1, "#fde047"));
    },
    draw(c, x, y, r, t) {
      for (let i = 0; i < 3; i++) {
        const a = t * 1.2 + (i * Math.PI * 2) / 3,
          cx = x + Math.cos(a) * (r + 18),
          cy = y + Math.sin(a) * (r * 0.6 + 8),
          fl = Math.sin(t * 14 + i * 2) * 1.2;
        const g = ctx.createRadialGradient(cx, cy - 6, 1, cx, cy - 6, 15);
        g.addColorStop(0, "rgba(253,224,71,0.55)");
        g.addColorStop(1, "rgba(253,224,71,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy - 6, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef3c7";
        ctx.fillRect(cx - 2.5, cy - 2, 5, 11);
        ctx.fillStyle = "#fb923c";
        ctx.beginPath();
        ctx.ellipse(cx, cy - 6, 2.6, 4.5 + fl, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.ellipse(cx, cy - 5.5, 1.3, 2.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
  PX_BEH.ry_throne_sit = {
    dur: 5,
    snd: "ry_swell",
    sim(c, dt, P) {
      c.vx *= 0.8;
      c.vy *= 0.8;
      c.hopOffset = -2;
      c.squashY = 1 + Math.sin(c.actionElapsed * 2) * 0.02;
      pxTick(P, dt, 1.1, () => spawnSparkle(c.x, c.y - c.radius - 10, 2, "#facc15"));
    },
    draw(c, x, y, r) {
      ctx.fillStyle = "#5a1426";
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(x - r - 12, y - 4, 9, r + 14, 3);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.roundRect(x + r + 3, y - 4, 9, r + 14, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#eab308";
      ctx.beginPath();
      ctx.roundRect(x - r - 16, y + r + 8, 2 * r + 32, 7, 3);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      [-1, 1].forEach((s) => {
        ctx.beginPath();
        ctx.moveTo(x + s * (r + 8), y - r - 14);
        ctx.lineTo(x + s * (r + 12), y - r + 2);
        ctx.lineTo(x + s * (r + 4), y - r + 2);
        ctx.closePath();
        ctx.fill();
      });
    },
  };
  PX_BEH.bh_spore_cloud = {
    dur: 4.6,
    snd: "bh_hiss",
    sim(c, dt, P) {
      const p = Math.sin(c.actionElapsed * 4);
      c.squashX = 1 + p * 0.05;
      c.squashY = 1 - p * 0.05;
      pxTick(P, dt, 0.2, () => {
        spawnSmokePuff(c.x + pxR(-16, 16), c.y - 4, 2, "rgba(132, 204, 22, 0.45)");
        Math.random() < 0.5 && spawnSparkle(c.x + pxR(-30, 30), c.y + pxR(-30, 20), 1, "#bef264");
      });
    },
    draw(c, x, y, r, t) {
      for (let i = 0; i < 7; i++) {
        const a = t * 0.8 + (i * Math.PI * 2) / 7,
          rr = r + 14 + Math.sin(t * 2 + i) * 4,
          cx = x + Math.cos(a) * rr,
          cy = y + Math.sin(a) * rr * 0.8;
        const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, 11);
        g.addColorStop(0, "rgba(190,242,100,0.55)");
        g.addColorStop(1, "rgba(132,204,22,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
  PX_BEH.bh_decontam = {
    dur: 4.4,
    snd: "bh_hiss",
    sim(c, dt, P) {
      c.spinAngle = Math.sin(c.actionElapsed * 3) * 0.05;
      pxTick(P, dt, 0.16, () => spawnBubble(c.x + pxR(-18, 18), c.y + c.radius, false));
    },
    draw(c, x, y, r, t) {
      ctx.fillStyle = "#64748b";
      ctx.beginPath();
      ctx.roundRect(x - 14, y - r - 28, 28, 8, 3);
      ctx.fill();
      ctx.fillRect(x - 2, y - r - 36, 4, 9);
      ctx.strokeStyle = "#bae6fd";
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 9; i++) {
        const ph = (t * 2.2 + pxHash(i)) % 1,
          lx = x + (i * 4.5 - 18) * (1 + ph * 0.8),
          ly = y - r - 18 + ph * (r * 2 + 36);
        ctx.globalAlpha = 0.85 * (1 - ph * 0.5);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx, ly + 8);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = "#f0f9ff";
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(x - 24 + i * 12, y + r + 6 - Math.abs(Math.sin(t * 3 + i)) * 3, 4 + (i % 2) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
  PX_BEH.bh_mutate = {
    dur: 4.4,
    snd: "bh_squelch",
    sim(c, dt, P) {
      const s = Math.sin(c.actionElapsed * 7);
      c.squashX = 1 + s * 0.12;
      c.squashY = 1 - s * 0.1;
      pxTick(P, dt, 0.35, () =>
        spawnSparkle(c.x + pxR(-26, 26), c.y + pxR(-26, 26), 1, pxPick(["#a3e635", "#c084fc"])),
      );
    },
    draw(c, x, y, r, t) {
      const m = 0.5 + 0.5 * Math.sin(t * 4),
        gl = ctx.createRadialGradient(x, y, r * 0.5, x, y, r + 16);
      gl.addColorStop(0, "rgba(163,230,53,0)");
      gl.addColorStop(
        1,
        "rgba(" +
          Math.round(163 + 29 * m) +
          "," +
          Math.round(230 - 98 * m) +
          "," +
          Math.round(53 + 199 * m) +
          ",0.4)",
      );
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.arc(x, y, r + 16, 0, Math.PI * 2);
      ctx.fill();
      [
        [-10, 0.35 * -r],
        [11, 0.5 * -r],
        [0, 0.65 * -r],
      ].forEach((e, i) => {
        ctx.fillStyle = "#f7fee7";
        ctx.strokeStyle = "#4d7c0f";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x + e[0], y + e[1], 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#1a2e05";
        ctx.beginPath();
        ctx.arc(x + e[0] + Math.sin(t * 3 + i) * 1.5, y + e[1], 1.9, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = "#84cc16";
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const bx = x - 14 + i * 14;
        ctx.beginPath();
        ctx.moveTo(bx, y - r + 2);
        ctx.quadraticCurveTo(bx + Math.sin(t * 5 + i) * 8, y - r - 10, bx + Math.sin(t * 4 + i) * 5, y - r - 18);
        ctx.stroke();
      }
    },
  };
  PX_BEH.bh_geiger_crackle = {
    dur: 4.4,
    init(c, P) {
      P.n = 0.3;
    },
    sim(c, dt, P) {
      if (Math.random() < dt * 9) {
        pxSound("bh_geiger");
        P.n = Math.min(1, 0.35 + Math.random() * 0.65);
        spawnSparkle(c.x + pxR(-28, 28), c.y + pxR(-28, 28), 1, "#bef264");
      }
      P.n = (P.n || 0.3) + (0.3 - (P.n || 0.3)) * dt * 3;
      c.x += pxR(-0.4, 0.4);
    },
    draw(c, x, y, r, t, P) {
      const gx = x + r + 16,
        gy = y - r + 6;
      ctx.fillStyle = "#0f1310";
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(gx, gy, 13, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const a = Math.PI + (P.n || 0.3) * Math.PI;
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + Math.cos(a) * 11, gy + Math.sin(a) * 11);
      ctx.stroke();
      ctx.strokeStyle = "#a3e635";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([3, 5]);
      for (let k = 0; k < 2; k++) {
        const e = (t * 0.8 + k * 0.5) % 1;
        ctx.globalAlpha = 1 - e;
        ctx.beginPath();
        ctx.arc(x, y, r + 6 + e * 24, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    },
  };
  PX_BEH.bh_siren_spin = {
    dur: 4.4,
    snd: "bh_alarm",
    sim(c, dt, P) {
      c.x += Math.sin(c.actionElapsed * 30) * 0.2;
      pxTick(P, dt, 0.9, () => pxSound("bh_alarm"));
    },
    draw(c, x, y, r, t) {
      const a = t * 6,
        bx = x,
        by = y - r - 8;
      [
        [a, "rgba(239,68,68,"],
        [a + Math.PI, "rgba(234,179,8,"],
      ].forEach((p) => {
        const g = ctx.createRadialGradient(bx, by, 2, bx, by, 86);
        g.addColorStop(0, p[1] + "0.5)");
        g.addColorStop(1, p[1] + "0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.arc(bx, by, 86, p[0] - 0.3, p[0] + 0.3);
        ctx.closePath();
        ctx.fill();
      });
      ctx.fillStyle = Math.sin(a) > 0 ? "#ef4444" : "#eab308";
      ctx.beginPath();
      ctx.arc(bx, by, 7, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#27272a";
      ctx.fillRect(bx - 9, by, 18, 4);
    },
  };
  PX_BEH.bh_acid_melt = {
    dur: 4.4,
    snd: "bh_sizzle",
    sim(c, dt, P) {
      const p = Math.min(1, c.actionElapsed / (c.actionElapsed + c.behaviorTimer + 0.01)),
        s = Math.sin(p * Math.PI);
      c.squashY = 1 - 0.2 * s;
      c.squashX = 1 + 0.16 * s;
      pxTick(P, dt, 0.28, () => spawnBubble(c.x + pxR(-14, 14), c.y + c.radius * 0.6, false));
    },
    draw(c, x, y, r, t) {
      const p = Math.min(1, t / (t + Math.max(0.01, c.behaviorTimer))),
        s = Math.sin(p * Math.PI);
      ctx.fillStyle = "rgba(132,204,22,0.6)";
      ctx.strokeStyle = "#bef264";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(x, y + r + 6, 12 + 34 * s, 4 + 6 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#a3e635";
      for (let i = 0; i < 3; i++) {
        const ph = (t * 1.1 + i / 3) % 1;
        ctx.beginPath();
        ctx.ellipse(x - 14 + i * 14, y + r * 0.6 + ph * (r * 0.5 + 8), 2.2, 3.4 + ph * 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
  Object.keys(PX_BEH).forEach((k) => {
    const arr =
      k.indexOf("cyb_") === 0
        ? CYBERPUNK_BEHAVIORS
        : k.indexOf("ry_") === 0
          ? ROYAL_BEHAVIORS
          : BIOHAZARD_BEHAVIORS;
    arr.indexOf(k) < 0 && arr.push(k);
  });
  function setBehavior(c, type, customDuration) {
    startMotion(c, type, customDuration);
    const def = PX_BEH[type];
    if (def && c.behavior === type) {
      c.behaviorTimer = def.dur * pxR(0.92, 1.18);
      c.auxTimer = 0.1;
      c.px = {
        beh: type,
        ox: c.x,
        oy: c.y,
      };
      def.init && def.init(c, c.px);
      def.snd && pxSound(def.snd);
    }
  }
  function updateSimulation(dt) {
    simulateMotion(dt);
    simulateInteractions(dt);
    simulateNeon(dt);
    simulateSpecial(dt);
    try {
      for (const c of creatures) {
        if (c.isDragging) continue;
        const def = PX_BEH[c.behavior];
        def && def.sim && def.sim(c, dt, pxState(c));
      }
      for (let i = pxFx.length - 1; i >= 0; i--) {
        pxFx[i].t += dt;
        pxFx[i].t >= pxFx[i].life && pxFx.splice(i, 1);
      }
    } catch (e) {}
    for (const c of creatures)
      c.y = Math.min(c.y, Math.max(118, height - bottomInset - Math.max(0, c.hopOffset || 0)));
  }
  function renderScene() {
    renderCreatures();
    renderSky();
    drawPackLinkStripes();
    lockStickerAnchor();
    drawUniversalBadgesOverlay();
    for (const c of creatures) {
      const def = PX_BEH[c.behavior];
      if (!def || !def.draw) continue;
      ctx.save();
      try {
        def.draw(
          c,
          c.x,
          c.y + Math.sin(c.phase) * 3.5 + (c.hopOffset || 0),
          c.radius || 34,
          c.actionElapsed,
          pxState(c),
        );
      } catch (e) {}
      ctx.restore();
    }
    for (const f of pxFx) {
      ctx.save();
      try {
        pxDrawFx(f);
      } catch (e) {}
      ctx.restore();
    }
  }
  GIFT_ITEMS.push(
    {
      id: "cyb2_circuit",
      icon: "🔌",
      nameRu: "Схемная плата",
      nameEn: "Circuit Board",
      descRu: "Киберпанк • Бегущий импульс по дорожкам",
      descEn: "Cyberpunk • Pulse on circuit traces",
      pack: "cyberpunk",
    },
    {
      id: "cyb2_hexshield",
      icon: "⬡",
      nameRu: "Гекс-щит",
      nameEn: "Hex Shield",
      descRu: "Киберпанк • Вращающиеся соты",
      descEn: "Cyberpunk • Rotating hex cells",
      pack: "cyberpunk",
    },
    {
      id: "cyb2_hud",
      icon: "🎯",
      nameRu: "HUD-прицел",
      nameEn: "HUD Lock",
      descRu: "Киберпанк • Захват цели",
      descEn: "Cyberpunk • Target lock",
      pack: "cyberpunk",
    },
    {
      id: "cyb2_rain",
      icon: "🌧️",
      nameRu: "Неоновый дождь",
      nameEn: "Neon Rain",
      descRu: "Киберпанк • Дождь над контуром",
      descEn: "Cyberpunk • Rain over the frame",
      pack: "cyberpunk",
    },
    {
      id: "ry2_laurel",
      icon: "🌿",
      nameRu: "Золотой лавр",
      nameEn: "Golden Laurel",
      descRu: "Royal Black • Лавровый венок",
      descEn: "Royal Black • Laurel wreath",
      pack: "royal",
    },
    {
      id: "ry2_rope",
      icon: "🎗️",
      nameRu: "Бархатный канат",
      nameEn: "Velvet Rope",
      descRu: "Royal Black • VIP-ограждение",
      descEn: "Royal Black • VIP rope",
      pack: "royal",
    },
    {
      id: "ry2_diamonds",
      icon: "💎",
      nameRu: "Орбита бриллиантов",
      nameEn: "Diamond Orbit",
      descRu: "Royal Black • Кружат бриллианты",
      descEn: "Royal Black • Orbiting diamonds",
      pack: "royal",
    },
    {
      id: "ry2_filigree",
      icon: "✨",
      nameRu: "Золотая филигрань",
      nameEn: "Gold Filigree",
      descRu: "Royal Black • Двойная золотая нить",
      descEn: "Royal Black • Double gold thread",
      pack: "royal",
    },
    {
      id: "bh2_trefoil",
      icon: "☣️",
      nameRu: "Кольцо Biohazard",
      nameEn: "Biohazard Ring",
      descRu: "Biohazard • Вращающиеся знаки",
      descEn: "Biohazard • Rotating symbols",
      pack: "biohazard",
    },
    {
      id: "bh2_drip",
      icon: "🧪",
      nameRu: "Кислотные капли",
      nameEn: "Acid Drips",
      descRu: "Biohazard • Капли стекают вниз",
      descEn: "Biohazard • Dripping acid",
      pack: "biohazard",
    },
    {
      id: "bh2_tape",
      icon: "🚧",
      nameRu: "Оградительная лента",
      nameEn: "Caution Tape",
      descRu: "Biohazard • Две ленты навстречу",
      descEn: "Biohazard • Two counter-rotating tapes",
      pack: "biohazard",
    },
    {
      id: "bh2_radpulse",
      icon: "☢️",
      nameRu: "Радиоимпульс",
      nameEn: "Radiation Pulse",
      descRu: "Biohazard • Расходящиеся волны",
      descEn: "Biohazard • Expanding waves",
      pack: "biohazard",
    },
  );
  const PX_AURA = {
    cyb2_circuit(c, r, sq, t) {
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = "rgba(0,240,255,0.8)";
      ctx.setLineDash([10, 4, 2, 4]);
      ctx.lineDashOffset = 14 * -t;
      strokeCreatureContour(r + 5, sq);
      ctx.setLineDash([]);
      for (let i = 0; i < 8; i++) {
        const p = getContourPoint((i * Math.PI) / 4, r + 5, sq);
        ctx.fillStyle = i % 2 ? "#ff2a85" : "#00f0ff";
        ctx.fillRect(p.x - 2.5, p.y - 2.5, 5, 5);
      }
      const p = getContourPoint(t * 1.1, r + 5, sq);
      ctx.shadowColor = "#00ff9d";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#00ff9d";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
      ctx.fill();
    },
    cyb2_hexshield(c, r, sq, t) {
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 10; i++) {
        const p = getContourPoint(t * 0.5 + (i * Math.PI) / 5, r + 13, sq);
        ctx.strokeStyle = i % 2 ? "rgba(255,42,133,0.85)" : "rgba(0,240,255,0.9)";
        ctx.globalAlpha = 0.45 + 0.5 * Math.abs(Math.sin(t * 2 + i));
        pxHex(p.x, p.y, 5.5);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(0,240,255,0.35)";
      ctx.lineWidth = 1.2;
      strokeCreatureContour(r + 7, sq);
    },
    cyb2_hud(c, r, sq, t) {
      const k = r + 9 + Math.sin(t * 3) * 2,
        L = 11;
      ctx.strokeStyle = "#00f0ff";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].forEach((q) => {
        ctx.moveTo(q[0] * k, q[1] * (k - L));
        ctx.lineTo(q[0] * k, q[1] * k);
        ctx.lineTo(q[0] * (k - L), q[1] * k);
      });
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,42,133,0.7)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-k - 6, 0);
      ctx.lineTo(4 - k, 0);
      ctx.moveTo(k - 4, 0);
      ctx.lineTo(k + 6, 0);
      ctx.moveTo(0, -k - 6);
      ctx.lineTo(0, 4 - k);
      ctx.moveTo(0, k - 4);
      ctx.lineTo(0, k + 6);
      ctx.stroke();
      if (Math.sin(t * 5) > 0) {
        ctx.fillStyle = "#ff2a85";
        ctx.font = "700 8px monospace";
        ctx.textAlign = "center";
        ctx.fillText("LOCK", 0, -k - 8);
      }
    },
    cyb2_rain(c, r, sq, t) {
      ctx.strokeStyle = "rgba(0,240,255,0.4)";
      ctx.lineWidth = 1.2;
      strokeCreatureContour(r + 4, sq);
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 12; i++) {
        const ph = (t * 0.7 + pxHash(i)) % 1;
        const x = -r - 4 + pxHash(i + 9) * (r * 2 + 8),
          y = -r - 22 + ph * (r * 2 + 40);
        ctx.strokeStyle = i % 3 === 0 ? "#ff2a85" : "#00f0ff";
        ctx.globalAlpha = 0.8 * (1 - ph * 0.6);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 2, y + 9);
        ctx.stroke();
      }
    },
    ry2_laurel(c, r, sq, t) {
      for (let s = -1; s <= 1; s += 2)
        for (let i = 0; i < 8; i++) {
          const an = Math.PI / 2 + s * (0.35 + i * 0.3),
            x = Math.cos(an) * (r + 8),
            y = Math.sin(an) * (r + 8) + Math.sin(t * 2 + i) * 0.6;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(an + (s > 0 ? Math.PI : 0) + 0.4 * s);
          ctx.fillStyle = i % 2 ? "#eab308" : "#facc15";
          ctx.strokeStyle = "#fef08a";
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.ellipse(0, 0, 6, 2.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
    },
    ry2_rope(c, r, sq, t) {
      ctx.strokeStyle = "#7f1d1d";
      ctx.lineWidth = 5;
      strokeCreatureContour(r + 7, sq);
      ctx.strokeStyle = "#eab308";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 5]);
      ctx.lineDashOffset = 6 * -t;
      strokeCreatureContour(r + 7, sq);
      ctx.setLineDash([]);
      for (let k = 0; k < 4; k++) {
        const p = getContourPoint(Math.PI / 4 + (k * Math.PI) / 2, r + 7, sq);
        ctx.fillStyle = "#eab308";
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fffbe0";
        ctx.beginPath();
        ctx.arc(p.x - 1.2, p.y - 1.2, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    ry2_diamonds(c, r, sq, t) {
      for (let i = 0; i < 5; i++) {
        const p = getContourPoint(t * (0.5 + i * 0.05) + (i * Math.PI * 2) / 5, r + 14, sq);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(t + i);
        ctx.fillStyle = i % 2 ? "#fef9c3" : "#e0f2fe";
        ctx.strokeStyle = "#eab308";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -5);
        ctx.lineTo(4, 0);
        ctx.lineTo(0, 5);
        ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      const cy = -r - 12 + Math.sin(t * 2) * 2;
      ctx.moveTo(-9, cy + 5);
      ctx.lineTo(-7, cy - 4);
      ctx.lineTo(-3, cy + 1);
      ctx.lineTo(0, cy - 6);
      ctx.lineTo(3, cy + 1);
      ctx.lineTo(7, cy - 4);
      ctx.lineTo(9, cy + 5);
      ctx.closePath();
      ctx.fill();
    },
    ry2_filigree(c, r, sq, t) {
      ctx.strokeStyle = "rgba(250,204,21,0.95)";
      ctx.lineWidth = 2.2;
      strokeCreatureContour(r + 4, sq);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(254,240,138,0.8)";
      strokeCreatureContour(r + 8.5, sq);
      for (let i = 0; i < 14; i++) {
        const p = getContourPoint(t * 0.4 + (i * Math.PI * 2) / 14, r + 6.2, sq);
        ctx.fillStyle = i % 2 ? "#fef08a" : "#eab308";
        ctx.beginPath();
        ctx.arc(p.x, p.y, i % 2 ? 1.2 : 2, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    bh2_trefoil(c, r, sq, t) {
      ctx.strokeStyle = "#a3e635";
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 6; i++) {
        const p = getContourPoint(t * 0.5 + (i * Math.PI) / 3, r + 13, sq);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(t + i);
        for (let k = 0; k < 3; k++) {
          const an = (k * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.arc(Math.cos(an) * 3, Math.sin(an) * 3, 2.6, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    },
    bh2_drip(c, r, sq, t) {
      ctx.strokeStyle = "rgba(163,230,53,0.8)";
      ctx.lineWidth = 2;
      strokeCreatureContour(r + 3, sq);
      for (let i = 0; i < 5; i++) {
        const ph = (t * 0.4 + i * 0.23) % 1,
          x = 0.7 * -r + i * r * 0.35,
          y = r + 3 + ph * 20;
        ctx.globalAlpha = 1 - ph;
        ctx.fillStyle = "#a3e635";
        ctx.beginPath();
        ctx.ellipse(x, y, 2.2, 3 + ph * 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    bh2_tape(c, r, sq, t) {
      ctx.setLineDash([8, 8]);
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#eab308";
      ctx.lineDashOffset = 10 * -t;
      strokeCreatureContour(r + 4, sq);
      ctx.strokeStyle = "#181c20";
      ctx.lineDashOffset = 10 * -t + 8;
      strokeCreatureContour(r + 4, sq);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#eab308";
      ctx.lineDashOffset = t * 12;
      strokeCreatureContour(r + 11, sq);
      ctx.strokeStyle = "#181c20";
      ctx.lineDashOffset = t * 12 + 8;
      strokeCreatureContour(r + 11, sq);
      ctx.setLineDash([]);
    },
    bh2_radpulse(c, r, sq, t) {
      for (let k = 0; k < 3; k++) {
        const e = (t * 0.45 + k / 3) % 1;
        ctx.globalAlpha = 0.9 * (1 - e);
        ctx.strokeStyle = "#a3e635";
        ctx.lineWidth = 2.4 * (1 - e) + 0.6;
        strokeCreatureContour(r + 3 + e * 20, sq);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#d9f99d";
      for (let i = 0; i < 3; i++) {
        const p = getContourPoint(t * 1.3 + (i * Math.PI * 2) / 3, r + 9, sq);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    },
  };
  function drawCreatureAuraBack(c, r) {
    drawBaseAura(c, r);
    drawPackAura(c, r);
    const fn = PX_AURA[c.aura];
    if (!fn) return;
    const sq = ["biohazard", "royal", "cyberpunk"].indexOf(getEffectivePack(c)) >= 0;
    ctx.save();
    try {
      fn(c, r, sq, c.phase || 0);
    } catch (e) {}
    ctx.restore();
  }
  const pxBg = document.createElement("canvas");
  pxBg.id = "packBgCanvas";
  pxBg.style.cssText =
    "position:fixed;left:0;top:0;width:100%;height:100%;z-index:0;pointer-events:none;display:none;";
  (document.body ? Promise.resolve() : new Promise((r) => document.addEventListener("DOMContentLoaded", r))).then(
    () => document.body.insertBefore(pxBg, document.body.firstChild),
  );
  const bgx = pxBg.getContext("2d");
  const PXBG_KATA = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿ01234567890ﾀﾁﾂﾃﾄ";
  function pxBgCyber(g, w, h, t, theme, night) {
    const hy = h * 0.62;
    const sky = g.createLinearGradient(0, 0, 0, hy);
    sky.addColorStop(0, "rgba(10,5,30,0)");
    sky.addColorStop(1, "rgba(255,42,133,0.22)");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, hy);
    if (theme.indexOf("matrix") < 0) {
      const sr = Math.min(w, h) * 0.2,
        sx = w / 2,
        sy = hy - sr * 0.4;
      g.save();
      g.beginPath();
      for (let i = 0; i < 9; i++) {
        const y0 = sy - sr + i * sr * 0.22,
          th = 1 + i * 0.9;
        g.rect(sx - sr, y0, sr * 2, Math.max(1, sr * 0.22 - th));
      }
      g.clip();
      const sg = g.createLinearGradient(0, sy - sr, 0, sy + sr);
      sg.addColorStop(0, "#ffd166");
      sg.addColorStop(1, "#ff2a85");
      g.globalAlpha = 0.85;
      g.fillStyle = sg;
      g.beginPath();
      g.arc(sx, sy, sr, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.fillStyle = "#0b0618";
    for (let i = 0, x = 0; x < w; i++) {
      const bw = 26 + pxHash(i) * 40,
        bh = 40 + pxHash(i + 50) * (h * 0.22);
      g.fillStyle = "#0b0618";
      g.fillRect(x, hy - bh, bw, bh);
      g.fillStyle = "rgba(0,240,255,0.5)";
      g.fillRect(x, hy - bh, bw, 1.5);
      for (let wy = hy - bh + 8; wy < hy - 6; wy += 10)
        for (let wx = x + 4; wx < x + bw - 5; wx += 8) {
          const hs = pxHash(wx * 3.1 + wy * 1.7 + Math.floor(t * 0.5 + pxHash(wx) * 4));
          if (hs > 0.72) {
            g.fillStyle =
              hs > 0.9 ? "rgba(255,42,133,0.8)" : hs > 0.82 ? "rgba(0,240,255,0.8)" : "rgba(253,224,71,0.7)";
            g.fillRect(wx, wy, 3, 4);
          }
        }
      if (i % 5 === 2 && Math.sin(t * 3 + i) > -0.4) {
        g.fillStyle = "rgba(255,42,133,0.85)";
        g.fillRect(x + 4, hy - bh + 14, bw - 8, 3);
      }
      x += bw + 2;
    }
    g.fillStyle = "rgba(8,3,20,0.85)";
    g.fillRect(0, hy, w, h - hy);
    g.lineWidth = 1;
    for (let k = 0; k < 14; k++) {
      const z = ((k + t * 0.6) % 14) / 14,
        y = hy + (h - hy) * z * z;
      g.strokeStyle = "rgba(0,240,255," + (0.1 + 0.4 * z) + ")";
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
    g.strokeStyle = "rgba(255,42,133,0.3)";
    for (let j = -12; j <= 12; j++) {
      g.beginPath();
      g.moveTo(w / 2 + j * w * 0.012, hy);
      g.lineTo(w / 2 + j * w * 0.16, h);
      g.stroke();
    }
    if (theme.indexOf("matrix") >= 0 || night) {
      g.font = "14px monospace";
      g.textAlign = "center";
      const cols = Math.floor(w / 20);
      for (let i = 0; i < cols; i++) {
        const sp = 40 + pxHash(i) * 90,
          head = ((t * sp + pxHash(i + 4) * h * 2) % (h + 200)) - 100;
        for (let k = 0; k < 11; k++) {
          const ch = PXBG_KATA.charAt(Math.floor(pxHash(i * 31 + k + Math.floor(t * 3 + k)) * PXBG_KATA.length));
          g.fillStyle = k === 0 ? "rgba(220,255,240,0.9)" : "rgba(0,255,157," + (0.5 - k * 0.045) + ")";
          g.fillText(ch, i * 20 + 10, head - k * 16);
        }
      }
    } else {
      g.strokeStyle = "rgba(0,240,255,0.3)";
      g.lineWidth = 1;
      for (let i = 0; i < 50; i++) {
        const x = pxHash(i) * w,
          y = ((t * 520 + pxHash(i + 8) * h) % (h + 30)) - 15;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - 3, y + 14);
        g.stroke();
      }
    }
    if (t % 6 < 0.16) {
      g.fillStyle = "rgba(255,42,133,0.18)";
      g.fillRect(pxHash(Math.floor(t)) * 40, pxHash(Math.floor(t) + 1) * h, w, 6);
      g.fillStyle = "rgba(0,240,255,0.18)";
      g.fillRect(40 * -pxHash(Math.floor(t) + 2), pxHash(Math.floor(t) + 3) * h, w, 4);
    }
  }
  function pxBgRoyal(g, w, h, t, theme, night) {
    const light = theme.indexOf("marble") >= 0;
    if (light) {
      g.strokeStyle = "rgba(180,123,9,0.16)";
      g.lineWidth = 1.2;
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.moveTo(pxHash(i) * w, 0);
        g.bezierCurveTo(pxHash(i + 1) * w, h * 0.3, pxHash(i + 2) * w, h * 0.6, pxHash(i + 3) * w, h);
        g.stroke();
      }
    }
    for (let i = 0; i < 5; i++) {
      const sw = Math.sin(t * 0.4 + i) * 0.05,
        ax = w / 2 + (i - 2) * w * 0.18;
      const gr = g.createLinearGradient(w / 2, 0, ax, h * 0.8);
      gr.addColorStop(0, "rgba(250,204,21," + (light ? 0.16 : 0.12) + ")");
      gr.addColorStop(1, "rgba(250,204,21,0)");
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(w / 2 - 6, 8);
      g.lineTo(w / 2 + 6, 8);
      g.lineTo(ax + w * (0.07 + sw), h * 0.8);
      g.lineTo(ax - w * (0.07 - sw), h * 0.8);
      g.closePath();
      g.fill();
    }
    const cw = w * 0.17;
    for (let side = 0; side < 2; side++)
      for (let x = 0; x < cw; x += 5) {
        const rel = x / cw,
          fold = 0.5 + 0.5 * Math.sin(x * 0.45 + t * 0.6 + side * 2),
          px = side ? w - x - 5 : x;
        g.fillStyle =
          "rgba(" +
          Math.round(70 + fold * 50) +
          "," +
          Math.round(10 + fold * 12) +
          "," +
          Math.round(24 + fold * 16) +
          "," +
          (light ? 0.55 : 0.9) * Math.pow(1 - rel, 0.8) +
          ")";
        g.fillRect(px, 0, 5, h * (0.86 + Math.sin(x * 0.3 + t) * 0.01));
      }
    g.fillStyle = "rgba(234,179,8,0.85)";
    g.fillRect(0, 0, w, 6);
    for (let x = 0; x < w; x += 22) {
      g.beginPath();
      g.arc(x + 11, 6, 11, 0, Math.PI);
      g.fill();
    }
    const cx = w / 2;
    Math.sin(t * 1.2);
    g.strokeStyle = "rgba(234,179,8,0.7)";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(cx, 36, 22, 0, Math.PI);
    g.stroke();
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * (i / 4),
        lx = cx + Math.cos(a) * 22,
        ly = 36 + Math.sin(a) * 22;
      const fl = 0.6 + 0.4 * Math.sin(t * 9 + i * 2);
      const gg = g.createRadialGradient(lx, ly - 4, 0, lx, ly - 4, 12);
      gg.addColorStop(0, "rgba(253,224,71," + fl * 0.6 + ")");
      gg.addColorStop(1, "rgba(253,224,71,0)");
      g.fillStyle = gg;
      g.beginPath();
      g.arc(lx, ly - 4, 12, 0, Math.PI * 2);
      g.fill();
    }
    for (let i = 0; i < 40; i++) {
      const x = pxHash(i) * w,
        y = h - ((t * (6 + pxHash(i + 3) * 14) + pxHash(i + 9) * h) % h);
      g.fillStyle = "rgba(253,224,71," + (0.15 + 0.5 * Math.abs(Math.sin(t * 2 + i))) + ")";
      g.beginPath();
      g.arc(x + Math.sin(t + i) * 6, y, 0.8 + pxHash(i + 5) * 1.6, 0, Math.PI * 2);
      g.fill();
    }
    if (!light) {
      const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
      v.addColorStop(0, "rgba(0,0,0,0)");
      v.addColorStop(1, "rgba(0,0,0,0.45)");
      g.fillStyle = v;
      g.fillRect(0, 0, w, h);
    }
  }
  function pxBgBio(g, w, h, t, theme, night) {
    g.strokeStyle = "rgba(163,230,53,0.05)";
    g.lineWidth = 1;
    for (let x = 0; x < w; x += 64) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.stroke();
    }
    for (let y = 0; y < h; y += 64) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const x = (pxHash(i) + Math.sin(t * 0.1 + i) * 0.08) * w,
        y = h - ((t * 8 + pxHash(i + 7) * h) % (h * 1.2)) + h * 0.1,
        rr = 90 + pxHash(i + 2) * 90;
      const fg = g.createRadialGradient(x, y, 0, x, y, rr);
      fg.addColorStop(0, "rgba(132,204,22,0.16)");
      fg.addColorStop(1, "rgba(132,204,22,0)");
      g.fillStyle = fg;
      g.beginPath();
      g.arc(x, y, rr, 0, Math.PI * 2);
      g.fill();
    }
    g.save();
    g.translate(w / 2, h * 0.55);
    g.rotate(t * 0.08);
    g.strokeStyle = "rgba(163,230,53,0.08)";
    g.lineWidth = 6;
    const R = Math.min(w, h) * 0.3;
    for (let k = 0; k < 3; k++) {
      const an = (k * Math.PI * 2) / 3 - Math.PI / 2;
      g.beginPath();
      g.arc(Math.cos(an) * R * 0.5, Math.sin(an) * R * 0.5, R * 0.42, 0, Math.PI * 2);
      g.stroke();
    }
    g.beginPath();
    g.arc(0, 0, R * 0.98, 0, Math.PI * 2);
    g.stroke();
    g.restore();
    for (let i = 0; i < 7; i++) {
      const x = pxHash(i + 20) * w,
        ph = (t * 0.12 + pxHash(i + 30)) % 1,
        len = ph * h * 0.3;
      g.strokeStyle = "rgba(132,204,22,0.4)";
      g.lineWidth = 4;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, len);
      g.stroke();
      g.fillStyle = "rgba(163,230,53,0.55)";
      g.beginPath();
      g.arc(x, len + 3, 5, 0, Math.PI * 2);
      g.fill();
    }
    g.strokeStyle = "rgba(190,242,100,0.3)";
    g.lineWidth = 1.2;
    for (let i = 0; i < 24; i++) {
      const x = pxHash(i + 40) * w + Math.sin(t + i) * 8,
        y = h - ((t * (20 + pxHash(i) * 40) + pxHash(i + 60) * h) % (h + 20)),
        rr = 2 + pxHash(i + 5) * 6;
      g.beginPath();
      g.arc(x, y, rr, 0, Math.PI * 2);
      g.stroke();
    }
    const off = (t * 20) % 32;
    [
      [0, 1],
      [h - 9, 1],
    ].forEach((b) => {
      g.save();
      g.beginPath();
      g.rect(0, b[0], w, 9);
      g.clip();
      g.fillStyle = "rgba(234,179,8,0.38)";
      for (let x = -32 + off; x < w + 32; x += 32) {
        g.beginPath();
        g.moveTo(x, b[0] + 9);
        g.lineTo(x + 12, b[0] + 9);
        g.lineTo(x + 21, b[0]);
        g.lineTo(x + 9, b[0]);
        g.closePath();
        g.fill();
      }
      g.restore();
    });
    const fl = 0.07 + 0.04 * Math.sin(t * 13) * Math.sin(t * 3.1),
      vg = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.4, w / 2, h / 2, Math.max(w, h) * 0.75);
    vg.addColorStop(0, "rgba(163,230,53,0)");
    vg.addColorStop(1, "rgba(163,230,53," + fl + ")");
    g.fillStyle = vg;
    g.fillRect(0, 0, w, h);
    const al = Math.max(0, Math.sin(t * 1.3)) * 0.12;
    if (al > 0.01) {
      const eg = g.createLinearGradient(0, 0, w * 0.18, 0);
      eg.addColorStop(0, "rgba(239,68,68," + al + ")");
      eg.addColorStop(1, "rgba(239,68,68,0)");
      g.fillStyle = eg;
      g.fillRect(0, 0, w * 0.18, h);
    }
  }
  let pxBgLast = 0,
    pxBgT = 0,
    pxBgW = 0,
    pxBgH = 0;
  const pxReduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  function pxBgLoop(now) {
    requestAnimationFrame(pxBgLoop);
    if (document.hidden || now - pxBgLast < (pxReduced ? 120 : 33)) return;
    const dtt = Math.min(0.1, (now - pxBgLast) / 1e3);
    pxBgLast = now;
    pxBgT += dtt;
    const pk = pxThemePack();
    if (!pk) {
      pxBg.style.display !== "none" && (pxBg.style.display = "none");
      return;
    }
    pxBg.style.display === "none" && (pxBg.style.display = "block");
    const d = Math.min(window.devicePixelRatio || 1, 1.5);
    if (pxBgW !== width || pxBgH !== height) {
      pxBgW = width;
      pxBgH = height;
      pxBg.width = Math.floor(width * d);
      pxBg.height = Math.floor(height * d);
    }
    bgx.setTransform(d, 0, 0, d, 0, 0);
    bgx.clearRect(0, 0, width, height);
    let th = "";
    try {
      th = String(getCurrentWorldTheme() || "");
    } catch (e) {}
    if (drawPhotoWorld(th, bgx, width, height, pxBgT)) return;
    if (drawWorld(th, bgx, width, height, pxBgT)) return;
    (pk === "cyberpunk" ? pxBgCyber : pk === "royal" ? pxBgRoyal : pxBgBio)(
      bgx,
      width,
      height,
      pxBgT,
      th,
      state.mode === "night",
    );
  }
  requestAnimationFrame(pxBgLoop);
  (function () {
    const st = document.createElement("style");
    st.textContent =
      '@keyframes pxNeon{0%,100%{box-shadow:0 0 0 1px rgba(255,42,133,.5),0 0 18px rgba(0,240,255,.25)}50%{box-shadow:0 0 0 1px rgba(0,240,255,.6),0 0 30px rgba(255,42,133,.35)}}@keyframes pxHaz{from{background-position:0 0}to{background-position:32px 0}}body[data-theme^="cyberpunk"] .modal-card{border:1.5px solid #00f0ff;border-radius:10px;animation:pxNeon 3.2s ease-in-out infinite;background:linear-gradient(#ff2a85,#ff2a85) top left/26px 3px no-repeat,linear-gradient(#ff2a85,#ff2a85) top left/3px 26px no-repeat,linear-gradient(#ff2a85,#ff2a85) bottom right/26px 3px no-repeat,linear-gradient(#ff2a85,#ff2a85) bottom right/3px 26px no-repeat,var(--modal-bg)}body[data-theme^="royal"] .modal-card{border:1.5px solid #eab308;box-shadow:0 0 0 4px rgba(10,6,3,.9),0 0 0 5.5px rgba(234,179,8,.75),0 0 30px rgba(234,179,8,.3);background:linear-gradient(#facc15,#facc15) 6px 6px/10px 2px no-repeat,linear-gradient(#facc15,#facc15) 6px 6px/2px 10px no-repeat,linear-gradient(#facc15,#facc15) calc(100% - 6px) calc(100% - 6px)/10px 2px no-repeat,linear-gradient(#facc15,#facc15) calc(100% - 6px) calc(100% - 6px)/2px 10px no-repeat,var(--modal-bg)}body[data-theme^="biohazard"] .modal-card{border:1.5px solid #84cc16;box-shadow:0 0 28px rgba(132,204,22,.3);background:repeating-linear-gradient(-45deg,#eab308 0 8px,#181c20 8px 16px) top left/32px 6px repeat-x,var(--modal-bg);animation:pxHaz 2.5s linear infinite}body[data-theme^="cyberpunk"] .space-pill.active,body[data-theme^="cyberpunk"] .sticker-cell.selected{box-shadow:0 0 14px #00f0ff,inset 0 0 8px rgba(255,42,133,.5)}body[data-theme^="royal"] .space-pill.active,body[data-theme^="royal"] .sticker-cell.selected{box-shadow:0 0 14px #facc15,inset 0 0 0 1px #fef08a}body[data-theme^="biohazard"] .space-pill.active,body[data-theme^="biohazard"] .sticker-cell.selected{box-shadow:0 0 14px #a3e635,inset 0 0 0 1px #eab308}@media (prefers-reduced-motion:reduce){body .modal-card{animation:none!important}}';
    document.head.appendChild(st);
  })();
  const byId = (id) => document.getElementById(id);
  const collections = {
    cyberpunk: {
      name: "Киберпанк",
      en: "Cyberpunk",
      mist: "113,70,178",
      color: "#00efff",
      second: "#ff459b",
      cat: CYBERPUNK_DAY_CATEGORY,
      imps: CYBERPUNK_SPECIAL_IMPS,
      moves: CYBERPUNK_BEHAVIORS,
      worlds: [
        ["sakura", "Цифровая сакура", "Digital sakura", 0],
        ["office", "Закат в офисе", "Office sunset", 1],
      ],
      extra: ["sunset_day", "matrix_night", "Неоновый закат", "Матрица", "Neon sunset", "Matrix"],
    },
    royal: {
      name: "Royal Black",
      en: "Royal Black",
      mist: "190,137,60",
      color: "#ffd468",
      second: "#ff8765",
      cat: ROYAL_DAY_CATEGORY,
      imps: ROYAL_SPECIAL_IMPS,
      moves: ROYAL_BEHAVIORS,
      worlds: [
        ["stars", "Обсерватория", "Observatory", 2],
        ["ball", "Бальный зал", "Ballroom", 3],
      ],
      extra: ["marble_day", "velvet_night", "Золотой мрамор", "Императорский бархат", "Gold marble", "Velvet"],
    },
    biohazard: {
      name: "Biohazard: Карантин",
      en: "Biohazard: Quarantine",
      mist: "103,175,50",
      color: "#bcff61",
      second: "#ffba44",
      cat: BIOHAZARD_DAY_CATEGORY,
      imps: BIOHAZARD_SPECIAL_IMPS,
      moves: BIOHAZARD_BEHAVIORS,
      worlds: [
        ["lab", "Лаборатория", "Laboratory", 4],
        ["zone", "Зона отчуждения", "Exclusion zone", 5],
      ],
    },
  };
  let bottomInset = 126,
    initialFace = "",
    selectedFace = "";
  const faceArt = new Map();
  function escapeText(value) {
    const el = document.createElement("span");
    el.textContent = value;
    return el.innerHTML;
  }
  function placeHints() {
    if (creatures.length !== 3 || !creatures.every((c) => c.id.startsWith("th_hint_"))) return;
    const dx = Math.min(width * 0.265, 178);
    creatures.forEach((c, i) => {
      c.x = width / 2 + (i - 1) * dx;
      c.y = Math.min(height - bottomInset, height * (i === 1 ? 0.61 : 0.45));
    });
  }
  function packInfo() {
    return collections[state.pack];
  }
  function getEffectivePack() {
    return state.pack;
  }
  function getActiveStylePack() {
    return state.pack;
  }
  function isRoyalActive() {
    return state.pack === "royal";
  }
  function getAvailableDayCategories() {
    if (PACK_DAY_CATEGORIES[state.pack]) return PACK_DAY_CATEGORIES[state.pack];
    return [packInfo().cat, ...BASE_DAY_CATEGORIES, ...EXTRA_SITUATION_CATEGORIES];
  }
  function saveExtras(th) {
    th.tagId = selectedTagId || "none";
    th.remindDate = byId("thoughtRemindDate").value;
    th.remindTime = byId("thoughtRemindTime").value;
  }
  function applyFace(item) {
    if (selectedFace && selectedFace !== initialFace) {
      const count = getGiftCount(selectedFace);
      if (count < 1) return;
      state.gifts.inventory[selectedFace] = count - 1;
    }
    item.face = selectedFace;
  }
  function updateBounds() {
    const bar = document.querySelector(".bottom-bar");
    bottomInset = Math.max(118, innerHeight - bar.getBoundingClientRect().top + 65);
    if (floatingGiftBox) {
      floatingGiftBox.x = Math.min(width - 42, floatingGiftBox.x);
      floatingGiftBox.y = Math.min(height - bottomInset, floatingGiftBox.y);
    }
  }
  function owner() {
    if (!state.perWorldTheme) return state[state.mode];
    if (state.mode === "night") return getActiveNightWorld();
    const sp = getActiveDaySpace();
    return (dayPath.length && findThoughtById(sp.thoughts, dayPath.at(-1))) || sp;
  }
  function scenes() {
    const night = Number(state.mode === "night"),
      p = packInfo(),
      extra = p.extra;
    let options = [[state.mode, night ? "Ночной туман" : "Дневной туман", night ? "Night mist" : "Day mist"]];
    extra && options.push([extra[night], extra[2 + night], extra[4 + night]]);
    return options.concat(p.worlds);
  }
  function getCurrentWorldTheme() {
    const o = owner(),
      k = o.scenes?.[state.pack] || o.worldTheme || o.theme;
    if (
      typeof k === "string" &&
      k.startsWith(state.pack + "_") &&
      scenes().some((x) => state.pack + "_" + x[0] === k)
    )
      return k;
    return state.pack + "_" + (state.mode === "day" ? packInfo().worlds[0][0] : "night");
  }
  function chooseScene(key) {
    const o = owner();
    o.scenes ??= {};
    o.scenes[state.pack] = state.pack + "_" + key;
    saveState();
    applyVisualTheme();
    refreshMenus();
    pxSound("scene_" + state.pack);
  }
  function choosePack(key) {
    if (key === state.pack) return;
    state.pack = key;
    pxFx.length = 0;
    particles.length = 0;
    creatures.forEach((c) => {
      c.partnerId = null;
      c.hopOffset = 0;
      setBehavior(c, "float", pxR(0.4, 2));
    });
    saveState();
    applyVisualTheme();
    syncCreaturesWithState();
    refreshMenus();
    pxSound("scene_" + key);
  }
  function refreshMenus() {
    renderShopUI();
    renderOwnedPacksInSettings();
    renderThemeCardsInSettings();
  }
  function choice(box, name, active, handler, img, color) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = name;
    b.setAttribute("aria-pressed", String(active));
    b.className = "choice";
    b.style.setProperty("--tint", color || packInfo().color);
    img !== void 0 &&
      (b.style.backgroundImage = "linear-gradient(0deg,#060813ef,transparent 90%),url(world" + img + ".webp)");
    b.onclick = handler;
    box.append(b);
    return b;
  }
  function packButtons(box) {
    box.replaceChildren();
    for (const [key, p] of Object.entries(collections))
      choice(
        box,
        state.lang === "en" ? p.en : p.name,
        key === state.pack,
        () => choosePack(key),
        p.worlds[0][3],
        p.color,
      ).dataset.pack = key;
  }
  function themeButtons(box) {
    box.replaceChildren();
    for (const [id, name, en, img] of scenes())
      choice(
        box,
        state.lang === "en" ? en : name,
        getCurrentWorldTheme() === state.pack + "_" + id,
        () => chooseScene(id),
        img,
      ).dataset.scene = id;
  }
  function renderOwnedPacksInSettings() {
    byId("ownedPacksSection").style.display = "block";
    packButtons(byId("ownedPacksList"));
  }
  function renderThemeCardsInSettings() {
    themeButtons(byId("themeSelector"));
  }
  function renderShopUI() {
    const en = state.lang === "en";
    packButtons(byId("packs"));
    themeButtons(byId("gallery"));
    const box = byId("loot");
    box.replaceChildren();
    const title = document.createElement("h3");
    title.textContent = en ? "Creature animations" : "Анимации существ";
    box.append(title);
    const moves = document.createElement("div");
    moves.className = "moves";
    box.append(moves);
    for (const [id, name, english] of packInfo().shows) {
      const b = choice(
        moves,
        en ? english : name,
        false,
        () => {
          if (!creatures.length) {
            showToast(en ? "Add a creature first" : "Сначала добавь существо");
            return;
          }
          shopModal.classList.remove("open");
          setBehavior(creatures[0], id);
        },
        void 0,
      );
      b.dataset.move = id;
    }
    const tip = document.createElement("p");
    tip.textContent = en
      ? "A gift appears 30 minutes after collection. Equip a face and frame together in the wardrobe."
      : "Через 30 минут после получения появится новый подарок. Смайлик и рамку можно надеть вместе в гардеробе. Каждый предмет расходуется один раз.";
    box.append(tip);
    const stock = document.createElement("div");
    stock.className = "stock";
    box.append(stock);
    for (const it of GIFT_ITEMS.filter(
      (g) => g.pack === state.pack || (getGiftCount(g.id) > 0 && g.id !== "none"),
    )) {
      const x = document.createElement("span");
      x.innerHTML = it.icon + " " + (en ? it.nameEn : it.nameRu) + " · " + getGiftCount(it.id);
      stock.append(x);
    }
  }
  function initOffline() {
    registerEffects();
    installCyberpunkStickers();
    installRoyalStickers();
    installBiohazardStickers();
    installExpansionSounds();
    installCyberpunkExpansion();
    installRoyalBlackExpansion();
    installBiohazardExpansion();
    installCyberpunkPhotoWorlds();
    installRoyalPhotoWorlds();
    installBiohazardPhotoWorlds();
    const valid = new Set(GIFT_ITEMS.map((g) => g.id));
    for (const id of Object.keys(state.gifts.inventory)) valid.has(id) || delete state.gifts.inventory[id];
    function clean(obj) {
      for (const key of Object.keys(obj))
        /^(shared|parcel|isIncoming|nyVariant|nyLabel)/i.test(key) && delete obj[key];
      if (obj.sourcePack && !PX_PACKS.includes(obj.sourcePack)) {
        delete obj.sourcePack;
        delete obj.packVariant;
        delete obj.packLabel;
      }
      obj.aura && !valid.has(obj.aura) && (obj.aura = "none");
      obj.face && !faceArt.has(obj.face) && delete obj.face;
      for (const list of [obj.thoughts, obj.children, obj.imps]) Array.isArray(list) && list.forEach(clean);
    }
    state.day.spaces.forEach(clean);
    state.night.worlds.forEach(clean);
    state.night.historyLog.forEach(clean);
    if (!state.gifts.welcome) {
      for (const id of ["face_cyberpunk0", "frame_cyberpunk0"]) state.gifts.inventory[id] = getGiftCount(id) + 1;
      state.gifts.welcome = true;
    }
    saveState();
    setInterval(() => {
      document.hidden || trySpawnTimedGift();
    }, 1e4);
    document.addEventListener("visibilitychange", () => {
      document.hidden || trySpawnTimedGift();
    });
    document.addEventListener(
      "pointerdown",
      () => {
        state.soundEnabled && pxAudio();
      },
      {
        once: true,
      },
    );
  }
  const art = Array.from(
    {
      length: 12,
    },
    (_, i) => {
      const img = new Image();
      img.src = "world" + i + ".webp";
      return img;
    },
  );
  function drawWorld(theme, g, w, h, t) {
    const n = packInfo().worlds.find((x) => state.pack + "_" + x[0] === theme)?.[3];
    if (n === void 0 || !art[n].naturalWidth) return false;
    const { sin: sin, cos: cos, PI: PI } = Math,
      d = Math.max(w, h) * (1.045 + 0.012 * sin(t * 0.12)),
      x = (w - d) / 2 + sin(t * 0.13) * d * 0.013,
      y = (h - d) / 2 + cos(t * 0.09) * d * 0.011;
    g.save();
    g.drawImage(art[n], x, y, d, d);
    const veil = g.createLinearGradient(0, 0, 0, h);
    veil.addColorStop(0, "#0405189c");
    veil.addColorStop(0.28, "#03041228");
    veil.addColorStop(0.7, "#03051033");
    veil.addColorStop(1, "#030313cd");
    g.fillStyle = veil;
    g.fillRect(0, 0, w, h);
    if (state.mode === "night") {
      g.fillStyle = "#03082755";
      g.fillRect(0, 0, w, h);
    }
    g.globalCompositeOperation = "lighter";
    function glow(X, Y, r, col) {
      const f = g.createRadialGradient(X, Y, 0, X, Y, r);
      f.addColorStop(0, col);
      f.addColorStop(1, "transparent");
      g.fillStyle = f;
      g.fillRect(X - r, Y - r, r * 2, r * 2);
    }
    if (n === 1) {
      glow(x + d * 0.53, y + d * 0.41, d * (0.22 + 0.02 * sin(t)), "#fa633c45");
      for (let i = 0; i < 5; i++) {
        const u = (t * 0.045 + i * 0.37) % 1,
          xx = (i % 2 ? u : 1 - u) * (w + 160) - 80,
          yy = h * (0.32 + i * 0.047) + sin(i + t * 0.4) * 8;
        g.fillStyle = i % 2 ? "#ffd6a2" : "#9aeaff";
        g.fillRect(xx, yy, 6, 1.7);
        g.globalAlpha = 0.28;
        g.fillRect(xx, yy, i % 2 ? -42 : 42, 0.7);
        g.globalAlpha = 1;
      }
    } else if (n === 2) {
      let u = t % 7;
      if (u < 1.6) {
        g.save();
        g.translate(w * (0.1 + u * 0.56), h * (0.12 + u * 0.18));
        g.rotate(0.34);
        let f = g.createLinearGradient(-125, 0, 0, 0);
        f.addColorStop(0, "transparent");
        f.addColorStop(1, "#ffdfa2");
        g.fillStyle = f;
        g.globalAlpha = sin((u * PI) / 1.6);
        g.fillRect(-125, 0, 125, 1.6);
        glow(0, 0, 9, "#fffacd");
        g.restore();
      }
    } else if (n === 3)
      for (let i = -2; i <= 2; i++)
        glow(
          x + d * (0.5 + i * 0.165),
          y + d * (0.37 + 0.095 * Math.abs(i)),
          d * 0.16,
          "rgba(255,141,39," + (0.13 + 0.045 * sin(8 * t + i) + 0.03 * sin(t * 13)) + ")",
        );
    else if (n === 4) {
      const sy = h * ((t * 0.109) % 1),
        grad = g.createLinearGradient(0, sy - 46, 0, sy);
      grad.addColorStop(0, "transparent");
      grad.addColorStop(1, "#9fff3828");
      g.fillStyle = grad;
      g.fillRect(0, sy - 46, w, 46);
      g.fillStyle = "#bbff725e";
      g.fillRect(0, sy, w, 1);
    } else if (n === 5) {
      g.save();
      g.translate(x + d * 0.47, y + d * 0.34);
      g.rotate(0.59 * sin(t * 0.47) + 1.1);
      let f = g.createLinearGradient(0, 0, 0, d * 0.6);
      f.addColorStop(0, "#d8ffcf53");
      f.addColorStop(1, "transparent");
      g.fillStyle = f;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0.076 * -d, d * 0.6);
      g.lineTo(d * 0.076, d * 0.6);
      g.fill();
      g.restore();
    }
    for (let i = 1; i <= (pxReduced ? 16 : 72); i++) {
      const a = pxHash(i),
        b = pxHash(i + 118),
        z = pxHash(i + 284),
        size = 1 + z * 3;
      let X = a * w + sin(t * 0.7 + i) * 16,
        Y = ((b + t * (0.012 + z * 0.038)) % 1) * (h + 40) - 20;
      g.save();
      g.globalAlpha = 0.32 + 0.31 * sin(i + t * (0.65 + a));
      if (n === 0) {
        g.translate(X + sin(t * 0.4 + i) * 27, Y);
        g.rotate(i + t * (0.6 + z));
        g.scale(0.2 + 0.8 * Math.abs(sin(t + i)), 1);
        g.fillStyle = i % 4 ? "#ff89bf" : "#72faff";
        if (i % 4) {
          g.beginPath();
          g.ellipse(0, 0, size * 0.69, size * 1.6, 0.32, 0, 2 * PI);
          g.fill();
          g.fillStyle = "#fff4f4";
          g.fillRect(0, -size, 0.6, size);
        } else {
          g.fillRect(0, 0, size, size);
          g.fillRect(size * 1.6, size * 1.6, size * 0.46, size * 0.46);
        }
      } else if (n === 2 || n === 3) {
        g.translate(n === 2 ? a * w : X, n === 2 ? b * h * 0.61 : h - Y);
        g.fillStyle = n === 2 ? "#d2e8ff" : "#ffbe54";
        g.rotate(i + t * 0.22);
        g.fillRect(-size, 0, size * 2, 0.8);
        g.fillRect(0, -size, 0.8, size * 2);
      } else if (n === 4) {
        g.strokeStyle = "#bcff98";
        g.beginPath();
        g.arc(X, h - Y, size, 0, PI * 2);
        g.stroke();
        g.fillStyle = "#deffa4";
        g.fillRect(X - 1, h - Y - size * 0.7, 1.3, 1.3);
      } else if (n === 5) glow(X, h - Y, size * 3, "#b9ff62aa");
      else {
        g.fillStyle = "#ffcaa1";
        g.fillRect(X, h - Y, 1.5, 1.5);
      }
      g.restore();
    }
    g.restore();
    return true;
  }
  function registerEffects() {
    const { sin: sin, cos: cos, PI: PI } = Math,
      T = 2 * PI;
    function dot(x, y, r, c) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, T);
      ctx.fill();
    }
    function path(c, w, ...pts) {
      ctx.beginPath();
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.stroke();
    }
    function oval(x, y, w, h, a, c, l = 1.4) {
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, a, 0, T);
      ctx.lineWidth = l;
      ctx.strokeStyle = c;
      ctx.stroke();
    }
    function star(x, y, r, c) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = c;
      pxStar(r);
      ctx.restore();
    }
    function gem(x, y, r, c) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(PI / 4);
      ctx.fillStyle = c;
      ctx.fillRect(-r, -r, 2 * r, 2 * r);
      path("#fffbc9", 1, -r, r, -r, -r, r, -r);
      ctx.restore();
    }
    function flower(x, y, r, a, c) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.fillStyle = c;
      for (let j = 0; j < 5; j++) {
        ctx.rotate(T / 5);
        ctx.beginPath();
        ctx.ellipse(0, 0.65 * -r, r * 0.43, r * 0.72, 0, 0, T);
        ctx.fill();
      }
      dot(0, 0, r * 0.3, "#fff9c2");
      ctx.restore();
    }
    function wing(x, y, s, c) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, 1);
      for (let j = 0; j < 5; j++) {
        let z = 13 - j * 4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(14, -5, 26 - j * 3, 2 * -z);
        ctx.quadraticCurveTo(22, 11 - z, 0, 5);
        ctx.fillStyle = j % 2 ? "#fff3d4" : c;
        ctx.fill();
        ctx.strokeStyle = "#a16b33";
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
      ctx.restore();
    }
    const acts = [
      [
        "Сакура в коде",
        "Bit bloom",
        (t, A, B) => {
          for (let i = 0; i < 12; i++) {
            let a = i * 2.4 + t * (i % 2 ? 1 : -1),
              r = 46 + sin(t * 3 + i) * 10;
            flower(cos(a) * r, sin(a) * r, 4 + 2 * sin(i + t), a, i % 2 ? B : A);
            dot(cos(a - 0.16) * r, sin(a - 0.16) * r, 1.6, A);
          }
        },
      ],
      [
        "Прыжок в портал",
        "Warp gate",
        (t, A, B) => {
          for (let j = 0; j < 5; j++) {
            let u = (t * 0.8 + j / 5) % 1;
            ctx.globalAlpha *= 1 - u;
            oval(0, 45 - u * 95, 34 + sin(u * PI) * 20, 8, 0.08 * sin(t), j % 2 ? A : B, 2);
            ctx.globalAlpha /= 1 - u;
          }
          for (let i = -3; i <= 3; i++) path(A, 1, i * 14, 40, i * 14, 20 + sin(t * 4 + i) * 18);
        },
      ],
      [
        "Дрон-курьер",
        "Courier drone",
        (t, A, B) => {
          let x = sin(t * 1.6) * 45,
            y = cos(4 * t) * 5 - 55;
          path(A, 2, x - 16, y, x + 16, y);
          for (let s of [-1, 1]) oval(x + 14 * s, y - 3, 7 + cos(t * 45) * 3, 1, 0, A);
          ctx.fillStyle = "#291647";
          ctx.fillRect(x - 9, y - 6, 18, 12);
          dot(x, y, 4, B);
          path(B, 1, x, y + 6, x + sin(t * 4) * 6, y + 18);
          gem(x + sin(t * 4) * 6, y + 18, 4, A);
          path(A, 1, x - 6, y + 8, -27, 25);
          path(A, 1, x + 6, y + 8, 27, 25);
        },
      ],
      [
        "Эквалайзер",
        "Pulse mix",
        (t, A, B) => {
          for (let i = -8; i <= 8; i++) {
            let h = 4 + 22 * Math.pow(sin(t * 4 + i * 0.48), 2);
            ctx.fillStyle = i % 2 ? A : B;
            for (let j = 0; j < h; j += 4) ctx.fillRect(i * 6, 48 - j, 4, 2);
            ctx.fillRect(i * 6, 42 - h, 4, 1);
          }
          for (let s of [-1, 1]) {
            oval(s * 37, 0, 6, 15, 0, A, 4);
            dot(s * 37, 0, 4, B);
          }
        },
      ],
      [
        "Лазерный оригами",
        "Laser origami",
        (t, A, B) => {
          for (let i = 0; i < 3; i++) {
            let a = t * 1.5 + (i * T) / 3,
              x = cos(a) * 54,
              y = sin(a) * 45;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(a);
            for (let s of [-1, 1]) {
              let k = s * (10 + 7 * sin(t * 9 + i));
              path(s > 0 ? A : B, 1.6, 0, -11, k, 4, 0, 0, k * 0.5, 9, 0, 5, 0, -11);
            }
            ctx.restore();
            star(x + 8, y, 4, A);
          }
        },
      ],
      [
        "Перо летописца",
        "Quill",
        (t, A, B) => {
          const u = t % 2;
          let x = u * 40 - 40,
            y = 46 + 3 * sin(t * 13);
          for (let j = -40; j < x; j += 2)
            path(A, 1.5, j, 46 + sin(j * 0.33) * 3, j + 2, 46 + sin((j + 2) * 0.33) * 3);
          path(A, 2, x, y, x + 23, y - 40);
          for (let i = 5; i < 20; i++) {
            let q = sin(((i - 5) / 15) * PI) * 7;
            path(
              i % 2 ? A : "#fff1bc",
              1.6,
              x + i - q,
              y - i * 1.7 - q,
              x + i,
              y - i * 1.7,
              x + i + q,
              y - i * 1.7 + q * 0.4,
            );
          }
          star(x, y, 6, "#fff");
        },
      ],
      [
        "Звёздный атлас",
        "Star atlas",
        (t, A, B) => {
          let pts = [];
          for (let j = 0; j < 7; j++) {
            let a = t * 0.5 + (j * T * 3) / 7,
              x = 53 * cos(a),
              y = 53 * sin(a);
            pts.push(x, y);
            star(x, y, 5 + sin(t * 4 + j) * 2, A);
          }
          path("#ffe19c99", 1, ...pts, ...pts.slice(0, 2));
          oval(0, 0, 57, 57, 0, A, 0.7);
        },
      ],
      [
        "Королевский павлин",
        "Peacock",
        (t, A, B) => {
          for (let i = -5; i <= 5; i++) {
            let a = i * (0.19 + 0.085 * sin(t * 2)),
              x = sin(a) * 62,
              y = 62 * -cos(a);
            path(A, 1, 0, -30, x, y);
            oval(x, y, 5, 10, a, A, 2);
            dot(x, y, 4, "#19ab99");
            dot(x, y, 2, "#072351");
            star(x - 2, y - 2, 2, "white");
          }
        },
      ],
      [
        "Бал при свечах",
        "Candle waltz",
        (t, A, B) => {
          for (let j = 0; j < 5; j++) {
            let a = (j * T) / 5 + t,
              x = cos(a) * 54,
              y = sin(a) * 47;
            ctx.fillStyle = "#ffe4b4";
            ctx.fillRect(x - 3, y - 6, 6, 15);
            path(A, 2, x - 6, y + 9, x + 6, y + 9);
            ctx.shadowBlur = 15;
            dot(x + sin(t * 11 + j), y - 11, 4, A);
            star(x, y - 12, 4 + sin(t * 9 + j) * 2, "#fff");
            ctx.shadowBlur = 4;
          }
        },
      ],
      [
        "Грифон",
        "Gryphon",
        (t, A, B) => {
          for (let s of [-1, 1]) {
            wing(s * 29, -6, s * (0.84 + 0.23 * sin(t * 6)), A);
            gem(31 * s, -4, 4, B);
          }
          for (let j = -2; j <= 2; j++) star(j * 14, -45 - Math.abs(cos(t * 3 + j)) * 10, 5, A);
        },
      ],
      [
        "Спираль ДНК",
        "DNA spiral",
        (t, A, B) => {
          for (let j = -8; j <= 8; j++) {
            let x = j * 6,
              y = sin(j * 0.55 + t * 3) * 12 - 44;
            path("#d8ff8990", 1, x, y, x, -88 - y);
            dot(x, y, 2.5, A);
            dot(x, -88 - y, 2.5, B);
          }
        },
      ],
      [
        "Рост колонии",
        "Colony",
        (t, A, B) => {
          for (let j = 0; j < 8; j++) {
            let a = j * 2.4,
              r = 46 + sin(t * 3 + j) * 7,
              x = r * cos(a),
              y = r * sin(a),
              v = 6 + sin(j + t * 4) * 3;
            oval(x, y, v * 1.2, v, a, A);
            dot(x + cos(t * 5) * 3, y, 2, B);
            for (let k = 0; k < 4; k++) dot(x + cos(a + k) * v, y + sin(a + k) * v, 1.3, A);
          }
        },
      ],
      [
        "Шлюз",
        "Airlock",
        (t, A, B) => {
          for (let s of [-1, 1]) {
            let x = s * (44 + 12 * Math.pow(cos(t * 2), 4));
            path(A, 3, x - s * 17, -46, x, -46, x, 46, x - s * 17, 46);
            for (let j = -5; j <= 5; j++) path(B, 3, x - 4, j * 7 - 3, x + 4, j * 7 + 2);
            dot(x, -45, 4, sin(t * 9) > 0 ? "red" : "white");
          }
          let y = sin(t * 4) * 37;
          path(A, 2, -41, y, 41, y);
        },
      ],
      [
        "Побег плюща",
        "Ivy escape",
        (t, A, B) => {
          for (let s of [-1, 1]) {
            let x = 0,
              y = 44;
            for (let j = 1; j < 33; j++) {
              let a = j * 0.1 * (0.8 + 0.19 * sin(t * 2)),
                X = s * 48 * sin(a),
                Y = 44 * cos(a);
              path(A, 2, x, y, X, Y);
              if (!(j % 4)) {
                ctx.beginPath();
                ctx.ellipse(X + s * 3, Y, 4, 9, s * (sin(t * 3 + j) * 0.5 - 0.65), 0, T);
                ctx.fillStyle = j % 8 ? A : "#44a86c";
                ctx.fill();
                dot(X, Y, 1.8, B);
              }
              x = X;
              y = Y;
            }
          }
        },
      ],
      [
        "Детектор частиц",
        "Particle trap",
        (t, A, B) => {
          for (let j = 0; j < 3; j++) {
            let a = t * 0.36 + (j * PI) / 3;
            oval(0, 0, 62, 30, a, j % 2 ? A : B);
            for (let k = 0; k < 8; k++) {
              let u = t * 3 + j - k * 0.075,
                x = cos(u) * 62,
                y = sin(u) * 30;
              dot(x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), 3.6 - k * 0.4, k ? A : "#fff");
            }
          }
        },
      ],
    ];
    Object.entries(collections).forEach(([pack, p], index) => {
      const A = p.color,
        B = p.second,
        base = [294, 392, 196][index],
        prefix = ["cyb_", "ry_", "bh_"][index];
      function chord(n) {
        const notes = [
          [1, 1.5, 2, 2.52],
          [1, 1.25, 1.5, 2],
          [1, 0.75, 1.12, 1.5],
        ][index];
        notes.forEach((ratio, k) => {
          const f = base * ratio * 2 ** (n / 12);
          pxTone(
            index === 0 ? "triangle" : "sine",
            f * (index === 2 ? 1.32 : 1),
            f,
            index === 1 ? 1.3 : 0.52,
            0.035,
            k * (0.07 + index * 0.025),
          );
          pxTone("sine", f * 2.01, f * 2, 0.39, 0.009, k * 0.09);
        });
        index === 2 && pxNoise(0.25, 0.016, "bandpass", 800, 190, 2, 0);
      }
      PX_SND["scene_" + pack] = () => chord(0);
      PX_SND["gift_" + pack] = () => chord(7);
      p.shows = acts.slice(index * 5, index * 5 + 5).map(([name, en, draw], j) => {
        const key = prefix + "show" + j;
        p.moves.push(key);
        PX_SND[key] = () => chord([2, 5, -3, 4, -5][j]);
        PX_BEH[key] = {
          dur: 4.8,
          snd: key,
          sim(c, dt, P) {
            const t = c.actionElapsed;
            c.hopOffset = -Math.abs(sin(t * (2 + j * 0.4))) * (j === 1 ? 15 : 5);
            c.spinAngle = sin(t * 3) * 0.055;
            pxTick(P, dt, 0.28, () => spawnSparkle(c.x + sin(t * 4) * 42, c.y - 38, 1, A));
          },
          draw(c, x, y, r, t) {
            ctx.translate(x, y);
            ctx.lineCap = "round";
            ctx.shadowColor = A;
            ctx.shadowBlur = 5;
            ctx.globalAlpha = pxClamp(Math.min(t * 4, c.behaviorTimer * 3), 0, 1);
            draw(t, A, B);
          },
        };
        return [key, name, en];
      });
      for (let j = 0; j < 2; j++) {
        const i = index * 2 + j,
          id = "face_" + pack + j,
          frame = "frame_" + pack + j;
        const names = [
            "Лис из неона",
            "Андроид Кай",
            "Лунная герцогиня",
            "Рыцарь рубина",
            "Споровик",
            "Хранитель шлюза",
          ],
          frames = ["Фотонный след", "Призма", "Вензель", "Диадема", "Мицелий", "Пульс реактора"];
        const mark = [
          pxPg("6,19 3,3 17,10 23,10 37,3 34,19", B, A) +
            pxPg("7,12 6,7 13,11 27,11 34,7 33,13", "#321454") +
            pxP("M7 23L20 33L33 23L23 26L20 24L17 26Z", "#ffe0f8"),
          pxRc(3, 13, 34, 12, 5, "#08091a", A) +
            pxL(20, 9, 25, 3, B, 2) +
            pxC(25, 3, 2, A) +
            pxL(6, 15, 27, 15, "#ffffff88", 1),
          pxPg("6,12 5,3 14,8 20,1 26,8 35,3 34,12", A, "#fff4cc") +
            pxC(20, 7, 3, "#e4305a") +
            pxC(5, 26, 3, "white", A) +
            pxC(35, 26, 3, "white", A),
          pxP("M4 22Q0 3 20 5Q40 3 36 22L31 13H9Z", "#a89675", A) +
            pxPg("20,2 26,8 20,15 14,8", "#ed163d", A) +
            pxP("M5 21L13 30L20 34L27 30L35 21L32 32L20 38L8 32Z", "#6f5839", A),
          pxP("M2 15Q5 -2 20 3Q36 1 38 15Q22 10 2 15", "#438b2e", A) +
            [9, 19, 28].map((x, k) => pxC(x, 10 - (k % 2) * 3, 2.5, "#f8ffc8")).join(""),
          pxRc(5, 12, 30, 12, 5, "#19362a", B) +
            pxC(8, 28, 5, "#304d31", A) +
            pxC(32, 28, 5, "#304d31", A) +
            pxRc(14, 26, 12, 9, 3, "#24332b", A) +
            pxL(17, 29, 23, 29, A) +
            pxL(17, 32, 23, 32, A),
        ][i];
        const art = pxSv(
          pxC(20, 21, 16, "#101525", A, 1.8) +
            pxC(20, 21, 14, A + "33") +
            pxP("M8 16Q14 5 26 10", "none", "#ffffff66", 2) +
            mark +
            '<g><animateTransform attributeName="transform" type="translate" values="0 0;1 0;0 0;-1 0;0 0" dur="4s" repeatCount="indefinite"/>' +
            [13, 27]
              .map(
                (x) =>
                  pxC(x, 19, 4, "#050d22") +
                  pxC(x, 19, 2.9, A) +
                  pxC(x, 19.4, 1.65, "#111429") +
                  pxC(x - 1, 18, 1, "white"),
              )
              .join("") +
            "</g>" +
            (i === 5 ? "" : pxSmile(i === 0 ? "#5e254d" : "#fff", 25)) +
            pxC(10, 23, 1.3, B) +
            pxC(30, 23, 1.3, B) +
            '<circle cx="29" cy="10" r="1.6" fill="white"><animate attributeName="opacity" values="0;1;0" dur="1.5s" repeatCount="indefinite"/></circle>',
        );
        faceArt.set(id, art);
        GIFT_ITEMS.push(
          {
            id: id,
            pack: pack,
            face: true,
            icon: '<span class="rare">' + art + "</span>",
            nameRu: names[i],
            nameEn: ["Neon fox", "Kai", "Duchess", "Ruby knight", "Spore", "Keeper"][i],
            descRu: "Смайлик · одно применение",
            descEn: "Single-use face",
          },
          {
            id: frame,
            pack: pack,
            icon: '<span style="color:' + A + '">' + ["⟡", "◇", "❦", "♕", "✣", "◎"][i] + "</span>",
            nameRu: frames[i],
            nameEn: ["Photon", "Prism", "Monogram", "Tiara", "Mycelium", "Reactor"][i],
            descRu: "Анимированная рамка",
            descEn: "Animated frame",
          },
        );
        PX_AURA[frame] = (c, r, sq, t) => {
          ctx.shadowColor = A;
          ctx.shadowBlur = 6;
          ctx.strokeStyle = A;
          ctx.lineWidth = 1.3;
          if (i === 0)
            for (let k = 0; k < 3; k++)
              for (let q = 0; q < 14; q++) {
                const p = getContourPoint(t + (k * T) / 3 - q * 0.055, r + 8, true);
                dot(p.x, p.y, 3.4 - q * 0.21, k % 2 ? A : B);
              }
          if (i === 1)
            for (let k = 0; k < 2; k++) {
              ctx.rotate(0.12 * sin(t * 2) * (k ? -2 : 1));
              ctx.strokeStyle = k ? B : A;
              ctx.setLineDash([21, 6, 4, 5]);
              ctx.lineDashOffset = t * (k ? 17 : -17);
              strokeCreatureContour(r + 6 + k * 3, true);
            }
          if (i === 2)
            for (let k = 0; k < 4; k++) {
              ctx.rotate(PI / 2);
              for (let s of [-1, 1]) {
                ctx.beginPath();
                ctx.moveTo(0, -r - 7);
                ctx.bezierCurveTo(40 * s, -r - 26, 38 * s, 11 - r, 20 * s, -r - 5);
                ctx.stroke();
              }
              star(0, -r - 8, 6 + 2 * sin(t * 3), A);
            }
          if (i === 3) {
            strokeCreatureContour(r + 6, true);
            for (let k = 0; k < 12; k++) {
              let p = getContourPoint((k * T) / 12, r + 7, true);
              gem(p.x, p.y, 3 + sin(t * 3 + k), k % 3 ? A : "#dc3262");
            }
          }
          if (i === 4)
            for (let k = 0; k < 16; k++) {
              let a = (k * T) / 16,
                p = getContourPoint(a, r + 4, true),
                q = getContourPoint(a + 0.12 * sin(t + k), r + 12 + 4 * sin(t + k), true);
              path(A, 1.2, p.x, p.y, q.x, q.y);
              dot(q.x, q.y, 2.8, k % 2 ? B : A);
              dot(q.x - 1, q.y - 1, 1, "#fff");
            }
          if (i === 5)
            for (let k = 0; k < 3; k++) {
              let u = (t * 0.42 + k / 3) % 1;
              ctx.globalAlpha = 1 - u;
              ctx.setLineDash([5, 3]);
              ctx.lineDashOffset = 7 * -t;
              ctx.strokeStyle = k % 2 ? A : B;
              strokeCreatureContour(r + 3 + u * 15, true);
            }
        };
      }
    });
  }

  function installCyberpunkExpansion() {
    const A = "#00f0ff", B = "#ff2a85", C = "#00ff9d", TAU = Math.PI * 2;
    function line(color, w, pts) {
      ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    }
    function dot(x, y, r, color) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    function oval(x, y, rx, ry, color, angle = 0) {
      ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, 0, TAU); ctx.stroke();
    }
    function panel(x, y, w, h, color) {
      ctx.fillStyle = "rgba(5,10,30,.82)"; ctx.strokeStyle = color; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 4); ctx.fill(); ctx.stroke();
    }
    const items = [
      {
        id: "cyb3holoarchitect", ru: "Голоархитектор", en: "Holo Architect", dur: 6.2, snd: "cyb_holo_build",
        sim(c, dt, P) {
          c.spinAngle = Math.sin(c.actionElapsed * 2.8) * .045;
          pxTick(P, dt, .42, () => spawnSparkle(c.x + Math.sin(c.actionElapsed * 2) * 38, c.y - 42, 1, A));
        },
        draw(c, r, t) {
          const unfold = Math.min(1, t / .7), a = t * .7, sy = -r - 29;
          oval(0, r + 10, 43, 9, A);
          line("rgba(0,240,255,.35)", 1, [[-28,r+8],[0,sy],[28,r+8]]);
          const v = [];
          for (let k=0;k<8;k++) {
            const xx=(k&1?1:-1)*19, yy=(k&2?1:-1)*19, zz=(k&4?1:-1)*19;
            const X=xx*Math.cos(a)-zz*Math.sin(a), Z=xx*Math.sin(a)+zz*Math.cos(a);
            v.push([X*unfold,sy+(yy*.8+Z*.35)*unfold]);
          }
          for(let k=0;k<8;k++) for(const bit of [1,2,4]) if(!(k&bit)) line(bit===2?B:A,1.5,[v[k],v[k|bit]]);
          v.forEach(p=>dot(p[0],p[1],2,C));
          const scan=sy-22+(t*.6%1)*44;
          line(C,1,[[-26,scan],[26,scan]]);
          ctx.font="8px monospace";ctx.textAlign="center";ctx.fillStyle=A;
          ctx.fillText("BUILD / "+String(Math.floor(t*23)%100).padStart(2,"0"),0,sy-32);
        }
      },
      {
        id: "cyb3dronescort", ru: "Дрон-спутник", en: "Drone Companion", dur: 6.4, snd: "cyb_drone",
        sim(c,dt,P) {
          c.hopOffset=-3-Math.sin(c.actionElapsed*3)*2;
          pxTick(P,dt,.48,()=>spawnSparkle(c.x+Math.cos(c.actionElapsed*1.7)*50,c.y-48,1,C));
        },
        draw(c,r,t) {
          const dx=Math.cos(t*1.7)*49,dy=-r-25+Math.sin(t*2.4)*9;
          ctx.save();ctx.translate(dx,dy);ctx.rotate(Math.sin(t*2)*.12);
          const beam=ctx.createLinearGradient(0,3,0,43);
          beam.addColorStop(0,"rgba(0,240,255,.3)");beam.addColorStop(1,"rgba(0,240,255,0)");
          ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(-4,4);ctx.lineTo(-23,43);ctx.lineTo(23,43);ctx.lineTo(4,4);ctx.fill();
          line(A,2,[[-21,-3],[-10,1],[10,1],[21,-3]]);
          panel(-11,-6,22,12,A);dot(0,0,3.2,B);dot(-1,-1,1,"#fff");
          for(const s of [-1,1]) {
            oval(s*22,-5,12,3,A);
            line(C,1.7,[[s*22-Math.cos(t*49)*11,-5],[s*22+Math.cos(t*49)*11,-5]]);
            dot(s*11,5,1.8,C);
          }
          ctx.restore();
          ctx.setLineDash([2,5]);line("rgba(0,255,157,.45)",1,[[dx,dy+12],[0,-r+4]]);ctx.setLineDash([]);
          for(let k=0;k<3;k++) {const p=(t*.9+k/3)%1;ctx.globalAlpha*=1-p;oval(dx,dy+15+p*25,5+p*15,2+p*3,A);ctx.globalAlpha/=1-p;}
        }
      },
      {
        id: "cyb3neuralbloom", ru: "Нейроцветение", en: "Neural Bloom", dur: 6, snd: "cyb_neural",
        sim(c,dt,P) {
          c.squashX=1+Math.sin(c.actionElapsed*4)*.025;c.squashY=1-Math.sin(c.actionElapsed*4)*.025;
          pxTick(P,dt,.5,()=>spawnSparkle(c.x,c.y-randomNeuralHeight(),1,B));
          function randomNeuralHeight(){return 42+Math.random()*18;}
        },
        draw(c,r,t) {
          const nodes=[];
          for(let k=0;k<9;k++) {
            const a=k*TAU/9+t*.24, rr=r+20+Math.sin(t*2+k)*5;
            nodes.push([Math.cos(a)*rr,Math.sin(a)*rr]);
          }
          for(let k=0;k<9;k++) {
            const p=nodes[k],q=nodes[(k+2)%9],m=nodes[(k+1)%9];
            line("rgba(0,240,255,.25)",1,[p,q]);line(k%2?B:A,1.2,[p,m]);
            const u=(t*.8+k/9)%1;
            dot(p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,2,C);
            oval(p[0],p[1],4+Math.sin(t*3+k),4+Math.sin(t*3+k),k%2?B:A);
            dot(p[0],p[1],1.7,"#eaffff");
          }
          const u=t*.5%1;ctx.save();ctx.globalAlpha*=1-u;
          oval(0,0,r+8+u*30,r+8+u*30,C);ctx.restore();
        }
      },
      {
        id: "cyb3orbitalgate", ru: "Орбитальные врата", en: "Orbital Gate", dur: 6.4, snd: "cyb_gate",
        sim(c,dt,P) {
          c.hopOffset=-Math.pow(Math.sin(Math.min(1,c.actionElapsed/6.4)*Math.PI),2)*13;
          c.spinAngle=Math.sin(c.actionElapsed*2)*.04;
          pxTick(P,dt,.32,()=>spawnSparkle(c.x+Math.sin(c.actionElapsed*4)*40,c.y+30,1,B));
        },
        draw(c,r,t) {
          const open=Math.min(1,t/.8,Math.max(0,c.behaviorTimer/.7));
          ctx.save();ctx.scale(1,Math.max(.05,open));
          for(let j=0;j<3;j++) {
            ctx.save();ctx.rotate((j-1)*.52);
            oval(0,0,r+19+j*3,(r+19)*.36,j%2?B:A);
            for(let k=0;k<4;k++) {
              const a=t*(j%2?-1.5:1.2)+k*TAU/4;
              dot(Math.cos(a)*(r+19+j*3),Math.sin(a)*(r+19)*.36,2.4,k%2?C:"#fff");
            }
            ctx.restore();
          }
          for(const s of [-1,1]) {
            panel(s*(r+25)-5,-17,10,34,A);
            for(let k=0;k<4;k++) {ctx.fillStyle=(Math.floor(t*5)+k)%4===0?"#fff":B;ctx.fillRect(s*(r+25)-2,-12+k*7,4,3);}
          }
          ctx.restore();oval(0,r+17,35+Math.sin(t*3)*3,7,C);
        }
      },
      {
        id: "cyb3holoterminal", ru: "Неоновый терминал", en: "Neon Terminal", dur: 6.8, snd: "cyb_terminal",
        sim(c,dt,P) {
          c.spinAngle=Math.sin(c.actionElapsed*3)*.035;
          pxTick(P,dt,.65,()=>spawnSparkle(c.x+Math.sin(c.actionElapsed*5)*22,c.y+20,1,A));
          if(c.actionElapsed>5.1&&!P.confirmed){P.confirmed=true;pxSound("cyb_ok");spawnSparkle(c.x,c.y-48,5,C);}
        },
        draw(c,r,t) {
          const sy=-r-54,ready=t>5.1;
          panel(-43,sy,86,48,A);
          line(B,1,[[-38,sy+10],[38,sy+10]]);
          for(let k=0;k<3;k++)dot(-35+k*6,sy+5,1.4,k===0?B:C);
          ctx.save();ctx.beginPath();ctx.rect(-39,sy+12,78,32);ctx.clip();
          ctx.font="8px monospace";ctx.textAlign="left";
          const rows=["> LINK ESTABLISHED","> SYNC NEURAL MAP","> RENDER DREAMS","> SYSTEM ONLINE"];
          for(let k=0;k<4;k++) {
            const n=Math.max(0,Math.floor((t-k*.85)*19));
            ctx.fillStyle=k===3?C:A;ctx.fillText(rows[k].slice(0,n),-37,sy+19+k*8);
          }
          ctx.fillStyle="rgba(0,240,255,.12)";ctx.fillRect(-40,sy+12+(t*22%32),80,3);ctx.restore();
          ctx.save();ctx.translate(0,r+8);ctx.transform(1,0,-.4,.48,0,0);
          panel(-34,-6,68,25,B);
          for(let row=0;row<3;row++)for(let col=0;col<10;col++) {
            ctx.fillStyle=(Math.floor(t*12)+row*10+col)%13===0?"#fff":A;
            ctx.globalAlpha=(Math.floor(t*12)+col)%7===0?1:.5;ctx.fillRect(-29+col*6,row*7-1,4,4);
          }
          ctx.restore();
          if(ready){ctx.fillStyle=C;ctx.font="bold 9px monospace";ctx.textAlign="center";ctx.fillText("CONNECTED",0,sy-7);}
        }
      }
    ];
    for (const item of items) {
      if (PX_BEH[item.id]) continue;
      PX_BEH[item.id] = {
        dur:item.dur,snd:item.snd,sim:item.sim,
        draw(c,x,y,r,t) {
          ctx.save();
          try {
            ctx.translate(x,y);ctx.lineCap="round";ctx.lineJoin="round";
            ctx.shadowColor=A;ctx.shadowBlur=5;
            ctx.globalAlpha*=pxClamp(Math.min(t*3,c.behaviorTimer*2.5),0,1);
            item.draw(c,r,t);
          } finally {ctx.restore();}
        }
      };
      if (!CYBERPUNK_BEHAVIORS.includes(item.id)) CYBERPUNK_BEHAVIORS.push(item.id);
      collections.cyberpunk.shows.push([item.id,item.ru,item.en]);
    }
  }

  function installRoyalBlackExpansion() {
    const G="#ffd468", L="#fff3c4", R="#c62c56", T=Math.PI*2;
    function path(color,w,pts,close=false,fill=null){
      ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));
      if(close)ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}
      ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
    }
    function dot(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,T);ctx.fill();}
    function oval(x,y,rx,ry,color,w=1.4){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,T);ctx.stroke();}
    function star(x,y,r,a=0){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=L;pxStar(r);ctx.restore();}
    function gem(x,y,s,a=0){ctx.save();ctx.translate(x,y);ctx.rotate(a);path(L,1,[[0,-s],[s*.65,0],[0,s],[-s*.65,0]],true,R);path(G,.8,[[-s*.65,0],[s*.65,0],[0,-s],[0,s]]);ctx.restore();}
    const items=[
      {id:"ry3coronation",ru:"Коронация",en:"Coronation",dur:6.8,snd:"ry_crown",
       sim(c,dt,P){const t=c.actionElapsed;c.hopOffset=-Math.sin(Math.min(1,t/6.8)*Math.PI)*5;
         pxTick(P,dt,.4,()=>spawnSparkle(c.x+Math.sin(t*3)*38,c.y-48,1,G));
         if(t>2.3&&!P.crowned){P.crowned=true;pxSound("ry_gold_hit");spawnSparkle(c.x,c.y-42,8,L);}},
       draw(c,r,t){
         const descend=1-Math.pow(1-Math.min(1,t/2.3),3),cy=-r-45+descend*26;
         const glow=ctx.createRadialGradient(0,cy,1,0,cy,44);glow.addColorStop(0,"rgba(255,212,104,.24)");glow.addColorStop(1,"rgba(255,212,104,0)");
         ctx.fillStyle=glow;ctx.beginPath();ctx.arc(0,cy,44,0,T);ctx.fill();
         ctx.save();ctx.translate(0,cy);ctx.rotate(Math.sin(t*2)*.04);
         path(G,1.8,[[-23,8],[-26,-13],[-13,-5],[0,-23],[13,-5],[26,-13],[23,8]],true,"#29121e");
         path(L,1.4,[[-22,3],[22,3]]);path(G,2,[[-22,9],[22,9]]);
         for(const [x,y] of [[-26,-13],[0,-23],[26,-13]]){dot(x,y,2.4,G);star(x,y,4.5,t*.5);}
         gem(0,-2,6);gem(-15,0,3.3);gem(15,0,3.3);ctx.restore();
         if(t>2.3)for(let k=0;k<8;k++){const a=k*T/8-t*.3,rr=42+Math.sin(t*2+k)*4;star(Math.cos(a)*rr,cy+Math.sin(a)*rr*.5,2.5+Math.sin(t*3+k),a);}
       }},
      {id:"ry3velvetpremiere",ru:"Бархатная премьера",en:"Velvet Premiere",dur:7,snd:"ry_curtain",
       sim(c,dt,P){c.spinAngle=Math.sin(c.actionElapsed*2)*.045;pxTick(P,dt,.5,()=>spawnSparkle(c.x+Math.sin(c.actionElapsed*2)*44,c.y+34,1,G));},
       draw(c,r,t){
         const open=Math.sin(Math.min(1,t/7)*Math.PI),top=-r-37,bottom=r+15;
         oval(0,bottom+3,57,9,G);
         for(const s of [-1,1]){
           const cx=s*(21+open*40);
           ctx.save();ctx.translate(cx,0);
           const grad=ctx.createLinearGradient(-18,0,18,0);grad.addColorStop(0,"#260b18");grad.addColorStop(.4,"#9d2445");grad.addColorStop(.65,"#5c102a");grad.addColorStop(1,"#230a17");
           ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(-20,top);ctx.lineTo(20,top);ctx.bezierCurveTo(13,0,15,12,22,bottom);ctx.quadraticCurveTo(0,bottom+8,-22,bottom);ctx.bezierCurveTo(-15,12,-13,0,-20,top);ctx.fill();
           for(let k=0;k<5;k++)path("rgba(255,212,104,.22)",1,[[-15+k*7,top+3],[-10+k*5,0],[-18+k*9,bottom]]);
           path(G,2,[[-15,8],[15,8]]);dot(s*13,12,3,G);path(G,1,[[s*13,12],[s*18,25]]);ctx.restore();
         }
         path(G,2,[[-72,top],[72,top]]);
         for(let k=0;k<9;k++){const x=-64+k*16;ctx.beginPath();ctx.strokeStyle=G;ctx.lineWidth=1.3;ctx.arc(x+8,top,8,0,Math.PI);ctx.stroke();}
         if(open>.45){ctx.save();ctx.globalAlpha*=open;for(const s of [-1,1]){
           const g=ctx.createLinearGradient(s*60,top,0,bottom);g.addColorStop(0,"rgba(255,230,160,.2)");g.addColorStop(1,"rgba(255,230,160,0)");
           ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(s*60,top);ctx.lineTo(-s*10,bottom);ctx.lineTo(s*45,bottom);ctx.fill();}ctx.restore();}
       }},
      {id:"ry3astralclock",ru:"Часы астронома",en:"Astral Clock",dur:6.6,snd:"ry_clock",
       sim(c,dt,P){c.hopOffset=-3-Math.sin(c.actionElapsed*2)*2;pxTick(P,dt,.8,()=>spawnSparkle(c.x,c.y-52,2,L));},
       draw(c,r,t){
         const rr=r+24;oval(0,0,rr,rr,G,1.8);oval(0,0,rr+5,rr+5,"rgba(255,212,104,.4)");
         for(let k=0;k<60;k++){const a=k*T/60-Math.PI/2;path(k%5?"rgba(255,212,104,.5)":L,k%5?.7:1.6,[[Math.cos(a)*(rr-2),Math.sin(a)*(rr-2)],[Math.cos(a)*(rr-(k%5?5:9)),Math.sin(a)*(rr-(k%5?5:9))]]);}
         ctx.font="9px serif";ctx.textAlign="center";ctx.textBaseline="middle";
         for(const [txt,a] of [["XII",-Math.PI/2],["III",0],["VI",Math.PI/2],["IX",Math.PI]]){ctx.fillStyle=L;ctx.fillText(txt,Math.cos(a)*(rr+14),Math.sin(a)*(rr+14));}
         ctx.save();ctx.rotate(t*.28);oval(0,0,rr-12,16,"rgba(255,212,104,.6)");gem(rr-12,0,4,t);ctx.restore();
         const cy=-r-29;oval(0,cy,18,18,G);ctx.fillStyle="#150f20";ctx.beginPath();ctx.arc(0,cy,16,0,T);ctx.fill();
         for(const [speed,len,color] of [[.9,13,L],[.16,9,G]]){const a=t*speed-Math.PI/2;path(color,1.8,[[0,cy],[Math.cos(a)*len,cy+Math.sin(a)*len]]);}
         dot(0,cy,2.4,R);star(0,cy-24,4,t*.2);
         for(let k=0;k<3;k++){const a=t*.7+k*T/3;star(Math.cos(a)*(rr+6),Math.sin(a)*(rr+6),3,a);}
       }},
      {id:"ry3roseceremony",ru:"Церемония роз",en:"Rose Ceremony",dur:6.5,snd:"ry_rose",
       sim(c,dt,P){c.spinAngle=Math.sin(c.actionElapsed*2.2)*.07;pxTick(P,dt,.6,()=>spawnSparkle(c.x+Math.sin(c.actionElapsed*2)*40,c.y-35,1,G));},
       draw(c,r,t){
         const grow=Math.min(1,t/1.5);
         for(const s of [-1,1]){
           ctx.save();ctx.scale(s,1);
           ctx.strokeStyle=G;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(0,r+17);ctx.bezierCurveTo(55,r+12,65,-10,36,-r-25*grow);ctx.stroke();
           for(let k=0;k<5;k++){
             const a=-.8+k*.35,xx=44+Math.sin(a)*10,yy=r+1-k*13*grow;
             ctx.save();ctx.translate(xx,yy);ctx.rotate(-.8+k*.16);
             ctx.fillStyle=k%2?"#a47b32":"#e5b951";ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(19,-13,20,-2);ctx.quadraticCurveTo(11,7,0,0);ctx.fill();ctx.restore();
           }
           ctx.save();ctx.translate(36,-r-22*grow);ctx.scale(.3+.7*grow,.3+.7*grow);ctx.rotate(Math.sin(t*2)*.1);
           for(let j=0;j<3;j++)for(let k=0;k<5;k++){
             const a=k*T/5+j*.6+t*.05,rr=8-j*2.5;
             ctx.fillStyle=["#6e1734","#ad2850","#df5273"][j];ctx.strokeStyle="rgba(255,212,104,.65)";ctx.lineWidth=.6;
             ctx.beginPath();ctx.ellipse(Math.cos(a)*rr,Math.sin(a)*rr,8-j,5-j*.6,a+.6,0,T);ctx.fill();ctx.stroke();
           }dot(0,0,2.4,G);ctx.restore();ctx.restore();
         }
         for(let k=0;k<8;k++){
           const u=(t*.23+k/8)%1,x=Math.sin(k*2.4+t)*55,y=-r-42+u*(2*r+70);
           ctx.save();ctx.translate(x,y);ctx.rotate(t*1.6+k);ctx.globalAlpha*=Math.sin(u*Math.PI)*.8;
           ctx.fillStyle=k%3?R:G;ctx.beginPath();ctx.ellipse(0,0,4,2,0,0,T);ctx.fill();ctx.restore();
         }
         gem(0,r+16,6,Math.sin(t)*.12);
       }},
      {id:"ry3diamondballet",ru:"Бриллиантовый балет",en:"Diamond Ballet",dur:6.4,snd:"ry_diamond",
       sim(c,dt,P){c.hopOffset=-Math.abs(Math.sin(c.actionElapsed*2.1))*7;c.spinAngle=Math.sin(c.actionElapsed*2.1)*.07;pxTick(P,dt,.4,()=>spawnSparkle(c.x+Math.cos(c.actionElapsed*2)*45,c.y-30,1,L));},
       draw(c,r,t){
         const rr=r+22;ctx.save();ctx.rotate(-.25);oval(0,5,rr,rr*.43,G);
         for(let k=0;k<7;k++){
           const a=t*.95+k*T/7,x=Math.cos(a)*rr,y=5+Math.sin(a)*rr*.43;
           const size=4.5+(Math.sin(a)+1)*1.8;
           for(let q=1;q<=5;q++){const b=a-q*.045;dot(Math.cos(b)*rr,5+Math.sin(b)*rr*.43,Math.max(.5,2-q*.3),"rgba(255,224,150,"+(.35-q*.05)+")");}
           gem(x,y,size,t*.8+k);if(Math.sin(t*4+k)>.7)star(x-2,y-size,5,t);
         }ctx.restore();
         const cy=-r-25;ctx.save();ctx.translate(0,cy+Math.sin(t*2)*4);ctx.rotate(Math.sin(t)*.15);
         path(L,1.4,[[-15,-6],[-8,-14],[8,-14],[15,-6],[0,16]],true,"#4d3448");
         path(G,1,[[-15,-6],[15,-6],[8,-14],[5,-6],[0,16],[-5,-6],[-8,-14]]);
         path("#fff",.9,[[-8,-14],[-5,-6],[5,-6],[8,-14]]);
         star(-13,-10,6,t*.4);ctx.restore();
         const u=t*.5%1;ctx.save();ctx.globalAlpha*=1-u;oval(0,r+17,18+u*35,4+u*7,G);ctx.restore();
       }}
    ];
    for(const it of items){
      if(PX_BEH[it.id])continue;
      PX_BEH[it.id]={dur:it.dur,snd:it.snd,sim:it.sim,draw(c,x,y,r,t){
        ctx.save();try{ctx.translate(x,y);ctx.lineCap="round";ctx.lineJoin="round";
          ctx.shadowColor=G;ctx.shadowBlur=5;ctx.globalAlpha*=pxClamp(Math.min(t*3,c.behaviorTimer*2.5),0,1);
          it.draw(c,r,t);
        }finally{ctx.restore();}
      }};
      if(!ROYAL_BEHAVIORS.includes(it.id))ROYAL_BEHAVIORS.push(it.id);
      collections.royal.shows.push([it.id,it.ru,it.en]);
    }
  }

  function installBiohazardExpansion() {
    const A="#bcff61",B="#ffba44",C="#63e6cb",T=Math.PI*2;
    function line(color,w,pts,close=false,fill=null){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));if(close)ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();}
    function dot(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,T);ctx.fill();}
    function oval(x,y,rx,ry,color,w=1.3,fill=null){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,T);if(fill){ctx.fillStyle=fill;ctx.fill();}ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();}
    function panel(x,y,w,h,color,fill="#14241d"){ctx.beginPath();ctx.roundRect(x,y,w,h,4);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1.4;ctx.stroke();}
    function trefoil(x,y,r,t=0){ctx.save();ctx.translate(x,y);ctx.rotate(t);ctx.strokeStyle=A;ctx.lineWidth=1.5;for(let k=0;k<3;k++){const a=k*T/3-Math.PI/2;ctx.beginPath();ctx.arc(Math.cos(a)*r*.35,Math.sin(a)*r*.35,r*.43,0,T);ctx.stroke();}dot(0,0,r*.18,"#14241d");ctx.restore();}
    const items=[
      {id:"bh3specimenvault",ru:"Капсула образцов",en:"Specimen Vault",dur:7,snd:"bh_vault",
       sim(c,dt,P){c.hopOffset=-3-Math.sin(c.actionElapsed*2)*2;pxTick(P,dt,.5,()=>spawnSparkle(c.x+Math.sin(c.actionElapsed*2)*35,c.y-40,1,A));},
       draw(c,r,t){
         const top=-r-25,bot=r+17,w=r+16,open=Math.min(1,t/.8,c.behaviorTimer/.8);
         ctx.save();ctx.globalAlpha*=Math.max(0,open);
         const glass=ctx.createLinearGradient(-w,0,w,0);glass.addColorStop(0,"rgba(99,230,203,.2)");glass.addColorStop(.3,"rgba(188,255,97,.02)");glass.addColorStop(.8,"rgba(188,255,97,.04)");glass.addColorStop(1,"rgba(99,230,203,.22)");
         ctx.fillStyle=glass;ctx.fillRect(-w,top,w*2,bot-top);
         line("rgba(188,255,97,.65)",1.3,[[-w,top],[-w,bot]]);line("rgba(99,230,203,.65)",1.3,[[w,top],[w,bot]]);
         oval(0,top,w,8,A,1.6,"#1b2b24");oval(0,bot,w,8,A,1.6,"#1b2b24");
         for(const s of [-1,1]){panel(s*w-4,top+7,8,bot-top-14,B);for(let k=0;k<7;k++){ctx.fillStyle=(k+Math.floor(t*4))%4?"#344630":A;ctx.fillRect(s*w-2,top+13+k*(bot-top-28)/7,4,4);}}
         const sy=top+10+(t*.3%1)*(bot-top-20);
         ctx.fillStyle="rgba(188,255,97,.13)";ctx.fillRect(-w+5,sy-4,w*2-10,8);line(C,1.4,[[-w+6,sy],[w-6,sy]]);
         for(let k=0;k<9;k++){const u=(t*.22+k/9)%1,x=Math.sin(k*3.1+t*.7)*(w-10);oval(x,bot-10-u*(bot-top-20),1.5+k%3,1.5+k%3,"rgba(188,255,97,.65)");}
         line("rgba(240,255,230,.4)",2,[[-w+10,top+15],[-w+10,top+31]]);
         trefoil(0,top-12,9,t*.2);ctx.restore();
       }},
      {id:"bh3myceliumgarden",ru:"Светящийся мицелий",en:"Luminous Mycelium",dur:7.2,snd:"bh_mycelium",
       sim(c,dt,P){c.spinAngle=Math.sin(c.actionElapsed*1.7)*.035;pxTick(P,dt,.6,()=>spawnSparkle(c.x+Math.sin(c.actionElapsed*2.7)*48,c.y+27,1,C));},
       draw(c,r,t){
         const grow=Math.min(1,t/1.6),ground=r+15;
         oval(0,ground,57,9,"rgba(188,255,97,.4)",1,"rgba(45,83,37,.22)");
         for(let k=0;k<7;k++){
           const x=-51+k*17,h=(17+(k*13%25))*grow,y=ground-h,sway=Math.sin(t*1.5+k)*3*grow;
           ctx.strokeStyle=k%2?C:A;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x,ground);ctx.bezierCurveTo(x-3,ground-10,x+sway,y+7,x+sway,y);ctx.stroke();
           for(const s of [-1,1])line("rgba(188,255,97,.45)",.8,[[x,ground-2],[x+s*8,ground+3],[x+s*13,ground+2]]);
           const gl=ctx.createRadialGradient(x+sway,y,0,x+sway,y,17);gl.addColorStop(0,"rgba(188,255,97,.25)");gl.addColorStop(1,"rgba(188,255,97,0)");ctx.fillStyle=gl;ctx.beginPath();ctx.arc(x+sway,y,17,0,T);ctx.fill();
           ctx.beginPath();ctx.moveTo(x+sway-9*grow,y+1);ctx.bezierCurveTo(x+sway-10*grow,y-12*grow,x+sway+10*grow,y-12*grow,x+sway+9*grow,y+1);ctx.quadraticCurveTo(x+sway,y+4*grow,x+sway-9*grow,y+1);ctx.fillStyle=k%2?"#73b951":"#a0e36b";ctx.fill();ctx.strokeStyle=A;ctx.lineWidth=1;ctx.stroke();
           dot(x+sway-3*grow,y-4*grow,1.3*grow,"#edffd7");dot(x+sway+4*grow,y-3*grow,grow,C);
           const u=(t*.25+k/7)%1;ctx.save();ctx.globalAlpha*=Math.sin(u*Math.PI);dot(x+Math.sin(t+k)*7,y-u*30,1.5,A);ctx.restore();
         }
         for(let j=0;j<3;j++){const u=(t*.6+j/3)%1;ctx.save();ctx.globalAlpha*=(1-u)*.5;oval(0,ground,12+u*50,2+u*8,C);ctx.restore();}
       }},
      {id:"bh3quarantinescan",ru:"Карантинный сканер",en:"Quarantine Scanner",dur:6.8,snd:"bh_scan",
       sim(c,dt,P){c.squashX=1+Math.sin(c.actionElapsed*3)*.018;c.squashY=1-Math.sin(c.actionElapsed*3)*.018;
         if(c.actionElapsed>5.1&&!P.clear){P.clear=true;pxSound("bh_scan_done");spawnSparkle(c.x,c.y-45,6,C);}},
       draw(c,r,t){
         const w=r+22,top=-r-28,bot=r+18,done=t>5.1;
         for(const s of [-1,1]){panel(s*w-6,top,12,bot-top,B);for(let k=0;k<8;k++){const yy=top+8+k*11;line("#151e17",3,[[s*w-4,yy],[s*w+4,yy+5]]);}dot(s*w,top+7,2,done?C:B);}
         panel(-w-7,top-10,w*2+14,12,A);
         const u=(Math.sin(t*2.2-Math.PI/2)+1)/2,y=top+10+u*(bot-top-18);
         const g=ctx.createLinearGradient(0,y-18,0,y+3);g.addColorStop(0,"rgba(99,230,203,0)");g.addColorStop(1,"rgba(99,230,203,.22)");ctx.fillStyle=g;ctx.fillRect(-w+7,y-18,w*2-14,21);
         line(done?C:A,1.8,[[-w+8,y],[w-8,y]]);
         for(let k=0;k<6;k++){const xx=-w+13+k*(w*2-26)/5;line("rgba(188,255,97,.22)",.7,[[xx,top+6],[xx,bot-3]]);}
         for(const s of [-1,1])for(const q of [-1,1])line(C,1.8,[[s*(r+6),q*(r-5)],[s*(r+6),q*(r+6)],[s*(r-5),q*(r+6)]]);
         ctx.font="bold 8px monospace";ctx.textAlign="center";ctx.fillStyle=done?C:B;ctx.fillText(done?"SCAN COMPLETE":"SCANNING "+Math.min(99,Math.floor(t/5.1*100))+"%",0,top-17);
         oval(0,bot+4,w-2,6,done?C:B);
       }},
      {id:"bh3helixassembly",ru:"Сборка ДНК",en:"Helix Assembly",dur:6.6,snd:"bh_helix",
       sim(c,dt,P){c.hopOffset=-Math.sin(Math.min(1,c.actionElapsed/6.6)*Math.PI)*6;pxTick(P,dt,.5,()=>spawnSparkle(c.x+Math.sin(c.actionElapsed*2)*43,c.y-40,1,C));},
       draw(c,r,t){
         const grow=Math.min(1,t/1.3),top=-r-30,bot=r+24;
         for(const side of [-1,1]){
           const cx=side*(r+18);
           for(let k=0;k<15;k++){
             const a=k*.58+t*2,y=bot-k*(bot-top)/14*grow,x1=cx+Math.sin(a)*12,x2=cx-Math.sin(a)*12;
             line(k%3?"rgba(188,255,97,.5)":"rgba(255,186,68,.8)",1.3,[[x1,y],[x2,y]]);
             dot(x1,y,2.4,Math.cos(a)>0?A:"#49734b");dot(x2,y,2.4,Math.cos(a)<0?C:"#32665d");
             if(k<14){const b=a+.58,ny=bot-(k+1)*(bot-top)/14*grow;line(A,1.4,[[x1,y],[cx+Math.sin(b)*12,ny]]);line(C,1.4,[[x2,y],[cx-Math.sin(b)*12,ny]]);}
           }
           oval(cx,bot+5,18,5,B);oval(cx,top-5,18,5,A);
           const u=t*.4%1;ctx.save();ctx.globalAlpha*=Math.sin(u*Math.PI);oval(cx,bot-u*(bot-top),19,5,"#eeffce");ctx.restore();
         }
         ctx.font="8px monospace";ctx.textAlign="center";ctx.fillStyle=A;ctx.fillText("HELIX / "+Math.min(100,Math.floor(t/4*100))+"%",0,top-14);
         for(let k=0;k<4;k++){const a=t*.5+k*T/4;dot(Math.cos(a)*(r+9),Math.sin(a)*(r+9),1.5,B);}
       }},
      {id:"bh3containmentdrone",ru:"Дрон локализации",en:"Containment Drone",dur:7,snd:"bh_containment",
       sim(c,dt,P){c.spinAngle=Math.sin(c.actionElapsed*2)*.04;pxTick(P,dt,.55,()=>spawnSparkle(c.x+Math.cos(c.actionElapsed*1.4)*51,c.y-44,1,C));},
       draw(c,r,t){
         const x=Math.cos(t*1.4)*51,y=-r-23+Math.sin(t*2)*7;
         const tx=Math.sin(t*.8)*24,ty=r+10;
         const spray=ctx.createLinearGradient(x,y+8,tx,ty);spray.addColorStop(0,"rgba(99,230,203,.23)");spray.addColorStop(1,"rgba(188,255,97,0)");
         ctx.fillStyle=spray;ctx.beginPath();ctx.moveTo(x-3,y+8);ctx.lineTo(tx-15,ty);ctx.lineTo(tx+15,ty);ctx.lineTo(x+3,y+8);ctx.fill();
         for(let k=0;k<12;k++){const u=(t*1.2+k/12)%1;ctx.save();ctx.globalAlpha*=Math.sin(u*Math.PI)*.65;dot(x+(tx-x)*u+Math.sin(k*3)*u*12,y+10+(ty-y-10)*u,1+u,C);ctx.restore();}
         ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*2)*.09);
         line(B,2,[[-25,-2],[-11,1],[11,1],[25,-2]]);
         for(const s of [-1,1]){oval(s*24,-5,12,3,A);line(C,1.3,[[s*24-11*Math.cos(t*47),-5],[s*24+11*Math.cos(t*47),-5]]);}
         panel(-13,-8,26,17,B);trefoil(0,0,8);panel(-4,9,8,6,C);dot(10,-5,1.5,Math.sin(t*8)>0?B:C);ctx.restore();
         const u=t*.55%1;ctx.save();ctx.globalAlpha*=1-u;oval(tx,ty+3,9+u*24,3+u*6,C);ctx.restore();
         for(const s of [-1,1]){panel(s*(r+24)-5,r+8,10,15,B);dot(s*(r+24),r+12,1.8,A);}
       }}
    ];
    for(const it of items){
      if(PX_BEH[it.id])continue;
      PX_BEH[it.id]={dur:it.dur,snd:it.snd,sim:it.sim,draw(c,x,y,r,t){
        ctx.save();try{ctx.translate(x,y);ctx.lineCap="round";ctx.lineJoin="round";
          ctx.shadowColor=A;ctx.shadowBlur=4;ctx.globalAlpha*=pxClamp(Math.min(t*3,c.behaviorTimer*2.5),0,1);it.draw(c,r,t);
        }finally{ctx.restore();}
      }};
      if(!BIOHAZARD_BEHAVIORS.includes(it.id))BIOHAZARD_BEHAVIORS.push(it.id);
      collections.biohazard.shows.push([it.id,it.ru,it.en]);
    }
  }

  function spawnPackResponse(c, burst = false) {
    if (!c) return;
    const pack = getEffectivePack(c);
    if (!["cyberpunk", "royal", "biohazard"].includes(pack)) return;
    const existing = particles.reduce((n,p) => n + (p.type === "pack_response" ? 1 : 0), 0);
    const count = Math.min(burst ? 9 : 2, Math.max(0, 72 - existing));
    for (let k=0;k<count;k++) {
      const a = -Math.PI + Math.random()*Math.PI, speed = burst ? 1+Math.random()*1.3 : .5+Math.random()*.6;
      particles.push({
        type:"pack_response", pack, x:c.x+(Math.random()-.5)*24,
        y:c.y-(burst ? 8 : 24), vx:Math.cos(a)*speed,
        vy:Math.sin(a)*speed-.35, r:burst?4+Math.random()*3:3+Math.random()*2,
        alpha:1, phase:Math.random()*Math.PI*2, rot:Math.random()*Math.PI*2,
        vrot:(Math.random()-.5)*.045, age:0, variant:k%3
      });
    }
  }
  function drawPackResponse(p) {
    ctx.save();
    try {
      ctx.translate(p.x,p.y);ctx.rotate(p.rot||0);
      ctx.lineCap="round";ctx.lineJoin="round";
      const s=p.r, age=p.age||0;
      if(p.pack==="cyberpunk") {
        const A=p.variant===1?"#ff2a85":"#00f0ff";
        ctx.shadowColor=A;ctx.shadowBlur=6;ctx.strokeStyle=A;ctx.lineWidth=1.5;
        ctx.beginPath();ctx.moveTo(-s,s*.55);ctx.lineTo(-s,0);ctx.lineTo(0,0);ctx.lineTo(0,-s*.65);ctx.lineTo(s,-s*.65);ctx.stroke();
        ctx.fillStyle="#e4ffff";ctx.fillRect(-s-1,s*.55-1,2,2);
        const u=(age*1.7)%1;ctx.fillStyle="#00ff9d";ctx.fillRect(-s+u*s*2-1,-1,2,2);
        if(p.variant===2){ctx.strokeStyle="rgba(255,42,133,.6)";ctx.strokeRect(-s-2,-s-2,s*2+4,s*2+4);}
      } else if(p.pack==="royal") {
        ctx.shadowColor="#ffd468";ctx.shadowBlur=6;ctx.strokeStyle="#fff3c4";ctx.lineWidth=1;
        const w=s*(.45+.2*Math.abs(Math.cos(age*3+p.phase)));
        const g=ctx.createLinearGradient(-w,-s,w,s);g.addColorStop(0,"#fff3c4");g.addColorStop(.45,p.variant===1?"#c62c56":"#ffd468");g.addColorStop(1,"#9d692a");ctx.fillStyle=g;
        ctx.beginPath();ctx.moveTo(0,-s);ctx.lineTo(w,0);ctx.lineTo(0,s);ctx.lineTo(-w,0);ctx.closePath();ctx.fill();ctx.stroke();
        ctx.strokeStyle="#ffe7a0";ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(-w,0);ctx.lineTo(w,0);ctx.moveTo(0,-s);ctx.lineTo(0,s);ctx.stroke();
        if(Math.sin(age*7+p.phase)>.25){ctx.fillStyle="#fff9e4";ctx.save();ctx.translate(-w,-s*.5);pxStar(2.5);ctx.restore();}
      } else if(p.pack==="biohazard") {
        const A=p.variant===1?"#63e6cb":"#bcff61";
        ctx.shadowColor=A;ctx.shadowBlur=6;ctx.strokeStyle=A;ctx.lineWidth=1.2;
        if(p.variant===2){
          for(let k=0;k<3;k++){const a=k*Math.PI*2/3;ctx.beginPath();ctx.arc(Math.cos(a)*s*.36,Math.sin(a)*s*.36,s*.43,0,Math.PI*2);ctx.stroke();}
          ctx.fillStyle="#eaffc6";ctx.beginPath();ctx.arc(0,0,1.1,0,Math.PI*2);ctx.fill();
        }else{
          const pulse=1+Math.sin(age*4+p.phase)*.1;
          ctx.fillStyle="rgba(132,204,22,.15)";ctx.beginPath();ctx.arc(0,0,s*pulse,0,Math.PI*2);ctx.fill();ctx.stroke();
          ctx.fillStyle="#eeffd5";ctx.beginPath();ctx.arc(-s*.25,-s*.3,Math.max(.7,s*.17),0,Math.PI*2);ctx.fill();
          ctx.fillStyle=A;ctx.beginPath();ctx.arc(s*.2,s*.2,1.1,0,Math.PI*2);ctx.fill();
        }
      }
    } finally {ctx.restore();}
  }

  const photoSpriteCache = {};
  function photoSprite(rgb) {
    if (!photoSpriteCache[rgb]) {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const q = c.getContext("2d"), f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
      f.addColorStop(0, "rgba(" + rgb + ",1)");
      f.addColorStop(0.35, "rgba(" + rgb + ",.35)");
      f.addColorStop(1, "rgba(" + rgb + ",0)");
      q.fillStyle = f;
      q.fillRect(0, 0, 64, 64);
      photoSpriteCache[rgb] = c;
    }
    return photoSpriteCache[rgb];
  }
  const BIO_PHOTO_DATA = {"10":{"big":[[0.1083,0.8908,1239],[0.8878,0.8609,783],[0.0879,0.9248,548],[0.1217,0.9215,473],[0.9023,0.9088,458],[0.9091,0.8791,424],[0.7906,0.9414,315],[0.3005,0.7849,275],[0.1053,0.694,215],[0.9125,0.7169,180],[0.1065,0.9149,163],[0.8916,0.8831,135],[0.8822,0.6933,123],[0.2905,0.7943,123],[0.0909,0.942,97],[0.1181,0.937,88],[0.8833,0.8864,75],[0.1129,0.704,74],[0.8785,0.7018,66],[0.305,0.8035,64],[0.1048,0.7071,62],[0.8893,0.7087,60],[0.9087,0.8937,53],[0.0915,0.7097,52],[0.9181,0.7249,52],[0.1039,0.9405,52],[0.0969,0.7121,46],[0.2983,0.8509,46],[0.2977,0.8565,46],[0.882,0.7088,44],[0.2993,0.8048,42],[0.1107,0.7141,37],[0.8649,0.8691,37],[0.9079,0.7256,32],[0.8728,0.8388,30],[0.8041,0.6699,29]],"small":[[0.8848,0.6577],[0.801,0.6747],[0.8045,0.6764],[0.8882,0.7141],[0.9229,0.7152],[0.9174,0.7326],[0.3464,0.766],[0.8626,0.7792],[0.8588,0.7836],[0.3002,0.7936],[0.2913,0.8002],[0.9516,0.8049],[0.6895,0.8735],[0.6841,0.8775],[0.8164,0.8812],[0.7895,0.9124],[0.7908,0.9534]],"warm":[[0.0635,0.49,1.6],[0.362,0.56,1],[0.442,0.575,1],[0.4855,0.58,1],[0.6895,0.5724,1],[0.7155,0.561,1]],"water":[[0.36,0.92,0.1,0.028],[0.7,0.895,0.075,0.028],[0.52,0.962,0.09,0.02]]},"11":{"big":[[0.8531,0.8467,1069],[0.8101,0.8588,613],[0.535,0.8376,550],[0.0835,0.801,474],[0.2041,0.9095,414],[0.4153,0.7042,405],[0.8186,0.9287,348],[0.5237,0.8671,294],[0.8196,0.9039,261],[0.5502,0.8497,243],[0.8512,0.8988,214],[0.5452,0.1358,208],[0.5356,0.8638,205],[0.7969,0.9109,205],[0.8706,0.8837,190],[0.8282,0.8971,175],[0.5024,0.7312,173],[0.8373,0.8861,169],[0.5423,0.1161,167],[0.5294,0.1331,164],[0.5576,0.8804,155],[0.8142,0.8759,153],[0.4662,0.1533,149],[0.8537,0.8641,130],[0.5398,0.8801,128],[0.1853,0.9176,125],[0.218,0.9365,122],[0.8084,0.7395,119],[0.8463,0.8608,117],[0.554,0.4992,104],[0.8179,0.7414,103],[0.5489,0.8678,98],[0.5121,0.7325,96],[0.8631,0.8587,93],[0.8529,0.6007,88],[0.273,0.9374,86],[0.5321,0.8898,85],[0.4977,0.7434,83],[0.4513,0.5089,82],[0.413,0.7218,71],[0.0875,0.7825,66],[0.8203,0.7511,60],[0.2436,0.942,60],[0.5603,0.5255,59],[0.416,0.8322,59],[0.2065,0.9359,59],[0.7934,0.7505,57],[0.4167,0.82,56],[0.8317,0.9429,55],[0.5261,0.8846,54],[0.4205,0.7197,52],[0.2317,0.74,52],[0.543,0.5283,50],[0.8119,0.9261,49],[0.4019,0.8123,48],[0.8623,0.8375,46],[0.7947,0.7663,45],[0.24,0.7381,44],[0.8042,0.8759,41],[0.4559,0.5403,40],[0.8668,0.5954,40],[0.261,0.9396,40],[0.8015,0.7581,39],[0.5091,0.7409,37]],"small":[[0.5416,0.1301],[0.5294,0.1349],[0.5732,0.1369],[0.5269,0.1422],[0.5344,0.1439],[0.5191,0.1468],[0.5667,0.1486],[0.555,0.1593],[0.4755,0.1657],[0.5138,0.2095],[0.4982,0.2087],[0.512,0.2111],[0.5137,0.2279],[0.4412,0.3181],[0.5126,0.3708],[0.0722,0.3967],[0.5194,0.4065],[0.5191,0.4103],[0.5511,0.5027],[0.4558,0.5088],[0.4551,0.525],[0.4465,0.5209],[0.5445,0.523],[0.4471,0.5232],[0.4517,0.5261],[0.4535,0.528],[0.4502,0.5272],[0.448,0.5282],[0.4462,0.5284],[0.4521,0.5385],[0.544,0.5324],[0.5555,0.5381],[0.4595,0.5383],[0.5512,0.5396],[0.5519,0.5451],[0.4531,0.5474],[0.3549,0.5828],[0.357,0.5831],[0.3623,0.5851],[0.3623,0.5888],[0.0438,0.596],[0.047,0.596],[0.1571,0.5975],[0.3625,0.6003],[0.8595,0.6047],[0.6008,0.6115],[0.8596,0.615],[0.8655,0.62],[0.6264,0.6489],[0.4139,0.6793],[0.4129,0.6842],[0.4193,0.6994],[0.4124,0.7139],[0.4097,0.7222],[0.4169,0.7247],[0.4119,0.729],[0.8076,0.7313],[0.5066,0.7372],[0.5124,0.7407],[0.2397,0.7438]],"warm":[[0.7085,0.407,1.3]],"water":[[0.462,0.859,0.05,0.014],[0.618,0.972,0.04,0.012],[0.53,0.968,0.04,0.012],[0.395,0.984,0.03,0.01],[0.79,0.828,0.03,0.01]]}};
  const ROYAL_PHOTO_DATA = {"8":{"fl":[[0.5312,0.5147,42],[0.5391,0.5022,36],[0.0655,0.3631,31],[0.3792,0.2698,22],[0.4849,0.1836,18],[0.3837,0.2662,18],[0.612,0.2684,18],[0.9335,0.3618,18],[0.2315,0.4213,18],[0.5126,0.2413,17],[0.6191,0.2707,17],[0.9446,0.3493,17],[0.5048,0.2511,16],[0.4259,0.3547,16],[0.3808,0.2613,15],[0.7681,0.4213,15],[0.7604,0.4253,15],[0.5384,0.2044,14],[0.5096,0.2396,14],[0.947,0.352,14],[0.49,0.2396,13],[0.6224,0.2671,13],[0.3868,0.2716,13],[0.055,0.3502,13],[0.0675,0.3698,13],[0.4965,0.3751,13],[0.5241,0.5124,13],[0.4731,0.1889,12],[0.5443,0.2147,12],[0.616,0.2627,12],[0.5786,0.3511,12],[0.2213,0.4151,12],[0.2518,0.1253,11],[0.501,0.256,11],[0.2229,0.4156,11],[0.4594,0.4964,11],[0.5564,0.5142,11],[0.521,0.1751,10],[0.483,0.1978,10],[0.461,0.2036,10],[0.508,0.2516,10],[0.5043,0.2564,10],[0.5005,0.376,10],[0.4502,0.5156,10],[0.5485,0.5196,10],[0.4788,0.1742,9],[0.4556,0.2138,9],[0.4952,0.2511,9],[0.5095,0.2636,9],[0.4961,0.264,9],[0.628,0.2684,9],[0.4686,0.5107,9],[0.4756,0.5116,9],[0.4992,0.1849,8],[0.47,0.1951,8],[0.5305,0.1987,8],[0.6885,0.2191,8],[0.4518,0.2227,8],[0.4917,0.2582,8],[0.5046,0.3747,8],[0.2398,0.4258,8],[0.4427,0.5129,8],[0.7515,0.1244,7],[0.7492,0.1284,7],[0.4915,0.2524,7],[0.3773,0.2644,7],[0.3715,0.2684,7],[0.39,0.2702,7],[0.6259,0.2702,7],[0.4885,0.3369,7],[0.4774,0.3516,7],[0.9459,0.3524,7],[0.502,0.3813,7],[0.778,0.4142,7],[0.6809,0.4538,7],[0.3525,0.4684,7],[0.9675,0.6462,7],[0.4281,0.648,7],[0.5265,0.1889,6],[0.4853,0.1938,6],[0.3137,0.2156,6],[0.6853,0.2156,6],[0.5108,0.2529,6],[0.5037,0.2622,6],[0.038,0.3418,6],[0.0537,0.344,6],[0.4982,0.3693,6],[0.5028,0.3702,6],[0.5048,0.3702,6],[0.498,0.3747,6],[0.4945,0.3756,6],[0.3188,0.4556,6],[0.247,0.4938,6],[0.2386,0.4942,6],[0.474,0.5151,6]],"sp":[[0.7755,0.4738],[0.2925,0.6338],[0.5125,0.1173],[0.782,0.0151],[0.295,0.6258],[0.5725,0.6347],[0.567,0.624],[0.5825,0.648],[0.46,0.6124],[0.59,0.6596],[0.3895,0.4916],[0.4175,0.648],[0.9605,0.4409],[0.561,0.6151],[0.637,0.4684],[0.54,0.4853],[0.4785,0.1671],[0.4375,0.616],[0.4285,0.6347],[0.454,0.2622],[0.648,0.136],[0.3625,0.4693],[0.3895,0.4818],[0.5215,0.6036],[0.6805,0.4667],[0.61,0.4836],[0.659,0.6311],[0.547,0.568],[0.477,0.2951],[0.54,0.5769],[0.2175,0.0151],[0.5215,0.1671],[0.4595,0.4844],[0.554,0.5716],[0.328,0.6169],[0.5325,0.2818],[0.9665,0.6249],[0.428,0.648],[0.75,0.1422],[0.461,0.1973],[0.885,0.0533],[0.771,0.5813],[0.1135,0.0533],[0.5825,0.4933],[0.608,0.0471],[0.4745,0.352],[0.485,0.112],[0.2385,0.6569],[0.47,0.5671],[0.4665,0.5813],[0.5205,0.5804],[0.3945,0.0222],[0.554,0.5884],[0.445,0.5884],[0.0325,0.6249],[0.039,0.4409],[0.55,0.6009],[0.46,0.5778],[0.46,0.6],[0.7595,0.4391],[0.102,0.0391],[0.4625,0.6542],[0.6025,0.0116],[0.239,0.496],[0.437,0.624],[0.693,0.6453],[0.364,0.6124],[0.673,0.6231],[0.549,0.5076],[0.547,0.2187],[0.2235,0.4471],[0.4605,0.2729],[0.7605,0.4969],[0.041,0.4],[0.749,0.1022],[0.0555,0.4213],[0.5245,0.352],[0.382,0.2222],[0.4515,0.2187],[0.5385,0.1964],[0.91,0.0222],[0.951,0.0231],[0.4165,0.4951],[0.705,0.6542],[0.477,0.5698],[0.468,0.2836],[0.6815,0.48],[0.549,0.5876],[0.962,0.624],[0.707,0.6311]],"ws":[[0.569,0.3182],[0.4835,0.4133],[0.1055,0.5067],[0.104,0.3138],[0.1095,0.3129],[0.57,0.3982],[0.8905,0.4453],[0.5875,0.3164],[0.411,0.4827],[0.5635,0.3947],[0.5815,0.5253],[0.8955,0.3138],[0.504,0.4018],[0.4305,0.3173],[0.495,0.4027],[0.88,0.4978],[0.479,0.4747],[0.512,0.3902],[0.4755,0.504],[0.427,0.3218],[0.91,0.4516],[0.512,0.4773],[0.504,0.4373],[0.5695,0.3084],[0.4835,0.3929],[0.1095,0.3911],[0.517,0.4338],[0.1065,0.4044],[0.587,0.3956],[0.896,0.3289],[0.109,0.3689],[0.1205,0.4498],[0.4115,0.3156],[0.103,0.4613],[0.8875,0.4444],[0.1025,0.3289],[0.4395,0.3689],[0.517,0.4044],[0.1095,0.4951],[0.4175,0.5458],[0.431,0.3236],[0.5605,0.3618],[0.569,0.3316],[0.0835,0.5138],[0.8805,0.392],[0.5865,0.3298],[0.421,0.3893],[0.5775,0.3911],[0.8895,0.3929],[0.438,0.3564],[0.9625,0.3396],[0.111,0.5173],[0.583,0.3031],[0.4855,0.4453],[0.568,0.4276],[0.5725,0.32],[0.1085,0.2933],[0.118,0.4116],[0.4195,0.5307],[0.1015,0.4347],[0.8955,0.5067],[0.4365,0.3618],[0.1225,0.3911],[0.894,0.4498],[0.5625,0.3689],[0.1055,0.4311],[0.0365,0.3404],[0.1215,0.3209],[0.416,0.3049],[0.9195,0.5147],[0.572,0.408],[0.497,0.4373],[0.4225,0.3564],[0.084,0.6427],[0.43,0.3084],[0.5855,0.368],[0.5135,0.4142],[0.579,0.3564],[0.89,0.4676],[0.102,0.4071]],"cs":[[0.5125,0.1173],[0.782,0.0151],[0.4785,0.1671],[0.454,0.2622],[0.648,0.136],[0.2175,0.0151],[0.5215,0.1671],[0.75,0.1422],[0.461,0.1973],[0.885,0.0533],[0.454,0.256],[0.1135,0.0533],[0.608,0.0471],[0.485,0.112],[0.3945,0.0222],[0.102,0.0391],[0.6025,0.0116],[0.547,0.2187],[0.4605,0.2729],[0.749,0.1022],[0.382,0.2222],[0.4515,0.2187],[0.5385,0.1964],[0.91,0.0222],[0.951,0.0231],[0.3875,0.0427],[0.5405,0.2604],[0.652,0.1058],[0.5305,0.2284],[0.692,0.168],[0.4535,0.2747],[0.377,0.032],[0.0885,0.0231],[0.545,0.2071],[0.5465,0.2738],[0.455,0.208],[0.547,0.2444],[0.9375,0.0462],[0.5425,0.248],[0.466,0.2311],[0.874,0.0667],[0.4505,0.2418],[0.468,0.216],[0.4725,0.1804],[0.459,0.2338],[0.55,0.2551],[0.6845,0.2196],[0.588,0.0107],[0.3335,0.032],[0.4575,0.2444],[0.221,0.0542],[0.515,0.1111],[0.813,0.184],[0.62,0.2258],[0.4875,0.1209],[0.8445,0.104],[0.1355,0.08],[0.4625,0.2427],[0.7715,0.008],[0.662,0.0231]],"fs":[[0.6445,0.7938],[0.351,0.8009],[0.5845,0.7467],[0.48,0.816],[0.5885,0.7582],[0.575,0.7751],[0.454,0.8196],[0.3905,0.7973],[0.4955,0.8178],[0.395,0.7973],[0.445,0.8204],[0.5065,0.8178],[0.5125,0.8187],[0.522,0.816],[0.5495,0.784],[0.472,0.8133],[0.2325,0.7431],[0.51,0.7698],[0.4535,0.7991],[0.5205,0.7449],[0.5275,0.8133],[0.596,0.7573],[0.848,0.9484],[0.445,0.8018],[0.496,0.7591],[0.3275,0.7751],[0.763,0.7751],[0.363,0.7947],[0.2385,0.7911],[0.5345,0.7804],[0.767,0.744],[0.543,0.7609],[0.4665,0.8098],[0.535,0.808],[0.6045,0.7716],[0.335,0.7822],[0.4585,0.8027],[0.4955,0.7529],[0.06,0.8009],[0.576,0.7902],[0.4875,0.8187],[0.7585,0.8187],[0.0615,0.952],[0.5445,0.8204],[0.4745,0.7484],[0.549,0.7591],[0.7675,0.92],[0.7745,0.7742],[0.405,0.7751],[0.504,0.7698],[0.5995,0.7938],[0.324,0.7938],[0.533,0.7644],[0.7615,0.7867],[0.824,0.8231],[0.635,0.7849],[0.412,0.7929],[0.525,0.7618],[0.832,0.8391],[0.4585,0.7724]]},"9":{"fl":[[0.1746,0.3893,101],[0.8475,0.3653,64],[0.9209,0.4347,29],[0.8518,0.3689,28],[0.9483,0.4231,27],[0.5631,0.2129,26],[0.8468,0.3849,17],[0.7991,0.5689,13],[0.9093,0.4427,11],[0.1853,0.5996,11],[0.8537,0.3782,10],[0.1722,0.576,10],[0.1642,0.5924,10],[0.8498,0.3796,9],[0.066,0.4631,9],[0.7064,0.7471,9],[0.1796,0.596,8],[0.8161,0.6018,8],[0.9435,0.4249,7],[0.7986,0.5764,7],[0.7919,0.5871,7],[0.8086,0.5884,7],[0.7842,0.5938,7],[0.5708,0.2142,6],[0.5748,0.2151,6],[0.5608,0.2338,6],[0.4862,0.5533,6],[0.7915,0.5929,6]],"sp":[[0.2705,0.5689],[0.314,0.6871],[0.408,0.5173],[0.407,0.5084],[0.172,0.5742],[0.359,0.5893],[0.799,0.6658],[0.1575,0.5982],[0.918,0.7804],[0.379,0.6409],[0.256,0.6578],[0.051,0.2933],[0.3695,0.8222],[0.591,0.2613],[0.4425,0.8071],[0.4075,0.4996],[0.377,0.5324],[0.538,0.5733],[0.957,0.7742],[0.8,0.6551],[0.164,0.592],[0.4285,0.7822],[0.9215,0.4916],[0.3125,0.6613],[0.3725,0.4364],[0.816,0.5938],[0.495,0.552],[0.2935,0.5893],[0.1795,0.5938],[0.9095,0.4276],[0.565,0.2524],[0.413,0.5742],[0.3485,0.7031],[0.417,0.7618],[0.3545,0.688],[0.4635,0.7876],[0.1855,0.5982],[0.8085,0.5867],[0.2755,0.6338],[0.346,0.6596],[0.2855,0.6933],[0.2835,0.4053],[0.758,0.8409],[0.979,0.8],[0.372,0.6889],[0.345,0.7573],[0.4115,0.7538],[0.4015,0.4836],[0.301,0.336],[0.289,0.6827],[0.097,0.7404],[0.511,0.7289],[0.0875,0.7618],[0.3375,0.5076],[0.332,0.7253],[0.3415,0.7138],[0.476,0.8],[0.341,0.5671],[0.913,0.4924],[0.079,0.4907],[0.3975,0.7653],[0.2505,0.5831],[0.617,0.6951],[0.7465,0.7591],[0.4225,0.7724],[0.248,0.4951],[0.2635,0.5778],[0.5655,0.5849],[0.737,0.8],[0.252,0.4178],[0.2675,0.5031],[0.388,0.8178],[0.3955,0.7911],[0.404,0.7538],[0.2815,0.7031],[0.3235,0.2347],[0.9435,0.7476],[0.2955,0.4249],[0.3455,0.3236],[0.371,0.6818],[0.334,0.2613],[0.0895,0.4471],[0.609,0.6542],[0.289,0.3751],[0.7265,0.496],[0.4335,0.3058],[0.2915,0.3644],[0.639,0.3049],[0.363,0.648],[0.298,0.648],[0.801,0.7822],[0.8,0.632],[0.739,0.7458],[0.516,0.7369],[0.6805,0.5662],[0.261,0.5004],[0.4445,0.7636],[0.9085,0.4418],[0.3415,0.5298],[0.2955,0.3511],[0.2905,0.2516],[0.1885,0.496],[0.3425,0.6],[0.376,0.4853],[0.816,0.6187],[0.3495,0.4489],[0.347,0.6818],[0.3755,0.5796],[0.311,0.3182],[0.2955,0.2667],[0.6605,0.8276],[0.1845,0.624],[0.3195,0.5707],[0.275,0.288],[0.261,0.3484],[0.551,0.7182],[0.644,0.6924],[0.4085,0.2791],[0.0795,0.5102],[0.0265,0.2871],[0.2865,0.3867],[0.311,0.5138],[0.3,0.7564],[0.3635,0.7147],[0.3675,0.6987],[0.6565,0.6738],[0.7345,0.8409],[0.949,0.4249],[0.359,0.4178],[0.5385,0.6436],[0.653,0.8151],[0.6765,0.6569],[0.817,0.6311],[0.2875,0.5404],[0.3175,0.2862],[0.453,0.7751],[0.2265,0.3333],[0.6905,0.744],[0.3335,0.7778],[0.314,0.4578],[0.278,0.3138],[0.3185,0.2551],[0.737,0.8284],[0.6315,0.7129],[0.7265,0.8373],[0.6985,0.5298],[0.3635,0.7289],[0.357,0.7342],[0.4335,0.7547],[0.8155,0.6391]],"cs":[[0.591,0.2613],[0.565,0.2524],[0.3235,0.2347],[0.334,0.2613],[0.2905,0.2516],[0.2955,0.2667],[0.4085,0.2791],[0.3185,0.2551],[0.613,0.0053],[0.469,0.2604],[0.2895,0.2791],[0.305,0.2791],[0.3005,0.2711],[0.9675,0.2356],[0.308,0.232],[0.9375,0.2142],[0.4385,0.0649],[0.9675,0.2418],[0.8455,0.2471],[0.9415,0.248],[0.621,0.048],[0.3355,0.2409],[0.6125,0.2764],[0.58,0.1796],[0.91,0.248],[0.848,0.2729],[0.6235,0.2676],[0.568,0.1947],[0.618,0.2622],[0.9625,0.2044],[0.5805,0.2391],[0.069,0.2693],[0.57,0.1876],[0.5755,0.2373],[0.5175,0.2053],[0.5935,0.0604],[0.574,0.1884],[0.928,0.2258],[0.676,0.2658],[0.848,0.28],[0.5055,0.232],[0.4485,0.1884],[0.5605,0.1991],[0.5745,0.2009],[0.5885,0.1884],[0.538,0.2516],[0.523,0.2071],[0.8455,0.2222],[0.905,0.2542],[0.0645,0.2667],[0.5605,0.2338],[0.0435,0.2071],[0.078,0.2747],[0.0865,0.28],[0.9245,0.2649],[0.082,0.2773],[0.592,0.2444],[0.5455,0.2329],[0.3155,0.2693],[0.6,0.0569]],"fs":[[0.3695,0.8222],[0.4425,0.8071],[0.758,0.8409],[0.479,0.8027],[0.388,0.8178],[0.6605,0.8276],[0.7345,0.8409],[0.653,0.8151],[0.737,0.8284],[0.7265,0.8373],[0.391,0.8053],[0.737,0.8009],[0.1725,0.9769],[0.37,0.8107],[0.4385,0.9022],[0.365,0.864],[0.271,0.9236],[0.795,0.8267],[0.3545,0.8747],[0.9575,0.9342],[0.0455,0.8622],[0.379,0.8587],[0.6145,0.8027],[0.446,0.8542],[0.151,0.9742],[0.36,0.9947],[0.647,0.8133],[0.665,0.8124],[0.6535,0.856],[0.7105,0.8364],[0.8005,0.8267],[0.3885,0.8587],[0.296,0.9484],[0.604,0.864],[0.306,0.8907],[0.502,0.848],[0.979,0.8009],[0.4315,0.8089],[0.377,0.9076],[0.292,0.9164],[0.418,0.928],[0.6635,0.8773],[0.301,0.9724],[0.406,0.8587],[0.2765,0.9476],[0.283,0.9422],[0.639,0.8978],[0.607,0.8249],[0.781,0.9004],[0.4135,0.9404],[0.802,0.8062],[0.3555,0.9742],[0.942,0.8907],[0.8585,0.9627],[0.3215,0.9831],[0.711,0.8009],[0.8625,0.9858],[0.821,0.9858],[0.2825,0.9307],[0.331,0.9538]]}};
  const PHOTO_WORLDS = {
    cyberpunk_earthrise: { n: 6, fx: 0.5, fy: 0.5 },
    cyberpunk_lunarplatform: { n: 7, fx: 0.4, fy: 0.5 },
    royal_royalfeast: { n: 8, fx: 0.5, fy: 0.5 },
    royal_goldenvault: { n: 9, fx: 0.5, fy: 0.5 },
    biohazard_abandonedmall: { n: 10, fx: 0.5, fy: 0.5 },
    biohazard_statuepark: { n: 11, fx: 0.5, fy: 0.5 },
  };
  function installCyberpunkPhotoWorlds() {
    const list = collections.cyberpunk.worlds;
    [
      ["earthrise", "Восход Земли", "Earthrise", 6],
      ["lunarplatform", "Лунный перрон", "Lunar Platform", 7],
    ].forEach((world) => {
      if (!list.some((x) => x[0] === world[0])) list.push(world);
    });
  }
  function installRoyalPhotoWorlds() {
    const list = collections.royal.worlds;
    [
      ["royalfeast", "Королевский пир", "Royal Feast", 8],
      ["goldenvault", "Золотое хранилище", "Golden Vault", 9],
    ].forEach((world) => {
      if (!list.some((x) => x[0] === world[0])) list.push(world);
    });
  }
  function installBiohazardPhotoWorlds() {
    const list = collections.biohazard.worlds;
    [
      ["abandonedmall", "Заброшенный молл", "Abandoned Mall", 10],
      ["statuepark", "Парк со статуей", "Statue Park", 11],
    ].forEach((world) => {
      if (!list.some((x) => x[0] === world[0])) list.push(world);
    });
  }
  function drawPhotoWorld(theme, g, w, h, t) {
    const cfg = PHOTO_WORLDS[theme];
    if (!cfg) return false;
    const img = art[cfg.n];
    if (!img || !img.naturalWidth) return false;
    const TAU = Math.PI * 2;
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const s = Math.max(w / iw, h / ih) * (1.05 + 0.012 * Math.sin(t * 0.12));
    const dw = iw * s, dh = ih * s;
    const x0 = (w - dw) * cfg.fx + Math.sin(t * 0.13) * dw * 0.006;
    const y0 = (h - dh) * cfg.fy + Math.cos(t * 0.09) * dh * 0.005;
    const U = (u) => x0 + u * dw, V = (v) => y0 + v * dh;
    const R = dw / 2000;
    const hash = (n) => { const a = Math.sin(n * 127.1 + 311.7) * 43758.5453; return a - Math.floor(a); };
    const pulse = (speed, phase = 0) => 0.5 + 0.5 * Math.sin(t * speed + phase);
    function glow(x, y, r, rgb, a) {
      const f = g.createRadialGradient(x, y, 0, x, y, r);
      f.addColorStop(0, "rgba(" + rgb + "," + a + ")");
      f.addColorStop(1, "rgba(" + rgb + ",0)");
      g.fillStyle = f;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function dot(x, y, r, rgb, a) { g.fillStyle = "rgba(" + rgb + "," + a + ")"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    function glint(x, y, len, rgb, a) {
      g.strokeStyle = "rgba(" + rgb + "," + a + ")"; g.lineWidth = Math.max(0.6, R * 0.9);
      g.beginPath(); g.moveTo(x - len, y); g.lineTo(x + len, y); g.moveTo(x, y - len); g.lineTo(x, y + len); g.stroke();
    }
    function streak(x, y, dx, dy, rgb, a, width) {
      const f = g.createLinearGradient(x, y, x + dx, y + dy);
      f.addColorStop(0, "rgba(" + rgb + ",0)"); f.addColorStop(0.7, "rgba(" + rgb + "," + a * 0.5 + ")"); f.addColorStop(1, "rgba(" + rgb + "," + a + ")");
      g.strokeStyle = f; g.lineWidth = width; g.lineCap = "round";
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.stroke();
    }
    function flare(cx, cy, size, rgb, strength) {
      const b = 1 + 0.06 * Math.sin(t * 1.3);
      glow(cx, cy, size * b, rgb, 0.22 * strength);
      glow(cx, cy, size * 0.32 * b, "255,236,220", 0.3 * strength);
      g.lineCap = "round";
      for (let k = 0; k < 8; k++) {
        const a = t * 0.05 + k * Math.PI / 4, len = size * (0.62 + 0.22 * Math.sin(t * 1.9 + k * 1.7));
        g.strokeStyle = "rgba(" + rgb + "," + (0.1 * strength) + ")"; g.lineWidth = R * 1.4;
        g.beginPath(); g.moveTo(cx + Math.cos(a) * size * 0.18, cy + Math.sin(a) * size * 0.18);
        g.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); g.stroke();
      }
      const L = size * 1.7 * (0.85 + 0.15 * Math.sin(t * 1.7));
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const f = g.createLinearGradient(cx - dx * L, cy - dy * L, cx + dx * L, cy + dy * L);
        f.addColorStop(0, "rgba(" + rgb + ",0)"); f.addColorStop(0.5, "rgba(255,230,215," + 0.3 * strength + ")"); f.addColorStop(1, "rgba(" + rgb + ",0)");
        g.strokeStyle = f; g.lineWidth = R * 2.2;
        g.beginPath(); g.moveTo(cx - dx * L, cy - dy * L); g.lineTo(cx + dx * L, cy + dy * L); g.stroke();
      }
    }
    g.save();
    try {
      g.drawImage(img, x0, y0, dw, dh);
      const veil = g.createLinearGradient(0, 0, 0, h);
      veil.addColorStop(0, "rgba(4,5,24,.40)");
      veil.addColorStop(0.28, "rgba(3,4,18,.04)");
      veil.addColorStop(0.7, "rgba(3,5,16,.08)");
      veil.addColorStop(1, "rgba(3,3,19,.58)");
      g.fillStyle = veil; g.fillRect(0, 0, w, h);
      if (state.mode === "night") { g.fillStyle = "rgba(3,8,39,.2)"; g.fillRect(0, 0, w, h); }
      g.globalCompositeOperation = "lighter";

      if (cfg.n === 6) {
        const ex = U(0.498), ey = V(0.505), er = 0.234 * dw, horizon = V(0.6);
        for (let k = 0; k < 96; k++) {
          const sx = U(hash(k * 3 + 1)), sy = V(hash(k * 3 + 2) * 0.58);
          if (Math.hypot(sx - ex, sy - ey) < er * 1.04) continue;
          const tw = Math.max(0, Math.sin(t * (0.6 + hash(k + 4) * 1.9) + hash(k + 9) * TAU));
          const rgb = k % 5 === 0 ? "255,170,220" : k % 3 === 0 ? "150,235,255" : "255,255,255";
          dot(sx, sy, R * (0.7 + hash(k + 7) * 1.2), rgb, 0.08 + 0.5 * tw);
          if (k % 11 === 0) glint(sx, sy, R * (5 + 6 * tw), rgb, 0.45 * tw);
        }
        glow(U(0.86), V(0.2), dw * 0.17, "190,110,255", 0.045 + 0.02 * Math.sin(t * 0.35));
        glow(U(0.15), V(0.33), dw * 0.14, "110,90,255", 0.04 + 0.02 * Math.sin(t * 0.3 + 2));
        flare(U(0.663), V(0.205), dw * 0.075, "255,150,140", 1);

        g.save();
        g.beginPath(); g.arc(ex, ey, er * 0.995, 0, TAU); g.clip();
        g.beginPath(); g.rect(0, 0, w, horizon); g.clip();
        g.save(); g.translate(ex, ey); g.rotate(-0.5);
        const bandX = (((t * 0.045) % 1.8) - 0.9) * er * 2.2, bw = er * 0.38;
        const band = g.createLinearGradient(bandX - bw, 0, bandX + bw, 0);
        band.addColorStop(0, "rgba(190,235,255,0)"); band.addColorStop(0.5, "rgba(190,235,255,.10)"); band.addColorStop(1, "rgba(190,235,255,0)");
        g.fillStyle = band; g.fillRect(-er * 1.5, -er * 1.5, er * 3, er * 3); g.restore();
        for (let k = 0; k < 7; k++) {
          const cx = ex + ((((hash(k + 40) * 2 - 1) * er + t * R * (5 + hash(k + 3) * 5)) + er) % (er * 2) + er * 2) % (er * 2) - er;
          const cy = ey + (hash(k + 50) * 1.3 - 0.55) * er;
          g.save(); g.translate(cx, cy); g.scale(1, 0.32);
          glow(0, 0, er * (0.16 + hash(k + 60) * 0.1), "255,255,255", 0.07);
          g.restore();
        }
        const CITY = [[0.394, 0.4551], [0.402, 0.4542], [0.4365, 0.4356], [0.4695, 0.5671], [0.4785, 0.5058], [0.461, 0.4053], [0.37, 0.3831], [0.4115, 0.4507], [0.3575, 0.3058], [0.423, 0.4738], [0.509, 0.5067], [0.384, 0.4293], [0.4055, 0.3973], [0.4615, 0.392], [0.477, 0.5316], [0.4225, 0.3289], [0.4275, 0.4329], [0.3875, 0.3956], [0.407, 0.3849], [0.4385, 0.368], [0.4235, 0.3707], [0.5015, 0.5093], [0.387, 0.4471], [0.427, 0.3547], [0.375, 0.4027], [0.3875, 0.3324], [0.385, 0.3538], [0.427, 0.3404], [0.3675, 0.3227], [0.455, 0.3938], [0.4285, 0.2987], [0.473, 0.4551], [0.4055, 0.2809], [0.4005, 0.3867], [0.3985, 0.2996], [0.4245, 0.3138], [0.534, 0.544], [0.422, 0.3004], [0.3715, 0.3404], [0.43, 0.4747], [0.3965, 0.3973], [0.396, 0.3547], [0.4325, 0.2782], [0.497, 0.4951], [0.46, 0.3636], [0.4, 0.4196], [0.483, 0.5449], [0.4855, 0.5271], [0.468, 0.4276], [0.382, 0.2933], [0.52, 0.5067], [0.373, 0.2542], [0.447, 0.368], [0.417, 0.3316], [0.4935, 0.2711], [0.358, 0.3431], [0.436, 0.3182], [0.354, 0.3307], [0.373, 0.3511], [0.3775, 0.2764], [0.4535, 0.3627], [0.3635, 0.2987], [0.434, 0.3387], [0.412, 0.352], [0.493, 0.2996], [0.4195, 0.3556], [0.509, 0.4507], [0.3845, 0.32], [0.522, 0.5271], [0.4685, 0.2889], [0.486, 0.2782], [0.401, 0.3324]];
        CITY.forEach((c, k) => {
          const f = 0.35 + 0.65 * Math.max(0, Math.sin(t * (0.9 + hash(k + 5) * 2) + hash(k) * TAU));
          dot(U(c[0]), V(c[1]), R * 1.4, "255,205,130", 0.16 + 0.5 * f);
          glow(U(c[0]), V(c[1]), R * 7, "255,190,110", 0.05 * f);
        });
        g.restore();

        g.save();
        g.beginPath(); g.rect(0, 0, w, horizon); g.clip();
        g.lineCap = "round";
        g.strokeStyle = "rgba(120,225,255," + (0.1 + 0.06 * Math.sin(t * 0.8)) + ")"; g.lineWidth = er * 0.02;
        g.beginPath(); g.arc(ex, ey, er * 1.012, Math.PI * 0.9, Math.PI * 2.1); g.stroke();
        g.strokeStyle = "rgba(120,225,255,.035)"; g.lineWidth = er * 0.07;
        g.beginPath(); g.arc(ex, ey, er * 1.04, Math.PI * 0.9, Math.PI * 2.1); g.stroke();
        g.save(); g.translate(ex, ey); g.rotate(-0.38);
        const orx = er * 1.32, ory = er * 0.3;
        g.setLineDash([R * 10, R * 9]); g.lineDashOffset = -t * R * 6;
        g.strokeStyle = "rgba(0,240,255,.14)"; g.lineWidth = R * 1.6;
        g.beginPath(); g.ellipse(0, 0, orx, ory, 0, 0, TAU); g.stroke(); g.setLineDash([]);
        g.restore();
        for (let k = 0; k < 2; k++) {
          for (let q = 10; q >= 0; q--) {
            const a = t * 0.22 + k * Math.PI - q * 0.028;
            const px = Math.cos(a) * er * 1.32, py = Math.sin(a) * er * 0.3;
            const rx = ex + px * Math.cos(-0.38) - py * Math.sin(-0.38), ry = ey + px * Math.sin(-0.38) + py * Math.cos(-0.38);
            const rgb = k ? "255,90,170" : "0,240,255";
            if (q === 0) { glow(rx, ry, R * 12, rgb, 0.4); dot(rx, ry, R * 2.3, "235,255,255", 0.95); } else dot(rx, ry, R * (2 - q * 0.14), rgb, 0.3 - q * 0.025);
          }
        }
        g.restore();

        for (const [bu, bv, ph] of [[0.178, 0.532, 0], [0.245, 0.574, 1.3], [0.846, 0.526, 0.7], [0.752, 0.568, 2.1], [0.792, 0.588, 2.9]]) {
          const f = Math.max(0, Math.sin(t * 2.2 + ph)) ** 2;
          glow(U(bu), V(bv), R * 16, "0,240,255", 0.05 + 0.4 * f);
          dot(U(bu), V(bv), R * 2.2, "220,255,255", 0.25 + 0.7 * f);
        }
        for (const [bu, bv, off] of [[0.178, 0.532, 0], [0.846, 0.526, 0.5]]) {
          for (let k = 0; k < 3; k++) {
            const ph = ((t / 3.4) + k / 3 + off) % 1, rx = R * (5 + ph * 75);
            g.strokeStyle = "rgba(0,240,255," + (1 - ph) * 0.2 + ")"; g.lineWidth = R * 1.4;
            g.beginPath(); g.ellipse(U(bu), V(bv), rx, rx * 0.32, 0, 0, TAU); g.stroke();
          }
        }
        for (let k = 0; k < 36; k++) {
          const gu = hash(k + 300), gv = 0.68 + hash(k + 330) * 0.3;
          const f = Math.max(0, Math.sin(t * (0.7 + hash(k + 7) * 1.5) + hash(k + 9) * TAU)) ** 6;
          if (f > 0.03) { dot(U(gu), V(gv), R * 1.8, k % 4 ? "255,255,255" : "255,190,230", 0.5 * f); if (k % 3 === 0) glint(U(gu), V(gv), R * 6 * f, "255,255,255", 0.4 * f); }
        }
        const cycle = 11, idx = Math.floor(t / cycle), loc = (t % cycle) / 1.3;
        if (loc < 1) {
          const dir = idx % 2 ? -1 : 1;
          const mu = dir > 0 ? 0.03 + hash(idx * 5 + 1) * 0.3 : 0.97 - hash(idx * 5 + 1) * 0.3, mv = 0.04 + hash(idx * 5 + 2) * 0.13;
          const hx = U(mu) + dir * loc * dw * 0.3, hy = V(mv) + loc * dw * 0.12;
          streak(hx - dir * dw * 0.09, hy - dw * 0.036, dir * dw * 0.09, dw * 0.036, "210,240,255", Math.sin(loc * Math.PI) * 0.75, R * 1.8);
          dot(hx, hy, R * 2, "255,255,255", Math.sin(loc * Math.PI));
        }
      } else if (cfg.n === 7) {
        const limbOK = (u, v) => v < 0.36 + (0.9 - u) * 0.45;
        for (let k = 0; k < 52; k++) {
          const su = 0.71 + hash(k * 3 + 1) * 0.27, sv = 0.04 + hash(k * 3 + 2) * 0.34;
          if ((su > 0.82 && su < 0.855) || !limbOK(su, sv)) continue;
          const tw = Math.max(0, Math.sin(t * (0.7 + hash(k + 4) * 1.8) + hash(k + 9) * TAU));
          dot(U(su), V(sv), R * (0.7 + hash(k + 7) * 1.1), k % 4 ? "255,255,255" : "150,235,255", 0.08 + 0.45 * tw);
          if (k % 9 === 0) glint(U(su), V(sv), R * (4 + 5 * tw), "255,255,255", 0.4 * tw);
        }
        g.save(); g.beginPath(); g.rect(U(0.7), V(0.02), dw * 0.32, dh * 0.85); g.clip();
        flare(U(0.762), V(0.462), dw * 0.085, "255,150,130", 1);
        glow(U(0.9), V(0.45), dw * 0.12, "110,200,255", 0.05 + 0.025 * Math.sin(t * 0.6));
        g.restore();

        const boards = [[0.5075, 0.36, 0.6275, 0.455, 0], [0.105, 0.494, 0.1595, 0.532, 1.7], [0.4855, 0.5, 0.5405, 0.54, 3.1], [0.4955, 0.558, 0.5265, 0.586, 4.4]];
        for (const [u1, v1, u2, v2, ph] of boards) {
          const bx = U(u1), by = V(v1), bw = U(u2) - bx, bh = V(v2) - by;
          const flick = (Math.sin(t * 9 + ph) > 0.93 ? 0.4 : 1) * (0.75 + 0.25 * Math.sin(t * 1.3 + ph));
          g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip();
          g.fillStyle = "rgba(80,220,255," + 0.06 * flick + ")"; g.fillRect(bx, by, bw, bh);
          const sy = by + ((t * 0.32 + ph * 0.13) % 1) * bh;
          const sg = g.createLinearGradient(0, sy - bh * 0.18, 0, sy + 2);
          sg.addColorStop(0, "rgba(120,240,255,0)"); sg.addColorStop(1, "rgba(150,245,255," + 0.32 * flick + ")");
          g.fillStyle = sg; g.fillRect(bx, sy - bh * 0.18, bw, bh * 0.18 + 2);
          for (let k = 0; k < 3; k++) {
            const q = ((t * 0.17 + k / 3 + ph * 0.1) % 1);
            dot(bx + bw * (0.12 + q * 0.76), by + bh * (0.5 + 0.22 * Math.sin(q * 6.2 + k + ph)), Math.max(1, R * 2), k % 2 ? "255,150,110" : "255,255,255", 0.7 * flick * Math.sin(q * Math.PI));
          }
          g.restore();
        }

        const hp = 0.55 + 0.45 * pulse(2.1);
        glow(U(0.202), V(0.719), dw * 0.035, "130,245,255", 0.25 * hp);
        dot(U(0.202), V(0.719), R * 3, "230,255,255", 0.35 * hp);
        for (let k = 0; k < 2; k++) {
          const q = ((t * 0.16 + k * 0.5) % 1), u = 0.256 + q * 0.226, v = 0.636 - (u - 0.256) * 0.08;
          glow(U(u), V(v), dw * 0.02, k ? "255,180,230" : "150,245,255", 0.3 * Math.sin(q * Math.PI));
        }
        for (const [gu, gv, gw, ph] of [[0.084, 0.892, 0.075, 0], [0.3, 0.898, 0.06, 1.9]]) {
          const f = 0.4 + 0.6 * pulse(1.4, ph);
          g.save(); g.translate(U(gu), V(gv)); g.scale(1, 0.18);
          glow(0, 0, gw * dw, "255,130,200", 0.3 * f); g.restore();
        }
        const cyc = 26, p = (t % cyc) / cyc;
        if (p < 0.3) {
          const lp = p / 0.3, ex = U(0.52), ey = V(0.655), sz = dw * (0.004 + 0.03 * lp * lp), al = 0.55 * Math.sin(lp * Math.PI) ** 0.8;
          glow(ex, ey, sz * 2.4, "190,235,255", 0.35 * al);
          dot(ex, ey, sz * 0.45, "255,255,255", al);
          streak(ex, ey, -dw * 0.12 * lp, dh * 0.2 * lp, "150,230,255", 0.22 * al, R * 1.6);
        }
        for (let k = 0; k < 38; k++) {
          const span = 0.66, mv = (((hash(k + 500) - t * (0.004 + hash(k + 3) * 0.004)) % 1) + 1) % 1;
          const mu = 0.56 + hash(k + 520) * 0.4 + Math.sin(t * 0.2 + k) * 0.01, mvv = 0.28 + mv * span;
          const f = 0.3 + 0.7 * pulse(0.8 + hash(k) * 1.4, hash(k + 3) * TAU);
          dot(U(mu), V(mvv), R * (0.8 + hash(k + 8)), k % 3 ? "255,235,230" : "190,235,255", 0.32 * f);
        }
        g.save(); g.beginPath(); g.rect(U(0.42), V(0.72), dw * 0.5, dh * 0.3); g.clip();
        const sx = U(0.42) + (((t * 0.028) % 1.4) - 0.2) * dw * 0.5, swd = dw * 0.07;
        const sweep = g.createLinearGradient(sx - swd, 0, sx + swd, 0);
        sweep.addColorStop(0, "rgba(255,190,220,0)"); sweep.addColorStop(0.5, "rgba(255,190,220,.07)"); sweep.addColorStop(1, "rgba(255,190,220,0)");
        g.fillStyle = sweep; g.fillRect(U(0.42), V(0.72), dw * 0.5, dh * 0.3); g.restore();
      } else if (cfg.n === 8 || cfg.n === 9) {
        const D = ROYAL_PHOTO_DATA[cfg.n], feast = cfg.n === 8;
        const sprite = (rgb) => {
          if (!photoSpriteCache[rgb]) {
            const c = document.createElement("canvas"); c.width = c.height = 64;
            const q = c.getContext("2d"), f = q.createRadialGradient(32, 32, 0, 32, 32, 32);
            f.addColorStop(0, "rgba(" + rgb + ",1)"); f.addColorStop(0.35, "rgba(" + rgb + ",.35)"); f.addColorStop(1, "rgba(" + rgb + ",0)");
            q.fillStyle = f; q.fillRect(0, 0, 64, 64); photoSpriteCache[rgb] = c;
          }
          return photoSpriteCache[rgb];
        };
        const warm = sprite("255,196,110"), gold = sprite("255,232,170"), cool = sprite("150,185,255");
        const blit = (spr, x, y, r, a) => { g.globalAlpha = a; g.drawImage(spr, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
        D.fl.forEach((p, k) => {
          const h1 = hash(k + 1), h2 = hash(k + 77);
          const f = 0.58 + 0.25 * Math.sin(t * (6 + h1 * 7) + h2 * TAU) + 0.17 * Math.sin(t * (15 + h2 * 9) + h1 * TAU);
          const r = R * (8 + Math.sqrt(p[2]) * 1.15);
          blit(warm, U(p[0]), V(p[1]), r * (0.85 + 0.25 * f), 0.13 + 0.4 * f);
          blit(gold, U(p[0]), V(p[1]), R * (2.5 + f), 0.22 + 0.35 * f);
        });
        D.sp.forEach((p, k) => {
          const s = Math.max(0, Math.sin(t * (0.45 + hash(k + 9) * 1.3) + hash(k + 31) * TAU)) ** 10;
          if (s < 0.04) return;
          blit(gold, U(p[0]), V(p[1]), R * (7 + 9 * s), 0.45 * s);
          glint(U(p[0]), V(p[1]), R * (4 + 10 * s), "255,240,200", 0.7 * s);
        });
        D.cs.forEach((p, k) => {
          const tw = Math.max(0, Math.sin(t * (0.5 + hash(k + 3) * 1.1) + hash(k + 8) * TAU));
          blit(gold, U(p[0]), V(p[1]), R * (3 + 3 * tw), 0.08 + 0.4 * tw);
        });
        D.fs.forEach((p, k) => {
          const wave = Math.max(0, Math.sin(t * 0.8 - p[0] * 7 + hash(k) * 1.2));
          blit(gold, U(p[0]), V(p[1]), R * (3 + 5 * wave), 0.06 + 0.42 * wave);
        });
        if (feast) {
          D.ws.forEach((p, k) => {
            const tw = Math.max(0, Math.sin(t * (0.6 + hash(k + 4) * 1.8) + hash(k + 9) * TAU));
            blit(cool, U(p[0]), V(p[1]), R * (3 + 4 * tw), 0.08 + 0.5 * tw);
            if (k % 8 === 0) glint(U(p[0]), V(p[1]), R * (3 + 6 * tw), "220,232,255", 0.5 * tw);
          });
          blit(warm, U(0.5), V(0.22), dw * 0.14, 0.07 + 0.03 * Math.sin(t * 1.1));
          blit(warm, U(0.5), V(0.6), dw * 0.17, 0.05 + 0.025 * Math.sin(t * 0.9 + 1));
          blit(cool, U(0.5), V(0.45), dw * 0.11, 0.05 + 0.03 * Math.sin(t * 0.6));
          const cyc = 9, idx = Math.floor(t / cyc), loc = (t % cyc) / 1.2;
          if (loc < 1) {
            const sx = U(0.43 + hash(idx + 5) * 0.08) + loc * dw * 0.06, sy = V(0.33 + hash(idx + 9) * 0.05) + loc * dw * 0.025;
            streak(sx - dw * 0.04, sy - dw * 0.016, dw * 0.04, dw * 0.016, "220,232,255", 0.8 * Math.sin(loc * Math.PI), R * 1.5);
          }
        } else {
          blit(warm, U(0.62), V(0.56), dw * 0.16, 0.09 + 0.04 * Math.sin(t * 0.9));
          blit(gold, U(0.5), V(0.16), dw * 0.16, 0.035 + 0.02 * Math.sin(t * 0.5));
          g.save(); g.beginPath(); g.ellipse(U(0.294), V(0.531), dw * 0.094, dh * 0.296, 0, 0, TAU); g.clip();
          g.translate(U(0.294), V(0.531)); g.rotate(0.35);
          const sh = (((t * 0.08) % 1.6) - 0.8) * dw * 0.3, sw = dw * 0.035;
          const band = g.createLinearGradient(sh - sw, 0, sh + sw, 0);
          band.addColorStop(0, "rgba(255,225,150,0)"); band.addColorStop(0.5, "rgba(255,235,180,.16)"); band.addColorStop(1, "rgba(255,225,150,0)");
          g.fillStyle = band; g.fillRect(-dw * 0.3, -dh * 0.5, dw * 0.6, dh); g.restore();
        }
        for (let k = 0; k < 3; k++) {
          const ph = ((t / 5.5) + k / 3) % 1, rx = dw * (0.04 + ph * 0.24);
          g.save(); g.beginPath(); g.rect(0, V(0.76), w, h); g.clip();
          g.strokeStyle = "rgba(255,210,130," + (1 - ph) * 0.2 + ")"; g.lineWidth = R * 1.6;
          g.beginPath(); g.ellipse(U(0.5), V(0.93), rx, rx * 0.26, 0, 0, TAU); g.stroke(); g.restore();
        }
        for (let k = 0; k < 40; k++) {
          const mx = (hash(k + 600) + Math.sin(t * 0.15 + k) * 0.012), my = (((hash(k + 640) - t * (0.004 + hash(k + 5) * 0.004)) % 1) + 1) % 1;
          const f = 0.3 + 0.7 * pulse(0.7 + hash(k) * 1.2, hash(k + 3) * TAU);
          dot(U(mx), V(0.12 + my * 0.6), R * (0.8 + hash(k + 8)), "255,225,170", 0.28 * f);
        }
      } else if (cfg.n === 10 || cfg.n === 11) {
        const D = BIO_PHOTO_DATA[cfg.n], mall = cfg.n === 10;
        const green = photoSprite("120,255,110"), warmS = photoSprite("255,200,120"), mist = photoSprite("175,205,190"), pale = photoSprite("225,255,215");
        const blit = (spr, x, y, r, a) => { g.globalAlpha = a; g.drawImage(spr, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
        if (mall) {
          for (let k = 0; k < 5; k++) {
            const u1 = 0.44 + k * 0.05 + Math.sin(t * 0.13 + k) * 0.01, al = 0.035 + 0.03 * (0.5 + 0.5 * Math.sin(t * 0.5 + k * 1.7));
            const f = g.createLinearGradient(U(u1), V(0.04), U(u1 - 0.09), V(0.88));
            f.addColorStop(0, "rgba(220,245,235," + al * 1.6 + ")"); f.addColorStop(1, "rgba(220,245,235,0)");
            g.fillStyle = f; g.beginPath();
            g.moveTo(U(u1), V(0.04)); g.lineTo(U(u1 + 0.028), V(0.04)); g.lineTo(U(u1 - 0.05), V(0.88)); g.lineTo(U(u1 - 0.15), V(0.88)); g.closePath(); g.fill();
          }
          for (let k = 0; k < 34; k++) {
            const mx = 0.38 + hash(k + 400) * 0.22 + Math.sin(t * 0.2 + k) * 0.012, my = (((hash(k + 430) - t * (0.006 + hash(k + 2) * 0.005)) % 1) + 1) % 1;
            dot(U(mx), V(0.08 + my * 0.6), R * (0.8 + hash(k + 7)), "235,255,225", 0.3 * pulse(0.8 + hash(k) * 1.3, hash(k + 3) * TAU));
          }
          g.save(); g.beginPath(); g.rect(U(0.36), V(0), dw * 0.34, dh * 0.3); g.clip();
          const cx = U(0.4) + (((t * 0.02) % 1.5) - 0.2) * dw * 0.34, cw = dw * 0.07;
          const cb = g.createLinearGradient(cx - cw, 0, cx + cw, 0);
          cb.addColorStop(0, "rgba(230,248,240,0)"); cb.addColorStop(0.5, "rgba(230,248,240,.09)"); cb.addColorStop(1, "rgba(230,248,240,0)");
          g.fillStyle = cb; g.fillRect(U(0.36), V(0), dw * 0.34, dh * 0.3); g.restore();
        } else {
          g.save(); g.beginPath(); g.rect(0, 0, w, V(0.3)); g.clip();
          const cx = (((t * 0.014) % 1.6) - 0.3) * dw + x0, cw = dw * 0.12;
          const cb = g.createLinearGradient(cx - cw, 0, cx + cw, 0);
          cb.addColorStop(0, "rgba(190,215,220,0)"); cb.addColorStop(0.5, "rgba(190,215,220,.075)"); cb.addColorStop(1, "rgba(190,215,220,0)");
          g.fillStyle = cb; g.fillRect(0, 0, w, V(0.3)); g.restore();
        }
        for (let k = 0; k < 7; k++) {
          const fx = ((hash(k + 800) * 1.5 + t * (0.004 + hash(k + 20) * 0.006)) % 1.5) - 0.25;
          const fy = mall ? 0.52 + hash(k + 830) * 0.4 : 0.42 + hash(k + 830) * 0.5;
          blit(mist, U(fx), V(fy), dw * (0.14 + hash(k + 70) * 0.08), (mall ? 0.045 : 0.05) * (0.7 + 0.3 * Math.sin(t * 0.3 + k)));
        }
        D.warm.forEach((p, k) => {
          const f = 0.62 + 0.22 * Math.sin(t * (7 + k) + k * 2) + 0.16 * Math.sin(t * (17 + k * 2) + k);
          blit(warmS, U(p[0]), V(p[1]), R * (30 * p[2]) * (0.9 + 0.2 * f), 0.18 + 0.32 * f);
          blit(pale, U(p[0]), V(p[1]), R * 4 * p[2], 0.2 + 0.3 * f);
        });
        D.big.forEach((p, k) => {
          const f = 0.5 + 0.5 * Math.sin(t * (0.9 + hash(k + 5) * 1.3) + hash(k + 9) * TAU);
          blit(green, U(p[0]), V(p[1]), R * (9 + Math.sqrt(p[2]) * 1.15) * (0.92 + 0.16 * f), 0.08 + 0.26 * f);
          blit(pale, U(p[0]), V(p[1]), R * (2 + Math.sqrt(p[2]) * 0.12), 0.12 + 0.3 * f);
        });
        D.small.forEach((p, k) => {
          const ox = Math.sin(t * (0.3 + hash(k) * 0.5) + k) * R * 12, oy = Math.cos(t * (0.25 + hash(k + 4) * 0.4) + k * 1.3) * R * 9;
          const b = Math.max(0, Math.sin(t * (0.9 + hash(k + 8) * 1.6) + hash(k + 2) * TAU)) ** 2;
          blit(green, U(p[0]) + ox, V(p[1]) + oy, R * (6 + 6 * b), 0.08 + 0.55 * b);
        });
        for (let k = 0; k < 44; k++) {
          const src = D.big[k % D.big.length];
          const u = (t * (0.06 + hash(k + 50) * 0.08) + hash(k + 90)) % 1;
          blit(green, U(src[0]) + Math.sin(t * 0.9 + k * 1.9) * R * 16 * u, V(src[1]) - u * dw * 0.07, R * (3 + 2 * (1 - u)), 0.5 * Math.sin(u * Math.PI));
        }
        for (let k = 0; k < 9; k++) {
          const wx = U(0.05 + ((hash(k + 950) + t * (0.012 + hash(k + 4) * 0.012)) % 0.9)) , wy = V((mall ? 0.44 : 0.3) + hash(k + 980) * 0.3 + Math.sin(t * 0.5 + k) * 0.015);
          const b = Math.max(0, Math.sin(t * (1.1 + hash(k) * 1.5) + k * 2.2)) ** 3;
          blit(green, wx, wy, R * (6 + 6 * b), 0.08 + 0.5 * b);
        }
        D.water.forEach((p, k) => {
          for (let q = 0; q < 2; q++) {
            const ph = ((t / 4.6) + k * 0.31 + q * 0.5) % 1, rx = dw * p[2] * (0.15 + ph * 0.85), ry = dh * p[3] * (0.15 + ph * 0.85) * 1.2;
            g.strokeStyle = "rgba(210,245,235," + (1 - ph) * 0.22 + ")"; g.lineWidth = R * 1.3;
            g.beginPath(); g.ellipse(U(p[0]) + Math.sin(k * 3 + q) * dw * p[2] * 0.2, V(p[1]), rx, ry, 0, 0, TAU); g.stroke();
          }
          const b = Math.max(0, Math.sin(t * (0.9 + k * 0.17) + k * 1.4)) ** 4;
          if (b > 0.05) { glint(U(p[0]) + Math.sin(k * 5) * dw * p[2] * 0.5, V(p[1]), R * 7 * b, "230,255,245", 0.6 * b); }
        });
        g.globalCompositeOperation = "source-over";
        if (!mall) {
          for (let k = 0; k < 16; k++) {
            const sp = 0.012 + hash(k + 1200) * 0.014, ly = (((hash(k + 1230) + t * sp) % 1) * 1.05 - 0.05);
            const lx = hash(k + 1260) * 0.9 + 0.05 + Math.sin(t * 0.7 + k * 2) * 0.03 + ly * 0.04;
            g.save(); g.translate(U(lx), V(0.08 + ly * 0.85)); g.rotate(t * 0.9 + k + Math.sin(t * 1.3 + k));
            g.fillStyle = k % 3 ? "rgba(96,140,62,.75)" : "rgba(150,118,55,.7)";
            g.beginPath(); g.ellipse(0, 0, R * 6, R * 2.6, 0, 0, TAU); g.fill(); g.restore();
          }
        }
        g.globalCompositeOperation = "lighter";
      }
    } finally { g.restore(); }
    return true;
  }

  function installExpansionSounds() {
    const add = (name, fn) => {
      if (!PX_SND[name]) PX_SND[name] = fn;
    };
    add("cyb_holo_build", () => {
      pxTone("sine", 260, 1040, 0.38, 0.03, 0, { atk: 0.05 });
      [660, 880, 1320, 1760].forEach((f, i) => pxTone("triangle", f, f, 0.12, 0.028, 0.18 + i * 0.07));
      pxNoise(0.3, 0.012, "highpass", 5e3, 8e3, 0.8, 0.1);
    });
    add("cyb_drone", () => {
      pxTone("sawtooth", 120, 170, 0.55, 0.03, 0, { lp: 850, atk: 0.1 });
      pxTone("square", 60, 85, 0.55, 0.012, 0, { lp: 300, atk: 0.1 });
      pxNoise(0.5, 0.018, "bandpass", 700, 1100, 1.4);
      pxTone("sine", 1500, 2300, 0.08, 0.03, 0.4);
    });
    add("cyb_neural", () => {
      [880, 1175, 1568, 2093].forEach((f, i) => {
        pxTone("sine", f, f * 1.5, 0.14, 0.03, i * 0.09);
        pxTone("sine", f * 1.5, f * 2, 0.12, 0.012, i * 0.09 + 0.04);
      });
      pxNoise(0.4, 0.01, "highpass", 6e3, 9e3, 0.7, 0.05);
    });
    add("cyb_gate", () => {
      pxTone("sawtooth", 55, 230, 0.7, 0.04, 0, { lp: 600, atk: 0.15 });
      pxTone("sine", 110, 460, 0.7, 0.02, 0, { atk: 0.15 });
      pxTone("sine", 2000, 3200, 0.18, 0.025, 0.55);
      pxNoise(0.3, 0.02, "highpass", 2e3, 6e3, 0.8, 0.5);
    });
    add("cyb_terminal", () => {
      for (let i = 0; i < 9; i++) {
        pxTone("square", pxPick([1400, 1700, 2000, 2300]), 0, 0.02, 0.02, i * 0.045);
        pxNoise(0.012, 0.018, "highpass", 4e3, 4e3, 0.7, i * 0.045);
      }
      pxTone("sine", 600, 900, 0.08, 0.02, 0.48);
    });
    add("ry_crown", () => {
      [392, 494, 587].forEach((f, i) => pxTone("sawtooth", f, f, 0.6, 0.03, i * 0.01, { lp: 1300, atk: 0.04 }));
      pxTone("sine", 1568, 1568, 0.7, 0.025, 0.2);
      pxTone("sine", 2093, 2093, 0.7, 0.015, 0.22);
    });
    add("ry_curtain", () => {
      pxNoise(0.7, 0.05, "lowpass", 250, 1100, 0.8);
      pxNoise(0.5, 0.03, "bandpass", 600, 400, 1.5, 0.2);
      pxTone("sine", 98, 65, 0.5, 0.05, 0.35, { atk: 0.03 });
      pxTone("sine", 784, 784, 0.7, 0.02, 0.5);
    });
    add("ry_clock", () => {
      for (let i = 0; i < 4; i++) {
        pxTone("sine", i % 2 ? 1400 : 1900, 0, 0.035, 0.03, i * 0.24);
        pxNoise(0.02, 0.02, "highpass", 5e3, 5e3, 0.7, i * 0.24);
      }
      pxTone("sine", 523, 523, 0.9, 0.04, 1);
      pxTone("sine", 1046, 1046, 0.7, 0.015, 1);
      pxTone("sine", 1568, 1568, 0.5, 0.01, 1);
    });
    add("ry_rose", () => {
      [1319, 1175, 988, 784, 659, 523].forEach((f, i) => pxTone("triangle", f, f, 0.45, 0.035, i * 0.07, { atk: 0.004 }));
      pxTone("sine", 262, 262, 0.8, 0.02, 0.1, { atk: 0.12 });
      pxTone("sine", 330, 330, 0.8, 0.015, 0.12, { atk: 0.12 });
    });
    add("ry_diamond", () => {
      [2093, 2637, 3136, 3520].forEach((f, i) => pxTone("sine", f, f * 1.005, 0.55, 0.022, i * 0.06));
      pxNoise(0.45, 0.012, "highpass", 7e3, 4e3, 0.8);
      [392, 494, 587].forEach((f, i) => pxTone("triangle", f, f, i === 2 ? 0.4 : 0.3, 0.028, i * 0.16, { atk: 0.004 }));
    });
    add("bh_vault", () => {
      pxNoise(0.45, 0.045, "highpass", 2500, 6500, 0.8);
      pxTone("sine", 95, 55, 0.3, 0.05, 0.05);
      pxTone("square", 440, 220, 0.12, 0.02, 0.12, { lp: 800 });
      pxTone("sine", 1500, 1500, 0.15, 0.015, 0.4);
    });
    add("bh_mycelium", () => {
      for (let i = 0; i < 6; i++) pxTone("sine", pxR(300, 700), pxR(800, 1200), 0.05, 0.035, i * pxR(0.08, 0.14));
      pxNoise(0.45, 0.02, "lowpass", 350, 200, 0.9);
      pxTone("sine", 70, 90, 0.5, 0.03, 0, { atk: 0.12 });
    });
    add("bh_scan", () => {
      pxTone("sine", 400, 1600, 0.5, 0.03, 0, { atk: 0.05 });
      [0.55, 0.7, 0.85].forEach((d) => pxTone("square", 1200, 1200, 0.05, 0.015, d, { lp: 2500 }));
    });
    add("bh_scan_done", () => {
      pxTone("sine", 880, 880, 0.1, 0.04);
      pxTone("sine", 1320, 1320, 0.2, 0.04, 0.1);
      pxTone("sine", 1760, 1760, 0.25, 0.025, 0.2);
    });
    add("bh_helix", () => {
      pxTone("sine", 220, 440, 0.65, 0.03, 0, { atk: 0.1 });
      pxTone("sine", 330, 660, 0.65, 0.025, 0, { atk: 0.1 });
      [1319, 1568, 1976].forEach((f, i) => pxTone("triangle", f, f, 0.12, 0.02, 0.5 + i * 0.08));
      pxNoise(0.3, 0.015, "highpass", 3e3, 6e3, 0.8, 0.3);
    });
    add("bh_containment", () => {
      pxTone("sawtooth", 100, 135, 0.55, 0.03, 0, { lp: 500, atk: 0.1 });
      pxNoise(0.5, 0.04, "highpass", 2500, 6500, 0.8);
      pxTone("square", 880, 880, 0.06, 0.018, 0.45, { lp: 2000 });
      pxTone("square", 660, 660, 0.06, 0.018, 0.55, { lp: 2000 });
    });
  }
  const CYB_STICKERS = {"focus":[["cy_f_timer","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"22\" r=\"11\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"17.5\" y=\"7\" width=\"5\" height=\"3\" rx=\"1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><line x1=\"28.5\" y1=\"12\" x2=\"31\" y2=\"9.5\" stroke=\"#ff2a85\" stroke-width=\"2\"/><line x1=\"20\" y1=\"22\" x2=\"20\" y2=\"15.5\" stroke=\"#ff2a85\" stroke-width=\"2\"/><line x1=\"20\" y1=\"22\" x2=\"24.5\" y2=\"24.5\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"12.5\" x2=\"20\" y2=\"14\" stroke=\"#00f0ff\" stroke-width=\"1\"/><line x1=\"29.5\" y1=\"22\" x2=\"28\" y2=\"22\" stroke=\"#00f0ff\" stroke-width=\"1\"/><line x1=\"20\" y1=\"31.5\" x2=\"20\" y2=\"30\" stroke=\"#00f0ff\" stroke-width=\"1\"/><line x1=\"10.5\" y1=\"22\" x2=\"12\" y2=\"22\" stroke=\"#00f0ff\" stroke-width=\"1\"/></g>"],["cy_f_target","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"18\" cy=\"22\" r=\"11\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"18\" cy=\"22\" r=\"6.6\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><circle cx=\"18\" cy=\"22\" r=\"2.4\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><line x1=\"18\" y1=\"22\" x2=\"31\" y2=\"9\" stroke=\"#ffd166\" stroke-width=\"2\"/><line x1=\"31\" y1=\"9\" x2=\"31\" y2=\"5.5\" stroke=\"#ffd166\" stroke-width=\"1.8\"/><line x1=\"31\" y1=\"9\" x2=\"34.5\" y2=\"9\" stroke=\"#ffd166\" stroke-width=\"1.8\"/></g>"],["cy_f_laptop","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"10\" width=\"20\" height=\"14\" rx=\"2\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><polygon points=\"6,27 34,27 31.5,30.5 8.5,30.5\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><line x1=\"13\" y1=\"14\" x2=\"21\" y2=\"14\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><line x1=\"13\" y1=\"17.5\" x2=\"26\" y2=\"17.5\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"13\" y1=\"21\" x2=\"19\" y2=\"21\" stroke=\"#00ff9d\" stroke-width=\"1.6\"/><line x1=\"17\" y1=\"28.8\" x2=\"23\" y2=\"28.8\" stroke=\"#00f0ff\" stroke-width=\"1.1\"/></g>"],["cy_f_notebook","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"7\" width=\"17\" height=\"26\" rx=\"2.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"8.5\" y1=\"11\" x2=\"13\" y2=\"11\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"8.5\" y1=\"16\" x2=\"13\" y2=\"16\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"8.5\" y1=\"21\" x2=\"13\" y2=\"21\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"8.5\" y1=\"26\" x2=\"13\" y2=\"26\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"16\" y1=\"13\" x2=\"24\" y2=\"13\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><line x1=\"16\" y1=\"18\" x2=\"24\" y2=\"18\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"16\" y1=\"23\" x2=\"21\" y2=\"23\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"24\" y1=\"31\" x2=\"32\" y2=\"14\" stroke=\"#00ff9d\" stroke-width=\"3.2\"/><circle cx=\"24\" cy=\"31\" r=\"1.6\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/></g>"],["cy_f_checklist","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"6\" width=\"22\" height=\"28\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M13 13 L15 15 L19 11\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"1.8\"/><line x1=\"22\" y1=\"13\" x2=\"27\" y2=\"13\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M13 21 L15 23 L19 19\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"1.8\"/><line x1=\"22\" y1=\"21\" x2=\"27\" y2=\"21\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"13\" y=\"25.5\" width=\"5\" height=\"5\" rx=\"1\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><line x1=\"22\" y1=\"28\" x2=\"26\" y2=\"28\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/></g>"],["cy_f_calendar","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"10\" width=\"26\" height=\"23\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"7\" y=\"10\" width=\"26\" height=\"7\" rx=\"3\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><line x1=\"14\" y1=\"7\" x2=\"14\" y2=\"12\" stroke=\"#00f0ff\" stroke-width=\"2\"/><line x1=\"26\" y1=\"7\" x2=\"26\" y2=\"12\" stroke=\"#00f0ff\" stroke-width=\"2\"/><circle cx=\"13\" cy=\"22\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"22\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"27\" cy=\"22\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"13\" cy=\"27.5\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"27.5\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"27\" cy=\"27.5\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"27.5\" r=\"2.8\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"1.6\"/></g>"],["cy_f_headphones","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 25 V20 A11 11 0 0 1 31 20 V25\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"2\"/><rect x=\"6.5\" y=\"22\" width=\"6.5\" height=\"11\" rx=\"2.6\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"1\"/><rect x=\"27\" y=\"22\" width=\"6.5\" height=\"11\" rx=\"2.6\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"9.8\" y1=\"26\" x2=\"9.8\" y2=\"29\" stroke=\"#e6f7ff\" stroke-width=\"1.2\"/></g>"],["cy_f_bulb","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"17\" r=\"8.5\" fill=\"#120a2a\" stroke=\"#ffd166\" stroke-width=\"1.6\"/><rect x=\"16.5\" y=\"26\" width=\"7\" height=\"3.5\" rx=\"1\" fill=\"#1d1140\" stroke=\"#ffd166\" stroke-width=\"1.3\"/><rect x=\"17.5\" y=\"30\" width=\"5\" height=\"2.5\" rx=\"1\" fill=\"#1d1140\" stroke=\"#ffd166\" stroke-width=\"1.3\"/><path d=\"M17 20 L18.5 16 L20 19 L21.5 15 L23 20\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><line x1=\"20\" y1=\"4.5\" x2=\"20\" y2=\"6.5\" stroke=\"#ffd166\" stroke-width=\"1.6\"/><line x1=\"8.5\" y1=\"9\" x2=\"10\" y2=\"10.5\" stroke=\"#ffd166\" stroke-width=\"1.6\"/><line x1=\"31.5\" y1=\"9\" x2=\"30\" y2=\"10.5\" stroke=\"#ffd166\" stroke-width=\"1.6\"/><line x1=\"5.5\" y1=\"17\" x2=\"7.5\" y2=\"17\" stroke=\"#ffd166\" stroke-width=\"1.6\"/><line x1=\"34.5\" y1=\"17\" x2=\"32.5\" y2=\"17\" stroke=\"#ffd166\" stroke-width=\"1.6\"/></g>"],["cy_f_dnd","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"12\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><rect x=\"12.5\" y=\"17.8\" width=\"15\" height=\"4.4\" rx=\"2.2\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><path d=\"M10 10 L30 30\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.2\"/></g>"],["cy_f_sticky","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"8\" width=\"16\" height=\"16\" rx=\"2\" fill=\"#3a2a00\" stroke=\"#ffd166\" stroke-width=\"1.5\"/><rect x=\"16\" y=\"16\" width=\"16\" height=\"16\" rx=\"2\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.5\"/><line x1=\"19\" y1=\"22\" x2=\"29\" y2=\"22\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"19\" y1=\"26\" x2=\"26\" y2=\"26\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"16\" cy=\"12\" r=\"1.4\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/></g>"],["cy_f_search","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"17\" cy=\"17\" r=\"9\" fill=\"#0b3a44\" stroke=\"#00f0ff\" stroke-width=\"1.8\"/><path d=\"M12.5 14 A6 6 0 0 1 17 11\" fill=\"none\" stroke=\"#e6f7ff\" stroke-width=\"1.4\"/><line x1=\"24\" y1=\"24\" x2=\"32\" y2=\"32\" stroke=\"#ff2a85\" stroke-width=\"3.2\"/></g>"],["cy_f_hourglass","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"13.5,8 26.5,8 20,20 26.5,32 13.5,32 20,20\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><line x1=\"11.5\" y1=\"8\" x2=\"28.5\" y2=\"8\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/><line x1=\"11.5\" y1=\"32\" x2=\"28.5\" y2=\"32\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/><polygon points=\"16,10 24,10 20,17\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\" stroke-linejoin=\"round\"/><polygon points=\"16.5,31 23.5,31 20,25\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\" stroke-linejoin=\"round\"/></g>"],["cy_f_flag","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"12\" y1=\"7\" x2=\"12\" y2=\"33\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/><polygon points=\"12,8 31,12.5 12,19\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><circle cx=\"12\" cy=\"33\" r=\"1.6\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/></g>"],["cy_f_progress","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"15\" width=\"28\" height=\"10\" rx=\"5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"9\" y=\"18\" width=\"15\" height=\"4\" rx=\"2\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><line x1=\"27\" y1=\"20\" x2=\"30\" y2=\"20\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"9\" y1=\"30\" x2=\"31\" y2=\"30\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><line x1=\"9\" y1=\"9\" x2=\"17\" y2=\"9\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/></g>"],["cy_f_inbox","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"7,22 11,9 29,9 33,22\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><rect x=\"7\" y=\"22\" width=\"26\" height=\"10\" rx=\"2\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M7 22 H15 Q16 26 20 26 Q24 26 25 22 H33\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><path d=\"M20 13 V20 M17 17.5 L20 20.5 L23 17.5\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/></g>"],["cy_f_bookmark","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 7 H28 V33 L20 27 L12 33 Z\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><polygon points=\"20,11.8 21.12,14.46 23.99,14.7 21.81,16.59 22.47,19.4 20,17.9 17.53,19.4 18.19,16.59 16.01,14.7 18.88,14.46\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\" stroke-linejoin=\"round\"/></g>"],["cy_f_pomodoro","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"23\" r=\"11.5\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><path d=\"M20 12 L14.5 9 L18 13.5 Z M20 12 L25.5 9 L22 13.5 Z\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"1.2\"/><line x1=\"20\" y1=\"12\" x2=\"20\" y2=\"7.5\" stroke=\"#00ff9d\" stroke-width=\"2\"/><line x1=\"20\" y1=\"23\" x2=\"20\" y2=\"17\" stroke=\"#00f0ff\" stroke-width=\"1.8\"/><line x1=\"20\" y1=\"23\" x2=\"24\" y2=\"25.5\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/></g>"]],"home":[["cy_h_washer","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"6\" width=\"22\" height=\"28\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"9\" y1=\"13\" x2=\"31\" y2=\"13\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><circle cx=\"13.5\" cy=\"9.5\" r=\"1.2\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"17\" cy=\"9.5\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"23.5\" r=\"8\" fill=\"#0b3a44\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M13.5 23.5 Q16.7 20 20 23.5 T26.5 23.5\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/></g>"],["cy_h_robotvac","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"21\" cy=\"21\" r=\"12\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><circle cx=\"21\" cy=\"21\" r=\"6.5\" fill=\"#1d1140\" stroke=\"#ff2a85\" stroke-width=\"1.5\"/><circle cx=\"21\" cy=\"21\" r=\"2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><path d=\"M12.5 13.5 A12 12 0 0 1 18 10\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"1.6\"/><line x1=\"3\" y1=\"26\" x2=\"7\" y2=\"26\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><line x1=\"4.5\" y1=\"30\" x2=\"9\" y2=\"30\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/></g>"],["cy_h_dishes","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"19\" cy=\"22\" r=\"11\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"19\" cy=\"22\" r=\"7\" fill=\"#1d1140\" stroke=\"#ff2a85\" stroke-width=\"1.3\"/><circle cx=\"30\" cy=\"10\" r=\"3\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><circle cx=\"34\" cy=\"16\" r=\"2\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><circle cx=\"25\" cy=\"6.5\" r=\"2\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_h_bed","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"11\" width=\"3\" height=\"22\" rx=\"1.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><rect x=\"6\" y=\"22\" width=\"28\" height=\"8\" rx=\"2\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"16\" y=\"22\" width=\"18\" height=\"8\" rx=\"2\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"1.2\"/><rect x=\"10.5\" y=\"17.5\" width=\"8\" height=\"5\" rx=\"2.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"8\" y1=\"30\" x2=\"8\" y2=\"34\" stroke=\"#00f0ff\" stroke-width=\"2\"/><line x1=\"32\" y1=\"30\" x2=\"32\" y2=\"34\" stroke=\"#00f0ff\" stroke-width=\"2\"/></g>"],["cy_h_can","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"17\" width=\"16\" height=\"14\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M26 22 L33 14\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"2.4\"/><circle cx=\"34\" cy=\"12.5\" r=\"2.6\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><path d=\"M10 20.5 Q4.5 24 10 28\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"2\"/><path d=\"M14 17 Q18 9 24 17\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><circle cx=\"35\" cy=\"22\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"32\" cy=\"26\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"36\" cy=\"28\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/></g>"],["cy_h_bin","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"11,14 29,14 27.5,33 12.5,33\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><rect x=\"9\" y=\"10\" width=\"22\" height=\"4\" rx=\"1.5\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><rect x=\"17\" y=\"6.5\" width=\"6\" height=\"3.5\" rx=\"1\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"16\" y1=\"18\" x2=\"16.7\" y2=\"29\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"18\" x2=\"20\" y2=\"29\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"24\" y1=\"18\" x2=\"23.3\" y2=\"29\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/></g>"],["cy_h_pot","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"18\" width=\"22\" height=\"14\" rx=\"4\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"7\" y=\"14\" width=\"26\" height=\"4\" rx=\"2\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"14\" x2=\"20\" y2=\"11\" stroke=\"#00f0ff\" stroke-width=\"2\"/><circle cx=\"20\" cy=\"9.5\" r=\"1.8\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><line x1=\"6\" y1=\"23\" x2=\"9\" y2=\"23\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/><line x1=\"31\" y1=\"23\" x2=\"34\" y2=\"23\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/><path d=\"M14 10 Q12 7 14 4.5 M26 10 Q24 7 26 4.5\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.5\"/></g>"],["cy_h_iron","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 30 H32 Q34 30 34 28 Q33 18 25 16 H13 Q8 16 7 22 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M13 16 Q14 9 22 9 Q25 9 26 16\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"2\"/><line x1=\"10\" y1=\"26\" x2=\"30\" y2=\"26\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><circle cx=\"12\" cy=\"34\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"19\" cy=\"34.5\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"26\" cy=\"34\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/></g>"],["cy_h_spray","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"13\" y=\"17\" width=\"14\" height=\"15\" rx=\"3\" fill=\"#0b3a44\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"17\" y=\"12\" width=\"6\" height=\"5\" rx=\"1\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><rect x=\"15\" y=\"8\" width=\"14\" height=\"5\" rx=\"1.5\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><line x1=\"29\" y1=\"10.5\" x2=\"33\" y2=\"10.5\" stroke=\"#00f0ff\" stroke-width=\"2\"/><circle cx=\"35\" cy=\"7.5\" r=\"1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"35.5\" cy=\"12.5\" r=\"1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"37\" cy=\"10\" r=\"1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><line x1=\"16\" y1=\"23\" x2=\"24\" y2=\"23\" stroke=\"#ff2a85\" stroke-width=\"2\"/></g>"],["cy_h_broom","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"26\" y1=\"5\" x2=\"15\" y2=\"24\" stroke=\"#00f0ff\" stroke-width=\"2.6\"/><polygon points=\"10,23 19,26 14,35 5,31\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><line x1=\"8.5\" y1=\"29\" x2=\"11.5\" y2=\"33.5\" stroke=\"#ff2a85\" stroke-width=\"1.2\"/><line x1=\"12\" y1=\"27.5\" x2=\"14.5\" y2=\"32\" stroke=\"#ff2a85\" stroke-width=\"1.2\"/></g>"],["cy_h_mop","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"9,22 27,22 25,33 11,33\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><rect x=\"8\" y=\"19\" width=\"20\" height=\"3\" rx=\"1\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><line x1=\"31\" y1=\"4\" x2=\"22\" y2=\"20\" stroke=\"#ff2a85\" stroke-width=\"2.6\"/><path d=\"M11 27 Q15 24 19 27 T25 27\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/></g>"],["cy_h_kettle","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11 32 V17 Q11 12 17 12 H23 Q29 12 29 17 V32 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M29 18 L35 13\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"2.4\"/><path d=\"M12 15 Q5 16 7 25 Q8 28 12 28\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"2\"/><line x1=\"11\" y1=\"32\" x2=\"29\" y2=\"32\" stroke=\"#ff2a85\" stroke-width=\"2.4\"/><circle cx=\"20\" cy=\"9.5\" r=\"2\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/></g>"],["cy_h_laundry","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"8,17 32,17 29,33 11,33\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><line x1=\"10\" y1=\"22\" x2=\"30\" y2=\"22\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"11.5\" y1=\"27.5\" x2=\"28.5\" y2=\"27.5\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"15\" y1=\"17\" x2=\"15.6\" y2=\"33\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"20\" y1=\"17\" x2=\"20\" y2=\"33\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"25\" y1=\"17\" x2=\"24.4\" y2=\"33\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><path d=\"M11 17 Q15 8 20 12 Q26 7 29 17 Z\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/></g>"],["cy_h_fridge","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"5\" width=\"18\" height=\"30\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"11\" y1=\"16\" x2=\"29\" y2=\"16\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"15\" y1=\"9\" x2=\"15\" y2=\"13\" stroke=\"#ff2a85\" stroke-width=\"2.2\"/><line x1=\"15\" y1=\"20\" x2=\"15\" y2=\"27\" stroke=\"#ff2a85\" stroke-width=\"2.2\"/><circle cx=\"25\" cy=\"10.5\" r=\"1\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/></g>"],["cy_h_pan","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"17\" cy=\"22\" r=\"10\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"17\" cy=\"22\" r=\"6\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><circle cx=\"17\" cy=\"22\" r=\"4.2\" fill=\"#e6f7ff\" stroke=\"#e6f7ff\" stroke-width=\"0\"/><circle cx=\"17\" cy=\"22\" r=\"2\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><line x1=\"27\" y1=\"18\" x2=\"35\" y2=\"12\" stroke=\"#ff2a85\" stroke-width=\"3\"/></g>"],["cy_h_switch","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"12\" y=\"6\" width=\"16\" height=\"28\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"16\" y=\"11\" width=\"8\" height=\"18\" rx=\"4\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"16\" r=\"3\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><line x1=\"20\" y1=\"24\" x2=\"20\" y2=\"26\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_h_sponge","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"16\" width=\"22\" height=\"14\" rx=\"3\" fill=\"#3a3300\" stroke=\"#ffd166\" stroke-width=\"1.6\"/><rect x=\"9\" y=\"16\" width=\"22\" height=\"5\" rx=\"2\" fill=\"#0a3a1f\" stroke=\"#00ff9d\" stroke-width=\"1.4\"/><circle cx=\"15\" cy=\"25\" r=\"1.2\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><circle cx=\"22\" cy=\"26\" r=\"1.4\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><circle cx=\"27\" cy=\"24\" r=\"1\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><circle cx=\"13\" cy=\"10\" r=\"3\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><circle cx=\"20\" cy=\"7.5\" r=\"2\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><circle cx=\"27\" cy=\"11\" r=\"3.5\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/></g>"]],"craft":[["cy_c_tablet","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"13\" width=\"24\" height=\"17\" rx=\"2.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M10 24 Q15 16 20 22 T27 19\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><line x1=\"28\" y1=\"33\" x2=\"35\" y2=\"18\" stroke=\"#00ff9d\" stroke-width=\"2.6\"/><circle cx=\"28\" cy=\"33\" r=\"1.2\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/></g>"],["cy_c_palette","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 7 C9 7 5 15 8 23 C10 29 16 30 17 27 C18 24 16 23 19 22 C22 21 24 26 29 25 C35 24 36 17 33 13 C30 9 26 7 20 7 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"13\" cy=\"15\" r=\"2.2\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"19\" cy=\"11.5\" r=\"2.2\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><circle cx=\"26\" cy=\"13\" r=\"2.2\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><circle cx=\"12\" cy=\"22\" r=\"2.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/></g>"],["cy_c_camera","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"13\" width=\"28\" height=\"18\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"13\" y=\"10\" width=\"8\" height=\"3\" rx=\"1\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><circle cx=\"20\" cy=\"22\" r=\"6\" fill=\"#0b3a44\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><circle cx=\"20\" cy=\"22\" r=\"2.4\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"29\" cy=\"17\" r=\"1.5\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/></g>"],["cy_c_synth","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"15\" width=\"30\" height=\"17\" rx=\"2.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"10\" y1=\"24\" x2=\"10\" y2=\"32\" stroke=\"#00f0ff\" stroke-width=\"1.1\"/><line x1=\"15\" y1=\"24\" x2=\"15\" y2=\"32\" stroke=\"#00f0ff\" stroke-width=\"1.1\"/><line x1=\"20\" y1=\"24\" x2=\"20\" y2=\"32\" stroke=\"#00f0ff\" stroke-width=\"1.1\"/><line x1=\"25\" y1=\"24\" x2=\"25\" y2=\"32\" stroke=\"#00f0ff\" stroke-width=\"1.1\"/><line x1=\"30\" y1=\"24\" x2=\"30\" y2=\"32\" stroke=\"#00f0ff\" stroke-width=\"1.1\"/><rect x=\"8.5\" y=\"24\" width=\"3\" height=\"4.5\" rx=\"0.6\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><rect x=\"13.5\" y=\"24\" width=\"3\" height=\"4.5\" rx=\"0.6\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><rect x=\"23.5\" y=\"24\" width=\"3\" height=\"4.5\" rx=\"0.6\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><rect x=\"28.5\" y=\"24\" width=\"3\" height=\"4.5\" rx=\"0.6\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"10\" cy=\"19.5\" r=\"1.6\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"15\" cy=\"19.5\" r=\"1.6\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><line x1=\"25\" y1=\"19.5\" x2=\"32\" y2=\"19.5\" stroke=\"#00ff9d\" stroke-width=\"2\"/></g>"],["cy_c_vinyl","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"19\" cy=\"21\" r=\"13\" fill=\"#0c0620\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"19\" cy=\"21\" r=\"9\" fill=\"none\" stroke=\"#4b2d99\" stroke-width=\"1.2\"/><circle cx=\"19\" cy=\"21\" r=\"5.3\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"19\" cy=\"21\" r=\"1.2\" fill=\"#120a2a\" stroke=\"#120a2a\" stroke-width=\"0\"/><path d=\"M34 5 L29 11 L25 17\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"2\"/><circle cx=\"34\" cy=\"5\" r=\"1.8\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/></g>"],["cy_c_3dprinter","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"7\" width=\"24\" height=\"26\" rx=\"2\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"8\" y1=\"13\" x2=\"32\" y2=\"13\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><polygon points=\"17,13 23,13 20,19\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\" stroke-linejoin=\"round\"/><line x1=\"20\" y1=\"19\" x2=\"20\" y2=\"22\" stroke=\"#ffd166\" stroke-width=\"1.6\"/><rect x=\"14.5\" y=\"24.5\" width=\"11\" height=\"6\" rx=\"1\" fill=\"#0a3a1f\" stroke=\"#00ff9d\" stroke-width=\"1.3\"/></g>"],["cy_c_spray","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"14\" y=\"15\" width=\"12\" height=\"17\" rx=\"3\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><rect x=\"16\" y=\"10\" width=\"8\" height=\"5\" rx=\"1.5\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><circle cx=\"20\" cy=\"8\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><line x1=\"16\" y1=\"22\" x2=\"24\" y2=\"22\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"11\" cy=\"8\" r=\"1.5\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"14\" cy=\"4.5\" r=\"1.2\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"7\" cy=\"12\" r=\"1.2\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><circle cx=\"28\" cy=\"5\" r=\"1\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/></g>"],["cy_c_scissors","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"28\" r=\"4\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><circle cx=\"28\" cy=\"28\" r=\"4\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><line x1=\"14.5\" y1=\"24.5\" x2=\"28\" y2=\"9\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/><line x1=\"25.5\" y1=\"24.5\" x2=\"12\" y2=\"9\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/><circle cx=\"20\" cy=\"19\" r=\"1.2\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/></g>"],["cy_c_pixelheart","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"12.9\" y=\"9\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"16.6\" y=\"9\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"24\" y=\"9\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"27.7\" y=\"9\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"9.2\" y=\"12.9\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"12.9\" y=\"12.9\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#e6f7ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"16.6\" y=\"12.9\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#e6f7ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"20.3\" y=\"12.9\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"24\" y=\"12.9\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"27.7\" y=\"12.9\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"31.4\" y=\"12.9\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"9.2\" y=\"16.8\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"12.9\" y=\"16.8\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"16.6\" y=\"16.8\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"20.3\" y=\"16.8\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"24\" y=\"16.8\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"27.7\" y=\"16.8\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"31.4\" y=\"16.8\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"12.9\" y=\"20.7\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"16.6\" y=\"20.7\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"20.3\" y=\"20.7\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"24\" y=\"20.7\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"27.7\" y=\"20.7\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"16.6\" y=\"24.6\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"20.3\" y=\"24.6\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"24\" y=\"24.6\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"20.3\" y=\"28.5\" width=\"3.2\" height=\"3.4\" rx=\"0.5\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/></g>"],["cy_c_guitar","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"14\" cy=\"27\" r=\"7\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><circle cx=\"19\" cy=\"21\" r=\"5\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><line x1=\"22\" y1=\"18\" x2=\"33\" y2=\"7\" stroke=\"#00f0ff\" stroke-width=\"2.4\"/><polygon points=\"31,5 36,9 34,11 30,7\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\" stroke-linejoin=\"round\"/><circle cx=\"14\" cy=\"27\" r=\"2.4\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/></g>"],["cy_c_spool","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"7\" width=\"18\" height=\"4.5\" rx=\"1.5\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><rect x=\"11\" y=\"28.5\" width=\"18\" height=\"4.5\" rx=\"1.5\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><rect x=\"14\" y=\"11.5\" width=\"12\" height=\"17\" rx=\"0\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><path d=\"M14 15.5 L26 17.5 M14 20 L26 22 M14 24.5 L26 26.5\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.3\"/><path d=\"M26 26.5 Q34 26 33 33 Q32 36 28 35\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/></g>"],["cy_c_ruler","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"22\" width=\"24\" height=\"9\" rx=\"1.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"10\" y1=\"22\" x2=\"10\" y2=\"26\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"14\" y1=\"22\" x2=\"14\" y2=\"28\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"18\" y1=\"22\" x2=\"18\" y2=\"26\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"22\" y1=\"22\" x2=\"22\" y2=\"28\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"26\" y1=\"22\" x2=\"26\" y2=\"26\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><polygon points=\"24,5 30,11 17,23 12,24 13,19\" fill=\"#3a3300\" stroke=\"#ffd166\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><polygon points=\"12,24 13,19 17,23\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\" stroke-linejoin=\"round\"/></g>"],["cy_c_sketchbook","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"6\" width=\"22\" height=\"28\" rx=\"2.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"7\" y1=\"11\" x2=\"12\" y2=\"11\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"7\" y1=\"16\" x2=\"12\" y2=\"16\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"7\" y1=\"21\" x2=\"12\" y2=\"21\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"7\" y1=\"26\" x2=\"12\" y2=\"26\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><polygon points=\"21.5,12.5 23.26,17.07 28.16,17.34 24.35,20.43 25.61,25.16 21.5,22.5 17.39,25.16 18.65,20.43 14.84,17.34 19.74,17.07\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/></g>"],["cy_c_brush","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"32\" y1=\"5\" x2=\"19\" y2=\"19\" stroke=\"#00f0ff\" stroke-width=\"3.2\"/><line x1=\"19\" y1=\"19\" x2=\"15.5\" y2=\"22.5\" stroke=\"#ffd166\" stroke-width=\"4.6\"/><path d=\"M14 23 Q18 24 19 26 Q15 34 7 31 Q11 30 14 23 Z\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.5\"/><path d=\"M6 35 Q12 31 18 35 T32 34\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"2.2\"/></g>"],["cy_c_timeline","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"10\" width=\"30\" height=\"20\" rx=\"2.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><rect x=\"8\" y=\"14\" width=\"10\" height=\"4\" rx=\"1\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><rect x=\"20\" y=\"14\" width=\"12\" height=\"4\" rx=\"1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><rect x=\"8\" y=\"21\" width=\"14\" height=\"4\" rx=\"1\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><rect x=\"24\" y=\"21\" width=\"8\" height=\"4\" rx=\"1\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><line x1=\"19\" y1=\"9\" x2=\"19\" y2=\"32\" stroke=\"#e6f7ff\" stroke-width=\"1.6\"/><polygon points=\"16.5,5.5 21.5,5.5 19,9.5\" fill=\"#e6f7ff\" stroke=\"#e6f7ff\" stroke-width=\"0\" stroke-linejoin=\"round\"/></g>"],["cy_c_cassette","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"11\" width=\"28\" height=\"19\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"12\" y=\"15\" width=\"16\" height=\"8\" rx=\"4\" fill=\"#0b3a44\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><circle cx=\"16.5\" cy=\"19\" r=\"2.2\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><circle cx=\"23.5\" cy=\"19\" r=\"2.2\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><polygon points=\"12,30 14,25 26,25 28,30\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/></g>"]],"mystic":[["cy_m_tarot","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"5\" width=\"20\" height=\"30\" rx=\"3\" fill=\"#120a2a\" stroke=\"#e879f9\" stroke-width=\"1.7\"/><circle cx=\"20\" cy=\"17\" r=\"5\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"8.5\" x2=\"20\" y2=\"10\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"20\" y1=\"24\" x2=\"20\" y2=\"25.5\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"13.5\" y1=\"17\" x2=\"15\" y2=\"17\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"25\" y1=\"17\" x2=\"26.5\" y2=\"17\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><polygon points=\"20,26.1 20.88,28.29 23.23,28.45 21.43,29.96 22,32.25 20,31 18,32.25 18.57,29.96 16.77,28.45 19.12,28.29\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\" stroke-linejoin=\"round\"/></g>"],["cy_m_ball","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"17\" r=\"11\" fill=\"#1b1248\" stroke=\"#b388ff\" stroke-width=\"1.7\"/><path d=\"M13.5 13 A8 8 0 0 1 19 9\" fill=\"none\" stroke=\"#e6f7ff\" stroke-width=\"1.6\"/><path d=\"M15 21 Q20 14 25 21\" fill=\"none\" stroke=\"#e879f9\" stroke-width=\"1.2\"/><circle cx=\"23\" cy=\"19\" r=\"1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"17\" cy=\"23\" r=\"0.9\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"26\" cy=\"14\" r=\"0.8\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><polygon points=\"12,30 28,30 25,34.5 15,34.5\" fill=\"#1d1140\" stroke=\"#ffd166\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/></g>"],["cy_m_zodiac","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"13\" fill=\"#120a2a\" stroke=\"#b388ff\" stroke-width=\"1.6\"/><line x1=\"33\" y1=\"20\" x2=\"30.8\" y2=\"20\" stroke=\"#b388ff\" stroke-width=\"1.1\"/><line x1=\"31.26\" y1=\"26.5\" x2=\"29.35\" y2=\"25.4\" stroke=\"#b388ff\" stroke-width=\"1.1\"/><line x1=\"26.5\" y1=\"31.26\" x2=\"25.4\" y2=\"29.35\" stroke=\"#b388ff\" stroke-width=\"1.1\"/><line x1=\"20\" y1=\"33\" x2=\"20\" y2=\"30.8\" stroke=\"#b388ff\" stroke-width=\"1.1\"/><line x1=\"13.5\" y1=\"31.26\" x2=\"14.6\" y2=\"29.35\" stroke=\"#b388ff\" stroke-width=\"1.1\"/><line x1=\"8.74\" y1=\"26.5\" x2=\"10.65\" y2=\"25.4\" stroke=\"#b388ff\" stroke-width=\"1.1\"/><line x1=\"7\" y1=\"20\" x2=\"9.2\" y2=\"20\" stroke=\"#b388ff\" stroke-width=\"1.1\"/><line x1=\"8.74\" y1=\"13.5\" x2=\"10.65\" y2=\"14.6\" stroke=\"#b388ff\" stroke-width=\"1.1\"/><line x1=\"13.5\" y1=\"8.74\" x2=\"14.6\" y2=\"10.65\" stroke=\"#b388ff\" stroke-width=\"1.1\"/><line x1=\"20\" y1=\"7\" x2=\"20\" y2=\"9.2\" stroke=\"#b388ff\" stroke-width=\"1.1\"/><line x1=\"26.5\" y1=\"8.74\" x2=\"25.4\" y2=\"10.65\" stroke=\"#b388ff\" stroke-width=\"1.1\"/><line x1=\"31.26\" y1=\"13.5\" x2=\"29.35\" y2=\"14.6\" stroke=\"#b388ff\" stroke-width=\"1.1\"/><polygon points=\"20,12.5 24.41,26.07 12.87,17.68 27.13,17.68 15.59,26.07\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><circle cx=\"20\" cy=\"20\" r=\"1.6\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/></g>"],["cy_m_pendulum","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"20\" y1=\"4\" x2=\"20\" y2=\"17\" stroke=\"#b388ff\" stroke-width=\"1.4\"/><polygon points=\"20,17 25.5,24.5 20,33 14.5,24.5\" fill=\"#20104a\" stroke=\"#e879f9\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><line x1=\"14.5\" y1=\"24.5\" x2=\"25.5\" y2=\"24.5\" stroke=\"#e879f9\" stroke-width=\"1\"/><path d=\"M10 31 Q20 38 30 31\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_m_candle","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"16\" y=\"18\" width=\"8\" height=\"14\" rx=\"2\" fill=\"#1d1140\" stroke=\"#ffd166\" stroke-width=\"1.5\"/><path d=\"M20 7 C23 11 24 13.5 22.5 16 C21.5 17.5 18.5 17.5 17.5 16 C16 13.5 17.5 11 20 7 Z\" fill=\"#ff9f43\" stroke=\"#ffd166\" stroke-width=\"1.3\"/><ellipse cx=\"20\" cy=\"33\" rx=\"11\" ry=\"3\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><line x1=\"20\" y1=\"18\" x2=\"20\" y2=\"16\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/></g>"],["cy_m_rune","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 8 L28 6 L33 19 L27 33 L12 31 L7 18 Z\" fill=\"#120a2a\" stroke=\"#b388ff\" stroke-width=\"1.7\"/><path d=\"M17 12 V28 M17 12 L25 16.5 L17 21 L25 28\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/></g>"],["cy_m_eye","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 23 Q20 9 35 23 Q20 37 5 23 Z\" fill=\"#120a2a\" stroke=\"#b388ff\" stroke-width=\"1.7\"/><circle cx=\"20\" cy=\"23\" r=\"5.2\" fill=\"#0b3a44\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><circle cx=\"20\" cy=\"23\" r=\"2\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><polygon points=\"20,3.5 24.5,10.5 15.5,10.5\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/></g>"],["cy_m_d20","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"20,5 33,12.5 33,27.5 20,35 7,27.5 7,12.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><polygon points=\"20,11 28.5,26 11.5,26\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><line x1=\"20\" y1=\"5\" x2=\"20\" y2=\"11\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"33\" y1=\"12.5\" x2=\"28.5\" y2=\"26\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"7\" y1=\"12.5\" x2=\"11.5\" y2=\"26\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"20\" y1=\"35\" x2=\"20\" y2=\"26\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_m_planchette","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6 C27 6 33 14 30 24 C28 31 24 34 20 34 C16 34 12 31 10 24 C7 14 13 6 20 6 Z\" fill=\"#120a2a\" stroke=\"#e879f9\" stroke-width=\"1.7\"/><circle cx=\"20\" cy=\"17\" r=\"4.5\" fill=\"#0b3a44\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><circle cx=\"13.5\" cy=\"26\" r=\"1.4\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"26.5\" cy=\"26\" r=\"1.4\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><line x1=\"16\" y1=\"28\" x2=\"24\" y2=\"28\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/></g>"],["cy_m_ghost","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><g transform=\"translate(-1.8 0)\"><path opacity=\"0.65\" d=\"M11 32 V19 A9 9 0 0 1 29 19 V32 L25 28.5 L20 32 L15 28.5 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g><g transform=\"translate(1.8 0)\"><path opacity=\"0.65\" d=\"M11 32 V19 A9 9 0 0 1 29 19 V32 L25 28.5 L20 32 L15 28.5 Z\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.2\"/></g><path d=\"M11 32 V19 A9 9 0 0 1 29 19 V32 L25 28.5 L20 32 L15 28.5 Z\" fill=\"#1d1140\" stroke=\"#b388ff\" stroke-width=\"1.7\"/><circle cx=\"16.5\" cy=\"19\" r=\"1.8\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"23.5\" cy=\"19\" r=\"1.8\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><ellipse cx=\"20\" cy=\"24.5\" rx=\"1.6\" ry=\"2.2\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/></g>"],["cy_m_moon","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M24 7 A13 13 0 1 0 32 28 A10 10 0 0 1 24 7 Z\" fill=\"#2a2350\" stroke=\"#ffd166\" stroke-width=\"1.7\"/><circle cx=\"30\" cy=\"11\" r=\"1.2\" fill=\"#e6f7ff\" stroke=\"#e6f7ff\" stroke-width=\"0\"/><line x1=\"9\" y1=\"8\" x2=\"9\" y2=\"13\" stroke=\"#e6f7ff\" stroke-width=\"1.4\"/><line x1=\"6.5\" y1=\"10.5\" x2=\"11.5\" y2=\"10.5\" stroke=\"#e6f7ff\" stroke-width=\"1.4\"/><circle cx=\"33\" cy=\"20\" r=\"0.9\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/></g>"],["cy_m_cup","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 16 H29 V22 C29 28 25 32 19 32 C13 32 9 28 9 22 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M29 19 H32 A3 3 0 0 1 32 25 H28.5\" fill=\"none\" stroke=\"#e879f9\" stroke-width=\"1.7\"/><ellipse cx=\"19\" cy=\"34.5\" rx=\"12\" ry=\"1.8\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><path d=\"M14 12 Q12 9 14 6 M20 12 Q18 9 20 6\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><polygon points=\"19,19.3 19.88,21.29 22.04,21.51 20.43,22.96 20.88,25.09 19,24 17.12,25.09 17.57,22.96 15.96,21.51 18.12,21.29\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\" stroke-linejoin=\"round\"/></g>"],["cy_m_amulet","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 4 L20 13 L28 4\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"24\" r=\"9.5\" fill=\"#120a2a\" stroke=\"#ffd166\" stroke-width=\"1.7\"/><rect x=\"15.5\" y=\"19.5\" width=\"9\" height=\"9\" rx=\"1.5\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"24\" r=\"1.8\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><line x1=\"18\" y1=\"19.5\" x2=\"18\" y2=\"17.5\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"22\" y1=\"19.5\" x2=\"22\" y2=\"17.5\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_m_spiral","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21.5 20 L21.61 20.55 L21.5 21.16 L21.15 21.76 L20.57 22.23 L19.8 22.49 L18.93 22.48 L18.05 22.14 L17.28 21.49 L16.75 20.56 L16.54 19.45 L16.73 18.26 L17.33 17.15 L18.32 16.26 L19.6 15.72 L21.06 15.63 L22.53 16.04 L23.83 16.94 L24.8 18.28 L25.3 19.93 L25.23 21.71 L24.55 23.44 L23.3 24.89 L21.59 25.89 L19.58 26.29 L17.49 26 L15.55 25.01 L13.99 23.4 L13.02 21.3 L12.78 18.94 L13.33 16.57 L14.66 14.45 L16.67 12.84 L19.15 11.95 L21.85 11.91 L24.47 12.77 L26.73 14.49 L28.34 16.9 L29.1 19.76 L28.87 22.78 L27.66 25.62 L25.53 27.97 L22.71 29.52 L19.47 30.09 L16.15 29.55 L13.13 27.94 L10.76 25.39 L9.31 22.14 L9 18.54 L9.88 14.96 L11.92 11.81 L14.92 9.46 L18.59 8.18 L22.54 8.17 L26.34 9.46 L29.56 11.95 L31.84 15.41 L32.89 19.49 L32.55 23.75 L30.82 27.73 L27.85 30.98\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><path d=\"M18.5 20 L18.39 19.45 L18.5 18.84 L18.85 18.24 L19.43 17.77 L20.2 17.51 L21.07 17.52 L21.95 17.86 L22.72 18.51 L23.25 19.44 L23.46 20.55 L23.27 21.74 L22.67 22.85 L21.68 23.74 L20.4 24.28 L18.94 24.37 L17.47 23.96 L16.17 23.06 L15.2 21.72 L14.7 20.07 L14.77 18.29 L15.45 16.56 L16.7 15.11 L18.41 14.11 L20.42 13.71 L22.51 14 L24.45 14.99 L26.01 16.6 L26.98 18.7 L27.22 21.06 L26.67 23.43 L25.34 25.55 L23.33 27.16 L20.85 28.05 L18.15 28.09 L15.53 27.23 L13.27 25.51 L11.66 23.1 L10.9 20.24 L11.13 17.22 L12.34 14.38 L14.47 12.03 L17.29 10.48 L20.53 9.91 L23.85 10.45 L26.87 12.06 L29.24 14.61 L30.69 17.86 L31 21.46 L30.12 25.04 L28.08 28.19 L25.08 30.54 L21.41 31.82 L17.46 31.83 L13.66 30.54 L10.44 28.05 L8.16 24.59 L7.11 20.51 L7.45 16.25 L9.18 12.27 L12.15 9.02\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.8\"/></g>"],["cy_m_incense","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"7,33 33,33 30,36 10,36\" fill=\"#1d1140\" stroke=\"#ffd166\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><line x1=\"13\" y1=\"33\" x2=\"23\" y2=\"17\" stroke=\"#ffd166\" stroke-width=\"2\"/><circle cx=\"23\" cy=\"17\" r=\"1.7\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><path d=\"M23.5 14 Q20 11 23.5 8.5 Q27 6.5 25.5 4.5\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/></g>"],["cy_m_cat","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 31 V14 L15 19 H25 L30 14 V31 Q30 34 27 34 H13 Q10 34 10 31 Z\" fill=\"#120a2a\" stroke=\"#e879f9\" stroke-width=\"1.7\"/><ellipse cx=\"15.5\" cy=\"25\" rx=\"2.2\" ry=\"3.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><ellipse cx=\"24.5\" cy=\"25\" rx=\"2.2\" ry=\"3.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><line x1=\"15.5\" y1=\"22.8\" x2=\"15.5\" y2=\"27.2\" stroke=\"#120a2a\" stroke-width=\"1.2\"/><line x1=\"24.5\" y1=\"22.8\" x2=\"24.5\" y2=\"27.2\" stroke=\"#120a2a\" stroke-width=\"1.2\"/><polygon points=\"19,28.5 21,28.5 20,30\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\" stroke-linejoin=\"round\"/><line x1=\"5\" y1=\"26\" x2=\"10\" y2=\"27.5\" stroke=\"#e879f9\" stroke-width=\"1\"/><line x1=\"35\" y1=\"26\" x2=\"30\" y2=\"27.5\" stroke=\"#e879f9\" stroke-width=\"1\"/></g>"]],"content":[["cy_ct_onair","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"12\" width=\"28\" height=\"16\" rx=\"4\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><circle cx=\"12.5\" cy=\"20\" r=\"2.4\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><text x=\"24\" y=\"22.6\" font-family=\"monospace\" font-size=\"7\" font-weight=\"700\" fill=\"#00f0ff\" text-anchor=\"middle\">LIVE</text></g>"],["cy_ct_stream","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"9\" width=\"28\" height=\"18\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><polygon points=\"17,13 17,23 25,18\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\" stroke-linejoin=\"round\"/><line x1=\"20\" y1=\"27\" x2=\"20\" y2=\"30\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"13\" y1=\"31\" x2=\"27\" y2=\"31\" stroke=\"#00f0ff\" stroke-width=\"2\"/><circle cx=\"10.5\" cy=\"13\" r=\"1.4\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/></g>"],["cy_ct_reels","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"5\" width=\"18\" height=\"30\" rx=\"4\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><polygon points=\"17.5,15 17.5,24 24,19.5\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\" stroke-linejoin=\"round\"/><line x1=\"15\" y1=\"9.5\" x2=\"25\" y2=\"9.5\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><path d=\"M26 32.3 C21.86 29.54 23.7 26.55 26 28.73 C28.3 26.55 30.14 29.54 26 32.3 Z\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/></g>"],["cy_ct_ring","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"15\" r=\"10\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"2.4\"/><circle cx=\"20\" cy=\"15\" r=\"6\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><rect x=\"18\" y=\"12\" width=\"4\" height=\"6\" rx=\"1\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><line x1=\"20\" y1=\"25\" x2=\"20\" y2=\"32\" stroke=\"#00f0ff\" stroke-width=\"1.8\"/><line x1=\"20\" y1=\"29\" x2=\"14\" y2=\"35\" stroke=\"#00f0ff\" stroke-width=\"1.8\"/><line x1=\"20\" y1=\"29\" x2=\"26\" y2=\"35\" stroke=\"#00f0ff\" stroke-width=\"1.8\"/></g>"],["cy_ct_wave","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"17\" width=\"2.3\" height=\"6\" rx=\"1.15\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"9.5\" y=\"14\" width=\"2.3\" height=\"12\" rx=\"1.15\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"13\" y=\"10\" width=\"2.3\" height=\"20\" rx=\"1.15\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"16.5\" y=\"7\" width=\"2.3\" height=\"26\" rx=\"1.15\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"20\" y=\"12\" width=\"2.3\" height=\"16\" rx=\"1.15\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"23.5\" y=\"9\" width=\"2.3\" height=\"22\" rx=\"1.15\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"27\" y=\"15\" width=\"2.3\" height=\"10\" rx=\"1.15\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"30.5\" y=\"17\" width=\"2.3\" height=\"6\" rx=\"1.15\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/></g>"],["cy_ct_cc","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"9\" width=\"28\" height=\"20\" rx=\"4\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"11\" y1=\"17\" x2=\"17\" y2=\"17\" stroke=\"#00f0ff\" stroke-width=\"2\"/><line x1=\"20\" y1=\"17\" x2=\"29\" y2=\"17\" stroke=\"#00f0ff\" stroke-width=\"2\"/><line x1=\"11\" y1=\"23\" x2=\"20\" y2=\"23\" stroke=\"#ff2a85\" stroke-width=\"2\"/><line x1=\"23\" y1=\"23\" x2=\"29\" y2=\"23\" stroke=\"#ff2a85\" stroke-width=\"2\"/></g>"],["cy_ct_like","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"19\" width=\"6\" height=\"13\" rx=\"1.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><path d=\"M13 20 L18 8 Q22 8 22 12 L21 17 H30 Q33 17 32 21 L30 30 Q29 32 27 32 H13\" fill=\"#1d1140\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/></g>"],["cy_ct_filmreel","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"13\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><circle cx=\"20\" cy=\"12.5\" r=\"2.5\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><circle cx=\"27.13\" cy=\"17.68\" r=\"2.5\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><circle cx=\"24.41\" cy=\"26.07\" r=\"2.5\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><circle cx=\"15.59\" cy=\"26.07\" r=\"2.5\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><circle cx=\"12.87\" cy=\"17.68\" r=\"2.5\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"20\" r=\"2.4\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/></g>"],["cy_ct_hashtag","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path opacity=\"0.75\" d=\"M15.5 7 L12.5 33 M26.5 7 L23.5 33 M7 16 H33 M6 25 H32\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"2.4\"/><path d=\"M14.5 7 L11.5 33 M25.5 7 L22.5 33 M7 15 H33 M6 24 H32\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/></g>"],["cy_ct_comment","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 9 H32 Q34 9 34 11 V24 Q34 26 32 26 H20 L13 33 V26 H8 Q6 26 6 24 V11 Q6 9 8 9 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"14\" cy=\"18\" r=\"1.7\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"18\" r=\"1.7\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"26\" cy=\"18\" r=\"1.7\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/></g>"],["cy_ct_megaphone","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"7,16 7,24 14,24 30,32 30,8 14,16\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/><rect x=\"11\" y=\"24\" width=\"4\" height=\"8\" rx=\"1.5\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><path d=\"M33 15 Q36.5 20 33 25\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/></g>"],["cy_ct_play","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"13\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><polygon points=\"16.5,13.5 16.5,26.5 28,20\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\" stroke-linejoin=\"round\"/></g>"],["cy_ct_trend","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"6\" y1=\"7\" x2=\"6\" y2=\"33\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"6\" y1=\"33\" x2=\"34\" y2=\"33\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><path d=\"M9 28 L15 20 L21 24 L32 11\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"2.4\"/><path d=\"M27 10.5 H32.5 V16\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"2.4\"/></g>"]],"products":[["cy_p_apple","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 12 C15 8 7 11 8 20 C9 28 14 34 20 31 C26 34 31 28 32 20 C33 11 25 8 20 12 Z\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><line x1=\"20\" y1=\"12\" x2=\"21\" y2=\"6\" stroke=\"#00ff9d\" stroke-width=\"2\"/><path d=\"M21 9 Q26 5 29 8 Q25 11 21 9 Z\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><path d=\"M12 18 Q12.5 14.5 15.5 13.5\" fill=\"none\" stroke=\"#e6f7ff\" stroke-width=\"1.4\"/></g>"],["cy_p_banana","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 11 C8 25 17 34 32 30 L32.5 25.5 C23 27 16.5 21 14.5 11 Z\" fill=\"#3a3300\" stroke=\"#ffd166\" stroke-width=\"1.7\"/><line x1=\"9\" y1=\"11\" x2=\"14.5\" y2=\"11\" stroke=\"#b88a00\" stroke-width=\"2.6\"/><path d=\"M13 15 Q14 22 22 26\" fill=\"none\" stroke=\"#e6f7ff\" stroke-width=\"1.2\"/></g>"],["cy_p_orange","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"22\" r=\"11\" fill=\"#3a1600\" stroke=\"#ff8a3d\" stroke-width=\"1.7\"/><path d=\"M20 11 Q24 6 29 8 Q25 13 20 11 Z\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><circle cx=\"16\" cy=\"19\" r=\"0.9\" fill=\"#ff8a3d\" stroke=\"#ff8a3d\" stroke-width=\"0\"/><circle cx=\"23\" cy=\"18\" r=\"0.9\" fill=\"#ff8a3d\" stroke=\"#ff8a3d\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"25\" r=\"0.9\" fill=\"#ff8a3d\" stroke=\"#ff8a3d\" stroke-width=\"0\"/><circle cx=\"26\" cy=\"24\" r=\"0.9\" fill=\"#ff8a3d\" stroke=\"#ff8a3d\" stroke-width=\"0\"/><path d=\"M13 26 Q20 31 27 26\" fill=\"none\" stroke=\"#ff8a3d\" stroke-width=\"1.2\"/></g>"],["cy_p_strawberry","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 34 C11 29 8 20 10 15 Q20 11 30 15 C32 20 29 29 20 34 Z\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><path d=\"M13 14 L16 8.5 L20 12.5 L24 8.5 L27 14 Z\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"1\"/><circle cx=\"16\" cy=\"20\" r=\"0.9\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><circle cx=\"22\" cy=\"19\" r=\"0.9\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><circle cx=\"19\" cy=\"26\" r=\"0.9\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><circle cx=\"25\" cy=\"25\" r=\"0.9\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><circle cx=\"14\" cy=\"24\" r=\"0.9\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"22\" r=\"0.9\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/></g>"],["cy_p_watermelon","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 14 H34 A14 14 0 0 1 6 14 Z\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><path d=\"M6 14 A14 14 0 0 0 34 14\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"2.6\"/><ellipse cx=\"13\" cy=\"19\" rx=\"1\" ry=\"1.6\" fill=\"#e6f7ff\" stroke=\"#e6f7ff\" stroke-width=\"0\"/><ellipse cx=\"20\" cy=\"22\" rx=\"1\" ry=\"1.6\" fill=\"#e6f7ff\" stroke=\"#e6f7ff\" stroke-width=\"0\"/><ellipse cx=\"27\" cy=\"19\" rx=\"1\" ry=\"1.6\" fill=\"#e6f7ff\" stroke=\"#e6f7ff\" stroke-width=\"0\"/><ellipse cx=\"17\" cy=\"25\" rx=\"1\" ry=\"1.6\" fill=\"#e6f7ff\" stroke=\"#e6f7ff\" stroke-width=\"0\"/><ellipse cx=\"24\" cy=\"26\" rx=\"1\" ry=\"1.6\" fill=\"#e6f7ff\" stroke=\"#e6f7ff\" stroke-width=\"0\"/></g>"],["cy_p_lemon","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"20\" cy=\"20\" rx=\"13\" ry=\"9.5\" fill=\"#3a3300\" stroke=\"#ffd166\" stroke-width=\"1.7\"/><circle cx=\"6.5\" cy=\"20\" r=\"1.6\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><circle cx=\"33.5\" cy=\"20\" r=\"1.6\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><path d=\"M20 10.5 Q24 5 28 6 Q25 10.5 20 10.5 Z\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><line x1=\"20\" y1=\"13\" x2=\"20\" y2=\"27\" stroke=\"#ffd166\" stroke-width=\"0.9\"/><path d=\"M12 20 Q20 16 28 20\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"0.9\"/></g>"],["cy_p_grapes","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"14\" cy=\"15\" r=\"3.5\" fill=\"#2a1060\" stroke=\"#e879f9\" stroke-width=\"1.3\"/><circle cx=\"20\" cy=\"15\" r=\"3.5\" fill=\"#2a1060\" stroke=\"#e879f9\" stroke-width=\"1.3\"/><circle cx=\"26\" cy=\"15\" r=\"3.5\" fill=\"#2a1060\" stroke=\"#e879f9\" stroke-width=\"1.3\"/><circle cx=\"16.5\" cy=\"21.5\" r=\"3.5\" fill=\"#2a1060\" stroke=\"#e879f9\" stroke-width=\"1.3\"/><circle cx=\"23.5\" cy=\"21.5\" r=\"3.5\" fill=\"#2a1060\" stroke=\"#e879f9\" stroke-width=\"1.3\"/><circle cx=\"20\" cy=\"28\" r=\"3.5\" fill=\"#2a1060\" stroke=\"#e879f9\" stroke-width=\"1.3\"/><line x1=\"20\" y1=\"10\" x2=\"22\" y2=\"5.5\" stroke=\"#00ff9d\" stroke-width=\"2\"/><path d=\"M22 7.5 Q28 4 31 7 Q27 10 22 7.5 Z\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/></g>"],["cy_p_cherries","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"13\" cy=\"27\" r=\"5.6\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><circle cx=\"27\" cy=\"25\" r=\"5.6\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><path d=\"M13 21.5 Q15 11 23 6 M27 19.5 Q26 11 23 6\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"1.6\"/><path d=\"M23 6 Q29 3 32 7 Q28 10 23 6 Z\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><circle cx=\"11\" cy=\"25\" r=\"1\" fill=\"#e6f7ff\" stroke=\"#e6f7ff\" stroke-width=\"0\"/><circle cx=\"25\" cy=\"23\" r=\"1\" fill=\"#e6f7ff\" stroke=\"#e6f7ff\" stroke-width=\"0\"/></g>"],["cy_p_pear","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 8 C23 8 23 12 24 14 C30 17 31 25 27 30 C24 34 16 34 13 30 C9 25 10 17 16 14 C17 12 17 8 20 8 Z\" fill=\"#0a3a1f\" stroke=\"#00ff9d\" stroke-width=\"1.7\"/><line x1=\"20\" y1=\"8\" x2=\"22\" y2=\"4.5\" stroke=\"#ffd166\" stroke-width=\"1.8\"/><path d=\"M14 22 Q14 19 16 17.5\" fill=\"none\" stroke=\"#e6f7ff\" stroke-width=\"1.3\"/></g>"],["cy_p_avocado","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5 C25 5 26 12 29 16 C33 21 31 31 24 33 C17 35 9 32 9 25 C9 19 15 16 16 11 C17 7 18 5 20 5 Z\" fill=\"#0a3a1f\" stroke=\"#00ff9d\" stroke-width=\"1.7\"/><path d=\"M20 12 C23 12 24 17 26 19.5 C29 23 27 28 22 29 C17 30 13 27 13 23.5 C13 20 17 18 17.5 15 C18 13 19 12 20 12 Z\" fill=\"#3a3300\" stroke=\"#ffd166\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"24\" r=\"3.4\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/></g>"],["cy_p_energycan","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"12\" y=\"8\" width=\"16\" height=\"26\" rx=\"3\" fill=\"#0d2a30\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><rect x=\"13\" y=\"5.5\" width=\"14\" height=\"3.5\" rx=\"1.5\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><polygon points=\"21.5,13 16,22 20,22 18.5,30 25,19 21,19\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\" stroke-linejoin=\"round\"/><line x1=\"12\" y1=\"13\" x2=\"28\" y2=\"13\" stroke=\"#00f0ff\" stroke-width=\"1\"/></g>"],["cy_p_soda","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M17 6 H23 V11 C23 14 27 15 27 20 V33 Q27 35 25 35 H15 Q13 35 13 33 V20 C13 15 17 14 17 11 Z\" fill=\"#2a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><rect x=\"16.5\" y=\"3.5\" width=\"7\" height=\"3\" rx=\"1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><rect x=\"13\" y=\"22\" width=\"14\" height=\"8\" rx=\"0\" fill=\"#0b3a44\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><circle cx=\"18\" cy=\"17\" r=\"1\" fill=\"#e6f7ff\" stroke=\"#e6f7ff\" stroke-width=\"0\"/></g>"],["cy_p_bottle","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M18 4 H22 V13 C22 16 26 17 26 21 V33 Q26 35 24 35 H16 Q14 35 14 33 V21 C14 17 18 16 18 13 Z\" fill=\"#0a3a1f\" stroke=\"#00ff9d\" stroke-width=\"1.7\"/><rect x=\"14.5\" y=\"22\" width=\"11\" height=\"9\" rx=\"0\" fill=\"#1d1140\" stroke=\"#ffd166\" stroke-width=\"1.1\"/><line x1=\"17\" y1=\"26.5\" x2=\"23\" y2=\"26.5\" stroke=\"#ffd166\" stroke-width=\"1.2\"/></g>"],["cy_p_juice","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"12\" y=\"14\" width=\"16\" height=\"20\" rx=\"1.5\" fill=\"#3a1600\" stroke=\"#ff8a3d\" stroke-width=\"1.7\"/><polygon points=\"12,14 16,8 24,8 28,14\" fill=\"#1d1140\" stroke=\"#ff8a3d\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><line x1=\"20\" y1=\"8\" x2=\"22\" y2=\"3.5\" stroke=\"#00f0ff\" stroke-width=\"2\"/><circle cx=\"20\" cy=\"24\" r=\"4.2\" fill=\"#ff8a3d\" stroke=\"#ff8a3d\" stroke-width=\"0\"/><path d=\"M20 16 L22 13\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"1.6\"/></g>"],["cy_p_milk","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"12\" y=\"14\" width=\"16\" height=\"20\" rx=\"1.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><polygon points=\"12,14 16,8 24,8 28,14\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><line x1=\"16\" y1=\"8\" x2=\"24\" y2=\"8\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><path d=\"M20 19 C23 23 24 25 22.5 27 C21 28.5 19 28.5 17.5 27 C16 25 17 23 20 19 Z\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/></g>"],["cy_p_bread","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 20 C8 13 14 10 20 10 C26 10 32 13 32 20 C32 22 31 23 30 23 V31 Q30 33 28 33 H12 Q10 33 10 31 V23 C9 23 8 22 8 20 Z\" fill=\"#3a2000\" stroke=\"#ff8a3d\" stroke-width=\"1.7\"/><line x1=\"15\" y1=\"14\" x2=\"17\" y2=\"19\" stroke=\"#ff8a3d\" stroke-width=\"1.4\"/><line x1=\"20\" y1=\"13\" x2=\"22\" y2=\"18\" stroke=\"#ff8a3d\" stroke-width=\"1.4\"/><line x1=\"25\" y1=\"14\" x2=\"27\" y2=\"19\" stroke=\"#ff8a3d\" stroke-width=\"1.4\"/></g>"],["cy_p_baguette","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><g transform=\"rotate(-35 20 20)\"><rect x=\"4\" y=\"15\" width=\"32\" height=\"10\" rx=\"5\" fill=\"#3a2000\" stroke=\"#ff8a3d\" stroke-width=\"1.7\"/><line x1=\"11\" y1=\"15.5\" x2=\"13\" y2=\"24.5\" stroke=\"#ff8a3d\" stroke-width=\"1.3\"/><line x1=\"18\" y1=\"15.5\" x2=\"20\" y2=\"24.5\" stroke=\"#ff8a3d\" stroke-width=\"1.3\"/><line x1=\"25\" y1=\"15.5\" x2=\"27\" y2=\"24.5\" stroke=\"#ff8a3d\" stroke-width=\"1.3\"/></g></g>"],["cy_p_cheese","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 16 L34 22 V32 H6 Z\" fill=\"#3a3300\" stroke=\"#ffd166\" stroke-width=\"1.7\"/><polygon points=\"6,16 34,22 28,14\" fill=\"#1d1140\" stroke=\"#ffd166\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><circle cx=\"12\" cy=\"25\" r=\"2.2\" fill=\"#120a2a\" stroke=\"#ffd166\" stroke-width=\"1.1\"/><circle cx=\"22\" cy=\"28\" r=\"1.8\" fill=\"#120a2a\" stroke=\"#ffd166\" stroke-width=\"1.1\"/><circle cx=\"28\" cy=\"26\" r=\"1.2\" fill=\"#120a2a\" stroke=\"#ffd166\" stroke-width=\"1.1\"/></g>"],["cy_p_egg","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"20\" cy=\"21\" rx=\"9\" ry=\"11.5\" fill=\"#1d1140\" stroke=\"#e6f7ff\" stroke-width=\"1.7\"/><path d=\"M14 17 Q15 13 18 12\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/></g>"],["cy_p_burger","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 17 C7 8 33 8 33 17 Z\" fill=\"#3a2000\" stroke=\"#ff8a3d\" stroke-width=\"1.6\"/><circle cx=\"14\" cy=\"13\" r=\"0.9\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"11.5\" r=\"0.9\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><circle cx=\"26\" cy=\"13\" r=\"0.9\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><path d=\"M6 19 Q9 22 12 19 Q15 22 18 19 Q21 22 24 19 Q27 22 30 19 Q32 22 34 19\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"2.2\"/><rect x=\"7\" y=\"22.5\" width=\"26\" height=\"4\" rx=\"2\" fill=\"#2a0a10\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><path d=\"M7 28.5 H33 Q33 33.5 28 33.5 H12 Q7 33.5 7 28.5 Z\" fill=\"#3a2000\" stroke=\"#ff8a3d\" stroke-width=\"1.6\"/></g>"],["cy_p_pizza","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"8,9 32,9 20,34\" fill=\"#3a2000\" stroke=\"#ff8a3d\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/><line x1=\"7\" y1=\"9\" x2=\"33\" y2=\"9\" stroke=\"#ff8a3d\" stroke-width=\"3.2\"/><circle cx=\"16\" cy=\"14.5\" r=\"2.4\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"24\" cy=\"14.5\" r=\"2.4\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"23\" r=\"2.4\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><path d=\"M15 19 Q17 20 19 19\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"1.2\"/></g>"],["cy_p_sushi","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"21\" r=\"11\" fill=\"#0f1d1f\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"21\" r=\"8\" fill=\"#e6f7ff\" stroke=\"#e6f7ff\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"21\" r=\"4.2\" fill=\"#ff8a3d\" stroke=\"#ff8a3d\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"21\" r=\"1.4\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/></g>"],["cy_p_donut","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"12.5\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><circle cx=\"20\" cy=\"20\" r=\"4.2\" fill=\"#1d1140\" stroke=\"#ff2a85\" stroke-width=\"1.5\"/><line x1=\"13.5\" y1=\"14.5\" x2=\"15.7\" y2=\"15.7\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><line x1=\"24\" y1=\"11.5\" x2=\"26.2\" y2=\"12.7\" stroke=\"#00ff9d\" stroke-width=\"1.7\"/><line x1=\"28.5\" y1=\"20\" x2=\"30.7\" y2=\"21.2\" stroke=\"#ffd166\" stroke-width=\"1.7\"/><line x1=\"12\" y1=\"24\" x2=\"14.2\" y2=\"25.2\" stroke=\"#ffd166\" stroke-width=\"1.7\"/><line x1=\"20.5\" y1=\"30\" x2=\"22.7\" y2=\"31.2\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/></g>"],["cy_p_coffee","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"11,13 29,13 27,33 13,33\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><rect x=\"9\" y=\"9\" width=\"22\" height=\"4\" rx=\"1.5\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><polygon points=\"11.8,19 28.2,19 27.6,26 12.4,26\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\" stroke-linejoin=\"round\"/><path d=\"M17 6.6 Q15.2 5 17 3.4\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/></g>"],["cy_p_tomato","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"22\" r=\"11.5\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><polygon points=\"20,14 15,10 18,15 12.5,16 18.5,18 20,14 21.5,18 27.5,16 22,15 25,10\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"1\" stroke-linejoin=\"round\"/><path d=\"M13 24 Q14 28 18 30\" fill=\"none\" stroke=\"#e6f7ff\" stroke-width=\"1.3\"/></g>"],["cy_p_carrot","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"26,10 33,17 11,34\" fill=\"#3a1600\" stroke=\"#ff8a3d\" stroke-width=\"1.7\" stroke-linejoin=\"round\"/><path d=\"M26 10 Q24 4 29 5 M26 10 Q30 4 33 8 M26 10 Q23 8 22 4\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"2\"/><line x1=\"21\" y1=\"19\" x2=\"24.5\" y2=\"22\" stroke=\"#ff8a3d\" stroke-width=\"1.1\"/><line x1=\"16\" y1=\"25\" x2=\"19.5\" y2=\"28\" stroke=\"#ff8a3d\" stroke-width=\"1.1\"/></g>"],["cy_p_corn","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><g transform=\"rotate(35 20 20)\"><ellipse cx=\"20\" cy=\"18\" rx=\"6.5\" ry=\"14\" fill=\"#3a3300\" stroke=\"#ffd166\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"5\" x2=\"20\" y2=\"31\" stroke=\"#ffd166\" stroke-width=\"1\"/><line x1=\"16.3\" y1=\"8\" x2=\"16.3\" y2=\"28\" stroke=\"#ffd166\" stroke-width=\"1\"/><line x1=\"23.7\" y1=\"8\" x2=\"23.7\" y2=\"28\" stroke=\"#ffd166\" stroke-width=\"1\"/><line x1=\"14\" y1=\"14\" x2=\"26\" y2=\"14\" stroke=\"#ffd166\" stroke-width=\"1\"/><line x1=\"14\" y1=\"20\" x2=\"26\" y2=\"20\" stroke=\"#ffd166\" stroke-width=\"1\"/></g><polygon points=\"22,37 11,28 19,29.5\" fill=\"#0a3a1f\" stroke=\"#00ff9d\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><polygon points=\"22,37 29,27 21,29.5\" fill=\"#0a3a1f\" stroke=\"#00ff9d\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/></g>"],["cy_p_broccoli","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M16 23 L17 34 H23 L24 23 Z\" fill=\"#0a3a1f\" stroke=\"#00ff9d\" stroke-width=\"1.5\"/><circle cx=\"12.5\" cy=\"17\" r=\"5\" fill=\"#0a3a1f\" stroke=\"#00ff9d\" stroke-width=\"1.5\"/><circle cx=\"27.5\" cy=\"17\" r=\"5\" fill=\"#0a3a1f\" stroke=\"#00ff9d\" stroke-width=\"1.5\"/><circle cx=\"20\" cy=\"12.5\" r=\"6\" fill=\"#0a3a1f\" stroke=\"#00ff9d\" stroke-width=\"1.5\"/><circle cx=\"20\" cy=\"19.5\" r=\"5.5\" fill=\"#0a3a1f\" stroke=\"#00ff9d\" stroke-width=\"1.5\"/></g>"],["cy_p_icecream","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"13,19 27,19 20,35\" fill=\"#3a2000\" stroke=\"#ff8a3d\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><line x1=\"15.5\" y1=\"23\" x2=\"22.5\" y2=\"31\" stroke=\"#ff8a3d\" stroke-width=\"1\"/><line x1=\"24.5\" y1=\"23\" x2=\"17.5\" y2=\"31\" stroke=\"#ff8a3d\" stroke-width=\"1\"/><circle cx=\"20\" cy=\"14\" r=\"8\" fill=\"#3a0a40\" stroke=\"#e879f9\" stroke-width=\"1.7\"/><circle cx=\"20\" cy=\"6.5\" r=\"2.2\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><path d=\"M13 19 Q14 22 16 19 Q18 23 20 19\" fill=\"none\" stroke=\"#e879f9\" stroke-width=\"1.3\"/></g>"],["cy_p_cookie","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"12.5\" fill=\"#3a2000\" stroke=\"#ff8a3d\" stroke-width=\"1.7\"/><circle cx=\"15\" cy=\"16\" r=\"2\" fill=\"#12070a\" stroke=\"#12070a\" stroke-width=\"0\"/><circle cx=\"24.5\" cy=\"15\" r=\"2\" fill=\"#12070a\" stroke=\"#12070a\" stroke-width=\"0\"/><circle cx=\"16\" cy=\"25\" r=\"2\" fill=\"#12070a\" stroke=\"#12070a\" stroke-width=\"0\"/><circle cx=\"25\" cy=\"24\" r=\"2\" fill=\"#12070a\" stroke=\"#12070a\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"20\" r=\"2\" fill=\"#12070a\" stroke=\"#12070a\" stroke-width=\"0\"/></g>"]],"clothes":[["cy_w_tshirt","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 7 L7 11 L10.5 17 L13.5 15.5 V33 H26.5 V15.5 L29.5 17 L33 11 L27 7 Q24 11 20 11 Q16 11 13 7 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"13.5\" y1=\"22\" x2=\"26.5\" y2=\"22\" stroke=\"#ff2a85\" stroke-width=\"2.2\"/><path d=\"M16 7 Q20 12 24 7\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_w_hoodie","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 9 Q14 6 20 6 Q26 6 28 9 L34 25 L29 27 L28 21 V33 H12 V21 L11 27 L6 25 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M14 8.5 Q20 17 26 8.5\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><line x1=\"18\" y1=\"14\" x2=\"18\" y2=\"20\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><line x1=\"22\" y1=\"14\" x2=\"22\" y2=\"20\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><path d=\"M15 27 H25 L26 33 H14 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/></g>"],["cy_w_jacket","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 7 L7 11 L6 27 L10 28 L11 33 H29 L30 28 L34 27 L33 11 L27 7 Q24 10 20 10 Q16 10 13 7 Z\" fill=\"#120a2a\" stroke=\"#e879f9\" stroke-width=\"1.7\"/><line x1=\"20\" y1=\"10\" x2=\"20\" y2=\"33\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"6.3\" y1=\"25\" x2=\"10\" y2=\"26\" stroke=\"#ff2a85\" stroke-width=\"2.6\"/><line x1=\"34\" y1=\"25\" x2=\"30\" y2=\"26\" stroke=\"#ff2a85\" stroke-width=\"2.6\"/><line x1=\"11\" y1=\"30\" x2=\"29\" y2=\"30\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/></g>"],["cy_w_jeans","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11 6 H29 L31 34 H21.5 L20 16 L18.5 34 H9 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"11\" y1=\"10\" x2=\"29\" y2=\"10\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"20\" y1=\"10\" x2=\"20\" y2=\"16\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><path d=\"M12 12 Q13 17 17 17\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.3\"/><path d=\"M28 12 Q27 17 23 17\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.3\"/></g>"],["cy_w_shorts","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 9 H30 L33 28 H22 L20 19 L18 28 H7 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"10\" y1=\"13\" x2=\"30\" y2=\"13\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><line x1=\"20\" y1=\"13\" x2=\"20\" y2=\"19\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_w_sneaker","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 25 L5 17 Q12 17 14 20 Q17 24 23 24 L32 24 Q35 24 35 28 V30 H5 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"5\" y1=\"30.5\" x2=\"35\" y2=\"30.5\" stroke=\"#ff2a85\" stroke-width=\"2.6\"/><line x1=\"15\" y1=\"20\" x2=\"18\" y2=\"22\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"18\" y1=\"18.5\" x2=\"21\" y2=\"21\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><path d=\"M27 24 Q30 25 32 28\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_w_boot","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 6 H23 V20 Q23 22 27 23 L31 24 Q34 25 34 29 V32 H12 Z\" fill=\"#120a2a\" stroke=\"#e879f9\" stroke-width=\"1.7\"/><line x1=\"12\" y1=\"32.5\" x2=\"34\" y2=\"32.5\" stroke=\"#00f0ff\" stroke-width=\"2.6\"/><line x1=\"12\" y1=\"12\" x2=\"23\" y2=\"12\" stroke=\"#ff2a85\" stroke-width=\"2\"/><line x1=\"12\" y1=\"17\" x2=\"23\" y2=\"17\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/></g>"],["cy_w_cap","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 24 C7 13 13 9 20 9 C27 9 33 13 33 24 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M30 23 H37 Q35 28 28 27 Z\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"9\" r=\"1.5\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><path d=\"M20 9 Q16 16 17 24\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_w_beanie","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 27 C8 15 13 10 20 10 C27 10 32 15 32 27 Z\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><rect x=\"7\" y=\"26\" width=\"26\" height=\"6\" rx=\"2.5\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><circle cx=\"20\" cy=\"8\" r=\"3.6\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><line x1=\"14\" y1=\"13\" x2=\"13.5\" y2=\"26\" stroke=\"#ff2a85\" stroke-width=\"1\"/><line x1=\"20\" y1=\"11\" x2=\"20\" y2=\"26\" stroke=\"#ff2a85\" stroke-width=\"1\"/><line x1=\"26\" y1=\"13\" x2=\"26.5\" y2=\"26\" stroke=\"#ff2a85\" stroke-width=\"1\"/></g>"],["cy_w_scarf","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 14 C8 9 32 9 32 14 V20 C32 23 8 23 8 20 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><polygon points=\"22,21 30,21 31,34 23,34\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><line x1=\"23\" y1=\"26\" x2=\"30.5\" y2=\"26\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"23\" y1=\"30\" x2=\"30.8\" y2=\"30\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"10\" y1=\"16\" x2=\"30\" y2=\"16\" stroke=\"#ff2a85\" stroke-width=\"1.3\"/></g>"],["cy_w_gloves","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 32 V17 Q12 10 20 10 Q28 10 28 17 V32 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M28 22 Q34 20 34 25 Q34 29 28 28\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"11\" y=\"30\" width=\"18\" height=\"5\" rx=\"2\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"1.2\"/><line x1=\"16\" y1=\"14\" x2=\"16\" y2=\"22\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_w_socks","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 5 H24 V21 L32 27 Q35 30 32 33 Q30 35 27 33 L15 25 Q14 24 14 22 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"14\" y=\"5\" width=\"10\" height=\"5\" rx=\"1\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><line x1=\"14\" y1=\"14\" x2=\"24\" y2=\"14\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"14\" y1=\"17.5\" x2=\"24\" y2=\"17.5\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/></g>"],["cy_w_dress","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 6 L17 6 L20 11 L23 6 L25 6 L26 16 L33 34 H7 L14 16 Z\" fill=\"#120a2a\" stroke=\"#e879f9\" stroke-width=\"1.7\"/><line x1=\"14\" y1=\"16\" x2=\"26\" y2=\"16\" stroke=\"#ff2a85\" stroke-width=\"2\"/><path d=\"M8.5 31 Q13 28 17 31 T26 31 T31.5 31\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/></g>"],["cy_w_backpack","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"9\" width=\"20\" height=\"25\" rx=\"6\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M16 9 Q16 4 20 4 Q24 4 24 9\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"14\" y=\"22\" width=\"12\" height=\"9\" rx=\"3\" fill=\"#1d1140\" stroke=\"#ff2a85\" stroke-width=\"1.5\"/><line x1=\"14\" y1=\"22\" x2=\"26\" y2=\"22\" stroke=\"#ff2a85\" stroke-width=\"1.2\"/><line x1=\"10\" y1=\"17\" x2=\"30\" y2=\"17\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_w_handbag","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"8,16 32,16 30,33 10,33\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M14 16 Q14 7 20 7 Q26 7 26 16\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"2\"/><rect x=\"17.5\" y=\"19\" width=\"5\" height=\"4\" rx=\"1\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><line x1=\"9\" y1=\"22\" x2=\"31\" y2=\"22\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_w_sunglasses","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 16 H17 Q18 26 12 27 Q6 27 5 16 Z\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><path d=\"M23 16 H35 Q34 27 28 27 Q22 26 23 16 Z\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><path d=\"M17 17 Q20 14 23 17\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.8\"/><line x1=\"8\" y1=\"19\" x2=\"10\" y2=\"18\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><line x1=\"26\" y1=\"19\" x2=\"28\" y2=\"18\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/></g>"]],"tech":[["cy_t_phone","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"12\" y=\"5\" width=\"16\" height=\"30\" rx=\"4\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"14.5\" y=\"9\" width=\"11\" height=\"19\" rx=\"1.5\" fill=\"#0b3a44\" stroke=\"none\" stroke-width=\"0\"/><line x1=\"18\" y1=\"7\" x2=\"22\" y2=\"7\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"31.5\" r=\"1.3\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><line x1=\"16\" y1=\"14\" x2=\"24\" y2=\"14\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><line x1=\"16\" y1=\"18\" x2=\"22\" y2=\"18\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"24\" r=\"2.2\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/></g>"],["cy_t_tablet","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"9\" width=\"28\" height=\"22\" rx=\"3.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"9\" y=\"12\" width=\"22\" height=\"16\" rx=\"1.5\" fill=\"#0b3a44\" stroke=\"none\" stroke-width=\"0\"/><path d=\"M12 22 Q16 15 20 20 T28 17\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><circle cx=\"33\" cy=\"20\" r=\"0.9\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/></g>"],["cy_t_monitor","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"7\" width=\"30\" height=\"20\" rx=\"2.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"8\" y=\"10\" width=\"24\" height=\"14\" rx=\"1\" fill=\"#0b3a44\" stroke=\"none\" stroke-width=\"0\"/><path d=\"M9 21 L14 15 L18 19 L24 12 L31 20\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><polygon points=\"17,27 23,27 25,33 15,33\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><line x1=\"12\" y1=\"34\" x2=\"28\" y2=\"34\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/></g>"],["cy_t_keyboard","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"11\" width=\"32\" height=\"19\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"7\" y=\"15\" width=\"3.4\" height=\"3.2\" rx=\"0.8\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"11.5\" y=\"15\" width=\"3.4\" height=\"3.2\" rx=\"0.8\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"16\" y=\"15\" width=\"3.4\" height=\"3.2\" rx=\"0.8\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"20.5\" y=\"15\" width=\"3.4\" height=\"3.2\" rx=\"0.8\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"25\" y=\"15\" width=\"3.4\" height=\"3.2\" rx=\"0.8\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"29.5\" y=\"15\" width=\"3.4\" height=\"3.2\" rx=\"0.8\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"7\" y=\"19.6\" width=\"3.4\" height=\"3.2\" rx=\"0.8\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"11.5\" y=\"19.6\" width=\"3.4\" height=\"3.2\" rx=\"0.8\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"16\" y=\"19.6\" width=\"3.4\" height=\"3.2\" rx=\"0.8\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"20.5\" y=\"19.6\" width=\"3.4\" height=\"3.2\" rx=\"0.8\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"25\" y=\"19.6\" width=\"3.4\" height=\"3.2\" rx=\"0.8\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"29.5\" y=\"19.6\" width=\"3.4\" height=\"3.2\" rx=\"0.8\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"11\" y=\"24\" width=\"18\" height=\"3.2\" rx=\"1\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/></g>"],["cy_t_mouse","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5 C27 5 30 10 30 17 V23 C30 30 26 35 20 35 C14 35 10 30 10 23 V17 C10 10 13 5 20 5 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"5\" x2=\"20\" y2=\"17\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><line x1=\"10\" y1=\"17\" x2=\"30\" y2=\"17\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><rect x=\"18.3\" y=\"8.5\" width=\"3.4\" height=\"5.5\" rx=\"1.7\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/></g>"],["cy_t_earbuds","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"19\" width=\"22\" height=\"15\" rx=\"6\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"9\" y1=\"25\" x2=\"31\" y2=\"25\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"29.5\" r=\"1.3\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><path d=\"M13 18 Q10 7 15 7 Q19 7 16.5 12.5 L16 18 Z\" fill=\"#1d1140\" stroke=\"#ff2a85\" stroke-width=\"1.5\"/><path d=\"M27 18 Q30 7 25 7 Q21 7 23.5 12.5 L24 18 Z\" fill=\"#1d1140\" stroke=\"#ff2a85\" stroke-width=\"1.5\"/></g>"],["cy_t_smartwatch","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"14\" y=\"4\" width=\"12\" height=\"9\" rx=\"2\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><rect x=\"14\" y=\"27\" width=\"12\" height=\"9\" rx=\"2\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><rect x=\"10\" y=\"11\" width=\"20\" height=\"18\" rx=\"5\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><line x1=\"20\" y1=\"20\" x2=\"20\" y2=\"15\" stroke=\"#00f0ff\" stroke-width=\"1.8\"/><line x1=\"20\" y1=\"20\" x2=\"24\" y2=\"22\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"30\" y1=\"17\" x2=\"32.5\" y2=\"17\" stroke=\"#ff2a85\" stroke-width=\"2\"/></g>"],["cy_t_vr","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 15 Q5 12 8 12 H32 Q35 12 35 15 V24 Q35 27 32 27 H26 Q24 27 23 24.5 Q20 21 17 24.5 Q16 27 14 27 H8 Q5 27 5 24 Z\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"12.5\" cy=\"19\" r=\"3.3\" fill=\"#0b3a44\" stroke=\"#ff2a85\" stroke-width=\"1.3\"/><circle cx=\"27.5\" cy=\"19\" r=\"3.3\" fill=\"#0b3a44\" stroke=\"#ff2a85\" stroke-width=\"1.3\"/><line x1=\"9\" y1=\"15\" x2=\"31\" y2=\"15\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_t_tv","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"8\" width=\"30\" height=\"20\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"8\" y=\"11\" width=\"4\" height=\"14\" rx=\"0\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"12.6\" y=\"11\" width=\"4\" height=\"14\" rx=\"0\" fill=\"#ff2a85\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"17.2\" y=\"11\" width=\"4\" height=\"14\" rx=\"0\" fill=\"#00ff9d\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"21.8\" y=\"11\" width=\"4\" height=\"14\" rx=\"0\" fill=\"#ffd166\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"26.4\" y=\"11\" width=\"4\" height=\"14\" rx=\"0\" fill=\"#e879f9\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"31\" y=\"11\" width=\"4\" height=\"14\" rx=\"0\" fill=\"#b388ff\" stroke=\"none\" stroke-width=\"0\"/><path d=\"M15 8 L11 3.5 M25 8 L29 3.5\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"12\" y1=\"32\" x2=\"28\" y2=\"32\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/></g>"],["cy_t_speaker","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"5\" width=\"20\" height=\"30\" rx=\"4\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"12\" r=\"3.2\" fill=\"#1d1140\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"24\" r=\"7\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><circle cx=\"20\" cy=\"24\" r=\"3\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><path d=\"M34 17 Q37 21 34 25\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/></g>"],["cy_t_router","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"23\" width=\"28\" height=\"10\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"12\" y1=\"23\" x2=\"9\" y2=\"9\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/><line x1=\"28\" y1=\"23\" x2=\"31\" y2=\"9\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/><circle cx=\"12\" cy=\"28\" r=\"1.2\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><circle cx=\"16\" cy=\"28\" r=\"1.2\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"28\" r=\"1.2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><path d=\"M16 15 Q20 11 24 15\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><path d=\"M17.5 19 Q20 16.5 22.5 19\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/></g>"],["cy_t_powerbank","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"12\" width=\"26\" height=\"18\" rx=\"4\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><polygon points=\"21.5,14.5 15,22 19,22 17.5,27.5 25,19 21,19\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\" stroke-linejoin=\"round\"/><line x1=\"33\" y1=\"18\" x2=\"36\" y2=\"18\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/><path d=\"M33 25 Q36.5 25 36.5 31\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/></g>"],["cy_t_charger","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"13\" width=\"18\" height=\"13\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"16\" y1=\"13\" x2=\"16\" y2=\"8\" stroke=\"#00f0ff\" stroke-width=\"2.4\"/><line x1=\"24\" y1=\"13\" x2=\"24\" y2=\"8\" stroke=\"#00f0ff\" stroke-width=\"2.4\"/><circle cx=\"20\" cy=\"19.5\" r=\"2.2\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><path d=\"M20 26 V30 Q20 36 29 34\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"2\"/></g>"],["cy_t_usb","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"13\" y=\"15\" width=\"14\" height=\"19\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"16\" y=\"7\" width=\"8\" height=\"8\" rx=\"1\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><circle cx=\"18.5\" cy=\"10.5\" r=\"1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"21.5\" cy=\"10.5\" r=\"1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"27\" r=\"1.8\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/></g>"],["cy_t_console","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"14\" width=\"30\" height=\"14\" rx=\"4\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"10\" y1=\"19\" x2=\"30\" y2=\"19\" stroke=\"#ff2a85\" stroke-width=\"2.2\"/><circle cx=\"29\" cy=\"24\" r=\"1.5\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"12\" cy=\"24\" r=\"1.3\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><line x1=\"8\" y1=\"31\" x2=\"8\" y2=\"34\" stroke=\"#00f0ff\" stroke-width=\"2\"/><line x1=\"32\" y1=\"31\" x2=\"32\" y2=\"34\" stroke=\"#00f0ff\" stroke-width=\"2\"/></g>"],["cy_t_ebook","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"5\" width=\"20\" height=\"30\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"13\" y=\"8\" width=\"14\" height=\"22\" rx=\"1\" fill=\"#0b3a44\" stroke=\"none\" stroke-width=\"0\"/><line x1=\"15\" y1=\"12\" x2=\"25\" y2=\"12\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"15\" y1=\"16\" x2=\"25\" y2=\"16\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"15\" y1=\"20\" x2=\"22\" y2=\"20\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"15\" y1=\"24\" x2=\"24\" y2=\"24\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"18\" y1=\"32.5\" x2=\"22\" y2=\"32.5\" stroke=\"#ff2a85\" stroke-width=\"2\"/></g>"],["cy_t_webcam","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"15\" r=\"9\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"15\" r=\"5.2\" fill=\"#0b3a44\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"15\" r=\"2\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><path d=\"M20 24 V33 M13 34 H27\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/><circle cx=\"20\" cy=\"8.3\" r=\"0.9\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/></g>"]],"office":[["cy_o_folder","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 12 Q6 10 8 10 H16 L19 13 H32 Q34 13 34 15 V30 Q34 32 32 32 H8 Q6 32 6 30 Z\" fill=\"#120a2a\" stroke=\"#ffd166\" stroke-width=\"1.7\"/><line x1=\"6\" y1=\"18\" x2=\"34\" y2=\"18\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"10\" y1=\"24\" x2=\"22\" y2=\"24\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/></g>"],["cy_o_printer","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"15\" width=\"26\" height=\"13\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"12\" y=\"6\" width=\"16\" height=\"9\" rx=\"1\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><rect x=\"12\" y=\"24\" width=\"16\" height=\"9\" rx=\"1\" fill=\"#e6f7ff\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"15\" y1=\"28\" x2=\"25\" y2=\"28\" stroke=\"#ff2a85\" stroke-width=\"1.2\"/><line x1=\"15\" y1=\"30.5\" x2=\"22\" y2=\"30.5\" stroke=\"#ff2a85\" stroke-width=\"1.2\"/><circle cx=\"29\" cy=\"19\" r=\"1.2\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/></g>"],["cy_o_calc","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"5\" width=\"22\" height=\"30\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"12\" y=\"8\" width=\"16\" height=\"7\" rx=\"1.5\" fill=\"#0b3a44\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><circle cx=\"14.5\" cy=\"20\" r=\"1.7\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"20\" r=\"1.7\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"25.5\" cy=\"20\" r=\"1.7\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"14.5\" cy=\"25\" r=\"1.7\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"25\" r=\"1.7\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"25.5\" cy=\"25\" r=\"1.7\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"14.5\" cy=\"30\" r=\"1.7\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"20\" cy=\"30\" r=\"1.7\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"25.5\" cy=\"30\" r=\"1.7\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/></g>"],["cy_o_stapler","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"26\" width=\"28\" height=\"5\" rx=\"2\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M6 26 L8 17 Q9 14 13 14 H33 V19 Q33 21 30 21 H12 L11 26\" fill=\"#1d1140\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><line x1=\"23\" y1=\"31\" x2=\"23\" y2=\"33\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/></g>"],["cy_o_clips","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><g transform=\"translate(8 3) rotate(12 20 20)\"><path d=\"M24 11 V26 A5 5 0 0 1 14 26 V9 A3.5 3.5 0 0 1 21 9 V24 A1.6 1.6 0 0 1 17.8 24 V13\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"2\"/></g><path d=\"M24 11 V26 A5 5 0 0 1 14 26 V9 A3.5 3.5 0 0 1 21 9 V24 A1.6 1.6 0 0 1 17.8 24 V13\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"2\"/></g>"],["cy_o_tape","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"18\" cy=\"22\" r=\"10\" fill=\"#3a3300\" stroke=\"#ffd166\" stroke-width=\"1.7\"/><circle cx=\"18\" cy=\"22\" r=\"4.5\" fill=\"#120a2a\" stroke=\"#ffd166\" stroke-width=\"1.4\"/><path d=\"M27 19 L35 15 V23 L28 26\" fill=\"#3a3300\" stroke=\"#ffd166\" stroke-width=\"1.4\"/></g>"],["cy_o_envelope","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"10\" width=\"30\" height=\"21\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M5 12 L20 23 L35 12\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><line x1=\"5\" y1=\"31\" x2=\"15\" y2=\"20\" stroke=\"#00f0ff\" stroke-width=\"1.1\"/><line x1=\"35\" y1=\"31\" x2=\"25\" y2=\"20\" stroke=\"#00f0ff\" stroke-width=\"1.1\"/></g>"],["cy_o_briefcase","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"14\" width=\"30\" height=\"19\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M15 14 V10 Q15 8 17 8 H23 Q25 8 25 10 V14\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.8\"/><line x1=\"5\" y1=\"22\" x2=\"35\" y2=\"22\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><rect x=\"18\" y=\"19.5\" width=\"4\" height=\"5\" rx=\"1\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/></g>"],["cy_o_badge","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 3.5 L17 9 M25 3.5 L23 9\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><rect x=\"9\" y=\"9\" width=\"22\" height=\"26\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"17\" r=\"3.8\" fill=\"#1d1140\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><path d=\"M13 29 Q20 21 27 29\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><line x1=\"13\" y1=\"32\" x2=\"27\" y2=\"32\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_o_lamp","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"31\" width=\"14\" height=\"3.5\" rx=\"1.5\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.5\"/><path d=\"M15 31 L17 19 L26 11\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/><path d=\"M22 8 L32 11 L29 19 L19 15 Z\" fill=\"#1d1140\" stroke=\"#ffd166\" stroke-width=\"1.6\"/><circle cx=\"17\" cy=\"19\" r=\"1.6\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><line x1=\"27\" y1=\"22\" x2=\"27\" y2=\"31\" stroke=\"#ffd166\" stroke-width=\"1\" opacity=\"0.4\"/></g>"],["cy_o_chair","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"12\" y=\"5\" width=\"16\" height=\"13\" rx=\"3\" fill=\"#1d1140\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><rect x=\"10\" y=\"19.5\" width=\"20\" height=\"5\" rx=\"2.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"24.5\" x2=\"20\" y2=\"31\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/><path d=\"M10 35 L20 31 L30 35\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"2\"/></g>"],["cy_o_whiteboard","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"7\" width=\"30\" height=\"21\" rx=\"2\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M9 21 L14 13.5 L19 18 L25 11 L30 16\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><line x1=\"9\" y1=\"24.5\" x2=\"18\" y2=\"24.5\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"10\" y1=\"28\" x2=\"10\" y2=\"34\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"30\" y1=\"28\" x2=\"30\" y2=\"34\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/></g>"],["cy_o_highlighter","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><g transform=\"rotate(-40 20 20)\"><rect x=\"5\" y=\"15\" width=\"24\" height=\"10\" rx=\"3\" fill=\"#3a3300\" stroke=\"#ffd166\" stroke-width=\"1.7\"/><polygon points=\"29,16 35,18.5 35,21.5 29,24\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><line x1=\"10\" y1=\"15.5\" x2=\"10\" y2=\"24.5\" stroke=\"#ffd166\" stroke-width=\"1.3\"/></g><line x1=\"7\" y1=\"35\" x2=\"20\" y2=\"35\" stroke=\"#ffd166\" stroke-width=\"3\"/></g>"],["cy_o_ruler","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"14\" width=\"32\" height=\"12\" rx=\"1.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"8\" y1=\"14\" x2=\"8\" y2=\"21\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"11\" y1=\"14\" x2=\"11\" y2=\"18.5\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"14\" y1=\"14\" x2=\"14\" y2=\"18.5\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"17\" y1=\"14\" x2=\"17\" y2=\"21\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"20\" y1=\"14\" x2=\"20\" y2=\"18.5\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"23\" y1=\"14\" x2=\"23\" y2=\"18.5\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"26\" y1=\"14\" x2=\"26\" y2=\"21\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"29\" y1=\"14\" x2=\"29\" y2=\"18.5\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"32\" y1=\"14\" x2=\"32\" y2=\"18.5\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_o_binderclip","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"8,16 32,16 28,34 12,34\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M13 16 Q10 5 17 5 M27 16 Q30 5 23 5\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><line x1=\"16\" y1=\"25\" x2=\"24\" y2=\"25\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_o_docs","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"12\" y=\"6\" width=\"19\" height=\"25\" rx=\"2\" fill=\"#1d1140\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><rect x=\"8\" y=\"10\" width=\"19\" height=\"25\" rx=\"2\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"12\" y1=\"18\" x2=\"23\" y2=\"18\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"12\" y1=\"22\" x2=\"23\" y2=\"22\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"12\" y1=\"26\" x2=\"19\" y2=\"26\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><polygon points=\"21,10 27,10 27,16\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0.6\" stroke-linejoin=\"round\"/></g>"]],"mood":[["cy_s_happy","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"8\" width=\"26\" height=\"24\" rx=\"8\" fill=\"#120a2a\" stroke=\"#00ff9d\" stroke-width=\"1.7\"/><path d=\"M12 18 Q14.5 14.5 17 18\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"2\"/><path d=\"M23 18 Q25.5 14.5 28 18\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"2\"/><path d=\"M14 24 Q20 30 26 24\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"2\"/></g>"],["cy_s_laugh","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"8\" width=\"26\" height=\"24\" rx=\"8\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><path d=\"M12 18 Q14.5 14.5 17 18\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"2\"/><path d=\"M23 18 Q25.5 14.5 28 18\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"2\"/><path d=\"M13 23 H27 Q27 31 20 31 Q13 31 13 23 Z\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><path d=\"M16 29 Q20 26 24 29\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"10.5\" cy=\"22\" r=\"1.4\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"29.5\" cy=\"22\" r=\"1.4\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/></g>"],["cy_s_love","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"8\" width=\"26\" height=\"24\" rx=\"8\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><path d=\"M15 20 C9.6 16.4 12 12.5 15 15.35 C18 12.5 20.4 16.4 15 20 Z\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><path d=\"M25 20 C19.6 16.4 22 12.5 25 15.35 C28 12.5 30.4 16.4 25 20 Z\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><path d=\"M15 25 Q20 30 25 25\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.9\"/></g>"],["cy_s_sad","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"8\" width=\"26\" height=\"24\" rx=\"8\" fill=\"#120a2a\" stroke=\"#b388ff\" stroke-width=\"1.7\"/><circle cx=\"15\" cy=\"19\" r=\"1.8\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><circle cx=\"25\" cy=\"19\" r=\"1.8\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><line x1=\"11.5\" y1=\"15\" x2=\"17\" y2=\"17\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"28.5\" y1=\"15\" x2=\"23\" y2=\"17\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M14 28 Q20 23 26 28\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"2\"/><path d=\"M26.5 22 Q28.2 25 26.5 26.4 Q24.8 25 26.5 22 Z\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/></g>"],["cy_s_angry","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"8\" width=\"26\" height=\"24\" rx=\"8\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><line x1=\"11\" y1=\"14\" x2=\"18\" y2=\"17.5\" stroke=\"#ff2a85\" stroke-width=\"2.2\"/><line x1=\"29\" y1=\"14\" x2=\"22\" y2=\"17.5\" stroke=\"#ff2a85\" stroke-width=\"2.2\"/><circle cx=\"15.5\" cy=\"20.5\" r=\"1.8\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"24.5\" cy=\"20.5\" r=\"1.8\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><path d=\"M14 28.5 Q20 24 26 28.5\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"2\"/></g>"],["cy_s_sleepy","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"8\" width=\"26\" height=\"24\" rx=\"8\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><line x1=\"12\" y1=\"20\" x2=\"17\" y2=\"20\" stroke=\"#00f0ff\" stroke-width=\"2\"/><line x1=\"23\" y1=\"20\" x2=\"28\" y2=\"20\" stroke=\"#00f0ff\" stroke-width=\"2\"/><ellipse cx=\"20\" cy=\"26.5\" rx=\"2\" ry=\"1.4\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M28 4.5 H33 L28 10 H33\" fill=\"none\" stroke=\"#e879f9\" stroke-width=\"1.6\"/></g>"],["cy_s_sick","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"8\" width=\"26\" height=\"24\" rx=\"8\" fill=\"#120a2a\" stroke=\"#00ff9d\" stroke-width=\"1.7\"/><path d=\"M12 16 L17 21 M17 16 L12 21\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"1.8\"/><path d=\"M23 16 L28 21 M28 16 L23 21\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"1.8\"/><path d=\"M13 27.5 Q16 24.5 19 27.5 T25 27.5\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"1.8\"/><line x1=\"27\" y1=\"28\" x2=\"35\" y2=\"22\" stroke=\"#ff2a85\" stroke-width=\"2.4\"/><circle cx=\"27\" cy=\"28\" r=\"1.8\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/></g>"],["cy_s_surprised","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"8\" width=\"26\" height=\"24\" rx=\"8\" fill=\"#120a2a\" stroke=\"#ffd166\" stroke-width=\"1.7\"/><circle cx=\"15\" cy=\"19\" r=\"3\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"1.6\"/><circle cx=\"25\" cy=\"19\" r=\"3\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"1.6\"/><circle cx=\"15\" cy=\"19\" r=\"1\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><circle cx=\"25\" cy=\"19\" r=\"1\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><path d=\"M11 13 Q15 10 18 13\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"1.6\"/><path d=\"M22 13 Q25 10 29 13\" fill=\"none\" stroke=\"#ffd166\" stroke-width=\"1.6\"/><ellipse cx=\"20\" cy=\"27\" rx=\"3\" ry=\"3.8\" fill=\"#3a3300\" stroke=\"#ffd166\" stroke-width=\"1.7\"/></g>"],["cy_s_cool","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"8\" width=\"26\" height=\"24\" rx=\"8\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><rect x=\"9\" y=\"15\" width=\"22\" height=\"7\" rx=\"3.5\" fill=\"#0b3a44\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"12\" y1=\"18.5\" x2=\"28\" y2=\"18.5\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><path d=\"M15 27.5 Q20 30.5 25 27.5\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.8\"/></g>"],["cy_s_glitch","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><g transform=\"translate(-1.8 0)\"><rect opacity=\"0.7\" x=\"7\" y=\"8\" width=\"26\" height=\"24\" rx=\"8\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/></g><g transform=\"translate(1.8 0)\"><rect opacity=\"0.7\" x=\"7\" y=\"8\" width=\"26\" height=\"24\" rx=\"8\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/></g><rect x=\"7\" y=\"8\" width=\"26\" height=\"24\" rx=\"8\" fill=\"#120a2a\" stroke=\"#e6f7ff\" stroke-width=\"1.6\"/><path d=\"M12 14 L17 18 L12 22\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><path d=\"M28 14 L23 18 L28 22\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><path d=\"M13 29 L16 26 L19 29 L22 26 L25 29 L27 27\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><rect x=\"4\" y=\"24\" width=\"8\" height=\"1.6\" rx=\"0\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/><rect x=\"27\" y=\"13\" width=\"9\" height=\"1.6\" rx=\"0\" fill=\"#00f0ff\" stroke=\"none\" stroke-width=\"0\"/></g>"],["cy_s_battfull","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"12\" width=\"27\" height=\"16\" rx=\"4\" fill=\"#120a2a\" stroke=\"#00ff9d\" stroke-width=\"1.8\"/><rect x=\"32\" y=\"17\" width=\"3\" height=\"6\" rx=\"1\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><rect x=\"8\" y=\"15\" width=\"4.6\" height=\"10\" rx=\"1.5\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><rect x=\"14\" y=\"15\" width=\"4.6\" height=\"10\" rx=\"1.5\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><rect x=\"20\" y=\"15\" width=\"4.6\" height=\"10\" rx=\"1.5\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/><rect x=\"26\" y=\"15\" width=\"4.6\" height=\"10\" rx=\"1.5\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"0\"/></g>"],["cy_s_battlow","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"12\" width=\"27\" height=\"16\" rx=\"4\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><rect x=\"32\" y=\"17\" width=\"3\" height=\"6\" rx=\"1\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><rect x=\"8\" y=\"15\" width=\"4.6\" height=\"10\" rx=\"1.5\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><circle cx=\"27\" cy=\"20\" r=\"1.2\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/></g>"],["cy_s_offline","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 17 Q20 5 34 17\" fill=\"none\" stroke=\"#b388ff\" stroke-width=\"2\"/><path d=\"M11 22 Q20 14 29 22\" fill=\"none\" stroke=\"#b388ff\" stroke-width=\"2\"/><path d=\"M15.5 27 Q20 23 24.5 27\" fill=\"none\" stroke=\"#b388ff\" stroke-width=\"2\"/><circle cx=\"20\" cy=\"31.5\" r=\"1.9\" fill=\"#b388ff\" stroke=\"#b388ff\" stroke-width=\"0\"/><line x1=\"8\" y1=\"8\" x2=\"32\" y2=\"34\" stroke=\"#ff2a85\" stroke-width=\"2.4\"/></g>"],["cy_s_loading","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"26\" y1=\"20\" x2=\"31\" y2=\"20\" stroke=\"#00f0ff\" stroke-width=\"2.4\" opacity=\"0.25\"/><line x1=\"24.24\" y1=\"24.24\" x2=\"27.78\" y2=\"27.78\" stroke=\"#ff2a85\" stroke-width=\"2.4\" opacity=\"0.36\"/><line x1=\"20\" y1=\"26\" x2=\"20\" y2=\"31\" stroke=\"#00f0ff\" stroke-width=\"2.4\" opacity=\"0.46\"/><line x1=\"15.76\" y1=\"24.24\" x2=\"12.22\" y2=\"27.78\" stroke=\"#ff2a85\" stroke-width=\"2.4\" opacity=\"0.57\"/><line x1=\"14\" y1=\"20\" x2=\"9\" y2=\"20\" stroke=\"#00f0ff\" stroke-width=\"2.4\" opacity=\"0.68\"/><line x1=\"15.76\" y1=\"15.76\" x2=\"12.22\" y2=\"12.22\" stroke=\"#ff2a85\" stroke-width=\"2.4\" opacity=\"0.79\"/><line x1=\"20\" y1=\"14\" x2=\"20\" y2=\"9\" stroke=\"#00f0ff\" stroke-width=\"2.4\" opacity=\"0.89\"/><line x1=\"24.24\" y1=\"15.76\" x2=\"27.78\" y2=\"12.22\" stroke=\"#ff2a85\" stroke-width=\"2.4\" opacity=\"1.00\"/></g>"],["cy_s_error","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"20,6 35,33 5,33\" fill=\"#120a2a\" stroke=\"#ff2a85\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><line x1=\"20\" y1=\"14\" x2=\"20\" y2=\"24\" stroke=\"#ff2a85\" stroke-width=\"2.4\"/><circle cx=\"20\" cy=\"28.5\" r=\"1.5\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/></g>"],["cy_s_party","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"7,33 16,14 26,24\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M20 12 Q24 6 28 10 Q32 14 35 8\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M26 17 Q32 15 34 21\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"1.6\"/><circle cx=\"24\" cy=\"7.5\" r=\"1.2\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/><circle cx=\"33\" cy=\"27\" r=\"1.2\" fill=\"#e879f9\" stroke=\"#e879f9\" stroke-width=\"0\"/><circle cx=\"30\" cy=\"5\" r=\"1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"0\"/><line x1=\"12\" y1=\"24\" x2=\"19\" y2=\"28\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"],["cy_s_calm","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"13\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M10 17 Q15 13 20 17 T30 17\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.8\"/><path d=\"M10 23 Q15 19 20 23 T30 23\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.8\"/><path d=\"M13 28 Q17 26 20 28 T27 28\" fill=\"none\" stroke=\"#00ff9d\" stroke-width=\"1.4\"/></g>"],["cy_s_hungry","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"21\" cy=\"20\" r=\"9\" fill=\"#120a2a\" stroke=\"#ff8a3d\" stroke-width=\"1.6\"/><circle cx=\"21\" cy=\"20\" r=\"5.5\" fill=\"none\" stroke=\"#ff8a3d\" stroke-width=\"1.2\"/><path d=\"M5 8 V15 Q5 18 7.5 18 Q10 18 10 15 V8 M7.5 8 V33\" fill=\"none\" stroke=\"#ff8a3d\" stroke-width=\"1.4\"/><path d=\"M35.5 8 Q31 12 31.5 20 H35.5 V33\" fill=\"none\" stroke=\"#ff8a3d\" stroke-width=\"1.4\"/></g>"],["cy_s_fire","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5 C22 11 30 13 30 22 C30 30 25 34 20 34 C15 34 10 30 10 22 C10 17 13 15 14 11 C16 14 17 14 18 14 C19 11 19 8 20 5 Z\" fill=\"#3a1600\" stroke=\"#ff8a3d\" stroke-width=\"1.7\"/><path d=\"M20 18 C22 21 25 22 25 26 C25 29 22.5 31 20 31 C17.5 31 15 29 15 26 C15 23 18 22 20 18 Z\" fill=\"#ffd166\" stroke=\"#ffd166\" stroke-width=\"0\"/></g>"],["cy_s_inspired","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5 L23.5 16.5 L35 20 L23.5 23.5 L20 35 L16.5 23.5 L5 20 L16.5 16.5 Z\" fill=\"#120a2a\" stroke=\"#ffd166\" stroke-width=\"1.7\"/><line x1=\"31\" y1=\"6\" x2=\"31\" y2=\"10\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"29\" y1=\"8\" x2=\"33\" y2=\"8\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"8\" y1=\"30\" x2=\"8\" y2=\"34\" stroke=\"#e879f9\" stroke-width=\"1.4\"/><line x1=\"6\" y1=\"32\" x2=\"10\" y2=\"32\" stroke=\"#e879f9\" stroke-width=\"1.4\"/></g>"],["cy_s_temp","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"17\" y=\"5\" width=\"6\" height=\"22\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"30\" r=\"5.5\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><rect x=\"19\" y=\"13\" width=\"2\" height=\"17\" rx=\"1\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"0\"/><line x1=\"25\" y1=\"10\" x2=\"28\" y2=\"10\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"25\" y1=\"15\" x2=\"28\" y2=\"15\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"25\" y1=\"20\" x2=\"28\" y2=\"20\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/></g>"]],"shop":[["cy_sh_cart","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 9 H10 L13 24 H29 L32 13 H11.5\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.8\"/><circle cx=\"16\" cy=\"30\" r=\"2.3\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"1.5\"/><circle cx=\"27\" cy=\"30\" r=\"2.3\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"1.5\"/><line x1=\"16\" y1=\"17\" x2=\"28\" y2=\"17\" stroke=\"#00ff9d\" stroke-width=\"1.3\"/><line x1=\"15\" y1=\"20.5\" x2=\"28\" y2=\"20.5\" stroke=\"#00ff9d\" stroke-width=\"1.3\"/></g>"],["cy_sh_chipcard","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"11\" width=\"30\" height=\"19\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"10\" y=\"16\" width=\"8\" height=\"6.5\" rx=\"1.3\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><line x1=\"10\" y1=\"19.2\" x2=\"18\" y2=\"19.2\" stroke=\"#ff2a85\" stroke-width=\"1\"/><line x1=\"14\" y1=\"16\" x2=\"14\" y2=\"22.5\" stroke=\"#ff2a85\" stroke-width=\"1\"/><line x1=\"5\" y1=\"26\" x2=\"35\" y2=\"26\" stroke=\"#00ff9d\" stroke-width=\"1.3\"/><path d=\"M24 16 Q27 19 24 22 M27.5 14.5 Q32 19 27.5 23.5\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/></g>"],["cy_sh_barcode","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"8\" width=\"28\" height=\"24\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><line x1=\"10\" y1=\"12\" x2=\"10\" y2=\"24\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><line x1=\"13\" y1=\"12\" x2=\"13\" y2=\"24\" stroke=\"#00f0ff\" stroke-width=\"2.4\"/><line x1=\"16.5\" y1=\"12\" x2=\"16.5\" y2=\"24\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"19\" y1=\"12\" x2=\"19\" y2=\"24\" stroke=\"#ff2a85\" stroke-width=\"2.6\"/><line x1=\"22.5\" y1=\"12\" x2=\"22.5\" y2=\"24\" stroke=\"#00f0ff\" stroke-width=\"1.4\"/><line x1=\"25\" y1=\"12\" x2=\"25\" y2=\"24\" stroke=\"#00f0ff\" stroke-width=\"2.2\"/><line x1=\"28\" y1=\"12\" x2=\"28\" y2=\"24\" stroke=\"#ff2a85\" stroke-width=\"1.4\"/><line x1=\"30.5\" y1=\"12\" x2=\"30.5\" y2=\"24\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"9\" y1=\"18\" x2=\"31\" y2=\"18\" stroke=\"#00ff9d\" stroke-width=\"1.4\"/><line x1=\"10\" y1=\"28\" x2=\"30\" y2=\"28\" stroke=\"#e6f7ff\" stroke-width=\"1\"/></g>"],["cy_sh_holotag","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 20.5 L20.5 8 H32 V19.5 L19.5 32 Z\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><circle cx=\"27\" cy=\"13\" r=\"2.1\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"1.5\"/><line x1=\"17\" y1=\"24\" x2=\"25\" y2=\"16\" stroke=\"#00ff9d\" stroke-width=\"1.6\"/><circle cx=\"17.5\" cy=\"17.5\" r=\"1.8\" fill=\"#120a2a\" stroke=\"#00ff9d\" stroke-width=\"1.3\"/><circle cx=\"24.5\" cy=\"24.5\" r=\"1.8\" fill=\"#120a2a\" stroke=\"#00ff9d\" stroke-width=\"1.3\"/></g>"],["cy_sh_bag","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 15 H31 L33 33 H7 Z\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><path d=\"M15 15 V11.5 Q15 6 20 6 Q25 6 25 11.5 V15\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><polygon points=\"21.5,18 16.5,26 20.5,26 19,31 25,23 21,23\" fill=\"#00ff9d\" stroke=\"#00ff9d\" stroke-width=\"1.2\"/></g>"],["cy_sh_vending","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"5\" width=\"24\" height=\"31\" rx=\"2.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"11\" y=\"8\" width=\"18\" height=\"15\" rx=\"1.5\" fill=\"#1d1140\" stroke=\"#ff2a85\" stroke-width=\"1.3\"/><rect x=\"12.5\" y=\"10\" width=\"4\" height=\"5.5\" rx=\"1\" fill=\"#0a3a1f\" stroke=\"#00ff9d\" stroke-width=\"1.1\"/><rect x=\"18\" y=\"10\" width=\"4\" height=\"5.5\" rx=\"1\" fill=\"#3a3300\" stroke=\"#ffd166\" stroke-width=\"1.1\"/><rect x=\"23.5\" y=\"10\" width=\"4\" height=\"5.5\" rx=\"1\" fill=\"#0b3a44\" stroke=\"#00f0ff\" stroke-width=\"1.1\"/><rect x=\"12.5\" y=\"16.8\" width=\"4\" height=\"4.5\" rx=\"1\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.1\"/><rect x=\"18\" y=\"16.8\" width=\"4\" height=\"4.5\" rx=\"1\" fill=\"#0a3a1f\" stroke=\"#00ff9d\" stroke-width=\"1.1\"/><rect x=\"23.5\" y=\"16.8\" width=\"4\" height=\"4.5\" rx=\"1\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.1\"/><circle cx=\"14\" cy=\"27\" r=\"1.3\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"1\"/><circle cx=\"19\" cy=\"27\" r=\"1.3\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"1\"/><circle cx=\"24\" cy=\"27\" r=\"1.3\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"1\"/><rect x=\"12\" y=\"30.5\" width=\"16\" height=\"3.2\" rx=\"1\" fill=\"#05160f\" stroke=\"#00ff9d\" stroke-width=\"1.2\"/></g>"],["cy_sh_receipt","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 6 H30 V34 L27 31.7 L23.5 34 L20 31.7 L16.5 34 L13 31.7 L10 34 Z\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><line x1=\"14\" y1=\"12\" x2=\"26\" y2=\"12\" stroke=\"#ff2a85\" stroke-width=\"1.5\"/><line x1=\"14\" y1=\"16\" x2=\"24\" y2=\"16\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><line x1=\"14\" y1=\"20\" x2=\"26\" y2=\"20\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><line x1=\"14\" y1=\"24\" x2=\"21\" y2=\"24\" stroke=\"#00f0ff\" stroke-width=\"1.3\"/><line x1=\"22\" y1=\"27\" x2=\"26\" y2=\"27\" stroke=\"#00ff9d\" stroke-width=\"2\"/></g>"],["cy_sh_coupon","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 12 H34 V17.5 A2.5 2.5 0 0 0 34 22.5 V28 H6 V22.5 A2.5 2.5 0 0 0 6 17.5 Z\" fill=\"#1d1140\" stroke=\"#ff2a85\" stroke-width=\"1.7\"/><path d=\"M14.5 13 V27\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><line x1=\"21\" y1=\"23\" x2=\"28\" y2=\"16\" stroke=\"#00ff9d\" stroke-width=\"1.7\"/><circle cx=\"22\" cy=\"17.5\" r=\"1.7\" fill=\"#120a2a\" stroke=\"#00ff9d\" stroke-width=\"1.2\"/><circle cx=\"27.5\" cy=\"22.5\" r=\"1.7\" fill=\"#120a2a\" stroke=\"#00ff9d\" stroke-width=\"1.2\"/></g>"],["cy_sh_deliverydrone","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"7\" y1=\"12\" x2=\"33\" y2=\"12\" stroke=\"#00f0ff\" stroke-width=\"1.8\"/><circle cx=\"8\" cy=\"10.5\" r=\"2.5\" fill=\"#0b3a44\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><circle cx=\"32\" cy=\"10.5\" r=\"2.5\" fill=\"#0b3a44\" stroke=\"#00f0ff\" stroke-width=\"1.2\"/><rect x=\"14\" y=\"12\" width=\"12\" height=\"6\" rx=\"2.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"15\" r=\"1.3\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"1\"/><line x1=\"16\" y1=\"18\" x2=\"17.5\" y2=\"22.5\" stroke=\"#00ff9d\" stroke-width=\"1.1\"/><line x1=\"24\" y1=\"18\" x2=\"22.5\" y2=\"22.5\" stroke=\"#00ff9d\" stroke-width=\"1.1\"/><rect x=\"13.5\" y=\"22.5\" width=\"13\" height=\"10\" rx=\"1.5\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"22.5\" x2=\"20\" y2=\"32.5\" stroke=\"#ffd166\" stroke-width=\"1.5\"/><line x1=\"13.5\" y1=\"27\" x2=\"26.5\" y2=\"27\" stroke=\"#ffd166\" stroke-width=\"1.1\"/></g>"],["cy_sh_wallet","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 13 Q7 10 10 10 H29 V14\" fill=\"none\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><rect x=\"7\" y=\"13\" width=\"27\" height=\"19\" rx=\"3.5\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><path d=\"M26 19 H34 V27 H26 A4 4 0 0 1 26 19 Z\" fill=\"#3a0a24\" stroke=\"#ff2a85\" stroke-width=\"1.5\"/><circle cx=\"27.5\" cy=\"23\" r=\"1.4\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"1\"/><line x1=\"11\" y1=\"19\" x2=\"20\" y2=\"19\" stroke=\"#00ff9d\" stroke-width=\"1.2\"/><line x1=\"11\" y1=\"23\" x2=\"17\" y2=\"23\" stroke=\"#00f0ff\" stroke-width=\"1.1\"/></g>"],["cy_sh_scanner","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 12 H28 V19 H23 L21 33 H15 L17 19 H8 Z\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.7\"/><rect x=\"10\" y=\"13.8\" width=\"13\" height=\"2.6\" rx=\"1\" fill=\"#ff2a85\" stroke=\"#ff2a85\" stroke-width=\"1.1\"/><path d=\"M28 13 L36 9 M28 15.5 L37 15.5 M28 18 L36 22\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.3\"/><line x1=\"17.5\" y1=\"24\" x2=\"20.5\" y2=\"24\" stroke=\"#00ff9d\" stroke-width=\"1.3\"/></g>"],["cy_sh_terminal","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"5\" width=\"20\" height=\"30\" rx=\"3\" fill=\"#120a2a\" stroke=\"#00f0ff\" stroke-width=\"1.6\"/><rect x=\"13\" y=\"8\" width=\"14\" height=\"9\" rx=\"1.3\" fill=\"#05160f\" stroke=\"#00ff9d\" stroke-width=\"1.3\"/><line x1=\"15\" y1=\"12.5\" x2=\"25\" y2=\"12.5\" stroke=\"#00ff9d\" stroke-width=\"1.3\"/><circle cx=\"14.5\" cy=\"21.5\" r=\"1.1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"1\"/><circle cx=\"18.1\" cy=\"21.5\" r=\"1.1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"1\"/><circle cx=\"21.7\" cy=\"21.5\" r=\"1.1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"1\"/><circle cx=\"14.5\" cy=\"25.1\" r=\"1.1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"1\"/><circle cx=\"18.1\" cy=\"25.1\" r=\"1.1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"1\"/><circle cx=\"21.7\" cy=\"25.1\" r=\"1.1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"1\"/><circle cx=\"14.5\" cy=\"28.7\" r=\"1.1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"1\"/><circle cx=\"18.1\" cy=\"28.7\" r=\"1.1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"1\"/><circle cx=\"21.7\" cy=\"28.7\" r=\"1.1\" fill=\"#00f0ff\" stroke=\"#00f0ff\" stroke-width=\"1\"/><line x1=\"14\" y1=\"32\" x2=\"26\" y2=\"32\" stroke=\"#ff2a85\" stroke-width=\"1.6\"/><path d=\"M30.5 14 Q34 17 30.5 20 M33 12 Q38 17 33 22\" fill=\"none\" stroke=\"#ff2a85\" stroke-width=\"1.3\"/></g>"]]};
  const RYL_STICKERS = {"focus":[["rq_f_timer","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"23\" r=\"11\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"23\" r=\"8.3\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"1\"/><rect x=\"17\" y=\"6.5\" width=\"6\" height=\"3.5\" rx=\"1\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1\"/><line x1=\"28\" y1=\"13\" x2=\"31\" y2=\"10\" stroke=\"#facc15\" stroke-width=\"2.2\"/><line x1=\"20\" y1=\"23\" x2=\"20\" y2=\"16.5\" stroke=\"#9f1239\" stroke-width=\"2\"/><line x1=\"20\" y1=\"23\" x2=\"25\" y2=\"26\" stroke=\"#facc15\" stroke-width=\"1.8\"/><circle cx=\"20\" cy=\"17\" r=\"0.9\" fill=\"#fef08a\"/><circle cx=\"26\" cy=\"23\" r=\"0.9\" fill=\"#fef08a\"/><circle cx=\"20\" cy=\"29\" r=\"0.9\" fill=\"#fef08a\"/><circle cx=\"14\" cy=\"23\" r=\"0.9\" fill=\"#fef08a\"/><circle cx=\"20\" cy=\"23\" r=\"1.3\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/></g>"],["rq_f_target","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"19\" cy=\"21\" r=\"12.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><circle cx=\"19\" cy=\"21\" r=\"8.5\" fill=\"#7f1d1d\" stroke=\"#eab308\" stroke-width=\"1.4\"/><circle cx=\"19\" cy=\"21\" r=\"4.3\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"19\" y1=\"21\" x2=\"33\" y2=\"7\" stroke=\"#fef9c3\" stroke-width=\"1.8\"/><path d=\"M29.5 6.5 L33.5 6.5 L33.5 10.5\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.8\"/><path d=\"M31 9 L34 6\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.4\"/></g>"],["rq_f_laptop","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"9\" width=\"22\" height=\"15\" rx=\"2.2\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"11.5\" y=\"11.5\" width=\"17\" height=\"10\" rx=\"1\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"1\"/><line x1=\"14\" y1=\"15\" x2=\"24\" y2=\"15\" stroke=\"#facc15\" stroke-width=\"1.4\"/><line x1=\"14\" y1=\"18.3\" x2=\"21\" y2=\"18.3\" stroke=\"#eab308\" stroke-width=\"1.2\"/><path d=\"M5 27 H35 L32 24 H8 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><line x1=\"17\" y1=\"26\" x2=\"23\" y2=\"26\" stroke=\"#18181b\" stroke-width=\"1.2\"/></g>"],["rq_f_notebook","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"6\" width=\"21\" height=\"28\" rx=\"2.5\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"14.5\" y1=\"6\" x2=\"14.5\" y2=\"34\" stroke=\"#facc15\" stroke-width=\"1.7\"/><rect x=\"18\" y=\"11\" width=\"9\" height=\"8\" rx=\"1\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"19.8\" y1=\"15\" x2=\"25.2\" y2=\"15\" stroke=\"#facc15\" stroke-width=\"1.2\"/><path d=\"M25 34 V27 L27.5 29 L30 27 V34\" fill=\"#9f1239\" stroke=\"#eab308\" stroke-width=\"1\"/><polygon points=\"22.5,22.3 23.0,24.0 24.7,24.5 23.0,25.0 22.5,26.7 22.0,25.0 20.3,24.5 22.0,24.0\" fill=\"#fef08a\"/></g>"],["rq_f_checklist","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"6\" width=\"22\" height=\"28\" rx=\"2.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M13 13 L15 15 L18.5 10.5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.8\"/><line x1=\"21\" y1=\"13\" x2=\"27\" y2=\"13\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><path d=\"M13 21 L15 23 L18.5 18.5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.8\"/><line x1=\"21\" y1=\"21\" x2=\"27\" y2=\"21\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><circle cx=\"15.5\" cy=\"29\" r=\"2\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.1\"/><line x1=\"21\" y1=\"29\" x2=\"27\" y2=\"29\" stroke=\"#eab308\" stroke-width=\"1.4\"/></g>"],["rq_f_calendar","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"9\" width=\"26\" height=\"24\" rx=\"3\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"7\" y=\"9\" width=\"26\" height=\"7\" rx=\"3\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><line x1=\"13\" y1=\"6\" x2=\"13\" y2=\"11\" stroke=\"#facc15\" stroke-width=\"2.2\"/><line x1=\"27\" y1=\"6\" x2=\"27\" y2=\"11\" stroke=\"#facc15\" stroke-width=\"2.2\"/><circle cx=\"13\" cy=\"21\" r=\"1.1\" fill=\"#fef08a\"/><circle cx=\"18\" cy=\"21\" r=\"1.1\" fill=\"#fef08a\"/><circle cx=\"23\" cy=\"21\" r=\"1.1\" fill=\"#fef08a\"/><circle cx=\"13\" cy=\"26.5\" r=\"1.1\" fill=\"#fef08a\"/><circle cx=\"18\" cy=\"26.5\" r=\"1.1\" fill=\"#fef08a\"/><circle cx=\"26\" cy=\"27\" r=\"4.3\" fill=\"#9f1239\" stroke=\"#facc15\" stroke-width=\"1.4\"/><polygon points=\"26.0,25.0 26.5,26.5 28.0,27.0 26.5,27.5 26.0,29.0 25.5,27.5 24.0,27.0 25.5,26.5\" fill=\"#fef9c3\"/></g>"],["rq_f_headphones","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9.5 25 V20 A10.5 10.5 0 0 1 30.5 20 V25\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2.4\"/><rect x=\"7\" y=\"22\" width=\"6.5\" height=\"10\" rx=\"3\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><rect x=\"26.5\" y=\"22\" width=\"6.5\" height=\"10\" rx=\"3\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><line x1=\"10.2\" y1=\"25\" x2=\"10.2\" y2=\"29\" stroke=\"#facc15\" stroke-width=\"1.2\"/><line x1=\"29.8\" y1=\"25\" x2=\"29.8\" y2=\"29\" stroke=\"#facc15\" stroke-width=\"1.2\"/></g>"],["rq_f_bulb","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6.5 A9.5 9.5 0 0 1 25.5 24 V26 H14.5 V24 A9.5 9.5 0 0 1 20 6.5 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M16.5 17 L18.5 21 L20 16 L21.5 21 L23.5 17\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.5\"/><rect x=\"15\" y=\"26\" width=\"10\" height=\"3.6\" rx=\"1\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><rect x=\"16.5\" y=\"29.6\" width=\"7\" height=\"3\" rx=\"1.2\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"7\" y1=\"13\" x2=\"10\" y2=\"14.5\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><line x1=\"33\" y1=\"13\" x2=\"30\" y2=\"14.5\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><line x1=\"20\" y1=\"2.5\" x2=\"20\" y2=\"4.3\" stroke=\"#fef08a\" stroke-width=\"1.4\"/></g>"],["rq_f_dnd","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 25 Q13 15 20 13.5 Q27 15 27 25 L29 27.5 H11 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"12\" r=\"1.6\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.6\"/><path d=\"M17.5 29.5 Q20 33 22.5 29.5\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"20\" r=\"14\" fill=\"none\" stroke=\"#9f1239\" stroke-width=\"1.9\"/><line x1=\"10.3\" y1=\"29.7\" x2=\"29.7\" y2=\"10.3\" stroke=\"#9f1239\" stroke-width=\"2.2\"/></g>"],["rq_f_sticky","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 8 H32 V25 L25 32 H8 Z\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><path d=\"M25 32 V25 H32\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><line x1=\"12\" y1=\"14\" x2=\"27\" y2=\"14\" stroke=\"#18181b\" stroke-width=\"1.3\"/><line x1=\"12\" y1=\"18.5\" x2=\"24\" y2=\"18.5\" stroke=\"#18181b\" stroke-width=\"1.3\"/><line x1=\"12\" y1=\"23\" x2=\"18\" y2=\"23\" stroke=\"#18181b\" stroke-width=\"1.3\"/><polygon points=\"20,4 23,8 17,8\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1\"/></g>"],["rq_f_search","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"17.5\" cy=\"17.5\" r=\"9.5\" fill=\"#18181b\" stroke=\"#facc15\" stroke-width=\"2.4\"/><circle cx=\"17.5\" cy=\"17.5\" r=\"6.6\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"0.9\"/><path d=\"M13.5 15 Q15 12 18.5 12\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.3\"/><line x1=\"24.5\" y1=\"24.5\" x2=\"33\" y2=\"33\" stroke=\"#facc15\" stroke-width=\"3.6\"/><line x1=\"24.5\" y1=\"24.5\" x2=\"33\" y2=\"33\" stroke=\"#fef08a\" stroke-width=\"1.2\"/></g>"],["rq_f_hourglass","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"11\" y1=\"6.5\" x2=\"29\" y2=\"6.5\" stroke=\"#facc15\" stroke-width=\"2.4\"/><line x1=\"11\" y1=\"33.5\" x2=\"29\" y2=\"33.5\" stroke=\"#facc15\" stroke-width=\"2.4\"/><path d=\"M13 7 Q13 17 20 20 Q27 17 27 7 M13 33 Q13 23 20 20 Q27 23 27 33\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><polygon points=\"14.5,32 25.5,32 22.5,26 17.5,26\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1\"/><polygon points=\"18.5,10 21.5,10 20,14\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"0.8\"/><line x1=\"20\" y1=\"14\" x2=\"20\" y2=\"24\" stroke=\"#9f1239\" stroke-width=\"1\"/></g>"],["rq_f_flag","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"11\" y1=\"5.5\" x2=\"11\" y2=\"34.5\" stroke=\"#facc15\" stroke-width=\"2.4\"/><path d=\"M11 8 H30 L25.5 14 L30 20 H11 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><polygon points=\"20.0,11.2 20.7,13.3 22.8,14.0 20.7,14.7 20.0,16.8 19.3,14.7 17.2,14.0 19.3,13.3\" fill=\"#fef9c3\"/><circle cx=\"11\" cy=\"5.5\" r=\"1.8\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"0.8\"/></g>"],["rq_f_progress","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"14.5\" width=\"30\" height=\"11\" rx=\"5.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"7.5\" y=\"17\" width=\"17\" height=\"6\" rx=\"3\" fill=\"#facc15\" stroke=\"#eab308\" stroke-width=\"0.8\"/><polygon points=\"29,20 31,17 33,20 31,23\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"0.8\"/><circle cx=\"10\" cy=\"20\" r=\"0.5\" fill=\"#0c0e14\"/><circle cx=\"14\" cy=\"20\" r=\"0.5\" fill=\"#0c0e14\"/><circle cx=\"18\" cy=\"20\" r=\"0.5\" fill=\"#0c0e14\"/><circle cx=\"22\" cy=\"20\" r=\"0.5\" fill=\"#0c0e14\"/></g>"],["rq_f_inbox","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 22 H14 L16.5 26.5 H23.5 L26 22 H34 V32 Q34 34 32 34 H8 Q6 34 6 32 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M10 22 L12 9 H28 L30 22\" fill=\"#fef9c3\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"15\" y1=\"14\" x2=\"25\" y2=\"14\" stroke=\"#eab308\" stroke-width=\"1.3\"/><line x1=\"14.5\" y1=\"18\" x2=\"25.5\" y2=\"18\" stroke=\"#eab308\" stroke-width=\"1.3\"/><path d=\"M14 22 H26\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1\"/></g>"],["rq_f_bookmark","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 5.5 H28 V34.5 L20 28 L12 34.5 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><polygon points=\"20,9.8 22.560000000000002,13 20,16.2 17.439999999999998,13\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"0.8\"/><line x1=\"15.5\" y1=\"20\" x2=\"24.5\" y2=\"20\" stroke=\"#fef08a\" stroke-width=\"1.2\"/></g>"],["rq_f_pomodoro","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"23\" r=\"11.5\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M10.5 19 Q20 15 29.5 19\" fill=\"none\" stroke=\"#7f1d1d\" stroke-width=\"1.2\"/><path d=\"M20 12 L16 8 M20 12 L24 8 M20 12 L20 7\" fill=\"none\" stroke=\"#15803d\" stroke-width=\"2.2\"/><polygon points=\"13,12 20,14 27,12 24,16.5 20,14.5 16,16.5\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"1\"/><path d=\"M15 24 Q17 30 22 30\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.3\"/></g>"]],"home":[["rq_h_washer","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"5.5\" width=\"24\" height=\"29\" rx=\"3\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"22\" r=\"8.5\" fill=\"#0c0e14\" stroke=\"#facc15\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"22\" r=\"5.5\" fill=\"#7f1d1d\" stroke=\"#eab308\" stroke-width=\"1\"/><path d=\"M15.5 22 Q18 19 20 22 Q22 25 24.5 22\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.2\"/><circle cx=\"12.5\" cy=\"10\" r=\"1.3\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.6\"/><circle cx=\"16.5\" cy=\"10\" r=\"1.3\" fill=\"#9f1239\" stroke=\"#9f1239\" stroke-width=\"0.6\"/><line x1=\"22\" y1=\"10\" x2=\"28\" y2=\"10\" stroke=\"#eab308\" stroke-width=\"1.6\"/></g>"],["rq_h_robotvac","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"20\" cy=\"23\" rx=\"14\" ry=\"8\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><ellipse cx=\"20\" cy=\"22\" rx=\"14\" ry=\"8\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><ellipse cx=\"20\" cy=\"20.8\" rx=\"9\" ry=\"4.5\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"20.8\" r=\"2\" fill=\"#9f1239\" stroke=\"#facc15\" stroke-width=\"1\"/><path d=\"M8 22 Q8 14 16 13\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.6\"/><line x1=\"9\" y1=\"29\" x2=\"6.5\" y2=\"32\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><line x1=\"31\" y1=\"29\" x2=\"33.5\" y2=\"32\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><circle cx=\"14\" cy=\"19\" r=\"0.8\" fill=\"#fef08a\"/><circle cx=\"26\" cy=\"19\" r=\"0.8\" fill=\"#fef08a\"/></g>"],["rq_h_dishes","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"13.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"20\" r=\"9.5\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"20\" r=\"5.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1\"/><polygon points=\"20.0,16.8 20.8,19.2 23.2,20.0 20.8,20.8 20.0,23.2 19.2,20.8 16.8,20.0 19.2,19.2\" fill=\"#facc15\"/><path d=\"M4.5 11 V18 M7 11 V18 M9.5 11 V18 M4.5 18 H9.5 M7 18 V30\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M34 11 Q31.5 15 34 20 V30\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.3\"/></g>"],["rq_h_bed","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"10\" width=\"30\" height=\"22\" rx=\"2.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><rect x=\"7\" y=\"13\" width=\"26\" height=\"5\" rx=\"2\" fill=\"#facc15\" stroke=\"#eab308\" stroke-width=\"1\"/><rect x=\"7\" y=\"20\" width=\"26\" height=\"9\" rx=\"2\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><rect x=\"8.5\" y=\"13.6\" width=\"9\" height=\"5\" rx=\"2\" fill=\"#fef9c3\" stroke=\"#fef08a\" stroke-width=\"1\"/><line x1=\"7\" y1=\"32\" x2=\"7\" y2=\"35.5\" stroke=\"#fef08a\" stroke-width=\"2\"/><line x1=\"33\" y1=\"32\" x2=\"33\" y2=\"35.5\" stroke=\"#fef08a\" stroke-width=\"2\"/><line x1=\"9\" y1=\"24\" x2=\"31\" y2=\"24\" stroke=\"#facc15\" stroke-width=\"1\"/></g>"],["rq_h_can","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 14 H25 V31 Q25 33 23 33 H11 Q9 33 9 31 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M25 19 L34 11 V15 L25 24\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><path d=\"M9 17 Q2.5 17 3 23 Q3.5 27 9 27\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"14\" y1=\"19\" x2=\"20\" y2=\"19\" stroke=\"#facc15\" stroke-width=\"1.3\"/><path d=\"M32 6 L33.5 3.5 M35 8 L37.5 7 M30 5 L29.5 2.5\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.2\"/></g>"],["rq_h_bin","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"13\" width=\"18\" height=\"21\" rx=\"2.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"8.5\" y=\"9\" width=\"23\" height=\"4\" rx=\"1.5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><rect x=\"16\" y=\"6\" width=\"8\" height=\"3\" rx=\"1\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"16\" y1=\"17\" x2=\"16\" y2=\"30\" stroke=\"#facc15\" stroke-width=\"1.3\"/><line x1=\"20\" y1=\"17\" x2=\"20\" y2=\"30\" stroke=\"#facc15\" stroke-width=\"1.3\"/><line x1=\"24\" y1=\"17\" x2=\"24\" y2=\"30\" stroke=\"#facc15\" stroke-width=\"1.3\"/></g>"],["rq_h_pot","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 16 H31 V28 Q31 32 27 32 H13 Q9 32 9 28 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"7\" y=\"13\" width=\"26\" height=\"3.5\" rx=\"1.5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><line x1=\"4\" y1=\"18\" x2=\"9\" y2=\"18\" stroke=\"#facc15\" stroke-width=\"2\"/><line x1=\"31\" y1=\"18\" x2=\"36\" y2=\"18\" stroke=\"#facc15\" stroke-width=\"2\"/><path d=\"M16 9 Q14 6 17 4 M22 9 Q20 6 23 4\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><path d=\"M13 22 H27\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/></g>"],["rq_h_iron","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 27 H31 Q35 27 34 23 Q32 15 24 14 H13 Q10 14 10 17 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"4\" y=\"27\" width=\"31\" height=\"4\" rx=\"1.5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M14 14 Q14 8 20 8 Q26 8 26 14\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2\"/><circle cx=\"28\" cy=\"20\" r=\"1.6\" fill=\"#9f1239\" stroke=\"#facc15\" stroke-width=\"1\"/><line x1=\"14\" y1=\"21\" x2=\"22\" y2=\"21\" stroke=\"#eab308\" stroke-width=\"1.2\"/></g>"],["rq_h_spray","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"12\" y=\"17\" width=\"13\" height=\"17\" rx=\"3\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"14\" y=\"12\" width=\"9\" height=\"5\" rx=\"1.5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M14 12 V8 H24 L27 10 V12\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><line x1=\"25\" y1=\"9\" x2=\"30\" y2=\"8\" stroke=\"#facc15\" stroke-width=\"1.5\"/><path d=\"M31 5 L33 4 M32 9 L35 9 M31 13 L33 14\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.1\"/><rect x=\"14.5\" y=\"22\" width=\"8\" height=\"6\" rx=\"1\" fill=\"#9f1239\" stroke=\"#eab308\" stroke-width=\"1\"/></g>"],["rq_h_broom","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"27\" y1=\"5\" x2=\"14\" y2=\"26\" stroke=\"#facc15\" stroke-width=\"2.4\"/><path d=\"M10 24 L19 28 L15 36 L6 32 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><line x1=\"10\" y1=\"29\" x2=\"12.5\" y2=\"33\" stroke=\"#18181b\" stroke-width=\"1\"/><line x1=\"13.5\" y1=\"27\" x2=\"15.5\" y2=\"31\" stroke=\"#18181b\" stroke-width=\"1\"/><line x1=\"8\" y1=\"27\" x2=\"10.5\" y2=\"31\" stroke=\"#18181b\" stroke-width=\"1\"/><line x1=\"26\" y1=\"6\" x2=\"29\" y2=\"8\" stroke=\"#fef08a\" stroke-width=\"1.4\"/></g>"],["rq_h_mop","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"24\" y1=\"4\" x2=\"17\" y2=\"23\" stroke=\"#facc15\" stroke-width=\"2.4\"/><path d=\"M10 24 Q10 22 13 22 H22 Q25 22 25 24 L27 31 H8 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><line x1=\"11\" y1=\"28\" x2=\"9.5\" y2=\"34\" stroke=\"#fef9c3\" stroke-width=\"1.4\"/><line x1=\"15\" y1=\"28\" x2=\"14.5\" y2=\"35\" stroke=\"#fef9c3\" stroke-width=\"1.4\"/><line x1=\"19\" y1=\"28\" x2=\"19.5\" y2=\"35\" stroke=\"#fef9c3\" stroke-width=\"1.4\"/><line x1=\"23\" y1=\"28\" x2=\"24.5\" y2=\"34\" stroke=\"#fef9c3\" stroke-width=\"1.4\"/></g>"],["rq_h_kettle","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 27 Q9 16 20 16 Q31 16 31 27 Q31 33 27 33 H13 Q9 33 9 27 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M31 22 L37 16 L36.5 19.5 L31 25\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M10 22 Q4 22 5 29 Q6 31 10 30\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"17\" y=\"11.5\" width=\"6\" height=\"3.5\" rx=\"1.5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"9.5\" r=\"1.5\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.6\"/><path d=\"M14 24 Q14 21 17 20\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.2\"/></g>"],["rq_h_laundry","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 17 H32 L30 33 H10 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"12\" y1=\"23\" x2=\"28\" y2=\"23\" stroke=\"#eab308\" stroke-width=\"1.2\"/><line x1=\"12.5\" y1=\"28\" x2=\"27.5\" y2=\"28\" stroke=\"#eab308\" stroke-width=\"1.2\"/><path d=\"M13 17 L11 9 L17 6.5 Q20 10 23 6.5 L29 9 L27 17\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><path d=\"M17 6.5 Q20 10 23 6.5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.3\"/></g>"],["rq_h_fridge","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"4.5\" width=\"22\" height=\"31\" rx=\"3\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"9\" y1=\"16\" x2=\"31\" y2=\"16\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><line x1=\"12.5\" y1=\"8.5\" x2=\"12.5\" y2=\"12.5\" stroke=\"#facc15\" stroke-width=\"2\"/><line x1=\"12.5\" y1=\"20\" x2=\"12.5\" y2=\"27\" stroke=\"#facc15\" stroke-width=\"2\"/><circle cx=\"27\" cy=\"10\" r=\"1.2\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><polygon points=\"24.0,22.0 24.7,24.3 27.0,25.0 24.7,25.7 24.0,28.0 23.3,25.7 21.0,25.0 23.3,24.3\" fill=\"#facc15\"/></g>"],["rq_h_pan","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"16.5\" cy=\"22\" r=\"11\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"16.5\" cy=\"22\" r=\"7.2\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"1\"/><path d=\"M27 20 L37 16 Q38 16.5 37.5 18 L28 24\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M13 22 Q15 18 19 19\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.3\"/><circle cx=\"21\" cy=\"24\" r=\"1.6\" fill=\"#9f1239\" stroke=\"#facc15\" stroke-width=\"0.8\"/></g>"],["rq_h_switch","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"6\" width=\"20\" height=\"28\" rx=\"3.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"16.5\" y=\"11\" width=\"7\" height=\"18\" rx=\"3\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"1.2\"/><rect x=\"16.8\" y=\"13\" width=\"6.4\" height=\"8\" rx=\"2.5\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.6\"/><circle cx=\"20\" cy=\"16\" r=\"1.4\" fill=\"#18181b\" stroke=\"#18181b\" stroke-width=\"0.5\"/><circle cx=\"13.5\" cy=\"9\" r=\"0.9\" fill=\"#fef08a\" stroke=\"#fef08a\" stroke-width=\"0.4\"/><circle cx=\"26.5\" cy=\"9\" r=\"0.9\" fill=\"#fef08a\" stroke=\"#fef08a\" stroke-width=\"0.4\"/><circle cx=\"13.5\" cy=\"31\" r=\"0.9\" fill=\"#fef08a\" stroke=\"#fef08a\" stroke-width=\"0.4\"/><circle cx=\"26.5\" cy=\"31\" r=\"0.9\" fill=\"#fef08a\" stroke=\"#fef08a\" stroke-width=\"0.4\"/></g>"],["rq_h_sponge","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"14\" width=\"24\" height=\"15\" rx=\"3.5\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"8\" y=\"24\" width=\"24\" height=\"5\" rx=\"2.5\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><circle cx=\"13\" cy=\"18\" r=\"1.4\" fill=\"#18181b\"/><circle cx=\"19\" cy=\"17\" r=\"1.4\" fill=\"#18181b\"/><circle cx=\"25\" cy=\"19\" r=\"1.4\" fill=\"#18181b\"/><circle cx=\"29\" cy=\"17\" r=\"1.4\" fill=\"#18181b\"/><circle cx=\"16\" cy=\"21\" r=\"1.4\" fill=\"#18181b\"/><circle cx=\"23\" cy=\"22\" r=\"1.4\" fill=\"#18181b\"/><path d=\"M12 10 Q14 7 17 9 M22 8 Q25 5 27 7\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.1\"/></g>"]],"craft":[["rq_c_tablet","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"7\" width=\"24\" height=\"26\" rx=\"3.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"11\" y=\"10\" width=\"18\" height=\"18\" rx=\"1.5\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"1\"/><path d=\"M14 24 Q17 15 21 19 T27 13\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"30.5\" r=\"1.2\" fill=\"#fef08a\" stroke=\"#fef08a\" stroke-width=\"0.5\"/><path d=\"M27 35 L36 26 L34 24 L25 33 Z\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"36\" y1=\"26\" x2=\"37\" y2=\"25\" stroke=\"#9f1239\" stroke-width=\"1.8\"/></g>"],["rq_c_palette","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6 C11 6 5 12 5 19 C5 27 11 33 18 33 C22 33 22 29 19 27 C17 25 19 22 22 22 H28 C32 22 35 19 35 15 C35 10 28 6 20 6 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"13\" cy=\"14\" r=\"2.4\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"0.9\"/><circle cx=\"20\" cy=\"11\" r=\"2.4\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"0.9\"/><circle cx=\"27\" cy=\"13.5\" r=\"2.4\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"0.9\"/><circle cx=\"12\" cy=\"22\" r=\"2.4\" fill=\"#fef9c3\" stroke=\"#fef08a\" stroke-width=\"0.9\"/></g>"],["rq_c_camera","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"12\" width=\"30\" height=\"20\" rx=\"3.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"13\" y=\"8\" width=\"9\" height=\"4.5\" rx=\"1.5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><circle cx=\"20\" cy=\"22\" r=\"7.3\" fill=\"#0c0e14\" stroke=\"#facc15\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"22\" r=\"4.3\" fill=\"#7f1d1d\" stroke=\"#eab308\" stroke-width=\"1\"/><circle cx=\"18.3\" cy=\"20.3\" r=\"1.2\" fill=\"#fef9c3\" stroke=\"#fef9c3\" stroke-width=\"0.4\"/><circle cx=\"30\" cy=\"16\" r=\"1.4\" fill=\"#9f1239\" stroke=\"#facc15\" stroke-width=\"0.8\"/></g>"],["rq_c_piano","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"10\" width=\"30\" height=\"21\" rx=\"2.5\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"11\" y1=\"10\" x2=\"11\" y2=\"31\" stroke=\"#18181b\" stroke-width=\"1\"/><line x1=\"17\" y1=\"10\" x2=\"17\" y2=\"31\" stroke=\"#18181b\" stroke-width=\"1\"/><line x1=\"23\" y1=\"10\" x2=\"23\" y2=\"31\" stroke=\"#18181b\" stroke-width=\"1\"/><line x1=\"29\" y1=\"10\" x2=\"29\" y2=\"31\" stroke=\"#18181b\" stroke-width=\"1\"/><rect x=\"8.5\" y=\"10\" width=\"3.5\" height=\"13\" rx=\"0.8\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1\"/><rect x=\"14.5\" y=\"10\" width=\"3.5\" height=\"13\" rx=\"0.8\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1\"/><rect x=\"20.5\" y=\"10\" width=\"3.5\" height=\"13\" rx=\"0.8\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1\"/><rect x=\"26.5\" y=\"10\" width=\"3.5\" height=\"13\" rx=\"0.8\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1\"/><line x1=\"5\" y1=\"34\" x2=\"35\" y2=\"34\" stroke=\"#eab308\" stroke-width=\"1.4\"/></g>"],["rq_c_gramophone","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"27\" width=\"24\" height=\"6\" rx=\"2\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"27\" x2=\"20\" y2=\"20\" stroke=\"#facc15\" stroke-width=\"2\"/><path d=\"M20 20 Q12 17 9 7 Q17 6 26 10 Q24 17 20 20\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><line x1=\"12\" y1=\"12\" x2=\"23\" y2=\"12.5\" stroke=\"#18181b\" stroke-width=\"0.9\"/><circle cx=\"26\" cy=\"30\" r=\"1.4\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/><circle cx=\"14\" cy=\"30\" r=\"1.4\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/></g>"],["rq_c_spool","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"6\" width=\"18\" height=\"4\" rx=\"1.5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><rect x=\"11\" y=\"30\" width=\"18\" height=\"4\" rx=\"1.5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><rect x=\"13\" y=\"10\" width=\"14\" height=\"20\" rx=\"1\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><line x1=\"13\" y1=\"12\" x2=\"27\" y2=\"14\" stroke=\"#7f1d1d\" stroke-width=\"0.9\"/><line x1=\"13\" y1=\"16\" x2=\"27\" y2=\"18\" stroke=\"#7f1d1d\" stroke-width=\"0.9\"/><line x1=\"13\" y1=\"20\" x2=\"27\" y2=\"22\" stroke=\"#7f1d1d\" stroke-width=\"0.9\"/><line x1=\"13\" y1=\"24\" x2=\"27\" y2=\"26\" stroke=\"#7f1d1d\" stroke-width=\"0.9\"/><line x1=\"13\" y1=\"28\" x2=\"27\" y2=\"30\" stroke=\"#7f1d1d\" stroke-width=\"0.9\"/><path d=\"M27 26 Q34 26 34 32 Q34 36 30 35\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.5\"/></g>"],["rq_c_scissors","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"11\" cy=\"29\" r=\"4.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"24\" cy=\"29\" r=\"4.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M14 25.5 L30 6 L28.5 5.5 L11.5 24\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"1\"/><path d=\"M22 25.5 L9.5 7 L11 6.3 L25 23\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"19\" cy=\"19\" r=\"1.2\" fill=\"#18181b\" stroke=\"#18181b\" stroke-width=\"0.4\"/></g>"],["rq_c_brush","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"29\" y1=\"6\" x2=\"17\" y2=\"22\" stroke=\"#facc15\" stroke-width=\"3.2\"/><path d=\"M17 22 Q10 22 9 30 Q9 35 14 34 Q21 33 21 26 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><path d=\"M17 22 L21 26\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><line x1=\"27\" y1=\"8\" x2=\"30\" y2=\"10.5\" stroke=\"#fef08a\" stroke-width=\"1.4\"/></g>"],["rq_c_violin","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 9 Q14 9 14 15 Q14 18 17 19 Q10 22 10 27 Q10 35 20 35 Q30 35 30 27 Q30 22 23 19 Q26 18 26 15 Q26 9 20 9 Z\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"4\" x2=\"20\" y2=\"24\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M16.5 22 V25 M23.5 22 V25\" fill=\"none\" stroke=\"#18181b\" stroke-width=\"1.2\"/><rect x=\"16\" y=\"28\" width=\"8\" height=\"2\" rx=\"0.8\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1\"/><path d=\"M9 13 L31 28\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.2\"/></g>"],["rq_c_masks","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 9 H21 V20 Q21 28 13 28 Q5 28 5 20 Z\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><path d=\"M19 13 H35 V24 Q35 33 27 33 Q19 33 19 24 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><line x1=\"8.5\" y1=\"16\" x2=\"11.5\" y2=\"16\" stroke=\"#18181b\" stroke-width=\"1.6\"/><line x1=\"14.5\" y1=\"16\" x2=\"17.5\" y2=\"16\" stroke=\"#18181b\" stroke-width=\"1.6\"/><path d=\"M9 22 Q13 25 17 22\" fill=\"none\" stroke=\"#18181b\" stroke-width=\"1.5\"/><path d=\"M22.5 21 Q24 19.5 25.5 21 M28.5 21 Q30 19.5 31.5 21\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.4\"/><path d=\"M24 28 Q27 25.5 30 28\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.4\"/></g>"],["rq_c_pencil","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"9,31 11,24 27,8 32,13 16,29\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><polygon points=\"9,31 11,24 16,29\" fill=\"#fef9c3\" stroke=\"#fef08a\" stroke-width=\"1\"/><line x1=\"11\" y1=\"24\" x2=\"16\" y2=\"29\" stroke=\"#fef08a\" stroke-width=\"1\"/><path d=\"M27 8 L32 13\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"2.2\"/><line x1=\"22\" y1=\"14\" x2=\"27\" y2=\"19\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"9\" cy=\"31\" r=\"1\" fill=\"#18181b\" stroke=\"#18181b\" stroke-width=\"0.3\"/></g>"],["rq_c_sketchbook","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"6\" width=\"22\" height=\"28\" rx=\"2.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"13\" y1=\"6\" x2=\"13\" y2=\"34\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><path d=\"M17 24 Q20 13 25 17 Q28 21 23 26\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.6\"/><circle cx=\"24\" cy=\"14\" r=\"1.6\" fill=\"#9f1239\" stroke=\"#facc15\" stroke-width=\"0.8\"/><circle cx=\"10.7\" cy=\"11\" r=\"0.8\" fill=\"#fef08a\"/><circle cx=\"10.7\" cy=\"17\" r=\"0.8\" fill=\"#fef08a\"/><circle cx=\"10.7\" cy=\"23\" r=\"0.8\" fill=\"#fef08a\"/><circle cx=\"10.7\" cy=\"29\" r=\"0.8\" fill=\"#fef08a\"/></g>"],["rq_c_quill","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M32 5 C22 6 13 14 12 25 L22 22 C29 19 32 12 32 5 Z\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><line x1=\"10\" y1=\"33\" x2=\"27\" y2=\"12\" stroke=\"#eab308\" stroke-width=\"1.6\"/><path d=\"M15 21 L22 22\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.1\"/><rect x=\"7\" y=\"30\" width=\"10\" height=\"5\" rx=\"2\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><line x1=\"9\" y1=\"32.5\" x2=\"15\" y2=\"32.5\" stroke=\"#facc15\" stroke-width=\"1\"/></g>"],["rq_c_music","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 27 V10 L30 7 V24\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2.6\"/><line x1=\"15\" y1=\"14\" x2=\"30\" y2=\"11\" stroke=\"#facc15\" stroke-width=\"2.4\"/><circle cx=\"11.5\" cy=\"28\" r=\"4.2\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"26.5\" cy=\"25\" r=\"4.2\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><polygon points=\"34.0,27.8 34.5,29.5 36.2,30.0 34.5,30.5 34.0,32.2 33.5,30.5 31.8,30.0 33.5,29.5\" fill=\"#fef9c3\"/></g>"],["rq_c_reel","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"13.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"20\" r=\"3.2\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.6\"/><circle cx=\"27.6\" cy=\"20.0\" r=\"2.6\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><circle cx=\"22.348797036789634\" cy=\"27.227942479016296\" r=\"2.6\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><circle cx=\"13.851355247332284\" cy=\"24.467008809650117\" r=\"2.6\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><circle cx=\"13.851420880954187\" cy=\"15.532900849898917\" r=\"2.6\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><circle cx=\"22.348180432856818\" cy=\"12.771857178033326\" r=\"2.6\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><path d=\"M32 32 L37 35\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.4\"/></g>"],["rq_c_yarn","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"18\" cy=\"22\" r=\"11.5\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M8 19 Q18 15 28 21 M7.5 24 Q18 20 29 26 M10 29 Q18 26 26 30 M12 13 Q20 13 25 17\" fill=\"none\" stroke=\"#7f1d1d\" stroke-width=\"1.2\"/><path d=\"M27 27 Q34 26 34 32 Q34 36 29 35\" fill=\"none\" stroke=\"#9f1239\" stroke-width=\"1.6\"/><line x1=\"22\" y1=\"9\" x2=\"36\" y2=\"22\" stroke=\"#facc15\" stroke-width=\"1.6\"/><circle cx=\"36\" cy=\"22\" r=\"1.4\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/></g>"]],"mystic":[["rq_m_tarot","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"5\" width=\"18\" height=\"30\" rx=\"3\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"13.5\" y=\"7.5\" width=\"13\" height=\"25\" rx=\"1.5\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"1\"/><polygon points=\"20.0,14.6 21.3,18.7 25.4,20.0 21.3,21.3 20.0,25.4 18.7,21.3 14.6,20.0 18.7,18.7\" fill=\"#facc15\"/><circle cx=\"20\" cy=\"20\" r=\"2\" fill=\"#9f1239\" stroke=\"#18181b\" stroke-width=\"0.8\"/><path d=\"M13.5 12 Q20 6.5 26.5 12\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1\"/><polygon points=\"20,8.4 21.28,10 20,11.6 18.72,10\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"0.8\"/></g>"],["rq_m_ball","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"17\" r=\"11.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"17\" r=\"8\" fill=\"#7f1d1d\" stroke=\"#eab308\" stroke-width=\"1\"/><path d=\"M14 13 Q16 9.5 20 9.5\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.5\"/><polygon points=\"21.0,14.8 21.8,17.2 24.2,18.0 21.8,18.8 21.0,21.2 20.2,18.8 17.8,18.0 20.2,17.2\" fill=\"#facc15\"/><path d=\"M10 29 Q20 26 30 29 L33 34 H7 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><line x1=\"11\" y1=\"31.5\" x2=\"29\" y2=\"31.5\" stroke=\"#eab308\" stroke-width=\"1\"/></g>"],["rq_m_zodiac","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"14\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"20\" r=\"9.5\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"1.1\"/><circle cx=\"20\" cy=\"20\" r=\"2.3\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/><line x1=\"29.5\" y1=\"20.0\" x2=\"34.0\" y2=\"20.0\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"28.227243436709948\" y1=\"24.74999636137893\" x2=\"32.12435874883572\" y2=\"26.99999463782158\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"24.750007277239355\" y1=\"28.227237134431775\" x2=\"27.000010724352734\" y2=\"32.12434946126788\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"20.00001260455152\" y1=\"29.499999999991637\" x2=\"20.000018575128557\" y2=\"33.99999999998768\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"15.250014554489859\" y1=\"28.22724973897364\" x2=\"13.000021448721897\" y2=\"32.12436803638221\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"11.77276916786088\" y1=\"24.750018193091414\" x2=\"7.8756598263212965\" y2=\"27.00002681087156\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"10.500000000033447\" y1=\"20.00002520910304\" x2=\"6.00000000004929\" y2=\"20.000037150257114\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"11.772743958777154\" y1=\"15.250025470367007\" x2=\"7.875622676092647\" y2=\"13.000037535277695\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"15.24997089106488\" y1=\"11.772775470168021\" x2=\"12.999957102621927\" y2=\"7.875669113931821\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"19.99996218634545\" y1=\"10.500000000075257\" x2=\"19.999944274614347\" y2=\"6.000000000110905\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"24.749963613747486\" y1=\"11.772737656542432\" x2=\"26.999946378154192\" y2=\"7.875613388588848\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"28.22721822751036\" y1=\"15.249959975229544\" x2=\"32.12432159843632\" y2=\"12.99994101612775\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><path d=\"M20 12 L23 20 L20 28 L17 20 Z\" fill=\"#9f1239\" stroke=\"#facc15\" stroke-width=\"1\"/></g>"],["rq_m_pendulum","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"20\" y1=\"4\" x2=\"20\" y2=\"19\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><path d=\"M20 19 L26 27 L20 35 L14 27 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"19\" x2=\"20\" y2=\"35\" stroke=\"#facc15\" stroke-width=\"0.9\"/><line x1=\"14\" y1=\"27\" x2=\"26\" y2=\"27\" stroke=\"#facc15\" stroke-width=\"0.9\"/><circle cx=\"20\" cy=\"4\" r=\"1.6\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/><path d=\"M8 9 Q5 19 8 29 M32 9 Q35 19 32 29\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/></g>"],["rq_m_candlestick","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"16\" y=\"9\" width=\"8\" height=\"17\" rx=\"2\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><path d=\"M20 3 Q16 8 20 10 Q24 8 20 3 Z\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><path d=\"M10 24 Q10 28 16 28 H24 Q30 28 30 24\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.8\"/><line x1=\"20\" y1=\"28\" x2=\"20\" y2=\"32\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M12 34 H28\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"2.2\"/><path d=\"M15 31 Q20 34 25 31\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.2\"/></g>"],["rq_m_rune","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5 L32 13 L28 32 H12 L8 13 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><path d=\"M20 10 V28 M20 15 L26 20 L20 25\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2\"/><circle cx=\"20\" cy=\"20\" r=\"14\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"0.5\"/></g>"],["rq_m_eye","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"20,6 35,31 5,31\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><path d=\"M10.5 24 Q20 16 29.5 24 Q20 32 10.5 24 Z\" fill=\"#7f1d1d\" stroke=\"#facc15\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"24\" r=\"3\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"20\" cy=\"24\" r=\"1.2\" fill=\"#18181b\" stroke=\"#18181b\" stroke-width=\"0.4\"/><line x1=\"20\" y1=\"2\" x2=\"20\" y2=\"4\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><line x1=\"8\" y1=\"8\" x2=\"10\" y2=\"10\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><line x1=\"32\" y1=\"8\" x2=\"30\" y2=\"10\" stroke=\"#fef08a\" stroke-width=\"1.3\"/></g>"],["rq_m_d20","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"20,4 34,13 34,27 20,36 6,27 6,13\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><polygon points=\"20,13 27,26 13,26\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"20\" y1=\"4\" x2=\"20\" y2=\"13\" stroke=\"#eab308\" stroke-width=\"1\"/><line x1=\"34\" y1=\"13\" x2=\"27\" y2=\"26\" stroke=\"#eab308\" stroke-width=\"1\"/><line x1=\"34\" y1=\"27\" x2=\"27\" y2=\"26\" stroke=\"#eab308\" stroke-width=\"1\"/><line x1=\"20\" y1=\"36\" x2=\"13\" y2=\"26\" stroke=\"#eab308\" stroke-width=\"1\"/><line x1=\"6\" y1=\"27\" x2=\"13\" y2=\"26\" stroke=\"#eab308\" stroke-width=\"1\"/><line x1=\"6\" y1=\"13\" x2=\"13\" y2=\"26\" stroke=\"#eab308\" stroke-width=\"1\"/><polygon points=\"20.0,19.0 20.5,20.5 22.0,21.0 20.5,21.5 20.0,23.0 19.5,21.5 18.0,21.0 19.5,20.5\" fill=\"#facc15\"/></g>"],["rq_m_planchette","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6 Q32 8 33 21 Q31 32 20 34 Q9 32 7 21 Q8 8 20 6 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"20\" r=\"5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"20\" r=\"1.2\" fill=\"#fef9c3\" stroke=\"#fef9c3\" stroke-width=\"0.4\"/><polygon points=\"11.5,10.8 12.0,12.5 13.7,13.0 12.0,13.5 11.5,15.2 11.0,13.5 9.3,13.0 11.0,12.5\" fill=\"#facc15\"/><polygon points=\"28.5,10.8 29.0,12.5 30.7,13.0 29.0,13.5 28.5,15.2 28.0,13.5 26.3,13.0 28.0,12.5\" fill=\"#facc15\"/><path d=\"M14 29 Q20 32 26 29\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.3\"/></g>"],["rq_m_ghost","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 34 V19 Q10 6 20 6 Q30 6 30 19 V34 L26 30.5 L23 34 L20 30.5 L17 34 L14 30.5 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"16\" cy=\"18\" r=\"1.9\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/><circle cx=\"24\" cy=\"18\" r=\"1.9\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/><circle cx=\"20\" cy=\"24\" r=\"2\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"0.9\"/><polygon points=\"14,8.5 16,4 20,7 24,4 26,8.5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1\"/></g>"],["rq_m_moon","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M25 6 A14 14 0 1 0 34 26 A11 11 0 1 1 25 6 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><path d=\"M22 9 A11 11 0 1 0 30 24\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1\"/><polygon points=\"30.0,8.0 30.7,10.3 33.0,11.0 30.7,11.7 30.0,14.0 29.3,11.7 27.0,11.0 29.3,10.3\" fill=\"#facc15\"/><polygon points=\"33.0,17.2 33.4,18.6 34.8,19.0 33.4,19.4 33.0,20.8 32.6,19.4 31.2,19.0 32.6,18.6\" fill=\"#fef9c3\"/><polygon points=\"26.0,28.4 26.4,29.6 27.6,30.0 26.4,30.4 26.0,31.6 25.6,30.4 24.4,30.0 25.6,29.6\" fill=\"#fef9c3\"/></g>"],["rq_m_chalice","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 7 H30 Q31 18 25 22 Q22 24 22 27 H18 Q18 24 15 22 Q9 18 10 7 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M11 12 H29\" fill=\"none\" stroke=\"#9f1239\" stroke-width=\"3\"/><rect x=\"16\" y=\"27\" width=\"8\" height=\"2.6\" rx=\"1.2\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><path d=\"M10 35 H30 L27 31.5 H13 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><polygon points=\"20,15.8 21.76,18 20,20.2 18.24,18\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"0.8\"/></g>"],["rq_m_amulet","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"20\" y1=\"3\" x2=\"12\" y2=\"14\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><line x1=\"20\" y1=\"3\" x2=\"28\" y2=\"14\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M12 14 H28 V26 L20 35 L12 26 Z\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><polygon points=\"20,16 24.8,22 20,28 15.2,22\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"0.8\"/><path d=\"M14.5 17 H25.5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1\"/><circle cx=\"20\" cy=\"22\" r=\"1.6\" fill=\"#fef9c3\" stroke=\"#fef9c3\" stroke-width=\"0.4\"/></g>"],["rq_m_spiral","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 20 C20 17 24 17 24 20 C24 25 16 25 16 19 C16 12 27 12 27 20 C27 29 12 29 12 19 C12 8 31 8 31 20 C31 33 8 33 8 19\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2.2\"/><polygon points=\"33.0,6.4 33.6,8.4 35.6,9.0 33.6,9.6 33.0,11.6 32.4,9.6 30.4,9.0 32.4,8.4\" fill=\"#fef9c3\"/><polygon points=\"7.0,29.2 7.4,30.6 8.8,31.0 7.4,31.4 7.0,32.8 6.6,31.4 5.2,31.0 6.6,30.6\" fill=\"#fef9c3\"/></g>"],["rq_m_incense","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 25 Q9 32 15 32 H25 Q31 32 31 25 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"8\" y=\"22\" width=\"24\" height=\"4\" rx=\"1.5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><path d=\"M16 22 V15 Q16 10 20 10 Q24 10 24 15 V22\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><path d=\"M19 8 Q16 6 19 4.5 Q21 3.5 20 2.2\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.1\"/><path d=\"M24 9 Q26.5 6.5 25 4.5\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.1\"/><line x1=\"12\" y1=\"35.5\" x2=\"28\" y2=\"35.5\" stroke=\"#eab308\" stroke-width=\"1.4\"/></g>"],["rq_m_cat","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 33 V21 Q9 13 20 13 Q31 13 31 21 V33 Z\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><polygon points=\"10,17 10,6 17,13\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><polygon points=\"30,17 30,6 23,13\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><circle cx=\"15.5\" cy=\"21\" r=\"2.2\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/><circle cx=\"24.5\" cy=\"21\" r=\"2.2\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/><line x1=\"15.5\" y1=\"19.5\" x2=\"15.5\" y2=\"22.5\" stroke=\"#0c0e14\" stroke-width=\"1\"/><line x1=\"24.5\" y1=\"19.5\" x2=\"24.5\" y2=\"22.5\" stroke=\"#0c0e14\" stroke-width=\"1\"/><polygon points=\"20,24 18.6,25.8 21.4,25.8\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"0.8\"/><path d=\"M13 28 Q16 31 20 28 Q24 31 27 28\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1\"/><rect x=\"11\" y=\"31\" width=\"18\" height=\"2.6\" rx=\"1.2\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1\"/></g>"]],"content":[["rq_ct_onair","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"10\" width=\"30\" height=\"20\" rx=\"4\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><rect x=\"8\" y=\"13\" width=\"24\" height=\"14\" rx=\"2.5\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"1\"/><circle cx=\"12.5\" cy=\"20\" r=\"2\" fill=\"#9f1239\" stroke=\"#facc15\" stroke-width=\"0.8\"/><line x1=\"17\" y1=\"17\" x2=\"28\" y2=\"17\" stroke=\"#facc15\" stroke-width=\"1.5\"/><line x1=\"17\" y1=\"21\" x2=\"26\" y2=\"21\" stroke=\"#eab308\" stroke-width=\"1.4\"/><line x1=\"17\" y1=\"25\" x2=\"23\" y2=\"25\" stroke=\"#eab308\" stroke-width=\"1.4\"/><line x1=\"8\" y1=\"33\" x2=\"12\" y2=\"33\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><line x1=\"28\" y1=\"33\" x2=\"32\" y2=\"33\" stroke=\"#fef08a\" stroke-width=\"1.4\"/></g>"],["rq_ct_curtain","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"5\" width=\"28\" height=\"4\" rx=\"1.5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M6 9 Q9 22 6 34 H18 Q20 22 14 9 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><path d=\"M34 9 Q31 22 34 34 H22 Q20 22 26 9 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><path d=\"M9 14 Q11 22 9 31 M31 14 Q29 22 31 31\" fill=\"none\" stroke=\"#7f1d1d\" stroke-width=\"1\"/><polygon points=\"20,28 22,31 20,34 18,31\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"0.8\"/><rect x=\"5\" y=\"34\" width=\"30\" height=\"2.2\" rx=\"1\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1\"/></g>"],["rq_ct_mic","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"14\" y=\"5\" width=\"12\" height=\"17\" rx=\"6\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"14\" y1=\"10\" x2=\"26\" y2=\"10\" stroke=\"#18181b\" stroke-width=\"1\"/><line x1=\"14\" y1=\"14\" x2=\"26\" y2=\"14\" stroke=\"#18181b\" stroke-width=\"1\"/><line x1=\"14\" y1=\"18\" x2=\"26\" y2=\"18\" stroke=\"#18181b\" stroke-width=\"1\"/><path d=\"M10 18 Q10 27 20 27 Q30 27 30 18\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.8\"/><line x1=\"20\" y1=\"27\" x2=\"20\" y2=\"32\" stroke=\"#facc15\" stroke-width=\"2\"/><line x1=\"14\" y1=\"33\" x2=\"26\" y2=\"33\" stroke=\"#facc15\" stroke-width=\"2.2\"/></g>"],["rq_ct_trophy","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 7 H28 V16 Q28 23 20 24 Q12 23 12 16 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M12 10 Q6 10 7 15 Q8 19 13 19 M28 10 Q34 10 33 15 Q32 19 27 19\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"24\" x2=\"20\" y2=\"29\" stroke=\"#facc15\" stroke-width=\"2\"/><rect x=\"14\" y=\"29\" width=\"12\" height=\"4\" rx=\"1.3\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><polygon points=\"20.0,11.5 20.7,13.8 23.0,14.5 20.7,15.2 20.0,17.5 19.3,15.2 17.0,14.5 19.3,13.8\" fill=\"#fef9c3\"/></g>"],["rq_ct_ticket","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12 H35 V17 A3 3 0 0 0 35 23 V28 H5 V23 A3 3 0 0 0 5 17 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M26 12 V28\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><polygon points=\"15.5,15.8 16.5,19.0 19.7,20.0 16.5,21.0 15.5,24.2 14.5,21.0 11.3,20.0 14.5,19.0\" fill=\"#fef9c3\"/><circle cx=\"29.5\" cy=\"16\" r=\"0.8\" fill=\"#fef08a\"/><circle cx=\"29.5\" cy=\"20\" r=\"0.8\" fill=\"#fef08a\"/><circle cx=\"29.5\" cy=\"24\" r=\"0.8\" fill=\"#fef08a\"/></g>"],["rq_ct_spotlight","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 8 L17 5 L22 13 L14 16 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><line x1=\"11\" y1=\"16\" x2=\"8\" y2=\"22\" stroke=\"#facc15\" stroke-width=\"2\"/><path d=\"M22 13 L36 30 L19 33 L14 16 Z\" fill=\"rgba(250,204,21,.35)\" stroke=\"none\" stroke-width=\"0\"/><path d=\"M20 14 L34 31 L21 34\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.1\"/><rect x=\"4\" y=\"33\" width=\"18\" height=\"3\" rx=\"1.2\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><path d=\"M24 20 L32 29\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1\"/></g>"],["rq_ct_hash","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 7 L12 33 M26 7 L23 33 M7 14 H34 M6 25 H33\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2.6\"/><path d=\"M15 7 L12 33 M26 7 L23 33\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"0.8\"/><polygon points=\"33,4.4 35.08,7 33,9.6 30.92,7\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"0.8\"/></g>"],["rq_ct_comment","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 9 H33 Q35 9 35 11 V24 Q35 26 33 26 H21 L13 33 V26 H7 Q5 26 5 24 V11 Q5 9 7 9 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"14\" cy=\"17.5\" r=\"1.7\" fill=\"#facc15\"/><circle cx=\"20\" cy=\"17.5\" r=\"1.7\" fill=\"#facc15\"/><circle cx=\"26\" cy=\"17.5\" r=\"1.7\" fill=\"#facc15\"/></g>"],["rq_ct_megaphone","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 17 H13 L28 9 V31 L13 23 H6 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"12\" y1=\"23\" x2=\"14\" y2=\"32\" stroke=\"#facc15\" stroke-width=\"2.6\"/><path d=\"M32 15 Q35 20 32 25\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"6\" y1=\"17\" x2=\"6\" y2=\"23\" stroke=\"#facc15\" stroke-width=\"2\"/><polygon points=\"33.0,6.6 33.6,8.4 35.4,9.0 33.6,9.6 33.0,11.4 32.4,9.6 30.6,9.0 32.4,8.4\" fill=\"#fef9c3\"/></g>"],["rq_ct_play","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"14\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"20\" r=\"11\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"1\"/><polygon points=\"17,13.5 28,20 17,26.5\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.3\"/></g>"],["rq_ct_chair","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 5 H27 L28 19 H12 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M10 19 H30 V24 H10 Z\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><line x1=\"11\" y1=\"24\" x2=\"9\" y2=\"34\" stroke=\"#facc15\" stroke-width=\"2.2\"/><line x1=\"29\" y1=\"24\" x2=\"31\" y2=\"34\" stroke=\"#facc15\" stroke-width=\"2.2\"/><line x1=\"9\" y1=\"13\" x2=\"9\" y2=\"24\" stroke=\"#facc15\" stroke-width=\"1.8\"/><line x1=\"31\" y1=\"13\" x2=\"31\" y2=\"24\" stroke=\"#facc15\" stroke-width=\"1.8\"/><rect x=\"5\" y=\"12\" width=\"8\" height=\"2\" rx=\"1\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.1\"/><rect x=\"27\" y=\"12\" width=\"8\" height=\"2\" rx=\"1\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.1\"/></g>"],["rq_ct_filmclap","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"15\" width=\"28\" height=\"18\" rx=\"2.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M6 15 L9 7 L34 11.5 L33 15 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><path d=\"M13 8 L16 14.5 M20 9 L23 15 M27 10.3 L30 15\" fill=\"none\" stroke=\"#18181b\" stroke-width=\"2\"/><polygon points=\"20.0,20.6 20.8,23.2 23.4,24.0 20.8,24.8 20.0,27.4 19.2,24.8 16.6,24.0 19.2,23.2\" fill=\"#facc15\"/></g>"],["rq_ct_tv","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"8\" width=\"30\" height=\"21\" rx=\"3\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"8\" y=\"11\" width=\"24\" height=\"15\" rx=\"1.5\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"1\"/><path d=\"M13 24 L16 16 L20 22 L24 14 L28 24\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.5\"/><line x1=\"14\" y1=\"33\" x2=\"26\" y2=\"33\" stroke=\"#facc15\" stroke-width=\"2\"/><line x1=\"20\" y1=\"29\" x2=\"20\" y2=\"33\" stroke=\"#fef08a\" stroke-width=\"1.5\"/></g>"]],"shop":[["rq_sh_cart","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 8 H10 L13 24 H30 L33 13 H11.5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"30\" r=\"2.6\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><circle cx=\"28\" cy=\"30\" r=\"2.6\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><path d=\"M14 16 H31.5 M14.5 20 H30.5\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.3\"/></g>"],["rq_sh_bag","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 15 H31 L33 34 H7 Z\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M14.5 15 V10.5 Q14.5 5.5 20 5.5 Q25.5 5.5 25.5 10.5 V15\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2.2\"/><polygon points=\"20.0,20.2 21.1,23.4 24.3,24.5 21.1,25.6 20.0,28.8 18.9,25.6 15.7,24.5 18.9,23.4\" fill=\"#facc15\"/><path d=\"M10 19 H30\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1\"/></g>"],["rq_sh_gift","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"15\" width=\"28\" height=\"19\" rx=\"2\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"5\" y=\"11\" width=\"30\" height=\"6\" rx=\"1.5\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"11\" x2=\"20\" y2=\"34\" stroke=\"#facc15\" stroke-width=\"3\"/><path d=\"M20 11 Q14 3 11 7 Q9 10 20 11 Q31 10 29 7 Q26 3 20 11\" fill=\"#eab308\" stroke=\"#facc15\" stroke-width=\"1.3\"/></g>"],["rq_sh_wallet","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 12 Q7 9 10 9 H29 V13\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"6\" y=\"12\" width=\"29\" height=\"21\" rx=\"3.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M26 18.5 H35 V27.5 H26 Q22 27.5 22 23 Q22 18.5 26 18.5 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><circle cx=\"27\" cy=\"23\" r=\"1.5\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/><line x1=\"10\" y1=\"18\" x2=\"19\" y2=\"18\" stroke=\"#eab308\" stroke-width=\"1.2\"/><line x1=\"10\" y1=\"22\" x2=\"16\" y2=\"22\" stroke=\"#eab308\" stroke-width=\"1.2\"/></g>"],["rq_sh_blackcard","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"10\" width=\"30\" height=\"20\" rx=\"3.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"10\" y=\"15\" width=\"8\" height=\"6.5\" rx=\"1.3\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"10\" y1=\"18.2\" x2=\"18\" y2=\"18.2\" stroke=\"#18181b\" stroke-width=\"0.8\"/><line x1=\"14\" y1=\"15\" x2=\"14\" y2=\"21.5\" stroke=\"#18181b\" stroke-width=\"0.8\"/><line x1=\"11\" y1=\"26\" x2=\"22\" y2=\"26\" stroke=\"#facc15\" stroke-width=\"1.4\"/><circle cx=\"28\" cy=\"24.5\" r=\"3.6\" fill=\"#9f1239\" stroke=\"#eab308\" stroke-width=\"1\"/><circle cx=\"31\" cy=\"24.5\" r=\"3.6\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1\"/></g>"],["rq_sh_coinbag","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 12 Q8 19 9 28 Q10 34 20 34 Q30 34 31 28 Q32 19 27 12 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M13 12 L11 7 Q16 9 20 7 Q24 9 29 7 L27 12\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><line x1=\"14\" y1=\"12\" x2=\"26\" y2=\"12\" stroke=\"#facc15\" stroke-width=\"2\"/><circle cx=\"20\" cy=\"24\" r=\"5\" fill=\"#eab308\" stroke=\"#facc15\" stroke-width=\"1.3\"/><path d=\"M18.5 24 H21.5 M20 21.5 V26.5\" fill=\"none\" stroke=\"#18181b\" stroke-width=\"1.2\"/></g>"],["rq_sh_receipt","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 5 H30 V35 L27 32.7 L23.5 35 L20 32.7 L16.5 35 L13 32.7 L10 35 Z\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"14\" y1=\"11\" x2=\"26\" y2=\"11\" stroke=\"#18181b\" stroke-width=\"1.6\"/><line x1=\"14\" y1=\"16\" x2=\"25\" y2=\"16\" stroke=\"#eab308\" stroke-width=\"1.3\"/><line x1=\"14\" y1=\"20.5\" x2=\"26\" y2=\"20.5\" stroke=\"#eab308\" stroke-width=\"1.3\"/><line x1=\"14\" y1=\"25\" x2=\"21\" y2=\"25\" stroke=\"#eab308\" stroke-width=\"1.3\"/><line x1=\"22\" y1=\"28.5\" x2=\"26\" y2=\"28.5\" stroke=\"#9f1239\" stroke-width=\"2\"/></g>"],["rq_sh_tag","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 20.5 L20.5 7 H33 V19.5 L19.5 33 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><circle cx=\"27.5\" cy=\"12.5\" r=\"2.2\" fill=\"#0c0e14\" stroke=\"#18181b\" stroke-width=\"0.8\"/><path d=\"M12 22 L19 15\" fill=\"none\" stroke=\"#18181b\" stroke-width=\"1.8\"/><polygon points=\"21.5,21.9 22.1,23.9 24.1,24.5 22.1,25.1 21.5,27.1 20.9,25.1 18.9,24.5 20.9,23.9\" fill=\"#fef9c3\"/></g>"],["rq_sh_coupon","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12 H35 V17.5 A2.5 2.5 0 0 0 35 22.5 V28 H5 V22.5 A2.5 2.5 0 0 0 5 17.5 Z\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><path d=\"M14 12 V28\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.2\"/><path d=\"M21 24 L28 16\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.8\"/><circle cx=\"22\" cy=\"17.5\" r=\"1.7\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.3\"/><circle cx=\"27.5\" cy=\"22.5\" r=\"1.7\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.3\"/></g>"],["rq_sh_ringbox","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 20 H32 V33 H8 Z\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M8 20 L11 12 H29 L32 20 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><circle cx=\"20\" cy=\"14\" r=\"3.6\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2\"/><polygon points=\"20,6 22.4,9 20,12 17.6,9\" fill=\"#fef9c3\" stroke=\"#fef08a\" stroke-width=\"0.8\"/><line x1=\"8\" y1=\"26\" x2=\"32\" y2=\"26\" stroke=\"#eab308\" stroke-width=\"1.1\"/></g>"],["rq_sh_basket","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 16 H35 L31 33 H9 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M12 16 L17 6 M28 16 L23 6\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2.2\"/><line x1=\"11\" y1=\"22\" x2=\"29\" y2=\"22\" stroke=\"#eab308\" stroke-width=\"1.3\"/><line x1=\"12\" y1=\"27.5\" x2=\"28\" y2=\"27.5\" stroke=\"#eab308\" stroke-width=\"1.3\"/><line x1=\"16\" y1=\"16\" x2=\"17\" y2=\"33\" stroke=\"#eab308\" stroke-width=\"1.1\"/><line x1=\"24\" y1=\"16\" x2=\"23\" y2=\"33\" stroke=\"#eab308\" stroke-width=\"1.1\"/></g>"],["rq_sh_safe","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"7\" width=\"28\" height=\"26\" rx=\"2.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><rect x=\"9.5\" y=\"10.5\" width=\"21\" height=\"19\" rx=\"1.5\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"1.1\"/><circle cx=\"20\" cy=\"20\" r=\"5.6\" fill=\"#18181b\" stroke=\"#facc15\" stroke-width=\"1.5\"/><circle cx=\"20\" cy=\"20\" r=\"1.6\" fill=\"#9f1239\" stroke=\"#9f1239\" stroke-width=\"0.5\"/><line x1=\"20\" y1=\"14.5\" x2=\"20\" y2=\"16.5\" stroke=\"#facc15\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"23.5\" x2=\"20\" y2=\"25.5\" stroke=\"#facc15\" stroke-width=\"1.5\"/><line x1=\"14.5\" y1=\"20\" x2=\"16.5\" y2=\"20\" stroke=\"#facc15\" stroke-width=\"1.5\"/><line x1=\"23.5\" y1=\"20\" x2=\"25.5\" y2=\"20\" stroke=\"#facc15\" stroke-width=\"1.5\"/><line x1=\"10\" y1=\"33\" x2=\"10\" y2=\"36\" stroke=\"#fef08a\" stroke-width=\"2\"/><line x1=\"30\" y1=\"33\" x2=\"30\" y2=\"36\" stroke=\"#fef08a\" stroke-width=\"2\"/></g>"]],"products":[["rq_p_apple","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 12 C15 8 7 11 8 20 C9 28 14 34 20 31 C26 34 31 28 32 20 C33 11 25 8 20 12 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"12\" x2=\"21\" y2=\"6\" stroke=\"#facc15\" stroke-width=\"2\"/><path d=\"M21 9 Q26 5 29 8 Q25 11 21 9 Z\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"1\"/><path d=\"M12 18 Q12.5 14.5 15.5 13.5\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.3\"/></g>"],["rq_p_banana","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 13 C8 26 16 33 31 30 L33 25 C22 26 16 20 15 11 Z\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M15 11 L13 8 L16.5 7.5 L17.5 11\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><path d=\"M31 30 L33 25\" fill=\"none\" stroke=\"#18181b\" stroke-width=\"1.6\"/><path d=\"M12 16 C13 24 19 28 27 28\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.1\"/></g>"],["rq_p_orange","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"22\" r=\"12\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M20 10 Q24 5 28 7 Q24 12 20 10 Z\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"1.1\"/><path d=\"M13 18 Q14 15 17 14\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.3\"/><circle cx=\"16\" cy=\"24\" r=\"0.7\" fill=\"#7f1d1d\"/><circle cx=\"22\" cy=\"27\" r=\"0.7\" fill=\"#7f1d1d\"/><circle cx=\"25\" cy=\"21\" r=\"0.7\" fill=\"#7f1d1d\"/><circle cx=\"19\" cy=\"20\" r=\"0.7\" fill=\"#7f1d1d\"/><circle cx=\"14\" cy=\"28\" r=\"0.7\" fill=\"#7f1d1d\"/></g>"],["rq_p_strawberry","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 34 C11 28 8 20 11 15 C14 12 17 13.5 20 13 C23 13.5 26 12 29 15 C32 20 29 28 20 34 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M13 13 L20 10 L27 13 L23.5 10.5 L20 7 L16.5 10.5 Z\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"16\" cy=\"19\" r=\"0.8\" fill=\"#fef9c3\"/><circle cx=\"22\" cy=\"19\" r=\"0.8\" fill=\"#fef9c3\"/><circle cx=\"19\" cy=\"24\" r=\"0.8\" fill=\"#fef9c3\"/><circle cx=\"24\" cy=\"24\" r=\"0.8\" fill=\"#fef9c3\"/><circle cx=\"14\" cy=\"25\" r=\"0.8\" fill=\"#fef9c3\"/><circle cx=\"20\" cy=\"29\" r=\"0.8\" fill=\"#fef9c3\"/></g>"],["rq_p_watermelon","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 17 H35 Q35 33 20 33 Q5 33 5 17 Z\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M8 17 H32 Q31 29 20 29.5 Q9 29 8 17 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><circle cx=\"14\" cy=\"21\" r=\"1.1\" fill=\"#0c0e14\"/><circle cx=\"20\" cy=\"23\" r=\"1.1\" fill=\"#0c0e14\"/><circle cx=\"26\" cy=\"21\" r=\"1.1\" fill=\"#0c0e14\"/><circle cx=\"17\" cy=\"26\" r=\"1.1\" fill=\"#0c0e14\"/><circle cx=\"23\" cy=\"26\" r=\"1.1\" fill=\"#0c0e14\"/><line x1=\"5\" y1=\"17\" x2=\"35\" y2=\"17\" stroke=\"#fef9c3\" stroke-width=\"1.2\"/></g>"],["rq_p_lemon","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 20 Q7 12 17 11 Q27 10 32 13 L35 13 L34 17 Q33 27 22 30 Q10 31 5 20 Z\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M12 17 Q15 14 20 14\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.3\"/><path d=\"M32 13 Q33 10 36 10\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.3\"/><path d=\"M22 6 Q26 3 28 6 Q25 9 22 6 Z\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"1\"/></g>"],["rq_p_grapes","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"15\" cy=\"17\" r=\"3.4\" fill=\"#9f1239\"/><circle cx=\"20\" cy=\"17\" r=\"3.4\" fill=\"#9f1239\"/><circle cx=\"25\" cy=\"17\" r=\"3.4\" fill=\"#9f1239\"/><circle cx=\"17.5\" cy=\"22\" r=\"3.4\" fill=\"#9f1239\"/><circle cx=\"22.5\" cy=\"22\" r=\"3.4\" fill=\"#9f1239\"/><circle cx=\"20\" cy=\"27\" r=\"3.4\" fill=\"#9f1239\"/><circle cx=\"12.5\" cy=\"22\" r=\"3.4\" fill=\"#9f1239\"/><circle cx=\"27.5\" cy=\"22\" r=\"3.4\" fill=\"#9f1239\"/><circle cx=\"15\" cy=\"27\" r=\"3.4\" fill=\"#9f1239\"/><circle cx=\"25\" cy=\"27\" r=\"3.4\" fill=\"#9f1239\"/><circle cx=\"15\" cy=\"17\" r=\"3.4\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"20\" cy=\"17\" r=\"3.4\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"25\" cy=\"17\" r=\"3.4\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"17.5\" cy=\"22\" r=\"3.4\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"22.5\" cy=\"22\" r=\"3.4\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"20\" cy=\"27\" r=\"3.4\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"12.5\" cy=\"22\" r=\"3.4\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"27.5\" cy=\"22\" r=\"3.4\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"15\" cy=\"27\" r=\"3.4\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"25\" cy=\"27\" r=\"3.4\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1\"/><line x1=\"20\" y1=\"13\" x2=\"20\" y2=\"7\" stroke=\"#facc15\" stroke-width=\"2\"/><path d=\"M20 9 Q25 4 30 6 Q26 11 20 9 Z\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"1\"/></g>"],["rq_p_cherries","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 25 Q15 13 24 6 M27 25 Q26 14 24 6\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.7\"/><circle cx=\"13\" cy=\"28\" r=\"5\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"27\" cy=\"28\" r=\"5\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M24 6 Q30 4 33 8 Q28 11 24 6 Z\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"1\"/><path d=\"M10.5 26 Q11 24 13 23.5\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.2\"/><path d=\"M24.5 26 Q25 24 27 23.5\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.2\"/></g>"],["rq_p_pear","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 9 C16 9 15 13 14 16 C11 19 8 23 9 28 C10 34 30 34 31 28 C32 23 29 19 26 16 C25 13 24 9 20 9 Z\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"9\" x2=\"21\" y2=\"4.5\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M21 6.5 Q25 3 28 5 Q25 8.5 21 6.5 Z\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"1\"/><path d=\"M13 23 Q13 28 17 30\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.2\"/></g>"],["rq_p_pineapple","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 15 C11 15 10 25 13 30 Q20 37 27 30 C30 25 29 15 20 15 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M14 19 L26 31 M20 16 L28 25 M12 25 L19 33 M26 19 L14 31 M20 16 L12 24 M28 25 L21 33\" fill=\"none\" stroke=\"#7f1d1d\" stroke-width=\"1\"/><path d=\"M20 15 L15 6 L18 9 L20 3 L22 9 L25 6 Z\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"1.2\"/></g>"],["rq_p_champagne","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M17 35 V19 L15.5 13 V5 H24.5 V13 L23 19 V35 Z\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M15.5 7 H24.5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2.6\"/><path d=\"M16 22 H24 M16 27 H24\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.1\"/><polygon points=\"20,24 22,28 20,32 18,28\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"31\" cy=\"9\" r=\"1.3\" fill=\"#fef9c3\"/><circle cx=\"34\" cy=\"14\" r=\"1.3\" fill=\"#fef9c3\"/><circle cx=\"29\" cy=\"13\" r=\"1.3\" fill=\"#fef9c3\"/><circle cx=\"33\" cy=\"5\" r=\"1.3\" fill=\"#fef9c3\"/><polygon points=\"32.0,20.0 32.5,21.5 34.0,22.0 32.5,22.5 32.0,24.0 31.5,22.5 30.0,22.0 31.5,21.5\" fill=\"#fef9c3\"/></g>"],["rq_p_wine","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M17 35 V19 L15.5 13 V5 H24.5 V13 L23 19 V35 Z\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"16.3\" y=\"8\" width=\"7.4\" height=\"5.5\" rx=\"0.8\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.1\"/><path d=\"M16 24 H24\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1\"/><circle cx=\"20\" cy=\"24\" r=\"2.6\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1\"/></g>"],["rq_p_wineglass","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11 6 H29 Q30 18 24 22 Q22 23.5 22 26 V32 H18 V26 Q18 23.5 16 22 Q10 18 11 6 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M11.5 13 H28.5 Q28 19 24 21.5 Q21 23 19 23 Q16 22 13 19 Q11.5 17 11.5 13 Z\" fill=\"#9f1239\" stroke=\"#9f1239\" stroke-width=\"0.5\"/><path d=\"M13 35 H27\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2.2\"/><path d=\"M13.5 9 Q14 14 17 17\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.2\"/></g>"],["rq_p_teacup","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 14 H28 V22 Q28 29 18 29 Q8 29 8 22 Z\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M28 17 Q34 17 34 21.5 Q34 26 28 25\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><path d=\"M4 32 H32 Q30 35 18 35 Q8 35 4 32 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><path d=\"M10 14 H26\" fill=\"none\" stroke=\"#9f1239\" stroke-width=\"2\"/><path d=\"M14 9 Q11 6 14 3.5 M20 9 Q17 6 20 3.5\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.1\"/><polygon points=\"18.0,19.6 18.6,21.4 20.4,22.0 18.6,22.6 18.0,24.4 17.4,22.6 15.6,22.0 17.4,21.4\" fill=\"#facc15\"/></g>"],["rq_p_coffee","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 14 H28 V23 Q28 30 18 30 Q8 30 8 23 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M28 17 Q34 17 34 22 Q34 26 28 26\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><rect x=\"5\" y=\"31\" width=\"26\" height=\"3\" rx=\"1.3\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M10 16.5 H26\" fill=\"none\" stroke=\"#7f1d1d\" stroke-width=\"2.6\"/><path d=\"M14 9 Q11 6 14 3.5 M20 9 Q17 6 20 3.5\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.1\"/></g>"],["rq_p_milk","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 8 H26 V14 L29 18 V33 Q29 35 27 35 H13 Q11 35 11 33 V18 L14 14 Z\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"13.5\" y=\"5\" width=\"13\" height=\"4\" rx=\"1\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><rect x=\"12.5\" y=\"22\" width=\"15\" height=\"8\" rx=\"1\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.1\"/><polygon points=\"20.0,23.4 20.6,25.4 22.6,26.0 20.6,26.6 20.0,28.6 19.4,26.6 17.4,26.0 19.4,25.4\" fill=\"#facc15\"/></g>"],["rq_p_bread","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 20 Q6 10 20 10 Q34 10 34 20 Q34 24 31 25 V31 Q31 33 29 33 H11 Q9 33 9 31 V25 Q6 24 6 20 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M13 16 Q15 19 17 16 M20 15 Q22 18 24 15 M26 16 Q28 19 30 17\" fill=\"none\" stroke=\"#7f1d1d\" stroke-width=\"1.3\"/><path d=\"M10 28 H30\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1\"/></g>"],["rq_p_baguette","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 30 L27 6 Q31 3 34 6 Q37 9 34 13 L13 34 Q9 36 6 33 Q4 31 6 30 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M13 24 L17 28 M18 18 L22 22 M23 13 L27 17 M27 9 L30 12\" fill=\"none\" stroke=\"#7f1d1d\" stroke-width=\"1.7\"/></g>"],["rq_p_croissant","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 24 Q8 12 20 11 Q32 12 36 24 Q32 22 29 24 Q25 19 20 20 Q15 19 11 24 Q8 22 4 24 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M13 14 L15 22 M20 12 L20 20 M27 14 L25 22\" fill=\"none\" stroke=\"#7f1d1d\" stroke-width=\"1.4\"/><path d=\"M4 24 Q7 28 11 28 Q14 26 15 22 M36 24 Q33 28 29 28 Q26 26 25 22\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/></g>"],["rq_p_cheese","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 28 L8 15 L35 9 V28 Z\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M5 28 H35\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M8 15 L5 28\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><circle cx=\"15\" cy=\"22\" r=\"2.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><circle cx=\"25\" cy=\"19\" r=\"2\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><circle cx=\"28\" cy=\"24\" r=\"1.7\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><path d=\"M8 15 L35 9\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.2\"/></g>"],["rq_p_egg","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5 C13 5 9 17 9 24 C9 31 14 35 20 35 C26 35 31 31 31 24 C31 17 27 5 20 5 Z\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><path d=\"M14 16 Q13 20 14 24\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.5\"/><polygon points=\"22.0,19.4 22.9,22.1 25.6,23.0 22.9,23.9 22.0,26.6 21.1,23.9 18.4,23.0 21.1,22.1\" fill=\"#9f1239\"/><path d=\"M16 30 Q20 32 24 30\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.1\"/></g>"],["rq_p_cake","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"18\" width=\"26\" height=\"14\" rx=\"2.5\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M7 22 Q11 26 15 22 Q20 27 25 22 Q29 26 33 22\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><line x1=\"20\" y1=\"18\" x2=\"20\" y2=\"11\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M20 6 Q17 9 20 11 Q23 9 20 6 Z\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"12\" cy=\"28\" r=\"1.3\" fill=\"#facc15\"/><circle cx=\"20\" cy=\"29\" r=\"1.3\" fill=\"#facc15\"/><circle cx=\"28\" cy=\"28\" r=\"1.3\" fill=\"#facc15\"/><line x1=\"5\" y1=\"32\" x2=\"35\" y2=\"32\" stroke=\"#fef08a\" stroke-width=\"1.5\"/></g>"],["rq_p_macaron","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 17 Q7 9 20 9 Q33 9 33 17 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><path d=\"M7 23 Q7 31 20 31 Q33 31 33 23 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><rect x=\"7\" y=\"17\" width=\"26\" height=\"6\" rx=\"2.2\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M12 13 Q14 11 17 11\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.2\"/></g>"],["rq_p_chocolate","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"7\" width=\"24\" height=\"27\" rx=\"2.5\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"8\" y1=\"16\" x2=\"32\" y2=\"16\" stroke=\"#eab308\" stroke-width=\"1.2\"/><line x1=\"8\" y1=\"25\" x2=\"32\" y2=\"25\" stroke=\"#eab308\" stroke-width=\"1.2\"/><line x1=\"16\" y1=\"7\" x2=\"16\" y2=\"34\" stroke=\"#eab308\" stroke-width=\"1.2\"/><line x1=\"24\" y1=\"7\" x2=\"24\" y2=\"34\" stroke=\"#eab308\" stroke-width=\"1.2\"/><path d=\"M8 7 L11 4 H35 L32 7\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><polygon points=\"12.0,9.5 12.5,11.0 14.0,11.5 12.5,12.0 12.0,13.5 11.5,12.0 10.0,11.5 11.5,11.0\" fill=\"#facc15\"/></g>"],["rq_p_steak","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 23 C5 14 14 8 24 8 C33 8 36 15 33 23 C30 32 20 35 12 31 C9 29 8 26 7 23 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"24\" cy=\"19\" r=\"4.6\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M10 17 Q14 13 19 13\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.3\"/><path d=\"M14 27 Q20 31 27 28\" fill=\"none\" stroke=\"#7f1d1d\" stroke-width=\"1.2\"/></g>"],["rq_p_fish","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20 Q12 9 23 11 Q29 13 32 20 Q29 27 23 29 Q12 31 4 20 Z\" fill=\"#cbd5e1\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><polygon points=\"30,20 37,13 37,27\" fill=\"#cbd5e1\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><circle cx=\"11\" cy=\"18.5\" r=\"1.6\" fill=\"#18181b\" stroke=\"#18181b\" stroke-width=\"0.5\"/><path d=\"M18 13 Q21 20 18 27 M23 13 Q26 20 23 27\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><path d=\"M14 22 Q17 24 20 23\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.2\"/></g>"],["rq_p_honey","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11 13 H29 V31 Q29 34 26 34 H14 Q11 34 11 31 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"12\" y=\"8\" width=\"16\" height=\"5\" rx=\"1.3\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><rect x=\"13\" y=\"18\" width=\"14\" height=\"9\" rx=\"1\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.1\"/><path d=\"M17 22 L20 19.5 L23 22 L20 24.5 Z\" fill=\"#7f1d1d\" stroke=\"#eab308\" stroke-width=\"1\"/><path d=\"M16 8 L18 4 H22 L24 8\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.1\"/></g>"],["rq_p_icecream","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 35 L12 19 H28 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M14 22 L23 31 M18 19 L25 27 M12 19 L19 34\" fill=\"none\" stroke=\"#7f1d1d\" stroke-width=\"1\"/><circle cx=\"14.5\" cy=\"16\" r=\"5\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><circle cx=\"25.5\" cy=\"16\" r=\"5\" fill=\"#fef9c3\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><circle cx=\"20\" cy=\"11\" r=\"5.5\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><circle cx=\"20\" cy=\"5.5\" r=\"1.8\" fill=\"#9f1239\" stroke=\"#9f1239\" stroke-width=\"0.5\"/></g>"],["rq_p_cupcake","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 20 L13 34 H27 L30 20 Z\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M14 21 L16 33 M20 21 V33 M26 21 L24 33\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.1\"/><path d=\"M8 20 Q8 12 14 12 Q14 6 20 6 Q26 6 26 12 Q32 12 32 20 Z\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"4.3\" r=\"2\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><circle cx=\"14\" cy=\"16\" r=\"0.9\" fill=\"#facc15\"/><circle cx=\"21\" cy=\"15\" r=\"0.9\" fill=\"#facc15\"/><circle cx=\"26\" cy=\"18\" r=\"0.9\" fill=\"#facc15\"/></g>"],["rq_p_cookie","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"13\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"14\" cy=\"15\" r=\"2\" fill=\"#0c0e14\"/><circle cx=\"23\" cy=\"13\" r=\"2\" fill=\"#0c0e14\"/><circle cx=\"27\" cy=\"21\" r=\"2\" fill=\"#0c0e14\"/><circle cx=\"19\" cy=\"24\" r=\"2\" fill=\"#0c0e14\"/><circle cx=\"13\" cy=\"25\" r=\"2\" fill=\"#0c0e14\"/><circle cx=\"22\" cy=\"29\" r=\"2\" fill=\"#0c0e14\"/><path d=\"M10 14 Q12 10 16 9\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.3\"/></g>"]],"clothes":[["rq_w_jacket","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 6 L20 13 L26 6 L33 11 L35 30 L27 31 V22 L24 34 H16 L13 22 V31 L5 30 L7 11 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M20 13 V34\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.3\"/><path d=\"M14 6 L20 20 L26 6\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.3\"/><circle cx=\"20.7\" cy=\"22\" r=\"0.9\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.3\"/><circle cx=\"20.7\" cy=\"27\" r=\"0.9\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.3\"/><polygon points=\"10,17 13,17 13,19.5 10,19.5\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"0.8\"/></g>"],["rq_w_shirt","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 6 Q20 11 26 6 L34 12 L30 19 L27 17 V34 H13 V17 L10 19 L6 12 Z\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><path d=\"M14 6 L20 15 L26 6\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><line x1=\"20\" y1=\"15\" x2=\"20\" y2=\"34\" stroke=\"#eab308\" stroke-width=\"1.1\"/><circle cx=\"20\" cy=\"20\" r=\"0.9\" fill=\"#eab308\"/><circle cx=\"20\" cy=\"25\" r=\"0.9\" fill=\"#eab308\"/><circle cx=\"20\" cy=\"30\" r=\"0.9\" fill=\"#eab308\"/></g>"],["rq_w_bowtie","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 12 L17 18 V22 L6 28 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M34 12 L23 18 V22 L34 28 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"16\" y=\"16.5\" width=\"8\" height=\"7\" rx=\"2\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><path d=\"M9 17 L14 19 M9 23 L14 21 M31 17 L26 19 M31 23 L26 21\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1\"/></g>"],["rq_w_tophat","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11 25 V9 Q11 5 15 5 H25 Q29 5 29 9 V25\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"11\" y=\"20\" width=\"18\" height=\"5\" rx=\"1\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><path d=\"M4 29 Q4 25 11 25 H29 Q36 25 36 29 Q36 33 29 33 H11 Q4 33 4 29 Z\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"13\" y1=\"9\" x2=\"13\" y2=\"17\" stroke=\"#fef9c3\" stroke-width=\"1.3\"/></g>"],["rq_w_gloves","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 14 V8 Q10 6 12 6 Q14 6 14 8 V13 V6 Q14 4 16 4 Q18 4 18 6 V13 V6.5 Q18 5 20 5 Q22 5 22 7 V14 V9 Q22 7.5 24 7.5 Q26 7.5 26 9.5 V20 L30 18 Q32 17.5 32.5 19 Q33 20 31 23 L25 31 V34 H13 V27 Q9 22 10 14 Z\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><rect x=\"12\" y=\"30\" width=\"14\" height=\"5\" rx=\"1.5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><path d=\"M15 16 V22 M19 16 V22\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"0.9\"/></g>"],["rq_w_oxford","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 26 L4 20 Q9 20 13 22 Q17 25 22 24 Q26 25 29 27 Q36 28 36 31 Q36 33 34 33 H6 Q4 33 4 30 Z\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M4 30 H36\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.6\"/><path d=\"M14 21 L16 24 M18 22.5 L20 25.5 M22 24 L24 26.5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.2\"/><path d=\"M6 22 Q7 21 9 21.5\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.2\"/></g>"],["rq_w_heel","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 7 H15 V21 Q20 25 26 24 Q35 24 35 28 Q35 30 32 30 H15 Q10 30 8 25 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M10 30 L8 35 H10.5 L12 31 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.1\"/><path d=\"M28 30 V35\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.8\"/><polygon points=\"24.0,25.0 24.4,26.1 25.5,26.5 24.4,26.9 24.0,28.0 23.6,26.9 22.5,26.5 23.6,26.1\" fill=\"#fef9c3\"/></g>"],["rq_w_dress","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 5 H25 L24 13 L30 34 H10 L16 13 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M15 5 Q20 10 25 5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.4\"/><line x1=\"16\" y1=\"14\" x2=\"24\" y2=\"14\" stroke=\"#facc15\" stroke-width=\"2\"/><path d=\"M14 24 Q20 27 26 24 M12 30 Q20 33 28 30\" fill=\"none\" stroke=\"#7f1d1d\" stroke-width=\"1.1\"/><polygon points=\"20,15.4 21.28,17 20,18.6 18.72,17\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"0.8\"/></g>"],["rq_w_coat","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 5 L20 12 L27 5 L34 12 L33 35 H24 V20 L20 24 L16 20 V35 H7 L6 12 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M13 5 L20 22 L27 5\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.3\"/><circle cx=\"24\" cy=\"24.5\" r=\"0.9\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.3\"/><circle cx=\"24\" cy=\"29\" r=\"0.9\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.3\"/><polygon points=\"9,24 13,24 13,28 9,28\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"0.8\"/></g>"],["rq_w_scarf","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 9 Q20 5 30 9 V17 Q20 13 10 17 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M24 15 L30 17 L31 33 H23 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"24\" y1=\"27\" x2=\"31\" y2=\"27\" stroke=\"#facc15\" stroke-width=\"1.2\"/><line x1=\"23.5\" y1=\"29.5\" x2=\"31\" y2=\"29.5\" stroke=\"#facc15\" stroke-width=\"1.2\"/><line x1=\"23\" y1=\"32\" x2=\"30.8\" y2=\"32\" stroke=\"#facc15\" stroke-width=\"1.2\"/><path d=\"M13 11 Q20 9 27 11\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1\"/></g>"],["rq_w_cane","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 9 Q14 4 20 4 Q26 4 26 9 V11\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2.6\"/><line x1=\"26\" y1=\"11\" x2=\"17\" y2=\"34\" stroke=\"#fef08a\" stroke-width=\"2.4\"/><rect x=\"25\" y=\"9\" width=\"3\" height=\"5\" rx=\"1\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"15.5\" y1=\"30\" x2=\"18.5\" y2=\"30\" stroke=\"#facc15\" stroke-width=\"1.6\"/><polygon points=\"14,6.6 15.92,9 14,11.4 12.08,9\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"0.8\"/></g>"],["rq_w_watch","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 5 H27 L26 12 H14 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><path d=\"M13 35 H27 L26 28 H14 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"20\" r=\"9.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><circle cx=\"20\" cy=\"20\" r=\"7.3\" fill=\"#fffbeb\" stroke=\"#eab308\" stroke-width=\"0.9\"/><line x1=\"20\" y1=\"20\" x2=\"20\" y2=\"14.5\" stroke=\"#0c0e14\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"20\" x2=\"24\" y2=\"22.5\" stroke=\"#0c0e14\" stroke-width=\"1.3\"/><circle cx=\"20\" cy=\"14\" r=\"0.6\" fill=\"#9f1239\"/><circle cx=\"26\" cy=\"20\" r=\"0.6\" fill=\"#9f1239\"/><circle cx=\"20\" cy=\"26\" r=\"0.6\" fill=\"#9f1239\"/><circle cx=\"14\" cy=\"20\" r=\"0.6\" fill=\"#9f1239\"/><line x1=\"29.5\" y1=\"20\" x2=\"32\" y2=\"20\" stroke=\"#facc15\" stroke-width=\"2\"/></g>"],["rq_w_sunglasses","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 16 H36\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"2\"/><path d=\"M6 16 H17 Q17 27 11.5 27 Q6 27 6 16 Z\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M23 16 H34 Q34 27 28.5 27 Q23 27 23 16 Z\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M17 17.5 Q20 15 23 17.5\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M8.5 18.5 L11 22 M25.5 18.5 L28 22\" fill=\"none\" stroke=\"#fef9c3\" stroke-width=\"1.2\"/></g>"],["rq_w_handbag","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 16 H32 L35 33 H5 Z\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M13 16 V11.5 Q13 6 20 6 Q27 6 27 11.5 V16\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2.2\"/><path d=\"M8 21 H32\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.1\"/><rect x=\"17\" y=\"19\" width=\"6\" height=\"6\" rx=\"1.3\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"22\" r=\"1\" fill=\"#18181b\" stroke=\"#18181b\" stroke-width=\"0.3\"/></g>"],["rq_w_boot","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 5 H24 V21 Q30 22 35 27 V33 H8 V26 Q11 24 12 20 Z\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M8 30 H35\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.6\"/><path d=\"M12 9 H24\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.3\"/><path d=\"M14 13 H22 M14 17 H22\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.1\"/><path d=\"M15 5 V3 H21 V5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.2\"/></g>"],["rq_w_cape","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 6 Q20 9 28 6 L35 34 Q20 30 5 34 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M12 6 L20 10 L28 6\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.5\"/><circle cx=\"20\" cy=\"9\" r=\"2\" fill=\"#eab308\" stroke=\"#facc15\" stroke-width=\"1\"/><path d=\"M10 18 Q20 22 30 18 M8 26 Q20 30 32 26\" fill=\"none\" stroke=\"#7f1d1d\" stroke-width=\"1.1\"/><path d=\"M10 33 L12 20 M20 32 V20 M30 33 L28 20\" fill=\"none\" stroke=\"#7f1d1d\" stroke-width=\"1\"/></g>"]],"tech":[["rq_t_phone","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"4\" width=\"18\" height=\"32\" rx=\"4\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><rect x=\"13.5\" y=\"9\" width=\"13\" height=\"22\" rx=\"1.5\" fill=\"#18181b\" stroke=\"#eab308\" stroke-width=\"1\"/><path d=\"M16 14 L24 14 M16 18 H22\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.3\"/><line x1=\"17\" y1=\"6.5\" x2=\"23\" y2=\"6.5\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"33.2\" r=\"1.2\" fill=\"#fef08a\" stroke=\"#fef08a\" stroke-width=\"0.4\"/><path d=\"M16 27 L20 22 L24 27\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.3\"/></g>"],["rq_t_tablet","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"8\" width=\"28\" height=\"24\" rx=\"3.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><rect x=\"9\" y=\"11\" width=\"22\" height=\"18\" rx=\"1.5\" fill=\"#18181b\" stroke=\"#eab308\" stroke-width=\"1\"/><path d=\"M13 25 Q17 16 21 20 T28 15\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.5\"/><circle cx=\"7.7\" cy=\"20\" r=\"0.8\" fill=\"#fef08a\" stroke=\"#fef08a\" stroke-width=\"0.3\"/></g>"],["rq_t_laptop","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"8\" width=\"24\" height=\"16\" rx=\"2.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><rect x=\"10.5\" y=\"10.5\" width=\"19\" height=\"11\" rx=\"1\" fill=\"#18181b\" stroke=\"#eab308\" stroke-width=\"1\"/><path d=\"M3 28 H37 L33 24 H7 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><line x1=\"17\" y1=\"26.2\" x2=\"23\" y2=\"26.2\" stroke=\"#18181b\" stroke-width=\"1.2\"/><polygon points=\"20.0,13.0 20.7,15.3 23.0,16.0 20.7,16.7 20.0,19.0 19.3,16.7 17.0,16.0 19.3,15.3\" fill=\"#facc15\"/></g>"],["rq_t_monitor","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"6\" width=\"30\" height=\"20\" rx=\"2.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><rect x=\"7.5\" y=\"8.5\" width=\"25\" height=\"15\" rx=\"1\" fill=\"#18181b\" stroke=\"#eab308\" stroke-width=\"1\"/><path d=\"M11 20 L16 14 L21 18 L29 11\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"26\" x2=\"20\" y2=\"31\" stroke=\"#fef08a\" stroke-width=\"2\"/><path d=\"M12 34 H28 L26 31 H14 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/></g>"],["rq_t_keyboard","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"12\" width=\"32\" height=\"17\" rx=\"3\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"7.0\" y=\"15\" width=\"3.4\" height=\"2.8\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"11.6\" y=\"15\" width=\"3.4\" height=\"2.8\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"16.2\" y=\"15\" width=\"3.4\" height=\"2.8\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"20.799999999999997\" y=\"15\" width=\"3.4\" height=\"2.8\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"25.4\" y=\"15\" width=\"3.4\" height=\"2.8\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"30.0\" y=\"15\" width=\"3.4\" height=\"2.8\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"7.0\" y=\"19\" width=\"3.4\" height=\"2.8\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"11.6\" y=\"19\" width=\"3.4\" height=\"2.8\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"16.2\" y=\"19\" width=\"3.4\" height=\"2.8\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"20.799999999999997\" y=\"19\" width=\"3.4\" height=\"2.8\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"25.4\" y=\"19\" width=\"3.4\" height=\"2.8\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"30.0\" y=\"19\" width=\"3.4\" height=\"2.8\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"7.0\" y=\"23\" width=\"3.4\" height=\"2.8\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"30.0\" y=\"23\" width=\"3.4\" height=\"2.8\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"12\" y=\"23\" width=\"16\" height=\"2.8\" rx=\"0.8\" fill=\"#facc15\" stroke=\"#eab308\" stroke-width=\"0.6\"/></g>"],["rq_t_mouse","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5 Q31 5 31 15 V25 Q31 35 20 35 Q9 35 9 25 V15 Q9 5 20 5 Z\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><line x1=\"20\" y1=\"5\" x2=\"20\" y2=\"17\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M9 17 H31\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><rect x=\"18\" y=\"9\" width=\"4\" height=\"6\" rx=\"2\" fill=\"#facc15\" stroke=\"#eab308\" stroke-width=\"1\"/></g>"],["rq_t_earbuds","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"19\" width=\"26\" height=\"15\" rx=\"6\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M7 26 H33\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"15\" cy=\"11\" r=\"4.2\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><path d=\"M15 15 V19\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2\"/><circle cx=\"25\" cy=\"11\" r=\"4.2\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><path d=\"M25 15 V19\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2\"/><polygon points=\"20,24.6 21.92,27 20,29.4 18.08,27\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"0.8\"/></g>"],["rq_t_smartwatch","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 4 H26 L25 10 H15 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M14 36 H26 L25 30 H15 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><rect x=\"10\" y=\"10\" width=\"20\" height=\"20\" rx=\"5.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><rect x=\"12.5\" y=\"12.5\" width=\"15\" height=\"15\" rx=\"4\" fill=\"#18181b\" stroke=\"#eab308\" stroke-width=\"1\"/><path d=\"M16 22 L19 18 L21 21 L24 16\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.5\"/><line x1=\"30\" y1=\"17\" x2=\"32\" y2=\"17\" stroke=\"#facc15\" stroke-width=\"2\"/></g>"],["rq_t_tv","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"8\" width=\"32\" height=\"22\" rx=\"3\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><rect x=\"7\" y=\"11\" width=\"26\" height=\"16\" rx=\"1.5\" fill=\"#18181b\" stroke=\"#eab308\" stroke-width=\"1\"/><polygon points=\"17,15 25,19 17,23\" fill=\"#9f1239\" stroke=\"#facc15\" stroke-width=\"1.2\"/><path d=\"M12 34 L15 30 M28 34 L25 30\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"2\"/></g>"],["rq_t_speaker","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"4\" width=\"22\" height=\"32\" rx=\"4\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><circle cx=\"20\" cy=\"24\" r=\"7.5\" fill=\"#18181b\" stroke=\"#facc15\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"24\" r=\"3.4\" fill=\"#7f1d1d\" stroke=\"#eab308\" stroke-width=\"1\"/><circle cx=\"20\" cy=\"12\" r=\"3\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><circle cx=\"14\" cy=\"9\" r=\"0.7\" fill=\"#fef08a\"/><circle cx=\"26\" cy=\"9\" r=\"0.7\" fill=\"#fef08a\"/></g>"],["rq_t_radio","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"12\" width=\"32\" height=\"21\" rx=\"3.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><rect x=\"7\" y=\"15\" width=\"15\" height=\"14\" rx=\"1.5\" fill=\"#18181b\" stroke=\"#eab308\" stroke-width=\"1\"/><path d=\"M9 19 H20 M9 22 H20 M9 25 H17\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.1\"/><circle cx=\"28\" cy=\"19\" r=\"3.5\" fill=\"#18181b\" stroke=\"#facc15\" stroke-width=\"1.4\"/><circle cx=\"28\" cy=\"27\" r=\"2.2\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.1\"/><line x1=\"10\" y1=\"12\" x2=\"30\" y2=\"5\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><circle cx=\"31\" cy=\"5\" r=\"1.4\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/></g>"],["rq_t_phonograph","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"28\" width=\"26\" height=\"6\" rx=\"2\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><circle cx=\"18\" cy=\"26\" r=\"9\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><circle cx=\"18\" cy=\"26\" r=\"2.6\" fill=\"#9f1239\" stroke=\"#facc15\" stroke-width=\"1\"/><path d=\"M26 6 L33 8 L30 22 L26 20 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><line x1=\"28\" y1=\"14\" x2=\"22\" y2=\"24\" stroke=\"#facc15\" stroke-width=\"1.6\"/><path d=\"M22 24 L19 26\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.4\"/></g>"],["rq_t_rotary","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 16 Q5 10 12 10 H28 Q35 10 35 16 V18 H27 V15 H13 V18 H5 Z\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"5\" y=\"18\" width=\"30\" height=\"15\" rx=\"3\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"26\" r=\"5.6\" fill=\"#eab308\" stroke=\"#facc15\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"22.5\" r=\"0.8\" fill=\"#0c0e14\"/><circle cx=\"23\" cy=\"24.5\" r=\"0.8\" fill=\"#0c0e14\"/><circle cx=\"23\" cy=\"28\" r=\"0.8\" fill=\"#0c0e14\"/><circle cx=\"20\" cy=\"29.8\" r=\"0.8\" fill=\"#0c0e14\"/><circle cx=\"17\" cy=\"28\" r=\"0.8\" fill=\"#0c0e14\"/><circle cx=\"17\" cy=\"24.5\" r=\"0.8\" fill=\"#0c0e14\"/></g>"],["rq_t_camera","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"12\" width=\"30\" height=\"21\" rx=\"3.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"12\" y=\"8\" width=\"8\" height=\"4.5\" rx=\"1.3\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><circle cx=\"20\" cy=\"22.5\" r=\"7\" fill=\"#18181b\" stroke=\"#facc15\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"22.5\" r=\"4\" fill=\"#7f1d1d\" stroke=\"#eab308\" stroke-width=\"1\"/><circle cx=\"18.5\" cy=\"21\" r=\"1.1\" fill=\"#fef9c3\" stroke=\"#fef9c3\" stroke-width=\"0.4\"/><rect x=\"26\" y=\"8\" width=\"6\" height=\"3.5\" rx=\"1\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><circle cx=\"30\" cy=\"17\" r=\"1.3\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"0.8\"/></g>"],["rq_t_powerbank","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"6\" width=\"20\" height=\"28\" rx=\"4\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><polygon points=\"21.5,12 15,22 19.5,22 18.5,30 25,19 20.5,19\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.6\"/><line x1=\"16\" y1=\"9\" x2=\"24\" y2=\"9\" stroke=\"#eab308\" stroke-width=\"1.3\"/><circle cx=\"16\" cy=\"31.5\" r=\"0.7\" fill=\"#eab308\"/><circle cx=\"20\" cy=\"31.5\" r=\"0.7\" fill=\"#eab308\"/><circle cx=\"24\" cy=\"31.5\" r=\"0.7\" fill=\"#eab308\"/></g>"],["rq_t_plug","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"14\" width=\"20\" height=\"13\" rx=\"3\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"15.5\" y1=\"14\" x2=\"15.5\" y2=\"7\" stroke=\"#facc15\" stroke-width=\"2.4\"/><line x1=\"24.5\" y1=\"14\" x2=\"24.5\" y2=\"7\" stroke=\"#facc15\" stroke-width=\"2.4\"/><path d=\"M20 27 V31 Q20 35 26 35 H32\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"2\"/><circle cx=\"18\" cy=\"20.5\" r=\"1.3\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.4\"/><circle cx=\"22\" cy=\"20.5\" r=\"1.3\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.4\"/></g>"],["rq_t_gamepad","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 13 H32 Q37 13 37 22 Q37 31 32 31 Q29 31 27 27 H13 Q11 31 8 31 Q3 31 3 22 Q3 13 8 13 Z\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M12 18 V24 M9 21 H15\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.8\"/><circle cx=\"27\" cy=\"18\" r=\"1.6\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"31\" cy=\"22\" r=\"1.6\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"23\" cy=\"22\" r=\"1.6\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"27\" cy=\"26\" r=\"1.3\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1\"/></g>"]],"office":[["rq_o_folder","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12 Q5 9 8 9 H16 L19 13 H32 Q35 13 35 16 V31 Q35 34 32 34 H8 Q5 34 5 31 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M5 17 H35\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.4\"/><rect x=\"15\" y=\"22\" width=\"10\" height=\"5\" rx=\"1.3\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.3\"/></g>"],["rq_o_printer","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"14\" width=\"26\" height=\"15\" rx=\"3\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"11\" y=\"6\" width=\"18\" height=\"8\" rx=\"1\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><rect x=\"11\" y=\"24\" width=\"18\" height=\"10\" rx=\"1\" fill=\"#fef9c3\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><line x1=\"14\" y1=\"28\" x2=\"26\" y2=\"28\" stroke=\"#eab308\" stroke-width=\"1.2\"/><line x1=\"14\" y1=\"31\" x2=\"22\" y2=\"31\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"28\" cy=\"19\" r=\"1.4\" fill=\"#9f1239\" stroke=\"#facc15\" stroke-width=\"0.8\"/><line x1=\"11\" y1=\"18.5\" x2=\"22\" y2=\"18.5\" stroke=\"#eab308\" stroke-width=\"1.2\"/></g>"],["rq_o_calc","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"4\" width=\"22\" height=\"32\" rx=\"3.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><rect x=\"12\" y=\"8\" width=\"16\" height=\"7\" rx=\"1.5\" fill=\"#18181b\" stroke=\"#eab308\" stroke-width=\"1\"/><line x1=\"15\" y1=\"11.5\" x2=\"25\" y2=\"11.5\" stroke=\"#facc15\" stroke-width=\"1.3\"/><rect x=\"12.3\" y=\"19.0\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.6\"/><rect x=\"17.700000000000003\" y=\"19.0\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.6\"/><rect x=\"23.1\" y=\"19.0\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.6\"/><rect x=\"12.3\" y=\"24.2\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.6\"/><rect x=\"17.700000000000003\" y=\"24.2\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.6\"/><rect x=\"23.1\" y=\"24.2\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.6\"/><rect x=\"12.3\" y=\"29.4\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.6\"/><rect x=\"17.700000000000003\" y=\"29.4\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.6\"/><rect x=\"23.1\" y=\"29.4\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.6\"/><rect x=\"12.3\" y=\"34.6\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"0.8\"/></g>"],["rq_o_stapler","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 24 Q5 17 14 15 L33 11 Q36 11 36 14 V18 L9 27 Q5 28 5 24 Z\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"4\" y=\"28\" width=\"32\" height=\"5\" rx=\"1.5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><path d=\"M14 15 L33 11\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.3\"/><line x1=\"11\" y1=\"30.5\" x2=\"29\" y2=\"30.5\" stroke=\"#18181b\" stroke-width=\"1\"/><circle cx=\"30\" cy=\"15\" r=\"1.2\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.4\"/></g>"],["rq_o_clips","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 8 V27 Q12 33 18 33 Q24 33 24 27 V13 Q24 10 21.5 10 Q19 10 19 13 V26\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2\"/><path d=\"M22 6 V25 Q22 31 28 31 Q34 31 34 25 V11 Q34 8 31.5 8 Q29 8 29 11 V24\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"2\"/></g>"],["rq_o_tape","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"18\" cy=\"20\" r=\"12.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><circle cx=\"18\" cy=\"20\" r=\"6\" fill=\"#18181b\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"18\" cy=\"20\" r=\"2\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/><path d=\"M30 27 L36 27 L36 32 L27 32\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><path d=\"M30 27 Q31 32 27 32\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.2\"/></g>"],["rq_o_sealedenvelope","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"10\" width=\"30\" height=\"21\" rx=\"2.5\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M5 12 L20 23 L35 12\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"25\" r=\"4.6\" fill=\"#9f1239\" stroke=\"#facc15\" stroke-width=\"1.5\"/><polygon points=\"20.0,22.8 20.5,24.5 22.2,25.0 20.5,25.5 20.0,27.2 19.5,25.5 17.8,25.0 19.5,24.5\" fill=\"#fef9c3\"/></g>"],["rq_o_briefcase","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"13\" width=\"30\" height=\"20\" rx=\"3.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><path d=\"M14 13 V9 Q14 7 16 7 H24 Q26 7 26 9 V13\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.8\"/><line x1=\"5\" y1=\"22\" x2=\"35\" y2=\"22\" stroke=\"#eab308\" stroke-width=\"1.4\"/><rect x=\"17\" y=\"19.5\" width=\"6\" height=\"5\" rx=\"1.3\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><circle cx=\"20\" cy=\"22\" r=\"0.8\" fill=\"#18181b\" stroke=\"#18181b\" stroke-width=\"0.3\"/></g>"],["rq_o_badge","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"6\" width=\"24\" height=\"29\" rx=\"3.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><rect x=\"16\" y=\"9.5\" width=\"8\" height=\"2\" rx=\"1\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.6\"/><circle cx=\"20\" cy=\"19\" r=\"5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><path d=\"M12.5 30 Q12.5 25 20 25 Q27.5 25 27.5 30\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><polygon points=\"20.0,17.0 20.5,18.5 22.0,19.0 20.5,19.5 20.0,21.0 19.5,19.5 18.0,19.0 19.5,18.5\" fill=\"#18181b\"/></g>"],["rq_o_lamp","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 12 L14 6 H26 L31 12 Z\" fill=\"#15803d\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"12\" x2=\"20\" y2=\"30\" stroke=\"#facc15\" stroke-width=\"2.2\"/><path d=\"M12 34 Q12 30 20 30 Q28 30 28 34 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><path d=\"M13 9 H27\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.1\"/><path d=\"M22 17 Q28 19 27 25\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.2\"/></g>"],["rq_o_armchair","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11 6 H29 Q31 6 31 8 V20 H9 V8 Q9 6 11 6 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M4 17 Q4 14 8 14 Q11 14 11 17 V28 H4 Z\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><path d=\"M36 17 Q36 14 32 14 Q29 14 29 17 V28 H36 Z\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><rect x=\"10\" y=\"20\" width=\"20\" height=\"9\" rx=\"2\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><line x1=\"7\" y1=\"28\" x2=\"7\" y2=\"35\" stroke=\"#facc15\" stroke-width=\"2.2\"/><line x1=\"33\" y1=\"28\" x2=\"33\" y2=\"35\" stroke=\"#facc15\" stroke-width=\"2.2\"/><circle cx=\"16\" cy=\"12\" r=\"0.8\" fill=\"#facc15\"/><circle cx=\"24\" cy=\"12\" r=\"0.8\" fill=\"#facc15\"/></g>"],["rq_o_board","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"6\" width=\"32\" height=\"22\" rx=\"2.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><rect x=\"7\" y=\"9\" width=\"26\" height=\"16\" rx=\"1\" fill=\"#18181b\" stroke=\"#eab308\" stroke-width=\"1\"/><path d=\"M11 21 L15 15 L19 19 L24 12 L29 17\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.5\"/><path d=\"M10 34 L16 28 M30 34 L24 28\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"2\"/><line x1=\"4\" y1=\"28\" x2=\"36\" y2=\"28\" stroke=\"#eab308\" stroke-width=\"1.6\"/></g>"],["rq_o_inkwell","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 22 Q10 15 20 15 Q30 15 30 22 V30 Q30 34 20 34 Q10 34 10 30 Z\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><rect x=\"16\" y=\"11\" width=\"8\" height=\"5\" rx=\"1.2\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M12 25 H28\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.1\"/><path d=\"M26 13 C31 8 34 4 36 4 C35 9 32 13 26 15 Z\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><line x1=\"26\" y1=\"14\" x2=\"30\" y2=\"10\" stroke=\"#eab308\" stroke-width=\"1\"/></g>"],["rq_o_stamp","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 6 Q15 3 20 3 Q25 3 25 6 V13 H15 Z\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><rect x=\"10\" y=\"13\" width=\"20\" height=\"6\" rx=\"2\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.5\"/><rect x=\"12\" y=\"19\" width=\"16\" height=\"4\" rx=\"1\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><rect x=\"6\" y=\"28\" width=\"28\" height=\"6\" rx=\"1.5\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"31\" r=\"1.3\" fill=\"#9f1239\" stroke=\"#9f1239\" stroke-width=\"0.4\"/></g>"],["rq_o_ledger","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"5\" width=\"24\" height=\"30\" rx=\"2.5\" fill=\"#7f1d1d\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><line x1=\"12.5\" y1=\"5\" x2=\"12.5\" y2=\"35\" stroke=\"#facc15\" stroke-width=\"1.4\"/><rect x=\"16\" y=\"10\" width=\"13\" height=\"10\" rx=\"1.5\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><line x1=\"18\" y1=\"13.5\" x2=\"27\" y2=\"13.5\" stroke=\"#facc15\" stroke-width=\"1.2\"/><line x1=\"18\" y1=\"16.5\" x2=\"24\" y2=\"16.5\" stroke=\"#eab308\" stroke-width=\"1.1\"/><polygon points=\"22.5,23.6 25.22,27 22.5,30.4 19.78,27\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"0.8\"/></g>"],["rq_o_pen","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 32 L12.5 24 L28 8.5 L33 13.5 L17.5 29 Z\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M10 32 L12.5 24 L17.5 29 Z\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><path d=\"M28 8.5 L33 13.5\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"3\"/><line x1=\"19\" y1=\"21.5\" x2=\"22\" y2=\"24.5\" stroke=\"#facc15\" stroke-width=\"1.4\"/><line x1=\"10\" y1=\"35\" x2=\"10\" y2=\"35\" stroke=\"#fef08a\" stroke-width=\"1\"/></g>"]],"mood":[["rq_s_happy","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><path d=\"M11.4 18.0 Q14 14.1 16.6 18.0\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M23.4 18.0 Q26 14.1 28.6 18.0\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M13 23 Q20 30 27 23\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.9\"/><circle cx=\"11.5\" cy=\"22\" r=\"2\" fill=\"#9f1239\" stroke=\"#9f1239\" stroke-width=\"0.3\"/><circle cx=\"28.5\" cy=\"22\" r=\"2\" fill=\"#9f1239\" stroke=\"#9f1239\" stroke-width=\"0.3\"/></g>"],["rq_s_laugh","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><path d=\"M11.4 18.0 Q14 14.1 16.6 18.0\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M23.4 18.0 Q26 14.1 28.6 18.0\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M12.5 22.5 Q20 32 27.5 22.5 Z\" fill=\"#0c0e14\" stroke=\"#facc15\" stroke-width=\"1.5\"/></g>"],["rq_s_love","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><path d=\"M14 19.1 C9.5 16.0 12 13.0 14 15.5 C16 13.0 18.5 16.0 14 19.1 Z\" fill=\"#9f1239\" stroke=\"#9f1239\" stroke-width=\"0.5\"/><path d=\"M26 19.1 C21.5 16.0 24 13.0 26 15.5 C28 13.0 30.5 16.0 26 19.1 Z\" fill=\"#9f1239\" stroke=\"#9f1239\" stroke-width=\"0.5\"/><path d=\"M13 23 Q20 30 27 23\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.9\"/></g>"],["rq_s_sad","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><path d=\"M11.4 15.5 Q14 19.1 16.6 15.5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M23.4 15.5 Q26 19.1 28.6 15.5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M13.5 27 Q20 21 26.5 27\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.9\"/><path d=\"M26.5 20 Q28 23 26 24.5 Q24.5 23 26.5 20\" fill=\"#cbd5e1\" stroke=\"#cbd5e1\" stroke-width=\"0.4\"/></g>"],["rq_s_angry","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><circle cx=\"14\" cy=\"16.5\" r=\"1.7\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.4\"/><circle cx=\"26\" cy=\"16.5\" r=\"1.7\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.4\"/><path d=\"M13.5 27 Q20 21 26.5 27\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.9\"/><line x1=\"10.5\" y1=\"11\" x2=\"17\" y2=\"14\" stroke=\"#9f1239\" stroke-width=\"2\"/><line x1=\"29.5\" y1=\"11\" x2=\"23\" y2=\"14\" stroke=\"#9f1239\" stroke-width=\"2\"/></g>"],["rq_s_sleepy","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><line x1=\"11.4\" y1=\"16.5\" x2=\"16.6\" y2=\"16.5\" stroke=\"#facc15\" stroke-width=\"1.8\"/><line x1=\"23.4\" y1=\"16.5\" x2=\"28.6\" y2=\"16.5\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M16.5 24.5 Q20 27.5 23.5 24.5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M27 8 H31 L27 13 H31\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.5\"/></g>"],["rq_s_sick","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><path d=\"M12 14.5 L16 18.5 M16 14.5 L12 18.5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M24 14.5 L28 18.5 M28 14.5 L24 18.5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M13 25 Q15.5 22.5 18 25 T23 25 T27 25\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.6\"/><rect x=\"22\" y=\"27\" width=\"9\" height=\"5\" rx=\"1\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"0.9\"/><line x1=\"24.5\" y1=\"27.5\" x2=\"24.5\" y2=\"31.5\" stroke=\"#9f1239\" stroke-width=\"1\"/></g>"],["rq_s_surprised","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><circle cx=\"14\" cy=\"16.5\" r=\"2.5\" fill=\"#0c0e14\" stroke=\"#facc15\" stroke-width=\"1.4\"/><circle cx=\"14\" cy=\"16.5\" r=\"0.9\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.3\"/><circle cx=\"26\" cy=\"16.5\" r=\"2.5\" fill=\"#0c0e14\" stroke=\"#facc15\" stroke-width=\"1.4\"/><circle cx=\"26\" cy=\"16.5\" r=\"0.9\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.3\"/><circle cx=\"20\" cy=\"25\" r=\"2.6\" fill=\"#0c0e14\" stroke=\"#facc15\" stroke-width=\"1.5\"/></g>"],["rq_s_noble","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><circle cx=\"26\" cy=\"16.5\" r=\"4.6\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.5\"/><line x1=\"28\" y1=\"21\" x2=\"30\" y2=\"29\" stroke=\"#facc15\" stroke-width=\"1\"/><circle cx=\"14\" cy=\"16.5\" r=\"1.7\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.4\"/><circle cx=\"26\" cy=\"16.5\" r=\"1.7\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.4\"/><path d=\"M16.5 24.5 Q20 27.5 23.5 24.5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.8\"/><path d=\"M9 9 Q14 5 20 5.5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.6\"/></g>"],["rq_s_cool","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><path d=\"M8.5 14 H31.5 V17 Q31.5 20 28 20 H24 Q21 20 21 17 H19 Q19 20 16 20 H12 Q8.5 20 8.5 17 Z\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><path d=\"M13 23 Q20 30 27 23\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.9\"/></g>"],["rq_s_wink","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><circle cx=\"14\" cy=\"16.5\" r=\"1.7\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.4\"/><line x1=\"22.5\" y1=\"16.5\" x2=\"29\" y2=\"16.5\" stroke=\"#facc15\" stroke-width=\"1.9\"/><path d=\"M13 23 Q20 30 27 23\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.7\"/><path d=\"M18 27 Q20 32 22 27\" fill=\"#9f1239\" stroke=\"#9f1239\" stroke-width=\"0.8\"/></g>"],["rq_s_goldfull","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 6 H30 Q31 18 25 22 Q22 24 22 27 H18 Q18 24 15 22 Q9 18 10 6 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M11 10 H29 Q28.5 18 24.5 21 Q21.5 23 19 23 Q16 22 14 20 Q11 17 11 10 Z\" fill=\"#eab308\" stroke=\"#facc15\" stroke-width=\"0.6\"/><rect x=\"16\" y=\"27\" width=\"8\" height=\"2.6\" rx=\"1.2\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><path d=\"M10 35 H30 L27 31.5 H13 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/></g>"],["rq_s_goldempty","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 6 H30 Q31 18 25 22 Q22 24 22 27 H18 Q18 24 15 22 Q9 18 10 6 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M11 6.5 H29\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.6\"/><rect x=\"16\" y=\"27\" width=\"8\" height=\"2.6\" rx=\"1.2\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.2\"/><path d=\"M10 35 H30 L27 31.5 H13 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M16 16 Q20 19 24 16\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.1\"/></g>"],["rq_s_offline","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"17\" width=\"22\" height=\"17\" rx=\"3\" fill=\"#0c0e14\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><path d=\"M13 17 V12 Q13 5 20 5 Q27 5 27 12 V17\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2.3\"/><circle cx=\"20\" cy=\"25\" r=\"2.4\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.4\"/><line x1=\"20\" y1=\"26\" x2=\"20\" y2=\"30\" stroke=\"#facc15\" stroke-width=\"2\"/></g>"],["rq_s_loading","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"13\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><path d=\"M20 7 A13 13 0 0 1 33 20\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"3.2\"/><circle cx=\"20\" cy=\"20\" r=\"1.6\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"0.6\"/><line x1=\"20\" y1=\"20\" x2=\"20\" y2=\"12.5\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><line x1=\"20\" y1=\"20\" x2=\"25\" y2=\"23\" stroke=\"#fef08a\" stroke-width=\"1.4\"/><polygon points=\"33,17.8 34.76,20 33,22.2 31.24,20\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"0.8\"/></g>"],["rq_s_error","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"20,5 36,33 4,33\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.7\"/><line x1=\"20\" y1=\"14\" x2=\"20\" y2=\"24\" stroke=\"#9f1239\" stroke-width=\"2.6\"/><circle cx=\"20\" cy=\"28.5\" r=\"1.6\" fill=\"#9f1239\" stroke=\"#9f1239\" stroke-width=\"0.4\"/><path d=\"M10 29 L13 26\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1\"/></g>"],["rq_s_party","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 35 L15 12 L25 22 Z\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M10 25 L17 20 M8 30 L19 24\" fill=\"none\" stroke=\"#9f1239\" stroke-width=\"1.4\"/><circle cx=\"24\" cy=\"9\" r=\"1.4\" fill=\"#facc15\"/><circle cx=\"31\" cy=\"14\" r=\"1.4\" fill=\"#facc15\"/><circle cx=\"31\" cy=\"23\" r=\"1.4\" fill=\"#facc15\"/><circle cx=\"20\" cy=\"6\" r=\"1.4\" fill=\"#facc15\"/><path d=\"M27 7 L30 4 M33 17 L36 16 M29 27 L33 29\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.5\"/></g>"],["rq_s_calm","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 24 Q10 21 14 24 T22 24 T30 24 T36 24\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"2\"/><path d=\"M6 30 Q10 27 14 30 T22 30 T30 30 T36 30\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.7\"/><path d=\"M14 22 Q14 13 21 12 Q26 12 27 16 Q24 15 22 17 Q19 15 17 18 Q17 21 19 22 Z\" fill=\"#fffbeb\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M27 16 L31 17 L27 18\" fill=\"#eab308\" stroke=\"#fef08a\" stroke-width=\"1\"/><circle cx=\"22\" cy=\"14\" r=\"0.7\" fill=\"#18181b\" stroke=\"#18181b\" stroke-width=\"0.3\"/></g>"],["rq_s_hungry","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"13.5\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"20\" r=\"9\" fill=\"#0c0e14\" stroke=\"#eab308\" stroke-width=\"1.1\"/><path d=\"M4 10 V18 M6.5 10 V18 M9 10 V18 M4 18 H9 M6.5 18 V33\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M34 10 Q31.5 15 34 20 V33\" fill=\"none\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><polygon points=\"20.0,17.0 20.7,19.3 23.0,20.0 20.7,20.7 20.0,23.0 19.3,20.7 17.0,20.0 19.3,19.3\" fill=\"#facc15\"/></g>"],["rq_s_fire","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5 C25 13 31 16 28 26 A8.5 8.5 0 0 1 12 26 C10 19 15 15 20 5 Z\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><path d=\"M20 17 C23 21 24 24 23 27 A4.4 4.4 0 0 1 17 27 C16 24 17 21 20 17 Z\" fill=\"#facc15\" stroke=\"#fef08a\" stroke-width=\"1.2\"/></g>"],["rq_s_inspired","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"20.0,6.0 23.2,15.8 33.0,19.0 23.2,22.2 20.0,32.0 16.8,22.2 7.0,19.0 16.8,15.8\" fill=\"#facc15\"/><circle cx=\"20\" cy=\"19\" r=\"4.4\" fill=\"#9f1239\" stroke=\"#fef08a\" stroke-width=\"1.3\"/><path d=\"M8 33 Q20 27 32 33\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><line x1=\"20\" y1=\"2.5\" x2=\"20\" y2=\"4.5\" stroke=\"#fef08a\" stroke-width=\"1.4\"/></g>"],["rq_s_temp","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M16 6 Q16 4 20 4 Q24 4 24 6 V22 Q29 24 29 29 Q29 35 20 35 Q11 35 11 29 Q11 24 16 22 Z\" fill=\"#18181b\" stroke=\"#fef08a\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"29\" r=\"4\" fill=\"#9f1239\" stroke=\"#9f1239\" stroke-width=\"0.5\"/><line x1=\"20\" y1=\"29\" x2=\"20\" y2=\"10\" stroke=\"#9f1239\" stroke-width=\"2.2\"/><path d=\"M25 10 H28 M25 14 H28 M25 18 H28\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.2\"/></g>"]]};
  const BIO_STICKERS = {"focus":[["bh_f_timer","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"23\" r=\"11\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"23\" r=\"8.3\" fill=\"#0f1310\" stroke=\"#65a30d\" stroke-width=\"1\"/><rect x=\"17\" y=\"6.5\" width=\"6\" height=\"3.5\" rx=\"1\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1\"/><line x1=\"28\" y1=\"13\" x2=\"31\" y2=\"10\" stroke=\"#d9f99d\" stroke-width=\"2.2\"/><line x1=\"20\" y1=\"23\" x2=\"20\" y2=\"16.5\" stroke=\"#b91c1c\" stroke-width=\"2\"/><line x1=\"20\" y1=\"23\" x2=\"25\" y2=\"26\" stroke=\"#d9f99d\" stroke-width=\"1.8\"/><circle cx=\"20\" cy=\"17\" r=\"0.9\" fill=\"#a3e635\"/><circle cx=\"26\" cy=\"23\" r=\"0.9\" fill=\"#a3e635\"/><circle cx=\"20\" cy=\"29\" r=\"0.9\" fill=\"#a3e635\"/><circle cx=\"14\" cy=\"23\" r=\"0.9\" fill=\"#a3e635\"/><circle cx=\"20\" cy=\"23\" r=\"1.3\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.5\"/></g>"],["bh_f_target","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"19\" cy=\"21\" r=\"12.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><circle cx=\"19\" cy=\"21\" r=\"8.5\" fill=\"#7f1d1d\" stroke=\"#65a30d\" stroke-width=\"1.4\"/><circle cx=\"19\" cy=\"21\" r=\"4.3\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"19\" y1=\"21\" x2=\"33\" y2=\"7\" stroke=\"#ecfccb\" stroke-width=\"1.8\"/><path d=\"M29.5 6.5 L33.5 6.5 L33.5 10.5\" fill=\"none\" stroke=\"#65a30d\" stroke-width=\"1.8\"/><path d=\"M31 9 L34 6\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.4\"/></g>"],["bh_f_laptop","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"9\" width=\"22\" height=\"15\" rx=\"2.2\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"11.5\" y=\"11.5\" width=\"17\" height=\"10\" rx=\"1\" fill=\"#0f1310\" stroke=\"#65a30d\" stroke-width=\"1\"/><line x1=\"14\" y1=\"15\" x2=\"24\" y2=\"15\" stroke=\"#d9f99d\" stroke-width=\"1.4\"/><line x1=\"14\" y1=\"18.3\" x2=\"21\" y2=\"18.3\" stroke=\"#65a30d\" stroke-width=\"1.2\"/><path d=\"M5 27 H35 L32 24 H8 Z\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><line x1=\"17\" y1=\"26\" x2=\"23\" y2=\"26\" stroke=\"#181c20\" stroke-width=\"1.2\"/></g>"],["bh_f_notebook","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"6\" width=\"21\" height=\"28\" rx=\"2.5\" fill=\"#7f1d1d\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><line x1=\"14.5\" y1=\"6\" x2=\"14.5\" y2=\"34\" stroke=\"#d9f99d\" stroke-width=\"1.7\"/><rect x=\"18\" y=\"11\" width=\"9\" height=\"8\" rx=\"1\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"19.8\" y1=\"15\" x2=\"25.2\" y2=\"15\" stroke=\"#d9f99d\" stroke-width=\"1.2\"/><path d=\"M25 34 V27 L27.5 29 L30 27 V34\" fill=\"#b91c1c\" stroke=\"#65a30d\" stroke-width=\"1\"/><polygon points=\"22.5,22.3 23.0,24.0 24.7,24.5 23.0,25.0 22.5,26.7 22.0,25.0 20.3,24.5 22.0,24.0\" fill=\"#a3e635\"/></g>"],["bh_f_checklist","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"6\" width=\"22\" height=\"28\" rx=\"2.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M13 13 L15 15 L18.5 10.5\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.8\"/><line x1=\"21\" y1=\"13\" x2=\"27\" y2=\"13\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M13 21 L15 23 L18.5 18.5\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.8\"/><line x1=\"21\" y1=\"21\" x2=\"27\" y2=\"21\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"15.5\" cy=\"29\" r=\"2\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><line x1=\"21\" y1=\"29\" x2=\"27\" y2=\"29\" stroke=\"#65a30d\" stroke-width=\"1.4\"/></g>"],["bh_f_calendar","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"9\" width=\"26\" height=\"24\" rx=\"3\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"7\" y=\"9\" width=\"26\" height=\"7\" rx=\"3\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><line x1=\"13\" y1=\"6\" x2=\"13\" y2=\"11\" stroke=\"#d9f99d\" stroke-width=\"2.2\"/><line x1=\"27\" y1=\"6\" x2=\"27\" y2=\"11\" stroke=\"#d9f99d\" stroke-width=\"2.2\"/><circle cx=\"13\" cy=\"21\" r=\"1.1\" fill=\"#a3e635\"/><circle cx=\"18\" cy=\"21\" r=\"1.1\" fill=\"#a3e635\"/><circle cx=\"23\" cy=\"21\" r=\"1.1\" fill=\"#a3e635\"/><circle cx=\"13\" cy=\"26.5\" r=\"1.1\" fill=\"#a3e635\"/><circle cx=\"18\" cy=\"26.5\" r=\"1.1\" fill=\"#a3e635\"/><circle cx=\"26\" cy=\"27\" r=\"4.3\" fill=\"#b91c1c\" stroke=\"#d9f99d\" stroke-width=\"1.4\"/><polygon points=\"26.0,25.0 26.5,26.5 28.0,27.0 26.5,27.5 26.0,29.0 25.5,27.5 24.0,27.0 25.5,26.5\" fill=\"#ecfccb\"/></g>"],["bh_f_headphones","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9.5 25 V20 A10.5 10.5 0 0 1 30.5 20 V25\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"2.4\"/><rect x=\"7\" y=\"22\" width=\"6.5\" height=\"10\" rx=\"3\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"26.5\" y=\"22\" width=\"6.5\" height=\"10\" rx=\"3\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><line x1=\"10.2\" y1=\"25\" x2=\"10.2\" y2=\"29\" stroke=\"#d9f99d\" stroke-width=\"1.2\"/><line x1=\"29.8\" y1=\"25\" x2=\"29.8\" y2=\"29\" stroke=\"#d9f99d\" stroke-width=\"1.2\"/></g>"],["bh_f_bulb","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6.5 A9.5 9.5 0 0 1 25.5 24 V26 H14.5 V24 A9.5 9.5 0 0 1 20 6.5 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M16.5 17 L18.5 21 L20 16 L21.5 21 L23.5 17\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.5\"/><rect x=\"15\" y=\"26\" width=\"10\" height=\"3.6\" rx=\"1\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><rect x=\"16.5\" y=\"29.6\" width=\"7\" height=\"3\" rx=\"1.2\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"7\" y1=\"13\" x2=\"10\" y2=\"14.5\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><line x1=\"33\" y1=\"13\" x2=\"30\" y2=\"14.5\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><line x1=\"20\" y1=\"2.5\" x2=\"20\" y2=\"4.3\" stroke=\"#a3e635\" stroke-width=\"1.4\"/></g>"],["bh_f_dnd","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 25 Q13 15 20 13.5 Q27 15 27 25 L29 27.5 H11 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"12\" r=\"1.6\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.6\"/><path d=\"M17.5 29.5 Q20 33 22.5 29.5\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"20\" r=\"14\" fill=\"none\" stroke=\"#b91c1c\" stroke-width=\"1.9\"/><line x1=\"10.3\" y1=\"29.7\" x2=\"29.7\" y2=\"10.3\" stroke=\"#b91c1c\" stroke-width=\"2.2\"/></g>"],["bh_f_sticky","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 8 H32 V25 L25 32 H8 Z\" fill=\"#d9f99d\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M25 32 V25 H32\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><line x1=\"12\" y1=\"14\" x2=\"27\" y2=\"14\" stroke=\"#181c20\" stroke-width=\"1.3\"/><line x1=\"12\" y1=\"18.5\" x2=\"24\" y2=\"18.5\" stroke=\"#181c20\" stroke-width=\"1.3\"/><line x1=\"12\" y1=\"23\" x2=\"18\" y2=\"23\" stroke=\"#181c20\" stroke-width=\"1.3\"/><polygon points=\"20,4 23,8 17,8\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"1\"/></g>"],["bh_f_search","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"17.5\" cy=\"17.5\" r=\"9.5\" fill=\"#181c20\" stroke=\"#d9f99d\" stroke-width=\"2.4\"/><circle cx=\"17.5\" cy=\"17.5\" r=\"6.6\" fill=\"#0f1310\" stroke=\"#65a30d\" stroke-width=\"0.9\"/><path d=\"M13.5 15 Q15 12 18.5 12\" fill=\"none\" stroke=\"#ecfccb\" stroke-width=\"1.3\"/><line x1=\"24.5\" y1=\"24.5\" x2=\"33\" y2=\"33\" stroke=\"#d9f99d\" stroke-width=\"3.6\"/><line x1=\"24.5\" y1=\"24.5\" x2=\"33\" y2=\"33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_f_hourglass","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"11\" y1=\"6.5\" x2=\"29\" y2=\"6.5\" stroke=\"#d9f99d\" stroke-width=\"2.4\"/><line x1=\"11\" y1=\"33.5\" x2=\"29\" y2=\"33.5\" stroke=\"#d9f99d\" stroke-width=\"2.4\"/><path d=\"M13 7 Q13 17 20 20 Q27 17 27 7 M13 33 Q13 23 20 20 Q27 23 27 33\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><polygon points=\"14.5,32 25.5,32 22.5,26 17.5,26\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"1\"/><polygon points=\"18.5,10 21.5,10 20,14\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"0.8\"/><line x1=\"20\" y1=\"14\" x2=\"20\" y2=\"24\" stroke=\"#b91c1c\" stroke-width=\"1\"/></g>"],["bh_f_flag","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"11\" y1=\"5.5\" x2=\"11\" y2=\"34.5\" stroke=\"#d9f99d\" stroke-width=\"2.4\"/><path d=\"M11 8 H30 L25.5 14 L30 20 H11 Z\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><polygon points=\"20.0,11.2 20.7,13.3 22.8,14.0 20.7,14.7 20.0,16.8 19.3,14.7 17.2,14.0 19.3,13.3\" fill=\"#ecfccb\"/><circle cx=\"11\" cy=\"5.5\" r=\"1.8\" fill=\"#d9f99d\" stroke=\"#a3e635\" stroke-width=\"0.8\"/></g>"],["bh_f_progress","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"14.5\" width=\"30\" height=\"11\" rx=\"5.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"7.5\" y=\"17\" width=\"17\" height=\"6\" rx=\"3\" fill=\"#d9f99d\" stroke=\"#65a30d\" stroke-width=\"0.8\"/><polygon points=\"29,20 31,17 33,20 31,23\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"0.8\"/><circle cx=\"10\" cy=\"20\" r=\"0.5\" fill=\"#0f1310\"/><circle cx=\"14\" cy=\"20\" r=\"0.5\" fill=\"#0f1310\"/><circle cx=\"18\" cy=\"20\" r=\"0.5\" fill=\"#0f1310\"/><circle cx=\"22\" cy=\"20\" r=\"0.5\" fill=\"#0f1310\"/></g>"],["bh_f_inbox","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 22 H14 L16.5 26.5 H23.5 L26 22 H34 V32 Q34 34 32 34 H8 Q6 34 6 32 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M10 22 L12 9 H28 L30 22\" fill=\"#ecfccb\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"15\" y1=\"14\" x2=\"25\" y2=\"14\" stroke=\"#65a30d\" stroke-width=\"1.3\"/><line x1=\"14.5\" y1=\"18\" x2=\"25.5\" y2=\"18\" stroke=\"#65a30d\" stroke-width=\"1.3\"/><path d=\"M14 22 H26\" fill=\"none\" stroke=\"#65a30d\" stroke-width=\"1\"/></g>"],["bh_f_bookmark","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 5.5 H28 V34.5 L20 28 L12 34.5 Z\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><polygon points=\"20,9.8 22.560000000000002,13 20,16.2 17.439999999999998,13\" fill=\"#d9f99d\" stroke=\"#a3e635\" stroke-width=\"0.8\"/><line x1=\"15.5\" y1=\"20\" x2=\"24.5\" y2=\"20\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_f_pomodoro","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"23\" r=\"11.5\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M10.5 19 Q20 15 29.5 19\" fill=\"none\" stroke=\"#7f1d1d\" stroke-width=\"1.2\"/><path d=\"M20 12 L16 8 M20 12 L24 8 M20 12 L20 7\" fill=\"none\" stroke=\"#4d7c0f\" stroke-width=\"2.2\"/><polygon points=\"13,12 20,14 27,12 24,16.5 20,14.5 16,16.5\" fill=\"#4d7c0f\" stroke=\"#a3e635\" stroke-width=\"1\"/><path d=\"M15 24 Q17 30 22 30\" fill=\"none\" stroke=\"#ecfccb\" stroke-width=\"1.3\"/></g>"]],"home":[["bh_h_washer","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"5.5\" width=\"24\" height=\"29\" rx=\"3\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"22\" r=\"8.5\" fill=\"#0f1310\" stroke=\"#d9f99d\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"22\" r=\"5.5\" fill=\"#7f1d1d\" stroke=\"#65a30d\" stroke-width=\"1\"/><path d=\"M15.5 22 Q18 19 20 22 Q22 25 24.5 22\" fill=\"none\" stroke=\"#ecfccb\" stroke-width=\"1.2\"/><circle cx=\"12.5\" cy=\"10\" r=\"1.3\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.6\"/><circle cx=\"16.5\" cy=\"10\" r=\"1.3\" fill=\"#b91c1c\" stroke=\"#b91c1c\" stroke-width=\"0.6\"/><line x1=\"22\" y1=\"10\" x2=\"28\" y2=\"10\" stroke=\"#65a30d\" stroke-width=\"1.6\"/></g>"],["bh_h_robotvac","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"20\" cy=\"23\" rx=\"14\" ry=\"8\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><ellipse cx=\"20\" cy=\"22\" rx=\"14\" ry=\"8\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><ellipse cx=\"20\" cy=\"20.8\" rx=\"9\" ry=\"4.5\" fill=\"#0f1310\" stroke=\"#65a30d\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"20.8\" r=\"2\" fill=\"#b91c1c\" stroke=\"#d9f99d\" stroke-width=\"1\"/><path d=\"M8 22 Q8 14 16 13\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.6\"/><line x1=\"9\" y1=\"29\" x2=\"6.5\" y2=\"32\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><line x1=\"31\" y1=\"29\" x2=\"33.5\" y2=\"32\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><circle cx=\"14\" cy=\"19\" r=\"0.8\" fill=\"#a3e635\"/><circle cx=\"26\" cy=\"19\" r=\"0.8\" fill=\"#a3e635\"/></g>"],["bh_h_dishes","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"13.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"20\" r=\"9.5\" fill=\"#0f1310\" stroke=\"#65a30d\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"20\" r=\"5.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1\"/><polygon points=\"20.0,16.8 20.8,19.2 23.2,20.0 20.8,20.8 20.0,23.2 19.2,20.8 16.8,20.0 19.2,19.2\" fill=\"#d9f99d\"/><path d=\"M4.5 11 V18 M7 11 V18 M9.5 11 V18 M4.5 18 H9.5 M7 18 V30\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M34 11 Q31.5 15 34 20 V30\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/></g>"],["bh_h_bed","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"10\" width=\"30\" height=\"22\" rx=\"2.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><rect x=\"7\" y=\"13\" width=\"26\" height=\"5\" rx=\"2\" fill=\"#d9f99d\" stroke=\"#65a30d\" stroke-width=\"1\"/><rect x=\"7\" y=\"20\" width=\"26\" height=\"9\" rx=\"2\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"8.5\" y=\"13.6\" width=\"9\" height=\"5\" rx=\"2\" fill=\"#ecfccb\" stroke=\"#a3e635\" stroke-width=\"1\"/><line x1=\"7\" y1=\"32\" x2=\"7\" y2=\"35.5\" stroke=\"#a3e635\" stroke-width=\"2\"/><line x1=\"33\" y1=\"32\" x2=\"33\" y2=\"35.5\" stroke=\"#a3e635\" stroke-width=\"2\"/><line x1=\"9\" y1=\"24\" x2=\"31\" y2=\"24\" stroke=\"#d9f99d\" stroke-width=\"1\"/></g>"],["bh_h_can","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 14 H25 V31 Q25 33 23 33 H11 Q9 33 9 31 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M25 19 L34 11 V15 L25 24\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M9 17 Q2.5 17 3 23 Q3.5 27 9 27\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><line x1=\"14\" y1=\"19\" x2=\"20\" y2=\"19\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/><path d=\"M32 6 L33.5 3.5 M35 8 L37.5 7 M30 5 L29.5 2.5\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_h_bin","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"13\" width=\"18\" height=\"21\" rx=\"2.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"8.5\" y=\"9\" width=\"23\" height=\"4\" rx=\"1.5\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"16\" y=\"6\" width=\"8\" height=\"3\" rx=\"1\" fill=\"#d9f99d\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"16\" y1=\"17\" x2=\"16\" y2=\"30\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/><line x1=\"20\" y1=\"17\" x2=\"20\" y2=\"30\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/><line x1=\"24\" y1=\"17\" x2=\"24\" y2=\"30\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/></g>"],["bh_h_pot","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 16 H31 V28 Q31 32 27 32 H13 Q9 32 9 28 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"7\" y=\"13\" width=\"26\" height=\"3.5\" rx=\"1.5\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><line x1=\"4\" y1=\"18\" x2=\"9\" y2=\"18\" stroke=\"#d9f99d\" stroke-width=\"2\"/><line x1=\"31\" y1=\"18\" x2=\"36\" y2=\"18\" stroke=\"#d9f99d\" stroke-width=\"2\"/><path d=\"M16 9 Q14 6 17 4 M22 9 Q20 6 23 4\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><path d=\"M13 22 H27\" fill=\"none\" stroke=\"#65a30d\" stroke-width=\"1.2\"/></g>"],["bh_h_iron","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 27 H31 Q35 27 34 23 Q32 15 24 14 H13 Q10 14 10 17 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"4\" y=\"27\" width=\"31\" height=\"4\" rx=\"1.5\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M14 14 Q14 8 20 8 Q26 8 26 14\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"2\"/><circle cx=\"28\" cy=\"20\" r=\"1.6\" fill=\"#b91c1c\" stroke=\"#d9f99d\" stroke-width=\"1\"/><line x1=\"14\" y1=\"21\" x2=\"22\" y2=\"21\" stroke=\"#65a30d\" stroke-width=\"1.2\"/></g>"],["bh_h_spray","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"12\" y=\"17\" width=\"13\" height=\"17\" rx=\"3\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"14\" y=\"12\" width=\"9\" height=\"5\" rx=\"1.5\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M14 12 V8 H24 L27 10 V12\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><line x1=\"25\" y1=\"9\" x2=\"30\" y2=\"8\" stroke=\"#d9f99d\" stroke-width=\"1.5\"/><path d=\"M31 5 L33 4 M32 9 L35 9 M31 13 L33 14\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><rect x=\"14.5\" y=\"22\" width=\"8\" height=\"6\" rx=\"1\" fill=\"#b91c1c\" stroke=\"#65a30d\" stroke-width=\"1\"/></g>"],["bh_h_broom","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"27\" y1=\"5\" x2=\"14\" y2=\"26\" stroke=\"#d9f99d\" stroke-width=\"2.4\"/><path d=\"M10 24 L19 28 L15 36 L6 32 Z\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><line x1=\"10\" y1=\"29\" x2=\"12.5\" y2=\"33\" stroke=\"#181c20\" stroke-width=\"1\"/><line x1=\"13.5\" y1=\"27\" x2=\"15.5\" y2=\"31\" stroke=\"#181c20\" stroke-width=\"1\"/><line x1=\"8\" y1=\"27\" x2=\"10.5\" y2=\"31\" stroke=\"#181c20\" stroke-width=\"1\"/><line x1=\"26\" y1=\"6\" x2=\"29\" y2=\"8\" stroke=\"#a3e635\" stroke-width=\"1.4\"/></g>"],["bh_h_mop","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"24\" y1=\"4\" x2=\"17\" y2=\"23\" stroke=\"#d9f99d\" stroke-width=\"2.4\"/><path d=\"M10 24 Q10 22 13 22 H22 Q25 22 25 24 L27 31 H8 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><line x1=\"11\" y1=\"28\" x2=\"9.5\" y2=\"34\" stroke=\"#ecfccb\" stroke-width=\"1.4\"/><line x1=\"15\" y1=\"28\" x2=\"14.5\" y2=\"35\" stroke=\"#ecfccb\" stroke-width=\"1.4\"/><line x1=\"19\" y1=\"28\" x2=\"19.5\" y2=\"35\" stroke=\"#ecfccb\" stroke-width=\"1.4\"/><line x1=\"23\" y1=\"28\" x2=\"24.5\" y2=\"34\" stroke=\"#ecfccb\" stroke-width=\"1.4\"/></g>"],["bh_h_kettle","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 27 Q9 16 20 16 Q31 16 31 27 Q31 33 27 33 H13 Q9 33 9 27 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M31 22 L37 16 L36.5 19.5 L31 25\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M10 22 Q4 22 5 29 Q6 31 10 30\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"17\" y=\"11.5\" width=\"6\" height=\"3.5\" rx=\"1.5\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"9.5\" r=\"1.5\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.6\"/><path d=\"M14 24 Q14 21 17 20\" fill=\"none\" stroke=\"#ecfccb\" stroke-width=\"1.2\"/></g>"],["bh_h_laundry","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 17 H32 L30 33 H10 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><line x1=\"12\" y1=\"23\" x2=\"28\" y2=\"23\" stroke=\"#65a30d\" stroke-width=\"1.2\"/><line x1=\"12.5\" y1=\"28\" x2=\"27.5\" y2=\"28\" stroke=\"#65a30d\" stroke-width=\"1.2\"/><path d=\"M13 17 L11 9 L17 6.5 Q20 10 23 6.5 L29 9 L27 17\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><path d=\"M17 6.5 Q20 10 23 6.5\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/></g>"],["bh_h_fridge","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"4.5\" width=\"22\" height=\"31\" rx=\"3\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><line x1=\"9\" y1=\"16\" x2=\"31\" y2=\"16\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><line x1=\"12.5\" y1=\"8.5\" x2=\"12.5\" y2=\"12.5\" stroke=\"#d9f99d\" stroke-width=\"2\"/><line x1=\"12.5\" y1=\"20\" x2=\"12.5\" y2=\"27\" stroke=\"#d9f99d\" stroke-width=\"2\"/><circle cx=\"27\" cy=\"10\" r=\"1.2\" fill=\"#65a30d\" stroke=\"#65a30d\" stroke-width=\"0.5\"/><polygon points=\"24.0,22.0 24.7,24.3 27.0,25.0 24.7,25.7 24.0,28.0 23.3,25.7 21.0,25.0 23.3,24.3\" fill=\"#d9f99d\"/></g>"],["bh_h_pan","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"16.5\" cy=\"22\" r=\"11\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"16.5\" cy=\"22\" r=\"7.2\" fill=\"#0f1310\" stroke=\"#65a30d\" stroke-width=\"1\"/><path d=\"M27 20 L37 16 Q38 16.5 37.5 18 L28 24\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M13 22 Q15 18 19 19\" fill=\"none\" stroke=\"#ecfccb\" stroke-width=\"1.3\"/><circle cx=\"21\" cy=\"24\" r=\"1.6\" fill=\"#b91c1c\" stroke=\"#d9f99d\" stroke-width=\"0.8\"/></g>"],["bh_h_switch","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"6\" width=\"20\" height=\"28\" rx=\"3.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"16.5\" y=\"11\" width=\"7\" height=\"18\" rx=\"3\" fill=\"#0f1310\" stroke=\"#65a30d\" stroke-width=\"1.2\"/><rect x=\"16.8\" y=\"13\" width=\"6.4\" height=\"8\" rx=\"2.5\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.6\"/><circle cx=\"20\" cy=\"16\" r=\"1.4\" fill=\"#181c20\" stroke=\"#181c20\" stroke-width=\"0.5\"/><circle cx=\"13.5\" cy=\"9\" r=\"0.9\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.4\"/><circle cx=\"26.5\" cy=\"9\" r=\"0.9\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.4\"/><circle cx=\"13.5\" cy=\"31\" r=\"0.9\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.4\"/><circle cx=\"26.5\" cy=\"31\" r=\"0.9\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.4\"/></g>"],["bh_h_sponge","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"14\" width=\"24\" height=\"15\" rx=\"3.5\" fill=\"#d9f99d\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"8\" y=\"24\" width=\"24\" height=\"5\" rx=\"2.5\" fill=\"#4d7c0f\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"13\" cy=\"18\" r=\"1.4\" fill=\"#181c20\"/><circle cx=\"19\" cy=\"17\" r=\"1.4\" fill=\"#181c20\"/><circle cx=\"25\" cy=\"19\" r=\"1.4\" fill=\"#181c20\"/><circle cx=\"29\" cy=\"17\" r=\"1.4\" fill=\"#181c20\"/><circle cx=\"16\" cy=\"21\" r=\"1.4\" fill=\"#181c20\"/><circle cx=\"23\" cy=\"22\" r=\"1.4\" fill=\"#181c20\"/><path d=\"M12 10 Q14 7 17 9 M22 8 Q25 5 27 7\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.1\"/></g>"]],"craft":[["bh_c_tablet","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"7\" width=\"24\" height=\"26\" rx=\"3.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"11\" y=\"10\" width=\"18\" height=\"18\" rx=\"1.5\" fill=\"#0f1310\" stroke=\"#65a30d\" stroke-width=\"1\"/><path d=\"M14 24 Q17 15 21 19 T27 13\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"30.5\" r=\"1.2\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.5\"/><path d=\"M27 35 L36 26 L34 24 L25 33 Z\" fill=\"#d9f99d\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"36\" y1=\"26\" x2=\"37\" y2=\"25\" stroke=\"#b91c1c\" stroke-width=\"1.8\"/></g>"],["bh_c_palette","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6 C11 6 5 12 5 19 C5 27 11 33 18 33 C22 33 22 29 19 27 C17 25 19 22 22 22 H28 C32 22 35 19 35 15 C35 10 28 6 20 6 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"13\" cy=\"14\" r=\"2.4\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"0.9\"/><circle cx=\"20\" cy=\"11\" r=\"2.4\" fill=\"#d9f99d\" stroke=\"#a3e635\" stroke-width=\"0.9\"/><circle cx=\"27\" cy=\"13.5\" r=\"2.4\" fill=\"#4d7c0f\" stroke=\"#a3e635\" stroke-width=\"0.9\"/><circle cx=\"12\" cy=\"22\" r=\"2.4\" fill=\"#ecfccb\" stroke=\"#a3e635\" stroke-width=\"0.9\"/></g>"],["bh_c_camera","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"12\" width=\"30\" height=\"20\" rx=\"3.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"13\" y=\"8\" width=\"9\" height=\"4.5\" rx=\"1.5\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><circle cx=\"20\" cy=\"22\" r=\"7.3\" fill=\"#0f1310\" stroke=\"#d9f99d\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"22\" r=\"4.3\" fill=\"#7f1d1d\" stroke=\"#65a30d\" stroke-width=\"1\"/><circle cx=\"18.3\" cy=\"20.3\" r=\"1.2\" fill=\"#ecfccb\" stroke=\"#ecfccb\" stroke-width=\"0.4\"/><circle cx=\"30\" cy=\"16\" r=\"1.4\" fill=\"#b91c1c\" stroke=\"#d9f99d\" stroke-width=\"0.8\"/></g>"],["bh_c_spool","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"6\" width=\"18\" height=\"4\" rx=\"1.5\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"11\" y=\"30\" width=\"18\" height=\"4\" rx=\"1.5\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"13\" y=\"10\" width=\"14\" height=\"20\" rx=\"1\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><line x1=\"13\" y1=\"12\" x2=\"27\" y2=\"14\" stroke=\"#7f1d1d\" stroke-width=\"0.9\"/><line x1=\"13\" y1=\"16\" x2=\"27\" y2=\"18\" stroke=\"#7f1d1d\" stroke-width=\"0.9\"/><line x1=\"13\" y1=\"20\" x2=\"27\" y2=\"22\" stroke=\"#7f1d1d\" stroke-width=\"0.9\"/><line x1=\"13\" y1=\"24\" x2=\"27\" y2=\"26\" stroke=\"#7f1d1d\" stroke-width=\"0.9\"/><line x1=\"13\" y1=\"28\" x2=\"27\" y2=\"30\" stroke=\"#7f1d1d\" stroke-width=\"0.9\"/><path d=\"M27 26 Q34 26 34 32 Q34 36 30 35\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.5\"/></g>"],["bh_c_scissors","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"11\" cy=\"29\" r=\"4.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"24\" cy=\"29\" r=\"4.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M14 25.5 L30 6 L28.5 5.5 L11.5 24\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"1\"/><path d=\"M22 25.5 L9.5 7 L11 6.3 L25 23\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1\"/><circle cx=\"19\" cy=\"19\" r=\"1.2\" fill=\"#181c20\" stroke=\"#181c20\" stroke-width=\"0.4\"/></g>"],["bh_c_brush","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"29\" y1=\"6\" x2=\"17\" y2=\"22\" stroke=\"#d9f99d\" stroke-width=\"3.2\"/><path d=\"M17 22 Q10 22 9 30 Q9 35 14 34 Q21 33 21 26 Z\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M17 22 L21 26\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><line x1=\"27\" y1=\"8\" x2=\"30\" y2=\"10.5\" stroke=\"#a3e635\" stroke-width=\"1.4\"/></g>"],["bh_c_pencil","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"9,31 11,24 27,8 32,13 16,29\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><polygon points=\"9,31 11,24 16,29\" fill=\"#ecfccb\" stroke=\"#a3e635\" stroke-width=\"1\"/><line x1=\"11\" y1=\"24\" x2=\"16\" y2=\"29\" stroke=\"#a3e635\" stroke-width=\"1\"/><path d=\"M27 8 L32 13\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"2.2\"/><line x1=\"22\" y1=\"14\" x2=\"27\" y2=\"19\" stroke=\"#a3e635\" stroke-width=\"1\"/><circle cx=\"9\" cy=\"31\" r=\"1\" fill=\"#181c20\" stroke=\"#181c20\" stroke-width=\"0.3\"/></g>"],["bh_c_sketchbook","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"6\" width=\"22\" height=\"28\" rx=\"2.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><line x1=\"13\" y1=\"6\" x2=\"13\" y2=\"34\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><path d=\"M17 24 Q20 13 25 17 Q28 21 23 26\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.6\"/><circle cx=\"24\" cy=\"14\" r=\"1.6\" fill=\"#b91c1c\" stroke=\"#d9f99d\" stroke-width=\"0.8\"/><circle cx=\"10.7\" cy=\"11\" r=\"0.8\" fill=\"#a3e635\"/><circle cx=\"10.7\" cy=\"17\" r=\"0.8\" fill=\"#a3e635\"/><circle cx=\"10.7\" cy=\"23\" r=\"0.8\" fill=\"#a3e635\"/><circle cx=\"10.7\" cy=\"29\" r=\"0.8\" fill=\"#a3e635\"/></g>"],["bh_c_terrarium","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 14 H31 V31 Q31 34 28 34 H12 Q9 34 9 31 Z\" fill=\"rgba(163,230,53,.08)\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"8\" y=\"9\" width=\"24\" height=\"5\" rx=\"1.5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M9 28 H31 V31 Q31 34 28 34 H12 Q9 34 9 31 Z\" fill=\"#713f12\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M20 28 V19 M20 22 Q14 21 14 16 Q19 16 20 22 M20 24 Q26 23 26 18 Q21 18 20 24\" fill=\"#84cc16\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"27\" cy=\"28\" r=\"1.6\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.3\"/></g>"],["bh_c_spraycan","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"12\" y=\"14\" width=\"16\" height=\"21\" rx=\"3\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M14 14 L16 9 H24 L26 14\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"18\" y=\"5\" width=\"4\" height=\"4\" rx=\"1\" fill=\"#ef4444\" stroke=\"#ef4444\" stroke-width=\"0.8\"/><rect x=\"12\" y=\"20\" width=\"16\" height=\"7\" rx=\"0\" fill=\"#7f1d1d\" stroke=\"#ef4444\" stroke-width=\"1.2\"/><line x1=\"34\" y1=\"10\" x2=\"37\" y2=\"9\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M31 7 L34 6 M31 12 L35 13\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><circle cx=\"7\" cy=\"9\" r=\"1\" fill=\"#eab308\"/><circle cx=\"5\" cy=\"13\" r=\"1\" fill=\"#eab308\"/><circle cx=\"9\" cy=\"14\" r=\"1\" fill=\"#eab308\"/><circle cx=\"6\" cy=\"6\" r=\"1\" fill=\"#eab308\"/></g>"],["bh_c_solder","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 34 L22 16\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2.6\"/><path d=\"M22 16 L28 10 Q32 8 34 10 Q36 12 34 16 L28 22 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M6 34 L4 36\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.6\"/><path d=\"M30 8 V4 M34 8 L37 5\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.4\"/><circle cx=\"10\" cy=\"28\" r=\"1\" fill=\"#facc15\"/><circle cx=\"13\" cy=\"30\" r=\"1\" fill=\"#facc15\"/></g>"],["bh_c_circuit","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"6\" width=\"30\" height=\"28\" rx=\"2.5\" fill=\"#14532d\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"14\" y=\"14\" width=\"12\" height=\"12\" rx=\"1.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M10 14 V10 H17 M30 14 V10 H23 M10 26 V30 H17 M30 26 V30 H23 M14 20 H8 M26 20 H32\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.4\"/><circle cx=\"10\" cy=\"10\" r=\"1.6\" fill=\"#eab308\"/><circle cx=\"30\" cy=\"10\" r=\"1.6\" fill=\"#eab308\"/><circle cx=\"10\" cy=\"30\" r=\"1.6\" fill=\"#eab308\"/><circle cx=\"30\" cy=\"30\" r=\"1.6\" fill=\"#eab308\"/><circle cx=\"8\" cy=\"20\" r=\"1.6\" fill=\"#eab308\"/><circle cx=\"32\" cy=\"20\" r=\"1.6\" fill=\"#eab308\"/><circle cx=\"20\" cy=\"20\" r=\"2\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.4\"/></g>"],["bh_c_printer3d","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 5 H33 V9 M10 5 V34 M30 5 V34\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.8\"/><rect x=\"8\" y=\"9\" width=\"24\" height=\"3\" rx=\"1.2\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><polygon points=\"18,12 22,12 20,16\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"11\" y=\"27\" width=\"18\" height=\"7\" rx=\"1.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><path d=\"M15 27 L20 20 L25 27\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/></g>"],["bh_c_guitar","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 27 Q5 22 10 19 Q12 17 14 17 Q14 13 18 14 Q21 15 20 18 Q24 19 24 23 Q24 31 16 32 Q12 31 10 27 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"19\" x2=\"32\" y2=\"7\" stroke=\"#a3e635\" stroke-width=\"2.2\"/><polygon points=\"31,4 37,6 35,11\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><circle cx=\"16.5\" cy=\"24\" r=\"2.2\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"12\" y1=\"30\" x2=\"9\" y2=\"33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/></g>"],["bh_c_keys","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"13\" width=\"32\" height=\"18\" rx=\"2.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><line x1=\"9.3\" y1=\"22\" x2=\"9.3\" y2=\"31\" stroke=\"#a3e635\" stroke-width=\"1\"/><line x1=\"14.6\" y1=\"22\" x2=\"14.6\" y2=\"31\" stroke=\"#a3e635\" stroke-width=\"1\"/><line x1=\"19.9\" y1=\"22\" x2=\"19.9\" y2=\"31\" stroke=\"#a3e635\" stroke-width=\"1\"/><line x1=\"25.2\" y1=\"22\" x2=\"25.2\" y2=\"31\" stroke=\"#a3e635\" stroke-width=\"1\"/><line x1=\"30.5\" y1=\"22\" x2=\"30.5\" y2=\"31\" stroke=\"#a3e635\" stroke-width=\"1\"/><rect x=\"6\" y=\"16\" width=\"28\" height=\"4\" rx=\"1\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"10\" cy=\"18\" r=\"1\" fill=\"#eab308\"/><circle cx=\"16\" cy=\"18\" r=\"1\" fill=\"#eab308\"/><circle cx=\"22\" cy=\"18\" r=\"1\" fill=\"#eab308\"/><circle cx=\"29\" cy=\"18\" r=\"1.4\" fill=\"#ef4444\" stroke=\"#ef4444\" stroke-width=\"0.4\"/></g>"],["bh_c_note","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 27 V10 L30 7 V24\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2.5\"/><line x1=\"15\" y1=\"14\" x2=\"30\" y2=\"11\" stroke=\"#a3e635\" stroke-width=\"2.3\"/><circle cx=\"11.5\" cy=\"28\" r=\"4.2\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"26.5\" cy=\"25\" r=\"4.2\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"34\" cy=\"30\" r=\"1.4\" fill=\"#eab308\"/><circle cx=\"6\" cy=\"14\" r=\"1.4\" fill=\"#eab308\"/></g>"]],"mystic":[["bh_m_eye","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20 Q20 6 36 20 Q20 34 4 20 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><circle cx=\"20\" cy=\"20\" r=\"6.5\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"20\" r=\"2.8\" fill=\"#0f1310\" stroke=\"#0f1310\" stroke-width=\"0.4\"/><circle cx=\"17.5\" cy=\"17.5\" r=\"1.2\" fill=\"#ecfccb\" stroke=\"#ecfccb\" stroke-width=\"0.3\"/><path d=\"M20 5 V2 M9 9 L7 6 M31 9 L33 6\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.5\"/></g>"],["bh_m_dna","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 5 Q27 12 13 20 Q27 28 13 35\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2.2\"/><path d=\"M27 5 Q13 12 27 20 Q13 28 27 35\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"2.2\"/><path d=\"M16 9 H24 M14.5 14.5 H25.5 M14.5 25.5 H25.5 M16 31 H24\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.3\"/></g>"],["bh_m_virus","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"8.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><line x1=\"28.5\" y1=\"20.0\" x2=\"33.0\" y2=\"20.0\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"34.5\" cy=\"20.0\" r=\"2\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"26.010407640085653\" y1=\"26.010407640085653\" x2=\"29.19238815542512\" y2=\"29.192388155425117\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"30.25304832720494\" cy=\"30.253048327204937\" r=\"2\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"20.0\" y1=\"28.5\" x2=\"20.0\" y2=\"33.0\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"20.0\" cy=\"34.5\" r=\"2\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"13.989592359914347\" y1=\"26.010407640085653\" x2=\"10.807611844574883\" y2=\"29.19238815542512\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"9.746951672795062\" cy=\"30.25304832720494\" r=\"2\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"11.5\" y1=\"20.0\" x2=\"7.0\" y2=\"20.0\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"5.5\" cy=\"20.0\" r=\"2\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"13.989592359914344\" y1=\"13.989592359914347\" x2=\"10.80761184457488\" y2=\"10.807611844574883\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"9.746951672795058\" cy=\"9.746951672795062\" r=\"2\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"20.0\" y1=\"11.5\" x2=\"19.999999999999996\" y2=\"7.0\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"19.999999999999996\" cy=\"5.5\" r=\"2\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"26.010407640085653\" y1=\"13.989592359914344\" x2=\"29.192388155425114\" y2=\"10.80761184457488\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"30.253048327204937\" cy=\"9.746951672795058\" r=\"2\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"17\" cy=\"18\" r=\"1.4\" fill=\"#d9f99d\"/><circle cx=\"23\" cy=\"20\" r=\"1.4\" fill=\"#d9f99d\"/><circle cx=\"19\" cy=\"24\" r=\"1.4\" fill=\"#d9f99d\"/></g>"],["bh_m_spores","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"4.2\" fill=\"#84cc16\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><circle cx=\"10\" cy=\"11\" r=\"2.2\" fill=\"#a3e635\"/><circle cx=\"29\" cy=\"9\" r=\"2.2\" fill=\"#a3e635\"/><circle cx=\"31\" cy=\"22\" r=\"2.2\" fill=\"#a3e635\"/><circle cx=\"27\" cy=\"31\" r=\"2.2\" fill=\"#a3e635\"/><circle cx=\"12\" cy=\"29\" r=\"2.2\" fill=\"#a3e635\"/><circle cx=\"8\" cy=\"20\" r=\"2.2\" fill=\"#a3e635\"/><circle cx=\"19\" cy=\"6\" r=\"2.2\" fill=\"#a3e635\"/><circle cx=\"20\" cy=\"34\" r=\"2.2\" fill=\"#a3e635\"/><path d=\"M20 16 L20 11 M24 20 L30 21 M20 24 L20 30 M16 20 L10 20\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"14\" cy=\"14\" r=\"1.1\" fill=\"#d9f99d\"/><circle cx=\"26\" cy=\"15\" r=\"1.1\" fill=\"#d9f99d\"/><circle cx=\"27\" cy=\"26\" r=\"1.1\" fill=\"#d9f99d\"/><circle cx=\"14\" cy=\"26\" r=\"1.1\" fill=\"#d9f99d\"/></g>"],["bh_m_glowshroom","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 22 Q6 7 20 7 Q34 7 34 22 Z\" fill=\"#84cc16\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"13\" cy=\"15\" r=\"1.9\" fill=\"#d9f99d\"/><circle cx=\"21\" cy=\"12\" r=\"1.9\" fill=\"#d9f99d\"/><circle cx=\"28\" cy=\"17\" r=\"1.9\" fill=\"#d9f99d\"/><circle cx=\"17\" cy=\"19\" r=\"1.9\" fill=\"#d9f99d\"/><path d=\"M15 22 L16 34 H24 L25 22\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><path d=\"M3 12 L6 14 M37 12 L34 14 M20 3 V5\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.5\"/></g>"],["bh_m_flask","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M16 5 H24 M17 5 V15 L8 31 Q7 35 11 35 H29 Q33 35 32 31 L23 15 V5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><path d=\"M11 27 H29 L32 31 Q33 35 29 35 H11 Q7 35 8 31 Z\" fill=\"rgba(132,204,22,.55)\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"16\" cy=\"30\" r=\"1.5\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.3\"/><circle cx=\"22\" cy=\"29\" r=\"1\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.3\"/><circle cx=\"19\" cy=\"24\" r=\"1.2\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.3\"/></g>"],["bh_m_vial","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"14\" y=\"6\" width=\"12\" height=\"5\" rx=\"1.5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M15 11 V31 Q15 35 20 35 Q25 35 25 31 V11\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><path d=\"M15 20 H25 V31 Q25 35 20 35 Q15 35 15 31 Z\" fill=\"rgba(163,230,53,.6)\" stroke=\"#a3e635\" stroke-width=\"1\"/><path d=\"M17 25 H23\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.1\"/></g>"],["bh_m_crystal","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"20,4 28,14 25,33 15,33 12,14\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><polygon points=\"20,4 24,14 20,33 16,14\" fill=\"#84cc16\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><line x1=\"12\" y1=\"14\" x2=\"28\" y2=\"14\" stroke=\"#d9f99d\" stroke-width=\"1\"/><line x1=\"20\" y1=\"4\" x2=\"20\" y2=\"33\" stroke=\"#d9f99d\" stroke-width=\"0.9\"/><circle cx=\"6\" cy=\"25\" r=\"1.5\" fill=\"#a3e635\"/><circle cx=\"34\" cy=\"26\" r=\"1.5\" fill=\"#a3e635\"/><circle cx=\"8\" cy=\"10\" r=\"1.5\" fill=\"#a3e635\"/><circle cx=\"33\" cy=\"9\" r=\"1.5\" fill=\"#a3e635\"/></g>"],["bh_m_skull","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 19 Q9 6 20 6 Q31 6 31 19 Q31 24 27 26 V31 H13 V26 Q9 24 9 19 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><circle cx=\"15\" cy=\"19\" r=\"3.5\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"25\" cy=\"19\" r=\"3.5\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><polygon points=\"20,23 18.3,26 21.7,26\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1\"/><path d=\"M16 31 V28 M20 31 V28 M24 31 V28\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_m_tarot","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"5\" width=\"18\" height=\"30\" rx=\"3\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"13.5\" y=\"7.5\" width=\"13\" height=\"25\" rx=\"1.5\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1\"/><circle cx=\"20.0\" cy=\"15.9\" r=\"3.4\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"23.6\" cy=\"22.1\" r=\"3.4\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"16.4\" cy=\"22.1\" r=\"3.4\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"20\" r=\"1.4\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.4\"/><path d=\"M13.5 11 Q20 7 26.5 11\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1\"/></g>"],["bh_m_orb","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"17\" r=\"11.5\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"17\" r=\"8\" fill=\"rgba(132,204,22,.35)\" stroke=\"#a3e635\" stroke-width=\"1\"/><path d=\"M14 13 Q16 9.5 20 9.5\" fill=\"none\" stroke=\"#ecfccb\" stroke-width=\"1.5\"/><circle cx=\"18\" cy=\"20\" r=\"1.4\" fill=\"#d9f99d\"/><circle cx=\"23\" cy=\"18\" r=\"1.4\" fill=\"#d9f99d\"/><circle cx=\"21\" cy=\"22\" r=\"1.4\" fill=\"#d9f99d\"/><path d=\"M10 29 Q20 26 30 29 L33 34 H7 Z\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.5\"/></g>"],["bh_m_ghost","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 34 V19 Q10 6 20 6 Q30 6 30 19 V34 L26 30.5 L23 34 L20 30.5 L17 34 L14 30.5 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"15.5\" cy=\"17\" r=\"3.2\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><circle cx=\"24.5\" cy=\"17\" r=\"3.2\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M16 24 H24 M17 24 V27 M20 24 V27 M23 24 V27\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><circle cx=\"15.5\" cy=\"17\" r=\"1\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.3\"/><circle cx=\"24.5\" cy=\"17\" r=\"1\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.3\"/></g>"],["bh_m_moon","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M25 6 A14 14 0 1 0 34 26 A11 11 0 1 1 25 6 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><circle cx=\"29.0\" cy=\"8.7\" r=\"2.7\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"31.9\" cy=\"13.7\" r=\"2.7\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"26.1\" cy=\"13.7\" r=\"2.7\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"33\" cy=\"22\" r=\"1.3\" fill=\"#d9f99d\"/><circle cx=\"26\" cy=\"31\" r=\"1.3\" fill=\"#d9f99d\"/></g>"],["bh_m_cat","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 33 V21 Q9 13 20 13 Q31 13 31 21 V33 Z\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><polygon points=\"10,17 10,6 17,13\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><polygon points=\"30,17 30,6 23,13\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><circle cx=\"15.5\" cy=\"21\" r=\"2.3\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.5\"/><circle cx=\"24.5\" cy=\"21\" r=\"2.3\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.5\"/><line x1=\"15.5\" y1=\"19.5\" x2=\"15.5\" y2=\"22.5\" stroke=\"#0f1310\" stroke-width=\"1\"/><line x1=\"24.5\" y1=\"19.5\" x2=\"24.5\" y2=\"22.5\" stroke=\"#0f1310\" stroke-width=\"1\"/><polygon points=\"20,24 18.6,25.8 21.4,25.8\" fill=\"#ef4444\" stroke=\"#a3e635\" stroke-width=\"0.8\"/><path d=\"M13 28 Q16 31 20 28 Q24 31 27 28\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1\"/></g>"],["bh_m_amulet","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"20\" y1=\"3\" x2=\"12\" y2=\"14\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><line x1=\"20\" y1=\"3\" x2=\"28\" y2=\"14\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M12 14 H28 V26 L20 35 L12 26 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><circle cx=\"20.0\" cy=\"17.6\" r=\"3.6\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"23.8\" cy=\"24.2\" r=\"3.6\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"16.2\" cy=\"24.2\" r=\"3.6\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"22\" r=\"1.3\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.4\"/></g>"],["bh_m_glyph","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5 L32 13 L28 32 H12 L8 13 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><path d=\"M14 14 H26 M20 14 V28 M14 22 L20 28 L26 22\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.9\"/></g>"]],"content":[["bh_ct_onair","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"10\" width=\"30\" height=\"20\" rx=\"4\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"8\" y=\"13\" width=\"24\" height=\"14\" rx=\"2.5\" fill=\"#7f1d1d\" stroke=\"#ef4444\" stroke-width=\"1\"/><circle cx=\"12.5\" cy=\"20\" r=\"2\" fill=\"#ef4444\" stroke=\"#ecfccb\" stroke-width=\"0.8\"/><line x1=\"17\" y1=\"17\" x2=\"28\" y2=\"17\" stroke=\"#d9f99d\" stroke-width=\"1.5\"/><line x1=\"17\" y1=\"21\" x2=\"26\" y2=\"21\" stroke=\"#d9f99d\" stroke-width=\"1.4\"/><line x1=\"17\" y1=\"25\" x2=\"23\" y2=\"25\" stroke=\"#d9f99d\" stroke-width=\"1.4\"/><rect x=\"5\" y=\"32\" width=\"30\" height=\"2.8\" rx=\"0\" fill=\"#181c20\" stroke=\"#181c20\" stroke-width=\"0.1\"/><polygon points=\"5.0,34.8 5.2,34.8 8.0,32.0 5.0,32.0 5.0,32.0\" fill=\"#eab308\"/><polygon points=\"8.2,34.8 11.2,34.8 14.0,32.0 11.0,32.0\" fill=\"#eab308\"/><polygon points=\"14.2,34.8 17.2,34.8 20.0,32.0 17.0,32.0\" fill=\"#eab308\"/><polygon points=\"20.2,34.8 23.2,34.8 26.0,32.0 23.0,32.0\" fill=\"#eab308\"/><polygon points=\"26.2,34.8 29.2,34.8 32.0,32.0 29.0,32.0\" fill=\"#eab308\"/><polygon points=\"32.2,34.8 35.0,34.8 35.0,32.0 35.0,32.0\" fill=\"#eab308\"/></g>"],["bh_ct_camcorder","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"12\" width=\"22\" height=\"16\" rx=\"3\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M28 16 L35 12 V28 L28 24 Z\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><circle cx=\"14\" cy=\"20\" r=\"4.5\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"14\" cy=\"20\" r=\"1.8\" fill=\"#38bdf8\" stroke=\"#38bdf8\" stroke-width=\"0.4\"/><circle cx=\"9\" cy=\"15.5\" r=\"1.3\" fill=\"#ef4444\" stroke=\"#ef4444\" stroke-width=\"0.4\"/><path d=\"M10 12 V9 H20 V12\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.5\"/></g>"],["bh_ct_dronecam","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"18\" r=\"6\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"18\" r=\"2.4\" fill=\"#38bdf8\" stroke=\"#38bdf8\" stroke-width=\"0.5\"/><path d=\"M6 10 L14 15 M34 10 L26 15\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.8\"/><circle cx=\"6\" cy=\"10\" r=\"3\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"34\" cy=\"10\" r=\"3\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><path d=\"M16 25 L14 33 H26 L24 25\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M15 29 H25\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/></g>"],["bh_ct_mic","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"14\" y=\"5\" width=\"12\" height=\"17\" rx=\"6\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><line x1=\"14\" y1=\"10\" x2=\"26\" y2=\"10\" stroke=\"#a3e635\" stroke-width=\"1\"/><line x1=\"14\" y1=\"14\" x2=\"26\" y2=\"14\" stroke=\"#a3e635\" stroke-width=\"1\"/><line x1=\"14\" y1=\"18\" x2=\"26\" y2=\"18\" stroke=\"#a3e635\" stroke-width=\"1\"/><path d=\"M10 18 Q10 27 20 27 Q30 27 30 18\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.8\"/><line x1=\"20\" y1=\"27\" x2=\"20\" y2=\"32\" stroke=\"#a3e635\" stroke-width=\"2\"/><line x1=\"14\" y1=\"33\" x2=\"26\" y2=\"33\" stroke=\"#a3e635\" stroke-width=\"2.2\"/></g>"],["bh_ct_clap","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"15\" width=\"28\" height=\"18\" rx=\"2.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M6 15 L9 7 L34 11.5 L33 15 Z\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><path d=\"M13 8 L16 14.5 M20 9 L23 15 M27 10.3 L30 15\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"2\"/><circle cx=\"20.0\" cy=\"21.7\" r=\"1.9\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"22.0\" cy=\"25.2\" r=\"1.9\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"18.0\" cy=\"25.2\" r=\"1.9\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/></g>"],["bh_ct_tape","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"10\" width=\"30\" height=\"20\" rx=\"3\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"13\" cy=\"20\" r=\"5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><circle cx=\"27\" cy=\"20\" r=\"5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><circle cx=\"13\" cy=\"20\" r=\"1.4\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.4\"/><circle cx=\"27\" cy=\"20\" r=\"1.4\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.4\"/><path d=\"M13 25 H27\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><path d=\"M8 33 H32\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.4\"/></g>"],["bh_ct_antenna","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"20\" y1=\"34\" x2=\"20\" y2=\"12\" stroke=\"#a3e635\" stroke-width=\"2.4\"/><path d=\"M14 34 H26\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2.4\"/><circle cx=\"20\" cy=\"10\" r=\"2.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><path d=\"M13 6 Q8 10 13 15 M27 6 Q32 10 27 15\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.8\"/><path d=\"M9 3 Q2 10 9 18 M31 3 Q38 10 31 18\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.5\"/></g>"],["bh_ct_subs","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"10\" width=\"32\" height=\"20\" rx=\"3\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"8\" y=\"22\" width=\"24\" height=\"4\" rx=\"1\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"10\" y1=\"24\" x2=\"19\" y2=\"24\" stroke=\"#d9f99d\" stroke-width=\"1.2\"/><line x1=\"21\" y1=\"24\" x2=\"30\" y2=\"24\" stroke=\"#d9f99d\" stroke-width=\"1.2\"/><circle cx=\"12\" cy=\"15.5\" r=\"2\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_ct_hashtag","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 7 L12 33 M26 7 L23 33 M7 14 H34 M6 25 H33\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2.6\"/><circle cx=\"33\" cy=\"7\" r=\"2.6\" fill=\"#181c20\" stroke=\"#eab308\" stroke-width=\"1.2\"/></g>"],["bh_ct_like","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"17\" width=\"8\" height=\"17\" rx=\"2\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><path d=\"M13 19 L19 6 Q23 6 23 10 L22 16 H32 Q35 16 34 20 L32 30 Q31.5 33 28 33 H13 Z\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M16 22 H28 M16 27 H28\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1\"/></g>"],["bh_ct_comment","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 9 H33 Q35 9 35 11 V24 Q35 26 33 26 H21 L13 33 V26 H7 Q5 26 5 24 V11 Q5 9 7 9 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"14\" cy=\"17.5\" r=\"1.7\" fill=\"#eab308\"/><circle cx=\"20\" cy=\"17.5\" r=\"1.7\" fill=\"#eab308\"/><circle cx=\"26\" cy=\"17.5\" r=\"1.7\" fill=\"#eab308\"/></g>"],["bh_ct_megaphone","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 17 H13 L28 9 V31 L13 23 H6 Z\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><line x1=\"12\" y1=\"23\" x2=\"14\" y2=\"32\" stroke=\"#a3e635\" stroke-width=\"2.6\"/><path d=\"M32 15 Q35 20 32 25\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"29\" y=\"9\" width=\"2\" height=\"22\" rx=\"0\" fill=\"#181c20\" stroke=\"#181c20\" stroke-width=\"0.1\"/><polygon points=\"29.0,11.0 31.0,9.0 29.0,9.0 29.0,9.0\" fill=\"#eab308\"/><polygon points=\"29.0,15.0 31.0,13.0 31.0,11.0 29.0,13.0\" fill=\"#eab308\"/><polygon points=\"29.0,19.0 31.0,17.0 31.0,15.0 29.0,17.0\" fill=\"#eab308\"/><polygon points=\"29.0,23.0 31.0,21.0 31.0,19.0 29.0,21.0\" fill=\"#eab308\"/><polygon points=\"29.0,27.0 31.0,25.0 31.0,23.0 29.0,25.0\" fill=\"#eab308\"/><polygon points=\"29.0,31.0 29.0,31.0 31.0,29.0 31.0,27.0 29.0,29.0\" fill=\"#eab308\"/><polygon points=\"31.0,31.0 31.0,31.0 31.0,31.0\" fill=\"#eab308\"/></g>"],["bh_ct_play","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"14\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><polygon points=\"17,13.5 28,20 17,26.5\" fill=\"#0f1310\" stroke=\"#eab308\" stroke-width=\"1.3\"/><path d=\"M20 6 A14 14 0 0 1 34 20\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.6\"/></g>"]],"shop":[["bh_sh_cart","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 8 H10 L13 24 H30 L33 13 H11.5\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"30\" r=\"2.6\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><circle cx=\"28\" cy=\"30\" r=\"2.6\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><path d=\"M14 16 H31.5 M14.5 20 H30.5\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.3\"/></g>"],["bh_sh_zip","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"9\" width=\"26\" height=\"24\" rx=\"3\" fill=\"rgba(163,230,53,.08)\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M7 14 H33\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"16\" y=\"6\" width=\"8\" height=\"3.5\" rx=\"1\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"15\" cy=\"23\" r=\"3.2\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M21 19 L28 26 M21 26 L28 19\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.3\"/></g>"],["bh_sh_crate","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"9\" width=\"28\" height=\"24\" rx=\"2\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><path d=\"M6 15 H34 M6 27 H34\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"8\" y=\"17\" width=\"24\" height=\"8\" rx=\"0\" fill=\"#181c20\" stroke=\"#181c20\" stroke-width=\"0.1\"/><polygon points=\"8.0,21.0 12.0,17.0 8.0,17.0 8.0,17.0\" fill=\"#eab308\"/><polygon points=\"8.0,25.0 12.0,25.0 20.0,17.0 16.0,17.0\" fill=\"#eab308\"/><polygon points=\"16.0,25.0 20.0,25.0 28.0,17.0 24.0,17.0\" fill=\"#eab308\"/><polygon points=\"24.0,25.0 28.0,25.0 32.0,21.0 32.0,17.0 32.0,17.0\" fill=\"#eab308\"/><polygon points=\"32.0,25.0 32.0,25.0 32.0,25.0\" fill=\"#eab308\"/><path d=\"M9 9 V33 M31 9 V33\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_sh_wallet","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 13 Q7 10 10 10 H29 V14\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"6\" y=\"12\" width=\"29\" height=\"21\" rx=\"3.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M26 18.5 H35 V27.5 H26 Q22 27.5 22 23 Q22 18.5 26 18.5 Z\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><circle cx=\"27.5\" cy=\"23\" r=\"1.5\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.4\"/><path d=\"M10 18 H19 M10 22 H16\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_sh_caps","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"20\" cy=\"30\" rx=\"11\" ry=\"4\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><ellipse cx=\"20\" cy=\"25.5\" rx=\"11\" ry=\"4\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><ellipse cx=\"20\" cy=\"21\" rx=\"11\" ry=\"4\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"15\" cy=\"13\" r=\"6\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><path d=\"M9.5 13 L11 10.5 L13 13 L15 10.5 L17 13 L19 10.5 L20.5 13\" fill=\"none\" stroke=\"#0f1310\" stroke-width=\"1.1\"/><circle cx=\"15\" cy=\"13\" r=\"2.6\" fill=\"#facc15\" stroke=\"#0f1310\" stroke-width=\"1\"/></g>"],["bh_sh_sack","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 12 Q8 19 9 28 Q10 34 20 34 Q30 34 31 28 Q32 19 27 12 Z\" fill=\"#a16207\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M13 12 L11 7 Q16 9 20 7 Q24 9 29 7 L27 12\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><line x1=\"14\" y1=\"12\" x2=\"26\" y2=\"12\" stroke=\"#eab308\" stroke-width=\"2\"/><circle cx=\"20.0\" cy=\"20.1\" r=\"3.1\" fill=\"none\" stroke=\"#0f1310\" stroke-width=\"1.2\"/><circle cx=\"23.3\" cy=\"25.9\" r=\"3.1\" fill=\"none\" stroke=\"#0f1310\" stroke-width=\"1.2\"/><circle cx=\"16.7\" cy=\"25.9\" r=\"3.1\" fill=\"none\" stroke=\"#0f1310\" stroke-width=\"1.2\"/></g>"],["bh_sh_receipt","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 5 H30 V35 L27 32.7 L23.5 35 L20 32.7 L16.5 35 L13 32.7 L10 35 Z\" fill=\"#ecfccb\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><line x1=\"14\" y1=\"11\" x2=\"26\" y2=\"11\" stroke=\"#181c20\" stroke-width=\"1.6\"/><line x1=\"14\" y1=\"16\" x2=\"25\" y2=\"16\" stroke=\"#475569\" stroke-width=\"1.3\"/><line x1=\"14\" y1=\"20.5\" x2=\"26\" y2=\"20.5\" stroke=\"#475569\" stroke-width=\"1.3\"/><line x1=\"14\" y1=\"25\" x2=\"21\" y2=\"25\" stroke=\"#475569\" stroke-width=\"1.3\"/><line x1=\"22\" y1=\"28.5\" x2=\"26\" y2=\"28.5\" stroke=\"#ef4444\" stroke-width=\"2\"/></g>"],["bh_sh_tag","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 20.5 L20.5 7 H33 V19.5 L19.5 33 Z\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><circle cx=\"27.5\" cy=\"12.5\" r=\"2.2\" fill=\"#0f1310\" stroke=\"#181c20\" stroke-width=\"0.8\"/><path d=\"M12 22 L19 15\" fill=\"none\" stroke=\"#181c20\" stroke-width=\"1.8\"/><path d=\"M17 27 L22 22\" fill=\"none\" stroke=\"#181c20\" stroke-width=\"1.2\"/></g>"],["bh_sh_coupon","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12 H35 V17.5 A2.5 2.5 0 0 0 35 22.5 V28 H5 V22.5 A2.5 2.5 0 0 0 5 17.5 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><path d=\"M14 12 V28\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><path d=\"M21 24 L28 16\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.8\"/><circle cx=\"22\" cy=\"17.5\" r=\"1.7\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.3\"/><circle cx=\"27.5\" cy=\"22.5\" r=\"1.7\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.3\"/></g>"],["bh_sh_scales","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"20\" y1=\"6\" x2=\"20\" y2=\"30\" stroke=\"#a3e635\" stroke-width=\"2\"/><path d=\"M9 12 H31\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.8\"/><path d=\"M9 12 L5 23 H13 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M31 12 L27 23 H35 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M12 34 H28 L26 30 H14 Z\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"20\" cy=\"6\" r=\"1.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/></g>"],["bh_sh_vending","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"5\" width=\"24\" height=\"31\" rx=\"2.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"11\" y=\"8\" width=\"18\" height=\"15\" rx=\"1.5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><rect x=\"12.5\" y=\"10\" width=\"4\" height=\"5.5\" rx=\"1\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.8\"/><rect x=\"18\" y=\"10\" width=\"4\" height=\"5.5\" rx=\"1\" fill=\"#38bdf8\" stroke=\"#38bdf8\" stroke-width=\"0.8\"/><rect x=\"23.5\" y=\"10\" width=\"4\" height=\"5.5\" rx=\"1\" fill=\"#ef4444\" stroke=\"#ef4444\" stroke-width=\"0.8\"/><rect x=\"12.5\" y=\"16.8\" width=\"4\" height=\"4.5\" rx=\"1\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.8\"/><rect x=\"18\" y=\"16.8\" width=\"4\" height=\"4.5\" rx=\"1\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.8\"/><rect x=\"23.5\" y=\"16.8\" width=\"4\" height=\"4.5\" rx=\"1\" fill=\"#38bdf8\" stroke=\"#38bdf8\" stroke-width=\"0.8\"/><circle cx=\"14\" cy=\"27\" r=\"1.3\" fill=\"#a3e635\"/><circle cx=\"19\" cy=\"27\" r=\"1.3\" fill=\"#a3e635\"/><circle cx=\"24\" cy=\"27\" r=\"1.3\" fill=\"#a3e635\"/><rect x=\"12\" y=\"30.5\" width=\"16\" height=\"3.2\" rx=\"1\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.1\"/></g>"],["bh_sh_basket","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 16 H35 L31 33 H9 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M12 16 L17 6 M28 16 L23 6\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2.2\"/><path d=\"M11 22 H29 M12 27.5 H28\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M16 16 L17 33 M24 16 L23 33\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.1\"/></g>"]],"products":[["bh_p_canbeans","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"8\" width=\"20\" height=\"26\" rx=\"3\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><ellipse cx=\"20\" cy=\"8.5\" rx=\"10\" ry=\"2.2\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><rect x=\"10\" y=\"15\" width=\"20\" height=\"11\" rx=\"0\" fill=\"#7f1d1d\" stroke=\"#ef4444\" stroke-width=\"1.2\"/><path d=\"M14 20.5 Q17 17 20 20.5 Q23 24 26 20.5\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.4\"/><line x1=\"13\" y1=\"30\" x2=\"27\" y2=\"30\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_p_canfish","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"14\" width=\"30\" height=\"17\" rx=\"4\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M9 22 Q14 16 22 19 Q26 20 28 22 Q26 25 22 25 Q14 28 9 22 Z\" fill=\"#272c33\" stroke=\"#d9f99d\" stroke-width=\"1.2\"/><polygon points=\"27,22 32,18.5 32,25.5\" fill=\"#272c33\" stroke=\"#d9f99d\" stroke-width=\"1.1\"/><circle cx=\"12.5\" cy=\"21.5\" r=\"0.9\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.3\"/><circle cx=\"33\" cy=\"13\" r=\"2.6\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.4\"/><line x1=\"31\" y1=\"14\" x2=\"28.5\" y2=\"17\" stroke=\"#eab308\" stroke-width=\"1.4\"/></g>"],["bh_p_cansoup","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"8\" width=\"20\" height=\"26\" rx=\"3\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><ellipse cx=\"20\" cy=\"8.5\" rx=\"10\" ry=\"2.2\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><rect x=\"10\" y=\"14\" width=\"20\" height=\"14\" rx=\"0\" fill=\"#181c20\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"21\" r=\"4.4\" fill=\"#0f1310\" stroke=\"#eab308\" stroke-width=\"1.3\"/><path d=\"M17.5 21 Q20 17 22.5 21\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.2\"/><line x1=\"13\" y1=\"31\" x2=\"27\" y2=\"31\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_p_water","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M16 5 H24 V10 L27 14 V33 Q27 35 25 35 H15 Q13 35 13 33 V14 L16 10 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"15.5\" y=\"3\" width=\"9\" height=\"3.5\" rx=\"1\" fill=\"#38bdf8\" stroke=\"#38bdf8\" stroke-width=\"0.8\"/><path d=\"M13.5 22 Q17 20 20 22 T26.5 22 V33 Q26.5 34 25 34 H15 Q13.5 34 13.5 33 Z\" fill=\"rgba(56,189,248,.4)\" stroke=\"#38bdf8\" stroke-width=\"1.1\"/><line x1=\"17\" y1=\"12\" x2=\"17\" y2=\"16\" stroke=\"#d9f99d\" stroke-width=\"1.2\"/></g>"],["bh_p_jerrycan","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 13 H26 L32 19 V33 Q32 35 30 35 H11 Q9 35 9 33 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M13 13 V8 Q13 6 15 6 H20 Q22 6 22 8 V13\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M26 13 V19 H32\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><polygon points=\"16,22 24,22 20,30\" fill=\"#0f1310\" stroke=\"#eab308\" stroke-width=\"1.3\"/><line x1=\"20\" y1=\"24\" x2=\"20\" y2=\"27\" stroke=\"#eab308\" stroke-width=\"1.2\"/></g>"],["bh_p_energybar","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"5,13 35,13 35,27 5,27\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M5 13 L3 16 L5 19 L3 22 L5 25 L3 27 M35 13 L37 16 L35 19 L37 22 L35 25 L37 27\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><polygon points=\"21.5,15.5 15,21.5 19.5,21.5 18.5,26 25,19.5 20.5,19.5\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.6\"/></g>"],["bh_p_crackers","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"7\" width=\"22\" height=\"27\" rx=\"2.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"9\" y=\"7\" width=\"22\" height=\"7\" rx=\"2.5\" fill=\"#0f1310\" stroke=\"#eab308\" stroke-width=\"1.3\"/><path d=\"M14 20 H26 M14 24 H26 M14 28 H23\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/><circle cx=\"16\" cy=\"10.5\" r=\"0.9\" fill=\"#eab308\"/><circle cx=\"20\" cy=\"10.5\" r=\"0.9\" fill=\"#eab308\"/><circle cx=\"24\" cy=\"10.5\" r=\"0.9\" fill=\"#eab308\"/></g>"],["bh_p_noodles","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 17 L10 33 Q10.5 35 13 35 H27 Q29.5 35 30 33 L33 17 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M5 17 H35\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2\"/><rect x=\"7\" y=\"20\" width=\"26\" height=\"8\" rx=\"1\" fill=\"#0f1310\" stroke=\"#eab308\" stroke-width=\"1.2\"/><path d=\"M10 20 Q12 16 15 17.5 Q18 13 22 17 Q25 14 29 17\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/><path d=\"M16 11 Q14 8 16.5 6 M23 11 Q21 8 23.5 6\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.1\"/></g>"],["bh_p_jerky","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"6,12 34,12 34,30 6,30\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M6 16 H34 M6 26 H34\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1\"/><path d=\"M12 19 Q20 16 28 20 Q29 24 20 25 Q12 26 12 19 Z\" fill=\"#7f1d1d\" stroke=\"#ef4444\" stroke-width=\"1.2\"/><line x1=\"11\" y1=\"10\" x2=\"11\" y2=\"13\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"29\" y1=\"10\" x2=\"29\" y2=\"13\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_p_chocolate","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"7\" width=\"24\" height=\"27\" rx=\"2.5\" fill=\"#7f1d1d\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><line x1=\"8\" y1=\"16\" x2=\"32\" y2=\"16\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><line x1=\"8\" y1=\"25\" x2=\"32\" y2=\"25\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><line x1=\"16\" y1=\"7\" x2=\"16\" y2=\"34\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><line x1=\"24\" y1=\"7\" x2=\"24\" y2=\"34\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><path d=\"M8 7 L11 4 H35 L32 7\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_p_apple","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 12 C15 8 7 11 8 20 C9 28 14 34 20 31 C26 34 31 28 32 20 C33 11 25 8 20 12 Z\" fill=\"#14532d\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"12\" x2=\"21\" y2=\"6\" stroke=\"#a3e635\" stroke-width=\"2\"/><path d=\"M21 9 Q26 5 29 8 Q25 11 21 9 Z\" fill=\"#84cc16\" stroke=\"#a3e635\" stroke-width=\"1\"/><path d=\"M12 18 Q12.5 14.5 15.5 13.5\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/><circle cx=\"26\" cy=\"23\" r=\"1.6\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.3\"/></g>"],["bh_p_carrot","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M28 10 Q33 9 32 14 Q23 27 10 34 Q9 35 8 33 Q14 20 27 11 Z\" fill=\"#c2410c\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M26 12 L22 7 M28 13 L33 9 M27 11 L28 6\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2\"/><path d=\"M15 22 L19 24 M19 18 L23 20 M12 28 L16 29\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.1\"/></g>"],["bh_p_tomato","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"22\" r=\"12\" fill=\"#7f1d1d\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M20 10 Q24 5 28 7 Q24 12 20 10 Z\" fill=\"#84cc16\" stroke=\"#a3e635\" stroke-width=\"1\"/><polygon points=\"13,12 20,14 27,12 24,16.5 20,14.5 16,16.5\" fill=\"#84cc16\" stroke=\"#a3e635\" stroke-width=\"1\"/><path d=\"M13 23 Q14 28 19 30\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.2\"/></g>"],["bh_p_corn","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5 Q28 10 28 22 Q28 30 20 34 Q12 30 12 22 Q12 10 20 5 Z\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"17\" cy=\"13\" r=\"1.3\" fill=\"#facc15\"/><circle cx=\"23\" cy=\"13\" r=\"1.3\" fill=\"#facc15\"/><circle cx=\"17\" cy=\"18\" r=\"1.3\" fill=\"#facc15\"/><circle cx=\"23\" cy=\"18\" r=\"1.3\" fill=\"#facc15\"/><circle cx=\"17\" cy=\"23\" r=\"1.3\" fill=\"#facc15\"/><circle cx=\"23\" cy=\"23\" r=\"1.3\" fill=\"#facc15\"/><circle cx=\"20\" cy=\"28\" r=\"1.3\" fill=\"#facc15\"/><circle cx=\"20\" cy=\"16\" r=\"1.3\" fill=\"#facc15\"/><circle cx=\"20\" cy=\"21\" r=\"1.3\" fill=\"#facc15\"/><path d=\"M12 20 Q6 26 10 35 Q16 32 17 26 M28 20 Q34 26 30 35 Q24 32 23 26\" fill=\"#84cc16\" stroke=\"#a3e635\" stroke-width=\"1.4\"/></g>"],["bh_p_mushroom","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 22 Q7 8 20 8 Q33 8 33 22 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"13\" cy=\"16\" r=\"1.9\" fill=\"#d9f99d\"/><circle cx=\"21\" cy=\"13\" r=\"1.9\" fill=\"#d9f99d\"/><circle cx=\"27\" cy=\"18\" r=\"1.9\" fill=\"#d9f99d\"/><circle cx=\"17\" cy=\"20\" r=\"1.9\" fill=\"#d9f99d\"/><path d=\"M15 22 L16 33 H24 L25 22\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><path d=\"M4 10 L6 12 M36 10 L34 12 M20 4 V6\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.4\"/></g>"],["bh_p_bread","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 20 Q6 10 20 10 Q34 10 34 20 Q34 24 31 25 V31 Q31 33 29 33 H11 Q9 33 9 31 V25 Q6 24 6 20 Z\" fill=\"#a16207\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M13 16 Q15 19 17 16 M20 15 Q22 18 24 15 M26 16 Q28 19 30 17\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/></g>"],["bh_p_egg","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5 C13 5 9 17 9 24 C9 31 14 35 20 35 C26 35 31 31 31 24 C31 17 27 5 20 5 Z\" fill=\"#ecfccb\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M14 16 Q13 20 14 24\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"24\" cy=\"21\" r=\"1.2\" fill=\"#a3e635\"/><circle cx=\"21\" cy=\"28\" r=\"1.2\" fill=\"#a3e635\"/><circle cx=\"26\" cy=\"27\" r=\"1.2\" fill=\"#a3e635\"/></g>"],["bh_p_cheese","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 28 L8 15 L35 9 V28 Z\" fill=\"#facc15\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M5 28 H35\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"15\" cy=\"22\" r=\"2.6\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1\"/><circle cx=\"25\" cy=\"19\" r=\"2\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1\"/><circle cx=\"28\" cy=\"24\" r=\"1.7\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1\"/></g>"],["bh_p_honey","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11 13 H29 V31 Q29 34 26 34 H14 Q11 34 11 31 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M12 20 H28 V31 Q28 33 26 33 H14 Q12 33 12 31 Z\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.5\"/><rect x=\"12\" y=\"8\" width=\"16\" height=\"5\" rx=\"1.3\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"14\" y=\"22\" width=\"12\" height=\"7\" rx=\"1\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><path d=\"M17 25.5 L20 23 L23 25.5 L20 28 Z\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/></g>"],["bh_p_jam","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 13 H28 V31 Q28 34 25 34 H15 Q12 34 12 31 Z\" fill=\"#7f1d1d\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"12\" y=\"9\" width=\"16\" height=\"5\" rx=\"1.3\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"14\" y=\"19\" width=\"12\" height=\"8\" rx=\"1\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><circle cx=\"20\" cy=\"23\" r=\"2.4\" fill=\"#ef4444\" stroke=\"#ef4444\" stroke-width=\"0.5\"/><line x1=\"20\" y1=\"19\" x2=\"20\" y2=\"17\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_p_thermos","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"12\" y=\"9\" width=\"16\" height=\"26\" rx=\"4\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"13\" y=\"5\" width=\"14\" height=\"5\" rx=\"1.5\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"12\" y=\"16\" width=\"16\" height=\"7\" rx=\"0\" fill=\"#0f1310\" stroke=\"#eab308\" stroke-width=\"1.1\"/><path d=\"M28 14 Q33 14 33 19 Q33 23 28 23\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.6\"/></g>"],["bh_p_tea","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 14 H28 V23 Q28 30 18 30 Q8 30 8 23 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M28 17 Q34 17 34 22 Q34 26 28 26\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><path d=\"M10 17 H26\" fill=\"none\" stroke=\"#84cc16\" stroke-width=\"2.4\"/><path d=\"M14 9 Q11 6 14 3.5 M20 9 Q17 6 20 3.5\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><rect x=\"5\" y=\"31\" width=\"26\" height=\"3\" rx=\"1.3\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.3\"/></g>"],["bh_p_milk","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 8 H26 V14 L29 18 V33 Q29 35 27 35 H13 Q11 35 11 33 V18 L14 14 Z\" fill=\"#ecfccb\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><polygon points=\"14,8 20,4 26,8\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><rect x=\"12.5\" y=\"22\" width=\"15\" height=\"8\" rx=\"1\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><circle cx=\"20\" cy=\"26\" r=\"2.6\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.3\"/></g>"],["bh_p_cabbage","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"21\" r=\"13\" fill=\"#84cc16\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M20 8 Q13 15 15 27 M20 8 Q27 15 25 27 M10 15 Q17 17 20 27 M30 15 Q23 17 20 27\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.2\"/><path d=\"M17 33 Q20 35 23 33\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/></g>"],["bh_p_fish","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20 Q12 9 23 11 Q29 13 32 20 Q29 27 23 29 Q12 31 4 20 Z\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><polygon points=\"30,20 37,13 37,27\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"11\" cy=\"18.5\" r=\"1.5\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.4\"/><path d=\"M18 13 Q21 20 18 27 M23 13 Q26 20 23 27\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.1\"/></g>"],["bh_p_beans","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 6 Q32 6 33 18 Q33 30 20 34 Q8 30 7 18 Q8 6 20 6 Z\" fill=\"#713f12\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M14 12 Q20 16 26 12 M13 20 Q20 24 27 20\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.2\"/><circle cx=\"17\" cy=\"27\" r=\"1.4\" fill=\"#d9f99d\"/><circle cx=\"23\" cy=\"27\" r=\"1.4\" fill=\"#d9f99d\"/></g>"],["bh_p_soda","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 5 H25 V10 L28 14 V33 Q28 35 26 35 H14 Q12 35 12 33 V14 L15 10 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"14.5\" y=\"3\" width=\"11\" height=\"3.5\" rx=\"1\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.8\"/><path d=\"M12.5 19 H27.5 V28 H12.5 Z\" fill=\"#0f1310\" stroke=\"#eab308\" stroke-width=\"1.1\"/><polygon points=\"20,20.5 21.05,22.45 23,23.5 21.05,24.55 20,26.5 18.95,24.55 17,23.5 18.95,22.45\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.3\"/></g>"],["bh_p_cereal","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"6\" width=\"24\" height=\"29\" rx=\"2.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"8\" y=\"6\" width=\"24\" height=\"8\" rx=\"2.5\" fill=\"#0f1310\" stroke=\"#eab308\" stroke-width=\"1.3\"/><circle cx=\"20\" cy=\"23\" r=\"5\" fill=\"#84cc16\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M17 23 Q20 19 23 23\" fill=\"none\" stroke=\"#0f1310\" stroke-width=\"1.3\"/><circle cx=\"14\" cy=\"29\" r=\"1\" fill=\"#d9f99d\"/><circle cx=\"26\" cy=\"29\" r=\"1\" fill=\"#d9f99d\"/></g>"],["bh_p_sandwich","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 18 Q5 10 20 10 Q35 10 35 18 Z\" fill=\"#a16207\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><path d=\"M5 22 Q10 25 15 22 Q20 25 25 22 Q30 25 35 22\" fill=\"#84cc16\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><rect x=\"5\" y=\"24\" width=\"30\" height=\"3.5\" rx=\"1.2\" fill=\"#7f1d1d\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M5 29 H35 V31 Q35 34 31 34 H9 Q5 34 5 31 Z\" fill=\"#a16207\" stroke=\"#a3e635\" stroke-width=\"1.5\"/></g>"],["bh_p_potato","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 22 Q6 13 15 11 Q24 8 31 14 Q36 20 31 28 Q25 34 15 31 Q9 29 8 22 Z\" fill=\"#854d0e\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"14\" cy=\"18\" r=\"1.2\" fill=\"#d9f99d\"/><circle cx=\"22\" cy=\"15\" r=\"1.2\" fill=\"#d9f99d\"/><circle cx=\"27\" cy=\"22\" r=\"1.2\" fill=\"#d9f99d\"/><circle cx=\"18\" cy=\"26\" r=\"1.2\" fill=\"#d9f99d\"/><circle cx=\"24\" cy=\"28\" r=\"1.2\" fill=\"#d9f99d\"/><path d=\"M12 15 Q14 13 17 13\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.2\"/></g>"]],"clothes":[["bh_w_hazmat","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 5 H26 Q28 5 28 8 V13 L35 20 L32 25 L28 22 V35 H22 V27 H18 V35 H12 V22 L8 25 L5 20 L12 13 V8 Q12 5 14 5 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"11\" r=\"4.2\" fill=\"#38bdf8\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M20 16 V27\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.4\"/><rect x=\"12.5\" y=\"19.5\" width=\"15\" height=\"3.2\" rx=\"0\" fill=\"#181c20\" stroke=\"#181c20\" stroke-width=\"0.1\"/><polygon points=\"12.5,22.5 15.5,19.5 12.5,19.5 12.5,19.5\" fill=\"#eab308\"/><polygon points=\"15.3,22.7 18.3,22.7 21.5,19.5 18.5,19.5\" fill=\"#eab308\"/><polygon points=\"21.3,22.7 24.3,22.7 27.5,19.5 24.5,19.5\" fill=\"#eab308\"/><polygon points=\"27.3,22.7 27.5,22.7 27.5,22.5\" fill=\"#eab308\"/><path d=\"M16 8 Q17.5 7 19 7.5\" fill=\"none\" stroke=\"#ecfccb\" stroke-width=\"1\"/></g>"],["bh_w_gasmask","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 14 Q9 7 20 7 Q31 7 31 14 V22 Q31 29 25 30 H15 Q9 29 9 22 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"15\" cy=\"16\" r=\"3.6\" fill=\"#38bdf8\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><circle cx=\"25\" cy=\"16\" r=\"3.6\" fill=\"#38bdf8\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><rect x=\"16\" y=\"23\" width=\"8\" height=\"9\" rx=\"3\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M18 25 H22 M18 28 H22\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><path d=\"M9 16 H4 M31 16 H36\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.6\"/></g>"],["bh_w_respirator","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 16 Q6 11 12 11 H28 Q34 11 34 16 V22 Q34 30 27 32 H13 Q6 30 6 22 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"13\" cy=\"22\" r=\"4.4\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"27\" cy=\"22\" r=\"4.4\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M11 22 H15 M25 22 H29 M13 20 V24 M27 20 V24\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1\"/><path d=\"M3 17 Q2 13 6 12 M37 17 Q38 13 34 12\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M17 16 Q20 18 23 16\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/></g>"],["bh_w_goggles","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 17 H36\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2.2\"/><path d=\"M5 13 Q5 10 10 10 H15 Q19 10 19 15 V21 Q19 27 13 27 H10 Q5 27 5 21 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M35 13 Q35 10 30 10 H25 Q21 10 21 15 V21 Q21 27 27 27 H30 Q35 27 35 21 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M8 16 Q9 13 12 13\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.6\"/><path d=\"M28 16 Q29 13 32 13\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.6\"/><path d=\"M19 17 H21\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2\"/></g>"],["bh_w_gloves","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11 14 V8 Q11 6 13 6 Q15 6 15 8 V13 V6 Q15 4 17 4 Q19 4 19 6 V13 V6.5 Q19 5 21 5 Q23 5 23 7 V14 V9 Q23 7.5 25 7.5 Q27 7.5 27 9.5 V20 L31 18 Q33 17.5 33.5 19 Q34 20 32 23 L26 31 V34 H14 V27 Q10 22 11 14 Z\" fill=\"#facc15\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"13\" y=\"30\" width=\"14\" height=\"5\" rx=\"1.5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M16 16 V22 M20 16 V22\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"0.9\"/></g>"],["bh_w_boots","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 5 H24 V21 Q30 22 35 27 V33 H8 V26 Q11 24 12 20 Z\" fill=\"#a16207\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M8 30 H35\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.8\"/><path d=\"M12 9 H24\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M10 33 V35 M34 33 V35\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M15 5 V3 H21 V5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_w_helmet","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 24 Q6 9 20 9 Q34 9 34 24 Z\" fill=\"#facc15\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"3\" y=\"24\" width=\"34\" height=\"5\" rx=\"2\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M20 9 V24\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><rect x=\"16\" y=\"5\" width=\"8\" height=\"4\" rx=\"1.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><path d=\"M10 16 Q12 12 16 11\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/></g>"],["bh_w_raincoat","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 5 Q20 10 27 5 L35 12 L32 35 H8 L5 12 Z\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M13 5 L20 14 L27 5\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M20 14 V35\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"19\" r=\"0.9\" fill=\"#181c20\"/><circle cx=\"20\" cy=\"25\" r=\"0.9\" fill=\"#181c20\"/><circle cx=\"20\" cy=\"31\" r=\"0.9\" fill=\"#181c20\"/><path d=\"M5 12 L8 35 M35 12 L32 35\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_w_vest","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 5 L20 10 L28 5 L33 10 V33 H7 V10 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M20 10 V33\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><rect x=\"7.5\" y=\"16\" width=\"12\" height=\"3.5\" rx=\"0\" fill=\"#181c20\" stroke=\"#181c20\" stroke-width=\"0.1\"/><polygon points=\"7.5,19.0 10.5,16.0 7.5,16.0 7.5,16.0\" fill=\"#eab308\"/><polygon points=\"10.0,19.5 13.0,19.5 16.5,16.0 13.5,16.0\" fill=\"#eab308\"/><polygon points=\"16.0,19.5 19.0,19.5 19.5,19.0 19.5,16.0 19.5,16.0\" fill=\"#eab308\"/><rect x=\"20.5\" y=\"16\" width=\"12\" height=\"3.5\" rx=\"0\" fill=\"#181c20\" stroke=\"#181c20\" stroke-width=\"0.1\"/><polygon points=\"20.5,19.0 23.5,16.0 20.5,16.0 20.5,16.0\" fill=\"#eab308\"/><polygon points=\"23.0,19.5 26.0,19.5 29.5,16.0 26.5,16.0\" fill=\"#eab308\"/><polygon points=\"29.0,19.5 32.0,19.5 32.5,19.0 32.5,16.0 32.5,16.0\" fill=\"#eab308\"/><rect x=\"9\" y=\"22\" width=\"8\" height=\"8\" rx=\"1\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><rect x=\"23\" y=\"22\" width=\"8\" height=\"8\" rx=\"1\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.1\"/></g>"],["bh_w_cap","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 22 Q7 9 20 9 Q33 9 33 22 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M7 22 Q3 22 3 26 Q11 26 20 26 H36 Q36 22 30 22 Z\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><circle cx=\"20\" cy=\"9\" r=\"1.4\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.4\"/><path d=\"M20 9 V22\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><polygon points=\"20,13 21.05,14.95 23,16 21.05,17.05 20,19 18.95,17.05 17,16 18.95,14.95\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.3\"/></g>"],["bh_w_backpack","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 13 Q9 6 20 6 Q31 6 31 13 V34 H9 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M9 20 H31\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><rect x=\"13\" y=\"22\" width=\"14\" height=\"9\" rx=\"1.5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><line x1=\"20\" y1=\"22\" x2=\"20\" y2=\"31\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><rect x=\"9.5\" y=\"13\" width=\"21\" height=\"3\" rx=\"0\" fill=\"#181c20\" stroke=\"#181c20\" stroke-width=\"0.1\"/><polygon points=\"9.5,16.0 9.5,16.0 12.5,13.0 9.5,13.0 9.5,13.0\" fill=\"#eab308\"/><polygon points=\"12.5,16.0 15.5,16.0 18.5,13.0 15.5,13.0\" fill=\"#eab308\"/><polygon points=\"18.5,16.0 21.5,16.0 24.5,13.0 21.5,13.0\" fill=\"#eab308\"/><polygon points=\"24.5,16.0 27.5,16.0 30.5,13.0 27.5,13.0\" fill=\"#eab308\"/><polygon points=\"30.5,16.0 30.5,16.0 30.5,16.0\" fill=\"#eab308\"/><path d=\"M16 6 V3 H24 V6\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.5\"/></g>"],["bh_w_jacket","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 6 L20 13 L26 6 L33 11 L35 30 L27 31 V22 L24 34 H16 L13 22 V31 L5 30 L7 11 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M20 13 V34\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M14 6 L20 20 L26 6\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><rect x=\"8.5\" y=\"17\" width=\"4\" height=\"3\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.4\"/><rect x=\"27.5\" y=\"17\" width=\"4\" height=\"3\" rx=\"0.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.4\"/></g>"],["bh_w_jeans","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 5 H30 L32 34 H22 L20 17 L18 34 H8 Z\" fill=\"#1e3a8a\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M10 9 H30\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M20 9 V17\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><path d=\"M13 12 H17 M23 12 H27\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1\"/><path d=\"M9.5 30 H17.5 M22.5 30 H30.5\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1\"/></g>"],["bh_w_shirt","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 6 Q20 11 26 6 L34 12 L30 19 L27 17 V34 H13 V17 L10 19 L6 12 Z\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><path d=\"M14 6 Q20 14 26 6\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"20.0\" cy=\"20.1\" r=\"3.1\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"23.3\" cy=\"25.9\" r=\"3.1\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"16.7\" cy=\"25.9\" r=\"3.1\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_w_sock","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13 5 H26 V22 Q26 26 31 28 Q36 30 35 33 Q34 35 30 35 H16 Q12 35 12 31 V5 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M12 9 H26 M12 13 H26\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"2.2\"/></g>"],["bh_w_bandana","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12 H35 Q35 22 28 24 L20 35 L12 24 Q5 22 5 12 Z\" fill=\"#7f1d1d\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M5 12 L12 24 M35 12 L28 24\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"14\" cy=\"17\" r=\"1\" fill=\"#d9f99d\"/><circle cx=\"20\" cy=\"22\" r=\"1\" fill=\"#d9f99d\"/><circle cx=\"26\" cy=\"17\" r=\"1\" fill=\"#d9f99d\"/><circle cx=\"20\" cy=\"15\" r=\"1\" fill=\"#d9f99d\"/></g>"]],"tech":[["bh_t_geiger","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"5\" width=\"22\" height=\"30\" rx=\"3.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"12\" y=\"8\" width=\"16\" height=\"9\" rx=\"1.5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M14 15 A6 6 0 0 1 26 15\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"15\" x2=\"23\" y2=\"11\" stroke=\"#ef4444\" stroke-width=\"1.5\"/><circle cx=\"20\" cy=\"25\" r=\"4\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"20.0\" cy=\"22.2\" r=\"2.2\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"22.4\" cy=\"26.4\" r=\"2.2\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"17.6\" cy=\"26.4\" r=\"2.2\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><line x1=\"14\" y1=\"32\" x2=\"26\" y2=\"32\" stroke=\"#a3e635\" stroke-width=\"1.4\"/></g>"],["bh_t_walkie","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"12\" width=\"18\" height=\"23\" rx=\"3.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><line x1=\"27\" y1=\"12\" x2=\"27\" y2=\"4\" stroke=\"#a3e635\" stroke-width=\"2.4\"/><rect x=\"14\" y=\"15\" width=\"12\" height=\"6\" rx=\"1\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"15.5\" y1=\"18\" x2=\"24.5\" y2=\"18\" stroke=\"#d9f99d\" stroke-width=\"1.1\"/><circle cx=\"15\" cy=\"26\" r=\"1\" fill=\"#a3e635\"/><circle cx=\"20\" cy=\"26\" r=\"1\" fill=\"#a3e635\"/><circle cx=\"25\" cy=\"26\" r=\"1\" fill=\"#a3e635\"/><circle cx=\"15\" cy=\"30\" r=\"1\" fill=\"#a3e635\"/><circle cx=\"20\" cy=\"30\" r=\"1\" fill=\"#a3e635\"/><circle cx=\"25\" cy=\"30\" r=\"1\" fill=\"#a3e635\"/><line x1=\"16\" y1=\"10\" x2=\"24\" y2=\"10\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_t_radio","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"12\" width=\"32\" height=\"21\" rx=\"3.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"7\" y=\"15\" width=\"15\" height=\"14\" rx=\"1.5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><path d=\"M9 19 H20 M9 22 H20 M9 25 H17\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.1\"/><circle cx=\"28\" cy=\"19\" r=\"3.5\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"28\" cy=\"27\" r=\"2.2\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"10\" y1=\"12\" x2=\"30\" y2=\"5\" stroke=\"#a3e635\" stroke-width=\"1.7\"/></g>"],["bh_t_flashlight","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 10 L30 10 L27 19 H13 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"13\" y=\"19\" width=\"14\" height=\"16\" rx=\"2.5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"23\" x2=\"20\" y2=\"28\" stroke=\"#eab308\" stroke-width=\"2\"/><path d=\"M9 7 L6 4.2 M20 5 V2.4 M31 7 L33.8 4.2\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.5\"/><path d=\"M14 12 H26\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.4\"/></g>"],["bh_t_phone","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"11\" y=\"4\" width=\"18\" height=\"32\" rx=\"4\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"13.5\" y=\"9\" width=\"13\" height=\"22\" rx=\"1.5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><path d=\"M16 14 H24 M16 18 H22\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/><circle cx=\"20\" cy=\"33.2\" r=\"1.2\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.4\"/><polygon points=\"20,22 22.5,26.5 17.5,26.5\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.6\"/></g>"],["bh_t_tablet","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"8\" width=\"28\" height=\"24\" rx=\"3.5\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"9\" y=\"11\" width=\"22\" height=\"18\" rx=\"1.5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><path d=\"M12 24 L16 18 L20 22 L26 15 L29 19\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.4\"/><circle cx=\"7.7\" cy=\"20\" r=\"0.8\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.3\"/></g>"],["bh_t_laptop","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"8\" width=\"24\" height=\"16\" rx=\"2.5\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"10.5\" y=\"10.5\" width=\"19\" height=\"11\" rx=\"1\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><path d=\"M3 28 H37 L33 24 H7 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M14 17 H19 M14 14 H25\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/><circle cx=\"26.0\" cy=\"15.6\" r=\"1.5\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"27.6\" cy=\"18.4\" r=\"1.5\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"24.4\" cy=\"18.4\" r=\"1.5\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/></g>"],["bh_t_drone","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"21\" r=\"6.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"21\" r=\"2.6\" fill=\"#38bdf8\" stroke=\"#38bdf8\" stroke-width=\"0.6\"/><path d=\"M7 9 L15 16 M33 9 L25 16 M7 33 L15 26 M33 33 L25 26\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.8\"/><circle cx=\"7\" cy=\"9\" r=\"3\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><circle cx=\"33\" cy=\"9\" r=\"3\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><circle cx=\"7\" cy=\"33\" r=\"3\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><circle cx=\"33\" cy=\"33\" r=\"3\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.3\"/></g>"],["bh_t_camera","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"12\" width=\"30\" height=\"21\" rx=\"3.5\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"12\" y=\"8\" width=\"8\" height=\"4.5\" rx=\"1.3\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><circle cx=\"20\" cy=\"22.5\" r=\"7\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"22.5\" r=\"4\" fill=\"#0f1310\" stroke=\"#38bdf8\" stroke-width=\"1.1\"/><circle cx=\"18.5\" cy=\"21\" r=\"1.1\" fill=\"#ecfccb\" stroke=\"#ecfccb\" stroke-width=\"0.4\"/><rect x=\"26\" y=\"8\" width=\"6\" height=\"3.5\" rx=\"1\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_t_battery","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"10\" y=\"6\" width=\"20\" height=\"30\" rx=\"4\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"16\" y=\"3\" width=\"8\" height=\"3.5\" rx=\"1\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"1\"/><polygon points=\"22,12 15,22 19.5,22 18,31 25,20 20.5,20\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.6\"/><path d=\"M13.5 9 H26.5\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.1\"/></g>"],["bh_t_generator","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"12\" width=\"30\" height=\"20\" rx=\"3\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"9\" y=\"16\" width=\"13\" height=\"12\" rx=\"1.5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"15.5\" cy=\"22\" r=\"4\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M15.5 19 V25 M12.5 22 H18.5\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.3\"/><circle cx=\"28\" cy=\"18\" r=\"2\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"28\" cy=\"26\" r=\"2\" fill=\"#ef4444\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><line x1=\"8\" y1=\"32\" x2=\"8\" y2=\"35\" stroke=\"#a3e635\" stroke-width=\"2\"/><line x1=\"32\" y1=\"32\" x2=\"32\" y2=\"35\" stroke=\"#a3e635\" stroke-width=\"2\"/><path d=\"M12 12 V8 H28 V12\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.6\"/></g>"],["bh_t_solar","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"5,28 11,12 35,12 29,28\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M9 20 H32 M7 24 H31 M15 12 L10 28 M22 12 L19 28 M29 12 L28 28\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1\"/><line x1=\"17\" y1=\"28\" x2=\"17\" y2=\"34\" stroke=\"#a3e635\" stroke-width=\"1.8\"/><line x1=\"10\" y1=\"34\" x2=\"24\" y2=\"34\" stroke=\"#a3e635\" stroke-width=\"2\"/><circle cx=\"33\" cy=\"6\" r=\"2.6\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.4\"/><path d=\"M33 2.4 V3.2 M37.5 6 H38 M28.5 6 H29 M36 3 L36.7 2.3\" fill=\"none\" stroke=\"#facc15\" stroke-width=\"1.2\"/></g>"],["bh_t_headset","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9.5 22 V19 A10.5 10.5 0 0 1 30.5 19 V22\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2.3\"/><rect x=\"7\" y=\"20\" width=\"6.5\" height=\"10\" rx=\"3\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"26.5\" y=\"20\" width=\"6.5\" height=\"10\" rx=\"3\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M30 28 Q29 34 22 34\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"21\" cy=\"34\" r=\"2\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_t_dosimeter","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 4 H26 L25 10 H15 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M14 36 H26 L25 30 H15 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><rect x=\"10\" y=\"10\" width=\"20\" height=\"20\" rx=\"5\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><circle cx=\"20\" cy=\"20\" r=\"6.5\" fill=\"#181c20\" stroke=\"#eab308\" stroke-width=\"1.3\"/><circle cx=\"20.0\" cy=\"16.1\" r=\"3.1\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"23.3\" cy=\"21.9\" r=\"3.1\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"16.7\" cy=\"21.9\" r=\"3.1\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><line x1=\"30\" y1=\"17\" x2=\"32\" y2=\"17\" stroke=\"#a3e635\" stroke-width=\"2\"/></g>"],["bh_t_gps","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"5\" width=\"24\" height=\"30\" rx=\"3.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"11\" y=\"8\" width=\"18\" height=\"14\" rx=\"1.5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><path d=\"M13 19 L17 13 L21 17 L27 11\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/><circle cx=\"24\" cy=\"17\" r=\"1.8\" fill=\"#ef4444\" stroke=\"#ef4444\" stroke-width=\"0.4\"/><circle cx=\"14\" cy=\"28\" r=\"1.6\" fill=\"#a3e635\"/><circle cx=\"20\" cy=\"28\" r=\"1.6\" fill=\"#a3e635\"/><circle cx=\"26\" cy=\"28\" r=\"1.6\" fill=\"#a3e635\"/><line x1=\"20\" y1=\"5\" x2=\"20\" y2=\"2\" stroke=\"#a3e635\" stroke-width=\"2\"/></g>"],["bh_t_lantern","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 9 Q14 5 20 5 Q26 5 26 9\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.8\"/><rect x=\"11\" y=\"9\" width=\"18\" height=\"5\" rx=\"2\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"12\" y=\"14\" width=\"16\" height=\"18\" rx=\"3\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><path d=\"M12 23 H28\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><rect x=\"11\" y=\"32\" width=\"18\" height=\"3.5\" rx=\"1.5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M20 16 Q17 20 20 22 Q23 20 20 16 Z\" fill=\"#facc15\" stroke=\"#facc15\" stroke-width=\"0.5\"/></g>"],["bh_t_thermal","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 10 H26 L30 16 V24 L26 28 H6 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"8\" y=\"12.5\" width=\"14\" height=\"13\" rx=\"1\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><path d=\"M10 22 Q12 14 15 20 Q18 14 20 22\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"1.3\"/><rect x=\"10\" y=\"28\" width=\"10\" height=\"7\" rx=\"2\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><line x1=\"31\" y1=\"14\" x2=\"35\" y2=\"12\" stroke=\"#eab308\" stroke-width=\"1.4\"/><line x1=\"32\" y1=\"20\" x2=\"36\" y2=\"20\" stroke=\"#eab308\" stroke-width=\"1.4\"/><line x1=\"31\" y1=\"26\" x2=\"35\" y2=\"28\" stroke=\"#eab308\" stroke-width=\"1.4\"/></g>"]],"office":[["bh_o_clipboard","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"6\" width=\"24\" height=\"29\" rx=\"2.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"14\" y=\"3\" width=\"12\" height=\"6\" rx=\"1.8\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><line x1=\"12\" y1=\"15\" x2=\"28\" y2=\"15\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><line x1=\"12\" y1=\"20\" x2=\"28\" y2=\"20\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M12 26 L14 28 L18 24\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.6\"/><line x1=\"21\" y1=\"26\" x2=\"28\" y2=\"26\" stroke=\"#a3e635\" stroke-width=\"1.3\"/></g>"],["bh_o_folder","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 12 Q5 9 8 9 H16 L19 13 H32 Q35 13 35 16 V31 Q35 34 32 31 H8 Q5 34 5 31 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M5 17 H35\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><circle cx=\"20.0\" cy=\"20.6\" r=\"3.6\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"23.8\" cy=\"27.2\" r=\"3.6\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"16.2\" cy=\"27.2\" r=\"3.6\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"20\" cy=\"25\" r=\"1.2\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.3\"/></g>"],["bh_o_badge","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"6\" width=\"24\" height=\"29\" rx=\"3.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"15.5\" y=\"9\" width=\"9\" height=\"2.5\" rx=\"1\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1\"/><circle cx=\"20\" cy=\"19\" r=\"5\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M12.5 30 Q12.5 25 20 25 Q27.5 25 27.5 30\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"8.5\" y=\"32\" width=\"23\" height=\"2.2\" rx=\"0\" fill=\"#181c20\" stroke=\"#181c20\" stroke-width=\"0.1\"/><polygon points=\"8.5,34.2 8.8,34.2 11.0,32.0 8.5,32.0 8.5,32.0\" fill=\"#eab308\"/><polygon points=\"11.3,34.2 13.8,34.2 16.0,32.0 13.5,32.0\" fill=\"#eab308\"/><polygon points=\"16.3,34.2 18.8,34.2 21.0,32.0 18.5,32.0\" fill=\"#eab308\"/><polygon points=\"21.3,34.2 23.8,34.2 26.0,32.0 23.5,32.0\" fill=\"#eab308\"/><polygon points=\"26.3,34.2 28.8,34.2 31.0,32.0 28.5,32.0\" fill=\"#eab308\"/><polygon points=\"31.3,34.2 31.5,34.2 31.5,34.0\" fill=\"#eab308\"/></g>"],["bh_o_stamp","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M15 6 Q15 3 20 3 Q25 3 25 6 V13 H15 Z\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><rect x=\"10\" y=\"13\" width=\"20\" height=\"6\" rx=\"2\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><rect x=\"12\" y=\"19\" width=\"16\" height=\"4\" rx=\"1\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"6\" y=\"28\" width=\"28\" height=\"6\" rx=\"1.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><circle cx=\"20.0\" cy=\"28.9\" r=\"1.7\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"1.2\"/><circle cx=\"21.8\" cy=\"32.0\" r=\"1.7\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"1.2\"/><circle cx=\"18.2\" cy=\"32.0\" r=\"1.7\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"1.2\"/></g>"],["bh_o_labbook","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"5\" width=\"24\" height=\"30\" rx=\"2.5\" fill=\"#14532d\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><line x1=\"12.5\" y1=\"5\" x2=\"12.5\" y2=\"35\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"16\" y=\"10\" width=\"13\" height=\"10\" rx=\"1.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><path d=\"M18 17 L20 13 L22 16 L24 12 L27 17\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.3\"/><circle cx=\"18\" cy=\"26\" r=\"1.1\" fill=\"#d9f99d\"/><circle cx=\"22\" cy=\"26\" r=\"1.1\" fill=\"#d9f99d\"/><circle cx=\"26\" cy=\"26\" r=\"1.1\" fill=\"#d9f99d\"/></g>"],["bh_o_marker","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 32 L14 26 L27 13 L31 17 L18 30 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M27 13 L31 17\" fill=\"#ef4444\" stroke=\"#a3e635\" stroke-width=\"3\"/><path d=\"M12 32 L14 26 L18 30 Z\" fill=\"#ef4444\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><path d=\"M10 35 H22\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"1.7\"/></g>"],["bh_o_tape","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"18\" cy=\"20\" r=\"12.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><circle cx=\"18\" cy=\"20\" r=\"6\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"18\" cy=\"20\" r=\"2\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.5\"/><rect x=\"27\" y=\"26\" width=\"9\" height=\"8\" rx=\"0\" fill=\"#181c20\" stroke=\"#181c20\" stroke-width=\"0.1\"/><polygon points=\"27.0,29.5 30.5,26.0 27.0,26.0 27.0,26.0\" fill=\"#eab308\"/><polygon points=\"27.0,34.0 29.5,34.0 36.0,27.5 36.0,26.0 34.0,26.0 27.0,33.0\" fill=\"#eab308\"/><polygon points=\"33.0,34.0 36.0,34.0 36.0,31.0\" fill=\"#eab308\"/></g>"],["bh_o_case","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"13\" width=\"30\" height=\"20\" rx=\"3\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><path d=\"M14 13 V9 Q14 7 16 7 H24 Q26 7 26 9 V13\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.8\"/><path d=\"M5 22 H35\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><rect x=\"17\" y=\"19.5\" width=\"6\" height=\"5\" rx=\"1.2\" fill=\"#eab308\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"5.5\" y=\"28\" width=\"29\" height=\"3.5\" rx=\"0\" fill=\"#181c20\" stroke=\"#181c20\" stroke-width=\"0.1\"/><polygon points=\"5.5,31.5 5.5,31.5 9.0,28.0 5.5,28.0 5.5,28.0\" fill=\"#eab308\"/><polygon points=\"9.0,31.5 12.5,31.5 16.0,28.0 12.5,28.0\" fill=\"#eab308\"/><polygon points=\"16.0,31.5 19.5,31.5 23.0,28.0 19.5,28.0\" fill=\"#eab308\"/><polygon points=\"23.0,31.5 26.5,31.5 30.0,28.0 26.5,28.0\" fill=\"#eab308\"/><polygon points=\"30.0,31.5 33.5,31.5 34.5,30.5 34.5,28.0 33.5,28.0\" fill=\"#eab308\"/></g>"],["bh_o_binder","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"5\" width=\"22\" height=\"30\" rx=\"2.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><circle cx=\"9\" cy=\"12\" r=\"2.2\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"9\" cy=\"20\" r=\"2.2\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"9\" cy=\"28\" r=\"2.2\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><rect x=\"14\" y=\"10\" width=\"13\" height=\"9\" rx=\"1\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><path d=\"M16 22 H27 M16 26 H24\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"20.5\" cy=\"12.8\" r=\"1.4\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"21.9\" cy=\"15.3\" r=\"1.4\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/><circle cx=\"19.1\" cy=\"15.3\" r=\"1.4\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"1.2\"/></g>"],["bh_o_mapboard","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"6\" width=\"32\" height=\"22\" rx=\"2.5\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"7\" y=\"9\" width=\"26\" height=\"16\" rx=\"1\" fill=\"#14532d\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><path d=\"M10 21 L15 14 L20 19 L26 12 L30 16\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.4\"/><circle cx=\"26\" cy=\"12\" r=\"1.8\" fill=\"#ef4444\" stroke=\"#ef4444\" stroke-width=\"0.4\"/><path d=\"M10 34 L16 28 M30 34 L24 28\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2\"/><line x1=\"4\" y1=\"28\" x2=\"36\" y2=\"28\" stroke=\"#a3e635\" stroke-width=\"1.6\"/></g>"],["bh_o_printer","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"14\" width=\"26\" height=\"15\" rx=\"3\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"11\" y=\"6\" width=\"18\" height=\"8\" rx=\"1\" fill=\"#ecfccb\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><rect x=\"11\" y=\"24\" width=\"18\" height=\"10\" rx=\"1\" fill=\"#ecfccb\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><line x1=\"14\" y1=\"28\" x2=\"26\" y2=\"28\" stroke=\"#65a30d\" stroke-width=\"1.2\"/><line x1=\"14\" y1=\"31\" x2=\"22\" y2=\"31\" stroke=\"#65a30d\" stroke-width=\"1.2\"/><circle cx=\"28\" cy=\"19\" r=\"1.4\" fill=\"#b91c1c\" stroke=\"#d9f99d\" stroke-width=\"0.8\"/><line x1=\"11\" y1=\"18.5\" x2=\"22\" y2=\"18.5\" stroke=\"#65a30d\" stroke-width=\"1.2\"/></g>"],["bh_o_calc","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"4\" width=\"22\" height=\"32\" rx=\"3.5\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"12\" y=\"8\" width=\"16\" height=\"7\" rx=\"1.5\" fill=\"#181c20\" stroke=\"#65a30d\" stroke-width=\"1\"/><line x1=\"15\" y1=\"11.5\" x2=\"25\" y2=\"11.5\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/><rect x=\"12.3\" y=\"19.0\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#65a30d\" stroke=\"#65a30d\" stroke-width=\"0.6\"/><rect x=\"17.700000000000003\" y=\"19.0\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#65a30d\" stroke=\"#65a30d\" stroke-width=\"0.6\"/><rect x=\"23.1\" y=\"19.0\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#65a30d\" stroke=\"#65a30d\" stroke-width=\"0.6\"/><rect x=\"12.3\" y=\"24.2\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#65a30d\" stroke=\"#65a30d\" stroke-width=\"0.6\"/><rect x=\"17.700000000000003\" y=\"24.2\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#65a30d\" stroke=\"#65a30d\" stroke-width=\"0.6\"/><rect x=\"23.1\" y=\"24.2\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#65a30d\" stroke=\"#65a30d\" stroke-width=\"0.6\"/><rect x=\"12.3\" y=\"29.4\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#65a30d\" stroke=\"#65a30d\" stroke-width=\"0.6\"/><rect x=\"17.700000000000003\" y=\"29.4\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#65a30d\" stroke=\"#65a30d\" stroke-width=\"0.6\"/><rect x=\"23.1\" y=\"29.4\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#65a30d\" stroke=\"#65a30d\" stroke-width=\"0.6\"/><rect x=\"12.3\" y=\"34.6\" width=\"3.8\" height=\"3.5\" rx=\"0.8\" fill=\"#b91c1c\" stroke=\"#a3e635\" stroke-width=\"0.8\"/></g>"],["bh_o_stapler","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 24 Q5 17 14 15 L33 11 Q36 11 36 14 V18 L9 27 Q5 28 5 24 Z\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><rect x=\"4\" y=\"28\" width=\"32\" height=\"5\" rx=\"1.5\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><path d=\"M14 15 L33 11\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.3\"/><line x1=\"11\" y1=\"30.5\" x2=\"29\" y2=\"30.5\" stroke=\"#181c20\" stroke-width=\"1\"/><circle cx=\"30\" cy=\"15\" r=\"1.2\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.4\"/></g>"],["bh_o_lamp","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 12 L14 6 H26 L31 12 Z\" fill=\"#4d7c0f\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><line x1=\"20\" y1=\"12\" x2=\"20\" y2=\"30\" stroke=\"#d9f99d\" stroke-width=\"2.2\"/><path d=\"M12 34 Q12 30 20 30 Q28 30 28 34 Z\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><path d=\"M13 9 H27\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.1\"/><path d=\"M22 17 Q28 19 27 25\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_o_pen","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 32 L12.5 24 L28 8.5 L33 13.5 L17.5 29 Z\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M10 32 L12.5 24 L17.5 29 Z\" fill=\"#d9f99d\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><path d=\"M28 8.5 L33 13.5\" fill=\"#65a30d\" stroke=\"#a3e635\" stroke-width=\"3\"/><line x1=\"19\" y1=\"21.5\" x2=\"22\" y2=\"24.5\" stroke=\"#d9f99d\" stroke-width=\"1.4\"/><line x1=\"10\" y1=\"35\" x2=\"10\" y2=\"35\" stroke=\"#a3e635\" stroke-width=\"1\"/></g>"],["bh_o_board","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"6\" width=\"32\" height=\"22\" rx=\"2.5\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"7\" y=\"9\" width=\"26\" height=\"16\" rx=\"1\" fill=\"#181c20\" stroke=\"#65a30d\" stroke-width=\"1\"/><path d=\"M11 21 L15 15 L19 19 L24 12 L29 17\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.5\"/><path d=\"M10 34 L16 28 M30 34 L24 28\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2\"/><line x1=\"4\" y1=\"28\" x2=\"36\" y2=\"28\" stroke=\"#65a30d\" stroke-width=\"1.6\"/></g>"]],"mood":[["bh_s_happy","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><path d=\"M11.4 18.0 Q14 14.1 16.6 18.0\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.8\"/><path d=\"M23.4 18.0 Q26 14.1 28.6 18.0\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.8\"/><path d=\"M13 23 Q20 30 27 23\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.9\"/><circle cx=\"11.5\" cy=\"22\" r=\"2\" fill=\"#b91c1c\" stroke=\"#b91c1c\" stroke-width=\"0.3\"/><circle cx=\"28.5\" cy=\"22\" r=\"2\" fill=\"#b91c1c\" stroke=\"#b91c1c\" stroke-width=\"0.3\"/></g>"],["bh_s_laugh","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><path d=\"M11.4 18.0 Q14 14.1 16.6 18.0\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.8\"/><path d=\"M23.4 18.0 Q26 14.1 28.6 18.0\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.8\"/><path d=\"M12.5 22.5 Q20 32 27.5 22.5 Z\" fill=\"#0f1310\" stroke=\"#d9f99d\" stroke-width=\"1.5\"/></g>"],["bh_s_love","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><path d=\"M14 19.1 C9.5 16.0 12 13.0 14 15.5 C16 13.0 18.5 16.0 14 19.1 Z\" fill=\"#b91c1c\" stroke=\"#b91c1c\" stroke-width=\"0.5\"/><path d=\"M26 19.1 C21.5 16.0 24 13.0 26 15.5 C28 13.0 30.5 16.0 26 19.1 Z\" fill=\"#b91c1c\" stroke=\"#b91c1c\" stroke-width=\"0.5\"/><path d=\"M13 23 Q20 30 27 23\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.9\"/></g>"],["bh_s_sad","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><path d=\"M11.4 15.5 Q14 19.1 16.6 15.5\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.8\"/><path d=\"M23.4 15.5 Q26 19.1 28.6 15.5\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.8\"/><path d=\"M13.5 27 Q20 21 26.5 27\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.9\"/><path d=\"M26.5 20 Q28 23 26 24.5 Q24.5 23 26.5 20\" fill=\"#94a3b8\" stroke=\"#94a3b8\" stroke-width=\"0.4\"/></g>"],["bh_s_angry","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><circle cx=\"14\" cy=\"16.5\" r=\"1.7\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.4\"/><circle cx=\"26\" cy=\"16.5\" r=\"1.7\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.4\"/><path d=\"M13.5 27 Q20 21 26.5 27\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.9\"/><line x1=\"10.5\" y1=\"11\" x2=\"17\" y2=\"14\" stroke=\"#b91c1c\" stroke-width=\"2\"/><line x1=\"29.5\" y1=\"11\" x2=\"23\" y2=\"14\" stroke=\"#b91c1c\" stroke-width=\"2\"/></g>"],["bh_s_sleepy","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><line x1=\"11.4\" y1=\"16.5\" x2=\"16.6\" y2=\"16.5\" stroke=\"#d9f99d\" stroke-width=\"1.8\"/><line x1=\"23.4\" y1=\"16.5\" x2=\"28.6\" y2=\"16.5\" stroke=\"#d9f99d\" stroke-width=\"1.8\"/><path d=\"M16.5 24.5 Q20 27.5 23.5 24.5\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.8\"/><path d=\"M27 8 H31 L27 13 H31\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.5\"/></g>"],["bh_s_sick","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><path d=\"M12 14.5 L16 18.5 M16 14.5 L12 18.5\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.8\"/><path d=\"M24 14.5 L28 18.5 M28 14.5 L24 18.5\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.8\"/><path d=\"M13 25 Q15.5 22.5 18 25 T23 25 T27 25\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.6\"/><rect x=\"22\" y=\"27\" width=\"9\" height=\"5\" rx=\"1\" fill=\"#ecfccb\" stroke=\"#a3e635\" stroke-width=\"0.9\"/><line x1=\"24.5\" y1=\"27.5\" x2=\"24.5\" y2=\"31.5\" stroke=\"#b91c1c\" stroke-width=\"1\"/></g>"],["bh_s_surprised","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><circle cx=\"14\" cy=\"16.5\" r=\"2.5\" fill=\"#0f1310\" stroke=\"#d9f99d\" stroke-width=\"1.4\"/><circle cx=\"14\" cy=\"16.5\" r=\"0.9\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.3\"/><circle cx=\"26\" cy=\"16.5\" r=\"2.5\" fill=\"#0f1310\" stroke=\"#d9f99d\" stroke-width=\"1.4\"/><circle cx=\"26\" cy=\"16.5\" r=\"0.9\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.3\"/><circle cx=\"20\" cy=\"25\" r=\"2.6\" fill=\"#0f1310\" stroke=\"#d9f99d\" stroke-width=\"1.5\"/></g>"],["bh_s_cool","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><path d=\"M8.5 14 H31.5 V17 Q31.5 20 28 20 H24 Q21 20 21 17 H19 Q19 20 16 20 H12 Q8.5 20 8.5 17 Z\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.4\"/><path d=\"M13 23 Q20 30 27 23\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.9\"/></g>"],["bh_s_wink","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><circle cx=\"14\" cy=\"16.5\" r=\"1.7\" fill=\"#d9f99d\" stroke=\"#d9f99d\" stroke-width=\"0.4\"/><line x1=\"22.5\" y1=\"16.5\" x2=\"29\" y2=\"16.5\" stroke=\"#d9f99d\" stroke-width=\"1.9\"/><path d=\"M13 23 Q20 30 27 23\" fill=\"none\" stroke=\"#d9f99d\" stroke-width=\"1.7\"/><path d=\"M18 27 Q20 32 22 27\" fill=\"#b91c1c\" stroke=\"#b91c1c\" stroke-width=\"0.8\"/></g>"],["bh_s_mutant","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"7\" y=\"7\" width=\"26\" height=\"26\" rx=\"9\" fill=\"#14532d\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><circle cx=\"13\" cy=\"17\" r=\"2.6\" fill=\"#ecfccb\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><circle cx=\"27\" cy=\"17\" r=\"2.6\" fill=\"#ecfccb\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><circle cx=\"20\" cy=\"11.5\" r=\"2.2\" fill=\"#ecfccb\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"13\" cy=\"17\" r=\"1\" fill=\"#0f1310\" stroke=\"#0f1310\" stroke-width=\"0.3\"/><circle cx=\"27\" cy=\"17\" r=\"1\" fill=\"#0f1310\" stroke=\"#0f1310\" stroke-width=\"0.3\"/><circle cx=\"20\" cy=\"11.5\" r=\"0.9\" fill=\"#0f1310\" stroke=\"#0f1310\" stroke-width=\"0.3\"/><path d=\"M13 25 Q20 30 27 25\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.9\"/><path d=\"M17 25.5 L17.5 28 M23 25.5 L22.5 28\" fill=\"none\" stroke=\"#ecfccb\" stroke-width=\"1.3\"/></g>"],["bh_s_batfull","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"12\" width=\"27\" height=\"16\" rx=\"3\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.7\"/><rect x=\"32\" y=\"17\" width=\"3.5\" height=\"6\" rx=\"1\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"1\"/><rect x=\"8\" y=\"15\" width=\"5\" height=\"10\" rx=\"1\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.5\"/><rect x=\"14.5\" y=\"15\" width=\"5\" height=\"10\" rx=\"1\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.5\"/><rect x=\"21\" y=\"15\" width=\"5\" height=\"10\" rx=\"1\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.5\"/><rect x=\"27.5\" y=\"15\" width=\"2.6\" height=\"10\" rx=\"1\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.5\"/></g>"],["bh_s_batlow","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"12\" width=\"27\" height=\"16\" rx=\"3\" fill=\"#181c20\" stroke=\"#ef4444\" stroke-width=\"1.7\"/><rect x=\"32\" y=\"17\" width=\"3.5\" height=\"6\" rx=\"1\" fill=\"#ef4444\" stroke=\"#ef4444\" stroke-width=\"1\"/><rect x=\"8\" y=\"15\" width=\"5\" height=\"10\" rx=\"1\" fill=\"#ef4444\" stroke=\"#ef4444\" stroke-width=\"0.5\"/><path d=\"M19 16 L23 26 M23 16 L19 26\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"1.2\"/></g>"],["bh_s_nosignal","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 30 V26 M12 30 V21 M18 30 V16 M24 30 V11\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"3\"/><path d=\"M10 8 L32 34\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"2.4\"/><path d=\"M28 16 Q32 12 36 16\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><circle cx=\"30\" cy=\"30\" r=\"1.6\" fill=\"#a3e635\"/></g>"],["bh_s_radspin","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"14\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><path d=\"M20 6 A14 14 0 0 1 34 20\" fill=\"none\" stroke=\"#eab308\" stroke-width=\"3.2\"/><circle cx=\"20\" cy=\"20\" r=\"3\" fill=\"#181c20\" stroke=\"#eab308\" stroke-width=\"1.5\"/><polygon points=\"20.0,16.8 14.7,10.3 25.3,10.3\" fill=\"#0f1310\" stroke=\"#eab308\" stroke-width=\"0.8\"/><polygon points=\"22.8,21.6 31.0,20.3 25.7,29.4\" fill=\"#0f1310\" stroke=\"#eab308\" stroke-width=\"0.8\"/><polygon points=\"17.2,21.6 14.3,29.4 9.0,20.3\" fill=\"#0f1310\" stroke=\"#eab308\" stroke-width=\"0.8\"/></g>"],["bh_s_error","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"20,5 36,33 4,33\" fill=\"#181c20\" stroke=\"#eab308\" stroke-width=\"1.8\"/><line x1=\"20\" y1=\"14\" x2=\"20\" y2=\"24\" stroke=\"#eab308\" stroke-width=\"2.6\"/><circle cx=\"20\" cy=\"28.5\" r=\"1.6\" fill=\"#eab308\" stroke=\"#eab308\" stroke-width=\"0.4\"/><rect x=\"4.5\" y=\"34.5\" width=\"31\" height=\"1.8\" rx=\"0\" fill=\"#181c20\" stroke=\"#181c20\" stroke-width=\"0.1\"/><polygon points=\"4.5,36.3 5.2,36.3 7.0,34.5 4.5,34.5 4.5,34.5\" fill=\"#eab308\"/><polygon points=\"7.7,36.3 10.2,36.3 12.0,34.5 9.5,34.5\" fill=\"#eab308\"/><polygon points=\"12.7,36.3 15.2,36.3 17.0,34.5 14.5,34.5\" fill=\"#eab308\"/><polygon points=\"17.7,36.3 20.2,36.3 22.0,34.5 19.5,34.5\" fill=\"#eab308\"/><polygon points=\"22.7,36.3 25.2,36.3 27.0,34.5 24.5,34.5\" fill=\"#eab308\"/><polygon points=\"27.7,36.3 30.2,36.3 32.0,34.5 29.5,34.5\" fill=\"#eab308\"/><polygon points=\"32.7,36.3 35.2,36.3 35.5,36.0 35.5,34.5 34.5,34.5\" fill=\"#eab308\"/></g>"],["bh_s_party","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 35 L15 12 L25 22 Z\" fill=\"#facc15\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><path d=\"M10 25 L17 20 M8 30 L19 24\" fill=\"none\" stroke=\"#ef4444\" stroke-width=\"1.4\"/><circle cx=\"24\" cy=\"9\" r=\"1.4\" fill=\"#d9f99d\"/><circle cx=\"31\" cy=\"14\" r=\"1.4\" fill=\"#d9f99d\"/><circle cx=\"31\" cy=\"23\" r=\"1.4\" fill=\"#d9f99d\"/><circle cx=\"20\" cy=\"6\" r=\"1.4\" fill=\"#d9f99d\"/><path d=\"M27 7 L30 4 M33 17 L36 16 M29 27 L33 29\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.5\"/></g>"],["bh_s_calm","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M6 24 Q10 21 14 24 T22 24 T30 24 T36 24\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"2\"/><path d=\"M6 30 Q10 27 14 30 T22 30 T30 30 T36 30\" fill=\"none\" stroke=\"#38bdf8\" stroke-width=\"1.7\"/><path d=\"M11 19 Q11 9 20 9 Q29 9 29 19 V21 H11 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.5\"/><circle cx=\"16\" cy=\"16\" r=\"2.2\" fill=\"#38bdf8\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><circle cx=\"24\" cy=\"16\" r=\"2.2\" fill=\"#38bdf8\" stroke=\"#a3e635\" stroke-width=\"1.2\"/><rect x=\"17\" y=\"19\" width=\"6\" height=\"5\" rx=\"2\" fill=\"#272c33\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"],["bh_s_hungry","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"20\" cy=\"20\" r=\"13.5\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"20\" r=\"9\" fill=\"#0f1310\" stroke=\"#a3e635\" stroke-width=\"1.1\"/><path d=\"M4 10 V18 M6.5 10 V18 M9 10 V18 M4 18 H9 M6.5 18 V33\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><path d=\"M34 10 Q31.5 15 34 20 V33\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.3\"/><rect x=\"16\" y=\"17\" width=\"8\" height=\"6\" rx=\"1\" fill=\"#0f1310\" stroke=\"#eab308\" stroke-width=\"1.2\"/></g>"],["bh_s_fire","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 5 C25 13 31 16 28 26 A8.5 8.5 0 0 1 12 26 C10 19 15 15 20 5 Z\" fill=\"#7f1d1d\" stroke=\"#eab308\" stroke-width=\"1.6\"/><path d=\"M20 17 C23 21 24 24 23 27 A4.4 4.4 0 0 1 17 27 C16 24 17 21 20 17 Z\" fill=\"#eab308\" stroke=\"#facc15\" stroke-width=\"1.2\"/></g>"],["bh_s_spark","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><polygon points=\"20,4 24,16 36,20 24,24 20,36 16,24 4,20 16,16\" fill=\"#181c20\" stroke=\"#eab308\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"20\" r=\"3\" fill=\"#a3e635\" stroke=\"#a3e635\" stroke-width=\"0.6\"/><circle cx=\"8\" cy=\"8\" r=\"1.2\" fill=\"#d9f99d\"/><circle cx=\"32\" cy=\"9\" r=\"1.2\" fill=\"#d9f99d\"/><circle cx=\"31\" cy=\"31\" r=\"1.2\" fill=\"#d9f99d\"/></g>"],["bh_s_temp","<g stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M16 6 Q16 4 20 4 Q24 4 24 6 V22 Q29 24 29 29 Q29 35 20 35 Q11 35 11 29 Q11 24 16 22 Z\" fill=\"#181c20\" stroke=\"#a3e635\" stroke-width=\"1.6\"/><circle cx=\"20\" cy=\"29\" r=\"4\" fill=\"#ef4444\" stroke=\"#ef4444\" stroke-width=\"0.5\"/><line x1=\"20\" y1=\"29\" x2=\"20\" y2=\"10\" stroke=\"#ef4444\" stroke-width=\"2.2\"/><path d=\"M25 10 H28 M25 14 H28 M25 18 H28\" fill=\"none\" stroke=\"#a3e635\" stroke-width=\"1.2\"/></g>"]]};

  const PACK_DAY_CATEGORIES = {};
  function installCyberpunkStickers() {
    const reg = (id, svg) => {
      const st = { id: id, svg: svg };
      if (!DAY_STICKER_MAP.has(id)) {
        ALL_DAY_STICKERS.push(st);
        DAY_STICKER_MAP.set(id, svg);
      }
      return st;
    };
    const build = (key) => CYB_STICKERS[key].map((pair) => reg(pair[0], pxSv(pair[1])));
    const base = (id) => (EXTRA_SITUATION_CATEGORIES.find((c) => c.id === id) || { stickers: [] }).stickers;
    PACK_DAY_CATEGORIES.cyberpunk = [
      CYBERPUNK_DAY_CATEGORY,
      { id: "cyb_focus", label: "🎯 Фокус", stickers: build("focus") },
      { id: "cyb_home", label: "🏠 Домашние дела", stickers: build("home") },
      { id: "cyb_craft", label: "🎨 Творчество", stickers: build("craft") },
      { id: "cyb_mystic", label: "🔮 Мистика", stickers: build("mystic") },
      { id: "cyb_content", label: "🎬 Контент", stickers: base("content_cat").concat(build("content")) },
      { id: "cyb_shop", label: "🛍️ Покупки", stickers: base("shopping_cat").concat(build("shop")) },
      { id: "cyb_food", label: "🍎 Продукты", stickers: build("products") },
      { id: "cyb_wear", label: "👕 Одежда", stickers: build("clothes") },
      { id: "cyb_tech", label: "📱 Техника", stickers: build("tech") },
      { id: "cyb_office", label: "🖇️ Офис", stickers: build("office") },
      { id: "cyb_mood", label: "✨ Состояния", stickers: build("mood") },
    ];
  }

  function installRoyalStickers() {
    const reg = (id, svg) => {
      const st = { id: id, svg: svg };
      if (!DAY_STICKER_MAP.has(id)) {
        ALL_DAY_STICKERS.push(st);
        DAY_STICKER_MAP.set(id, svg);
      }
      return st;
    };
    const build = (key) => RYL_STICKERS[key].map((pair) => reg(pair[0], pxSv(pair[1])));
    const base = (id) => (EXTRA_SITUATION_CATEGORIES.find((c) => c.id === id) || { stickers: [] }).stickers;
    PACK_DAY_CATEGORIES.royal = [
      ROYAL_DAY_CATEGORY,
      { id: "ry_focus", label: "🎯 Фокус", stickers: build("focus") },
      { id: "ry_home", label: "🏠 Домашние дела", stickers: build("home") },
      { id: "ry_craft", label: "🎨 Творчество", stickers: build("craft") },
      { id: "ry_mystic", label: "🔮 Мистика", stickers: build("mystic") },
      { id: "ry_content", label: "🎬 Контент", stickers: base("content_cat").concat(build("content")) },
      { id: "ry_shop", label: "🛍️ Покупки", stickers: base("shopping_cat").concat(build("shop")) },
      { id: "ry_food", label: "🍷 Продукты", stickers: build("products") },
      { id: "ry_wear", label: "🎩 Одежда", stickers: build("clothes") },
      { id: "ry_tech", label: "📱 Техника", stickers: build("tech") },
      { id: "ry_office", label: "🖋️ Офис", stickers: build("office") },
      { id: "ry_mood", label: "✨ Состояния", stickers: build("mood") },
    ];
  }

  function installBiohazardStickers() {
    const reg = (id, svg) => {
      const st = { id: id, svg: svg };
      if (!DAY_STICKER_MAP.has(id)) {
        ALL_DAY_STICKERS.push(st);
        DAY_STICKER_MAP.set(id, svg);
      }
      return st;
    };
    const build = (key) => BIO_STICKERS[key].map((pair) => reg(pair[0], pxSv(pair[1])));
    const base = (id) => (EXTRA_SITUATION_CATEGORIES.find((c) => c.id === id) || { stickers: [] }).stickers;
    PACK_DAY_CATEGORIES.biohazard = [
      BIOHAZARD_DAY_CATEGORY,
      { id: "bh_focus", label: "🎯 Фокус", stickers: build("focus") },
      { id: "bh_home", label: "🏠 Домашние дела", stickers: build("home") },
      { id: "bh_craft", label: "🎨 Творчество", stickers: build("craft") },
      { id: "bh_mystic", label: "🧬 Мистика", stickers: build("mystic") },
      { id: "bh_content", label: "🎬 Контент", stickers: base("content_cat").concat(build("content")) },
      { id: "bh_shop", label: "🛍️ Покупки", stickers: base("shopping_cat").concat(build("shop")) },
      { id: "bh_food", label: "🥫 Продукты", stickers: build("products") },
      { id: "bh_wear", label: "🦺 Одежда", stickers: build("clothes") },
      { id: "bh_tech", label: "📟 Техника", stickers: build("tech") },
      { id: "bh_office", label: "📋 Офис", stickers: build("office") },
      { id: "bh_mood", label: "✨ Состояния", stickers: build("mood") },
    ];
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", bootApp) : bootApp();
})();
