// PROTOTYPE - NOT FOR PRODUCTION
// Pixel art drawn entirely in code: battle background, hero, enemies, companions, VFX, icons.
'use strict';
const LW = 120, DY = 40, LH = 102 + DY, PXS = 3;   // battle buffer (x3 = 360 x 426); DY: extra sky height above the floor
const off = document.createElement('canvas'); off.width = LW; off.height = 214;
const tmp = document.createElement('canvas'); tmp.width = LW; tmp.height = 214;
const og = off.getContext('2d'), tg = tmp.getContext('2d');
let G = og;                                          // current pixel target
function R(x, y, w, h, c) { G.fillStyle = c; G.fillRect(Math.round(x), Math.round(y), w, h); }
function lerpC(a, b, t) {
  const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const A = p(a), B = p(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')';
}
const mod = (a, n) => ((a % n) + n) % n;

// ---------- background: modern dao-temple floor, big window, sky islands ----------
function cloud(x, y, s, c) {
  R(x + 2 * s, y, 6 * s, 2 * s, c); R(x, y + s, 12 * s, 2 * s, c); R(x + s, y + 3 * s, 10 * s, s, '#cfe9fb');
}
function island(x, y, v) {
  R(x + 1, y - 1, 20, 1, '#8be48f'); R(x, y, 22, 2, '#5fc46a');
  for (let i = 0; i < 9; i++) R(x + i, y + 2 + i, 22 - 2 * i, 1, i < 2 ? '#8a5a2b' : '#6b4423');
  if (v) { R(x + 8, y - 5, 6, 5, '#c8553d'); R(x + 6, y - 7, 10, 2, '#2a2a3a'); R(x + 9, y - 9, 4, 2, '#2a2a3a'); R(x + 10, y - 11, 2, 2, '#d4a017'); }
  else { R(x + 4, y - 5, 2, 5, '#6b4423'); R(x + 1, y - 10, 8, 5, '#2f9e4f'); R(x + 3, y - 12, 4, 2, '#43b862'); R(x + 14, y - 3, 5, 3, '#8a97a8'); }
}
function drawBg(scroll, t) {
  G = og;
  for (let y = 9; y < 71 + DY; y += 4) R(0, y, LW, 4, lerpC('#5db8f5', '#e2f5ff', (y - 9) / (62 + DY)));
  R(86, 18, 10, 10, '#fff6c8'); R(88, 16, 6, 14, '#fff6c8'); R(84, 20, 14, 6, '#fff6c8');
  const W2 = LW + 40;
  [[10, 16, 1, 5], [70, 30, 1, 5], [40, 48, 1, 4], [95, 74, 1, 6], [20, 96, 1, 4]].forEach(([x, y, s, sp]) => cloud(mod(x - scroll * 0.05 * sp, W2) - 20, y, s, '#ffffff'));
  [[20, 38, 1], [78, 50, 0], [48, 82, 0], [4, 100, 1]].forEach(([x, y, v]) => island(mod(x - scroll * 0.1, W2) - 22, y + Math.round(Math.sin(t * 1.2 + x) * 1.5), v));
  [[0, 56, 2, 9], [55, 22, 2, 9], [95, 58, 2, 9], [30, 100, 2, 9]].forEach(([x, y, s, sp]) => cloud(mod(x - scroll * 0.05 * sp, W2) - 24, y, s, '#f4fbff'));
  G.globalAlpha = 0.16; for (let k = 0; k < 4; k++) for (let i = 0; i < 40 + DY; i++) R(14 + k * 28 + i * 0.6, 12 + i, 5, 1, '#fff'); G.globalAlpha = 1;
  R(0, 0, LW, 9, '#3a2210'); R(0, 8, LW, 1, '#d4a017'); R(0, 0, LW, 1, '#5a3718');
  R(0, 9, 3, 62 + DY, '#3a2210'); R(LW - 3, 9, 3, 62 + DY, '#3a2210'); R(3, 9, 1, 62 + DY, '#d4a017'); R(LW - 4, 9, 1, 62 + DY, '#d4a017');
  R(59, 9, 2, 62 + DY, '#4a2c17'); R(58, 9, 1, 62 + DY, '#d4a017'); R(61, 9, 1, 62 + DY, '#d4a017');
  G.save(); G.translate(0, DY);
  R(0, 70, LW, 3, '#4a2c17'); R(0, 70, LW, 1, '#d4a017');
  [14, 104].forEach((x, i) => {
    G.save(); G.translate(0, -DY);
    const sw = Math.round(Math.sin(t * 1.4 + i) * 1); R(x + 3, 9, 1, 5, '#3a2210');
    R(x + sw, 14, 7, 8, '#d9342b'); R(x + sw, 14, 7, 1, '#f6c945'); R(x + sw, 21, 7, 1, '#f6c945'); R(x + 2 + sw, 16, 3, 4, '#ff8a5c'); R(x + 3 + sw, 22, 1, 4, '#f6c945');
    G.restore();
  });
  R(0, 73, LW, 29, '#b27a40'); R(0, 73, LW, 1, '#e8c07a');
  [[78, 6, 30], [85, 9, 45], [94, 8, 60]].forEach(([y, h, sp], r) => {
    R(0, y, LW, 1, '#7a4b22');
    for (let k = -1; k < 4; k++) R(mod(k * 34 + r * 13 - scroll * sp / 60, 136) - 8, y + 1, 1, h - 1, '#8f5a2b');
  });
  R(0, 101, LW, 1, '#5a3718');
  for (let k = 0; k < 3; k++) { // vases sliding past on the sill
    const x = mod(k * 52 - scroll * 0.6, 156) - 18;
    R(x, 64, 7, 6, '#3b7bb0'); R(x + 1, 64, 5, 1, '#8ec8f5'); R(x + 3, 58, 1, 6, '#2f9e4f'); R(x + 1, 60, 3, 2, '#43b862'); R(x + 4, 59, 3, 2, '#43b862');
  }
  G.restore();
}

// ---------- hero ----------
const SKINS = {
  s0: { hair: '#e8edf7', hairS: '#b6c2d9', robe: '#f4f1ea', robeS: '#cfc9bd', trim: '#23232e', pin: '#6fe3b0', aura: '#7fe9ff', belt: '#d4a017' },
  s1: { hair: '#3a2f5a', hairS: '#241c3d', robe: '#2f2f44', robeS: '#1c1c2b', trim: '#d9342b', pin: '#ff7a7a', aura: '#c08aff', belt: '#d9342b' },
  s2: { hair: '#ffd98a', hairS: '#d9a845', robe: '#f6c945', robeS: '#d9a22b', trim: '#c8553d', pin: '#ffffff', aura: '#ffd34d', belt: '#c8553d' },
};
function drawAura(cx, cy, r, col, t) {
  G.globalAlpha = 0.22; const rr = r + Math.round(Math.sin(t * 4) * 1.5);
  for (let dy = -rr; dy <= rr; dy += 2) { const hw = Math.round(Math.sqrt(rr * rr - dy * dy)); R(cx - hw, cy + dy, hw * 2, 2, col); }
  G.globalAlpha = 0.18; const r2 = Math.round(rr * 0.65);
  for (let dy = -r2; dy <= r2; dy += 2) { const hw = Math.round(Math.sqrt(r2 * r2 - dy * dy)); R(cx - hw, cy + dy, hw * 2, 2, '#fff'); }
  G.globalAlpha = 1;
}
function drawSword(cx, fy, t, ang) { // the silver flying sword
  R(cx - 11, fy, 22, 2, '#cfd8e0'); R(cx - 11, fy, 22, 1, '#f5fbff'); R(cx + 11, fy, 2, 1, '#cfd8e0'); R(cx + 13, fy, 1, 1, '#f5fbff');
  R(cx - 13, fy - 1, 3, 4, '#d4a017'); R(cx - 14, fy, 1, 2, '#8a5a2b');
  G.globalAlpha = 0.5; R(cx - 10, fy + 2, 20, 1, '#7fe6ff'); G.globalAlpha = 0.25; R(cx - 8, fy + 3, 16, 1, '#7fe6ff'); G.globalAlpha = 1;
}
function drawHero(cx, fy, t, skin, jump) {
  const K = SKINS[skin] || SKINS.s0; const j = jump || 0; fy -= j;
  drawAura(cx, fy - 12, 16, K.aura, t);
  const wv = Math.round(Math.sin(t * 6)); // ribbon
  R(cx - 11 - wv, fy - 14, 5, 1, '#4aa3f0'); R(cx - 14 - wv * 2, fy - 13, 4, 1, '#4aa3f0'); R(cx - 16 - wv, fy - 12 + wv, 3, 1, '#7fc4ff');
  drawSword(cx, fy, t);
  R(cx - 3, fy - 5, 2, 5, K.trim); R(cx + 1, fy - 5, 2, 5, K.trim); R(cx - 4, fy - 1, 3, 1, '#fff'); R(cx + 1, fy - 1, 3, 1, '#fff');
  R(cx - 4, fy - 13, 8, 8, K.robe); R(cx - 4, fy - 6, 8, 1, K.trim); R(cx - 4, fy - 12, 2, 7, K.robeS); R(cx - 1, fy - 13, 2, 7, K.trim); R(cx - 4, fy - 9, 8, 1, K.belt);
  R(cx - 6, fy - 12, 2, 6, K.robe); R(cx + 4, fy - 12, 2, 6, K.robe); R(cx - 6, fy - 12, 1, 6, K.robeS); R(cx - 6, fy - 7, 2, 2, '#f8d7b5'); R(cx + 4, fy - 7, 2, 2, '#f8d7b5');
  R(cx - 5, fy - 22, 10, 9, '#f8d7b5'); R(cx - 5, fy - 15, 10, 1, '#e8b996');
  R(cx - 6, fy - 24, 12, 5, K.hair); R(cx - 6, fy - 20, 2, 8, K.hair); R(cx + 4, fy - 20, 2, 8, K.hair); R(cx - 6, fy - 20, 1, 8, K.hairS);
  R(cx - 2, fy - 29, 4, 5, K.hair); R(cx - 2, fy - 29, 1, 5, K.hairS); R(cx - 4, fy - 27, 8, 1, K.pin); R(cx + 3, fy - 28, 1, 3, K.pin);
  R(cx - 3, fy - 18, 2, 2, '#1b2a4a'); R(cx + 1, fy - 18, 2, 2, '#1b2a4a'); R(cx - 3, fy - 18, 1, 1, '#fff'); R(cx + 1, fy - 18, 1, 1, '#fff');
  R(cx - 4, fy - 16, 1, 1, '#f5a0a0'); R(cx + 3, fy - 16, 1, 1, '#f5a0a0');
}

// ---------- enemies (each its own silhouette) ----------
function drawOgre(cx, fy, t) { // Yêu tinh khổng lồ mặc vest, chùy gai
  const b = Math.round(Math.sin(t * 4)), sw = Math.round(Math.sin(t * 3) * 2);
  R(cx - 6, fy - 6, 4, 6, '#1d1d2b'); R(cx + 2, fy - 6, 4, 6, '#1d1d2b'); R(cx - 7, fy - 1, 5, 1, '#000'); R(cx + 2, fy - 1, 5, 1, '#000');
  R(cx - 8, fy - 18 + b, 16, 12, '#2b2b3a'); R(cx - 8, fy - 18 + b, 3, 12, '#3a3a50'); R(cx - 2, fy - 18 + b, 4, 7, '#f4f1ea'); R(cx - 1, fy - 17 + b, 2, 6, '#d9342b');
  R(cx - 11, fy - 17 + b, 3, 9, '#2b2b3a'); R(cx - 11, fy - 9 + b, 3, 3, '#6aa84f');
  R(cx + 8, fy - 17 + b, 3, 6, '#2b2b3a'); R(cx + 8, fy - 12 + b, 3, 3, '#6aa84f');
  R(cx + 10, fy - 26 + sw, 2, 14, '#8a5a2b'); R(cx + 8, fy - 31 + sw, 6, 6, '#8b97a3'); R(cx + 7, fy - 29 + sw, 1, 2, '#cfd8e0'); R(cx + 14, fy - 29 + sw, 1, 2, '#cfd8e0'); R(cx + 10, fy - 32 + sw, 2, 1, '#cfd8e0'); R(cx + 10, fy - 25 + sw, 2, 1, '#cfd8e0');
  R(cx - 7, fy - 29 + b, 14, 11, '#6aa84f'); R(cx - 7, fy - 29 + b, 14, 2, '#8bc56a'); R(cx - 9, fy - 26 + b, 2, 4, '#6aa84f'); R(cx + 7, fy - 26 + b, 2, 4, '#6aa84f');
  R(cx - 6, fy - 25 + b, 4, 2, '#fff'); R(cx + 2, fy - 25 + b, 4, 2, '#fff'); R(cx - 5, fy - 25 + b, 2, 2, '#d9342b'); R(cx + 3, fy - 25 + b, 2, 2, '#d9342b');
  R(cx - 7, fy - 27 + b, 5, 1, '#2a4a1a'); R(cx + 2, fy - 27 + b, 5, 1, '#2a4a1a');
  R(cx - 5, fy - 20 + b, 10, 2, '#2a1608'); R(cx - 5, fy - 22 + b, 2, 3, '#fff'); R(cx + 3, fy - 22 + b, 2, 3, '#fff');
  R(cx - 5, fy - 32 + b, 2, 3, '#f6c945'); R(cx + 3, fy - 32 + b, 2, 3, '#f6c945');
}
function drawFire(cx, fy, t) { // Hỏa Linh Quái
  const fl = Math.sin(t * 9), fy2 = fy - 3 + Math.round(Math.sin(t * 3) * 2);
  for (let y = 0; y < 26; y++) {
    const u = y / 25, w = Math.round(9 * Math.sin(Math.PI * Math.pow(u, 0.7)) + fl * (1 - u) * 1.5);
    if (w < 1) continue; const yy = fy2 - 26 + y;
    R(cx - w, yy, w * 2, 1, u < 0.5 ? '#e0453a' : '#f08a2a');
    if (w > 3) R(cx - w + 2, yy, (w - 2) * 2, 1, u < 0.35 ? '#f08a2a' : '#f6c945');
    if (w > 6 && u > 0.5) R(cx - 3, yy, 6, 1, '#fff6c8');
  }
  R(cx - 1 + Math.round(fl), fy2 - 30, 2, 5, '#f08a2a'); R(cx - 6, fy2 - 28 + Math.round(fl), 2, 5, '#e0453a'); R(cx + 5, fy2 - 27 - Math.round(fl), 2, 4, '#e0453a');
  R(cx - 6, fy2 - 17, 4, 4, '#2a0a0a'); R(cx + 2, fy2 - 17, 4, 4, '#2a0a0a'); R(cx - 5, fy2 - 16, 2, 2, '#fff'); R(cx + 3, fy2 - 16, 2, 2, '#fff');
  R(cx - 7, fy2 - 19, 5, 1, '#2a0a0a'); R(cx + 2, fy2 - 20, 5, 1, '#2a0a0a'); R(cx - 4, fy2 - 10, 8, 2, '#2a0a0a'); R(cx - 3, fy2 - 10, 1, 1, '#fff'); R(cx + 2, fy2 - 10, 1, 1, '#fff');
  R(cx - 13, fy2 - 12 + Math.round(fl), 4, 4, '#f08a2a'); R(cx + 9, fy2 - 12 - Math.round(fl), 4, 4, '#f08a2a');
}
function drawWater(cx, fy, t) { // Thủy Yêu: ma sứa
  const bob = Math.round(Math.sin(t * 3) * 2), top = fy - 30 + bob;
  for (let y = 0; y < 14; y++) { const w = Math.round(11 * Math.sin(Math.PI * (0.18 + y / 13 * 0.82))); R(cx - w, top + y, w * 2, 1, y < 3 ? '#8ed0ff' : '#4aa3f0'); }
  R(cx - 11, top + 13, 22, 2, '#1b4f9a'); R(cx - 7, top + 3, 5, 2, '#d8f0ff'); R(cx - 6, top + 6, 3, 3, '#ffffff');
  R(cx - 5, top + 8, 3, 3, '#0d2a55'); R(cx + 3, top + 8, 3, 3, '#0d2a55'); R(cx - 4, top + 8, 1, 1, '#fff'); R(cx + 4, top + 8, 1, 1, '#fff');
  R(cx - 2, top - 3, 4, 3, '#ffd34d'); R(cx - 4, top - 1, 8, 2, '#ffd34d');
  for (let i = 0; i < 6; i++) { const x = cx - 10 + i * 4, len = 10 + (i % 3) * 3;
    for (let k = 0; k < len; k++) R(x + Math.round(Math.sin(t * 5 + k * 0.5 + i) * 1.5), top + 15 + k, 2, 1, k < len / 2 ? '#4aa3f0' : '#8ed0ff'); }
}
function drawWolf(cx, fy, t) { // Phong Lang Yêu
  const run = Math.sin(t * 10), b = Math.round(Math.abs(run) * 1.5);
  R(cx - 12, fy - 13 - b, 20, 8, '#7d8fa3'); R(cx - 12, fy - 13 - b, 20, 2, '#a8bbd0'); R(cx - 12, fy - 7 - b, 20, 2, '#5c6b7c');
  R(cx + 6, fy - 17 - b, 9, 9, '#8fa2b6'); R(cx + 13, fy - 13 - b, 5, 4, '#c9d6e3'); R(cx + 17, fy - 13 - b, 2, 2, '#1b1b25');
  R(cx + 8, fy - 20 - b, 2, 4, '#5c6b7c'); R(cx + 12, fy - 20 - b, 2, 4, '#5c6b7c'); R(cx + 11, fy - 15 - b, 2, 2, '#f6c945'); R(cx + 12, fy - 15 - b, 1, 2, '#1b1b25');
  R(cx + 14, fy - 9 - b, 1, 2, '#fff'); R(cx + 16, fy - 9 - b, 1, 2, '#fff');
  R(cx - 18, fy - 15 - b, 7, 3, '#7d8fa3'); R(cx - 21, fy - 18 - b + Math.round(run), 4, 3, '#a8bbd0');
  const l = Math.round(run * 3);
  R(cx - 10 + l, fy - 5, 3, 5, '#5c6b7c'); R(cx - 4 - l, fy - 5, 3, 5, '#7d8fa3'); R(cx + 2 + l, fy - 5, 3, 5, '#5c6b7c'); R(cx + 7 - l, fy - 5, 3, 5, '#7d8fa3');
  G.globalAlpha = 0.6; R(cx - 22, fy - 12, 8, 1, '#d8f4ff'); R(cx - 26, fy - 8, 10, 1, '#d8f4ff'); R(cx - 20, fy - 4, 6, 1, '#d8f4ff'); G.globalAlpha = 1;
}
function drawBat(cx, fy, t) { // Huyết Bức Yêu Vương (boss)
  const fl = Math.sin(t * 5), wy = Math.round(fl * 6), hv = fy - 14 + Math.round(Math.sin(t * 2) * 2);
  G.globalAlpha = 0.2; for (let dy = -22; dy <= 22; dy += 2) { const hw = Math.round(Math.sqrt(22 * 22 - dy * dy)); R(cx - hw, hv - 8 + dy, hw * 2, 2, '#e0453a'); } G.globalAlpha = 1;
  [-1, 1].forEach(s => {
    for (let i = 0; i < 14; i++) { const x = cx + s * (6 + i), yy = hv - 10 - Math.round(wy * i / 14) + Math.round(i * 0.3);
      R(s < 0 ? x - 1 : x, yy, 2, 14 - Math.round(i * 0.5) + (i % 4 === 3 ? 3 : 0), i % 4 === 3 ? '#4a1030' : '#7a1d4a'); }
    R(cx + s * 6 - (s < 0 ? 1 : 0), hv - 11 - Math.round(wy * 0.1), 2, 3, '#2a0a1a');
  });
  R(cx - 7, hv - 10, 14, 17, '#b3262e'); R(cx - 7, hv - 10, 3, 17, '#d9433f'); R(cx - 7, hv + 4, 14, 3, '#7a1d2a');
  R(cx - 8, hv - 20, 16, 12, '#8a1f2e'); R(cx - 8, hv - 20, 16, 2, '#b3262e');
  R(cx - 8, hv - 26, 3, 7, '#8a1f2e'); R(cx + 5, hv - 26, 3, 7, '#8a1f2e'); R(cx - 7, hv - 24, 1, 4, '#f4a0a0'); R(cx + 6, hv - 24, 1, 4, '#f4a0a0');
  R(cx - 5, hv - 16, 3, 3, '#ffe14d'); R(cx + 2, hv - 16, 3, 3, '#ffe14d'); R(cx - 4, hv - 15, 1, 2, '#2a0a0a'); R(cx + 3, hv - 15, 1, 2, '#2a0a0a');
  R(cx - 6, hv - 18, 4, 1, '#2a0a0a'); R(cx + 2, hv - 18, 4, 1, '#2a0a0a'); R(cx - 4, hv - 11, 8, 2, '#2a0a0a'); R(cx - 3, hv - 10, 1, 3, '#fff'); R(cx + 2, hv - 10, 1, 3, '#fff');
  R(cx - 6, hv - 23, 12, 3, '#f6c945'); R(cx - 6, hv - 26, 2, 3, '#f6c945'); R(cx - 1, hv - 27, 2, 4, '#f6c945'); R(cx + 4, hv - 26, 2, 3, '#f6c945'); R(cx - 1, hv - 22, 2, 1, '#e0453a');
  R(cx - 4, hv + 7, 2, 4, '#7a1d2a'); R(cx + 2, hv + 7, 2, 4, '#7a1d2a');
}
function drawCloud(cx, fy, t) { // Thiên Kiếp Lôi Vân
  const top = fy - 38; G.globalAlpha = 1;
  R(cx - 16, top + 8, 32, 12, '#3b3f55'); R(cx - 12, top + 3, 24, 8, '#4a4f6a'); R(cx - 7, top, 14, 6, '#5a607e'); R(cx - 20, top + 12, 8, 8, '#3b3f55'); R(cx + 12, top + 12, 8, 8, '#3b3f55');
  R(cx - 16, top + 17, 32, 3, '#262a3c'); R(cx - 8, top + 4, 6, 2, '#7a82a6');
  R(cx - 8, top + 10, 5, 4, '#ffe14d'); R(cx + 3, top + 10, 5, 4, '#ffe14d'); R(cx - 6, top + 11, 2, 2, '#2a1608'); R(cx + 5, top + 11, 2, 2, '#2a1608'); R(cx - 9, top + 8, 6, 1, '#1a1a28'); R(cx + 3, top + 8, 6, 1, '#1a1a28');
  const fl = Math.floor(t * 8) % 2;
  [[-10, 0], [8, 1]].forEach(([dx, k]) => { if ((fl + k) % 2) return;
    let x = cx + dx, y = top + 21; ['#fff6a0', '#ffe14d'].forEach((c, ci) => { for (let i = 0; i < 6; i++) { R(x + ci + (i % 2 ? 2 : -2), y + i * 3, 2, 3, c); } }); });
}

// ---------- companions (linh thú) ----------
function drawFox(cx, cy, t) {
  const b = Math.round(Math.sin(t * 5)); cy += b;
  R(cx - 9, cy - 3, 5, 3, '#f08a2a'); R(cx - 11, cy - 6, 3, 3, '#fff'); R(cx - 9, cy - 6, 4, 2, '#f08a2a'); R(cx - 12, cy - 1, 3, 3, '#fff');
  R(cx - 5, cy - 3, 9, 5, '#f08a2a'); R(cx - 5, cy + 1, 9, 1, '#fff'); R(cx + 3, cy - 6, 6, 5, '#f08a2a'); R(cx + 8, cy - 4, 2, 2, '#fff'); R(cx + 9, cy - 4, 1, 1, '#2a1608');
  R(cx + 3, cy - 8, 2, 3, '#f08a2a'); R(cx + 7, cy - 8, 2, 3, '#f08a2a'); R(cx + 6, cy - 5, 1, 1, '#2a1608'); R(cx - 4, cy + 2, 2, 2, '#5a3718'); R(cx + 2, cy + 2, 2, 2, '#5a3718');
}
function drawDragon(cx, cy, t) {
  for (let i = 9; i >= 0; i--) { const x = cx - i * 2, y = cy + Math.round(Math.sin(t * 6 + i * 0.7) * 2.5);
    R(x, y, 3, 3, i % 2 ? '#2bb8a5' : '#45d0c0'); if (i > 0 && i < 9) R(x + 1, y - 1, 1, 1, '#ffe14d'); }
  const hy = cy + Math.round(Math.sin(t * 6) * 2.5); R(cx + 1, hy - 2, 6, 5, '#45d0c0'); R(cx + 6, hy, 3, 2, '#7fe9ff'); R(cx + 3, hy - 1, 1, 1, '#2a1608');
  R(cx + 1, hy - 4, 1, 2, '#ffe14d'); R(cx + 4, hy - 4, 1, 2, '#ffe14d'); R(cx + 8, hy + 2, 1, 2, '#fff');
}
function drawCrane(cx, cy, t) {
  const f = Math.round(Math.sin(t * 7) * 3);
  R(cx - 5, cy - 2, 9, 4, '#fff'); R(cx - 9, cy, 5, 2, '#fff'); R(cx - 10, cy + 1, 2, 1, '#2a1608'); R(cx + 3, cy - 7, 2, 6, '#fff'); R(cx + 3, cy - 9, 4, 3, '#fff');
  R(cx + 4, cy - 10, 2, 1, '#e0453a'); R(cx + 7, cy - 8, 3, 1, '#f6c945'); R(cx + 5, cy - 8, 1, 1, '#2a1608');
  R(cx - 6, cy - 4 - f, 8, 2, '#f0f4ff'); R(cx - 8, cy - 5 - f, 3, 1, '#2a1608'); R(cx - 2, cy + 2, 1, 4, '#d4a017'); R(cx + 1, cy + 2, 1, 4, '#d4a017');
}

const ENEMY_ART = {
  ogre: { draw: drawOgre, fy: 92 }, fire: { draw: drawFire, fy: 90 }, water: { draw: drawWater, fy: 90 },
  wolf: { draw: drawWolf, fy: 92 }, bat: { draw: drawBat, fy: 96 }, cloud: { draw: drawCloud, fy: 88 },
};
const PET_ART = { lt1: drawFox, lt2: drawDragon, lt3: drawCrane };
function flashed(fn, ...a) { // draw a sprite, then wash it white (hit flash)
  tg.clearRect(0, 0, LW, 214); G = tg; fn(...a);
  tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = 'rgba(255,255,255,0.75)'; tg.fillRect(0, 0, LW, 214); tg.globalCompositeOperation = 'source-over';
  G = og; og.drawImage(tmp, 0, 0);
}

// ---------- VFX in the pixel buffer ----------
function drawSlash(f) {
  const p = f.t / f.dur, r = f.big ? 17 : 12, n = f.big ? 22 : 14, vis = Math.min(1, p * 1.7);
  for (let i = 0; i < n * vis; i++) {
    if (p > 0.55 && i < (p - 0.55) * n * 2) continue;
    const a = -1.15 + (i / n) * 2.3, x = f.x + Math.cos(a) * r * 0.9 - 3, y = f.y + Math.sin(a) * r * 1.15;
    const w = f.big ? 3 : 2; R(x, y, w, w, f.col); R(x + 1, y, 1, 1, '#fff');
  }
}
function drawPart(pt) { G.globalAlpha = Math.max(0, Math.min(1, pt.life / pt.max)); R(pt.x, pt.y, pt.s, pt.s, pt.col); G.globalAlpha = 1; }

// ---------- icons: 10x10 pixel maps ----------
const PAL = { k: '#2a1608', w: '#ffffff', y: '#f6c945', Y: '#b8860b', r: '#e0453a', R: '#8a1f1f', g: '#5ccf6a', G: '#1f7a3a', b: '#4aa3f0', B: '#1b4f9a', c: '#7fe9ff', C: '#1a9aa0', p: '#f27aa8', P: '#a259e0', n: '#a06a35', N: '#5a3718', s: '#d6dde5', S: '#8b97a3', o: '#f08a2a', e: '#f0cfa0', d: '#2b2b3a' };
const MAPS = {
  bag: ['..kkkkkk..', '...kyyk...', '..knnnnk..', '.knnnnnnk.', 'knnnyynnnk', 'knnnyynnnk', 'knnnnnnnnk', 'knnnnnnnnk', '.knnnnnnk.', '..kkkkkk..'],
  up: ['....kk....', '...kggk...', '..kggggk..', '.kggggggk.', 'kkkkggkkkk', '...kggk...', '...kggk...', '...kGGk...', '...kGGk...', '...kkkk...'],
  card: ['.kkkkkkkk.', '.kyyyyyyk.', '.kybbbbyk.', '.kybccbyk.', '.kybccbyk.', '.kybbbbyk.', '.kyyyyyyk.', '.kyyYYyyk.', '.kyyyyyyk.', '.kkkkkkkk.'],
  dungeon: ['..kkkkkk..', '.kSSSSSSk.', 'kSSkkkkSSk', 'kSkddddkSk', 'kSkddddkSk', 'kSkddddkSk', 'kSkddddkSk', 'kSkddddkSk', 'kSSkkkkSSk', 'kkkkkkkkkk'],
  quest: ['.kkkkkkk..', 'kyyyyyyyk.', '.keeeeeek.', '.keddddek.', '.keeeeeek.', '.keddddek.', '.keeeeeek.', '.keddreek.', 'kyyyyyyyk.', '.kkkkkkk..'],
  shop: ['..kkkkkk..', '.kNnnnnNk.', 'kNnnnnnnNk', 'kYYYYYYYYk', 'kNnnyynnNk', 'kNnnyynnNk', 'kNnnnnnnNk', 'kNnnnnnnNk', 'kNNNNNNNNk', '.kkkkkkkk.'],
  sword: ['......kkk.', '.....kRrk.', '....kRrk..', '...kRrk...', 'k.kRrk....', 'kYkrk.....', '.kYk......', '.kYYk.....', 'kNk.kYk...', 'kk...kk...'],
  shield: ['.kkkkkkkk.', 'kgggggggGk', 'kgggyyggGk', 'kggyyyyyGk', 'kgggyyggGk', 'kgggggggGk', '.kgggggGk.', '..kgggGk..', '...kgGk...', '....kk....'],
  target: ['....bb....', '..kbbbbk..', '.kb.bb.bk.', '.kb....bk.', 'bbb.cc.bbb', 'bbb.cc.bbb', '.kb....bk.', '.kb.bb.bk.', '..kbbbbk..', '....bb....'],
  heart: ['.kkk..kkk.', 'kpppkkpppk', 'kpwppppppk', 'kpwpppppPk', 'kpppppppPk', '.kpppppPk.', '..kpppPk..', '...kpPk...', '....kk....', '..........'],
  drop: ['....kk....', '...kcck...', '..kcccck..', '..kccwck..', '.kccwcccbk', '.kccccccbk', '.kccccccbk', '..kcccbbk.', '...kbbbk..', '....kkk...'],
  gem: ['..kkkkkk..', '.kgwggggGk', 'kgwggccggk', 'kgggccccGk', '.kgggccGGk', '..kgggGGk.', '...kgGGk..', '....kGk...', '.....k....', '..........'],
  back: ['....k.....', '...kk.....', '..kyk.....', '.kyyyyyyyk', 'kyyyyyyyyk', '.kyyyyyyyk', '..kyk.....', '...kk.....', '....k.....', '..........'],
  fire: ['....k.....', '...kok....', '..kooyk...', '..koyyok..', '.kooyyook.', '.koyywyok.', '.kooyyook.', '..kooooRk.', '...kRRRk..', '....kkk...'],
  earth: ['..........', '....kk....', '...kSSk...', '..kSSwSk..', '.kSSSSSSk.', '.kSSnnSSSk', 'kSSnnnnSSk', 'kSnnnnnnSk', 'kNNNNNNNNk', 'kkkkkkkkkk'],
  wind: ['..........', 'kkkkkk....', 'cwwwwcck..', 'kkkkkkcck.', '......kcck', '.kkkkkkck.', 'kcwwwwck..', 'kkkkkkk...', '..........', '..........'],
  person: ['...kkkk...', '..kwwwwk..', '..kwwwwk..', '...kkkk...', '..kwwwwk..', '.kwwwwwwk.', '.kwwwwwwk.', '.kwwwwwwk.', '.kkkkkkkk.', '..........'],
  menu: ['..........', 'kkkkkkkkkk', 'kyyyyyyyyk', 'kkkkkkkkkk', '..........', 'kkkkkkkkkk', 'kyyyyyyyyk', 'kkkkkkkkkk', '..........', '..........'],
  gear: ['....kk....', '..k.yy.k..', '.kyyyyyyk.', 'kyyydkyyyk', 'yyydkkdyyy', 'yyydkkdyyy', 'kyyydkyyyk', '.kyyyyyyk.', '..k.yy.k..', '....kk....'],
  bell: ['....kk....', '...kyyk...', '..kyyyyk..', '..kyyyyk..', '.kyyyyyyk.', '.kyyyyyyk.', 'kyyyyyyyyk', 'kkkkkkkkkk', '...kyyk...', '....kk....'],
  mail: ['..........', 'kkkkkkkkkk', 'kwkwwwwkwk', 'kwwkwwkwwk', 'kwwwkkwwwk', 'kwwwwwwwwk', 'kwwwwwwwwk', 'kkkkkkkkkk', '..........', '..........'],
  book: ['.kkkkkkkk.', 'kBbbbbbbBk', 'kBbwwwwbBk', 'kBbbbbbbBk', 'kBbwwwwbBk', 'kBbbbbbbBk', 'kBbbbbbbBk', 'kBBBBBBBBk', '.kwwwwwwk.', '..kkkkkk..'],
  trophy: ['kkkkkkkkkk', 'kyyyyyyyyk', 'kyywyyyyyk', '.kyyyyyyk.', '..kyyyyk..', '...kyyk...', '...kyyk...', '..kYYYYk..', '.kYYYYYYk.', '.kkkkkkkk.'],
  token: ['..kkkkkk..', '.kbbbbbbk.', 'kbbbyybbbk', 'kbbyyyybbk', 'kbbbyybbbk', 'kbbbbbbbbk', 'kBBBBBBBBk', '.kBBBBBBk.', '..kkkkkk..', '..........'],
  x: ['..........', '.kk....kk.', '.kwk..kwk.', '..kwkkwk..', '...kwwk...', '...kwwk...', '..kwkkwk..', '.kwk..kwk.', '.kk....kk.', '..........'],
  quan: ['....yy....', '...kyyk...', 'k..kyyk..k', 'kyykyykyyk', 'kyyyyyyyyk', 'kyYyYyYyyk', 'kyyyyyyyyk', 'kkkkkkkkkk', '..........', '..........'],
  bao: ['kk.kkkk.kk', 'kwkwwwwkwk', 'kwwkdwkwwk', 'kwwwkdkwwk', 'kwwwwkkwwk', '.kwwwdwwk.', '.kwwwdwwk.', '.kwwwdwwk.', '.kddddddk.', '..kkkkkk..'],
  uyen: ['..........', '.kkkkkkkk.', 'kSSSSSSSSk', 'kSwwwwwwSk', 'kSSScSSSSk', 'kSSSSSSSSk', 'kSwwwwwwSk', '.kkkkkkkk.', '..........', '..........'],
  van: ['..........', '...kkk....', '..kwwwkk..', '.kwwwwwwk.', 'kwwcwwwwwk', 'kwwwwwwwwk', '.kkkkkkkk.', '..........', '..........', '..........'],
  gioi: ['...kccck..', '...kcwck..', '..kyyyyk..', '.kyk..kyk.', 'kyk....kyk', 'kyk....kyk', 'kyk....kyk', '.kyk..kyk.', '..kyyyyk..', '...kkkk...'],
  boi: ['....kk....', '...kYYk...', '...k..k...', '..kkkkkk..', '.kggwgggGk', '.kgg..gGk.', '.kggggggGk', '..kgggGGk.', '...kkkkk..', '..........'],
  phap: ['...kkkk...', '..kPPPPk..', '.kPPwPPPk.', 'kPPwPPPPPk', 'kPPPPPPPPk', 'kPPPPPPPPk', '.kPPPPPPk.', '..kPPPPk..', '...kkkk...', '..kYYYYk..'],
  lock: ['...kkkk...', '..k....k..', '..k....k..', '.kkkkkkkk.', '.kyyyyyyk.', '.kyyddyyk.', '.kyyddyyk.', '.kyyyyyyk.', '.kkkkkkkk.', '..........'],
};
function mapCanvas(rows, rec) {
  const c = document.createElement('canvas'); c.width = 10; c.height = 10; const x = c.getContext('2d');
  rows.forEach((row, y) => { for (let i = 0; i < 10; i++) { let ch = row[i] || '.'; if (ch === '.') continue; if (rec && rec[ch]) ch = rec[ch]; x.fillStyle = PAL[ch]; x.fillRect(i, y, 1, 1); } });
  return c;
}
function spriteURL(w, h, fn, ...a) { // draw a figure in a small buffer, return a data URL
  const c = document.createElement('canvas'); c.width = w; c.height = h; const prev = G; G = c.getContext('2d'); fn(...a); G = prev; return c.toDataURL();
}
const ICON = {};
function buildIcons() {
  for (const k in MAPS) ICON[k] = mapCanvas(MAPS[k]).toDataURL();
  ICON.water = mapCanvas(MAPS.drop, { c: 'b', b: 'B', w: 'c' }).toDataURL();
  ICON.kiem = mapCanvas(MAPS.sword, { r: 's', R: 'S' }).toDataURL();
  ICON.sword_b = mapCanvas(MAPS.sword, { r: 'b', R: 'B' }).toDataURL();
  ICON.tokenR = mapCanvas(MAPS.token, { b: 'r', B: 'R' }).toDataURL();
  ICON.tokenB = ICON.token;
  ['quan', 'bao', 'uyen', 'van', 'gioi', 'boi', 'phap'].forEach(k => ICON[k] = ICON[k]);
  ICON.tp = ICON.book; ICON.kq = ICON.sword_b;
  ICON.lt1 = spriteURL(24, 16, drawFox, 12, 10, 0); ICON.lt2 = spriteURL(24, 16, drawDragon, 8, 8, 0); ICON.lt3 = spriteURL(24, 16, drawCrane, 10, 10, 0);
  ['s0', 's1', 's2'].forEach(s => ICON[s] = spriteURL(26, 40, (sk) => { G.clearRect(0, 0, 26, 40); drawHero(13, 36, 0, sk); }, s));
  ICON.mob_ogre = spriteURL(34, 36, drawOgre, 16, 34, 0); ICON.mob_fire = spriteURL(34, 36, drawFire, 16, 34, 0); ICON.mob_water = spriteURL(34, 36, drawWater, 16, 34, 0);
  ICON.mob_wolf = spriteURL(40, 30, drawWolf, 22, 28, 0); ICON.mob_bat = spriteURL(40, 44, drawBat, 20, 40, 0); ICON.mob_cloud = spriteURL(44, 44, drawCloud, 22, 42, 0);
}
function drawFigures(t) { // the figures scene: every enemy kind, unit and companion, side by side
  G = og; R(0, 0, LW, 214, '#3a2210');
  for (let y = 0; y < 214; y += 4) R(0, y, LW, 2, '#4a2c17');
  const cells = [['hero', 's0'], ['hero', 's1'], ['hero', 's2'], ['e', 'ogre'], ['e', 'fire'], ['e', 'water'], ['e', 'wolf'], ['e', 'bat'], ['e', 'cloud'], ['pet', 'lt1'], ['pet', 'lt2'], ['pet', 'lt3']];
  cells.forEach(([kind, id], i) => {
    const cx = 20 + (i % 3) * 40, cy = (Math.floor(i / 3)) * 53;
    R(cx - 19, cy + 2, 38, 48, 'rgba(0,0,0,0.28)');
    if (kind === 'hero') { /* the panda is drawn at full resolution by index.html */ }
    else if (kind === 'e') ENEMY_ART[id].draw(cx, cy + (id === 'bat' ? 44 : id === 'cloud' ? 46 : 42), t);
    else PET_ART[id](cx, cy + 26, t);
  });
  return cells;
}
