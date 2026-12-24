// render.js — all code-drawn art for Golden Desert Courier.
// Warm golden desert, oblique top-down view: dune contour bands, palms,
// market stalls, camels, canyon walls + arch, watchtower, dust & tracks.

import { WORLD, LANDMARKS, ROUTE, SCATTER, DUNES, SPECKLES, STORMS, PHARMACIST, KEEPER } from "./world.js";

const FONT = '"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function ellipse(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}
function shadow(ctx, x, y, rx, ry, a = 0.22) {
  ctx.fillStyle = `rgba(90,45,10,${a})`;
  ellipse(ctx, x + rx * 0.35, y + ry * 0.4, rx, ry);
  ctx.fill();
}
const visible = (cam, W, H, x, y, pad = 260) =>
  x > cam.x - pad && x < cam.x + W + pad && y > cam.y - pad && y < cam.y + H + pad;

// ---------------------------------------------------------------- ground
function drawGround(ctx, cam, W, H, sunset) {
  const g = ctx.createLinearGradient(cam.x, cam.y, cam.x + W, cam.y + H);
  g.addColorStop(0, "#f2c979");
  g.addColorStop(0.55, "#eab45f");
  g.addColorStop(1, "#e0a24e");
  ctx.fillStyle = g;
  ctx.fillRect(cam.x - 4, cam.y - 4, W + 8, H + 8);

  // Dune contour bands: shaded ridge + sunlit crest line.
  for (const d of DUNES) {
    if (!visible(cam, W, H, d.x, d.y, 700)) continue;
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(d.rot);
    ctx.fillStyle = d.tone > 0.5 ? "rgba(214,150,70,0.35)" : "rgba(198,128,55,0.30)";
    ellipse(ctx, 0, d.ry * 0.35, d.rx, d.ry);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,226,160,0.55)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, d.rx, d.ry, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.strokeStyle = "rgba(170,105,40,0.35)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, d.ry * 0.4, d.rx * 0.82, d.ry * 0.8, 0, Math.PI * 0.1, Math.PI * 0.9);
    ctx.stroke();
    ctx.restore();
  }

  // Salt flats: pale cracked pan.
  const salt = LANDMARKS.find((l) => l.id === "salt");
  if (visible(cam, W, H, salt.x, salt.y, 700)) {
    ctx.fillStyle = "#f6ecd8";
    ellipse(ctx, salt.x, salt.y, 430, 250, -0.15); ctx.fill();
    ctx.fillStyle = "rgba(232,214,180,0.8)";
    ellipse(ctx, salt.x - 60, salt.y + 30, 320, 180, -0.15); ctx.fill();
    ctx.strokeStyle = "rgba(190,165,125,0.7)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(salt.x + Math.cos(a) * 60, salt.y + Math.sin(a) * 35);
      ctx.lineTo(salt.x + Math.cos(a + 0.4) * (200 + (i % 4) * 55), salt.y + Math.sin(a + 0.4) * (120 + (i % 3) * 40));
      ctx.stroke();
    }
  }

  for (const s of SPECKLES) {
    if (!visible(cam, W, H, s.x, s.y, 20)) continue;
    ctx.fillStyle = s.tone > 0.5 ? "rgba(180,115,45,0.5)" : "rgba(255,230,175,0.55)";
    ellipse(ctx, s.x, s.y, s.r, s.r * 0.6);
    ctx.fill();
  }

  // World edge: darker rim so the playable bounds read clearly.
  ctx.strokeStyle = "rgba(120,65,20,0.8)";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, WORLD.w - 10, WORLD.h - 10);
  void sunset;
}

// ---------------------------------------------------------------- route
export function drawRoute(ctx, time) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(ROUTE[0][0], ROUTE[0][1]);
    for (let i = 1; i < ROUTE.length - 1; i++) {
      const mx = (ROUTE[i][0] + ROUTE[i + 1][0]) / 2;
      const my = (ROUTE[i][1] + ROUTE[i + 1][1]) / 2;
      ctx.quadraticCurveTo(ROUTE[i][0], ROUTE[i][1], mx, my);
    }
    ctx.lineTo(ROUTE[ROUTE.length - 1][0], ROUTE[ROUTE.length - 1][1]);
  };
  ctx.strokeStyle = "rgba(122,66,18,0.85)";
  ctx.lineWidth = 13;
  ctx.setLineDash([26, 18]);
  ctx.lineDashOffset = -time * 30;
  path(); ctx.stroke();
  ctx.strokeStyle = "#fff3cf";
  ctx.lineWidth = 7;
  path(); ctx.stroke();
  ctx.setLineDash([]);

  // Little courier flags at each bend.
  for (let i = 1; i < ROUTE.length - 1; i++) {
    const [x, y] = ROUTE[i];
    ctx.strokeStyle = "#6e3d14";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 34); ctx.stroke();
    ctx.fillStyle = i % 2 ? "#c8402a" : "#1f7a72";
    ctx.beginPath();
    ctx.moveTo(x, y - 34); ctx.lineTo(x + 22, y - 27); ctx.lineTo(x, y - 20);
    ctx.closePath(); ctx.fill();
  }
}

// ---------------------------------------------------------------- nature
function drawPalm(ctx, x, y, s, lean, time) {
  shadow(ctx, x, y, 34 * s, 12 * s);
  ctx.strokeStyle = "#8a5a2b";
  ctx.lineWidth = 9 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * 18 * s, y - 55 * s, x + lean * 42 * s, y - 96 * s);
  ctx.stroke();
  ctx.strokeStyle = "rgba(110,66,28,0.8)";
  ctx.lineWidth = 2.5 * s;
  for (let i = 1; i <= 4; i++) {
    const t = i / 5;
    const px = x + lean * 42 * s * t * t, py = y - 96 * s * t;
    ctx.beginPath(); ctx.moveTo(px - 5 * s, py); ctx.lineTo(px + 5 * s, py - 3 * s); ctx.stroke();
  }
  const tx = x + lean * 42 * s, ty = y - 96 * s;
  const sway = Math.sin(time * 1.3 + x * 0.01) * 0.05;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + sway;
    const len = (58 + (i % 3) * 10) * s;
    ctx.strokeStyle = i % 2 ? "#2e7d46" : "#3c9957";
    ctx.lineWidth = 6 * s;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(
      tx + Math.cos(a) * len * 0.6, ty + Math.sin(a) * len * 0.35 - 20 * s,
      tx + Math.cos(a) * len, ty + Math.sin(a) * len * 0.55 + 16 * s);
    ctx.stroke();
  }
  ctx.fillStyle = "#7a4a1e";
  for (const [dx, dy] of [[-7, 4], [6, 6], [0, 11]]) {
    ellipse(ctx, tx + dx * s, ty + dy * s, 6 * s, 6 * s); ctx.fill();
  }
}

function drawScatterItem(ctx, it) {
  const { x, y, s } = it;
  if (it.kind === "rock") {
    shadow(ctx, x, y, 30 * s, 11 * s);
    const pts = [[-30, 6], [-18, -16], [2, -26], [24, -12], [30, 8], [8, 14], [-14, 14]];
    ctx.fillStyle = "#9c6b4a";
    ctx.beginPath();
    pts.forEach(([px, py], i) => i ? ctx.lineTo(x + px * s, y + py * s) : ctx.moveTo(x + px * s, y + py * s));
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#b9835c";
    ctx.beginPath();
    ctx.moveTo(x - 18 * s, y - 16 * s); ctx.lineTo(x + 2 * s, y - 26 * s);
    ctx.lineTo(x + 24 * s, y - 12 * s); ctx.lineTo(x + 4 * s, y - 4 * s);
    ctx.lineTo(x - 12 * s, y - 6 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(90,50,25,0.6)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 12 * s, y - 6 * s); ctx.lineTo(x - 4 * s, y + 10 * s); ctx.stroke();
  } else if (it.kind === "cactus") {
    shadow(ctx, x, y, 22 * s, 9 * s);
    ctx.fillStyle = "#2f7d4f";
    rr(ctx, x - 9 * s, y - 62 * s, 18 * s, 64 * s, 9 * s); ctx.fill();
    rr(ctx, x - 26 * s, y - 44 * s, 12 * s, 30 * s, 6 * s); ctx.fill();
    rr(ctx, x - 26 * s, y - 44 * s, 20 * s, 11 * s, 5 * s); ctx.fill();
    rr(ctx, x + 14 * s, y - 52 * s, 12 * s, 34 * s, 6 * s); ctx.fill();
    rr(ctx, x + 4 * s, y - 52 * s, 20 * s, 11 * s, 5 * s); ctx.fill();
    ctx.fillStyle = "#e86a8a";
    ellipse(ctx, x, y - 66 * s, 6 * s, 5 * s); ctx.fill();
    ctx.strokeStyle = "rgba(20,70,40,0.55)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 3 * s, y - 58 * s); ctx.lineTo(x - 3 * s, y - 6 * s); ctx.stroke();
  } else if (it.kind === "bones") {
    ctx.strokeStyle = "#f3e9d2"; ctx.lineWidth = 5 * s; ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const bx = x + (i - 1.5) * 16 * s;
      ctx.beginPath();
      ctx.arc(bx, y, 15 * s, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(x - 34 * s, y + 4 * s); ctx.lineTo(x + 34 * s, y + 4 * s); ctx.stroke();
    ctx.fillStyle = "#f3e9d2";
    ellipse(ctx, x + 44 * s, y + 2 * s, 11 * s, 9 * s); ctx.fill();
    ctx.fillStyle = "#8a6a45";
    ellipse(ctx, x + 47 * s, y, 3 * s, 3.5 * s); ctx.fill();
  } else if (it.kind === "shrub") {
    shadow(ctx, x, y, 20 * s, 7 * s, 0.15);
    ctx.strokeStyle = "#7d7a3a"; ctx.lineWidth = 3 * s; ctx.lineCap = "round";
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.35 + it.seed;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * 14 * s, y + Math.sin(a) * 14 * s,
        x + Math.cos(a) * 24 * s, y + Math.sin(a) * 24 * s + 4 * s);
      ctx.stroke();
    }
    ctx.fillStyle = "#a8a04c";
    ellipse(ctx, x, y - 12 * s, 15 * s, 9 * s); ctx.fill();
  } else {
    ctx.fillStyle = "#b98a5e";
    ellipse(ctx, x, y, 12 * s, 7 * s); ctx.fill();
    ctx.fillStyle = "#cfa06e";
    ellipse(ctx, x - 3 * s, y - 3 * s, 7 * s, 4 * s); ctx.fill();
  }
}

// ---------------------------------------------------------------- people & animals
function drawNPC(ctx, x, y, robe, scarf, time, wave = false) {
  const bob = Math.sin(time * 2 + x * 0.05) * 1.6;
  shadow(ctx, x, y, 15, 6);
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(x - 13, y);
  ctx.quadraticCurveTo(x - 11, y - 34 + bob, x, y - 38 + bob);
  ctx.quadraticCurveTo(x + 11, y - 34 + bob, x + 13, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.fillRect(x - 12, y - 18 + bob, 24, 5); // sash shadow
  ctx.fillStyle = "#e8b98a";
  ellipse(ctx, x, y - 46 + bob, 9.5, 10.5); ctx.fill();
  ctx.fillStyle = scarf;
  ctx.beginPath();
  ctx.arc(x, y - 49 + bob, 10.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(x + 12, y - 34 + bob, x + 7, y - 30 + bob);
  ctx.lineTo(x - 7, y - 30 + bob);
  ctx.quadraticCurveTo(x - 12, y - 36 + bob, x - 10.5, y - 49 + bob);
  ctx.fill();
  ctx.fillStyle = "#3a2410";
  ellipse(ctx, x - 3.4, y - 45 + bob, 1.5, 1.9); ctx.fill();
  ellipse(ctx, x + 3.4, y - 45 + bob, 1.5, 1.9); ctx.fill();
  if (wave) {
    const w = Math.sin(time * 6) * 0.5;
    ctx.strokeStyle = robe; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + 9, y - 32 + bob);
    ctx.lineTo(x + 22, y - 52 + bob + w * 8);
    ctx.stroke();
    ctx.fillStyle = "#e8b98a";
    ellipse(ctx, x + 22, y - 53 + bob + w * 8, 4, 4); ctx.fill();
  }
}

function drawCamel(ctx, x, y, s, flip, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip * s, s);
  shadow(ctx, 0, 4, 52, 13);
  ctx.strokeStyle = "#a9743c"; ctx.lineWidth = 8; ctx.lineCap = "round";
  for (const lx of [-32, -18, 24, 38]) {
    ctx.beginPath(); ctx.moveTo(lx, -18); ctx.lineTo(lx + (lx < 0 ? -3 : 3), 8); ctx.stroke();
  }
  ctx.fillStyle = "#c08a4c";
  ellipse(ctx, 0, -34, 52, 24); ctx.fill();
  ellipse(ctx, -6, -56, 20, 15); ctx.fill(); // hump
  ctx.strokeStyle = "#c08a4c"; ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(42, -42);
  ctx.quadraticCurveTo(62, -58, 64, -82 + Math.sin(time * 1.4 + x) * 3);
  ctx.stroke();
  ctx.fillStyle = "#c08a4c";
  ellipse(ctx, 72, -86 + Math.sin(time * 1.4 + x) * 3, 13, 8, 0.25); ctx.fill();
  ctx.fillStyle = "#8a5a2b";
  ellipse(ctx, 80, -83 + Math.sin(time * 1.4 + x) * 3, 4, 3); ctx.fill();
  ctx.fillStyle = "#a83226"; // saddle blanket
  rr(ctx, -24, -62, 38, 26, 5); ctx.fill();
  ctx.fillStyle = "#e8b13c";
  ctx.fillRect(-24, -44, 38, 5);
  ctx.fillStyle = "#7a4a1e"; // packs
  rr(ctx, -40, -52, 16, 20, 4); ctx.fill();
  rr(ctx, 16, -52, 16, 20, 4); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- buildings
function drawStall(ctx, x, y, awning, goods, time) {
  shadow(ctx, x, y + 26, 78, 16);
  ctx.fillStyle = "#8a5a2b";
  ctx.fillRect(x - 62, y - 6, 124, 34);            // counter
  ctx.fillStyle = "#a06a34";
  ctx.fillRect(x - 62, y - 6, 124, 8);
  for (const px of [-58, 58]) {                     // posts
    ctx.fillStyle = "#6e421c";
    ctx.fillRect(x + px - 3, y - 74, 6, 74);
  }
  // Striped awning with scalloped edge.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? "#fff2da" : awning;
    ctx.beginPath();
    const ax = x - 72 + i * 24;
    ctx.moveTo(ax, y - 74);
    ctx.lineTo(ax + 24, y - 74);
    ctx.lineTo(ax + 28, y - 46);
    ctx.quadraticCurveTo(ax + 14, y - 38, ax - 2, y - 46);
    ctx.closePath(); ctx.fill();
  }
  // Goods on the counter.
  goods.forEach((c, i) => {
    const gx = x - 44 + i * 28;
    ctx.fillStyle = c;
    ellipse(ctx, gx, y - 14, 13, 9); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ellipse(ctx, gx - 4, y - 18, 5, 3.5); ctx.fill();
  });
  // Jars beside the stall.
  for (const [jx, jc] of [[-78, "#b45a32"], [74, "#2f7d8a"]]) {
    ctx.fillStyle = jc;
    ctx.beginPath();
    ctx.moveTo(x + jx - 7, y + 26);
    ctx.quadraticCurveTo(x + jx - 13, y + 6, x + jx - 5, y - 2);
    ctx.lineTo(x + jx + 5, y - 2);
    ctx.quadraticCurveTo(x + jx + 13, y + 6, x + jx + 7, y + 26);
    ctx.closePath(); ctx.fill();
  }
  void time;
}

function drawCrate(ctx, x, y, s = 1) {
  shadow(ctx, x, y + 16 * s, 24 * s, 7 * s);
  ctx.fillStyle = "#a06a34";
  rr(ctx, x - 22 * s, y - 20 * s, 44 * s, 38 * s, 4 * s); ctx.fill();
  ctx.strokeStyle = "#6e421c"; ctx.lineWidth = 3 * s;
  rr(ctx, x - 22 * s, y - 20 * s, 44 * s, 38 * s, 4 * s); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 22 * s, y - 20 * s); ctx.lineTo(x + 22 * s, y + 18 * s);
  ctx.moveTo(x + 22 * s, y - 20 * s); ctx.lineTo(x - 22 * s, y + 18 * s);
  ctx.stroke();
  ctx.fillStyle = "#fff6e6";
  ellipse(ctx, x, y - 1 * s, 11 * s, 11 * s); ctx.fill();
  ctx.fillStyle = "#c8402a";
  ctx.fillRect(x - 2.6 * s, y - 8.5 * s, 5.2 * s, 15 * s);
  ctx.fillRect(x - 7.5 * s, y - 3.6 * s, 15 * s, 5.2 * s);
}

function drawOasis(ctx, l, time, stage) {
  const { x, y } = l;
  // Green oasis ground + pond.
  ctx.fillStyle = "rgba(92,150,72,0.55)";
  ellipse(ctx, x - 40, y + 40, 360, 230); ctx.fill();
  ctx.fillStyle = "rgba(110,170,84,0.5)";
  ellipse(ctx, x - 90, y + 90, 260, 160); ctx.fill();
  const pg = ctx.createRadialGradient(x - 190, y + 130, 20, x - 190, y + 130, 190);
  pg.addColorStop(0, "#7fd4e8");
  pg.addColorStop(1, "#2f8fb5");
  ctx.fillStyle = pg;
  ellipse(ctx, x - 190, y + 140, 185, 95, -0.1); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x - 190, y + 140, 60 + i * 45 + Math.sin(time * 2 + i) * 5, 30 + i * 22, -0.1, Math.PI * 0.15, Math.PI * 0.75);
    ctx.stroke();
  }
  // Palms around pond and market.
  const palms = [[-330, 60, 1.1, -0.7], [-260, 210, 1.25, 0.5], [-90, 240, 1.0, -0.4],
    [180, 190, 1.15, 0.6], [300, 40, 1.0, -0.5], [-350, -120, 1.2, 0.4], [250, -170, 1.05, -0.6]];
  for (const [dx, dy, s, lean] of palms) drawPalm(ctx, x + dx, y + dy, s, lean, time);

  drawStall(ctx, x - 150, y - 90, "#c8402a", ["#e8873a", "#d94f30", "#f2c14e", "#c8402a"], time);
  drawStall(ctx, x + 190, y - 130, "#1f7a72", ["#3c9957", "#7ab648", "#2e7d46", "#a8c256"], time);
  drawStall(ctx, x + 60, y + 150, "#7a4a9e", ["#8e5bb5", "#c86ab0", "#e8a13c", "#7a4a9e"], time);
  // Medicine stall (quest giver) with red-cross sign.
  drawStall(ctx, PHARMACIST.x + 40, PHARMACIST.y - 30, "#e8e2d2", ["#fff6e6", "#f2d8a0", "#fff6e6", "#f2d8a0"], time);
  ctx.fillStyle = "#fff6e6";
  rr(ctx, PHARMACIST.x + 96, PHARMACIST.y - 148, 46, 46, 7); ctx.fill();
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 3;
  rr(ctx, PHARMACIST.x + 96, PHARMACIST.y - 148, 46, 46, 7); ctx.stroke();
  ctx.fillStyle = "#c8402a";
  ctx.fillRect(PHARMACIST.x + 114, PHARMACIST.y - 140, 10, 30);
  ctx.fillRect(PHARMACIST.x + 104, PHARMACIST.y - 130, 30, 10);

  drawCamel(ctx, x - 300, y - 60, 0.95, 1, time);
  drawCamel(ctx, x + 320, y + 120, 0.85, -1, time + 2);
  drawNPC(ctx, PHARMACIST.x, PHARMACIST.y, "#f2ead8", "#c8402a", time, stage === 0);
  drawNPC(ctx, x - 150, y - 30, "#2f6d8a", "#f2c14e", time + 1);
  drawNPC(ctx, x + 130, y + 60, "#b45a32", "#1f7a72", time + 2);
  drawNPC(ctx, x - 40, y + 210, "#7a4a9e", "#fff2da", time + 3);
  if (stage === 0) drawCrate(ctx, PHARMACIST.x - 52, PHARMACIST.y + 26, 1);
  // Rugs + lanterns.
  ctx.fillStyle = "#a83226";
  ctx.save(); ctx.translate(x - 20, y + 30); ctx.rotate(0.2);
  ctx.fillRect(-52, -26, 104, 52);
  ctx.strokeStyle = "#e8b13c"; ctx.lineWidth = 4; ctx.strokeRect(-44, -18, 88, 36);
  ctx.restore();
}

function rockMass(ctx, pts, base, light, dark) {
  ctx.fillStyle = base;
  ctx.beginPath();
  pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
  ctx.closePath(); ctx.fill();
  // Strata bands clipped to the mass.
  ctx.save();
  ctx.clip();
  const ys = pts.map((p) => p[1]);
  const y0 = Math.min(...ys), y1 = Math.max(...ys);
  for (let y = y0 + 26; y < y1; y += 44) {
    ctx.fillStyle = (Math.floor(y / 44) % 2) ? light : dark;
    ctx.globalAlpha = 0.5;
    ctx.fillRect(1900, y, 1200, 20);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.strokeStyle = "rgba(62,30,10,0.9)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
  ctx.closePath(); ctx.stroke();
}

function drawCanyon(ctx, l, time, part = "walls") {
  const { x, y } = l;
  if (part === "pillars") { drawArchPillars(ctx, l); return; }
  // Canyon floor: cooler shaded gravel corridor.
  ctx.fillStyle = "rgba(190,120,70,0.45)";
  ellipse(ctx, x, y + 30, 640, 300, -0.32); ctx.fill();
  // North wall (close enough to frame the corridor on screen).
  rockMass(ctx, [
    [x - 760, y - 300], [x - 520, y - 238], [x - 300, y - 285], [x - 60, y - 232],
    [x + 200, y - 278], [x + 470, y - 228], [x + 720, y - 285], [x + 780, y - 380],
    [x + 780, y - 660], [x - 760, y - 660],
  ], "#8f4c26", "#b96f40", "#6e3618");
  // South wall.
  rockMass(ctx, [
    [x - 780, y + 300], [x - 500, y + 228], [x - 220, y + 282], [x + 80, y + 222],
    [x + 380, y + 275], [x + 650, y + 218], [x + 780, y + 300], [x + 780, y + 620],
    [x - 780, y + 620],
  ], "#7e4020", "#a85f38", "#5f2c12");
  // Rock spires silhouetted on the north rim.
  for (const [dx, h] of [[-560, 74], [-180, 56], [330, 82], [600, 62]]) {
    ctx.fillStyle = "#6e3618";
    ctx.beginPath();
    ctx.moveTo(x + dx - 42, y - 252);
    ctx.lineTo(x + dx - 12, y - 252 - h);
    ctx.lineTo(x + dx + 16, y - 252 - h * 0.82);
    ctx.lineTo(x + dx + 44, y - 252);
    ctx.closePath(); ctx.fill();
  }
  // Fallen boulders at wall feet.
  for (const [dx, dy, s] of [[-480, -300, 1.5], [520, -270, 1.3], [-380, 220, 1.4], [470, 200, 1.6], [150, -300, 1.1]]) {
    drawScatterItem(ctx, { kind: "rock", x: x + dx, y: y + dy, s, seed: 0.4 });
  }
  void time;
}

function drawArchPillars(ctx, l) {
  const { x, y } = l;
  for (const dx of [-150, 150]) {
    shadow(ctx, x + dx, y + 60, 62, 18);
    const g = ctx.createLinearGradient(x + dx - 55, y, x + dx + 55, y);
    g.addColorStop(0, "#8a4a28"); g.addColorStop(0.5, "#c47a48"); g.addColorStop(1, "#7e4020");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x + dx - 58, y + 70);
    ctx.lineTo(x + dx - 44, y - 130);
    ctx.lineTo(x + dx + 44, y - 130);
    ctx.lineTo(x + dx + 58, y + 70);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(80,38,16,0.55)"; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const ly = y - 90 + i * 42;
      ctx.beginPath();
      ctx.moveTo(x + dx - 52 + i * 2, ly);
      ctx.quadraticCurveTo(x + dx, ly + 8, x + dx + 52 - i * 2, ly);
      ctx.stroke();
    }
  }
}

export function drawArchBeam(ctx, l) {
  const { x, y } = l;
  // The great stone lintel spanning the pillars — rider passes beneath.
  const g = ctx.createLinearGradient(x, y - 235, x, y - 110);
  g.addColorStop(0, "#d08a52"); g.addColorStop(0.6, "#b96f40"); g.addColorStop(1, "#8a4a28");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 215, y - 118);
  ctx.quadraticCurveTo(x - 120, y - 225, x, y - 232);
  ctx.quadraticCurveTo(x + 130, y - 228, x + 215, y - 118);
  ctx.lineTo(x + 196, y - 96);
  ctx.quadraticCurveTo(x, y - 158, x - 196, y - 96);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(80,38,16,0.65)"; ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = "rgba(90,45,20,0.5)"; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 180, y - 150);
  ctx.quadraticCurveTo(x, y - 205, x + 180, y - 150);
  ctx.stroke();
  // Cracks + a brave shrub on top.
  ctx.beginPath();
  ctx.moveTo(x - 60, y - 215); ctx.lineTo(x - 44, y - 175); ctx.lineTo(x - 58, y - 150);
  ctx.moveTo(x + 90, y - 208); ctx.lineTo(x + 78, y - 168);
  ctx.stroke();
  drawScatterItem(ctx, { kind: "shrub", x: x + 30, y: y - 228, s: 0.9, seed: 0.2 });
}

function drawTower(ctx, l, time, stage) {
  const { x, y } = l;
  ctx.fillStyle = "rgba(160,120,80,0.35)";
  ellipse(ctx, x, y + 90, 300, 150); ctx.fill();
  // Broken fence + crates.
  ctx.strokeStyle = "#6e421c"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const fx = x - 230 + i * 46;
    ctx.beginPath(); ctx.moveTo(fx, y + 150); ctx.lineTo(fx + (i % 2 ? 4 : -3), y + 108); ctx.stroke();
  }
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 235, y + 128); ctx.lineTo(x - 5, y + 122); ctx.stroke();
  drawCrate(ctx, x + 150, y + 130, 0.9);
  drawCrate(ctx, x + 205, y + 150, 0.75);

  shadow(ctx, x, y + 95, 110, 26);
  // Tapered stone tower.
  const g = ctx.createLinearGradient(x - 95, y, x + 95, y);
  g.addColorStop(0, "#8f7355"); g.addColorStop(0.45, "#c2a37c"); g.addColorStop(1, "#7d6247");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - 92, y + 95);
  ctx.lineTo(x - 66, y - 190);
  ctx.lineTo(x + 66, y - 190);
  ctx.lineTo(x + 92, y + 95);
  ctx.closePath(); ctx.fill();
  // Stone courses.
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = "rgba(90,66,40,0.45)"; ctx.lineWidth = 3;
  for (let ly = y - 160; ly < y + 95; ly += 36) {
    ctx.beginPath(); ctx.moveTo(x - 100, ly); ctx.lineTo(x + 100, ly + 6); ctx.stroke();
    for (let vx = -70; vx <= 70; vx += 46) {
      ctx.beginPath();
      ctx.moveTo(x + vx + ((ly / 36) % 2) * 20, ly);
      ctx.lineTo(x + vx + ((ly / 36) % 2) * 20, ly + 36);
      ctx.stroke();
    }
  }
  // Weather stain + crack.
  ctx.fillStyle = "rgba(90,60,35,0.35)";
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 190); ctx.lineTo(x + 66, y - 190);
  ctx.lineTo(x + 92, y + 95); ctx.lineTo(x + 55, y + 95);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // Battlements (one corner crumbled).
  ctx.fillStyle = "#b08d63";
  for (let i = 0; i < 5; i++) {
    if (i === 4) continue;
    ctx.fillRect(x - 72 + i * 31, y - 222, 22, 34);
  }
  ctx.fillRect(x - 78, y - 196, 156, 12);
  // Windows: one lamplit.
  ctx.fillStyle = "#3a2410";
  rr(ctx, x - 16, y - 150, 32, 46, 14); ctx.fill();
  const glow = 0.75 + Math.sin(time * 7) * 0.15;
  ctx.fillStyle = `rgba(255,196,80,${glow})`;
  rr(ctx, x - 11, y - 145, 22, 36, 10); ctx.fill();
  ctx.fillStyle = "#2c1a0c";
  rr(ctx, x - 44, y - 60, 24, 34, 10); ctx.fill();
  rr(ctx, x + 26, y - 30, 24, 34, 10); ctx.fill();
  // Door + steps.
  ctx.fillStyle = "#4a2c14";
  rr(ctx, x - 24, y + 28, 48, 68, 20); ctx.fill();
  ctx.strokeStyle = "#2c1a0c"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.lineTo(x, y + 96); ctx.stroke();
  ctx.fillStyle = "#e8b13c";
  ellipse(ctx, x - 8, y + 64, 3.5, 3.5); ctx.fill();
  ellipse(ctx, x + 8, y + 64, 3.5, 3.5); ctx.fill();
  // Flag.
  ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y - 222); ctx.lineTo(x, y - 286); ctx.stroke();
  const fw = Math.sin(time * 5) * 6;
  ctx.fillStyle = "#c8402a";
  ctx.beginPath();
  ctx.moveTo(x, y - 286);
  ctx.quadraticCurveTo(x + 30, y - 282 + fw, x + 58, y - 274 + fw);
  ctx.quadraticCurveTo(x + 30, y - 264 + fw * 0.5, x, y - 258);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff2da";
  ellipse(ctx, x + 20, y - 272 + fw * 0.6, 6, 6); ctx.fill();

  drawNPC(ctx, KEEPER.x, KEEPER.y, "#5a6d3a", "#e8dcc0", time, stage === 1);
  drawCamel(ctx, x + 260, y + 60, 0.8, -1, time + 4);
}

function drawExtra(ctx, l, time) {
  const { x, y, id } = l;
  if (id === "palms") {
    ctx.fillStyle = "rgba(92,150,72,0.45)";
    ellipse(ctx, x, y + 30, 280, 170); ctx.fill();
    ctx.fillStyle = "#4aa8c8";
    ellipse(ctx, x - 40, y + 70, 120, 58); ctx.fill();
    const ps = [[-170, -40, 1.2, -0.6], [-60, -90, 1.35, 0.4], [70, -70, 1.15, -0.5],
      [170, 0, 1.25, 0.6], [-190, 90, 1.05, 0.5], [140, 110, 1.1, -0.4], [10, -140, 1.0, 0.3]];
    for (const [dx, dy, s, lean] of ps) drawPalm(ctx, x + dx, y + dy, s, lean, time);
  } else if (id === "post") {
    for (const [dx, dy, c] of [[-150, -30, "#e8dcc0"], [30, -80, "#d9c49a"], [170, 10, "#e8dcc0"]]) {
      shadow(ctx, x + dx, y + dy + 40, 85, 18);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(x + dx - 85, y + dy + 42);
      ctx.lineTo(x + dx, y + dy - 78);
      ctx.lineTo(x + dx + 85, y + dy + 42);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(160,120,70,0.55)";
      ctx.beginPath();
      ctx.moveTo(x + dx, y + dy - 78);
      ctx.lineTo(x + dx + 85, y + dy + 42);
      ctx.lineTo(x + dx + 30, y + dy + 42);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#4a2c14";
      ctx.beginPath();
      ctx.moveTo(x + dx - 20, y + dy + 42);
      ctx.lineTo(x + dx, y + dy - 26);
      ctx.lineTo(x + dx + 20, y + dy + 42);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#c8402a";
      ctx.beginPath();
      ctx.moveTo(x + dx, y + dy - 78);
      ctx.lineTo(x + dx + 30, y + dy - 70);
      ctx.lineTo(x + dx, y + dy - 62);
      ctx.closePath(); ctx.fill();
    }
    drawCamel(ctx, x - 60, y + 130, 0.9, 1, time);
    drawCamel(ctx, x + 150, y + 150, 0.8, 1, time + 1.5);
    drawNPC(ctx, x + 40, y + 90, "#8a4a6d", "#f2c14e", time);
    // Campfire.
    ctx.fillStyle = "#5a3a1a";
    ellipse(ctx, x - 170, y + 120, 26, 12); ctx.fill();
    const fl = 1 + Math.sin(time * 11) * 0.18;
    ctx.fillStyle = "#e8873a";
    ctx.beginPath();
    ctx.moveTo(x - 186, y + 118);
    ctx.quadraticCurveTo(x - 170, y + 118 - 44 * fl, x - 154, y + 118);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.moveTo(x - 178, y + 118);
    ctx.quadraticCurveTo(x - 170, y + 118 - 28 * fl, x - 162, y + 118);
    ctx.closePath(); ctx.fill();
  } else if (id === "well") {
    ctx.fillStyle = "rgba(92,150,72,0.4)";
    ellipse(ctx, x, y + 20, 200, 125); ctx.fill();
    drawPalm(ctx, x - 150, y - 30, 1.15, 0.55, time);
    drawPalm(ctx, x + 160, y + 40, 1.0, -0.5, time);
    shadow(ctx, x, y + 34, 74, 18);
    ctx.fillStyle = "#9c8468";
    ellipse(ctx, x, y + 16, 72, 34); ctx.fill();
    ctx.fillStyle = "#b89a76";
    ellipse(ctx, x, y + 4, 72, 34); ctx.fill();
    ctx.fillStyle = "#1d3a4a";
    ellipse(ctx, x, y + 2, 50, 22); ctx.fill();
    ctx.fillStyle = "rgba(127,212,232,0.8)";
    ellipse(ctx, x - 12, y - 3, 26, 9); ctx.fill();
    ctx.strokeStyle = "rgba(90,66,40,0.6)"; ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 52, y + 4 + Math.sin(a) * 24);
      ctx.lineTo(x + Math.cos(a) * 72, y + 6 + Math.sin(a) * 34);
      ctx.stroke();
    }
    ctx.fillStyle = "#6e421c";
    ctx.fillRect(x - 62, y - 104, 9, 104);
    ctx.fillRect(x + 53, y - 104, 9, 104);
    ctx.fillRect(x - 70, y - 112, 140, 10);
    ctx.strokeStyle = "#4a2c14"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - 104); ctx.lineTo(x, y - 44); ctx.stroke();
    ctx.fillStyle = "#8a5a2b";
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 46); ctx.lineTo(x + 15, y - 46);
    ctx.lineTo(x + 11, y - 18); ctx.lineTo(x - 11, y - 18);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#4aa8c8";
    ellipse(ctx, x, y - 45, 14, 4.5); ctx.fill();
  } else if (id === "ruins") {
    ctx.fillStyle = "rgba(170,130,90,0.4)";
    ellipse(ctx, x, y + 40, 320, 180); ctx.fill();
    const cols = [[-190, -20, 150], [-95, -50, 205], [10, -60, 120], [115, -45, 185], [210, -10, 95]];
    for (const [dx, dy, h] of cols) {
      shadow(ctx, x + dx, y + dy + 46, 34, 11);
      const g = ctx.createLinearGradient(x + dx - 24, y, x + dx + 24, y);
      g.addColorStop(0, "#a8906c"); g.addColorStop(0.5, "#d8c096"); g.addColorStop(1, "#96805e");
      ctx.fillStyle = g;
      ctx.fillRect(x + dx - 23, y + dy + 44 - h, 46, h);
      ctx.fillRect(x + dx - 30, y + dy + 44 - h - 14, 60, 16);
      ctx.fillRect(x + dx - 30, y + dy + 30, 60, 16);
      ctx.strokeStyle = "rgba(110,85,55,0.55)"; ctx.lineWidth = 3;
      for (const fx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(x + dx + fx, y + dy + 40 - h);
        ctx.lineTo(x + dx + fx, y + dy + 28);
        ctx.stroke();
      }
    }
    // Fallen column drums.
    for (const [dx, dy] of [[-60, 110], [30, 130], [120, 105]]) {
      ctx.fillStyle = "#c8ae84";
      ellipse(ctx, x + dx, y + dy, 34, 20); ctx.fill();
      ctx.strokeStyle = "rgba(110,85,55,0.6)"; ctx.lineWidth = 3;
      ellipse(ctx, x + dx, y + dy, 22, 12); ctx.stroke();
    }
  } else if (id === "dunes") {
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = i % 2 ? "rgba(255,226,160,0.7)" : "rgba(180,115,45,0.55)";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(x, y + i * 46 - 60, 330 - i * 34, 105 - i * 10, -0.12, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    drawSignpost(ctx, x - 60, y + 130);
  } else if (id === "salt") {
    drawSignpost(ctx, x + 300, y - 150);
    drawScatterItem(ctx, { kind: "bones", x: x - 210, y: y + 90, s: 1.3, seed: 0.5 });
  }
}

function drawSignpost(ctx, x, y) {
  shadow(ctx, x, y, 20, 7);
  ctx.fillStyle = "#6e421c";
  ctx.fillRect(x - 4, y - 78, 8, 80);
  ctx.fillStyle = "#a06a34";
  rr(ctx, x - 4, y - 80, 74, 22, 4); ctx.fill();
  rr(ctx, x - 66, y - 52, 66, 20, 4); ctx.fill();
  ctx.fillStyle = "#fff2da";
  ctx.font = `bold 15px ${FONT}`;
  ctx.textAlign = "center";
  ctx.fillText("信使路 →", x + 34, y - 64);
  ctx.fillText("← 绿洲", x - 34, y - 37);
}

// ---------------------------------------------------------------- parcels & storms
function drawParcel(ctx, p, time) {
  const bob = Math.sin(time * 2.6 + p.bob) * 5;
  const glow = ctx.createRadialGradient(p.x, p.y + bob, 4, p.x, p.y + bob, 52);
  glow.addColorStop(0, "rgba(255,214,90,0.75)");
  glow.addColorStop(1, "rgba(255,214,90,0)");
  ctx.fillStyle = glow;
  ellipse(ctx, p.x, p.y + bob, 52, 40); ctx.fill();
  shadow(ctx, p.x, p.y + 20, 20, 7, 0.25);
  if (p.kind === "parcel") {
    ctx.fillStyle = "#e8b13c";
    rr(ctx, p.x - 19, p.y - 16 + bob, 38, 32, 5); ctx.fill();
    ctx.strokeStyle = "#9c6a14"; ctx.lineWidth = 3;
    rr(ctx, p.x - 19, p.y - 16 + bob, 38, 32, 5); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - 16 + bob); ctx.lineTo(p.x, p.y + 16 + bob);
    ctx.moveTo(p.x - 19, p.y + bob); ctx.lineTo(p.x + 19, p.y + bob);
    ctx.stroke();
    ctx.fillStyle = "#c8402a";
    ellipse(ctx, p.x, p.y + bob, 6, 6); ctx.fill();
  } else {
    ctx.fillStyle = "#2f8fb5";
    rr(ctx, p.x - 12, p.y - 20 + bob, 24, 38, 9); ctx.fill();
    ctx.fillStyle = "#7fd4e8";
    rr(ctx, p.x - 12, p.y - 4 + bob, 24, 22, 9); ctx.fill();
    ctx.fillStyle = "#6e421c";
    ctx.fillRect(p.x - 6, p.y - 28 + bob, 12, 10);
  }
}

function drawStorm(ctx, s, time) {
  const g = ctx.createRadialGradient(s.x, s.y, 30, s.x, s.y, s.r);
  g.addColorStop(0, "rgba(196,130,60,0.42)");
  g.addColorStop(0.75, "rgba(205,145,70,0.30)");
  g.addColorStop(1, "rgba(205,145,70,0)");
  ctx.fillStyle = g;
  ellipse(ctx, s.x, s.y, s.r, s.r * 0.78); ctx.fill();
  ctx.strokeStyle = "rgba(255,220,160,0.5)";
  ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    const a0 = time * (0.7 + i * 0.13) + i * 1.7;
    const rad = s.r * (0.3 + i * 0.1);
    ctx.lineWidth = 5 + i;
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, rad, rad * 0.78, 0, a0, a0 + 1.5);
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- player
export function drawPlayer(ctx, st) {
  const p = st.player;
  const t = st.time;
  ctx.save();
  ctx.translate(p.x, p.y);
  shadow(ctx, 6, 16, 52, 15, 0.3);
  ctx.rotate(p.angle);
  const lean = Math.max(-0.22, Math.min(0.22, (p.steer || 0) * Math.min(1, Math.abs(p.speed) / 320) * 0.35));
  ctx.rotate(lean * 0.4);
  const bounce = Math.abs(p.speed) > 20 ? Math.sin(t * 22) * 1.4 : 0;
  ctx.translate(0, bounce);

  // Wheels.
  for (const wx of [-34, 36]) {
    ctx.fillStyle = "#2c2018";
    rr(ctx, wx - 15, -7, 30, 14, 7); ctx.fill();
    ctx.fillStyle = "#574433";
    ellipse(ctx, wx, 0, 6.5, 6.5); ctx.fill();
    ctx.fillStyle = "#c8c8c8";
    ellipse(ctx, wx, 0, 2.6, 2.6); ctx.fill();
  }
  // Frame + tank + seat.
  ctx.strokeStyle = "#8a3324"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-34, 0); ctx.lineTo(-6, -8); ctx.lineTo(22, -4); ctx.lineTo(36, 0);
  ctx.stroke();
  ctx.fillStyle = "#c8402a";
  ctx.beginPath();
  ctx.moveTo(-8, -13);
  ctx.quadraticCurveTo(16, -18, 28, -6);
  ctx.quadraticCurveTo(14, 4, -6, 2);
  ctx.quadraticCurveTo(-14, -6, -8, -13);
  ctx.fill();
  ctx.fillStyle = "#f2c14e";
  ctx.beginPath();
  ctx.moveTo(-4, -11);
  ctx.quadraticCurveTo(12, -14, 22, -7);
  ctx.quadraticCurveTo(10, -3, -2, -4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#4a2c14";
  rr(ctx, -32, -9, 26, 11, 5); ctx.fill(); // seat
  // Front fork + handlebar + headlamp.
  ctx.strokeStyle = "#3a3a3a"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(24, -6); ctx.lineTo(38, -1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22, -16); ctx.lineTo(22, 12); ctx.stroke();
  ctx.fillStyle = "#ffe9a8";
  ellipse(ctx, 40, -4, 6, 6); ctx.fill();
  ctx.strokeStyle = "#8a6a2a"; ctx.lineWidth = 2;
  ellipse(ctx, 40, -4, 6, 6); ctx.stroke();
  // Exhaust.
  ctx.strokeStyle = "#9a9a9a"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(2, 7); ctx.lineTo(-38, 10); ctx.stroke();

  // Medicine crate on the rear rack.
  if (st.carrying) {
    ctx.save();
    ctx.translate(-46, -2);
    ctx.rotate(0.06);
    ctx.fillStyle = "#a06a34";
    rr(ctx, -17, -17, 34, 34, 4); ctx.fill();
    ctx.strokeStyle = "#6e421c"; ctx.lineWidth = 3;
    rr(ctx, -17, -17, 34, 34, 4); ctx.stroke();
    ctx.fillStyle = "#fff6e6";
    ellipse(ctx, 0, 0, 10, 10); ctx.fill();
    ctx.fillStyle = "#c8402a";
    ctx.fillRect(-2.4, -7.5, 4.8, 15);
    ctx.fillRect(-7.5, -2.4, 15, 4.8);
    ctx.restore();
  }

  // Rider: legs, jacket, arms, helmet, flowing scarf.
  ctx.strokeStyle = "#3a4a6d"; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(2, 8); ctx.lineTo(8, 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(0, -10); ctx.stroke();
  ctx.fillStyle = "#1f7a72"; // teal jacket
  ctx.beginPath();
  ctx.moveTo(-20, -12);
  ctx.quadraticCurveTo(-2, -22, 12, -14);
  ctx.quadraticCurveTo(18, -2, 8, 6);
  ctx.quadraticCurveTo(-8, 10, -18, 2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8b13c"; // courier satchel strap
  ctx.save();
  ctx.rotate(0.5);
  ctx.fillRect(-16, -3, 30, 6);
  ctx.restore();
  ctx.strokeStyle = "#1a665e"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(8, -10); ctx.lineTo(21, -14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 2); ctx.lineTo(21, 10); ctx.stroke();
  ctx.fillStyle = "#e8b98a";
  ellipse(ctx, 22, -14, 4.5, 4.5); ctx.fill();
  ellipse(ctx, 22, 10, 4.5, 4.5); ctx.fill();
  // Scarf streaming behind.
  const flap = Math.sin(t * 9) * (3 + Math.abs(p.speed) / 60);
  ctx.fillStyle = "#e8873a";
  ctx.beginPath();
  ctx.moveTo(-2, -16);
  ctx.quadraticCurveTo(-26, -20 + flap, -46 - Math.abs(p.speed) / 14, -12 + flap * 1.6);
  ctx.quadraticCurveTo(-26, -8 + flap * 0.5, -2, -8);
  ctx.closePath(); ctx.fill();
  // Helmet.
  ctx.fillStyle = "#f2ead8";
  ellipse(ctx, 6, -16, 13, 12.5); ctx.fill();
  ctx.fillStyle = "#c8402a";
  ctx.beginPath();
  ctx.ellipse(6, -16, 13, 12.5, 0, Math.PI * 1.08, Math.PI * 1.72);
  ctx.quadraticCurveTo(6, -20, -6, -19);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2c3e50"; // visor
  ctx.beginPath();
  ctx.ellipse(11, -14, 8, 6.5, 0.25, -1.1, 1.2);
  ctx.quadraticCurveTo(12, -9, 6, -10);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------- labels
const LABEL_DY = { oasis: -215, arch: -300, tower: -345, palms: -215, salt: -190, post: -185, dunes: -150, well: -175, ruins: -265 };
export function drawLabel(ctx, l, scale = 1) {
  const text = `${l.zh} ${l.en}`;
  ctx.font = `bold ${Math.round(17 * scale)}px ${FONT}`;
  const w = ctx.measureText(text).width + 26 * scale;
  const x = l.x - w / 2, y = l.y + (LABEL_DY[l.id] || -160) * scale;
  ctx.fillStyle = l.main ? "rgba(74,36,10,0.88)" : "rgba(90,55,22,0.78)";
  rr(ctx, x, y, w, 32 * scale, 16 * scale); ctx.fill();
  ctx.strokeStyle = l.main ? "#f2c14e" : "rgba(242,193,78,0.65)";
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, 32 * scale, 16 * scale); ctx.stroke();
  ctx.fillStyle = "#fff3cf";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, l.x, y + 17 * scale);
  ctx.textBaseline = "alphabetic";
  // Stem dot.
  ctx.fillStyle = "#f2c14e";
  ellipse(ctx, l.x, y + 40 * scale, 4 * scale, 4 * scale); ctx.fill();
}

// ---------------------------------------------------------------- frame
export function drawWorld(ctx, st, W, H) {
  const cam = st.cam;
  ctx.save();
  const shake = st.shake || 0;
  const shx = shake ? (Math.random() - 0.5) * shake : 0;
  const shy = shake ? (Math.random() - 0.5) * shake : 0;
  ctx.translate(-cam.x + shx, -cam.y + shy);

  drawGround(ctx, cam, W, H, st.sunset);

  // Tire tracks.
  ctx.fillStyle = "rgba(140,85,35,0.4)";
  for (const tr of st.tracks) {
    if (!visible(cam, W, H, tr.x, tr.y, 40)) continue;
    ctx.save();
    ctx.translate(tr.x, tr.y);
    ctx.rotate(tr.angle);
    ctx.fillRect(-7, -2.5, 14, 5);
    ctx.restore();
  }

  for (const it of SCATTER) {
    if (visible(cam, W, H, it.x, it.y, 160)) drawScatterItem(ctx, it);
  }
  for (const s of STORMS) {
    if (visible(cam, W, H, s.x, s.y, s.r + 80)) drawStorm(ctx, s, st.time);
  }

  for (const l of LANDMARKS) {
    if (!visible(cam, W, H, l.x, l.y, 820)) continue;
    if (l.id === "oasis") drawOasis(ctx, l, st.time, st.stage);
    else if (l.id === "arch") drawCanyon(ctx, l, st.time);
    else if (l.id === "tower") drawTower(ctx, l, st.time, st.stage);
    else drawExtra(ctx, l, st.time);
  }

  // Dashed courier route painted over the ground (and oasis grass /
  // canyon floor) so it always reads as the path to follow.
  drawRoute(ctx, st.time);
  // Arch pillars over the route dashes at their feet.
  const archLm = LANDMARKS.find((l) => l.id === "arch");
  if (visible(cam, W, H, archLm.x, archLm.y, 700)) drawCanyon(ctx, archLm, st.time, "pillars");

  for (const p of st.parcels) {
    if (!p.taken && visible(cam, W, H, p.x, p.y, 120)) drawParcel(ctx, p, st.time);
  }

  // Quest target ring + bouncing marker.
  if (st.target) {
    const { x, y } = st.target;
    const pulse = 1 + Math.sin(st.time * 4) * 0.14;
    ctx.strokeStyle = "rgba(255,214,90,0.95)";
    ctx.lineWidth = 5;
    ellipse(ctx, x, y + 18, 62 * pulse, 30 * pulse); ctx.stroke();
    ctx.strokeStyle = "rgba(200,64,42,0.9)";
    ctx.lineWidth = 3;
    ellipse(ctx, x, y + 18, 76 * pulse, 38 * pulse); ctx.stroke();
    const by = y - 132 + Math.sin(st.time * 3.4) * 9;
    ctx.fillStyle = "#c8402a";
    ctx.beginPath();
    ctx.moveTo(x, by + 30);
    ctx.quadraticCurveTo(x - 20, by + 2, x - 15, by - 14);
    ctx.arc(x, by - 14, 16, Math.PI, 0);
    ctx.quadraticCurveTo(x + 20, by + 2, x, by + 30);
    ctx.fill();
    ctx.fillStyle = "#fff6e6";
    ctx.font = `bold 24px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("!", x, by - 5);
  }

  drawPlayer(ctx, st);

  // Arch beam over the rider so he visibly passes underneath.
  const arch = LANDMARKS.find((l) => l.id === "arch");
  if (visible(cam, W, H, arch.x, arch.y, 700)) drawArchBeam(ctx, arch);

  // Dust particles.
  for (const d of st.particles) {
    ctx.fillStyle = `rgba(238,205,150,${d.alpha})`;
    ellipse(ctx, d.x, d.y, d.r, d.r * 0.7);
    ctx.fill();
  }

  for (const l of LANDMARKS) {
    if (visible(cam, W, H, l.x, l.y, 500)) drawLabel(ctx, l);
  }
  ctx.restore();

  // Sunset wash + vignette (world only; HUD draws after this).
  if (st.sunset > 0.01) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `rgba(122,52,110,${0.34 * st.sunset})`);
    g.addColorStop(0.5, `rgba(232,110,52,${0.26 * st.sunset})`);
    g.addColorStop(1, `rgba(160,60,30,${0.32 * st.sunset})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const sun = ctx.createRadialGradient(W * 0.66, H * 0.13, 10, W * 0.66, H * 0.13, 460);
    sun.addColorStop(0, `rgba(255,190,90,${0.6 * st.sunset})`);
    sun.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, W, H);
  }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, "rgba(60,30,5,0)");
  v.addColorStop(1, `rgba(60,30,5,${0.26 + st.sunset * 0.14})`);
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}
