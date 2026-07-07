"use strict";

/* ============================================================
   0. ICONS
   ============================================================ */
const ICONS = {
  dashboard: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  jarvis: '<path d="M12 2v3M9 22h6M8 8h8a2 2 0 0 1 2 2v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4v-4a2 2 0 0 1 2-2Z"/><circle cx="9.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="14.5" cy="12" r="1" fill="currentColor" stroke="none"/>',
  monitoring: '<path d="M3 12h4l2-7 4 14 2-7h6"/>',
  portfolio: '<path d="M3 7h18v12H3z"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  news: '<path d="M3 5h13v13a2 2 0 0 1-2 2H6a3 3 0 0 1-3-3Z"/><path d="M16 5h5v13a2 2 0 0 1-2 2h-3"/><path d="M7 9h6M7 12h6M7 15h3"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 0 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 0 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 0 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 0 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1Z"/>',
  trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6h16Z"/>',
  up: '<path d="m18 15-6-6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="m5 13 4 4L19 7"/>',
  alert: '<path d="M12 9v4M12 17h.01M10.3 3.9 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  key: '<path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"/>'
};
function svgIcon(name) { return `<svg viewBox="0 0 24 24">${ICONS[name] || ""}</svg>`; }

/* ============================================================
   1. NAV CONFIG
   ============================================================ */
const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", short: "Home", icon: "dashboard" },
  { id: "jarvis", label: "Jarvis AI", short: "Jarvis", icon: "jarvis" },
  { id: "monitoring", label: "Live Monitoring", short: "Monitor", icon: "monitoring" },
  { id: "portfolio", label: "Portfolio", short: "Folio", icon: "portfolio" },
  { id: "news", label: "News", short: "News", icon: "news" },
  { id: "settings", label: "Settings", short: "Settings", icon: "settings" }
];

/* ============================================================
   2. STATE
   ============================================================ */
const STORAGE_KEY = "tradepilot_ai_state_v2";

const DEFAULT_STATE = {
  settings: {
    voice: true,
    notifications: true,
    theme: "dark",
    language: "hinglish",
    risk: "moderate",
    geminiApiKey: "AQ.Ab8RN6Lyt3ICBDM6lJiXzNiYlN4OpXsWpKPJMvqAy-OtcZiw6Q",
    geminiModel: "gemini-2.0-flash"
  },
  goal: { target: 5000 },
  watchlist: ["RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK", "TATAMOTORS"],
  trades: [],
  history: [],
  chat: []
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return Object.assign(structuredClone(DEFAULT_STATE), parsed, {
      settings: Object.assign({}, DEFAULT_STATE.settings, parsed.settings),
      goal: Object.assign({}, DEFAULT_STATE.goal, parsed.goal)
    });
  } catch (e) {
    console.warn("State load failed, using defaults.", e);
    return structuredClone(DEFAULT_STATE);
  }
}

let STATE = loadState();
let saveTimer = null;
function saveState() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(STATE)); }
    catch (e) { console.warn("Save failed", e); }
  }, 150);
}

/* ============================================================
   3. MARKET SIMULATION ENGINE
   ============================================================ */
const INDEX_SEED = { NIFTY: 24850.30, BANKNIFTY: 53210.75, SENSEX: 81420.60 };
const STOCK_SEED = {
  RELIANCE: 2951.40, TCS: 3852.10, HDFCBANK: 1721.55, INFY: 1849.90, ICICIBANK: 1283.20,
  SBIN: 831.15, TATAMOTORS: 968.50, ADANIENT: 2648.75, TATASTEEL: 168.30, WIPRO: 545.60,
  AXISBANK: 1194.85, MARUTI: 12805.00, ITC: 465.20, LT: 3651.90, HINDUNILVR: 2402.10,
  BAJFINANCE: 7120.40, KOTAKBANK: 1802.30, SUNPHARMA: 1745.60
};

const MARKET = { indices: {}, stocks: {} };

function seedMarket() {
  Object.keys(INDEX_SEED).forEach(sym => {
    MARKET.indices[sym] = { price: INDEX_SEED[sym], prevClose: INDEX_SEED[sym], history: Array(24).fill(INDEX_SEED[sym]) };
  });
  Object.keys(STOCK_SEED).forEach(sym => {
    MARKET.stocks[sym] = { price: STOCK_SEED[sym], prevClose: STOCK_SEED[sym], history: Array(24).fill(STOCK_SEED[sym]) };
  });
}
function ensureStock(sym) {
  sym = sym.toUpperCase().trim();
  if (!MARKET.stocks[sym] && !MARKET.indices[sym]) {
    const seed = +(Math.random() * 2500 + 150).toFixed(2);
    MARKET.stocks[sym] = { price: seed, prevClose: seed, history: Array(24).fill(seed) };
  }
  return sym;
}
function getQuote(sym) {
  sym = sym.toUpperCase().trim();
  return MARKET.indices[sym] || MARKET.stocks[sym] || null;
}
function walk(entry, volatility) {
  const drift = (Math.random() - 0.5) * volatility;
  entry.price = Math.max(1, entry.price * (1 + drift));
  entry.history.push(entry.price);
  if (entry.history.length > 30) entry.history.shift();
}
function tickMarket() {
  const live = STATE.settings.useLiveData;
  Object.values(MARKET.indices).forEach(e => walk(e, live ? 0.00005 : 0.0016));
  Object.values(MARKET.stocks).forEach(e => walk(e, live ? 0.0001 : 0.0035));
  // ...keep the rest of the function as-is
}

function pct(a, b) { return b === 0 ? 0 : ((a - b) / b) * 100; }
function fmtMoney(n, decimals = 2) {
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  return sign + "₹" + abs.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
function fmtNum(n, decimals = 2) { return Number(n).toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }); }
function fmtPct(n) { return (n >= 0 ? "+" : "") + n.toFixed(2) + "%"; }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return Math.floor(s / 60) + "m ago";
  if (s < 86400) return Math.floor(s / 3600) + "h ago";
  return Math.floor(s / 86400) + "d ago";
}

/* ============================================================
   4. ROUTER
   ============================================================ */
let currentView = "dashboard";
function navigateTo(view) {
  currentView = view;
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("is-active", v.dataset.view === view));
  document.querySelectorAll(".nav-item").forEach(n => n.classList.toggle("is-active", n.dataset.nav === view));
  document.querySelectorAll(".bottom-nav-item").forEach(n => n.classList.toggle("is-active", n.dataset.nav === view));
  document.getElementById("floatingAiBtn").classList.toggle("is-hidden", view === "jarvis");
  document.getElementById("views").scrollTo({ top: 0, behavior: "smooth" });
  closeMobileSidebar();
  if (view === "jarvis") setTimeout(() => document.getElementById("jarvisInput").focus(), 200);
}

function renderNav() {
  const sideNav = document.getElementById("sidebarNav");
  sideNav.innerHTML = NAV_ITEMS.map(item => `
    <button class="nav-item" data-nav="${item.id}">${svgIcon(item.icon)}<span>${item.label}</span></button>
  `).join("");
  sideNav.querySelectorAll(".nav-item").forEach(btn => btn.addEventListener("click", () => navigateTo(btn.dataset.nav)));

  const bottomNav = document.getElementById("bottomNav");
  bottomNav.innerHTML = `<div class="bottom-nav__inner">${NAV_ITEMS.map(item => `
    <button class="bottom-nav-item" data-nav="${item.id}">${svgIcon(item.icon)}<span>${item.short}</span></button>
  `).join("")}</div>`;
  bottomNav.querySelectorAll(".bottom-nav-item").forEach(btn => btn.addEventListener("click", () => navigateTo(btn.dataset.nav)));
}

function openMobileSidebar() {
  document.getElementById("sidebar").classList.add("is-open");
  document.querySelector(".sidebar-backdrop")?.classList.add("is-open");
}
function closeMobileSidebar() {
  document.getElementById("sidebar").classList.remove("is-open");
  document.querySelector(".sidebar-backdrop")?.classList.remove("is-open");
}

/* ============================================================
   5. TOASTS
   ============================================================ */
function toast(title, msg = "", type = "info", duration = 4200) {
  const container = document.getElementById("toastContainer");
  const el = document.createElement("div");
  el.className = `toast toast--${type}`;
  const iconName = { success: "check", error: "alert", warning: "alert", info: "info" }[type] || "info";
  el.innerHTML = `
    <div class="toast__icon">${svgIcon(iconName)}</div>
    <div>
      <div class="toast__title">${title}</div>
      ${msg ? `<div class="toast__msg">${msg}</div>` : ""}
    </div>
    <button class="toast__close" aria-label="Dismiss"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
  `;
  const closeBtn = el.querySelector(".toast__close");
  const remove = () => { el.classList.add("is-leaving"); setTimeout(() => el.remove(), 280); };
  closeBtn.addEventListener("click", remove);
  container.appendChild(el);
  if (duration) setTimeout(remove, duration);

  if (STATE.settings.notifications && type !== "info" && document.hidden === false && window.Notification && Notification.permission === "granted") {
    try { new Notification(title, { body: msg }); } catch (e) { /* no-op */ }
  }
}

/* ============================================================
   6. MODALS
   ============================================================ */
function openModal(id) { document.getElementById(id).classList.add("is-open"); }
function closeModal(id) { document.getElementById(id).classList.remove("is-open"); }

function setupModalDismiss() {
  document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", e => { if (e.target === overlay) overlay.classList.remove("is-open"); });
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") document.querySelectorAll(".modal-overlay.is-open").forEach(o => o.classList.remove("is-open"));
  });
}

/* ============================================================
   7. GAUGE (semi-circle SVG)
   ============================================================ */
function renderGauge(elId, valuePct, colorVar) {
  const el = document.getElementById(elId);
  const clamped = Math.max(0, Math.min(100, valuePct));
  const r = 50, cx = 60, cy = 58;
  const circumference = Math.PI * r;
  const offset = circumference * (1 - clamped / 100);
  const angle = -180 + (clamped / 100) * 180;
  const needleLen = 42;
  const rad = (angle * Math.PI) / 180;
  const nx = cx + needleLen * Math.cos(rad);
  const ny = cy + needleLen * Math.sin(rad);
  el.innerHTML = `
    <svg viewBox="0 0 120 66" width="100%" height="100%">
      <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="var(--surface-2)" stroke-width="9" stroke-linecap="round"/>
      <path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="${colorVar}" stroke-width="9" stroke-linecap="round"
        stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" style="transition: stroke-dashoffset .7s cubic-bezier(.22,1,.36,1), stroke .4s;"/>
      <circle cx="${cx}" cy="${cy}" r="4" fill="${colorVar}"/>
      <line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="${colorVar}" stroke-width="2.5" stroke-linecap="round" style="transition: all .7s cubic-bezier(.22,1,.36,1);"/>
    </svg>`;
}

/* ============================================================
   8. SPARKLINE / EQUITY CANVAS
   ============================================================ */
function drawSparkline(canvas, data, color) {
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 120, h = canvas.clientHeight || 44;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  if (!data || data.length < 2) return;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const step = w / (data.length - 1);
  ctx.beginPath();
  data.forEach((v, i) => {
    const x = i * step;
    const y = h - ((v - min) / range) * (h - 6) - 3;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.lineJoin = "round";
  ctx.stroke();
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, color + "33");
  grad.addColorStop(1, color + "00");
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
}

function drawEquityCurve(canvas, data) {
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 400, h = canvas.height || 160;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  const styles = getComputedStyle(document.body);
  const textFaint = styles.getPropertyValue("--text-faint").trim();
  const border = styles.getPropertyValue("--border").trim();
  ctx.strokeStyle = border; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = (h / 4) * i;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  if (!data || data.length < 2) {
    ctx.fillStyle = textFaint;
    ctx.font = "13px Inter, sans-serif";
    ctx.fillText("Close a few trades to see your equity curve", 12, h / 2);
    return;
  }
  const min = Math.min(0, ...data), max = Math.max(0, ...data);
  const range = max - min || 1;
  const step = w / (data.length - 1);
  const green = styles.getPropertyValue("--green").trim();
  const red = styles.getPropertyValue("--red").trim();
  const lastVal = data[data.length - 1];
  const color = lastVal >= 0 ? green : red;
  ctx.beginPath();
  data.forEach((v, i) => {
    const x = i * step;
    const y = h - ((v - min) / range) * (h - 16) - 8;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.lineJoin = "round"; ctx.stroke();
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, color + "40");
  grad.addColorStop(1, color + "00");
  ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();
}

/* ============================================================
   9. DASHBOARD RENDERING
   ============================================================ */
function computeTodayPnl() {
  const openPnl = STATE.trades.reduce((sum, t) => sum + (t.current - t.entry) * t.qty, 0);
  const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);
  const closedToday = STATE.history.filter(h => h.closedAt >= dayStart.getTime());
  const closedPnl = closedToday.reduce((sum, h) => sum + h.pl, 0);
  return { total: openPnl + closedPnl, openCount: STATE.trades.length, closedToday: closedToday.length };
}

function marketMoodValue() {
  const changes = Object.keys(INDEX_SEED).map(sym => pct(MARKET.indices[sym].price, MARKET.indices[sym].prevClose));
  const avg = changes.reduce((a, b) => a + b, 0) / changes.length;
  const clamped = Math.max(-1.5, Math.min(1.5, avg));
  return ((clamped + 1.5) / 3) * 100;
}
function moodLabel(v) {
  if (v < 20) return ["Fearful", "var(--red)"];
  if (v < 40) return ["Cautious", "var(--amber)"];
  if (v < 60) return ["Neutral", "var(--accent)"];
  if (v < 80) return ["Optimistic", "var(--green)"];
  return ["Greedy", "var(--green)"];
}
function riskValue() {
  const base = { conservative: 25, moderate: 55, aggressive: 82 }[STATE.settings.risk] || 50;
  const exposureBoost = Math.min(20, STATE.trades.length * 4);
  return Math.min(100, base + exposureBoost);
}
function riskLabel(v) {
  if (v < 35) return ["Low", "var(--green)"];
  if (v < 68) return ["Moderate", "var(--amber)"];
  return ["High", "var(--red)"];
}

function renderIndexCards() {
  const wrap = document.getElementById("indexCards");
  const syms = Object.keys(INDEX_SEED);
  wrap.innerHTML = syms.map(sym => {
    const q = MARKET.indices[sym];
    const change = q.price - q.prevClose;
    const changePct = pct(q.price, q.prevClose);
    const up = change >= 0;
    return `
    <article class="card index-card" data-index="${sym}">
      <div class="index-card__top">
        <span class="index-card__name">${sym}</span>
        <span class="badge ${up ? "badge--green" : "badge--red"}">${up ? "▲" : "▼"} ${Math.abs(changePct).toFixed(2)}%</span>
      </div>
      <div class="index-card__price mono">${fmtNum(q.price)}</div>
      <div class="index-card__meta ${up ? "pnl-up" : "pnl-down"} mono">${up ? "+" : ""}${fmtNum(change)}</div>
      <canvas class="index-card__spark" id="spark-${sym}"></canvas>
    </article>`;
  }).join("");
  syms.forEach(sym => {
    const canvas = document.getElementById(`spark-${sym}`);
    const q = MARKET.indices[sym];
    drawSparkline(canvas, q.history, q.price >= q.prevClose ? "#22d38f" : "#fb5c5c");
  });
}

function renderDashboardStats() {
  const { total, openCount } = computeTodayPnl();
  const pnlEl = document.getElementById("pnlValue");
  pnlEl.textContent = fmtMoney(total);
  pnlEl.className = "stat-card__value mono " + (total >= 0 ? "pnl-up" : "pnl-down");
  document.getElementById("pnlFoot").textContent = openCount ? `Across ${openCount} open position${openCount > 1 ? "s" : ""}` : "No open trades yet";

  const mood = marketMoodValue();
  const [moodText, moodColor] = moodLabel(mood);
  renderGauge("moodGauge", mood, moodColor);
  document.getElementById("moodCaption").textContent = moodText;
  document.getElementById("moodCaption").style.color = moodColor;

  const risk = riskValue();
  const [riskText, riskColor] = riskLabel(risk);
  renderGauge("riskGauge", risk, riskColor);
  document.getElementById("riskCaption").textContent = riskText;
  document.getElementById("riskCaption").style.color = riskColor;

  const achieved = Math.max(0, total);
  document.getElementById("goalAchieved").textContent = fmtMoney(achieved, 0);
  document.getElementById("goalTarget").textContent = fmtMoney(STATE.goal.target, 0);
  const goalPct = Math.min(100, (achieved / STATE.goal.target) * 100 || 0);
  document.getElementById("goalFill").style.width = goalPct + "%";
}

const REC_TEMPLATES = {
  bullish: [
    "NIFTY momentum looks strong aaj. Banking stocks mein buying interest dikh raha hai — chhoti position ke saath entry consider kar sakte ho.",
    "Market sentiment positive hai. IT aur banking sectors mein short-term upside possible lagta hai.",
    "Trend abhi upar ki taraf hai. Breakout stocks pe nazar rakho, lekin stop loss zaroor lagao."
  ],
  bearish: [
    "Market thoda weak dikh raha hai aaj. Naya position lene se pehle wait-and-watch better rahega.",
    "Volatility badh rahi hai. Existing positions pe stop loss tighten karne ka soch sakte ho.",
    "Selling pressure dikh raha hai indices mein. Fresh buy se avoid karo abhi ke liye."
  ],
  neutral: [
    "Market range-bound hai aaj. Breakout ka wait karo, direction clear hone tak patience rakho.",
    "Mixed signals mil rahe hain. Diversified watchlist pe focus karo, ek hi sector pe dependent mat raho.",
    "Sideways movement chal raha hai. Options mein theta decay ka dhyan rakhna."
  ]
};
let lastRecommendation = null;
function generateRecommendation() {
  const mood = marketMoodValue();
  const bucket = mood < 35 ? "bearish" : mood > 65 ? "bullish" : "neutral";
  const list = REC_TEMPLATES[bucket];
  const text = list[Math.floor(Math.random() * list.length)];
  const confidence = Math.round(55 + Math.random() * 35);
  const symbols = Object.keys(STOCK_SEED);
  const suggestedSymbol = symbols[Math.floor(Math.random() * symbols.length)];
  lastRecommendation = { text, confidence, bucket, suggestedSymbol };
  return lastRecommendation;
}
function renderRecommendation() {
  const rec = lastRecommendation || generateRecommendation();
  document.getElementById("aiRecText").textContent = rec.text;
  document.getElementById("aiConfidenceBadge").textContent = rec.confidence + "% confidence";
}

function renderWatchlist() {
  const wrap = document.getElementById("watchlistBody");
  if (!STATE.watchlist.length) {
    wrap.innerHTML = `<p style="color:var(--text-faint); font-size:13px; padding:10px 4px;">Your watchlist is empty. Add a symbol to track it live.</p>`;
    return;
  }
  wrap.innerHTML = STATE.watchlist.map(sym => {
    ensureStock(sym);
    const q = getQuote(sym);
    const change = q.price - q.prevClose;
    const changePct = pct(q.price, q.prevClose);
    const up = change >= 0;
    return `
    <div class="watchlist__row">
      <div class="watchlist__row-inner watchlist__left">
        <div class="watchlist__icon">${sym.slice(0, 2)}</div>
        <div>
          <div class="watchlist__name">${sym}</div>
          <div class="watchlist__sub">NSE</div>
        </div>
      </div>
      <div class="watchlist__row-inner">
        <div class="watchlist__right">
          <div class="watchlist__price mono">${fmtNum(q.price)}</div>
          <div class="watchlist__chg mono ${up ? "pnl-up" : "pnl-down"}">${fmtPct(changePct)}</div>
        </div>
        <button class="watchlist__remove" data-sym="${sym}" aria-label="Remove ${sym}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </div>
    </div>`;
  }).join("");
  wrap.querySelectorAll(".watchlist__remove").forEach(btn => {
    btn.addEventListener("click", () => {
      STATE.watchlist = STATE.watchlist.filter(s => s !== btn.dataset.sym);
      saveState(); renderWatchlist();
      toast("Removed from watchlist", btn.dataset.sym, "info", 2500);
    });
  });
}

function renderTicker() {
  const items = [...Object.keys(INDEX_SEED), ...STATE.watchlist.slice(0, 8)];
  const build = () => items.map(sym => {
    const q = getQuote(sym) || (ensureStock(sym), getQuote(sym));
    const changePct = pct(q.price, q.prevClose);
    const up = changePct >= 0;
    return `<div class="ticker__item"><span class="sym">${sym}</span><span class="px mono">${fmtNum(q.price)}</span><span class="chg ${up ? "chg--up" : "chg--down"}">${fmtPct(changePct)}</span></div>`;
  }).join("");
  document.getElementById("tickerTrack").innerHTML = build() + build();
}

function renderDashboard() {
  renderIndexCards();
  renderDashboardStats();
  renderRecommendation();
  renderWatchlist();
}

/* ============================================================
   10. MONITORING
   ============================================================ */
let monitorFilter = "all";
function getRecommendationForTrade(t) {
  const plPct = pct(t.current, t.entry);
  const targetPct = pct(t.target, t.entry);
  if (t.current >= t.target) return { label: "SELL", cls: "badge--green", reason: "Target achieved" };
  if (t.current <= t.stop) return { label: "SELL", cls: "badge--red", reason: "Stop loss hit" };
  if (targetPct > 0 && plPct / targetPct >= 0.7) return { label: "WATCH", cls: "badge--amber", reason: "Nearing target" };
  return { label: "HOLD", cls: "badge--blue", reason: "Within range" };
}

function renderMonitoring() {
  const grid = document.getElementById("monitorGrid");
  const empty = document.getElementById("monitorEmpty");
  const list = STATE.trades.filter(t => monitorFilter === "all" || t.type === monitorFilter);
  if (!STATE.trades.length) { grid.innerHTML = ""; empty.hidden = false; return; }
  empty.hidden = true;
  if (!list.length) { grid.innerHTML = `<p style="color:var(--text-faint); grid-column:1/-1; padding:20px;">No ${monitorFilter} trades right now.</p>`; return; }

  grid.innerHTML = list.map(t => {
    const pl = (t.current - t.entry) * t.qty;
    const plPct = pct(t.current, t.entry);
    const rec = getRecommendationForTrade(t);
    const rangeMin = Math.min(t.stop, t.entry, t.target);
    const rangeMax = Math.max(t.stop, t.entry, t.target);
    const markerPos = Math.max(0, Math.min(100, pct(t.current, rangeMin) / pct(rangeMax, rangeMin) * 100 || 0));
    return `
    <article class="card trade-card" data-id="${t.id}">
      <div class="trade-card__top">
        <div>
          <div class="trade-card__symbol">${t.symbol}</div>
          <div class="trade-card__type">${t.type}</div>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <span class="badge ${rec.cls}">${rec.label}</span>
          <button class="trade-card__close" data-close="${t.id}" aria-label="Close trade"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
        </div>
      </div>
      <div class="trade-card__rows">
        <div class="trade-card__stat"><label>Entry</label><span class="mono">${fmtNum(t.entry)}</span></div>
        <div class="trade-card__stat"><label>Current</label><span class="mono">${fmtNum(t.current)}</span></div>
        <div class="trade-card__stat"><label>Target</label><span class="mono pnl-up">${fmtNum(t.target)}</span></div>
        <div class="trade-card__stat"><label>Stop Loss</label><span class="mono pnl-down">${fmtNum(t.stop)}</span></div>
      </div>
      <div class="range-bar"><div class="range-bar__marker" style="left:${markerPos}%; background:${pl >= 0 ? "var(--green)" : "var(--red)"};"></div></div>
      <div class="trade-card__pl">
        <div>
          <div class="trade-card__pl-value ${pl >= 0 ? "pnl-up" : "pnl-down"} mono">${fmtMoney(pl)}</div>
          <div class="trade-card__time">${fmtPct(plPct)} · ${rec.reason}</div>
        </div>
        <div class="trade-card__time">Opened ${timeAgo(t.openedAt)}</div>
      </div>
    </article>`;
  }).join("");

  grid.querySelectorAll(".trade-card__close").forEach(btn => {
    btn.addEventListener("click", () => closeTrade(btn.dataset.close, "manual"));
  });
}

function closeTrade(id, reason) {
  const idx = STATE.trades.findIndex(t => t.id === id);
  if (idx === -1) return;
  const t = STATE.trades[idx];
  const pl = (t.current - t.entry) * t.qty;
  STATE.history.unshift({
    id: t.id, symbol: t.symbol, type: t.type, entry: t.entry, exit: t.current,
    qty: t.qty, pl, result: pl >= 0 ? "WIN" : "LOSS", closedAt: Date.now(), reason
  });
  STATE.trades.splice(idx, 1);
  saveState();
  renderMonitoring(); renderDashboard(); renderPortfolio();

  if (reason === "target") {
    toast("🎯 Target hit!", `${t.symbol} booked ${fmtMoney(pl)} profit`, "success");
    speak(langPick({
      english: `Target hit on ${t.symbol}. Booked a profit of ${fmtMoney(pl)}.`,
      hindi: `${t.symbol} ka target hit ho gaya. ${fmtMoney(pl)} ka profit book ho gaya hai.`,
      hinglish: `${t.symbol} ka target hit ho gaya! ${fmtMoney(pl)} profit book kar liya gaya hai.`
    }));
  } else if (reason === "stoploss") {
    toast("🛑 Stop loss hit", `${t.symbol} closed at ${fmtMoney(pl)}`, "warning");
    speak(langPick({
      english: `Stop loss triggered on ${t.symbol}. Position closed to protect capital.`,
      hindi: `${t.symbol} ka stop loss trigger ho gaya. Capital bachaane ke liye position band kar diya gaya hai.`,
      hinglish: `${t.symbol} ka stop loss hit ho gaya. Capital protect karne ke liye trade close kar diya.`
    }));
  } else {
    toast("Trade closed", `${t.symbol} closed manually at ${fmtNum(t.current)}`, pl >= 0 ? "success" : "info");
  }
}

function checkTradeAlerts() {
  const toClose = [];
  STATE.trades.forEach(t => {
    if (t.current >= t.target) toClose.push({ id: t.id, reason: "target" });
    else if (t.current <= t.stop) toClose.push({ id: t.id, reason: "stoploss" });
  });
  toClose.forEach(c => closeTrade(c.id, c.reason));
}

function addTrade({ symbol, type, entry, qty, target, stop }) {
  ensureStock(symbol);
  const q = getQuote(symbol);
  const trade = {
    id: uid(), symbol: symbol.toUpperCase(), type, entry, qty,
    target, stop, current: q ? q.price : entry, openedAt: Date.now()
  };
  STATE.trades.unshift(trade);
  saveState();
  renderMonitoring(); renderDashboard();
  toast("Trade added", `Jarvis is now monitoring ${trade.symbol}`, "success");
}

/* ============================================================
   11. PORTFOLIO
   ============================================================ */
let portfolioFilter = "all";
function renderPortfolio() {
  const list = STATE.history.filter(h => portfolioFilter === "all" || h.type === portfolioFilter);
  const realized = list.reduce((s, h) => s + h.pl, 0);
  const wins = list.filter(h => h.result === "WIN").length;
  const winRate = list.length ? Math.round((wins / list.length) * 100) : 0;
  const best = list.reduce((b, h) => (!b || h.pl > b.pl ? h : b), null);

  document.getElementById("portRealized").textContent = fmtMoney(realized);
  document.getElementById("portRealized").className = "stat-card__value mono " + (realized >= 0 ? "pnl-up" : "pnl-down");
  document.getElementById("portWinRate").textContent = winRate + "%";
  document.getElementById("portTotal").textContent = list.length;
  document.getElementById("portBest").textContent = best ? `${best.symbol} ${fmtMoney(best.pl)}` : "—";

  const sorted = [...list].sort((a, b) => a.closedAt - b.closedAt);
  let cum = 0;
  const curve = sorted.map(h => (cum += h.pl));
  drawEquityCurve(document.getElementById("equityCanvas"), curve);

  const tbody = document.getElementById("historyTbody");
  const historyEmpty = document.getElementById("historyEmpty");
  if (!list.length) { tbody.innerHTML = ""; historyEmpty.style.display = "block"; return; }
  historyEmpty.style.display = "none";
  tbody.innerHTML = [...list].sort((a, b) => b.closedAt - a.closedAt).map(h => `
    <tr>
      <td>${new Date(h.closedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</td>
      <td>${h.symbol}</td>
      <td style="text-transform:capitalize;">${h.type}</td>
      <td>${fmtNum(h.entry)}</td>
      <td>${fmtNum(h.exit)}</td>
      <td class="${h.pl >= 0 ? "pnl-up" : "pnl-down"}">${fmtMoney(h.pl)}</td>
      <td><span class="result-pill ${h.result === "WIN" ? "result-pill--win" : "result-pill--loss"}">${h.result}</span></td>
    </tr>
  `).join("");
}

/* ============================================================
   12. NEWS (static curated demo data)
   ============================================================ */
const NEWS_ITEMS = [
  { headline: "RBI keeps repo rate unchanged, signals gradual liquidity easing", impact: "positive", tags: ["NIFTY", "BANKNIFTY"], time: Date.now() - 2 * 3600e3,
    summary: "Rate-sensitive sectors like banking and auto could see steady buying interest as borrowing costs stay stable." },
  { headline: "IT majors report steady deal wins in North American markets", impact: "positive", tags: ["TCS", "INFY"], time: Date.now() - 4 * 3600e3,
    summary: "Consistent order books suggest IT counters may outperform if the rupee stays range-bound this quarter." },
  { headline: "Crude oil prices tick higher on supply concerns", impact: "negative", tags: ["SENSEX", "NIFTY"], time: Date.now() - 6 * 3600e3,
    summary: "Higher crude typically pressures oil-marketing and aviation stocks while lifting energy producers." },
  { headline: "Auto sales data shows mixed month-on-month growth", impact: "neutral", tags: ["TATAMOTORS", "MARUTI"], time: Date.now() - 9 * 3600e3,
    summary: "Demand is holding up in rural markets while urban volumes look flattish — largely priced in already." },
  { headline: "Banking sector credit growth stays resilient this quarter", impact: "positive", tags: ["HDFCBANK", "ICICIBANK", "BANKNIFTY"], time: Date.now() - 11 * 3600e3,
    summary: "Healthy loan growth with stable asset quality supports a constructive medium-term view on private banks." },
  { headline: "Global markets cautious ahead of key central bank commentary", impact: "negative", tags: ["SENSEX", "NIFTY"], time: Date.now() - 14 * 3600e3,
    summary: "Expect elevated intraday volatility; tight stop losses are advisable until the commentary is digested." },
  { headline: "FMCG companies flag steady rural demand recovery", impact: "positive", tags: ["HINDUNILVR", "ITC"], time: Date.now() - 18 * 3600e3,
    summary: "A gradual rural recovery could support volume growth for consumer staples over coming quarters." },
  { headline: "Metal stocks under pressure as global demand outlook softens", impact: "negative", tags: ["TATASTEEL"], time: Date.now() - 22 * 3600e3,
    summary: "Weaker global cues may keep metal counters volatile; near-term traders should watch key support levels." }
];
let newsFilter = "all";
function renderNews() {
  const wrap = document.getElementById("newsList");
  const list = NEWS_ITEMS.filter(n => newsFilter === "all" || n.impact === newsFilter);
  const iconFor = { positive: ["up", "badge--green"], negative: ["down", "badge--red"], neutral: ["info", "badge--blue"] };
  wrap.innerHTML = list.map(n => {
    const [icon, cls] = iconFor[n.impact];
    return `
    <article class="card news-card">
      <div class="news-card__icon ${cls}">${svgIcon(icon)}</div>
      <div class="news-card__body">
        <div class="news-card__head">
          <div class="news-card__title">${n.headline}</div>
          <div class="news-card__time">${timeAgo(n.time)}</div>
        </div>
        <div class="news-card__summary"><strong>Jarvis AI summary:</strong> ${n.summary}</div>
        <div class="news-card__tags">${n.tags.map(t => `<span class="tag">${t}</span>`).join("")}<span class="badge ${cls}">${n.impact}</span></div>
      </div>
    </article>`;
  }).join("");
}

/* ============================================================
   13. JARVIS AI CHAT  (Gemini-powered, with local fallback)
   ============================================================ */
function langPick({ english, hindi, hinglish }) {
  const l = STATE.settings.language;
  if (l === "english") return english;
  if (l === "hindi") return hindi;
  return hinglish;
}

const SUGGESTIONS = [
  "NIFTY ka kya haal hai?",
  "Aaj ka P/L batao",
  "Risk level kaisa hai?",
  "Koi achha stock suggest karo",
  "Latest news sunao"
];

function renderSuggestions() {
  const wrap = document.getElementById("jarvisSuggestions");
  wrap.innerHTML = SUGGESTIONS.map(s => `<button class="suggestion-chip">${s}</button>`).join("");
  wrap.querySelectorAll(".suggestion-chip").forEach(chip => {
    chip.addEventListener("click", () => { document.getElementById("jarvisInput").value = chip.textContent; sendJarvisMessage(); });
  });
}

function renderChat() {
  const chat = document.getElementById("jarvisChat");
  if (!STATE.chat.length) {
    STATE.chat.push({ role: "ai", text: langPick({
      english: "Hi! I'm Jarvis, your AI trading co-pilot. Ask me about NIFTY, your portfolio, risk, or today's news.",
      hindi: "नमस्ते! मैं जार्विस हूं, आपका AI ट्रेडिंग सहायक। NIFTY, पोर्टफोलियो, रिस्क या आज की खबरों के बारे में पूछें।",
      hinglish: "Hi! Main Jarvis hoon, aapka AI trading co-pilot. NIFTY, portfolio, risk ya aaj ki news ke baare mein pooch sakte ho."
    }), time: Date.now() });
  }
  chat.innerHTML = STATE.chat.map(m => `
    <div class="msg msg--${m.role}">
      ${m.role === "ai" ? '<div class="msg__avatar mini-orb"></div>' : '<div class="msg__avatar">You</div>'}
      <div>
        <div class="msg__bubble">${escapeHtml(m.text)}</div>
        <div class="msg__time">${new Date(m.time).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</div>
      </div>
    </div>
  `).join("");
  chat.scrollTop = chat.scrollHeight;
}
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- Local rule-based fallback (used when no Gemini key is set, or on API error) ---------- */
function generateJarvisReplyLocal(raw) {
  const text = raw.toLowerCase();
  const has = (...words) => words.some(w => text.includes(w));

  if (has("hi", "hello", "hey", "namaste", "namaskar")) {
    return langPick({
      english: "Hello! How can I help with your trading today?",
      hindi: "नमस्ते! आज मैं आपकी ट्रेडिंग में कैसे मदद कर सकता हूं?",
      hinglish: "Namaste! Aaj trading mein kaise madad karu?"
    });
  }
  if (has("thank")) {
    return langPick({ english: "Anytime! Happy to help.", hindi: "कोई बात नहीं, खुशी हुई मदद करके।", hinglish: "Koi baat nahi! Hamesha yahin hoon madad ke liye." });
  }
  if (has("who are you", "what can you do", "kya kar sakte")) {
    return langPick({
      english: "I'm Jarvis — I track indices, monitor your open trades, summarize news and give risk-based recommendations.",
      hindi: "मैं जार्विस हूं — मैं इंडेक्स ट्रैक करता हूं, आपके ट्रेड्स मॉनिटर करता हूं, न्यूज़ का सार देता हूं और रिस्क के हिसाब से सुझाव देता हूं।",
      hinglish: "Main Jarvis hoon — indices track karta hoon, aapke open trades monitor karta hoon, news summarize karta hoon aur risk ke hisaab se recommendation deta hoon."
    });
  }
  if (has("banknifty", "bank nifty")) {
    const q = MARKET.indices.BANKNIFTY, chg = pct(q.price, q.prevClose);
    return langPick({
      english: `BANKNIFTY is at ${fmtNum(q.price)}, ${fmtPct(chg)} today.`,
      hindi: `BANKNIFTY अभी ${fmtNum(q.price)} पर है, आज ${fmtPct(chg)}.`,
      hinglish: `BANKNIFTY abhi ${fmtNum(q.price)} pe hai, aaj ${fmtPct(chg)} chal raha hai.`
    });
  }
  if (has("sensex")) {
    const q = MARKET.indices.SENSEX, chg = pct(q.price, q.prevClose);
    return langPick({
      english: `SENSEX is trading at ${fmtNum(q.price)}, ${fmtPct(chg)} today.`,
      hindi: `SENSEX अभी ${fmtNum(q.price)} पर ट्रेड कर रहा है, आज ${fmtPct(chg)}.`,
      hinglish: `SENSEX abhi ${fmtNum(q.price)} pe trade kar raha hai, aaj ka change ${fmtPct(chg)} hai.`
    });
  }
  if (has("nifty")) {
    const q = MARKET.indices.NIFTY, chg = pct(q.price, q.prevClose);
    const [moodText] = moodLabel(marketMoodValue());
    return langPick({
      english: `NIFTY is at ${fmtNum(q.price)} (${fmtPct(chg)}). Overall market mood looks ${moodText.toLowerCase()}.`,
      hindi: `NIFTY अभी ${fmtNum(q.price)} (${fmtPct(chg)}) पर है। मार्केट का मूड ${moodText} जैसा लग रहा है।`,
      hinglish: `NIFTY abhi ${fmtNum(q.price)} pe hai (${fmtPct(chg)}). Overall market mood ${moodText.toLowerCase()} lag raha hai.`
    });
  }
  const stockHit = Object.keys(STOCK_SEED).find(s => text.includes(s.toLowerCase()));
  if (stockHit) {
    const q = getQuote(stockHit), chg = pct(q.price, q.prevClose);
    return langPick({
      english: `${stockHit} is at ${fmtNum(q.price)}, ${fmtPct(chg)} today. ${chg >= 0 ? "Momentum looks positive." : "Showing some weakness, trade carefully."}`,
      hindi: `${stockHit} अभी ${fmtNum(q.price)} पर है, आज ${fmtPct(chg)}. ${chg >= 0 ? "मोमेंटम अच्छा लग रहा है।" : "थोड़ी कमजोरी दिख रही है, सावधानी से ट्रेड करें।"}`,
      hinglish: `${stockHit} abhi ${fmtNum(q.price)} pe hai, aaj ${fmtPct(chg)}. ${chg >= 0 ? "Momentum positive lag raha hai." : "Thodi weakness dikh rahi hai, careful rehna."}`
    });
  }
  if (has("portfolio", "profit", "loss", "p&l", "pnl", "p/l")) {
    const { total, openCount } = computeTodayPnl();
    return langPick({
      english: `Your P/L today is ${fmtMoney(total)} across ${openCount} open trade(s).`,
      hindi: `आज आपका P/L ${fmtMoney(total)} है, ${openCount} ओपन ट्रेड्स में।`,
      hinglish: `Aaj ka P/L ${fmtMoney(total)} hai, ${openCount} open trades ke saath.`
    });
  }
  if (has("risk")) {
    const [riskText] = riskLabel(riskValue());
    return langPick({
      english: `Your current risk level is ${riskText}, based on your ${STATE.settings.risk} preference and open positions.`,
      hindi: `आपका मौजूदा रिस्क लेवल ${riskText} है, आपकी ${STATE.settings.risk} प्राथमिकता के आधार पर।`,
      hinglish: `Aapka current risk level ${riskText} hai, ${STATE.settings.risk} preference aur open positions ke hisaab se.`
    });
  }
  if (has("news")) {
    const n = NEWS_ITEMS[0];
    return langPick({
      english: `Top headline: "${n.headline}". ${n.summary}`,
      hindi: `टॉप हेडलाइन: "${n.headline}". ${n.summary}`,
      hinglish: `Top headline: "${n.headline}". ${n.summary}`
    });
  }
  if (has("goal")) {
    const { total } = computeTodayPnl();
    const remain = Math.max(0, STATE.goal.target - Math.max(0, total));
    return langPick({
      english: `You're at ${fmtMoney(Math.max(0, total))} of your ${fmtMoney(STATE.goal.target)} goal. ${fmtMoney(remain)} to go.`,
      hindi: `आप अपने ${fmtMoney(STATE.goal.target)} लक्ष्य में से ${fmtMoney(Math.max(0, total))} तक पहुंच चुके हैं।`,
      hinglish: `Aap apne ${fmtMoney(STATE.goal.target)} goal mein se ${fmtMoney(Math.max(0, total))} tak pahunch chuke ho. ${fmtMoney(remain)} aur baaki hai.`
    });
  }
  if (has("buy", "suggest", "recommend", "trade karu")) {
    const rec = lastRecommendation || generateRecommendation();
    return langPick({
      english: `${rec.text} My confidence on this view is around ${rec.confidence}%.`,
      hindi: `${rec.text} इस पर मेरा भरोसा लगभग ${rec.confidence}% है।`,
      hinglish: `${rec.text} Is view pe mera confidence lagbhag ${rec.confidence}% hai.`
    });
  }
  const fallback = langPick({
    english: [
      "I can help with index prices, your portfolio, risk levels, or news. What would you like to know?",
      "Not sure I follow — try asking about NIFTY, a stock symbol, or your today's P/L."
    ],
    hindi: [
      "मैं इंडेक्स प्राइस, पोर्टफोलियो, रिस्क या न्यूज़ में मदद कर सकता हूं। आप क्या जानना चाहेंगे?",
      "समझ नहीं आया — NIFTY, किसी स्टॉक या आज के P/L के बारे में पूछ कर देखें।"
    ],
    hinglish: [
      "Main index prices, portfolio, risk ya news mein help kar sakta hoon. Kya jaanna chahoge?",
      "Samajh nahi aaya — NIFTY, kisi stock symbol, ya aaj ke P/L ke baare mein pooch ke dekho."
    ]
  });
  return fallback[Math.floor(Math.random() * fallback.length)];
}

/* ---------- Gemini API integration ----------
   The API key is entered by the user in Settings → AI Assistant, and stored
   only in this browser's localStorage (STATE.settings.geminiApiKey). It is
   sent directly from the browser to Google's Gemini endpoint - never to any
   server of ours, since there is no backend here.
*/
function buildJarvisContext() {
  const { total, openCount } = computeTodayPnl();
  const [moodText] = moodLabel(marketMoodValue());
  const [riskText] = riskLabel(riskValue());
  const indices = Object.keys(INDEX_SEED).map(sym => {
    const q = MARKET.indices[sym];
    return `${sym}: ${fmtNum(q.price)} (${fmtPct(pct(q.price, q.prevClose))})`;
  }).join(", ");
  const watch = STATE.watchlist.map(sym => {
    const q = getQuote(sym);
    return q ? `${sym}: ${fmtNum(q.price)} (${fmtPct(pct(q.price, q.prevClose))})` : sym;
  }).join(", ");
  const openTrades = STATE.trades.length
    ? STATE.trades.map(t => `${t.symbol} ${t.type} entry ${fmtNum(t.entry)} current ${fmtNum(t.current)} target ${fmtNum(t.target)} stop ${fmtNum(t.stop)}`).join("; ")
    : "none";
  const topNews = NEWS_ITEMS.slice(0, 3).map(n => `${n.headline} (${n.impact})`).join("; ");

  return `You are "Jarvis", the in-app AI trading co-pilot for a simulated Indian stock market app called TradePilot AI.
This is a SIMULATED/practice environment — all prices are randomly generated, not real market data, and no real money or real orders are involved.
Reply in ${STATE.settings.language === "english" ? "English" : STATE.settings.language === "hindi" ? "Hindi" : "Hinglish (Hindi+English mix, Latin script)"}.
Keep replies short and conversational (2-4 sentences), friendly, and focused on the user's question.
You may mention risk levels and general market commentary, but always keep in mind this is a simulation, not real financial advice.

Current app snapshot:
- Indices: ${indices}
- Watchlist: ${watch}
- Today's P/L: ${fmtMoney(total)} across ${openCount} open trade(s)
- Market mood: ${moodText}, Risk level: ${riskText} (user risk preference: ${STATE.settings.risk})
- Open trades: ${openTrades}
- Top news: ${topNews}
- Daily goal: ${fmtMoney(STATE.goal.target)}`;
}

async function callGemini(userMessage) {
  const apiKey = (STATE.settings.geminiApiKey || "").trim();
  if (!apiKey) {
    throw new Error("NO_KEY");
  }
  const model = STATE.settings.geminiModel || "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const body = {
    system_instruction: { parts: [{ text: buildJarvisContext() }] },
    contents: [{ role: "user", parts: [{ text: userMessage }] }],
    generationConfig: { temperature: 0.8, maxOutputTokens: 300 }
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);

  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal
    });
  } catch (networkErr) {
    clearTimeout(timeoutId);
    throw new Error("NETWORK");
  }
  clearTimeout(timeoutId);

  if (!res.ok) {
    let detail = "";
    try { const errJson = await res.json(); detail = errJson?.error?.message || ""; } catch (e) { /* ignore */ }
    if (res.status === 400 || res.status === 403) throw new Error("BAD_KEY: " + detail);
    if (res.status === 429) throw new Error("RATE_LIMIT");
    throw new Error("API_ERROR: " + detail);
  }

  let data;
  try { data = await res.json(); } catch (e) { throw new Error("PARSE_ERROR"); }

  const candidate = data?.candidates?.[0];
  const parts = candidate?.content?.parts;
  const text = Array.isArray(parts) ? parts.map(p => p.text || "").join("").trim() : "";

  if (!text) {
    throw new Error("EMPTY_RESPONSE");
  }
  return text;
}

async function generateJarvisReply(raw) {
  const apiKey = (STATE.settings.geminiApiKey || "").trim();
  if (!apiKey) {
    return generateJarvisReplyLocal(raw);
  }
  try {
    const reply = await callGemini(raw);
    return reply;
  } catch (err) {
    const msg = String(err && err.message || err);
    console.warn("Gemini call failed, falling back to local engine:", msg);
    if (msg.startsWith("BAD_KEY")) {
      toast("Gemini API key issue", "Check your key in Settings → AI Assistant.", "warning", 5000);
    } else if (msg === "RATE_LIMIT") {
      toast("Gemini rate limit", "Too many requests — try again shortly.", "warning", 4000);
    } else if (msg === "NETWORK") {
      toast("Network issue", "Couldn't reach Gemini — check your internet connection.", "warning", 4000);
    } else if (msg === "EMPTY_RESPONSE") {
      toast("No response from Gemini", "Falling back to offline reply.", "info", 3000);
    }
    return generateJarvisReplyLocal(raw);
  }
}

let typingEl = null;
function showTyping() {
  const chat = document.getElementById("jarvisChat");
  typingEl = document.createElement("div");
  typingEl.className = "msg msg--ai";
  typingEl.innerHTML = `<div class="msg__avatar mini-orb"></div><div class="msg__bubble"><span class="typing-dots"><span></span><span></span><span></span></span></div>`;
  chat.appendChild(typingEl);
  chat.scrollTop = chat.scrollHeight;
}
function hideTyping() { typingEl?.remove(); typingEl = null; }

let jarvisBusy = false;
async function sendJarvisMessage() {
  if (jarvisBusy) return;
  const input = document.getElementById("jarvisInput");
  const text = input.value.trim();
  if (!text) return;
  jarvisBusy = true;
  const sendBtn = document.getElementById("sendBtn");
  if (sendBtn) sendBtn.disabled = true;

  STATE.chat.push({ role: "user", text, time: Date.now() });
  input.value = "";
  renderChat();
  saveState();
  showTyping();

  try {
    const reply = await generateJarvisReply(text);
    hideTyping();
    STATE.chat.push({ role: "ai", text: reply, time: Date.now() });
    renderChat();
    saveState();
    speak(reply);
  } catch (e) {
    console.error("Unexpected Jarvis error", e);
    hideTyping();
    const fallbackText = langPick({
      english: "Sorry, something went wrong on my end. Please try again.",
      hindi: "माफ़ कीजिए, कुछ गड़बड़ हो गई। कृपया दोबारा कोशिश करें।",
      hinglish: "Sorry, kuch gadbad ho gayi. Please dobara try karo."
    });
    STATE.chat.push({ role: "ai", text: fallbackText, time: Date.now() });
    renderChat();
    saveState();
  } finally {
    jarvisBusy = false;
    if (sendBtn) sendBtn.disabled = false;
  }
}

/* ---------- Speech Synthesis ---------- */
let voicesCache = [];
function loadVoices() { voicesCache = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
if (window.speechSynthesis) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}
function speak(text) {
  if (!STATE.settings.voice || !window.speechSynthesis) return;
  try {
    speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/[₹%]/g, ""));
    const wantHindi = STATE.settings.language !== "english";
    const voice = voicesCache.find(v => wantHindi ? v.lang?.startsWith("hi") : v.lang?.startsWith("en"))
      || voicesCache.find(v => v.lang?.startsWith("en")) || voicesCache[0];
    if (voice) utter.voice = voice;
    utter.rate = 1; utter.pitch = 1;
    speechSynthesis.speak(utter);
  } catch (e) { console.warn("Speech synthesis failed", e); }
}

/* ---------- Speech Recognition (mic input) ---------- */
let recognition = null;
let isListening = false;
let micStartTimeout = null;

function isSecureContextForMic() {
  return window.isSecureContext || location.hostname === "localhost" || location.hostname === "127.0.0.1";
}

function setupSpeechRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const micBtn = document.getElementById("micBtn");
  if (!micBtn) return;

  if (!SR) {
    micBtn.classList.add("mic-btn--unsupported");
    micBtn.addEventListener("click", () => {
      toast(
        "Voice input unavailable",
        "This browser doesn't support speech recognition. On mobile, try Chrome for Android — iOS Safari/Chrome don't support it yet. You can still type your message.",
        "warning",
        5500
      );
    });
    return;
  }

  if (!isSecureContextForMic()) {
    micBtn.addEventListener("click", () => {
      toast("Mic needs HTTPS", "Voice input only works when the app is served over HTTPS (or localhost).", "warning", 5000);
    });
    return;
  }

  recognition = new SR();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  micBtn.addEventListener("click", () => {
    if (isListening) {
      recognition.stop();
      return;
    }
    recognition.lang = STATE.settings.language === "hindi" ? "hi-IN" : (STATE.settings.language === "hinglish" ? "hi-IN" : "en-IN");
    try {
      recognition.start();
      clearTimeout(micStartTimeout);
      micStartTimeout = setTimeout(() => {
        if (isListening) { try { recognition.stop(); } catch (e) {} }
      }, 12000);
    } catch (e) {
      console.warn("Mic start failed", e);
    }
  });

  recognition.onstart = () => {
    isListening = true;
    micBtn.classList.add("is-listening");
  };
  recognition.onend = () => {
    isListening = false;
    micBtn.classList.remove("is-listening");
    clearTimeout(micStartTimeout);
  };
  recognition.onerror = (e) => {
    isListening = false;
    micBtn.classList.remove("is-listening");
    clearTimeout(micStartTimeout);
    if (e.error === "not-allowed" || e.error === "service-not-allowed") {
      toast("Microphone permission blocked", "Please allow microphone access for this site in your browser settings, then try again.", "error", 5500);
    } else if (e.error === "no-speech") {
      toast("Didn't catch that", "No speech detected — try again.", "info", 2500);
    } else if (e.error === "network") {
      toast("Voice network issue", "Speech recognition needs an internet connection.", "warning", 3500);
    } else if (e.error !== "aborted") {
      toast("Voice input error", e.error, "error", 3000);
    }
  };
  recognition.onresult = (e) => {
    const result = e.results[e.results.length - 1];
    const transcript = result[0].transcript;
    const input = document.getElementById("jarvisInput");
    input.value = transcript;
    if (result.isFinal) {
      sendJarvisMessage();
    }
  };
}

/* ============================================================
   14. SETTINGS
   ============================================================ */
function applyTheme() { document.body.dataset.theme = STATE.settings.theme; }
function maskKey(key) {
  if (!key) return "";
  if (key.length <= 8) return "•".repeat(key.length);
  return key.slice(0, 4) + "•".repeat(Math.max(4, key.length - 8)) + key.slice(-4);
}
function renderSettings() {
  document.getElementById("voiceToggle").checked = STATE.settings.voice;
  document.getElementById("notifToggle").checked = STATE.settings.notifications;
  setSegmentActive("themeSegment", STATE.settings.theme);
  setSegmentActive("languageSegment", STATE.settings.language);
  setSegmentActive("riskSegment", STATE.settings.risk);

  const keyInput = document.getElementById("geminiApiKeyInput");
  const statusEl = document.getElementById("geminiStatus");
  if (keyInput) {
    if (document.activeElement !== keyInput) keyInput.value = STATE.settings.geminiApiKey || "";
  }
  if (statusEl) {
    if (STATE.settings.geminiApiKey) {
      statusEl.innerHTML = `<span class="badge badge--green">Connected</span> <span class="mono" style="font-size:11.5px; color:var(--text-faint);">${maskKey(STATE.settings.geminiApiKey)}</span>`;
    } else {
      statusEl.innerHTML = `<span class="badge badge--amber">Not set — Jarvis is using offline replies</span>`;
    }
  }
  const modelSelect = document.getElementById("geminiModelSelect");
  if (modelSelect) modelSelect.value = STATE.settings.geminiModel || "gemini-2.0-flash";
}
function setSegmentActive(id, value) {
  document.querySelectorAll(`#${id} button`).forEach(b => b.classList.toggle("is-active", b.dataset.value === value));
}

/* ============================================================
   15. EVENT WIRING
   ============================================================ */
function wireEvents() {
  document.getElementById("mobileMenuBtn").addEventListener("click", openMobileSidebar);
  const backdrop = document.createElement("div");
  backdrop.className = "sidebar-backdrop";
  document.body.appendChild(backdrop);
  backdrop.addEventListener("click", closeMobileSidebar);

  document.getElementById("themeQuickToggle").addEventListener("click", () => {
    STATE.settings.theme = STATE.settings.theme === "dark" ? "light" : "dark";
    applyTheme(); renderSettings(); saveState();
  });

  document.getElementById("floatingAiBtn").addEventListener("click", () => navigateTo("jarvis"));
  document.getElementById("sidebarAiBtn").addEventListener("click", () => navigateTo("jarvis"));

  document.getElementById("notifBtn").addEventListener("click", () => {
    document.getElementById("notifDot").hidden = true;
    navigateTo("monitoring");
  });

  const openTradeModalPrefilled = (prefill) => {
    document.getElementById("tradeForm").reset();
    setSegmentActive("tradeTypeSegment", "stock");
    if (prefill) {
      document.getElementById("tradeSymbol").value = prefill.symbol || "";
      document.getElementById("tradeEntry").value = prefill.entry || "";
      document.getElementById("tradeTarget").value = prefill.target || "";
      document.getElementById("tradeStop").value = prefill.stop || "";
    }
    openModal("tradeModalOverlay");
  };
  document.getElementById("buyMonitorBtn").addEventListener("click", () => openTradeModalPrefilled());
  document.getElementById("aiRecMonitorBtn").addEventListener("click", () => {
    const rec = lastRecommendation || generateRecommendation();
    const q = getQuote(rec.suggestedSymbol) || (ensureStock(rec.suggestedSymbol), getQuote(rec.suggestedSymbol));
    openTradeModalPrefilled({ symbol: rec.suggestedSymbol, entry: q.price.toFixed(2), target: (q.price * 1.02).toFixed(2), stop: (q.price * 0.99).toFixed(2) });
  });
  document.getElementById("aiRecAskBtn").addEventListener("click", () => {
    navigateTo("jarvis");
    setTimeout(() => { document.getElementById("jarvisInput").value = "Yeh recommendation kyu diya?"; sendJarvisMessage(); }, 300);
  });
  document.getElementById("addTradeBtn").addEventListener("click", () => openTradeModalPrefilled());
  document.getElementById("addTradeEmptyBtn").addEventListener("click", () => openTradeModalPrefilled());
  document.getElementById("closeTradeModal").addEventListener("click", () => closeModal("tradeModalOverlay"));

  document.getElementById("tradeTypeSegment").addEventListener("click", (e) => {
    const btn = e.target.closest("button"); if (!btn) return;
    setSegmentActive("tradeTypeSegment", btn.dataset.value);
  });

  document.getElementById("tradeForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const type = document.querySelector("#tradeTypeSegment .is-active").dataset.value;
    addTrade({
      symbol: document.getElementById("tradeSymbol").value.trim(),
      type,
      entry: parseFloat(document.getElementById("tradeEntry").value),
      qty: parseInt(document.getElementById("tradeQty").value, 10),
      target: parseFloat(document.getElementById("tradeTarget").value),
      stop: parseFloat(document.getElementById("tradeStop").value)
    });
    closeModal("tradeModalOverlay");
  });

  document.getElementById("addWatchBtn").addEventListener("click", () => { document.getElementById("watchForm").reset(); openModal("watchModalOverlay"); });
  document.getElementById("closeWatchModal").addEventListener("click", () => closeModal("watchModalOverlay"));
  document.getElementById("watchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const sym = document.getElementById("watchSymbol").value.trim().toUpperCase();
    if (!sym) return;
    if (STATE.watchlist.includes(sym)) { toast("Already in watchlist", sym, "info"); closeModal("watchModalOverlay"); return; }
    ensureStock(sym);
    STATE.watchlist.push(sym);
    saveState(); renderWatchlist(); renderTicker();
    toast("Added to watchlist", sym, "success");
    closeModal("watchModalOverlay");
  });

  document.getElementById("editGoalBtn").addEventListener("click", () => {
    document.getElementById("goalInput").value = STATE.goal.target;
    openModal("goalModalOverlay");
  });
  document.getElementById("closeGoalModal").addEventListener("click", () => closeModal("goalModalOverlay"));
  document.getElementById("goalForm").addEventListener("submit", (e) => {
    e.preventDefault();
    STATE.goal.target = parseFloat(document.getElementById("goalInput").value) || STATE.goal.target;
    saveState(); renderDashboardStats(); closeModal("goalModalOverlay");
    toast("Goal updated", fmtMoney(STATE.goal.target), "success");
  });

  document.getElementById("monitorTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".tab"); if (!btn) return;
    document.querySelectorAll("#monitorTabs .tab").forEach(t => t.classList.remove("is-active"));
    btn.classList.add("is-active");
    monitorFilter = btn.dataset.filter;
    renderMonitoring();
  });

  document.getElementById("portfolioTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".tab"); if (!btn) return;
    document.querySelectorAll("#portfolioTabs .tab").forEach(t => t.classList.remove("is-active"));
    btn.classList.add("is-active");
    portfolioFilter = btn.dataset.filter;
    renderPortfolio();
  });

  document.getElementById("newsTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".tab"); if (!btn) return;
    document.querySelectorAll("#newsTabs .tab").forEach(t => t.classList.remove("is-active"));
    btn.classList.add("is-active");
    newsFilter = btn.dataset.filter;
    renderNews();
  });

  document.getElementById("jarvisForm").addEventListener("submit", (e) => { e.preventDefault(); sendJarvisMessage(); });
  document.getElementById("clearChatBtn").addEventListener("click", () => {
    if (!confirm("Clear entire chat history?")) return;
    STATE.chat = []; saveState(); renderChat();
  });
  document.getElementById("jarvisMuteBtn").addEventListener("click", () => {
    STATE.settings.voice = !STATE.settings.voice;
    saveState(); renderSettings();
    document.getElementById("jarvisMuteBtn").classList.toggle("is-listening", false);
    toast(STATE.settings.voice ? "Voice output on" : "Voice output off", "", "info", 2000);
    if (window.speechSynthesis) speechSynthesis.cancel();
  });

  document.getElementById("voiceToggle").addEventListener("change", (e) => { STATE.settings.voice = e.target.checked; saveState(); });
  document.getElementById("notifToggle").addEventListener("change", (e) => { STATE.settings.notifications = e.target.checked; saveState(); });
  document.getElementById("testVoiceBtn").addEventListener("click", () => {
    speak(langPick({ english: "This is how I sound. Ready to help with your trades!", hindi: "मैं ऐसे बोलता हूं। ट्रेडिंग में मदद के लिए तैयार हूं!", hinglish: "Main aise bolta hoon. Trading mein madad ke liye taiyaar hoon!" }));
  });
  document.getElementById("enableBrowserNotifBtn").addEventListener("click", async () => {
    if (!window.Notification) { toast("Not supported", "Browser notifications aren't available here.", "warning"); return; }
    const perm = await Notification.requestPermission();
    toast(perm === "granted" ? "Notifications enabled" : "Permission denied", "", perm === "granted" ? "success" : "warning");
  });
  document.getElementById("themeSegment").addEventListener("click", (e) => {
    const btn = e.target.closest("button"); if (!btn) return;
    STATE.settings.theme = btn.dataset.value; applyTheme(); setSegmentActive("themeSegment", btn.dataset.value); saveState();
  });
  document.getElementById("languageSegment").addEventListener("click", (e) => {
    const btn = e.target.closest("button"); if (!btn) return;
    STATE.settings.language = btn.dataset.value; setSegmentActive("languageSegment", btn.dataset.value); saveState();
    toast("Language updated", btn.dataset.value, "info", 2000);
  });
  document.getElementById("riskSegment").addEventListener("click", (e) => {
    const btn = e.target.closest("button"); if (!btn) return;
    STATE.settings.risk = btn.dataset.value; setSegmentActive("riskSegment", btn.dataset.value); saveState();
    renderDashboardStats();
  });
  document.getElementById("exportDataBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(STATE, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "tradepilot-data.json"; a.click();
    URL.revokeObjectURL(url);
    toast("Data exported", "tradepilot-data.json downloaded", "success");
  });
  document.getElementById("resetDataBtn").addEventListener("click", () => {
    if (!confirm("This will erase all local TradePilot AI data. Continue?")) return;
    localStorage.removeItem(STORAGE_KEY);
    STATE = structuredClone(DEFAULT_STATE);
    saveState();
    applyTheme(); renderAll();
    toast("App reset", "All local data cleared", "success");
  });

  const geminiForm = document.getElementById("geminiForm");
  if (geminiForm) {
    geminiForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = document.getElementById("geminiApiKeyInput").value.trim();
      STATE.settings.geminiApiKey = val;
      saveState();
      renderSettings();
      toast(val ? "Gemini API key saved" : "Gemini API key cleared", val ? "Jarvis will now use Gemini for replies." : "Jarvis will use offline replies.", "success");
    });
  }
  const geminiModelSelect = document.getElementById("geminiModelSelect");
  if (geminiModelSelect) {
    geminiModelSelect.addEventListener("change", (e) => {
      STATE.settings.geminiModel = e.target.value;
      saveState();
    });
  }
  const clearGeminiKeyBtn = document.getElementById("clearGeminiKeyBtn");
  if (clearGeminiKeyBtn) {
    clearGeminiKeyBtn.addEventListener("click", () => {
      STATE.settings.geminiApiKey = "";
      document.getElementById("geminiApiKeyInput").value = "";
      saveState(); renderSettings();
      toast("Gemini API key removed", "Jarvis will use offline replies.", "info");
    });
  }
  const toggleGeminiKeyVisibility = document.getElementById("toggleGeminiKeyVisibility");
  if (toggleGeminiKeyVisibility) {
    toggleGeminiKeyVisibility.addEventListener("click", () => {
      const input = document.getElementById("geminiApiKeyInput");
      input.type = input.type === "password" ? "text" : "password";
      toggleGeminiKeyVisibility.textContent = input.type === "password" ? "Show" : "Hide";
    });
  }
}

/* ============================================================
   16. MAIN LOOP + BOOT
   ============================================================ */
function renderAll() {
  renderDashboard();
  renderMonitoring();
  renderPortfolio();
  renderNews();
  renderChat();
  renderSuggestions();
  renderSettings();
  renderTicker();
}

function startEngineLoop() {
  setInterval(() => {
    tickMarket();
    renderTicker();
    if (currentView === "dashboard") { renderIndexCards(); renderDashboardStats(); renderWatchlist(); }
    if (currentView === "monitoring") renderMonitoring();
    checkTradeAlerts();
  }, 2500);

  setInterval(() => { if (currentView === "dashboard") { generateRecommendation(); renderRecommendation(); } }, 25000);
}

function boot() {
  try {
    seedMarket();
    renderNav();
    applyTheme();
    setupModalDismiss();
    wireEvents();
    setupSpeechRecognition();
    renderAll();
    navigateTo("dashboard");
    startEngineLoop();
  } catch (e) {
    console.error("Boot error", e);
    const loader = document.getElementById("bootLoader");
    if (loader) {
      const sub = document.getElementById("bootSubText");
      if (sub) sub.textContent = "Something went wrong starting the app. Please refresh.";
    }
  }

  const bar = document.getElementById("bootBarFill");
  const subText = document.getElementById("bootSubText");
  const steps = ["Connecting to markets…", "Syncing indices…", "Waking up Jarvis…", "Almost ready…"];
  let i = 0;
  const stepTimer = setInterval(() => {
    i++;
    if (bar) bar.style.width = Math.min(100, (i / steps.length) * 100) + "%";
    if (steps[i] && subText) subText.textContent = steps[i];
    if (i >= steps.length) {
      clearInterval(stepTimer);
      setTimeout(() => document.getElementById("bootLoader")?.classList.add("is-hidden"), 300);
    }
  }, 380);
}

window.addEventListener("error", (e) => {
  console.error("Uncaught error:", e.error || e.message);
});
window.addEventListener("unhandledrejection", (e) => {
  console.error("Unhandled promise rejection:", e.reason);
});

document.addEventListener("DOMContentLoaded", boot);
const TWELVE_DATA_SYMBOL_MAP = {
  NIFTY: { symbol: "NIFTY", exchange: "NSE" },
  BANKNIFTY: { symbol: "NIFTYBANK", exchange: "NSE" },
  SENSEX: { symbol: "SENSEX", exchange: "BSE" }
};
function twelveDataSymbolFor(sym) {
  return TWELVE_DATA_SYMBOL_MAP[sym] || { symbol: sym, exchange: "NSE" };
}

let liveFetchInFlight = false;
async function fetchLiveQuotes() {
  const apiKey = (STATE.settings.liveDataApiKey || "f2df8540faa3487b988b22176928af42").trim();
  if (!apiKey || !STATE.settings.useLiveData || liveFetchInFlight) return;

  const symbols = Array.from(new Set([
    ...Object.keys(INDEX_SEED), ...STATE.watchlist, ...STATE.trades.map(t => t.symbol)
  ])).slice(0, 30); // keep within free-tier credit limits

  const byExchange = {};
  symbols.forEach(orig => {
    const m = twelveDataSymbolFor(orig);
    (byExchange[m.exchange] ||= []).push({ orig, symbol: m.symbol });
  });

  liveFetchInFlight = true;
  try {
    for (const exchange of Object.keys(byExchange)) {
      const group = byExchange[exchange];
      const symParam = group.map(g => g.symbol).join(",");
      const url = `https://api.twelvedata.com/quote?symbol=${encodeURIComponent(symParam)}&exchange=${exchange}&apikey=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();

      group.forEach(g => {
        const entry = group.length === 1 ? data : data[g.symbol];
        if (!entry || entry.code || entry.status === "error") return;
        const close = parseFloat(entry.close);
        const prevClose = parseFloat(entry.previous_close);
        if (!isFinite(close)) return;
        const bucket = MARKET.indices[g.orig] ? MARKET.indices : MARKET.stocks;
        if (!bucket[g.orig]) bucket[g.orig] = { price: close, prevClose: prevClose || close, history: Array(24).fill(close) };
        bucket[g.orig].price = close;
        if (isFinite(prevClose)) bucket[g.orig].prevClose = prevClose;
        bucket[g.orig].history.push(close);
        if (bucket[g.orig].history.length > 30) bucket[g.orig].history.shift();
      });
    }
  } catch (e) {
    console.warn("Live data fetch failed, using simulated prices meanwhile:", e);
    toast("Live data issue", "Couldn't reach Twelve Data — showing simulated prices for now.", "warning", 4000);
  } finally {
    liveFetchInFlight = false;
  }
}
fetchLiveQuotes(); // initial pull
setInterval(fetchLiveQuotes, 60000); // every 60s — free plan is 8 credits/min, 800/day