// Seeded board generation and vector prop painting.
// A board is a list of props; the right picture is the same list with N tricks applied.
import { DISTRICTS, PALETTES, TRICKS, BOARDS_PER_DISTRICT } from "./data.js";

export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function rngFrom(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (rnd, arr) => arr[Math.floor(rnd() * arr.length) % arr.length];

export function makeBoard(districtIndex, boardIndex, mode) {
  const district = DISTRICTS[districtIndex % DISTRICTS.length];
  const seedText = mode.id === "daily"
    ? `daily-${new Date().toISOString().slice(0, 10)}`
    : `${district.name}#${boardIndex}#${mode.id}`;
  const rnd = rngFrom(hashSeed(seedText));
  const palette = PALETTES[Math.floor(rnd() * PALETTES.length)];
  const dense = mode.id === "micro" ? 58 : mode.id === "giant" ? 26 : 44;
  const scale = mode.id === "giant" ? 1.45 : mode.id === "micro" ? 0.78 : 1;

  // Jittered grid placement keeps props readable and non-overlapping.
  const cols = 8, rows = 6, props = [];
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([c, r]);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  for (let i = 0; i < Math.min(dense, cells.length); i++) {
    const [c, r] = cells[i];
    props.push({
      id: i,
      kind: pick(rnd, district.props),
      x: 0.07 + (c + 0.18 + rnd() * 0.64) * (0.86 / cols),
      y: 0.16 + (r + 0.2 + rnd() * 0.6) * (0.72 / rows),
      size: (0.032 + rnd() * 0.02) * scale,
      color: pick(rnd, palette),
      color2: pick(rnd, palette),
      glyph: district.glyphs[Math.floor(rnd() * district.glyphs.length)],
      flip: rnd() < 0.5 ? 1 : -1,
      tilt: (rnd() - 0.5) * 0.14,
      shadow: rnd() < 0.75,
      stripes: rnd() < 0.3,
      alpha: 1,
      glow: false,
      outline: rnd() < 0.45,
      crown: rnd() < 0.18,
    });
  }

  const diffCount = Math.min(mode.diffs + Math.floor(boardIndex / 12), 12);
  const order = props.map((p) => p.id);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const trickOrder = [...TRICKS];
  for (let i = trickOrder.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [trickOrder[i], trickOrder[j]] = [trickOrder[j], trickOrder[i]];
  }

  const right = props.map((p) => ({ ...p }));
  const diffs = [];
  for (let k = 0; k < diffCount; k++) {
    const target = right[order[k]];
    const trick = trickOrder[k % trickOrder.length];
    const before = { ...target };
    applyTrick(target, trick.id, rnd, palette, district, right);
    diffs.push({
      id: k, propId: target.id, trick: trick.id, trickName: trick.name,
      x: trick.id === "vanish" ? before.x : target.x,
      y: trick.id === "vanish" ? before.y : target.y,
      r: Math.max(target.size, before.size) * 1.9 + 0.012,
      found: false,
    });
  }
  return { district, districtIndex, boardIndex, palette, left: props, right, diffs, seedText };
}

function applyTrick(p, trick, rnd, palette, district, right) {
  const otherColor = () => {
    let c = pick(rnd, palette);
    if (c === p.color) c = palette[(palette.indexOf(c) + 2) % palette.length];
    return c;
  };
  switch (trick) {
    case "recolor": p.color = otherColor(); break;
    case "vanish": p.alpha = 0; break;
    case "arrive": p.alpha = 1; p.color = otherColor(); p.kind = pick(rnd, district.props); p._arrived = true; break;
    case "resize": p.size *= rnd() < 0.5 ? 1.55 : 0.58; break;
    case "nudge": p.x += (rnd() < 0.5 ? -1 : 1) * 0.035; break;
    case "flip": p.flip *= -1; p.tilt += 0.22; break;
    case "tilt": p.tilt += rnd() < 0.5 ? 0.55 : -0.55; break;
    case "relabel": {
      const g = [...district.glyphs].filter((x) => x !== p.glyph);
      p.glyph = g.length ? pick(rnd, g) : "✦";
      p.color2 = otherColor();
      break;
    }
    case "twin": right.push({ ...p, id: 1000 + p.id, x: p.x + 0.045, y: p.y + 0.03, size: p.size * 0.8 }); break;
    case "shadow": p.shadow = !p.shadow; break;
    case "stripes": p.stripes = !p.stripes; break;
    case "ghost": p.alpha = 0.32; break;
    case "swap": { const c = p.color; p.color = p.color2; p.color2 = c === p.color2 ? otherColor() : c; break; }
    case "glow": p.glow = !p.glow; break;
    case "outline": p.outline = !p.outline; p.size *= 1.12; break;
    case "hop": p.y += rnd() < 0.5 ? -0.045 : 0.045; break;
    case "spin": p.tilt += Math.PI; break;
    case "crown": p.crown = !p.crown; break;
  }
  // "arrive" needs the left picture to lack the prop: handled by caller flag below.
  return p;
}

// Left picture hides props whose trick was "arrive".
export function visibleLeft(board) {
  const arrived = new Set(board.diffs.filter((d) => d.trick === "arrive").map((d) => d.propId));
  return board.left.filter((p) => !arrived.has(p.id));
}

export function boardLabel(board) {
  return `${board.district.name} · Board ${board.boardIndex + 1}/${BOARDS_PER_DISTRICT}`;
}
