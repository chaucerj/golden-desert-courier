// main.js — game state, input, physics, quest chain for
// Golden Desert Courier. Screenshot modes: ?shot=map|oasis|canyon|tower
// place the rider deterministically through the same render code.

import { WORLD, PARCELS, SCATTER, STORMS, REFILL_POINTS, PHARMACIST, KEEPER, nearestRoutePoint } from "./world.js";
import { drawWorld } from "./render.js";
import { drawHUD } from "./hud.js";
import {
  initAudio, updateAudio, toggleMute,
  sfxPickup, sfxParcel, sfxDeliver, sfxThud, sfxFail,
} from "./audio.js";

const W = 1280, H = 720;
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const shot = new URLSearchParams(location.search).get("shot");
const DELIVERY_SECONDS = 210;

const st = {
  time: 0,
  started: false,
  paused: false,
  won: false,
  failed: false,
  mapOpen: false,
  muted: false,
  stage: 0,               // 0 pick up · 1 deliver · 2 done
  carrying: false,
  score: 0,
  parcelsGot: 0,
  parcels: [],
  fuel: 1,
  water: 1,
  timeLeft: DELIVERY_SECONDS,
  elapsed: 0,
  rank: "—",
  sunset: 0.15,
  prompt: "",
  toast: null,
  inStorm: false,
  shake: 0,
  target: { ...PHARMACIST },
  player: { x: 880, y: 2280, angle: -0.55, speed: 0, steer: 0 },
  cam: { x: 240, y: 1920 },
  particles: [],
  tracks: [],
};
let camFixed = false;
let thudCooldown = 0;
let refillToastAt = -99;
let trackAcc = 0;

function toast(text, secs = 3) {
  st.toast = { text, until: st.time + secs };
}

function resetGame() {
  st.stage = 0;
  st.carrying = false;
  st.score = 0;
  st.parcelsGot = 0;
  st.parcels = PARCELS.map((p) => ({ ...p, taken: false }));
  st.fuel = 1;
  st.water = 1;
  st.timeLeft = DELIVERY_SECONDS;
  st.elapsed = 0;
  st.sunset = 0.15;
  st.won = false;
  st.failed = false;
  st.paused = false;
  st.mapOpen = false;
  st.prompt = "";
  st.target = { ...PHARMACIST };
  st.player = { x: 880, y: 2280, angle: -0.55, speed: 0, steer: 0 };
  st.particles = [];
  st.tracks = [];
  camFixed = false;
  updateCamera();
}

function updateCamera() {
  if (camFixed) return;
  st.cam.x = Math.max(0, Math.min(WORLD.w - W, st.player.x - W / 2));
  st.cam.y = Math.max(0, Math.min(WORLD.h - H, st.player.y - H / 2));
}

// ------------------------------------------------------------ quest actions
function pickUpMedicine() {
  st.stage = 1;
  st.carrying = true;
  st.timeLeft = DELIVERY_SECONDS;
  st.elapsed = 0;
  st.score += 150;
  st.target = { ...KEEPER };
  toast("药箱已上车！日落前送到废弃瞭望塔 · Medicine loaded — ride!");
  sfxPickup();
}

function deliverMedicine() {
  st.stage = 2;
  st.carrying = false;
  st.won = true;
  st.target = null;
  st.score += 500 + Math.round(st.timeLeft) * 5;
  st.rank = st.score >= 1900 ? "S · 沙漠之风" :
            st.score >= 1550 ? "A · 金色信使" :
            st.score >= 1200 ? "B · 可靠骑手" : "C · 准时抵达";
  sfxDeliver();
}

function interact() {
  const p = st.player;
  if (st.stage === 0 && Math.hypot(p.x - PHARMACIST.x, p.y - PHARMACIST.y) < 165) pickUpMedicine();
  else if (st.stage === 1 && Math.hypot(p.x - KEEPER.x, p.y - KEEPER.y) < 175) deliverMedicine();
}

// ------------------------------------------------------------ input
const keys = new Set();
const DRIVE_KEYS = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "ShiftLeft", "ShiftRight", "Space"];
addEventListener("keydown", (e) => {
  if (["Tab", "Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault();
  initAudio();
  if (e.repeat) { keys.add(e.code); return; }
  keys.add(e.code);
  if (!st.started && (e.code === "Enter" || e.code === "Space")) { st.started = true; return; }
  if ((st.won || st.failed) && (e.code === "Enter" || e.code === "KeyR")) {
    resetGame(); st.started = true; return;
  }
  if (!st.started) return;
  if (e.code === "KeyE") interact();
  else if (e.code === "KeyN" || e.code === "Tab") st.mapOpen = !st.mapOpen;
  else if (e.code === "KeyM") { st.muted = toggleMute(); toast(st.muted ? "已静音 Muted" : "声音开启 Sound on", 1.6); }
  else if (e.code === "KeyP" && !st.won && !st.failed) st.paused = !st.paused;
  else if (e.code === "KeyR") {
    const n = nearestRoutePoint(st.player.x, st.player.y);
    st.player.x = n.x; st.player.y = n.y;
    st.player.angle = n.angle; st.player.speed = 0;
    toast("已回到信使路线 Back on the courier route", 2);
  }
});
addEventListener("keyup", (e) => keys.delete(e.code));
canvas.addEventListener("pointerdown", () => {
  initAudio();
  if (!st.started) st.started = true;
  else if (st.won || st.failed) { resetGame(); st.started = true; }
});
const down = (...codes) => codes.some((c) => keys.has(c));

// ------------------------------------------------------------ update
function spawnDust(n, spread = 1) {
  const p = st.player;
  for (let i = 0; i < n; i++) {
    const back = p.angle + Math.PI + (Math.random() - 0.5) * 0.7;
    st.particles.push({
      x: p.x + Math.cos(back) * 34 + (Math.random() - 0.5) * 16,
      y: p.y + Math.sin(back) * 34 + (Math.random() - 0.5) * 16,
      vx: Math.cos(back) * (40 + Math.random() * 70) * spread,
      vy: Math.sin(back) * (40 + Math.random() * 70) * spread - 14,
      r: 7 + Math.random() * 10,
      alpha: 0.5,
      life: 0.9,
    });
  }
  if (st.particles.length > 260) st.particles.splice(0, st.particles.length - 260);
}

function update(dt) {
  const p = st.player;
  thudCooldown = Math.max(0, thudCooldown - dt);

  // Sandstorm check.
  st.inStorm = STORMS.some((s) => Math.hypot(p.x - s.x, p.y - s.y) < s.r);
  st.shake = st.inStorm && Math.abs(p.speed) > 30 ? 7 : 0;

  // Driving.
  const boosting = down("ShiftLeft", "ShiftRight") && st.fuel > 0.01;
  let maxSpeed = boosting ? 625 : 435;
  if (st.fuel <= 0.01) maxSpeed = 125;
  if (st.inStorm) maxSpeed *= 0.45;
  if (down("KeyW", "ArrowUp")) p.speed += (boosting ? 640 : 470) * dt;
  else if (down("KeyS", "ArrowDown")) p.speed -= 560 * dt;
  else p.speed *= Math.exp(-0.7 * dt);
  if (st.inStorm) p.speed *= Math.exp(-0.55 * dt);
  p.speed = Math.max(-150, Math.min(maxSpeed, p.speed));
  if (Math.abs(p.speed) < 2 && !down("KeyW", "ArrowUp", "KeyS", "ArrowDown")) p.speed = 0;

  p.steer = (down("KeyA", "ArrowLeft") ? -1 : 0) + (down("KeyD", "ArrowRight") ? 1 : 0);
  if (p.steer !== 0 && Math.abs(p.speed) > 8) {
    const grip = Math.min(1, Math.abs(p.speed) / 190);
    p.angle += p.steer * 2.35 * grip * Math.sign(p.speed) * dt;
    if (Math.abs(p.speed) > 300) spawnDust(1); // drift dust
  }

  p.x += Math.cos(p.angle) * p.speed * dt;
  p.y += Math.sin(p.angle) * p.speed * dt;
  p.x = Math.max(60, Math.min(WORLD.w - 60, p.x));
  p.y = Math.max(60, Math.min(WORLD.h - 60, p.y));

  // Rock / cactus collisions: shove out + slow down.
  for (const it of SCATTER) {
    if (it.kind !== "rock" && it.kind !== "cactus") continue;
    const dx = p.x - it.x, dy = p.y - it.y;
    const d = Math.hypot(dx, dy);
    const minD = 30 * it.s + 24;
    if (d > 0.01 && d < minD) {
      p.x = it.x + (dx / d) * minD;
      p.y = it.y + (dy / d) * minD;
      if (Math.abs(p.speed) > 90 && thudCooldown === 0) {
        toast(it.kind === "rock" ? "撞到岩石，慢下来了 Hit a rock!" : "扎进仙人掌了 Cactus!", 1.8);
        sfxThud();
        thudCooldown = 1.2;
        spawnDust(8, 1.6);
      }
      p.speed *= 0.42;
    }
  }

  // Fuel / water.
  const speed01 = Math.abs(p.speed) / 625;
  st.fuel = Math.max(0, st.fuel - dt * (0.004 + speed01 * 0.012 + (boosting ? 0.016 : 0)));
  st.water = Math.max(0, st.water - dt * 0.0042);
  const refill = REFILL_POINTS.find((r) => Math.hypot(p.x - r.x, p.y - r.y) < r.r);
  if (refill && (st.fuel < 0.98 || st.water < 0.98)) {
    st.fuel = Math.min(1, st.fuel + dt * 0.3);
    st.water = Math.min(1, st.water + dt * 0.35);
    if (st.time - refillToastAt > 14) {
      refillToastAt = st.time;
      toast(`在${refill.zh}补给中 Refilling at ${refill.en}`, 2.2);
    }
  }
  if (st.fuel <= 0.01 && Math.abs(p.speed) > 130) p.speed *= Math.exp(-1.4 * dt);

  // Parcels & flasks.
  for (const pc of st.parcels) {
    if (pc.taken || Math.hypot(p.x - pc.x, p.y - pc.y) > 54) continue;
    pc.taken = true;
    st.parcelsGot++;
    if (pc.kind === "flask") {
      st.water = Math.min(1, st.water + 0.4);
      st.score += 40;
      toast("捡到水壶，饮水补充 +40 Water flask +40");
    } else {
      st.score += 100;
      toast("金色包裹 +100 Golden parcel +100");
    }
    sfxParcel();
  }

  // Quest proximity: prompt + auto-trigger at the ring centre.
  st.prompt = "";
  if (st.stage === 0) {
    const d = Math.hypot(p.x - PHARMACIST.x, p.y - PHARMACIST.y);
    if (d < 64) pickUpMedicine();
    else if (d < 240) st.prompt = "按 E 领取药箱 · Press E to take the medicine";
  } else if (st.stage === 1) {
    const d = Math.hypot(p.x - KEEPER.x, p.y - KEEPER.y);
    if (d < 72) deliverMedicine();
    else if (d < 260) st.prompt = "按 E 把药交给守望者 · Press E to deliver";
    st.timeLeft -= dt;
    st.elapsed += dt;
    st.sunset = 0.15 + 0.85 * Math.min(1, st.elapsed / DELIVERY_SECONDS);
    if (st.timeLeft <= 0 && !st.won) {
      st.timeLeft = 0;
      st.failed = true;
      st.sunset = 1;
      sfxFail();
    }
  }

  // Dust + tire tracks.
  if (Math.abs(p.speed) > 70 && Math.random() < dt * 26) spawnDust(1);
  trackAcc += Math.abs(p.speed) * dt;
  if (trackAcc > 30 && Math.abs(p.speed) > 40) {
    trackAcc = 0;
    st.tracks.push({ x: p.x, y: p.y, angle: p.angle });
    if (st.tracks.length > 420) st.tracks.shift();
  }
  for (const d of st.particles) {
    d.x += d.vx * dt; d.y += d.vy * dt;
    d.r += 26 * dt; d.life -= dt;
    d.alpha = Math.max(0, d.life * 0.55);
  }
  st.particles = st.particles.filter((d) => d.life > 0);

  updateCamera();
  updateAudio(Math.min(1, Math.abs(p.speed) / 625), st.inStorm ? 1 : 0);
}

// ------------------------------------------------------------ screenshot modes
function seedTrail(angle, n = 16) {
  const p = st.player;
  for (let i = 1; i <= n; i++) {
    st.tracks.push({
      x: p.x - Math.cos(angle) * i * 34,
      y: p.y - Math.sin(angle) * i * 34,
      angle,
    });
  }
  for (let i = 0; i < 14; i++) {
    st.particles.push({
      x: p.x - Math.cos(angle) * (36 + i * 13) + (Math.sin(i * 7.3) * 14),
      y: p.y - Math.sin(angle) * (36 + i * 13) + (Math.cos(i * 5.1) * 11),
      vx: 0, vy: 0, r: 10 + i * 2.0, alpha: 0.55 - i * 0.03, life: 9,
    });
  }
}

function setupShot(mode) {
  resetGame();
  st.started = true;
  if (mode === "oasis") {
    st.player = { x: 878, y: 2268, angle: -0.62, speed: 0, steer: 0 };
    st.fuel = 0.92; st.water = 0.85; st.sunset = 0.12;
    st.prompt = "按 E 领取药箱 · Press E to take the medicine";
    seedTrail(-0.62, 8);
    updateCamera();
  } else if (mode === "canyon") {
    st.stage = 1; st.carrying = true;
    st.target = { ...KEEPER };
    st.player = { x: 2450, y: 1610, angle: -0.45, speed: 300, steer: 0 };
    st.score = 450; st.parcelsGot = 5;
    st.parcels.forEach((pc, i) => { pc.taken = i < 5; });
    st.timeLeft = 132; st.elapsed = 78;
    st.fuel = 0.68; st.water = 0.55; st.sunset = 1;
    seedTrail(-0.45, 18);
    updateCamera();
  } else if (mode === "tower") {
    // Final approach at sunset: watchtower, keeper and camel in frame,
    // dashed route leading in, delivery prompt up.
    st.stage = 1; st.carrying = true;
    st.target = { ...KEEPER };
    st.player = { x: 3670, y: 945, angle: -0.35, speed: 180, steer: 0 };
    st.score = 1150; st.parcelsGot = 9;
    st.parcels.forEach((pc, i) => { pc.taken = i < 9; });
    st.timeLeft = 48; st.elapsed = 162;
    st.fuel = 0.42; st.water = 0.31; st.sunset = 0.92;
    st.prompt = "按 E 把药箱交给守望者 · Press E to deliver the medicine";
    seedTrail(-0.35, 18);
    camFixed = true;
    st.cam = { x: 3300, y: 430 };
  } else if (mode === "map") {
    st.stage = 1; st.carrying = true;
    st.target = { ...KEEPER };
    st.player = { x: 1830, y: 1900, angle: -0.18, speed: 240, steer: 0 };
    st.score = 300; st.parcelsGot = 3;
    st.parcels.forEach((pc, i) => { pc.taken = i < 3; });
    st.timeLeft = 158; st.elapsed = 52;
    st.fuel = 0.8; st.water = 0.72; st.sunset = 0.35;
    st.mapOpen = true;
    seedTrail(-0.18, 12);
    // Keep rider + motorcycle fully framed in the world strip left of
    // the map panel (panel starts at x=372): screen centre (252, 440),
    // bike spans roughly x 189-303, clear of quest/meters panels too.
    camFixed = true;
    st.cam = { x: st.player.x - 252, y: st.player.y - 440 };
  }
}

// ------------------------------------------------------------ loop
function render() {
  drawWorld(ctx, st, W, H);
  drawHUD(ctx, st, W, H);
}

resetGame();
if (shot) setupShot(shot);
render(); // first frame synchronously, so headless screenshots never see blank

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  st.time += dt;
  if (!shot && st.started && !st.paused && !st.won && !st.failed) update(dt);
  else if (!shot && !st.started) updateCamera();
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
void DRIVE_KEYS;
