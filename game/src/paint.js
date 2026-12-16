// Vector painting: skyline backdrop + one painter per prop family.
// All art is drawn with canvas paths at runtime; no images, no network.

export function paintScene(ctx, w, h, board, props, marks, side) {
  const d = board.district;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, d.sky[0]); sky.addColorStop(1, d.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

  // Distant skyline silhouettes, deterministic from the district name.
  let seed = 0;
  for (const ch of d.name) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  for (let i = 0; i < 14; i++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const bw = w * (0.05 + (seed % 40) / 900);
    const bh = h * (0.16 + (seed % 90) / 420);
    ctx.fillRect((i / 14) * w, h * 0.86 - bh, bw, bh);
  }
  // Ground band + street dashes.
  ctx.fillStyle = d.ground; ctx.fillRect(0, h * 0.86, w, h * 0.14);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 12; i++) ctx.fillRect((i + 0.25) * (w / 12), h * 0.925, w / 28, 3);

  // District sign board, top-left of each picture.
  ctx.fillStyle = "rgba(10,10,20,0.55)";
  roundRect(ctx, 10, 10, Math.min(w * 0.42, 190), 34, 8); ctx.fill();
  ctx.fillStyle = d.ink;
  ctx.font = `700 ${Math.max(13, w * 0.032)}px system-ui, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.fillText(`${d.sign} · ${side}`, 20, 28);

  const sorted = [...props].sort((a, b) => a.y - b.y);
  for (const p of sorted) paintProp(ctx, w, h, p, d);

  // Found markers: pulsing ring + check badge on both pictures.
  const t = performance.now() / 500;
  for (const m of marks) {
    const x = m.x * w, y = m.y * h, r = m.r * w * (1 + Math.sin(t) * 0.05);
    ctx.strokeStyle = "#22ff88"; ctx.lineWidth = 4;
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
  if (p.outline) {
    ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, s * 1.02, 0, Math.PI * 2); ctx.stroke();
  }
  // Glyph badge: the relabel trick changes this letter.
  ctx.fillStyle = p.color2;
  ctx.beginPath(); ctx.arc(s * 0.62, -s * 0.62, s * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#14141f";
  ctx.font = `900 ${Math.max(9, s * 0.5)}px system-ui`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(p.glyph, s * 0.62, -s * 0.6);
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
