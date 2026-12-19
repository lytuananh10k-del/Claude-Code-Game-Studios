// PROTOTYPE - NOT FOR PRODUCTION
// Placeholder art for the three weapon kinds (Quyền, Song Đao, Súng), drawn in code until the
// hand-drawn icons replace them: 16 px icons, the weapon in the hero's hand, and each kind's attack.
'use strict';
const WEAPON_MAPS = { // 16 x 16, PAL letters (art.js); '.' is clear
  quyen: [
    '................', '................', '....kkkkkkkk....', '...kyyyyyyyyk...',
    '..kyYkyYkyYkyk..', '..kyyyyyyyyyyk..', '..keeeeeeeeeek..', '..kekeekeekeek..',
    '..keeeeeeeeeek..', '..keeeeeeeeeekk.', '..kkeeeeeeeeeeek', '...keeeeeeeeeek.',
    '...kRRRRRRRRRk..', '...kRrRrRrRrRk..', '...kRRRRRRRRRk..', '....kkkkkkkkk...',
  ],
  dao: [
    '................', '.kkkkkk.........', '.kssswk.........', '.kskssk.........',
    '.ksssSk.kkkkkk..', '.ksssSk.kssswk..', '.ksssSk.kskssk..', '.kkkkkk.ksssSk..',
    '..krNk..ksssSk..', '..knNk..ksssSk..', '..knNk..kkkkkk..', '..krNk...krNk...',
    '..kkkk...knNk...', '.........knNk...', '.........krNk...', '.........kkkk...',
  ],
  sung: [
    '................', '................', '................', '..kkkkkkkkkkkkk.',
    '.kyysccsssssssk.', '.kSSSccSSSSSSSSk', '.kkkkkkkkkkkkkk.', '.knnnnk.k..k....',
    '.knnnnk..kk.....', '.knnnnk.........', '..knnnnk........', '..knnnnk........',
    '..knNNNk........', '..kkkkkk........', '................', '................',
  ],
};
const WEAPON_ART = {};
(function buildWeaponArt() {
  for (const k in WEAPON_MAPS) {
    const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d');
    WEAPON_MAPS[k].forEach((row, y) => { for (let i = 0; i < 16; i++) { const ch = row[i]; if (ch && ch !== '.') { x.fillStyle = PAL[ch]; x.fillRect(i, y, 1, 1); } } });
    WEAPON_ART[k] = c; ICON[k] = c.toDataURL();
  }
})();

/** The weapon in the panda's front hand. cx, feet: the hero's drawn centre and feet, battle-canvas px. */
function drawHeldWeapon(g, wt, cx, feet, t, h) {
  const art = WEAPON_ART[wt]; if (!art) return;
  g.save(); g.imageSmoothingEnabled = false;
  if (wt === 'sung') { // held out, pointing at the enemy; kicks back on a shot
    const kick = h.atkT < 0.08 && h.hits ? 4 : 0;
    g.drawImage(art, Math.round(cx + 14 - kick), Math.round(feet - 72), 40, 40);
  } else if (wt === 'dao') { // one cleaver in each hand, raised a little while it swings
    const sw = h.dash > 0 ? -0.6 : -0.15;
    for (const [dx, dy, a] of [[16, -46, -0.25], [30, -40, 0.1]]) {
      g.save(); g.translate(cx + dx, feet + dy); g.rotate(sw + a); g.drawImage(art, 0, 0, 8, 16, -10, -30, 20, 40); g.restore();
    }
  } else { // gauntleted fists, glowing a little
    g.drawImage(art, Math.round(cx + 14), Math.round(feet - 62), 22, 22);
  }
  g.restore();
}

/** Each weapon kind's attack, over the battle. Returns true when it drew the whole effect. */
function castWeapon(f, p, q, x, y, col) {
  const hx = 90 + 52, hy = 336; // where the hero's hand reaches from
  if (f.wt === 'sung') {
    const tx = (f.tx || 88) * 3 - 6, u = Math.min(1, p * 2.6), bx = hx + (tx - hx) * u;
    if (p < 0.3) glow(hx + 6, hy - 6, 16 * (1 - p * 3), '#fff2a8'); // muzzle flash
    if (f.big) { // a ngũ hành bullet
      line([[hx, hy - 6], [bx, hy - 6]], col, 4); glow(bx, hy - 6, 18, col); glow(bx, hy - 6, 8, '#ffffff');
      if (u >= 1) seal(tx, y, 30 + 30 * p, p * 4, col);
    } else {
      line([[Math.max(hx, bx - 40), hy - 6], [bx, hy - 6]], '#fff2a8', 3);
      if (u >= 1) for (let i = 0; i < 6; i++) { const a = i * 1.05; line([[tx + 6 * Math.cos(a), y - 6 + 6 * Math.sin(a)], [tx + 16 * Math.cos(a), y - 6 + 16 * Math.sin(a)]], '#ffd86a', 2); }
    }
    return true;
  }
  if (f.wt === 'dao') { // two cuts crossing in an X
    const r = 48 * q;
    line([[x - r, y - r], [x + r, y + r]], col, 7); line([[x - r, y - r], [x + r, y + r]], '#fff', 2);
    if (p > 0.12) { const r2 = 48 * Math.min(1, (p - 0.12) * 3); line([[x + r2, y - r2], [x - r2, y + r2]], col, 7); line([[x + r2, y - r2], [x - r2, y + r2]], '#fff', 2); }
    return !f.big; // a công pháp also gets the shared spinning blades
  }
  if (f.wt === 'quyen') {
    const hits = f.big ? 6 : 1;
    for (let i = 0; i < hits; i++) { // a công pháp is a barrage of punches
      const k = Math.max(0, Math.min(1, p * (f.big ? 1.4 : 1) * 3 - i * 0.45)); if (k <= 0) continue;
      const ox = f.big ? [0, -22, 18, -10, 24, 4][i] : 0, oy = f.big ? [0, -26, -12, 20, 14, -36][i] : 0;
      ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + ox, y + oy, 10 + 30 * k, 0, tau); ctx.stroke();
      glow(x + ox, y + oy, 26 * (1 - k * 0.6), col);
      for (let j = 0; j < 8; j++) { const a = j * tau / 8 + i; line([[x + ox + (14 + 24 * k) * Math.cos(a), y + oy + (14 + 24 * k) * Math.sin(a)], [x + ox + (22 + 30 * k) * Math.cos(a), y + oy + (22 + 30 * k) * Math.sin(a)]], '#fff4cc', 2); }
    }
    return true;
  }
  return false;
}
