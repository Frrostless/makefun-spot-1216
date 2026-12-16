// Vector painting: a layered place worth studying — sky, far ridge, a row
// of lit buildings on the horizon, a paved plaza in front — plus one painter
// per prop family. Props stand on the scene's shelves (see board.js).
// All art is drawn with canvas paths at runtime; no images, no network.

// Deterministic backdrop dice: same district + board, same place, both panels.
function backdropRng(board) {
  let seed = 2166136261;
  const text = `${board.district.name}#${board.boardIndex}`;
  for (let i = 0; i < text.length; i++) { seed ^= text.charCodeAt(i); seed = Math.imul(seed, 16777619); }
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shade(hex, amount) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const target = amount < 0 ? 0 : 255, k = Math.abs(amount);
  return "#" + c.map((v) => Math.round(v + (target - v) * k).toString(16).padStart(2, "0")).join("");
}

const HORIZON = 0.52; // where buildings meet the plaza

function paintBackdrop(ctx, w, h, board) {
  const d = board.district;
  const rnd = backdropRng(board);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, d.sky[0]); sky.addColorStop(0.62, d.sky[1]);
  sky.addColorStop(1, shade(d.sky[1], 0.18));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

  // Sun / moon disc with a soft halo, upper right of both pictures.
  const sunX = w * 0.82, sunY = h * 0.15, sunR = h * 0.075;
  const halo = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, sunR * 3.4);
  halo.addColorStop(0, "rgba(255,240,190,0.55)"); halo.addColorStop(1, "rgba(255,240,190,0)");
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR * 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,246,214,0.95)";
  ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();

  // Far ridge: two rolling silhouette layers behind the buildings.
  for (const [base, amp, alpha] of [[0.50, 0.10, 0.16], [0.545, 0.07, 0.24]]) {
    ctx.fillStyle = `rgba(10,12,28,${alpha})`;
    ctx.beginPath();
    ctx.moveTo(0, h * base);
    const peaks = 5 + Math.floor(rnd() * 3);
    for (let i = 1; i <= peaks; i++) {
      const x = (i / peaks) * w;
      const y = h * (base - rnd() * amp);
      ctx.quadraticCurveTo(x - w / peaks / 2, y - h * 0.03, x, h * (base - rnd() * amp * 0.4));
    }
    ctx.lineTo(w, h * HORIZON + 2); ctx.lineTo(0, h * HORIZON + 2);
    ctx.closePath(); ctx.fill();
  }

  // Building row on the horizon: varied heights, pitched roofs, lit windows,
  // awnings. This is the wall the roof-shelf props perch in front of.
  let bx = -w * 0.02;
  while (bx < w * 1.02) {
    const bw = w * (0.10 + rnd() * 0.09);
    const bh = h * (0.17 + rnd() * 0.16);
    const top = h * HORIZON - bh;
    ctx.fillStyle = shade(d.ground, 0.06 - rnd() * 0.20);
    ctx.fillRect(bx, top, bw, bh + 2);
    // Pitched roof.
    ctx.fillStyle = shade(d.sky[0], -0.12);
    ctx.beginPath();
    ctx.moveTo(bx - bw * 0.06, top); ctx.lineTo(bx + bw / 2, top - bh * 0.34);
    ctx.lineTo(bx + bw * 1.06, top); ctx.closePath(); ctx.fill();
    // Lit windows in a loose grid; a few stay dark.
    const cols = Math.max(2, Math.floor(bw / (w * 0.032)));
    const rows = Math.max(2, Math.floor(bh / (h * 0.075)));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (rnd() < 0.34) continue;
      ctx.fillStyle = rnd() < 0.8 ? "rgba(255,224,150,0.92)" : "rgba(190,230,255,0.85)";
      ctx.fillRect(bx + bw * (0.14 + (c / cols) * 0.72), top + bh * (0.14 + (r / rows) * 0.68),
        bw * 0.13, bh * 0.13);
    }
    // Shop awning at street level.
    ctx.fillStyle = shade(d.sky[1], 0.12);
    ctx.beginPath();
    ctx.moveTo(bx + bw * 0.06, h * HORIZON - bh * 0.16);
    ctx.lineTo(bx + bw * 0.94, h * HORIZON - bh * 0.16);
    ctx.lineTo(bx + bw * 1.02, h * HORIZON - bh * 0.05);
    ctx.lineTo(bx - bw * 0.02, h * HORIZON - bh * 0.05);
    ctx.closePath(); ctx.fill();
    bx += bw + w * 0.008;
  }

  // Plaza: ground plane with perspective paving and a centre path, so the
  // ground shelves read as near / mid / far instead of flat rows.
  const groundGrad = ctx.createLinearGradient(0, h * HORIZON, 0, h);
  groundGrad.addColorStop(0, shade(d.ground, 0.10));
  groundGrad.addColorStop(1, shade(d.ground, -0.16));
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, h * HORIZON, w, h * (1 - HORIZON));
  ctx.fillStyle = "rgba(255,255,255,0.13)";
  ctx.beginPath();
  ctx.moveTo(w * 0.44, h * HORIZON); ctx.lineTo(w * 0.56, h * HORIZON);
  ctx.lineTo(w * 0.72, h); ctx.lineTo(w * 0.28, h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.16)"; ctx.lineWidth = 2;
  for (const fy of [0.60, 0.69, 0.80, 0.93]) {
    ctx.beginPath(); ctx.moveTo(0, h * fy); ctx.lineTo(w, h * fy); ctx.stroke();
  }
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(w * (0.5 + i * 0.045), h * HORIZON);
    ctx.lineTo(w * (0.5 + i * 0.17), h);
    ctx.stroke();
  }
  // Scattered plaza detail: tufts and stones, fixed for both pictures.
  for (let i = 0; i < 46; i++) {
    const x = rnd() * w, y = h * (HORIZON + 0.04 + rnd() * 0.43);
    const s = 2 + (y / h - HORIZON) * 9;
    ctx.fillStyle = rnd() < 0.6 ? "rgba(0,0,0,0.20)" : "rgba(255,255,255,0.16)";
    ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.36, 0, 0, Math.PI * 2); ctx.fill();
  }

  // String lights sagging across the top of the scene, bulbs alternating.
  ctx.strokeStyle = "rgba(15,15,30,0.55)"; ctx.lineWidth = 2;
  for (const [y0, sag] of [[0.045, 0.075], [0.10, 0.06]]) {
    ctx.beginPath();
    ctx.moveTo(-4, h * y0);
    ctx.quadraticCurveTo(w / 2, h * (y0 + sag * 2), w + 4, h * y0);
    ctx.stroke();
    for (let i = 1; i < 14; i++) {
      const t = i / 14;
      const x = (1 - t) * (1 - t) * -4 + 2 * (1 - t) * t * (w / 2) + t * t * (w + 4);
      const y = (1 - t) * (1 - t) * h * y0 + 2 * (1 - t) * t * h * (y0 + sag * 2) + t * t * h * y0;
      ctx.fillStyle = i % 2 ? "rgba(255,214,90,0.95)" : "rgba(255,150,190,0.9)";
      ctx.beginPath(); ctx.arc(x, y + 5, 3.4, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Hanging district sign, top-left of each picture.
  ctx.fillStyle = "rgba(10,10,20,0.62)";
  roundRect(ctx, 10, 10, Math.min(w * 0.40, 180), 32, 8); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = d.ink;
  ctx.font = `700 ${Math.max(13, w * 0.030)}px system-ui, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.fillText(`${d.sign} · ${board.sideLabel || ""}`, 20, 27);
}

export function paintScene(ctx, w, h, board, props, marks, side) {
  const d = board.district;
  paintBackdrop(ctx, w, h, { ...board, sideLabel: side });

  const sorted = [...props].sort((a, b) => a.y - b.y);
  for (const p of sorted) paintProp(ctx, w, h, p, d);

  // Found markers: pulsing ring + check badge on both pictures.
  const t = performance.now() / 500;
  for (const m of marks) {
    const x = m.x * w, y = m.y * h, r = m.r * w * (1 + Math.sin(t) * 0.05);
    ctx.strokeStyle = "#22ff88"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(0,0,0,0.55)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#22ff88";
    ctx.beginPath(); ctx.arc(x + r * 0.72, y - r * 0.72, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#06351c"; ctx.font = "900 13px system-ui";
    ctx.textAlign = "center"; ctx.fillText("✓", x + r * 0.72, y - r * 0.72 + 1);
    ctx.textAlign = "left";
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const FAMILY = {
  boat: "vehicle", tram: "vehicle", train: "vehicle", cabin: "vehicle", rocket: "vehicle",
  wagon: "vehicle", sled: "vehicle", bicycle: "vehicle", sail: "vehicle",
  tree: "tree", pine: "tree", bamboo: "tree", palm: "tree", vine: "tree", cactus: "tree",
  cat: "creature", frog: "creature", penguin: "creature", camel: "creature", owl: "creature",
  fish: "creature", turtle: "creature", bee: "creature", bat: "creature", snail: "creature",
  gull: "bird", bird: "bird",
  lamp: "lamp", lantern: "lamp", candle: "lamp", firefly: "lamp",
  house: "house", tent: "house", igloo: "house", tower: "house", stall: "house", hive: "house",
  torii: "house", bridge: "house", stair: "house", wheel: "wheel", gear: "wheel", hoop: "wheel",
  sign: "sign", ticket: "sign", letter: "sign", book: "sign", flag: "flag", arrow: "sign",
  sun: "orb", moon: "orb", planet: "orb", balloon: "orb", bubble: "orb", pearl: "orb",
  star: "star", crystal: "crystal", mushroom: "shroom", flower: "flower", apple: "fruit",
  pumpkin: "fruit", fruit: "fruit", bread: "fruit", cake: "fruit", jar: "jar", cup: "jar",
  bowl: "jar", barrel: "jar", crate: "box", chest: "box", basket: "box", battery: "box",
  robot: "robot", anchor: "anchor", key: "key", wrench: "key", umbrella: "umbrella",
  cloud: "cloud", wave: "wave", puddle: "wave", pool: "wave", rock: "rock", stone: "rock",
  peak: "rock", log: "rock", shell: "shell", coral: "coral", weed: "coral",
  bell: "bell", drum: "bell", prize: "star", bolt: "star", skull: "orb", window: "sign",
  chimney: "house", antenna: "sign", plant: "flower", leaf: "flower", globe: "orb",
  ladder: "sign", rope: "wave", skier: "creature", buoy: "orb",
};

export function paintProp(ctx, w, h, p, district) {
  if (p.alpha <= 0) return;
  const x = p.x * w, y = p.y * h, s = p.size * w;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(p.tilt);
  ctx.scale(p.flip, 1);
  ctx.globalAlpha = p.alpha;
  if (p.shadow) {
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath(); ctx.ellipse(0, s * 0.95, s * 0.95, s * 0.26, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (p.glow) {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 2.1);
    g.addColorStop(0, "rgba(255,240,150,0.85)"); g.addColorStop(1, "rgba(255,240,150,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, s * 2.1, 0, Math.PI * 2); ctx.fill();
  }
  if (p.outline) {
    // Sticker backing: a pale disc behind the prop, part of the scene's
    // cut-paper style — the outline trick adds or removes it.
    ctx.fillStyle = "rgba(255,252,240,0.78)";
    ctx.beginPath(); ctx.arc(0, 0, s * 0.99, 0, Math.PI * 2); ctx.fill();
  }
  const fam = FAMILY[p.kind] || "orb";
  PAINTERS[fam](ctx, s, p);
  if (p.stripes) {
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.92, 0, Math.PI * 2); ctx.clip();
    ctx.strokeStyle = p.color2; ctx.lineWidth = s * 0.22;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(-s, i * s * 0.55); ctx.lineTo(s, i * s * 0.55 - s * 0.4); ctx.stroke();
    }
    ctx.restore();
  }
  // Glyph tag pinned to the prop: the relabel trick changes this letter.
  ctx.fillStyle = p.color2;
  ctx.beginPath(); ctx.arc(s * 0.66, -s * 0.66, s * 0.27, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(10,10,20,0.45)"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = "#14141f";
  ctx.font = `900 ${Math.max(8, s * 0.4)}px system-ui`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(p.glyph, s * 0.66, -s * 0.64);
  ctx.textAlign = "left";
  if (p.crown) {
    ctx.fillStyle = "#ffd60a";
    ctx.font = `${Math.max(11, s * 0.8)}px system-ui`;
    ctx.textAlign = "center";
    ctx.fillText("★", 0, -s * 1.25);
    ctx.textAlign = "left";
  }
  ctx.restore();
}

function body(ctx, s, p, draw) {
  ctx.fillStyle = p.color; ctx.strokeStyle = "rgba(10,10,20,0.5)"; ctx.lineWidth = 2;
  draw(); ctx.fill(); ctx.stroke();
}

const PAINTERS = {
  orb(ctx, s, p) {
    body(ctx, s, p, () => { ctx.beginPath(); ctx.arc(0, 0, s * 0.85, 0, Math.PI * 2); });
    ctx.fillStyle = p.color2;
    ctx.beginPath(); ctx.arc(-s * 0.3, -s * 0.3, s * 0.28, 0, Math.PI * 2); ctx.fill();
  },
  star(ctx, s, p) {
    body(ctx, s, p, () => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? s * 0.45 : s * 0.95;
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
    });
  },
  tree(ctx, s, p) {
    ctx.fillStyle = "#6e4a2e"; ctx.fillRect(-s * 0.12, s * 0.2, s * 0.24, s * 0.75);
    body(ctx, s, p, () => {
      ctx.beginPath();
      ctx.arc(0, -s * 0.35, s * 0.72, 0, Math.PI * 2);
      ctx.arc(-s * 0.5, s * 0.05, s * 0.45, 0, Math.PI * 2);
      ctx.arc(s * 0.5, s * 0.05, s * 0.45, 0, Math.PI * 2);
    });
    ctx.fillStyle = p.color2;
    for (const [dx, dy] of [[-0.3, -0.5], [0.25, -0.2], [0, 0.1]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, s * 0.13, 0, Math.PI * 2); ctx.fill();
    }
  },
  house(ctx, s, p) {
    body(ctx, s, p, () => { ctx.beginPath(); ctx.rect(-s * 0.75, -s * 0.1, s * 1.5, s * 1.0); });
    ctx.fillStyle = p.color2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, -s * 0.1); ctx.lineTo(0, -s * 0.95); ctx.lineTo(s * 0.95, -s * 0.1);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff8d6"; ctx.fillRect(-s * 0.22, s * 0.25, s * 0.44, s * 0.65);
    ctx.fillRect(-s * 0.6, s * 0.15, s * 0.3, s * 0.3);
    ctx.fillRect(s * 0.3, s * 0.15, s * 0.3, s * 0.3);
  },
  creature(ctx, s, p) {
    body(ctx, s, p, () => { ctx.beginPath(); ctx.ellipse(0, s * 0.25, s * 0.8, s * 0.6, 0, 0, Math.PI * 2); });
    body(ctx, s, p, () => { ctx.beginPath(); ctx.arc(s * 0.45, -s * 0.35, s * 0.45, 0, Math.PI * 2); });
    ctx.fillStyle = p.color;
    for (const dx of [0.2, 0.68]) {
      ctx.beginPath();
      ctx.moveTo(dx * s - s * 0.14, -s * 0.68); ctx.lineTo(dx * s, -s * 1.05); ctx.lineTo(dx * s + s * 0.16, -s * 0.66);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#14141f";
    ctx.beginPath(); ctx.arc(s * 0.58, -s * 0.42, s * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.16; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-s * 0.75, s * 0.3);
    ctx.quadraticCurveTo(-s * 1.15, -s * 0.2, -s * 0.9, -s * 0.65); ctx.stroke();
  },
  bird(ctx, s, p) {
    ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-s * 0.4, 0, s * 0.45, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.4, 0, s * 0.45, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
    ctx.fillStyle = p.color2;
    ctx.beginPath(); ctx.arc(0, s * 0.15, s * 0.2, 0, Math.PI * 2); ctx.fill();
  },
  lamp(ctx, s, p) {
    ctx.strokeStyle = "#2b2b3a"; ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.moveTo(0, s * 0.95); ctx.lineTo(0, -s * 0.35); ctx.stroke();
    const g = ctx.createRadialGradient(0, -s * 0.55, 2, 0, -s * 0.55, s * 0.95);
    g.addColorStop(0, "rgba(255,244,180,0.95)"); g.addColorStop(1, "rgba(255,244,180,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -s * 0.55, s * 0.95, 0, Math.PI * 2); ctx.fill();
    body(ctx, s, p, () => { ctx.beginPath(); ctx.arc(0, -s * 0.55, s * 0.42, 0, Math.PI * 2); });
  },
  vehicle(ctx, s, p) {
    body(ctx, s, p, () => { roundRect(ctx, -s * 0.95, -s * 0.25, s * 1.9, s * 0.75, s * 0.22); });
    ctx.fillStyle = p.color2;
    roundRect(ctx, -s * 0.55, -s * 0.72, s * 1.05, s * 0.52, s * 0.16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#dff4ff";
    ctx.fillRect(-s * 0.42, -s * 0.62, s * 0.34, s * 0.34);
    ctx.fillRect(s * 0.02, -s * 0.62, s * 0.34, s * 0.34);
    ctx.fillStyle = "#1c1c28";
    for (const dx of [-0.55, 0.55]) {
      ctx.beginPath(); ctx.arc(dx * s, s * 0.58, s * 0.26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#cfd8dc";
      ctx.beginPath(); ctx.arc(dx * s, s * 0.58, s * 0.11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1c1c28";
    }
  },
  sign(ctx, s, p) {
    ctx.fillStyle = "#4a3728"; ctx.fillRect(-s * 0.08, 0, s * 0.16, s * 0.95);
    body(ctx, s, p, () => { roundRect(ctx, -s * 0.85, -s * 0.85, s * 1.7, s * 0.95, s * 0.14); });
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(-s * 0.6, -s * 0.6, s * 1.2, s * 0.16);
    ctx.fillRect(-s * 0.6, -s * 0.32, s * 0.85, s * 0.16);
  },
  flag(ctx, s, p) {
    ctx.strokeStyle = "#2b2b3a"; ctx.lineWidth = s * 0.12;
    ctx.beginPath(); ctx.moveTo(-s * 0.5, s * 0.95); ctx.lineTo(-s * 0.5, -s * 0.95); ctx.stroke();
    body(ctx, s, p, () => {
      ctx.beginPath();
      ctx.moveTo(-s * 0.5, -s * 0.95); ctx.lineTo(s * 0.85, -s * 0.62); ctx.lineTo(-s * 0.5, -s * 0.28);
      ctx.closePath();
    });
  },
  wheel(ctx, s, p) {
    ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.3;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.72, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = p.color2; ctx.lineWidth = s * 0.14;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * s * 0.72, Math.sin(a) * s * 0.72); ctx.stroke();
    }
    ctx.fillStyle = "#14141f";
    ctx.beginPath(); ctx.arc(0, 0, s * 0.18, 0, Math.PI * 2); ctx.fill();
  },
  flower(ctx, s, p) {
    ctx.strokeStyle = "#2e7d32"; ctx.lineWidth = s * 0.13;
    ctx.beginPath(); ctx.moveTo(0, s * 0.95); ctx.quadraticCurveTo(s * 0.15, s * 0.3, 0, -s * 0.1); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * 0.42, -s * 0.35 + Math.sin(a) * s * 0.42, s * 0.34, s * 0.2, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = p.color2;
    ctx.beginPath(); ctx.arc(0, -s * 0.35, s * 0.26, 0, Math.PI * 2); ctx.fill();
  },
  fruit(ctx, s, p) {
    body(ctx, s, p, () => { ctx.beginPath(); ctx.arc(0, s * 0.15, s * 0.78, 0, Math.PI * 2); });
    ctx.strokeStyle = "#5d4037"; ctx.lineWidth = s * 0.12;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.quadraticCurveTo(s * 0.1, -s * 0.85, s * 0.3, -s * 0.9); ctx.stroke();
    ctx.fillStyle = "#43a047";
    ctx.beginPath(); ctx.ellipse(s * 0.38, -s * 0.78, s * 0.32, s * 0.15, -0.5, 0, Math.PI * 2); ctx.fill();
  },
  jar(ctx, s, p) {
    body(ctx, s, p, () => { roundRect(ctx, -s * 0.55, -s * 0.55, s * 1.1, s * 1.45, s * 0.2); });
    ctx.fillStyle = p.color2; ctx.fillRect(-s * 0.55, -s * 0.78, s * 1.1, s * 0.26);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fillRect(-s * 0.38, -s * 0.2, s * 0.76, s * 0.5);
  },
  box(ctx, s, p) {
    body(ctx, s, p, () => { ctx.beginPath(); ctx.rect(-s * 0.8, -s * 0.55, s * 1.6, s * 1.35); });
    ctx.strokeStyle = p.color2; ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.moveTo(-s * 0.8, -s * 0.1); ctx.lineTo(s * 0.8, -s * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.lineTo(0, s * 0.8); ctx.stroke();
  },
  robot(ctx, s, p) {
    body(ctx, s, p, () => { roundRect(ctx, -s * 0.62, -s * 0.75, s * 1.24, s * 1.05, s * 0.2); });
    ctx.fillStyle = "#14141f";
    ctx.beginPath(); ctx.arc(-s * 0.28, -s * 0.35, s * 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.28, -s * 0.35, s * 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.color2; ctx.fillRect(-s * 0.3, s * 0.02, s * 0.6, s * 0.14);
    ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.16; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, -s * 0.75); ctx.lineTo(0, -s * 1.05); ctx.stroke();
    ctx.fillStyle = p.color2;
    ctx.beginPath(); ctx.arc(0, -s * 1.12, s * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.color;
    ctx.fillRect(-s * 0.45, s * 0.38, s * 0.9, s * 0.5);
  },
  crystal(ctx, s, p) {
    body(ctx, s, p, () => {
      ctx.beginPath();
      ctx.moveTo(0, -s); ctx.lineTo(s * 0.55, -s * 0.2); ctx.lineTo(s * 0.35, s * 0.9);
      ctx.lineTo(-s * 0.35, s * 0.9); ctx.lineTo(-s * 0.55, -s * 0.2); ctx.closePath();
    });
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(0, s * 0.9); ctx.stroke();
  },
  shroom(ctx, s, p) {
    ctx.fillStyle = "#f5e9d3"; ctx.fillRect(-s * 0.22, -s * 0.05, s * 0.44, s * 0.9);
    body(ctx, s, p, () => { ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.92, Math.PI, 0); ctx.closePath(); });
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    for (const [dx, dy, r] of [[-0.4, -0.45, 0.14], [0.15, -0.68, 0.17], [0.5, -0.32, 0.11]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
  },
  cloud(ctx, s, p) {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(-s * 0.45, s * 0.1, s * 0.45, 0, Math.PI * 2);
    ctx.arc(0, -s * 0.2, s * 0.6, 0, Math.PI * 2);
    ctx.arc(s * 0.5, s * 0.1, s * 0.42, 0, Math.PI * 2);
    ctx.fill();
  },
  wave(ctx, s, p) {
    ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.24; ctx.lineCap = "round";
    for (const dy of [-0.3, 0.15, 0.6]) {
      ctx.beginPath();
      ctx.arc(-s * 0.45, dy * s, s * 0.45, Math.PI * 1.05, Math.PI * 1.95);
      ctx.arc(s * 0.45, dy * s, s * 0.45, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
    }
  },
  rock(ctx, s, p) {
    body(ctx, s, p, () => {
      ctx.beginPath();
      ctx.moveTo(-s * 0.9, s * 0.8); ctx.lineTo(-s * 0.45, -s * 0.5); ctx.lineTo(s * 0.1, -s * 0.95);
      ctx.lineTo(s * 0.75, -s * 0.25); ctx.lineTo(s * 0.9, s * 0.8); ctx.closePath();
    });
    ctx.fillStyle = p.color2;
    ctx.beginPath();
    ctx.moveTo(s * 0.1, -s * 0.95); ctx.lineTo(s * 0.42, -s * 0.45); ctx.lineTo(-s * 0.18, -s * 0.42);
    ctx.closePath(); ctx.fill();
  },
  umbrella(ctx, s, p) {
    body(ctx, s, p, () => { ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.95, Math.PI, 0); ctx.closePath(); });
    ctx.strokeStyle = "#2b2b3a"; ctx.lineWidth = s * 0.11;
    ctx.beginPath(); ctx.moveTo(0, -s * 0.85); ctx.lineTo(0, s * 0.75);
    ctx.arc(s * 0.18, s * 0.75, s * 0.18, Math.PI, 0, true); ctx.stroke();
  },
  anchor(ctx, s, p) {
    ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(0, -s * 0.72, s * 0.24, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.48); ctx.lineTo(0, s * 0.75); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.55, -s * 0.15); ctx.lineTo(s * 0.55, -s * 0.15); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.78, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  },
  key(ctx, s, p) {
    ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-s * 0.45, -s * 0.3, s * 0.42, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.15, 0); ctx.lineTo(s * 0.8, s * 0.75); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.45, s * 0.42); ctx.lineTo(s * 0.75, s * 0.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.68, s * 0.62); ctx.lineTo(s * 0.95, s * 0.42); ctx.stroke();
  },
  bell(ctx, s, p) {
    body(ctx, s, p, () => {
      ctx.beginPath();
      ctx.moveTo(-s * 0.7, s * 0.55);
      ctx.quadraticCurveTo(-s * 0.65, -s * 0.7, 0, -s * 0.8);
      ctx.quadraticCurveTo(s * 0.65, -s * 0.7, s * 0.7, s * 0.55);
      ctx.closePath();
    });
    ctx.fillStyle = p.color2; ctx.fillRect(-s * 0.82, s * 0.55, s * 1.64, s * 0.18);
    ctx.beginPath(); ctx.arc(0, s * 0.88, s * 0.16, 0, Math.PI * 2); ctx.fill();
  },
  shell(ctx, s, p) {
    body(ctx, s, p, () => { ctx.beginPath(); ctx.arc(0, s * 0.25, s * 0.85, Math.PI, 0); ctx.closePath(); });
    ctx.strokeStyle = p.color2; ctx.lineWidth = s * 0.1;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(0, s * 0.25);
      ctx.lineTo(Math.sin(i * 0.45) * s * 0.85, s * 0.25 - Math.cos(i * 0.45) * s * 0.85); ctx.stroke();
    }
  },
  coral(ctx, s, p) {
    ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.24; ctx.lineCap = "round";
    for (const [dx, lean] of [[-0.45, -0.4], [0, 0], [0.45, 0.4]]) {
      ctx.beginPath(); ctx.moveTo(dx * s, s * 0.9);
      ctx.quadraticCurveTo(dx * s, 0, (dx + lean) * s, -s * 0.75); ctx.stroke();
      ctx.beginPath(); ctx.arc((dx + lean) * s, -s * 0.8, s * 0.16, 0, Math.PI * 2);
      ctx.fillStyle = p.color2; ctx.fill();
    }
  },
};
