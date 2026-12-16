// DIFFERENCE DISTRICT — game controller.
// First screen is the game itself: one-line title, big remaining counter,
// twin pictures filling the screen; modes and districts live below.
import { DISTRICTS, TRICKS, MODES, ACHIEVEMENTS, BIOMES, CONDITIONS,
  TOTAL_BOARDS, BOARDS_PER_DISTRICT } from "./data.js";
import { makeBoard, visibleLeft, boardLabel } from "./board.js";
import { paintScene } from "./paint.js";
import { sfx, setMuted, isMuted } from "./audio.js";

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");

const SAVE_KEY = "difference-district-v1";
const blankSave = () => ({
  stats: { found: 0, boards: 0, perfect: 0, fast: 0, streak: 0, districts: 0,
    stars: 0, hints: 0, versus: 0, daily: 0, score: 0, tricks: 0,
    modes: 0, weather: 0, grand: 0, atlas: 0 },
  districtSet: [], trickSet: [], modeSet: [], weatherSet: [],
  unlocked: [], cleared: {}, best: {},
});
let save = blankSave();
try {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw) {
    const loaded = JSON.parse(raw);
    save = { ...blankSave(), ...loaded,
      stats: { ...blankSave().stats, ...(loaded.stats || {}) } };
  }
} catch { /* private mode: play without saving */ }
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {} };

const state = {
  mode: MODES[0],
  district: 0,
  boardIndex: 0,
  board: null,
  found: 0,
  wrong: 0,
  hintsLeft: 0,
  hintsUsed: 0,
  streak: 0,
  bestStreak: 0,
  score: 0,
  lives: 0,
  secondsLeft: 0,
  startedAt: 0,
  over: false,
  turn: 1,
  duel: [0, 0],
  chain: 0,
  hintPulse: null,
  lastFindAt: 0,
};

// ---------- static chrome: counts, mode wall, tricks, achievements ----------
$("counts").innerHTML = [
  [DISTRICTS.length, "districts"], [TOTAL_BOARDS.toLocaleString("en-US"), "boards"],
  [TRICKS.length, "tricks"], [MODES.length, "modes"],
  [ACHIEVEMENTS.length, "achievements"], [CONDITIONS.length, "skies"],
].map(([n, label]) => `<b>${n}</b> ${label}`).join(" · ");
$("modesTitle").textContent = `${MODES.length} MODES — PICK YOUR HUNT`;
$("tricksTitle").textContent = `THE ${TRICKS.length} TRICKS`;

$("modes").innerHTML = MODES.map((m) =>
  `<button class="mode" data-mode="${m.id}"><span class="ic">${m.icon}</span><b>${m.name}</b>` +
  `<small>${m.blurb} · ${m.diffs} diffs${m.seconds ? ` · ${m.seconds}s` : ""}</small></button>`).join("");
$("modes").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-mode]");
  if (!btn) return;
  state.mode = MODES.find((m) => m.id === btn.dataset.mode);
  state.chain = 0;
  sfx.click();
  startBoard(state.district, state.boardIndex);
});

$("tricks").innerHTML = TRICKS.map((t) =>
  `<div><b>${t.name}</b> — ${t.hint}</div>`).join("");

function renderAchievements() {
  const on = new Set(save.unlocked);
  $("achTitle").textContent = `ACHIEVEMENTS · ${on.size}/${ACHIEVEMENTS.length}`;
  $("achievements").innerHTML = ACHIEVEMENTS.map((a) =>
    `<div class="ach ${on.has(a.id) ? "on" : ""}" title="${a.name}: ${a.text}">${on.has(a.id) ? "★" : "☆"}</div>`).join("");
  const next = ACHIEVEMENTS.find((a) => !on.has(a.id));
  $("achNext").textContent = next
    ? `Next: ${next.name} — ${next.text} (now ${Math.min(save.stats[next.stat], next.need)}/${next.need}).`
    : "Every achievement earned. The district bows to you.";
}

// Atlas strip on the first screen: every district as a numbered chip,
// coloured by its backdrop biome; click one to travel there.
function renderAtlas() {
  const biomeColor = Object.fromEntries(BIOMES.map((b) => [b.id, b.color]));
  $("atlas").innerHTML =
    `<span class="atlasLabel">${DISTRICTS.length}-DISTRICT ATLAS</span>` +
    `<span class="legend">${BIOMES.map((b) =>
      `<span style="color:${b.color}">■</span> ${b.name}`).join(" · ")}</span>` +
    `<span id="atlasDots">` + DISTRICTS.map((d, i) =>
      `<button class="atlasDot ${i === state.district ? "active" : ""}" data-atlas="${i}" ` +
      `style="--biome:${biomeColor[d.biome]}" title="${i + 1}. ${d.name} — ${d.tag}">${i + 1}</button>`
    ).join("") + `</span>`;
}
$("atlas").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-atlas]");
  if (!btn) return;
  state.district = Number(btn.dataset.atlas);
  sfx.click();
  startBoard(state.district, state.boardIndex);
});

function renderDistricts() {
  $("districts").innerHTML = DISTRICTS.map((d, i) => {
    const done = Object.keys(save.cleared).filter((k) => k.startsWith(`${i}:`)).length;
    return `<button class="district ${i === state.district ? "active" : ""}" data-d="${i}">` +
      `${i + 1}. ${d.name} <span class="done">${done ? `✓${done}/${BOARDS_PER_DISTRICT}` : ""}</span></button>`;
  }).join("");
}
$("districts").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-d]");
  if (!btn) return;
  state.district = Number(btn.dataset.d);
  sfx.click();
  startBoard(state.district, state.boardIndex);
});

$("foot").innerHTML =
  `${TOTAL_BOARDS.toLocaleString("en-US")} seeded boards across ${DISTRICTS.length} districts in ` +
  `${BIOMES.length} biomes under ${CONDITIONS.length} skies — every prop painted in code, ` +
  `every difference one of ${TRICKS.length} named tricks. Progress, stars and achievements save in your browser.`;

// ---------- board lifecycle ----------
function startBoard(district, boardIndex) {
  state.district = ((district % DISTRICTS.length) + DISTRICTS.length) % DISTRICTS.length;
  state.boardIndex = ((boardIndex % BOARDS_PER_DISTRICT) + BOARDS_PER_DISTRICT) % BOARDS_PER_DISTRICT;
  if (state.mode.id === "daily") {
    const today = new Date();
    state.district = (today.getFullYear() * 372 + (today.getMonth() + 1) * 31 + today.getDate()) % DISTRICTS.length;
    state.boardIndex = today.getDate() % BOARDS_PER_DISTRICT;
  }
  if (state.mode.id === "marathon" || state.mode.id === "atlas") {
    state.boardIndex = state.chain % BOARDS_PER_DISTRICT;
  }
  state.board = makeBoard(state.district, state.boardIndex, state.mode);
  state.found = 0;
  state.wrong = 0;
  state.hintsLeft = state.mode.hints;
  state.hintsUsed = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.lives = state.mode.lives;
  state.secondsLeft = state.mode.seconds;
  state.startedAt = performance.now();
  state.lastFindAt = state.startedAt;
  state.over = false;
  state.turn = 1;
  state.duel = [0, 0];
  state.hintPulse = null;
  document.querySelectorAll(".mode").forEach((el) =>
    el.classList.toggle("active", el.dataset.mode === state.mode.id));
  renderDistricts();
  renderAtlas();
  banner(`${boardLabel(state.board)} — ${state.board.district.tag}. Find ${state.board.diffs.length} differences!`);
  draw();
  renderHud();
}

function remaining() { return state.board.diffs.length - state.found; }

function banner(text, color) {
  const el = $("banner");
  el.textContent = text;
  el.style.color = color || "#22ff88";
}

let toastTimer = 0;
function toast(text) {
  const el = $("toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3400);
}

function checkAchievements() {
  save.stats.districts = save.districtSet.length;
  save.stats.tricks = save.trickSet.length;
  save.stats.modes = (save.modeSet || []).length;
  save.stats.weather = (save.weatherSet || []).length;
  for (const a of ACHIEVEMENTS) {
    if (!save.unlocked.includes(a.id) && save.stats[a.stat] >= a.need) {
      save.unlocked.push(a.id);
      toast(`★ Achievement unlocked: ${a.name} — ${a.text}`);
      sfx.unlock();
    }
  }
  renderAchievements();
}

// ---------- HUD ----------
function renderHud() {
  const b = state.board;
  const time = state.mode.seconds
    ? `<span class="pill ${state.secondsLeft <= 10 ? "warn" : ""}">Time <b>${Math.max(0, Math.ceil(state.secondsLeft))}s</b></span>` : "";
  const lives = state.mode.lives
    ? `<span class="pill">Lives <b>${"♥".repeat(Math.max(0, state.lives))}${"♡".repeat(state.mode.lives - Math.max(0, state.lives))}</b></span>` : "";
  const duel = state.mode.id === "versus"
    ? `<span class="pill">Player ${state.turn} to find · P1 <b>${state.duel[0]}</b> — P2 <b>${state.duel[1]}</b></span>` : "";
  const chain = ["chain", "endless", "marathon", "atlas"].includes(state.mode.id)
    ? `<span class="pill">Chain <b>${state.chain}</b></span>` : "";
  const sky = `<span class="pill">${b.condition.icon} ${b.condition.name}</span>`;
  const dots = "●".repeat(state.found) +
    `<span class="todo">${"○".repeat(remaining())}</span>`;
  $("hud").innerHTML =
    `<span class="pill remain"><b>${remaining()}</b> REMAIN</span>` +
    `<span class="pill found">Found <b>${state.found}/${b.diffs.length}</b> <span class="dots">${dots}</span></span>` +
    `<span class="pill">${b.district.name} ${b.boardIndex + 1}/${BOARDS_PER_DISTRICT}</span>` + sky +
    `<span class="pill">Score <b>${state.score.toLocaleString("en-US")}</b> · Streak <b>${state.streak}×</b></span>` +
    time + lives + duel + chain +
    `<span class="spacer"></span>` +
    `<button class="act ghost" id="hintBtn" ${state.hintsLeft <= 0 || state.over ? "disabled" : ""}>Hint (${state.hintsLeft})</button>` +
    `<button class="act ghost" id="restartBtn">↻ Restart</button>` +
    `<button class="act" id="nextBtn">Next board ➜</button>` +
    `<button class="act ghost" id="soundBtn">${isMuted() ? "♪ off" : "♪ on"}</button>`;
  $("hintBtn").onclick = useHint;
  $("restartBtn").onclick = () => startBoard(state.district, state.boardIndex);
  $("nextBtn").onclick = nextBoard;
  $("soundBtn").onclick = () => { setMuted(!isMuted()); renderHud(); };
}

function nextBoard() {
  if (state.mode.id === "marathon" || state.mode.id === "atlas") {
    state.chain = Math.min(state.chain + 1, DISTRICTS.length - 1);
    startBoard(state.chain, state.chain);
  } else if (state.boardIndex + 1 >= BOARDS_PER_DISTRICT) {
    startBoard(state.district + 1, 0);
  } else {
    startBoard(state.district, state.boardIndex + 1);
  }
}

// ---------- drawing ----------
const cvL = $("cvL"), cvR = $("cvR");
function draw() {
  const marks = state.board.diffs.filter((d) => d.found);
  paintScene(cvL.getContext("2d"), cvL.width, cvL.height, state.board, visibleLeft(state.board), marks, "A");
  paintScene(cvR.getContext("2d"), cvR.width, cvR.height, state.board, state.board.right, marks, "B");
  if (state.hintPulse && performance.now() < state.hintPulse.until) {
    for (const cv of [cvL, cvR]) {
      const ctx = cv.getContext("2d");
      const p = 1 - (state.hintPulse.until - performance.now()) / 1600;
      ctx.strokeStyle = `rgba(255,214,10,${1 - p})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(state.hintPulse.x * cv.width, state.hintPulse.y * cv.height,
        18 + p * 55, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

// ---------- interaction ----------
function tap(canvas, event) {
  if (state.over) return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  const hit = state.board.diffs.find((d) =>
    !d.found && Math.hypot(d.x - x, (d.y - y) * 0.75) <= Math.max(d.r, 0.045));
  if (hit) onFind(hit);
  else onWrong(canvas);
}

function onFind(diff) {
  diff.found = true;
  state.found++;
  const now = performance.now();
  const quick = now - state.lastFindAt < 6000;
  state.lastFindAt = now;
  state.streak = quick ? state.streak + 1 : 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const mult = Math.min(5, 1 + Math.floor(state.streak / 2));
  const points = 100 * mult + (state.mode.id === "nohint" ? 50 : 0);
  state.score += points;
  if (state.mode.id === "versus") {
    state.duel[state.turn - 1]++;
    state.turn = state.turn === 1 ? 2 : 1;
  }
  save.stats.found++;
  save.stats.score += points;
  if (!save.trickSet.includes(diff.trick)) save.trickSet.push(diff.trick);
  sfx.find(state.streak);
  banner(`✓ ${diff.trickName}! +${points} — ${remaining()} to go` +
    (state.mode.id === "versus" ? ` · Player ${state.turn}, your turn` : ""));
  draw();
  renderHud();
  checkAchievements();
  persist();
  if (remaining() === 0) finishBoard(true);
}

function onWrong(canvas) {
  state.wrong++;
  state.streak = 0;
  state.score = Math.max(0, state.score - 40);
  if (state.mode.id === "versus") state.turn = state.turn === 1 ? 2 : 1;
  if (state.mode.lives) state.lives--;
  sfx.wrong();
  const frame = canvas === cvL ? $("frameL") : $("frameR");
  frame.classList.remove("shake");
  void frame.offsetWidth;
  frame.classList.add("shake");
  banner(state.mode.lives
    ? `✗ Not a difference — ${state.lives} ${state.lives === 1 ? "life" : "lives"} left`
    : "✗ Those match. Streak reset, −40.", "#ff5d73");
  renderHud();
  if (state.mode.lives && state.lives <= 0) finishBoard(false, "Out of lives");
}

function useHint() {
  if (state.over || state.hintsLeft <= 0) return;
  const target = state.board.diffs.find((d) => !d.found);
  if (!target) return;
  state.hintsLeft--;
  state.hintsUsed++;
  state.score = Math.max(0, state.score - 150);
  state.hintPulse = { x: target.x, y: target.y, until: performance.now() + 1600 };
  sfx.hint();
  banner(`Hint: look for a “${target.trickName}” — the gold ring is pulsing there. −150`, "#ffd60a");
  renderHud();
}

function starsFor(elapsedSec) {
  let stars = 1;
  if (state.wrong === 0) stars++;
  if (state.hintsUsed === 0 && elapsedSec < state.board.diffs.length * 18) stars++;
  return Math.min(3, stars);
}

function finishBoard(won, reason = "") {
  state.over = true;
  const elapsed = (performance.now() - state.startedAt) / 1000;
  if (!won) {
    sfx.lose();
    banner(`✗ ${reason}. ${remaining()} differences stayed hidden — Restart to try this board again.`, "#ff5d73");
    renderHud();
    return;
  }
  const stars = starsFor(elapsed);
  const bonus = Math.round(Math.max(0, 600 - elapsed * 4)) + stars * 100;
  state.score += bonus;
  save.stats.score += bonus;
  save.stats.boards++;
  save.stats.stars += stars;
  if (state.wrong === 0) save.stats.perfect++;
  if (state.mode.seconds) save.stats.fast++;
  if (state.hintsUsed === 0) save.stats.hints++;
  if (state.mode.id === "versus") save.stats.versus++;
  if (state.mode.id === "daily") save.stats.daily++;
  if (state.board.diffs.length >= 12) save.stats.grand++;
  if (state.mode.id === "marathon" || state.mode.id === "atlas") save.stats.atlas++;
  if (!save.modeSet.includes(state.mode.id)) save.modeSet.push(state.mode.id);
  if (!save.weatherSet.includes(state.board.condition.id)) {
    save.weatherSet.push(state.board.condition.id);
  }
  save.stats.streak = Math.max(save.stats.streak, state.bestStreak);
  if (!save.districtSet.includes(state.district)) save.districtSet.push(state.district);
  const key = `${state.district}:${state.boardIndex}`;
  save.cleared[key] = Math.max(save.cleared[key] || 0, stars);
  save.best[key] = Math.max(save.best[key] || 0, state.score);
  if (state.mode.id === "chain" || state.mode.id === "endless") state.chain++;
  sfx.win();
  let extra = "";
  if (state.mode.id === "versus") {
    extra = state.duel[0] === state.duel[1]
      ? " Duel tied!" : ` Player ${state.duel[0] > state.duel[1] ? 1 : 2} wins the duel ${state.duel[0]}–${state.duel[1]}!`;
  }
  banner(`★ Board cleared in ${elapsed.toFixed(0)}s — ${"★".repeat(stars)}${"☆".repeat(3 - stars)} ` +
    `+${bonus} bonus.${extra} Press Next board ➜`);
  draw();
  renderHud();
  renderDistricts();
  checkAchievements();
  persist();
}

cvL.addEventListener("click", (e) => tap(cvL, e));
cvR.addEventListener("click", (e) => tap(cvR, e));

document.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "h") useHint();
  else if (k === "n") nextBoard();
  else if (k === "r") startBoard(state.district, state.boardIndex);
  else if (k === "m") { setMuted(!isMuted()); renderHud(); }
});

// ---------- clock + render loop ----------
let lastTick = performance.now();
function loop(now) {
  const dt = (now - lastTick) / 1000;
  lastTick = now;
  if (!state.over && state.mode.seconds) {
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      finishBoard(false, "Time up");
    } else if (Math.ceil(state.secondsLeft) !== Math.ceil(state.secondsLeft + dt)) {
      renderHud();
    }
  }
  draw();
  requestAnimationFrame(loop);
}

// ---------- screenshot staging (?shot=play|win|modes) ----------
function stageShot() {
  if (!SHOT) return;
  state.mode = MODES.find((m) => m.id === "tour");
  const district = Number(params.get("district") ?? 11); // Night Market
  const board = Number(params.get("board") ?? 3);
  startBoard(district, board);
  if (SHOT === "modes") {
    // The mode picker lives below the pictures; scroll it into frame.
    window.scrollTo(0, Math.max(0, $("modesTitle").offsetTop - 12));
    return;
  }
  if (SHOT === "play" || SHOT === "win") {
    // Mark found differences spread across the scene's shelves, the way a
    // real hunt finds them: one high, one mid, one low.
    const byHeight = [...state.board.diffs].sort((a, b) => a.y - b.y);
    const picks = SHOT === "win" ? byHeight
      : [byHeight[0], byHeight[Math.floor(byHeight.length / 2)], byHeight[byHeight.length - 1]];
    for (const d of picks) {
      d.found = true;
      state.found++;
      state.streak++;
    }
    state.score = 1450;
    if (SHOT === "win") {
      state.over = true;
      banner("★ Board cleared in 74s — ★★★ +840 bonus. Press Next board ➜");
    } else {
      banner(`✓ ${picks[picks.length - 1].trickName}! +300 — ${remaining()} to go`);
    }
    draw();
    renderHud();
  }
}

renderAchievements();
// Open on the Night Market board from the cover: the first playable screen
// is the scene the screenshots promise, atlas strip and all.
startBoard(11, 3);
stageShot();
requestAnimationFrame(loop);

// Exposed for local logic tests; harmless in play.
window.__district = { state, startBoard, MODES, DISTRICTS, TRICKS, ACHIEVEMENTS,
  BIOMES, CONDITIONS, TOTAL_BOARDS };
