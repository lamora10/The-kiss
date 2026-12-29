// "القبلة" لكليمت بدقة أعلى: كل خانة في الطرفية = بكسلين
// التشغيل: node kiss_hd.js
const out = process.stdout;
const cols = (out.columns || 90) - 1, rows = (out.rows || 46) - 3;
let H = Math.max(40, rows * 2), W = Math.round(H * 0.85);
if (W > cols) { W = Math.max(30, cols); H = Math.round(W / 0.85); }
H -= H % 2;

const noise = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
const oval = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
function poly(x, y, p) {
  let s = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) s = !s;
  return s;
}
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const FLOWERS = [[225, 70, 75], [165, 90, 210], [240, 240, 235], [245, 205, 60], [80, 120, 220]];
const CLOAK = [[0.43,0.09],[0.57,0.09],[0.67,0.19],[0.77,0.36],[0.78,0.58],[0.72,0.78],[0.62,0.86],[0.27,0.86],[0.23,0.62],[0.26,0.38],[0.33,0.2]];
const MAN = [[0.32,0.2],[0.47,0.2],[0.52,0.34],[0.46,0.55],[0.47,0.84],[0.27,0.84],[0.24,0.45]];
const DRESS = [[0.54,0.33],[0.68,0.31],[0.73,0.52],[0.68,0.74],[0.6,0.86],[0.46,0.82],[0.5,0.56]];

function flowers(x, y, k, p) {
  const gx = Math.floor(x * k), gy = Math.floor(y * k);
  const dx = x * k - gx - 0.5, dy = y * k - gy - 0.5;
  if (noise(gx, gy) > p || dx * dx + dy * dy > 0.2) return null;
  if (dx * dx + dy * dy < 0.03) return [255, 230, 110];
  return FLOWERS[Math.floor(noise(gy, gx) * FLOWERS.length)];
}

// لون كل نقطة (x و y من 0 إلى 1)، من الأمام للخلف
function color(x, y) {
  const n = noise(Math.floor(x * 110), Math.floor(y * 130));
  // يد المرأة حول رقبته، ويده على وجهها
  if (oval(x, y, 0.455, 0.265, 0.055, 0.014) < 1) return [232, 190, 160];
  if (oval(x, y, 0.63, 0.262, 0.022, 0.045) < 1) return Math.floor(x * 120) % 2 ? [205, 150, 120] : [225, 175, 145];
  // وجه المرأة
  if (oval(x, y, 0.565, 0.25, 0.066, 0.058) < 1) {
    for (const ex of [0.545, 0.598])
      if (Math.abs(x - ex) < 0.017 && Math.abs(y - (0.238 + (x - ex) * 0.35)) < 0.0055) return [95, 55, 50];
    if (oval(x, y, 0.572, 0.281, 0.018, 0.008) < 1) return [190, 55, 70];
    if (oval(x, y, 0.532, 0.265, 0.016, 0.012) < 1 || oval(x, y, 0.608, 0.27, 0.014, 0.012) < 1) return [235, 160, 140];
    if (Math.abs(x - 0.575) < 0.005 && y > 0.242 && y < 0.264) return [220, 170, 140];
    return [247, 212, 184];
  }
  // رأس الرجل ووجهه المائل
  if (oval(x, y, 0.47, 0.135, 0.095, 0.065) < 1) return n < 0.12 ? [110, 160, 80] : n < 0.5 ? [45, 30, 22] : [65, 45, 28];
  if (oval(x, y, 0.495, 0.195, 0.062, 0.055) < 1) return [190, 135, 105];
  // شعر المرأة وفيه ورود صغيرة
  if (oval(x, y, 0.578, 0.245, 0.11, 0.09) < 1) return flowers(x, y, 38, 0.3) || (n < 0.5 ? [165, 75, 40] : [195, 100, 45]);
  if (poly(x, y, DRESS)) {
    const f = flowers(x + Math.sin(y * 20) * 0.01, y, 17, 0.75);
    return f || (n < 0.5 ? [225, 170, 55] : [245, 195, 75]);
  }
  if (poly(x, y, MAN)) {
    const gx = Math.floor(x * 30), gy = Math.floor(y * 19 + noise(gx, 3));
    const t = noise(gx, gy);
    return t < 0.25 ? [30, 25, 22] : t < 0.45 ? [225, 220, 200] : t < 0.55 ? [150, 140, 115] : n < 0.5 ? [200, 155, 45] : [232, 188, 60];
  }
  if (poly(x, y, CLOAK)) {
    const d = Math.hypot((x * 14) % 1 - 0.5, (y * 17) % 1 - 0.5);
    if (d > 0.22 && d < 0.34 && x > 0.5) return [150, 95, 30];
    return mix([175, 125, 30], [255, 218, 85], n * 0.6 + 0.4 * Math.abs(Math.sin(x * 30 + y * 12)));
  }
  // الخيوط الذهبية المتدلية
  if (y > 0.74 && [0.62, 0.66, 0.7, 0.74].some((v, i) => Math.abs(x - v + 0.018 * Math.sin(y * 45 + i) + (y - 0.74) * 0.1) < 0.006))
    return [255, 215, 75];
  // مرج الورود
  if (y > 0.79 + 0.025 * Math.sin(x * 11) && x < 0.83 - (y - 0.8) * 0.5)
    return flowers(x, y, 30, 0.6) || (n < 0.33 ? [50, 105, 50] : n < 0.66 ? [80, 135, 55] : [125, 155, 55]);
  // الخلفية: هالة ذهبية ونقاط لامعة
  const glow = Math.max(0, 1 - Math.hypot(x - 0.5, y - 0.45) * 1.5);
  if (n > 0.985) return [255, 232, 160];
  return mix(mix([60, 45, 22], [135, 100, 40], glow), [185, 145, 60], n * n * 0.45);
}

// كل بكسل متوسط 4 عينات عشان الحواف تطلع ناعمة
function pixel(c, r) {
  const sum = [0, 0, 0];
  for (const dx of [0.25, 0.75]) for (const dy of [0.25, 0.75])
    color((c + dx) / W, (r + dy) / H).forEach((v, i) => (sum[i] += v));
  return sum.map((v) => Math.round(v / 4)).join(";");
}

(async () => {
  out.write("\x1b[2J\x1b[H");
  for (let r = 0; r < H; r += 2) {
    let line = "";
    for (let c = 0; c < W; c++) line += `\x1b[38;2;${pixel(c, r)}m\x1b[48;2;${pixel(c, r + 1)}m▀`;
    out.write(line + "\x1b[0m\n");
    await new Promise((res) => setTimeout(res, 40));
  }
  console.log('"the kiss", gustav klimt, 1908');
})();
