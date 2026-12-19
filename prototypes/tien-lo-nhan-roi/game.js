// PROTOTYPE - NOT FOR PRODUCTION
// Game data and simulation: stats, enemies, combat, loot, cards, quests, save. No DOM here
// except through the small hooks toast(), sfx() and markDirty() that ui.js provides.
'use strict';
const REALMS = ['Luyện Khí', 'Trúc Cơ', 'Kim Đan', 'Nguyên Anh', 'Hóa Thần'];
const ELEMS = ['fire', 'water', 'earth', 'wind'];
const EN = { fire: 'Hỏa', water: 'Thủy', earth: 'Thổ', wind: 'Phong' };
const ECOL = { fire: '#f08a2a', water: '#4aa3f0', earth: '#c9a063', wind: '#7fe9a8' };
const COUNTER = { fire: 'water', water: 'earth', earth: 'wind', wind: 'fire' }; // who beats key
const RARS = ['Trắng', 'Tím', 'Vàng', 'Kim Cương']; // phẩm
const RCOL = ['#e8e8e8', '#b36bff', '#ffc93a', '#5ff3ff'];
const KY = ['Sơ Kỳ', 'Trung Kỳ', 'Hậu Kỳ'];
const RSHORT = ['LK', 'TC', 'KĐ', 'NA', 'HT'];
const SMELT_MODES = [[0, 'Tắt'], [1, 'Dưới Tím'], [2, 'Dưới Vàng'], [4, 'Đồ kém hơn']]; // smelt a non-upgrade below this phẩm
const SAVE_KEY = 'tienlo.save.v1';
const SLOTS = [
  { id: 'kiem', name: 'Vũ Khí', k: 'atk', base: 5, flat: 1 }, { id: 'quan', name: 'Đạo Quán', k: 'def', base: 3, flat: 1 },
  { id: 'bao', name: 'Đạo Bào', k: 'hp', base: 30, flat: 1 }, { id: 'uyen', name: 'Hộ Uyển', k: 'atk', base: 3, flat: 1 },
  { id: 'van', name: 'Vân Lý', k: 'dodge', base: 2, flat: 0 }, { id: 'gioi', name: 'Trữ Vật Giới', k: 'hp', base: 20, flat: 1 },
  { id: 'boi', name: 'Ngọc Bội', k: 'crit', base: 2, flat: 0 }, { id: 'phap', name: 'Pháp Bảo', k: 'elem', base: 6, flat: 0 },
];
const SLOT = {}; SLOTS.forEach(s => SLOT[s.id] = s);
/** The three weapon kinds of the Vũ Khí slot; each one names its config keys. Bare hands fight as Quyền. */
const WEAPONS = {
  quyen: { name: 'Quyền', item: 'Quyền Sáo', spd: 'wQuyenSpd', dmg: 'wQuyenDmg', hits: 1 },
  dao: { name: 'Song Đao', item: 'Song Đao', spd: 'wDaoSpd', dmg: 'wDaoDmg', hits: 2 },
  sung: { name: 'Súng', item: 'Linh Súng', spd: 'wSungSpd', dmg: 'wSungDmg', hits: 1 },
};
const WT = Object.keys(WEAPONS);
const LABEL = { atk: 'Tấn Công', def: 'Phòng Ngự', hp: 'Sinh Lực', dodge: 'Né', spd: 'Công Tốc', crit: 'Tỷ Lệ Bạo Kích', critDmg: 'S.Thương Bạo Kích', ls: 'Hút Huyết' };
ELEMS.forEach(e => { LABEL[e + 'Atk'] = 'Công ' + EN[e]; LABEL[e + 'Res'] = 'Kháng ' + EN[e]; });
const FLATK = { atk: 1, def: 1, hp: 1 };
const SUBS = [['crit', 1, 3], ['critDmg', 5, 15], ['dodge', 1, 3], ['spd', 2, 6], ['ls', 0.5, 2]]
  .concat(ELEMS.map(e => [e + 'Atk', 3, 9])).concat(ELEMS.map(e => [e + 'Res', 3, 9]));
const ADJ = ['Thanh Phong', 'Xích Viêm', 'Hàn Nguyệt', 'Tử Điện', 'Bạch Vân', 'Huyền Quang', 'Thiên Cơ', 'Ngọc Tiêu'];
const WILD = [
  { kind: 'ogre', name: 'Huyền Nham Ma Viên', elem: 'earth' }, { kind: 'fire', name: 'Xích Diệm Sư', elem: 'fire' },
  { kind: 'water', name: 'Băng Hải Giao', elem: 'water' }, { kind: 'wolf', name: 'Bích Phong Lang', elem: 'wind' },
];
const BOSS = { kind: 'bat', name: 'Huyết Bức Yêu Vương', elem: 'water', boss: 1 };
const KIEP = { kind: 'cloud', name: 'Tử Điện Kiếp Long', elem: 'wind', boss: 1 };
const MOBS = [
  {kind:'guard',name:'Nham Giáp Vệ',elem:'earth'},
  {kind:'saber',name:'Xích Đao Binh',elem:'fire'},
  {kind:'mage',name:'Hàn Thủy Sư',elem:'water'},
  {kind:'rogue',name:'Thanh Phong Thích Khách',elem:'wind'}
];
const GATE_BOSSES = [...WILD,BOSS,KIEP,
  {kind:'lt1',name:'Cửu Vĩ Hồ Vương',elem:'fire'},
  {kind:'lt2',name:'Thanh Long',elem:'water'},
  {kind:'lt3',name:'Bạch Hạc Tiên',elem:'wind'}
].map(m=>({...m,boss:1}));
function gateEnemy(S){
  if(S.floor%tune.bossEvery) return MOBS[(S.floor-1+S.fk)%MOBS.length];
  return GATE_BOSSES[(S.floor/tune.bossEvery-1)%GATE_BOSSES.length];
}
const CARDS = [
  { id: 'tp1', cat: 'tp', name: 'Thanh Tâm Quyết', realm: 0, fx: { hpP: 4 }, d: 'Sinh lực +4%/cấp' },
  { id: 'tp2', cat: 'tp', name: 'Phá Thiên Tâm Pháp', realm: 0, fx: { atkP: 4 }, d: 'Tấn công +4%/cấp' },
  { id: 'tp3', cat: 'tp', name: 'Kim Chung Tráo', realm: 1, fx: { defP: 5 }, d: 'Phòng ngự +5%/cấp' },
  { id: 'tp4', cat: 'tp', name: 'Thái Thượng Vong Tình', realm: 2, fx: { crit: 0.8, critDmg: 3 }, d: 'Bạo kích +0.8%, S.thương +3%/cấp' },
  { id: 'kq1', cat: 'kq', name: 'Phi Hồng Kiếm Quyết', realm: 0, fx: { skill: 8 }, d: 'Sát thương công pháp +8%/cấp' },
  { id: 'kq2', cat: 'kq', name: 'Liệt Hỏa Kiếm', realm: 0, fx: { fireAtk: 6 }, d: 'Công Hỏa +6%/cấp' },
  { id: 'kq3', cat: 'kq', name: 'Hàn Băng Kiếm', realm: 1, fx: { waterAtk: 6 }, d: 'Công Thủy +6%/cấp' },
  { id: 'kq4', cat: 'kq', name: 'Cuồng Phong Kiếm', realm: 2, fx: { windAtk: 6, spd: 1.5 }, d: 'Công Phong +6%, Công tốc +1.5%/cấp' },
  { id: 'lt1', cat: 'lt', name: 'Hồ Ly Chín Đuôi', realm: 0, fx: { dodge: 0.8, crit: 0.8 }, d: 'Né +0.8%, Bạo kích +0.8%/cấp' },
  { id: 'lt2', cat: 'lt', name: 'Thanh Long', realm: 1, fx: { atkP: 3, windAtk: 3 }, d: 'Tấn công +3%, Công Phong +3%/cấp' },
  { id: 'lt3', cat: 'lt', name: 'Hạc Tiên', realm: 2, fx: { ls: 0.8, hpP: 2 }, d: 'Hút huyết +0.8%, Sinh lực +2%/cấp' },
  { id: 's0', cat: 'hh', name: 'Bạch Y Kiếm Tu', realm: 0, fx: {}, d: 'Đạo bào khởi đầu', free: 1 },
  { id: 's1', cat: 'hh', name: 'Hắc Vân Đạo Bào', realm: 1, fx: { hpP: 5, defP: 3 }, d: 'Sinh lực +5%, Phòng ngự +3%/cấp' },
  { id: 's2', cat: 'hh', name: 'Kim Long Tiên Y', realm: 3, fx: { atkP: 6 }, d: 'Tấn công +6%/cấp' },
];
const CARD = {}; CARDS.forEach(c => CARD[c.id] = c);
const CATS = [['tp', 'Tâm Pháp'], ['kq', 'Kiếm Quyết'], ['lt', 'Linh Thú'], ['hh', 'Hóa Hình']];
const UPS = [
  { k: 'atk', name: 'Sức Mạnh', sub: '', icon: 'sword', d: 'Tăng Công Kích', m: 1 }, // no Kiếm Ý name: the weapons are no longer swords
  { k: 'hp', name: 'Thể Phách', sub: 'Thể Lực', icon: 'heart', d: 'Tăng Khí huyết tối đa', m: 0.9 },
  { k: 'mind', name: 'Thần Thức', sub: 'Trí Lực', icon: 'target', d: 'Tăng sát thương công pháp & ngũ hành', m: 1.3 },
  { k: 'def', name: 'Thân Pháp', sub: 'Lanh Lẹ', icon: 'shield', d: 'Tăng Phòng Thủ & Né tránh', m: 1.15 },
];
// The daily pool: six are picked each day. n grows by nr x n per đại cảnh giới the day began in. # in t is the count.
const DAILY = [
  { id: 'd1', t: 'Tiêu diệt # yêu thú', c: 'kills', n: 40, nr: 1, gem: 3, xp: 40 }, { id: 'd2', t: 'Đột phá # lần', c: 'tierUps', n: 1, gem: 4, xp: 50 },
  { id: 'd3', t: 'Hoàn thành # bí cảnh', c: 'dung', n: 1, nr: 0.5, gem: 5, xp: 60 }, { id: 'd4', t: 'Luyện hóa # pháp bảo', c: 'smelt', n: 5, nr: 1, gem: 3, xp: 40 },
  { id: 'd5', t: 'Mở rương # lần', c: 'gacha', n: 1, gem: 5, xp: 60 }, { id: 'd6', t: 'Qua # tầng', c: 'floors', n: 3, nr: 0.7, gem: 5, xp: 60 },
  { id: 'd7', t: 'Cường hóa # lần', c: 'enh', n: 3, nr: 0.5, gem: 4, xp: 50 }, { id: 'd8', t: 'Thắng # trận Yêu Vương hoặc Trấn Yêu Tháp', c: 'hard', n: 1, gem: 5, xp: 60 },
  { id: 'd9', t: 'Cộng # điểm căn cốt', c: 'ups', n: 5, gem: 3, xp: 40 },
];
const DQ = {}; DAILY.forEach(q => DQ[q.id] = q);
const DAILY_N = 6;
/** Six daily ids for a new day: always the kill one, five more at random. */
function pickDailies() { // at Hóa Thần T9 there are no breakthroughs or points left, so those two are left out
  const done = state && maxRealm(), rest = DAILY.slice(1).map(q => q.id).filter(id => !(done && (id === 'd2' || id === 'd9')));
  for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; } return ['d1'].concat(rest.slice(0, DAILY_N - 1)); }
/** Today's dailies with their counts for the realm the day began in. */
const dailies = () => (state.daily || DAILY.slice(0, DAILY_N).map(q => q.id)).map(id => { const q = DQ[id]; return Object.assign({}, q, { n: Math.round(q.n * (1 + (q.nr || 0) * (state.dRealm || 0))) }); });
const newDcnt = () => ({ kills: 0, ups: 0, smelt: 0, gacha: 0, dung: 0, floors: 0, tierUps: 0, enh: 0, hard: 0 });
const PATH = [
  { id: 'p1', t: 'Đạt tầng 5', f: s => s.best, n: 5, gem: 10 }, { id: 'p2', t: 'Trang bị 3 pháp bảo', f: s => s.cnt.equip, n: 3, gem: 10 },
  { id: 'p3', t: 'Đột phá 3 lần', f: s => s.cnt.tierUps, n: 3, gem: 15 }, { id: 'p4', t: 'Đạt tầng 15', f: s => s.best, n: 15, gem: 15 },
  { id: 'p5', t: 'Tiêu diệt 300 yêu thú', f: s => s.cnt.kills, n: 300, gem: 20 }, { id: 'p6', t: 'Đạt Trúc Cơ', f: s => s.realm + 1, n: 2, gem: 30 },
  { id: 'p7', t: 'Thu thập 6 thẻ', f: s => Object.keys(s.cards).length, n: 6, gem: 20 }, { id: 'p8', t: 'Đạt tầng 40', f: s => s.best, n: 40, gem: 30 },
  { id: 'p9', t: 'Đạt Kim Đan', f: s => s.realm + 1, n: 3, gem: 40 }, { id: 'p10', t: 'Đạt tầng 80', f: s => s.best, n: 80, gem: 50 },
  { id: 'p11', t: 'Đạt Nguyên Anh', f: s => s.realm + 1, n: 4, gem: 60 }, { id: 'p12', t: 'Đạt Hóa Thần', f: s => s.realm + 1, n: 5, gem: 100 },
];
// Thành Tựu in tiers: each line shows its next step; aclaim[id] is how many steps were claimed. # in t is the step's count.
const ACH = [
  { id: 'kill', t: 'Diệt # yêu thú', f: s => s.cnt.kills, steps: [100, 1000, 5000, 20000, 60000, 150000, 400000], gem: [10, 15, 20, 25, 30, 40, 50] },
  { id: 'best', t: 'Đạt tầng #', f: s => s.best, steps: [100, 125, 150, 175, 200], gem: [15, 20, 25, 30, 40] },
  { id: 'smelt', t: 'Luyện hóa # pháp bảo', f: s => s.cnt.smelt, steps: [50, 300, 1500, 5000, 15000], gem: [10, 15, 20, 25, 30] },
  { id: 'enh', t: 'Cường hóa # lần', f: s => s.cnt.enh || 0, steps: [10, 50, 150, 400, 800], gem: [10, 15, 20, 25, 30] },
  { id: 'dung', t: 'Hoàn thành # bí cảnh', f: s => s.cnt.dung, steps: [10, 40, 120, 300], gem: [10, 15, 20, 25] },
  { id: 'boss', t: 'Thắng Yêu Vương Lv.#', f: s => s.dung.bossLv - 1, steps: [5, 10, 20, 30, 45], gem: [10, 15, 20, 25, 30] },
  { id: 'tower', t: 'Qua Trấn Yêu Tháp tầng #', f: s => (s.tower && s.tower.best) || 0, steps: [5, 10, 20, 30, 40, 50], gem: [10, 15, 20, 25, 30, 40] },
  { id: 'star', t: 'Tổng # sao thẻ', f: s => Object.values(s.cards).reduce((a, c) => a + (c.st || 0), 0), steps: [5, 15, 30, 45, 60], gem: [10, 15, 20, 25, 30] },
  { id: 'gacha', t: 'Mở rương # lần', f: s => s.cnt.gacha, steps: [10, 30, 80, 200], gem: [10, 15, 20, 25] },
];
/** The step an achievement line is on, as a quest row: null once every step is claimed. */
function achStep(a) { const i = state.aclaim[a.id] || 0; return i < a.steps.length ? { id: a.id, t: a.t.replace('#', fmt(a.steps[i])), n: a.steps[i], gem: a.gem[i], i } : null; }
const CHEST_AT = [60, 120, 200, 300];

// ---------- helpers ----------
const tune = new Proxy({}, { get: (_, k) => (CONFIG[k] ? CONFIG[k].value : undefined) });
function fmt(n) {
  n = Math.floor(n); if (n < 1000) return String(n);
  const u = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx']; let i = -1, v = n;
  while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; }
  return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + u[i];
}
const f1 = n => (Math.round(n * 10) / 10).toString();
const pick = a => a[Math.floor(rng() * a.length)];
const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }; // the player's own midnight
let state = null;

function newState() {
  return {
    v: 1, name: 'Vô Danh Đạo Nhân', t: 0, ld: 0, gem: 60, tokB: 3, tokR: 1, tokBt: 0, tokRt: 0, freeT: 0,
    sv: 2, realm: 0, tier: 1, exp: 0, floor: 1, best: 1, fk: 0, hold: false, farmN: 0, won: false, wallF: 0, wallN: 0, wallAt: 0, wallT: 0, wallPow: 0,
    up: { atk: 0, def: 0, mind: 0, hp: 0 }, pts: tune.startPts, upMode: 1, bag: [], bagCap: tune.bagStart, eq: [{}, {}], setIdx: 0, autoSmelt: false,
    cards: { s0: { lv: 1, sh: 0 } }, beast: null, skin: 's0', dung: { bossLv: 1, trialOk: 0 }, tower: { fl: 1, best: 0, cd: 0 }, nid: 1, ptsMix: null,
    cnt: { kills: 0, ups: 0, smelt: 0, equip: 0, gacha: 0, tierUps: 0, dung: 0, floors: 0, enh: 0 },
    dcnt: newDcnt(), day: today(), daily: pickDailies(), dRealm: 0, tu: 0, chest: [], dclaim: {}, pclaim: {}, aclaim: {},
    freebie: false, mail: { welcome: false }, seen: {},
    opt: { bgm: true, sfx: true, save: false, fx: true, cmp: true, fps: false, cap: 0, smelt: 4, autoBrk: false, autoPts: false }, fast: false, buff: 0, rate: 0, rateAcc: 0, rateT: 0, lastSave: Date.now(),
  };
}
let statsDirty = true, statsCache = null;
function dirtyStats() { statsDirty = true; }
function stats() {
  if (!statsDirty && statsCache) return statsCache;
  const S = state, F = {}, A = {}, add = (o, k, v) => { o[k] = (o[k] || 0) + v; };
  const set = S.eq[S.setIdx] || {};
  for (const sl in set) { const it = set[sl]; if (!it) continue; add(F, it.main.k, mainV(it)); it.subs.forEach(s => add(F, s.k, s.v)); }
  for (const c of CARDS) {
    const cs = S.cards[c.id]; if (!cs || cs.lv < 1) continue;
    if (c.cat === 'lt' && S.beast !== c.id) continue; if (c.cat === 'hh' && S.skin !== c.id) continue;
    const pw = cardPow(cs); for (const k in c.fx) add(A, k, c.fx[k] * pw);
  }
  const wt = weaponType(), pm = ptMul(), tt = S.realm * 9 + S.tier - 1, rm = Math.pow(tune.realmMul, tt) * Math.pow(tune.realmJump, S.realm), buff = S.buff > 0 ? tune.buffMul : 1;
  const st = {
    atk: (tune.baseAtk + (F.atk || 0) + S.up.atk * tune.ptAtk * pm) * (1 + (A.atkP || 0) / 100) * rm * buff,
    def: (tune.baseDef + (F.def || 0) + S.up.def * tune.ptDef * pm) * (1 + (A.defP || 0) / 100) * rm,
    hp: (tune.baseHp + (F.hp || 0) + S.up.hp * tune.ptHp * pm) * (1 + (A.hpP || 0) / 100) * rm,
    dodge: Math.min(60, tune.baseDodge + (F.dodge || 0) + (A.dodge || 0) + S.up.def * 0.15),
    spd: Math.min(3, tune.baseSpd * (1 + ((F.spd || 0) + (A.spd || 0)) / 100)) * tune[WEAPONS[wt].spd],
    crit: Math.min(80, tune.baseCrit + (F.crit || 0) + (A.crit || 0) + S.up.mind * 0.1 + (wt === 'dao' ? tune.wDaoCrit : 0)), wt,
    critDmg: tune.baseCritDmg + (F.critDmg || 0) + (A.critDmg || 0), ls: (F.ls || 0) + (A.ls || 0),
    skill: (tune.skillMul + (A.skill || 0) / 100) * (1 + S.up.mind * tune.mindSkill), eAtk: {}, eRes: {},
  };
  ELEMS.forEach(e => {
    st.eAtk[e] = (F[e + 'Atk'] || 0) + (A[e + 'Atk'] || 0) + S.up.mind * tune.mindElem;
    st.eRes[e] = Math.min(80, (F[e + 'Res'] || 0) + (A[e + 'Res'] || 0) + S.up.def * 0.1);
  });
  statsCache = st; statsDirty = false; return st;
}
/** Căn cốt flat value per point grows per đại cảnh giới, so points stay worth about a third of gear. */
const ptMul = () => Math.pow(tune.ptRealmMul, state.realm);
const breakCost = () => Math.ceil(rewardAt(state.floor, 0) * tune.breakCost);
// Tu vi for the next breakthrough: the realm's total (tuviBase x tuviRealmMul^realm) split over its 9 breakthroughs,
// each tuviTierG x the one before, so the 9 shares add up to the total.
function tuviNeed(realm, tier) {
  const G = tune.tuviTierG, total = tune.tuviBase * Math.pow(tune.tuviRealmMul, realm);
  return Math.round(total * (G === 1 ? 1 / 9 : Math.pow(G, tier - 1) * (G - 1) / (Math.pow(G, 9) - 1)));
}
const expNeed = () => tuviNeed(state.realm, state.tier);
const expAt = (f, boss) => tune.expKillBase * Math.pow(tune.expFloorG, f - 1) * (boss ? tune.bossExp : 1); // tu vi per kill
const maxRealm = () => state.realm >= 4 && state.tier >= 9;
const kyOf = tier => Math.min(2, Math.floor((tier - 1) / 3));
const realmLabel = () => REALMS[state.realm] + ' ' + KY[kyOf(state.tier)] + ' (T' + state.tier + ')';
function rewardAt(f, boss) { return tune.rewardBase * Math.pow(tune.rewardG, f - 1) * (boss ? tune.bossReward : 1); }

// ---------- items ----------
function rollRar(rolls) { // phẩm from the drop table of the hero's kỳ; several rolls keep the best
  const ky = ['So', 'Trung', 'Hau'][kyOf(state.tier)], w = [0, 1, 2, 3].map(q => Math.max(0, tune['drop' + ky + q]));
  let best = 0;
  for (let n = 0; n < (rolls || 1); n++) { let r = rng() * w.reduce((a, b) => a + b), i = 0; while (i < 3 && r >= w[i]) { r -= w[i]; i++; } best = Math.max(best, i); }
  return best;
}
const gearMul = (realm, ky) => Math.pow(tune.gearRealmMul, realm) * Math.pow(tune.gearKyMul, ky);
function genItem(ilvl, rolls, minRar) { // ilvl: the floor, kept only for the smelt value
  const sl = pick(SLOTS), rar = Math.max(minRar || 0, rollRar(rolls)), realm = state.realm, ky = kyOf(state.tier);
  let k = sl.k, v;
  if (k === 'elem') k = pick(ELEMS) + 'Atk';
  v = sl.base * tune['qMul' + rar] * (0.9 + rng() * 0.2) * (sl.flat ? gearMul(realm, ky) : 1);
  const subs = [], pool = SUBS.filter(s => s[0] !== k);
  for (let i = 0; i < rar && pool.length; i++) { const p = pool.splice(Math.floor(rng() * pool.length), 1)[0]; subs.push({ k: p[0], v: Math.round((p[1] + rng() * (p[2] - p[1])) * (1 + rar * 0.35) * 10) / 10 }); }
  if (!FLATK[k]) v = Math.round(v * 10) / 10; else v = Math.round(v);
  const wt = sl.id === 'kiem' ? pick(WT) : undefined;
  return { id: state.nid++, slot: sl.id, wt, rar, realm, ky, ilvl, name: (wt ? WEAPONS[wt].item : sl.name) + ' ' + pick(ADJ), main: { k, v }, subs, enh: 0 };
}
/** The main stat before cường hóa: a % stat (Né, Bạo kích, ngũ hành) grows gearPctRealm per đại cảnh giới of the item. */
const baseV = it => it.main.v * (FLATK[it.main.k] ? 1 : 1 + tune.gearPctRealm * (it.realm || 0));
/** Main-stat multiplier at cường hóa level e (the item's own level when e is left out). */
const enhMul = (it, e) => 1 + (FLATK[it.main.k] ? tune.enhPer : tune.enhPctPer) * (e ?? it.enh ?? 0);
/** The main stat with cường hóa. */
const mainV = (it, e) => baseV(it) * enhMul(it, e);
/** One number to compare items of a slot: main stat with cường hóa, plus a share per sub stat. */
const itemPower = (it, e) => mainV(it, e) * (1 + 0.12 * it.subs.length);
const equipped = slot => state.eq[state.setIdx][slot] || null;
/** The level an item has once it replaces old: its own, or the share it takes over from old, whichever is higher. */
const enhAfter = (it, old) => Math.max(it.enh || 0, old ? Math.floor((old.enh || 0) * tune.enhKeep) : 0);
/** Would equipping it make the slot stronger, counting the cường hóa it would take over? */
const isBetter = it => { const e = equipped(it.slot); return !e || itemPower(it, enhAfter(it, e)) > itemPower(e); };
/** The weapon kind the hero fights with: the worn weapon's, or Quyền with bare hands. */
const weaponType = () => { const w = equipped('kiem'); return (w && w.wt) || 'quyen'; };
/** Is it the strongest weapon of its kind the hero owns? Those are never smelted, so a lối đánh can be picked up again. */
function bestOfKind(it) {
  if (it.slot !== 'kiem') return false; const S = state, p = itemPower(it);
  const all = S.bag.concat(S.eq.flatMap(set => set.kiem ? [set.kiem] : []));
  return !all.some(o => o !== it && o.slot === 'kiem' && o.wt === it.wt && (itemPower(o) > p || (itemPower(o) === p && o.id < it.id)));
}
/** Kept out of every automatic smelt: an upgrade, or the best weapon of its kind. */
const keepItem = it => isBetter(it) || bestOfKind(it);
/** Linh Dịch for one cường hóa level, from +e to +e+1: kills' worth on the item's own floor, so it follows income. */
const enhCostAt = (it, e) => Math.ceil(tune.enhBase * rewardAt(it.ilvl, 0) * Math.pow(tune.enhG, e));
const enhCost = it => enhCostAt(it, it.enh || 0);
const enhSpent = it => { let n = 0; for (let e = 0; e < (it.enh || 0); e++) n += enhCostAt(it, e); return n; };
const smeltValue = it => Math.ceil(tune.smeltBase * Math.pow(1.14, it.ilvl - 1) * [1, 2, 4, 8][it.rar] + enhSpent(it) * tune.enhRefund);
/** An item by id, in the bag or in either equipment set. */
function findItem(id) {
  const S = state; let it = S.bag.find(x => x.id === id);
  if (!it) S.eq.forEach(set => { for (const sl in set) if (set[sl] && set[sl].id === id) it = set[sl]; });
  return it || null;
}
/** Raise one item by a cường hóa level with Linh Dịch. Returns whether it went up. */
function enhance(it, quiet) {
  const S = state; if (!it || (it.enh || 0) >= tune.enhMax) return false;
  const c = enhCost(it); if (S.ld < c) { if (!quiet) toast('Chưa đủ Linh Dịch'); return false; }
  S.ld -= c; it.enh = (it.enh || 0) + 1; S.cnt.enh = (S.cnt.enh || 0) + 1; S.dcnt.enh = (S.dcnt.enh || 0) + 1; dirtyStats(); if (!quiet) sfx('up'); return true;
}
/** As many levels on one item as the Linh Dịch pays for. */
function enhanceMax(it) {
  let n = 0; while (enhance(it, true)) n++;
  if (n) { sfx('up'); toast('Cường hóa ' + it.name + ' lên +' + it.enh); } else toast((it.enh || 0) >= tune.enhMax ? 'Đã tối đa' : 'Chưa đủ Linh Dịch');
}
/** One tap for the whole set: the cheapest level first, so the set rises evenly, keeping the next breakthrough's Linh Dịch. */
function enhanceAll() {
  const S = state, set = S.eq[S.setIdx], keep = breakCost(); let n = 0;
  for (;;) {
    let best = null, bc = 0;
    for (const sl in set) { const it = set[sl]; if (!it || (it.enh || 0) >= tune.enhMax) continue; const c = enhCost(it); if (!best || c < bc) { best = it; bc = c; } }
    if (!best || S.ld - bc < keep) break;
    enhance(best, true); n++;
  }
  if (n) { sfx('up'); toast('Cường hóa ' + n + ' lần'); }
  return n;
}
/** What Cường hóa đều would do now: the Linh Dịch it needs for one level (keeping the breakthrough's), or 0 once the set is maxed. */
function enhAllNeed() {
  const S = state, set = S.eq[S.setIdx]; let c = 0;
  for (const sl in set) { const it = set[sl]; if (it && (it.enh || 0) < tune.enhMax) { const x = enhCost(it); if (!c || x < c) c = x; } }
  return c ? c + breakCost() : 0;
}
const gearTag = it => REALMS[it.realm] + ' ' + KY[it.ky] + ' · Phẩm ' + RARS[it.rar];
let bagWarnT = -99;
function addItem(it) {
  const S = state;
  if (!equipped(it.slot)) { S.eq[S.setIdx][it.slot] = it; S.cnt.equip++; dirtyStats(); toast('Tự trang bị ' + it.name); return; }
  if (S.opt.smelt) { // auto-smelt also clears bag items that stopped being worth keeping since they dropped
    const lim = S.opt.smelt; let v = 0, n = 0; S.bag = S.bag.filter(b => { if (b.rar < lim && !keepItem(b)) { v += smeltValue(b); n++; return false; } return true; });
    if (n) { S.ld += v; S.cnt.smelt += n; S.dcnt.smelt += n; }
  }
  if (it.rar < (S.opt.smelt || 0) && !keepItem(it)) { S.ld += smeltValue(it); S.cnt.smelt++; S.dcnt.smelt++; return; }
  if (S.bag.length >= S.bagCap) { // a full bag smelts its weakest non-upgrade to make room, never an upgrade
    let w = -1; S.bag.forEach((b, i) => { if (!keepItem(b) && (w < 0 || itemPower(b) < itemPower(S.bag[w]))) w = i; });
    const keep = keepItem(it), out = keep && w >= 0 ? S.bag.splice(w, 1)[0] : keep ? null : it;
    if (out) { S.ld += smeltValue(out); S.cnt.smelt++; S.dcnt.smelt++; if (out === it) return; } else { if (S.t - bagWarnT > 60) { bagWarnT = S.t; toast('Túi đầy đồ tốt: hãy mặc hoặc luyện hóa bớt'); } return; }
  }
  S.bag.push(it);
}
function equipItem(id) {
  const S = state, i = S.bag.findIndex(x => x.id === id); if (i < 0) return;
  const it = S.bag[i], old = S.eq[S.setIdx][it.slot]; S.bag.splice(i, 1);
  if (old) { // the new item takes over a share of the old one's cường hóa; the old one goes back to +0
    const e = enhAfter(it, old); if (e > (it.enh || 0)) { it.enh = e; old.enh = 0; toast('Chuyển cường hóa: ' + it.name + ' +' + e); }
    S.bag.push(old);
  }
  S.eq[S.setIdx][it.slot] = it; S.cnt.equip++; dirtyStats(); sfx('ok');
}
function unequip(slot) {
  const S = state, it = S.eq[S.setIdx][slot]; if (!it) return false;
  if (S.bag.length >= S.bagCap) { toast('Túi đã đầy'); return false; }
  delete S.eq[S.setIdx][slot]; S.bag.push(it); dirtyStats(); return true;
}
function smeltItem(id) {
  const S = state, i = S.bag.findIndex(x => x.id === id); if (i < 0) return;
  S.ld += smeltValue(S.bag[i]); S.bag.splice(i, 1); S.cnt.smelt++; S.dcnt.smelt++; sfx('ok');
}
function smeltAll() {
  const S = state; let n = 0, v = 0;
  const keep = new Set(S.bag.filter(keepItem)); // decided before any goes, so the best of each kind stays
  S.bag = S.bag.filter(it => { if (keep.has(it)) return true; v += smeltValue(it); n++; return false; });
  S.ld += v; S.cnt.smelt += n; S.dcnt.smelt += n; toast(n ? 'Luyện hóa ' + n + ' món: +' + fmt(v) + ' Linh Dịch' : 'Không có món thừa'); if (n) sfx('ok');
}

// ---------- cards ----------
function gainCard(id, n) {
  const cs = state.cards[id] || (state.cards[id] = { lv: 0, sh: 0 });
  for (let i = 0; i < (n || 1); i++) { if (cs.lv === 0) cs.lv = 1; else cs.sh++; }
  dirtyStats();
}
const CARD_MAX = 10;
/** A card's effect multiplier: its level, raised by its stars. */
const cardPow = cs => cs.lv * (1 + tune.cardStarBonus * (cs.st || 0));
/** Linh Dịch for the card's next level. */
const cardCost = id => Math.ceil(tune.cardLdBase * Math.pow(tune.cardLdG, state.cards[id].lv - 1) * Math.pow(tune.cardRealmMul, CARD[id].realm));
/** Shards for the card's next star. */
const starCost = id => ((state.cards[id].st || 0) + 1) * tune.cardStarShard;
const canUpCard = id => { const cs = state.cards[id]; return !!cs && cs.lv >= 1 && cs.lv < CARD_MAX && !CARD[id].free && state.ld >= cardCost(id); };
const canStarCard = id => { const cs = state.cards[id]; return !!cs && cs.lv >= 1 && !CARD[id].free && (cs.st || 0) < tune.cardStarMax && cs.sh >= starCost(id); };
function upgradeCard(id) {
  const cs = state.cards[id]; if (!cs || cs.lv < 1 || cs.lv >= CARD_MAX || CARD[id].free) return;
  const cost = cardCost(id); if (state.ld < cost) { toast('Chưa đủ Linh Dịch'); return; }
  state.ld -= cost; cs.lv++; dirtyStats(); sfx('ok');
}
function starCard(id) {
  const cs = state.cards[id]; if (!cs || cs.lv < 1 || CARD[id].free || (cs.st || 0) >= tune.cardStarMax) return;
  const need = starCost(id); if (cs.sh < need) { toast('Chưa đủ mảnh'); return; }
  cs.sh -= need; cs.st = (cs.st || 0) + 1; dirtyStats(); sfx('break'); toast(CARD[id].name + ' đột phá ★' + cs.st);
}
const unlockedCards = cat => CARDS.filter(c => (!cat || c.cat === cat) && c.realm <= state.realm && !c.free);

// ---------- progression helpers ----------
function upgrade(k) {
  const S = state; let n = 0, lim = S.upMode === 0 ? 999 : S.upMode;
  while (n < lim && S.pts > 0) { S.pts--; S.up[k]++; n++; }
  if (n) { S.cnt.ups += n; S.dcnt.ups += n; dirtyStats(); sfx('up'); }
}
function respec() {
  const S = state; let n = 0; for (const k in S.up) { n += S.up[k]; S.up[k] = 0; }
  const auto = n && S.opt.autoPts; S.pts += n; dirtyStats(); if (auto) S.opt.autoPts = false; // placed by hand again until it is switched back on
  toast(n ? 'Đã hoàn lại ' + n + ' điểm căn cốt' + (auto ? ' (đã tắt tự cộng)' : '') : 'Chưa cộng điểm nào');
}
const UPK = ['atk', 'hp', 'def', 'mind'];
/** Switch tự cộng on or off; switching on keeps the current split as the share each stat gets. */
function toggleAutoPts() {
  const S = state; S.opt.autoPts = !S.opt.autoPts;
  if (S.opt.autoPts) { const tot = UPK.reduce((a, k) => a + S.up[k], 0); S.ptsMix = {}; UPK.forEach(k => S.ptsMix[k] = tot ? S.up[k] / tot : 0.25); autoAlloc(); }
  toast(S.opt.autoPts ? 'Tự cộng điểm theo tỉ lệ: ' + UPK.map(k => Math.round(S.ptsMix[k] * 100) + '%').join(' / ') : 'Tắt tự cộng điểm');
}
/** Spend every free point so the split follows ptsMix. */
function autoAlloc() {
  const S = state, m = S.ptsMix || { atk: 0.25, hp: 0.25, def: 0.25, mind: 0.25 }; let n = 0;
  while (S.pts > 0) {
    const tot = UPK.reduce((a, k) => a + S.up[k], 0) + 1; let best = UPK[0], bd = -1e9;
    UPK.forEach(k => { const d = (m[k] || 0) * tot - S.up[k]; if (d > bd) { bd = d; best = k; } });
    S.pts--; S.up[best]++; n++;
  }
  if (n) { S.cnt.ups += n; S.dcnt.ups += n; dirtyStats(); }
}
function addTu(n) { state.tu = Math.min(CHEST_AT[3], state.tu + n); }
function checkDay() {
  const S = state, d = today(); if (S.day === d) return;
  S.day = d; S.dcnt = newDcnt(); S.daily = pickDailies(); S.dRealm = S.realm; S.dclaim = {}; S.tu = 0; S.chest = []; S.freebie = false;
  S.tokB = Math.max(S.tokB, 3); S.tokR = Math.max(S.tokR, 1);
}
function questState() { // anything claimable? (red dot)
  const S = state; let n = 0;
  dailies().forEach(q => { if (!S.dclaim[q.id] && (S.dcnt[q.c] || 0) >= q.n) n++; });
  const p = PATH.find(q => !S.pclaim[q.id]); if (p && p.f(S) >= p.n) n++;
  ACH.forEach(a => { const q = achStep(a); if (q && a.f(S) >= q.n) n++; });
  CHEST_AT.forEach((t, i) => { if (S.tu >= t && !S.chest.includes(i)) n++; });
  return n;
}

// ---------- battle ----------
const HX = 30, EX = 88, HY = 86;
function newBattle() {
  return { mode: 'main', phase: 'walk', pt: 0, time: 0, scroll: 0, hero: { hp: stats().hp, atkT: 0, hits: 0, dash: 0, flash: 0, dead: 0 }, en: null,
    wave: 0, need: 1, slashes: [], parts: [], dmgs: [], drops: [], pet: { t: 0, a: 0 }, flash: 0, shake: 0, petFx: 0, ripple: 0, next: null };
}
function floorNeed() { return state.floor % tune.bossEvery === 0 ? 1 : tune.killsPerFloor; }
function spawn() {
  const S = state, B = S.b; let tpl, f = S.floor, hpm = 1, atkm = 1;
  if (B.mode === 'main') { tpl = gateEnemy(S); }
  else if (B.mode === 'trial') { tpl = MOBS[(B.wave + S.floor) % 4]; hpm = 0.9; }
  else if (B.mode === 'boss') { tpl = BOSS; f = S.dung.bossLv * tune.trialStep; } // a ladder: level L is the boss of floor L x trialStep
  else if (B.mode === 'tower') { tpl = towerBoss(S.tower.fl); f = towerF(S.tower.fl); hpm = tune.towerHp; }
  else { tpl = KIEP; f = Math.max(1, S.best - tune.kiepFloorOff); const weak = kiepWeak(); hpm = tune.kiepHp / tune.bossHp * weak; atkm = tune.kiepAtk / tune.bossAtk * weak; } // measured against the best floor reached, not the floor the hero is farming
  const boss = tpl.boss ? 1 : 0, ex = ENEMY_ART[tpl.kind];
  const hp = tune.eHp * Math.pow(tune.eHpG, f - 1) * (boss ? tune.bossHp : 1) * hpm;
  B.en = { kind: tpl.kind, name: tpl.name, elem: tpl.elem, boss, hp, max: hp, atk: tune.eAtk * Math.pow(tune.eAtkG, f - 1) * (boss ? tune.bossAtk : 1) * atkm,
    int: boss ? tune.bossInt : tune.eInt, x: 150, y: ex?.fy ?? 92, atkT: 0, flash: 0, f, bleedT: 0, bleedDps: 0, bleedShow: 0 };
  B.combo = 0;
  S.seen[tpl.kind] = 1; B.phase = 'walk'; B.next = tpl.elem;
}
function peekElem() { // element of the next enemy, for the HUD icon
  const B = state.b; if (B.en) return B.en.elem;
  const S = state; if (B.mode === 'main') return gateEnemy(S).elem;
  return B.mode === 'boss' ? BOSS.elem : B.mode === 'kiep' ? KIEP.elem : B.mode === 'tower' ? towerBoss(S.tower.fl).elem : MOBS[(B.wave + S.floor) % 4].elem;
}
function dmgText(x, y, s, col, big) { if (state.opt.fx) state.b.dmgs.push({ x, y, s, col, t: 0, big }); }
function burst(x, y, n, cols, sp) {
  if (!state.opt.fx) return; const B = state.b;
  for (let i = 0; i < n; i++) { const a = rng() * 6.28, v = (0.3 + rng()) * (sp || 30); B.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, life: 0.5 + rng() * 0.5, max: 1, s: rng() < 0.4 ? 3 : 2, col: pick(cols) }); }
}
/** One attack of the worn weapon: a punch, two cleaver cuts, or a shot. counter: a Quyền answer to a dodge. */
function heroAttack(st, counter) {
  const S = state, B = S.b, h = B.hero, e = B.en, wt = st.wt, W = WEAPONS[wt]; h.hits++; if (wt !== 'sung') h.dash = 0.001;
  const every = wt === 'sung' ? tune.wSungEvery : tune.skillEvery, skill = h.hits % every === 0, ce = COUNTER[e.elem];
  let combo = 1; if (wt === 'quyen') { combo = 1 + Math.min(tune.wQuyenComboMax, B.combo * tune.wQuyenCombo); B.combo++; }
  let anyCrit = false;
  for (let c = 0; c < W.hits; c++) {
    let d = st.atk * tune[W.dmg] * combo * (0.9 + rng() * 0.2); const crit = rng() * 100 < st.crit; if (crit) { d *= st.critDmg / 100; anyCrit = true; }
    if (skill) d *= st.skill * (1 + st.eAtk[ce] * (wt === 'sung' ? tune.wSungElem : 1) / 100);
    e.hp -= d; e.flash = 0.12;
    if (wt === 'dao' && crit) { const left = (e.bleedT || 0) * (e.bleedDps || 0); e.bleedT = tune.wDaoBleedSec; e.bleedDps = (left + d * tune.wDaoBleed) / tune.wDaoBleedSec; }
    dmgText((wt === 'sung' ? e.x : EX) + (rng() * 8 - 4) + c * 9, HY - 53 - c * 7, fmt(d) + (crit ? '!' : ''), crit || skill ? '#ffb02e' : '#ffe14d', skill || crit);
    if (st.ls > 0) h.hp = Math.min(st.hp, h.hp + d * st.ls / 100);
  }
  if (counter) dmgText(HX + 6, HY - 62, 'Phản đòn', '#9bffb0');
  else if (wt === 'quyen' && B.combo > 1 && B.combo % 5 === 0) dmgText(HX + 4, HY - 62, 'Liên hoàn x' + B.combo, '#ffb02e');
  B.slashes.push({ x: EX - 6, y: HY - 14, t: 0, dur: skill ? 0.55 : wt === 'sung' ? 0.22 : 0.32, col: skill ? ECOL[ce] : (anyCrit ? '#ffe14d' : wt === 'dao' ? '#ff8a7a' : '#7fe9ff'), big: skill, element: ce, flip: h.hits % 2, wt, tx: e.x });
  sfx(skill ? 'skill' : 'hit'); if (skill || wt === 'dao') B.shake = skill ? 0.25 : 0.1;
}
function enemyAttack(st) {
  const B = state.b, h = B.hero, e = B.en; e.atkT = 0;
  if (rng() * 100 < st.dodge) { dmgText(HX, HY - 49, 'Né', '#9be7ff'); if (st.wt === 'quyen') heroAttack(st, true); return; }
  const d = e.atk * (0.9 + rng() * 0.2) * (1 - st.def / (st.def + tune.defK * e.atk)) * (1 - st.eRes[e.elem] / 100);
  if(state.opt.fx) B.slashes.push({enemy:e.kind,t:0,dur:.38});
  h.hp -= d; h.flash = 0.15; dmgText(HX, HY - 49, '-' + fmt(d), '#ff6a5a'); sfx('hurt');
}
function killEnemy() {
  const S = state, B = S.b, e = B.en, st = stats(); B.en = null; B.pt = 0; B.phase = 'walk';
  burst(EX, e.y - 10, 22, ['#cfcfd8', '#9a9ab0', '#e8e8f0', ECOL[e.elem]], 40); sfx('kill');
  S.cnt.kills++; S.dcnt.kills++; B.hero.hp = Math.min(st.hp, B.hero.hp + st.hp * tune.healKill);
  let ld = 0;
  if (B.mode === 'main') {
    ld = rewardAt(e.f, e.boss); const xp = expAt(e.f, e.boss); S.exp += xp; S.expAcc = (S.expAcc || 0) + xp;
    if (rng() < (e.boss ? 1 : tune.dropChance)) addItem(genItem(S.floor, e.boss ? tune.bossRolls : 1));
    S.fk++;
    if (S.fk >= floorNeed()) {
      S.fk = 0; S.cnt.floors++; S.dcnt.floors++; addTu(0);
      if (S.farmN > 0) S.farmN--; const was = S.best;
      if (!S.hold && S.farmN <= 0 && !(S.wallF && S.floor + 1 >= S.wallF)) { S.floor++; if (S.floor > S.best) S.best = S.floor; if (S.floor > (S.wallAt || 0)) S.wallN = 0; }
      if (e.boss && S.best > was) toast('Diệt ' + e.name + '! Mở tầng ' + S.best); // only a new gate says so: the floor badge shows the rest
    }
  } else if (B.mode === 'trial') {
    ld = rewardAt(S.floor, 0) * tune.trialMul; const xp = expAt(S.floor, 0) * tune.trialMul; S.exp += xp; S.expAcc = (S.expAcc || 0) + xp; B.wave++;
    if (B.wave >= tune.trialWaves) { S.cnt.dung++; S.dcnt.dung++; S.dung.trialOk = 1; S.gem += 2; toast('Thí Luyện Đài hoàn thành +2 Tiên Thạch'); endMode(); }
  } else if (B.mode === 'boss') {
    ld = rewardAt(e.f, 1) * 3; const g = Math.round(tune.bossGem + tune.bossGemLv * S.dung.bossLv); S.gem += g; S.dung.bossLv++; S.cnt.dung++; S.dcnt.dung++; S.dcnt.hard++;
    const pool = unlockedCards(); for (let i = 0; i < 2 && pool.length; i++) gainCard(pick(pool).id);
    toast('Yêu Vương bại! +' + g + ' Tiên Thạch, +2 mảnh thẻ'); endMode();
  } else if (B.mode === 'tower') {
    const T = S.tower, n = T.fl, first = n > T.best; ld = rewardAt(e.f, 1) * tune.towerLd; S.dcnt.hard++; S.cnt.dung++; S.dcnt.dung++;
    let msg = 'Trấn Yêu Tháp tầng ' + n;
    if (first) {
      T.best = n; const g = tune.towerGem + (n % 10 === 0 ? tune.towerGem10 : 0); S.gem += g; msg += ': +' + g + ' Tiên Thạch';
      if (n % 10 === 0) { const pool = unlockedCards(); for (let i = 0; i < tune.towerShards && pool.length; i++) gainCard(pick(pool).id); msg += ', +' + tune.towerShards + ' mảnh thẻ'; }
    }
    T.fl++; toast(msg); B.en = null; B.phase = 'walk'; B.hero.hp = st.hp; // climb on to the next floor at full health
  } else if (B.mode === 'kiep') {
    S.exp = Math.max(0, S.exp - expNeed()); S.realm++; S.tier = 1; S.kiepPaid = false; S.kiepFails = 0; S.cnt.tierUps++; S.dcnt.tierUps++; S.pts += tune.ptsPerTier + tune.ptsRealmBonus; S.gem += 25; dirtyStats(); toast('Độ kiếp thành công: ' + REALMS[S.realm] + '! +' + (tune.ptsPerTier + tune.ptsRealmBonus) + ' điểm'); sfx('break');
    if (S.realm === 4 && !S.won) { S.won = true; ui.popup = 'win'; } endMode();
  }
  if (B.mode !== 'kiep') for (let i = 0; i < 4; i++) B.drops.push({ x: e.x * PXS, y: (e.y - 14 + DY) * PXS, vx: (rng() - 0.5) * 120, vy: -60 - rng() * 60, t: 0, amt: ld / 4 });
  else S.ld += ld;
}
/** Claim a quest: qd (today's daily), qp (Tiên Lộ, in order) or qa (an achievement's next step). */
function claimQuest(kind, id) {
  const S = state; let gem = 0, xp = 30;
  if (kind === 'qd') { const q = dailies().find(x => x.id === id); if (!q || S.dclaim[id] || (S.dcnt[q.c] || 0) < q.n) return false; S.dclaim[id] = 1; gem = q.gem; xp = q.xp; }
  else if (kind === 'qp') { const q = PATH.find(x => x.id === id); if (!q || S.pclaim[id] || PATH.find(x => !S.pclaim[x.id]) !== q || q.f(S) < q.n) return false; S.pclaim[id] = 1; gem = q.gem; }
  else { const a = ACH.find(x => x.id === id), q = a && achStep(a); if (!q || a.f(S) < q.n) return false; S.aclaim[id] = q.i + 1; gem = q.gem; }
  S.gem += gem; addTu(xp); sfx('ok'); return true;
}
/** Each failed Thiên Kiếp makes the next one weaker (health and attack), down to half; a win resets it. */
const kiepWeak = () => Math.max(0.5, 1 - tune.kiepPity * (state.kiepFails || 0));
/** Trấn Yêu Tháp floor n fights the gate boss of main floor towerBase + n x towerStep. */
const towerF = n => tune.towerBase + n * tune.towerStep;
const towerBoss = n => GATE_BOSSES[(n - 1) % GATE_BOSSES.length];
const towerOpen = () => state.realm >= tune.towerRealm;
/** Càn quét: spend every token of one kind for the rewards of a run already won, without fighting.
 *  Thí Luyện Đài pays as a full run on the hero's floor; Yêu Vương pays as the last level beaten. */
function sweep(m) {
  const S = state; if (S.b.mode !== 'main') return toast('Đang trong bí cảnh');
  let n = 0, ld = 0, xp = 0, gem = 0, sh = 0;
  if (m === 'trial') {
    if (!S.dung.trialOk) return toast('Thắng Thí Luyện Đài 1 lần để mở càn quét');
    while (S.tokB > 0) { S.tokB--; n++; const w = tune.trialWaves * tune.trialMul; ld += rewardAt(S.floor, 0) * w; xp += expAt(S.floor, 0) * w; gem += 2; }
  } else {
    const L = S.dung.bossLv - 1; if (L < 1) return toast('Thắng Yêu Vương 1 lần để mở càn quét');
    const pool = unlockedCards();
    while (S.tokR > 0) { S.tokR--; n++; ld += rewardAt(L * tune.trialStep, 1) * 3; gem += Math.round(tune.bossGem + tune.bossGemLv * L); for (let i = 0; i < 2 && pool.length; i++) { gainCard(pick(pool).id); sh++; } }
  }
  if (!n) return toast(m === 'trial' ? 'Hết Lệnh Bài Xanh' : 'Hết Lệnh Bài Đỏ');
  S.ld += ld; S.exp += xp; S.gem += gem; S.cnt.dung += n; S.dcnt.dung += n; if (m === 'boss') S.dcnt.hard += n;
  sfx('ok'); toast('Càn quét ' + n + ' lần: +' + fmt(ld) + ' Linh Dịch' + (xp ? ', +' + fmt(xp) + ' tu vi' : '') + ', +' + gem + ' Tiên Thạch' + (sh ? ', +' + sh + ' mảnh thẻ' : ''));
  return n;
}
function startMode(m) {
  const S = state; S.b.mode = m; S.b.wave = 0; S.b.en = null; S.b.phase = 'walk'; S.b.pt = 0; S.b.hero.hp = stats().hp; S.b.hero.dead = 0;
}
function endMode() { const B = state.b; B.mode = 'main'; B.en = null; B.phase = 'walk'; B.pt = 0; B.hero.hp = Math.max(B.hero.hp, stats().hp * 0.5); }
function failMode() { const m = state.b.mode; toast(m === 'kiep' ? 'Độ kiếp thất bại: lần sau Thiên Kiếp yếu đi ' + Math.round((1 - kiepWeak()) * 100) + '% (thử lại miễn phí)' : m === 'tower' ? 'Dừng ở Trấn Yêu Tháp tầng ' + state.tower.fl : 'Thất bại, quay về tu luyện'); endMode(); }
function enter(m) {
  const S = state, B = S.b; if (B.mode !== 'main') { toast('Đang trong bí cảnh'); return; }
  if (m === 'trial') { if (S.tokB < 1) return toast('Hết Lệnh Bài Xanh'); S.tokB--; }
  if (m === 'boss') { if (S.tokR < 1) return toast('Hết Lệnh Bài Đỏ'); S.tokR--; }
  if (m === 'tower') { if (!towerOpen()) return toast('Mở ở ' + REALMS[tune.towerRealm]); if (S.tower.cd > 0) return toast('Hồi sức thêm ' + Math.ceil(S.tower.cd) + ' giây'); }
  startMode(m); toast(m === 'trial' ? 'Vào Thí Luyện Đài' : m === 'tower' ? 'Leo Trấn Yêu Tháp tầng ' + S.tower.fl : 'Thử thách Yêu Vương!'); ui.popup = null;
}
function breakthrough() {
  const S = state; if (S.exp < expNeed() || maxRealm() || S.b.mode !== 'main') return;
  const cost = S.tier >= 9 && S.kiepPaid ? 0 : breakCost(); if (S.ld < cost) return toast('Cần ' + fmt(cost) + ' Linh Dịch để đột phá');
  S.ld -= cost; if (S.tier >= 9) S.kiepPaid = true; // a failed Thiên Kiếp is retried free
  if (S.tier < 9) { S.exp -= expNeed(); S.tier++; S.cnt.tierUps++; S.dcnt.tierUps++; S.pts += tune.ptsPerTier; dirtyStats(); sfx('break'); toast('Đột phá: ' + realmLabel() + ' (+' + tune.ptsPerTier + ' điểm căn cốt)'); burst(HX, HY - 16, 40, ['#fff', '#7fe9ff', '#ffe14d'], 60); S.b.flash = 0.6; }
  else { startMode('kiep'); toast('Thiên Kiếp giáng xuống!'); }
}
function die() {
  const S = state, B = S.b; B.phase = 'dead'; B.pt = 0; B.hero.hp = 0; sfx('die');
  if (B.mode === 'main') {
    const f = S.floor; S.wallN = S.wallAt === f ? (S.wallN || 0) + 1 : 1; S.wallAt = f;
    S.farmN = tune.farmClears; S.fk = 0; if (S.floor > 1) S.floor--;
    if (S.wallN >= tune.wallLosses || S.wallF) { S.wallF = f; S.wallPow = heroPower(f); S.wallT = 0; toast('Gặp tường ở tầng ' + f + ': tự cày tầng ' + S.floor + ' để mạnh lên'); }
    else toast('Bại trận, lùi về tầng ' + S.floor);
  }
  else { if (B.mode === 'kiep') S.kiepFails = (S.kiepFails || 0) + 1; if (B.mode === 'tower') S.tower.cd = tune.towerCd; failMode0 = true; }
}
let failMode0 = false;
/** One number for how strong the hero is against floor f: √(damage per second x health it can take there). */
function heroPower(f) {
  const st = stats(), ea = tune.eAtk * Math.pow(tune.eAtkG, f - 1), take = tune.defK * ea / (st.def + tune.defK * ea);
  const W = WEAPONS[st.wt], every = st.wt === 'sung' ? tune.wSungEvery : tune.skillEvery;
  const dps = st.atk * tune[W.dmg] * W.hits * st.spd * (1 + st.crit / 100 * (st.critDmg / 100 - 1)) * (1 + (st.skill - 1) / every);
  return Math.sqrt(dps * st.hp / take / Math.max(0.05, 1 - st.dodge / 100));
}
/** Share of the power the hero needs before it tries the wall again. */
const wallProg = () => state.wallF ? Math.min(1, heroPower(state.wallF) / (state.wallPow * (1 + tune.wallGain))) : 1;
/** The cheapest thing the player can do right now to get stronger, for the wall banner; '' when nothing is ready. */
function wallHint() {
  const S = state;
  if (S.exp >= expNeed() && !maxRealm()) return S.tier < 9 ? 'Gợi ý: Đột phá ngay (nút trên trận đấu)' : 'Gợi ý: Độ Thiên Kiếp để lên ' + REALMS[S.realm + 1];
  if (S.pts > 0) return 'Gợi ý: cộng ' + S.pts + ' điểm căn cốt (tab Cấp)';
  if (S.bag.some(isBetter)) return 'Gợi ý: có đồ tốt hơn trong Túi';
  const ne = enhAllNeed(); if (ne && S.ld >= ne) return 'Gợi ý: Cường hóa đều (Tình trạng)';
  if (CARDS.some(c => canUpCard(c.id) || canStarCard(c.id))) return 'Gợi ý: nâng cấp thẻ (tab Thẻ)';
  if (S.tokB > 0) return 'Gợi ý: Thí Luyện Đài cho nhiều tu vi (tab Hầm ngục)';
  return '';
}
/** Leave the build-up floor and try the wall again: on a timer, once stronger, or on a tap. */
function wallRetry(manual) {
  const S = state; if (!S.wallF) return;
  toast((manual ? 'Thử lại' : 'Đã mạnh hơn: thử lại') + ' tầng ' + S.wallF); S.wallF = 0; S.wallT = 0; S.farmN = 0;
}

function simStep(dt) {
  const S = state, B = S.b, h = B.hero, st = stats(); B.time += dt; S.t += dt;
  B.scroll += (B.phase === 'walk' ? 70 : 14) * dt; if (B.flash > 0) B.flash -= dt; if (B.shake > 0) B.shake -= dt;
  if (S.buff > 0) { S.buff -= dt; if (S.buff <= 0) dirtyStats(); }
  if (h.hp > st.hp) h.hp = st.hp;
  // tokens + free gem timers
  S.tokBt += dt; if (S.tokBt >= tune.tokBSec) { S.tokBt = 0; if (S.tokB < tune.tokBMax) S.tokB++; }
  S.tokRt += dt; if (S.tokRt >= tune.tokRSec) { S.tokRt = 0; if (S.tokR < tune.tokRMax) S.tokR++; }
  S.freeT += dt;
  // effects
  B.slashes = B.slashes.filter(f => (f.t += dt) < f.dur);
  B.parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 12 * dt; p.life -= dt; }); B.parts = B.parts.filter(p => p.life > 0);
  B.dmgs.forEach(d => { d.t += dt; }); B.dmgs = B.dmgs.filter(d => d.t < 0.9);
  const tx = 20, ty = 410; // the Linh Dịch counter, in the battle scene's own 427 px layout
  B.drops.forEach(d => { d.px = d.x; d.py = d.y; d.t += dt; if (d.t < 0.35) { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 300 * dt; } else { const k = Math.min(1, (d.t - 0.35) * 3.2); d.x += (tx - d.x) * k * 0.25 + (tx - d.x) * 0.02; d.y += (ty - d.y) * k * 0.25 + (ty - d.y) * 0.02; if (Math.abs(d.x - tx) + Math.abs(d.y - ty) < 14 || d.t > 2) d.done = 1; } });
  B.drops.forEach(d => { if (d.done) { S.ld += d.amt; S.rateAcc += d.amt; B.ripple = 0.25; } }); B.drops = B.drops.filter(d => !d.done); if (B.ripple > 0) B.ripple -= dt;
  S.rateT += dt; if (S.rateT >= 10) { S.rate = S.rate * 0.5 + (S.rateAcc / S.rateT) * 0.5; S.expRate = (S.expRate || 0) * 0.5 + ((S.expAcc || 0) / S.rateT) * 0.5; S.rateAcc = 0; S.expAcc = 0; S.rateT = 0; }
  if (h.dash > 0) { h.dash += dt; if (h.dash > 0.28) h.dash = 0; } if (h.flash > 0) h.flash -= dt;
  if (B.en && B.en.flash > 0) B.en.flash -= dt;
  if (S.wallF && B.mode === 'main') { S.wallT = (S.wallT || 0) + dt; if (S.wallT >= tune.wallRetrySec || wallProg() >= 1) wallRetry(); }
  if (S.tower.cd > 0) S.tower.cd -= dt;
  if (S.opt.autoPts && S.pts > 0) autoAlloc();
  if (S.opt.autoBrk && B.mode === 'main' && B.phase !== 'dead' && S.tier < 9 && S.exp >= expNeed()) { // tiểu cảnh giới only: a Thiên Kiếp is the player's call
    S.brkT = (S.brkT || 0) + dt; if (S.brkT >= tune.autoBrkSec && S.ld >= breakCost()) { S.brkT = 0; breakthrough(); }
  }
  if (B.phase === 'dead') {
    B.pt += dt; if (B.pt > 1.8) { h.hp = st.hp; B.phase = 'walk'; B.pt = 0; B.en = null; if (failMode0) { failMode0 = false; failMode(); } }
    return;
  }
  if (B.phase === 'walk') {
    B.pt += dt; h.hp = Math.min(st.hp, h.hp + st.hp * tune.regenWalk * dt);
    if (!B.en && B.pt > 0.5) spawn();
    if (B.en) {
      B.en.px = B.en.x; B.en.x -= 75 * dt;
      if (st.wt === 'sung' && B.en.x <= tune.wSungRange) { if (!B.en.seen) { B.en.seen = 1; h.atkT = 1 / st.spd; } h.atkT += dt; if (h.atkT >= 1 / st.spd) { h.atkT = 0; heroAttack(st); if (B.en.hp <= 0) { killEnemy(); return; } } }
      if (B.en.x <= EX) { B.en.x = EX; B.phase = 'fight'; if (st.wt !== 'sung') h.atkT = Math.max(0, 1 / st.spd - tune.firstHit); B.en.atkT = 0; } // every melee weapon opens after firstHit seconds, a slow one too
    }
    return;
  }
  const e = B.en; e.px = e.x; h.atkT += dt; e.atkT += dt;
  if (h.atkT >= 1 / st.spd) { h.atkT = 0; heroAttack(st); }
  if (S.beast && S.cards[S.beast] && S.cards[S.beast].lv > 0) {
    B.pet.t += dt; if (B.pet.t >= tune.petInt) { B.pet.t = 0; B.petFx = 0.3; const d = st.atk * (0.5 + 0.08 * cardPow(S.cards[S.beast])) * (1 + st.eAtk[COUNTER[e.elem]] / 100);
      e.hp -= d; e.flash = 0.1; dmgText(EX + 8, HY - 60, fmt(d), '#9bffb0'); B.slashes.push({ x: EX - 4, y: HY - 22, t: 0, dur: 0.3, col: '#9bffb0', big: false, pet:S.beast }); }
  }
  if (B.petFx > 0) B.petFx -= dt;
  if (e.bleedT > 0) { // Song Đao bleed, shown twice a second
    const k = Math.min(dt, e.bleedT), d = e.bleedDps * k; e.hp -= d; e.bleedT -= k; e.bleedShow += d;
    if (e.bleedShow > 0 && (e.bleedT <= 0 || Math.floor((e.bleedT + k) * 2) !== Math.floor(e.bleedT * 2))) { dmgText(EX + 10, HY - 40, fmt(e.bleedShow), '#ff4a4a'); e.bleedShow = 0; }
  }
  if (e.hp <= 0) { killEnemy(); return; }
  if (e.atkT >= e.int) { enemyAttack(st); if (B.en && B.en.hp <= 0) { killEnemy(); return; } }
  if (h.hp <= 0) die();
}

// ---------- save / load ----------
function save() {
  if (!state) return; state.lastSave = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state, (k, v) => (k === 'b' ? undefined : v))); } catch (e) { /* storage full or blocked */ }
}
function migrateGear(o) { // old saves: 5 phẩm without bậc become the 4 phẩm at the hero's realm; stats are kept
  const q = [0, 0, 1, 2, 3], fix = it => { if (it && it.realm === undefined) { it.rar = q[it.rar] ?? 0; it.realm = o.realm; it.ky = kyOf(o.tier); } };
  o.bag.forEach(fix); o.eq.forEach(set => Object.values(set).forEach(fix));
  const wep = it => { if (it && it.slot === 'kiem' && !it.wt) { it.wt = 'quyen'; it.name = it.name.replace('Phi Kiếm', 'Quyền Sáo'); } }; // Phi Kiếm is gone
  o.bag.forEach(wep); o.eq.forEach(set => wep(set.kiem));
  if (o.opt.smelt === undefined) o.opt.smelt = o.opt.autoSmelt ? 4 : 0;
  if ((o.sv || 1) < 2) { // save v2: auto-smelt on by default, tiered achievements, a real Trấn Yêu Tháp, daily picks
    if (!o.opt.smelt) o.opt.smelt = 4;
    const a = o.aclaim || {}; o.aclaim = { kill: (a.a1 ? 1 : 0) + (a.a2 ? 1 : 0), smelt: a.a3 ? 1 : 0, gacha: a.a4 ? 1 : 0, dung: a.a5 ? 1 : 0 };
    o.dung = Object.assign({ bossLv: 1 }, o.dung); if (o.cnt.dung > 0) o.dung.trialOk = 1;
    o.dcnt = Object.assign(newDcnt(), o.dcnt); o.dRealm = o.realm; o.sv = 2;
  }
  if (!o.tower) o.tower = { fl: 1, best: 0, cd: 0 };
  if (!o.daily) o.daily = pickDailies();
}
function load() {
  let raw = null; try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { raw = null; }
  if (!raw) return null;
  try { const s = JSON.parse(raw); if (!s || s.v !== 1) return null; const o = Object.assign(newState(), s); o.sv = s.sv || 1; if (o.pts === undefined) { o.up = { atk: 0, def: 0, mind: 0, hp: 0 }; o.pts = (o.realm * 9 + o.tier - 1) * tune.ptsPerTier + tune.startPts; } if (!o.dcnt.tierUps) o.dcnt.tierUps = 0; migrateGear(o); return o; } catch (e) { return null; }
}
function offlineGain(s) {
  const dt = Math.min((Date.now() - s.lastSave) / 1000, tune.offlineCapH * 3600); if (dt < 60) return 0;
  s.tokBt += dt; s.tokRt += dt;
  s.tokB = Math.min(tune.tokBMax, s.tokB + Math.floor(s.tokBt / tune.tokBSec)); s.tokBt %= tune.tokBSec;
  s.tokR = Math.min(tune.tokRMax, s.tokR + Math.floor(s.tokRt / tune.tokRSec)); s.tokRt %= tune.tokRSec;
  const rate = s.rate > 0 ? s.rate : rewardAt(s.floor, 0) / 4;
  const g = Math.floor(dt * rate * tune.offlineEff); s.ld += g;
  const xp = Math.floor(dt * (s.expRate || 0) * tune.offlineXpEff); s.exp += xp; // tu vi at the kill rate measured while playing
  s.offline = { sec: dt, ld: g, xp }; return g;
}
function wipeSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } }
