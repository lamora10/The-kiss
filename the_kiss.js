// "القبلة" لغوستاف كليمت (1908) برموز في الطرفية
// التشغيل: node the_kiss.js
const out = process.stdout;
const W = Math.max(30, Math.min(out.columns || 70, 70));
const H = Math.max(20, Math.min((out.rows || 42) - 2, 42));
const grid = Array.from({ length: H }, () => Array(W).fill(null));
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const hit = (p) => Math.random() < p;

// نرسم بإحداثيات من 0 إلى 1 عشان تناسب أي شاشة
function layer(inside, paint) {
  const cells = [];
  for (let r = 0; r < H; r++)
    for (let c = 0; c < W; c++) {
      const x = c / (W - 1), y = r / (H - 1);
      if (inside(x, y)) cells.push([r, c, ...paint(x, y)]);
    }
  return cells;
}
const oval = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;

function poly(pts) {
  return (x, y) => {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
}
const solid = (ch, color) => () => [ch, color];

const steps = [
  // الخلفية الذهبية
  layer(() => true, () => hit(0.02) ? ["+", [255, 240, 180]] : [rnd([".", ":", "'", ","]), rnd([[130, 100, 40], [160, 125, 50], [105, 80, 30]])]),
  // العباءة
  layer(poly([[0.45, 0.08], [0.65, 0.12], [0.76, 0.35], [0.74, 0.75], [0.66, 0.84], [0.28, 0.84], [0.25, 0.45], [0.33, 0.2]]),
    () => [rnd(["@", "o", "%", "=", "~"]), rnd([[255, 205, 60], [230, 175, 40], [250, 225, 110]])]),
  // مستطيلات عباءة الرجل
  layer(poly([[0.34, 0.24], [0.48, 0.28], [0.46, 0.8], [0.3, 0.8], [0.28, 0.45]]),
    (x, y) => (Math.floor(x * 24) + Math.floor(y * 14)) % 3 === 0 ? ["#", [35, 30, 25]] : ["=", [215, 210, 185]]),
  // دوائر فستان المرأة
  layer(poly([[0.55, 0.36], [0.7, 0.34], [0.72, 0.74], [0.63, 0.82], [0.5, 0.78]]),
    (x, y) => Math.sin(x * 38) * Math.sin(y * 30) > 0.35
      ? ["@", rnd([[220, 70, 60], [180, 90, 220], [70, 100, 210]])] : ["o", [240, 190, 70]]),
  // الرأسان والوجه واليد
  [
    ...layer(oval(0.45, 0.15, 0.11, 0.075), solid("&", [60, 40, 30])),
    ...layer(oval(0.57, 0.24, 0.13, 0.09), () => hit(0.15) ? ["*", [255, 255, 255]] : ["&", [190, 95, 45]]),
    ...layer(oval(0.57, 0.245, 0.08, 0.065), solid("8", [245, 205, 175])),
    ...layer(oval(0.49, 0.2, 0.055, 0.05), solid("%", [200, 145, 115])),
    ...layer(oval(0.57, 0.23, 0.055, 0.008), solid("-", [110, 65, 55])),
    ...layer(oval(0.55, 0.27, 0.025, 0.01), solid("=", [200, 60, 70])),
    ...layer(oval(0.48, 0.3, 0.07, 0.022), solid("~", [235, 190, 160])),
  ],
  // مرج الورود
  layer((x, y) => y > 0.8 + 0.03 * Math.sin(x * 9) && x < 0.82,
    () => hit(0.25) ? [rnd(["*", "@"]), rnd([[255, 90, 90], [200, 120, 255], [255, 255, 255], [255, 220, 60], [90, 130, 255]])]
      : [rnd(["/", "\\", "|"]), rnd([[70, 140, 60], [110, 160, 60]])]),
  // الخيوط الذهبية
  layer((x, y) => y > 0.72 && [0.66, 0.71, 0.76].some((v, i) => Math.abs(x - v + 0.02 * Math.sin(y * 30 + i)) < 0.01),
    () => [rnd(["(", ")"]), [255, 215, 80]]),
];

function draw() {
  let s = "\x1b[H";
  for (const row of grid) {
    for (const cell of row) s += cell ? `\x1b[38;2;${cell[1].join(";")}m${cell[0]}` : " ";
    s += "\x1b[0m\n";
  }
  out.write(s);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  out.write("\x1b[2J");
  for (const cells of steps) {
    const chunk = Math.ceil(cells.length / 25);
    for (let i = 0; i < cells.length; i += chunk) {
      for (const [r, c, ch, color] of cells.slice(i, i + chunk)) grid[r][c] = [ch, color];
      draw();
      await sleep(40);
    }
  }
  console.log('"the kiss", gustav klimt, 1908');
})();
