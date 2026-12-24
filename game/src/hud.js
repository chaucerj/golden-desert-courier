// hud.js — quest panel, minimap, full-map overlay, meters, title /
// win / fail panels. All text bilingual (中文 + English), legible at 1280x720.

import { WORLD, LANDMARKS, ROUTE, STORMS } from "./world.js";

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
function panel(ctx, x, y, w, h, alpha = 0.88) {
  ctx.fillStyle = `rgba(52,30,12,${alpha})`;
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "rgba(242,193,78,0.85)";
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 14); ctx.stroke();
}
const fmtTime = (s) => {
  s = Math.max(0, Math.ceil(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

// ---------------------------------------------------------------- quest
const STAGES = [
  {
    title: "① 绿洲集市接药",
    en: "Pick up the medicine at Oasis Market",
    detail: "骑到药师旁的金色光圈，按 E 领取药箱",
    detailEn: "Ride into the gold ring by the pharmacist, press E",
  },
  {
    title: "② 穿越峡谷拱门，送往瞭望塔",
    en: "Cross Canyon Arch to the Watchtower",
    detail: "沿虚线路线送药，避开沙尘暴与岩石",
    detailEn: "Follow the dashed route; dodge storms & rocks",
  },
  {
    title: "③ 药已送达！",
    en: "Medicine delivered!",
    detail: "瞭望塔的守望者得救了",
    detailEn: "The tower keeper is saved",
  },
];

function drawQuest(ctx, st) {
  const x = 16, y = 16, w = 356, h = 158;
  panel(ctx, x, y, w, h);
  ctx.textAlign = "left";
  ctx.fillStyle = "#f2c14e";
  ctx.font = `bold 15px ${FONT}`;
  ctx.fillText("◆ 任务 QUEST", x + 16, y + 28);
  ctx.fillStyle = "#fff3cf";
  ctx.font = `bold 21px ${FONT}`;
  ctx.fillText(STAGES[st.stage].title, x + 16, y + 58);
  ctx.fillStyle = "#f6d9a0";
  ctx.font = `15px ${FONT}`;
  ctx.fillText(STAGES[st.stage].en, x + 16, y + 80);
  ctx.fillStyle = "#ffe9bd";
  ctx.font = `15px ${FONT}`;
  ctx.fillText(STAGES[st.stage].detail, x + 16, y + 104);
  ctx.fillStyle = "rgba(246,217,160,0.85)";
  ctx.font = `13px ${FONT}`;
  ctx.fillText(STAGES[st.stage].detailEn, x + 16, y + 122);
  // Progress pips.
  const labels = ["接药", "穿越", "送达"];
  labels.forEach((lb, i) => {
    const px = x + 26 + i * 62, py = y + 140;
    ctx.fillStyle = i < st.stage ? "#3c9957" : i === st.stage ? "#f2c14e" : "rgba(255,243,207,0.3)";
    ctx.beginPath(); ctx.arc(px, py - 4, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffe9bd";
    ctx.font = `13px ${FONT}`;
    ctx.fillText(lb, px + 11, py);
  });
  // Timer + score, right side of the panel footer.
  ctx.textAlign = "right";
  if (st.stage === 1) {
    ctx.fillStyle = st.timeLeft < 30 ? "#ff8a70" : "#fff3cf";
    ctx.font = `bold 19px ${FONT}`;
    ctx.fillText(`⏱ ${fmtTime(st.timeLeft)}`, x + w - 14, y + 30);
  }
  ctx.fillStyle = "#f2c14e";
  ctx.font = `bold 16px ${FONT}`;
  ctx.fillText(`★ ${st.score}`, x + w - 14, y + 140);
  ctx.textAlign = "left";
}

// ---------------------------------------------------------------- maps
function mapBase(ctx, mx, my, mw, mh, detailed) {
  const sx = (wx) => mx + (wx / WORLD.w) * mw;
  const sy = (wy) => my + (wy / WORLD.h) * mh;
  const g = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
  g.addColorStop(0, "#f4d492");
  g.addColorStop(1, "#e6b264");
  ctx.fillStyle = g;
  rr(ctx, mx, my, mw, mh, 10); ctx.fill();
  ctx.save();
  rr(ctx, mx, my, mw, mh, 10); ctx.clip();
  // Terrain hints: oasis green, salt pan, canyon band, dune arcs.
  ctx.fillStyle = "rgba(92,150,72,0.55)";
  ctx.beginPath(); ctx.ellipse(sx(860), sy(2290), mw * 0.075, mh * 0.07, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(246,236,216,0.9)";
  ctx.beginPath(); ctx.ellipse(sx(1750), sy(2680), mw * 0.09, mh * 0.075, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(168,95,56,0.38)";
  ctx.save();
  ctx.translate(sx(2450), sy(1600));
  ctx.rotate(-0.32);
  ctx.fillRect(-mw * 0.15, -mh * 0.13, mw * 0.3, mh * 0.055);
  ctx.fillRect(-mw * 0.15, mh * 0.075, mw * 0.3, mh * 0.055);
  ctx.restore();
  ctx.strokeStyle = "rgba(190,125,55,0.5)";
  ctx.lineWidth = detailed ? 3 : 2;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.ellipse(sx(500 + i * 560), sy(500 + (i % 3) * 950), mw * 0.07, mh * 0.035, -0.2, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  if (detailed) {
    for (const s of STORMS) {
      ctx.fillStyle = "rgba(180,105,45,0.45)";
      ctx.beginPath();
      ctx.ellipse(sx(s.x), sy(s.y), (s.r / WORLD.w) * mw, (s.r / WORLD.h) * mh * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(140,75,30,0.75)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.ellipse(sx(s.x), sy(s.y), (s.r / WORLD.w) * mw, (s.r / WORLD.h) * mh * 0.8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // Dashed courier route.
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(sx(ROUTE[0][0]), sy(ROUTE[0][1]));
    for (let i = 1; i < ROUTE.length; i++) ctx.lineTo(sx(ROUTE[i][0]), sy(ROUTE[i][1]));
  };
  ctx.strokeStyle = "rgba(122,66,18,0.9)";
  ctx.lineWidth = detailed ? 7 : 4.5;
  ctx.setLineDash(detailed ? [13, 9] : [7, 5]);
  path(); ctx.stroke();
  ctx.strokeStyle = "#fff3cf";
  ctx.lineWidth = detailed ? 3.5 : 2.2;
  path(); ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  return { sx, sy };
}

function drawMapMarkers(ctx, st, sx, sy, detailed, bounds = null) {
  for (const l of LANDMARKS) {
    const px = sx(l.x), py = sy(l.y);
    ctx.fillStyle = l.main ? "#c8402a" : "#8a5a2b";
    ctx.beginPath(); ctx.arc(px, py, detailed ? (l.main ? 8 : 6) : (l.main ? 5 : 3.5), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fff3cf";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(px, py, detailed ? (l.main ? 8 : 6) : (l.main ? 5 : 3.5), 0, Math.PI * 2); ctx.stroke();
    if (detailed) {
      ctx.font = `bold ${l.main ? 17 : 15}px ${FONT}`;
      const text = `${l.zh} ${l.en}`;
      const tw = ctx.measureText(text).width;
      const above = ["arch", "post", "well", "palms"].includes(l.id);
      const minX = bounds ? bounds.x + 8 : 8;
      const maxX = bounds ? bounds.x + bounds.w - tw - 8 : 1272 - tw - 8;
      const lx = Math.max(minX, Math.min(maxX, px - tw / 2));
      const ly = above ? py - 16 : py + 30;
      ctx.fillStyle = "rgba(255,243,207,0.88)";
      rr(ctx, lx - 7, ly - 19, tw + 14, 26, 13); ctx.fill();
      ctx.fillStyle = "#4a240a";
      ctx.textAlign = "left";
      ctx.fillText(text, lx, ly);
    } else if (l.main) {
      ctx.font = `bold 12px ${FONT}`;
      ctx.fillStyle = "#4a240a";
      ctx.textAlign = "center";
      const short = { oasis: "绿洲集市", arch: "峡谷拱门", tower: "瞭望塔" }[l.id];
      const dy = l.id === "oasis" ? 22 : -11;
      const dx = l.id === "tower" ? -14 : 0;
      ctx.fillText(short, px + dx, py + dy);
    }
  }
  // Parcels as gold dots on the full map.
  if (detailed) {
    ctx.fillStyle = "#e8a113";
    for (const p of st.parcels) {
      if (p.taken) continue;
      ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), 4.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Quest target pulse.
  if (st.target) {
    const px = sx(st.target.x), py = sy(st.target.y);
    const r = (detailed ? 20 : 13) * (1 + Math.sin(st.time * 4) * 0.22);
    ctx.strokeStyle = "#c8402a";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.stroke();
  }
  // Player arrow.
  const px = sx(st.player.x), py = sy(st.player.y);
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(st.player.angle);
  const s = detailed ? 13 : 9;
  ctx.fillStyle = "#1f7a72";
  ctx.strokeStyle = "#fff3cf";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(s, 0); ctx.lineTo(-s * 0.75, -s * 0.62); ctx.lineTo(-s * 0.35, 0); ctx.lineTo(-s * 0.75, s * 0.62);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  if (detailed) {
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillStyle = "#14524c";
    ctx.textAlign = "center";
    ctx.fillText("你 You", px, py + 30);
  }
}

function drawMinimap(ctx, st, W) {
  const mw = 308, mh = 205;
  const mx = W - mw - 16, my = 16;
  panel(ctx, mx - 8, my - 8, mw + 16, mh + 40);
  ctx.fillStyle = "#f2c14e";
  ctx.font = `bold 14px ${FONT}`;
  ctx.textAlign = "left";
  ctx.fillText("◆ 小地图 MAP · 虚线=信使路线", mx, my + 14);
  const { sx, sy } = mapBase(ctx, mx, my + 22, mw, mh - 22, false);
  // Recompute with the actual inner height for markers.
  const inner = { sx, sy: (wy) => my + 22 + (wy / WORLD.h) * (mh - 22) };
  drawMapMarkers(ctx, st, inner.sx, inner.sy, false);
  ctx.strokeStyle = "rgba(122,66,18,0.8)";
  ctx.lineWidth = 2;
  rr(ctx, mx, my + 22, mw, mh - 22, 10); ctx.stroke();
}

function drawFullMap(ctx, st, W, H) {
  const pw = 884, ph = 616;
  const px = W - pw - 24, py = (H - ph) / 2;
  panel(ctx, px, py, pw, ph, 0.94);
  ctx.fillStyle = "#f2c14e";
  ctx.font = `bold 24px ${FONT}`;
  ctx.textAlign = "left";
  ctx.fillText("◆ 金色荒漠全图 · Golden Desert Map", px + 24, py + 40);
  ctx.fillStyle = "#ffe9bd";
  ctx.font = `15px ${FONT}`;
  ctx.fillText("虚线 = 信使路线 Courier route · 金点 = 金色包裹 Parcels · 棕圈 = 沙尘暴 Sandstorm", px + 24, py + 66);
  const mx = px + 22, my = py + 80, mw = pw - 44, mh = 492;
  const { sx, sy } = mapBase(ctx, mx, my, mw, mh, true);
  drawMapMarkers(ctx, st, sx, sy, true, { x: mx, w: mw });
  ctx.strokeStyle = "rgba(122,66,18,0.85)";
  ctx.lineWidth = 2.5;
  rr(ctx, mx, my, mw, mh, 10); ctx.stroke();
  ctx.fillStyle = "#ffe9bd";
  ctx.font = `15px ${FONT}`;
  ctx.textAlign = "left";
  ctx.fillText("按 N / Tab 关闭地图 Close map", px + 24, py + ph - 16);
}

// ---------------------------------------------------------------- meters & misc
function bar(ctx, x, y, w, frac, color, label) {
  ctx.fillStyle = "#ffe9bd";
  ctx.font = `bold 14px ${FONT}`;
  ctx.textAlign = "left";
  ctx.fillText(label, x, y + 5);
  const bx = x + 92, bw = w - 92;
  ctx.fillStyle = "rgba(255,243,207,0.22)";
  rr(ctx, bx, y - 8, bw, 15, 7); ctx.fill();
  ctx.fillStyle = frac < 0.22 ? "#e05a3a" : color;
  if (frac > 0.01) { rr(ctx, bx, y - 8, Math.max(12, bw * Math.min(1, frac)), 15, 7); ctx.fill(); }
}

function drawMeters(ctx, st, H) {
  const x = 16, y = H - 108, w = 318, h = 92;
  panel(ctx, x, y, w, h);
  bar(ctx, x + 14, y + 28, w - 28, st.fuel, "#e8873a", "燃油 Fuel");
  bar(ctx, x + 14, y + 56, w - 28, st.water, "#4aa8c8", "饮水 Water");
  ctx.fillStyle = "#ffe9bd";
  ctx.font = `13px ${FONT}`;
  ctx.fillText(
    `包裹 Parcels ${st.parcelsGot}/${st.parcels.length} · 速度 ${Math.round(Math.abs(st.player.speed) * 0.36)} km/h`,
    x + 14, y + 80);
}

function drawControls(ctx, st, W, H) {
  const w = 452, h = 58;
  const x = W - w - 16, y = H - h - 16;
  panel(ctx, x, y, w, h, 0.78);
  ctx.fillStyle = "#ffe9bd";
  ctx.font = `14.5px ${FONT}`;
  ctx.textAlign = "left";
  ctx.fillText("WASD/方向键 驾驶 · Shift 加速 · E 互动 · N/Tab 地图", x + 14, y + 24);
  ctx.fillText("R 回路线 · P 暂停 · M 静音" + (st.muted ? "（已静音 muted）" : ""), x + 14, y + 46);
}

function drawPromptToast(ctx, st, W, H) {
  if (st.prompt) {
    ctx.font = `bold 19px ${FONT}`;
    const tw = ctx.measureText(st.prompt).width;
    const x = (W - tw) / 2 - 20, y = H - 168;
    panel(ctx, x, y, tw + 40, 44, 0.92);
    ctx.fillStyle = "#fff3cf";
    ctx.textAlign = "center";
    ctx.fillText(st.prompt, W / 2, y + 29);
  }
  if (st.toast && st.time < st.toast.until) {
    ctx.font = `bold 18px ${FONT}`;
    const tw = ctx.measureText(st.toast.text).width;
    const x = (W - tw) / 2 - 20, y = 84;
    panel(ctx, x, y, tw + 40, 42, 0.92);
    ctx.fillStyle = "#ffe9a8";
    ctx.textAlign = "center";
    ctx.fillText(st.toast.text, W / 2, y + 28);
  }
  if (st.inStorm && st.started && !st.won && !st.failed) {
    ctx.font = `bold 17px ${FONT}`;
    ctx.fillStyle = "#ffd9a0";
    ctx.textAlign = "center";
    ctx.fillText("沙尘暴！车速受阻 Sandstorm — slowed!", W / 2, 64);
  }
}

// ---------------------------------------------------------------- overlays
function centerPanel(ctx, W, H, w, h) {
  const x = (W - w) / 2, y = (H - h) / 2;
  ctx.fillStyle = "rgba(40,20,6,0.45)";
  ctx.fillRect(0, 0, W, H);
  panel(ctx, x, y, w, h, 0.95);
  return { x, y };
}

function drawTitle(ctx, W, H, time) {
  const { x, y } = centerPanel(ctx, W, H, 640, 472);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f2c14e";
  ctx.font = `bold 52px ${FONT}`;
  ctx.fillText("金色荒漠信使", W / 2, y + 84);
  ctx.fillStyle = "#fff3cf";
  ctx.font = `bold 27px ${FONT}`;
  ctx.fillText("Golden Desert Courier", W / 2, y + 124);
  ctx.fillStyle = "#ffe9bd";
  ctx.font = `17px ${FONT}`;
  ctx.fillText("瞭望塔的守望者病了。骑上摩托，在绿洲集市接过药箱，", W / 2, y + 166);
  ctx.fillText("沿虚线路线穿越峡谷拱门，在日落前把药送到废弃瞭望塔。", W / 2, y + 192);
  ctx.fillStyle = "rgba(246,217,160,0.9)";
  ctx.font = `15px ${FONT}`;
  ctx.fillText("The tower keeper is ill. Fetch the medicine at Oasis Market,", W / 2, y + 220);
  ctx.fillText("ride the dashed route through Canyon Arch, deliver before sunset.", W / 2, y + 242);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffe9bd";
  ctx.font = `16px ${FONT}`;
  const rows = [
    "W A S D / 方向键 — 驾驶摩托 Drive",
    "Shift — 加速 Boost      E — 互动 Interact",
    "N / Tab — 全图 Full map   R — 回路线 Reset to route",
    "P — 暂停 Pause          M — 静音 Mute",
  ];
  rows.forEach((r, i) => ctx.fillText(r, x + 92, y + 288 + i * 30));
  const pulse = 0.72 + Math.sin(time * 4) * 0.28;
  ctx.textAlign = "center";
  ctx.fillStyle = `rgba(255,214,90,${pulse})`;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText("按 Enter 或点击开始 · Press Enter / Click to ride", W / 2, y + 438);
}

function drawEnd(ctx, st, W, H) {
  const { y } = centerPanel(ctx, W, H, 560, 420);
  ctx.textAlign = "center";
  if (st.won) {
    ctx.fillStyle = "#f2c14e";
    ctx.font = `bold 44px ${FONT}`;
    ctx.fillText("★ 药已送达！", W / 2, y + 82);
    ctx.fillStyle = "#fff3cf";
    ctx.font = `bold 24px ${FONT}`;
    ctx.fillText("Medicine Delivered!", W / 2, y + 120);
    ctx.fillStyle = "#ffe9bd";
    ctx.font = `19px ${FONT}`;
    ctx.fillText(`用时 Time ${fmtTime(st.elapsed)} · 剩余 Remaining ${fmtTime(st.timeLeft)}`, W / 2, y + 172);
    ctx.fillText(`金色包裹 Parcels ${st.parcelsGot}/${st.parcels.length} · 得分 Score ★ ${st.score}`, W / 2, y + 206);
    ctx.fillStyle = "#f2c14e";
    ctx.font = `bold 34px ${FONT}`;
    ctx.fillText(`评级 Rank ${st.rank}`, W / 2, y + 262);
    ctx.fillStyle = "#ffe9bd";
    ctx.font = `17px ${FONT}`;
    ctx.fillText("守望者服下药，塔顶的旗又升起来了。", W / 2, y + 304);
  } else {
    ctx.fillStyle = "#ff9a7a";
    ctx.font = `bold 44px ${FONT}`;
    ctx.fillText("天黑了……", W / 2, y + 82);
    ctx.fillStyle = "#fff3cf";
    ctx.font = `bold 24px ${FONT}`;
    ctx.fillText("Night fell before delivery", W / 2, y + 120);
    ctx.fillStyle = "#ffe9bd";
    ctx.font = `19px ${FONT}`;
    ctx.fillText(`得分 Score ★ ${st.score} · 包裹 Parcels ${st.parcelsGot}/${st.parcels.length}`, W / 2, y + 182);
    ctx.fillText("小提示：沿虚线走，Shift 加速，古井可补给。", W / 2, y + 224);
    ctx.font = `15px ${FONT}`;
    ctx.fillText("Tip: follow the dashes, boost with Shift, refill at the Ancient Well.", W / 2, y + 252);
  }
  ctx.fillStyle = "#ffd65a";
  ctx.font = `bold 21px ${FONT}`;
  ctx.fillText("按 Enter / R 再来一趟 · Press Enter / R to ride again", W / 2, y + 368);
}

export function drawHUD(ctx, st, W, H) {
  drawQuest(ctx, st);
  if (st.mapOpen) drawFullMap(ctx, st, W, H);
  else drawMinimap(ctx, st, W);
  drawMeters(ctx, st, H);
  drawControls(ctx, st, W, H);
  drawPromptToast(ctx, st, W, H);
  if (!st.started) drawTitle(ctx, W, H, st.time);
  else if (st.won || st.failed) drawEnd(ctx, st, W, H);
  else if (st.paused) {
    const { y } = centerPanel(ctx, W, H, 380, 170);
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff3cf";
    ctx.font = `bold 34px ${FONT}`;
    ctx.fillText("已暂停 Paused", W / 2, y + 78);
    ctx.fillStyle = "#ffe9bd";
    ctx.font = `17px ${FONT}`;
    ctx.fillText("按 P 继续 · Press P to resume", W / 2, y + 120);
  }
}
