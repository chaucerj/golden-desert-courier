// world.js — static world data for Golden Desert Courier.
// A large traversable desert: landmarks, the dashed courier route,
// scattered obstacles, sandstorm zones and collectible parcels.

export const WORLD = { w: 4800, h: 3200 };

// Main quest landmarks first, then extra places that make the map feel
// like a real open world worth wandering.
export const LANDMARKS = [
  { id: "oasis",    zh: "绿洲集市",   en: "Oasis Market",       x: 900,  y: 2250, main: true,  icon: "market" },
  { id: "arch",     zh: "峡谷拱门",   en: "Canyon Arch",        x: 2450, y: 1600, main: true,  icon: "arch" },
  { id: "tower",    zh: "废弃瞭望塔", en: "Abandoned Watchtower", x: 3950, y: 820, main: true, icon: "tower" },
  { id: "palms",    zh: "棕榈林",     en: "Palm Grove",         x: 620,  y: 1180, main: false, icon: "palm" },
  { id: "salt",     zh: "盐滩",       en: "Salt Flats",         x: 1750, y: 2680, main: false, icon: "salt" },
  { id: "post",     zh: "驼队驿站",   en: "Camel Post",         x: 1850, y: 880,  main: false, icon: "tent" },
  { id: "dunes",    zh: "沙丘海",     en: "Dune Sea",           x: 3050, y: 2480, main: false, icon: "dune" },
  { id: "well",     zh: "古井",       en: "Ancient Well",       x: 3250, y: 1320, main: false, icon: "well" },
  { id: "ruins",    zh: "沉沙废墟",   en: "Sunken Ruins",       x: 4350, y: 2050, main: false, icon: "ruin" },
];

export const landmark = (id) => LANDMARKS.find((l) => l.id === id);

// The dashed courier route: oasis market -> canyon arch -> watchtower,
// with gentle bends so following it feels like a journey, not a ruler line.
export const ROUTE = [
  [900, 2250], [1240, 2160], [1520, 1970], [1830, 1900], [2140, 1760],
  [2450, 1600], [2760, 1460], [3060, 1360], [3250, 1320], [3520, 1120],
  [3740, 985], [3885, 905],
];

// Places where fuel / water is refilled.
export const REFILL_POINTS = [
  { x: 900, y: 2250, r: 300, zh: "绿洲集市", en: "Oasis Market" },
  { x: 3250, y: 1320, r: 220, zh: "古井", en: "Ancient Well" },
  { x: 1850, y: 880, r: 240, zh: "驼队驿站", en: "Camel Post" },
];

// Sandstorm zones: driving through them drags the bike and shakes the view.
export const STORMS = [
  { x: 2050, y: 2350, r: 330 },
  { x: 2950, y: 2050, r: 300 },
  { x: 3550, y: 1650, r: 280 },
  { x: 1250, y: 1450, r: 260 },
];

// Deterministic PRNG so the desert is identical on every load / screenshot.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261224);

function nearLandmark(x, y, pad) {
  return LANDMARKS.some((l) => Math.hypot(l.x - x, l.y - y) < pad);
}
function nearRoute(x, y, pad) {
  for (let i = 0; i < ROUTE.length - 1; i++) {
    const [ax, ay] = ROUTE[i], [bx, by] = ROUTE[i + 1];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    if (Math.hypot(x - (ax + dx * t), y - (ay + dy * t)) < pad) return true;
  }
  return false;
}

// Scattered decoration + obstacles. Rocks and big cacti collide (slowdown);
// bones, shrubs and small stones are pure decoration.
export const SCATTER = [];
{
  const kinds = ["rock", "cactus", "bones", "shrub", "stone", "rock", "cactus", "shrub"];
  let placed = 0, guard = 0;
  while (placed < 340 && guard++ < 6000) {
    const x = 120 + rand() * (WORLD.w - 240);
    const y = 120 + rand() * (WORLD.h - 240);
    const kind = kinds[Math.floor(rand() * kinds.length)];
    const solid = kind === "rock" || kind === "cactus";
    if (nearLandmark(x, y, 300)) continue;
    if (solid && nearRoute(x, y, 130)) continue; // keep the route rideable
    SCATTER.push({ kind, x, y, s: 0.7 + rand() * 0.9, rot: rand() * Math.PI * 2, seed: rand() });
    placed++;
  }
}

// Dune contour bands: long soft ridges drawn as shaded arcs.
export const DUNES = [];
for (let i = 0; i < 90; i++) {
  DUNES.push({
    x: rand() * WORLD.w, y: rand() * WORLD.h,
    rx: 260 + rand() * 520, ry: 60 + rand() * 130,
    rot: (rand() - 0.5) * 0.9, tone: rand(),
  });
}

// Ground speckles (pebbles / sand grain clusters).
export const SPECKLES = [];
for (let i = 0; i < 900; i++) {
  SPECKLES.push({ x: rand() * WORLD.w, y: rand() * WORLD.h, r: 1.5 + rand() * 3.5, tone: rand() });
}

// Golden parcels & water flasks sprinkled near (but not on) the route.
export const PARCELS = [];
{
  const spots = [
    [1120, 2180], [1400, 1830], [1720, 2030], [2050, 1640], [2320, 1750],
    [2620, 1500], [2900, 1240], [3180, 1470], [3420, 1210], [3680, 1040],
    [760, 2050], [1040, 2480], [3860, 1010], [2150, 1900],
  ];
  spots.forEach(([x, y], i) => {
    PARCELS.push({ x, y, kind: i % 3 === 2 ? "flask" : "parcel", taken: false, bob: rand() * Math.PI * 2 });
  });
}

// Quest NPC anchor points.
export const PHARMACIST = { x: 985, y: 2165 }; // at the oasis medicine stall
export const KEEPER = { x: 3885, y: 905 };     // watchtower keeper, tower foot

// Nearest point on the route polyline (for the R "back to route" reset).
export function nearestRoutePoint(x, y) {
  let best = { x: ROUTE[0][0], y: ROUTE[0][1], dist: Infinity, angle: 0 };
  for (let i = 0; i < ROUTE.length - 1; i++) {
    const [ax, ay] = ROUTE[i], [bx, by] = ROUTE[i + 1];
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    const px = ax + dx * t, py = ay + dy * t;
    const d = Math.hypot(x - px, y - py);
    if (d < best.dist) best = { x: px, y: py, dist: d, angle: Math.atan2(dy, dx) };
  }
  return best;
}
