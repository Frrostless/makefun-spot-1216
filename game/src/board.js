// Seeded board generation: props anchored to a scene, not floating in soup.
// Every prop sits on a shelf of the picture — sky, rooftops, street, plaza —
// chosen by what the prop is, so a boat rests on the water line, a lantern
// hangs over the lane and a cat sits on the pavement. The right picture is
// the same anchored list with N tricks applied.
import { DISTRICTS, PALETTES, TRICKS, CONDITIONS, BOARDS_PER_DISTRICT } from "./data.js";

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

// Which shelf of the scene a prop belongs on. Sky things fly, roof things
// perch on the buildings, everything else stands on the ground.
const SKY_KINDS = new Set(["sun", "moon", "star", "cloud", "bird", "gull", "balloon",
  "planet", "rocket", "bat", "bee", "firefly", "cabin", "peak", "butterfly", "steam"]);
const ROOF_KINDS = new Set(["lantern", "sign", "flag", "window", "antenna", "chimney",
  "bell", "owl", "torii", "wheel", "gear", "hoop", "arrow", "letter", "ticket", "umbrella",
  "windmill", "lighthouse", "telescope"]);

// Scene shelves, back to front: baseline y (prop centre), size depth factor,
// and how many props the shelf holds on a normal board.
const SHELVES = [
  { zone: "sky", y: 0.17, depth: 0.82, slots: 5 },
  { zone: "roof", y: 0.40, depth: 0.92, slots: 7 },
  { zone: "back", y: 0.60, depth: 1.0, slots: 8 },
  { zone: "mid", y: 0.76, depth: 1.14, slots: 8 },
  { zone: "front", y: 0.90, depth: 1.18, slots: 6 },
];

function zoneOf(kind) {
  if (SKY_KINDS.has(kind)) return "sky";
  if (ROOF_KINDS.has(kind)) return "roof";
  return "ground";
}

// Blend a palette colour toward the district's sky so props belong to the
// scene's light instead of shouting neon over it.
function tint(hex, toward, amount) {
  const a = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const b = [1, 3, 5].map((i) => parseInt(toward.slice(i, i + 2), 16));
  return "#" + a.map((v, i) =>
    Math.round(v + (b[i] - v) * amount).toString(16).padStart(2, "0")).join("");
}

export function makeBoard(districtIndex, boardIndex, mode) {
  const district = DISTRICTS[districtIndex % DISTRICTS.length];
  const seedText = mode.id === "daily"
    ? `daily-${new Date().toISOString().slice(0, 10)}`
    : `${district.name}#${boardIndex}#${mode.id}`;
  const rnd = rngFrom(hashSeed(seedText));
  const rawPalette = PALETTES[Math.floor(rnd() * PALETTES.length)];
  const palette = rawPalette.map((c) => tint(c, district.sky[1], 0.22));
  const dense = mode.id === "micro" ? 1.35
    : mode.id === "giant" || mode.id === "junior" ? 0.62
    : mode.id === "expert" ? 1.2 : 1;
  const scale = mode.id === "giant" || mode.id === "junior" ? 1.4
    : mode.id === "micro" ? 0.8 : 1;
  // One of six skies per board; Storm Watch forces rain or snowfall.
  const condition = mode.id === "storm"
    ? CONDITIONS[4 + ((districtIndex + boardIndex) % 2)]
    : CONDITIONS[(districtIndex * 7 + boardIndex) % CONDITIONS.length];

  // Anchored placement: each shelf takes props that belong there, spread
  // across the width with jitter, nearer shelves drawn bigger (depth).
  const byZone = { sky: [], roof: [], ground: [] };
  for (const kind of district.props) byZone[zoneOf(kind)].push(kind);
  const props = [];
  let nextId = 0;
  for (const shelf of SHELVES) {
    const pool = shelf.zone === "sky" ? byZone.sky
      : shelf.zone === "roof" ? [...byZone.roof, ...byZone.sky]
      : byZone.ground;
    const kinds = pool.length ? pool
      : shelf.zone === "sky" ? byZone.roof
      : shelf.zone === "roof" ? byZone.ground
      : byZone.roof;
    const slots = Math.max(3, Math.round(shelf.slots * dense));
    // Evenly spaced columns, shuffled, so props never pile on one spot.
    const cols = Array.from({ length: slots }, (_, i) => i);
    for (let i = cols.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [cols[i], cols[j]] = [cols[j], cols[i]];
    }
    // Draw kinds from a shuffled deck so a shelf shows variety, not five
    // copies of the same sign.
    let deck = [];
    const drawKind = () => {
      if (!deck.length) {
        deck = [...kinds];
        for (let i = deck.length - 1; i > 0; i--) {
          const j = Math.floor(rnd() * (i + 1));
          [deck[i], deck[j]] = [deck[j], deck[i]];
        }
      }
      return deck.pop();
    };
    for (const c of cols) {
      props.push({
        id: nextId++,
        kind: drawKind(),
        zone: shelf.zone,
        x: 0.06 + ((c + 0.22 + rnd() * 0.56) / slots) * 0.88,
        y: shelf.y + (rnd() - 0.5) * 0.035,
        size: (0.030 + rnd() * 0.013) * scale * shelf.depth,
        color: pick(rnd, palette),
        color2: pick(rnd, palette),
        glyph: district.glyphs[Math.floor(rnd() * district.glyphs.length)],
        flip: rnd() < 0.5 ? 1 : -1,
        tilt: (rnd() - 0.5) * 0.1,
        shadow: shelf.zone !== "sky" && rnd() < 0.85,
        stripes: rnd() < 0.22,
        alpha: 1,
        glow: false,
        outline: rnd() < 0.12,
        crown: rnd() < 0.14,
        ribbon: rnd() < 0.10,
        polka: rnd() < 0.10,
        orbit: rnd() < 0.08,
        squish: false,
        sparkle: rnd() < 0.08,
        halftone: false,
      });
    }
  }

  const diffCount = Math.min(mode.diffs + Math.floor(boardIndex / 12), 15);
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
      r: Math.max(target.size, before.size) * 1.35 + 0.008,
      found: false,
    });
  }
  return { district, districtIndex, boardIndex, palette, condition,
    left: props, right, diffs, seedText };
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
    case "arrive": {
      p.alpha = 1; p.color = otherColor(); p._arrived = true;
      // The newcomer still belongs on its shelf: a sky slot gets a sky thing.
      const kin = district.props.filter((k) => zoneOf(k) === zoneOf(p.kind) && k !== p.kind);
      if (kin.length) p.kind = pick(rnd, kin);
      break;
    }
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
    case "ribbon": p.ribbon = !p.ribbon; break;
    case "polka": p.polka = !p.polka; break;
    case "orbit": p.orbit = !p.orbit; break;
    case "squish": p.squish = true; p.size *= 1.18; break;
    case "sparkle": p.sparkle = !p.sparkle; break;
    case "halftone": p.halftone = true; p.color2 = otherColor(); break;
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
  return `${board.district.name} · Board ${board.boardIndex + 1}/${BOARDS_PER_DISTRICT}` +
    ` · ${board.condition.icon} ${board.condition.name}`;
}
