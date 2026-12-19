// PROTOTYPE - NOT FOR PRODUCTION
// Balance audit: a bot plays N days (3 sessions/day with x2, offline between) and prints per-session
// combat and economy numbers as JSON. Usage: node tools/balance-audit.js "$PWD" '{"expKillBase":30}' 30 9 even
// Args: game folder, config overrides (JSON), minutes per session, days, căn cốt split (bal|atk|hp|def|mind|even),
// seconds between "Cường hóa đều" taps (0 = never cường hóa), random seed, weapon kind to force (quyen|dao|sung).
// Realistic-player audit: 3 sessions/day with x2, offline between; logs combat + economy per session.
const { chromium } = require('playwright');
(async () => {
  const dir = process.argv[2], ovs = process.argv[3] || '{}', sesMin = +(process.argv[4] || 30), days = +(process.argv[5] || 9), split = process.argv[6] || 'bal', enhEvery = +(process.argv[7] ?? 60), seed = +(process.argv[8] || 1), wtForce = process.argv[9] || '';
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + dir + '/index.html?fresh=1&manual=1&seed=' + seed); await p.waitForTimeout(500);
  const r = await p.evaluate(([ovs, sesMin, days, split, enhEvery, wtForce]) => {
    if (wtForce) { const _g = window.genItem; window.genItem = function (...a) { const it = _g(...a); if (it.slot === 'kiem') it.wt = wtForce; return it; }; }
    let tick = 0;
    const ov = JSON.parse(ovs); for (const k in ov) CONFIG[k].value = ov[k];
    game.press("Enter"); game.step(1, false); window.toast = () => {}; window.sfx = () => {}; window.openPopup = () => {};
    const S = state; S.opt.smelt = 4; S.opt.fx = false;
    let deaths = 0, dDeaths = 0; const F = { n: [0, 0], t: [0, 0], loss: [0, 0] }; let fStart = null;
    const _kill = window.killEnemy; window.killEnemy = function () { const e = S.b.en; if (S.b.mode === 'main' && fStart != null) { const k = e.boss ? 1 : 0; F.n[k]++; F.t[k] += S.b.time - fStart; } fStart = null; _kill(); }; const _die = window.die; window.die = function () { if (S.b.mode === 'main' && S.b.en) F.loss[S.b.en.boss ? 1 : 0]++; fStart = null; deaths++; if (S.b.mode !== 'main') dDeaths++; const w0 = S.wallF; _die(); if (S.wallF && !w0) M.walls++; };
    const M = { ldSpentBreak: 0, ldSpentCard: 0, ldSpentEnh: 0, gemGacha: 0, kiep: 0, kiepFail: 0, trial: 0, boss: 0, walls: 0, retries: 0 };
    const _enh = window.enhance; window.enhance = function (it, q) { const c = it ? enhCost(it) : 0, ok = _enh(it, q); if (ok) M.ldSpentEnh += c; return ok; };
    const _wr = window.wallRetry; window.wallRetry = function (m) { if (state.wallF) M.retries++; _wr(m); };
    let wallSec = 0;
    let gemIn = 0;
    const alloc = () => { while (S.pts > 0) { let k;
      if (split === 'atk') k = 'atk'; else if (split === 'hp') k = 'hp'; else if (split === 'def') k = 'def'; else if (split === 'mind') k = 'mind';
      else if (split === 'even') k = ['atk', 'hp', 'def', 'mind'][(S.up.atk + S.up.hp + S.up.def + S.up.mind) % 4];
      else k = S.up.atk * 2 <= S.up.hp ? 'atk' : 'hp';
      S.upMode = 1; upgrade(k); } };
    const g0 = () => S.gem;
    const chores = () => {
      alloc();
      S.bag.filter(isBetter).forEach(it => { if (isBetter(it)) equipItem(it.id); });
      if (S.b.mode === 'main' && S.exp >= expNeed() && !maxRealm()) { const c = S.tier >= 9 && S.kiepPaid ? 0 : breakCost(); if (S.ld >= c) { M.ldSpentBreak += c; const wasK = S.tier >= 9; breakthrough(); if (wasK && S.b.mode === 'kiep') { M.kiep++; M['k' + S.realm] = (M['k' + S.realm] || 0) + 1; } } }
      let g = S.gem;
      DAILY.forEach(q => act('qd:' + q.id)); PATH.forEach(q => act('qp:' + q.id)); ACH.forEach(q => act('qa:' + q.id)); [0, 1, 2, 3].forEach(i => act('chest:' + i));
      act('buy:free'); act('buy:gem'); gemIn += Math.max(0, S.gem - g);
      while (S.gem >= tune.gachaCost) { M.gemGacha += tune.gachaCost; pull(S.cnt.gacha % 2 ? 'lt' : 'cp', 1); }
      let any = true; while (any) { any = false; const ids = Object.keys(S.cards).filter(canUpCard).sort((x, y) => cardCost(x) - cardCost(y)); if (ids.length) { M.ldSpentCard += cardCost(ids[0]); upgradeCard(ids[0]); any = true; } }
      Object.keys(S.cards).forEach(id => { while (canStarCard(id)) starCard(id); });
      if (enhEvery && tick % enhEvery === 0) enhanceAll();
      if (!S.beast) { const lt = Object.keys(S.cards).filter(id => CARD[id].cat === 'lt'); if (lt.length) { S.beast = lt[0]; dirtyStats(); } }
      if (S.b.mode === 'main' && S.b.phase === 'walk' && !(S.exp >= expNeed() && !maxRealm())) { if (S.tokB > 0) { M.trial++; enter('trial'); } else if (S.tokR > 0) { M.boss++; enter('boss'); } }
    };
    const log = [], reach = {};
    const rows = [];
    for (let d = 0; d < days; d++) {
      for (let s = 0; s < 3; s++) {
        const lbl = 'd' + (d + 1) + 's' + (s + 1);
        if (s === 0) { S.day = 'x'; checkDay(); }
        if (d || s) { S.lastSave = Date.now() - [11.5, 4.5, 6.5][s] * 3600e3; const ld0 = S.ld, x0 = S.exp; offlineGain(S); S.offline = null; }
        S.fast = true;
        const k0 = S.cnt.kills, de0 = deaths, ld0 = S.ld + M.ldSpentBreak + M.ldSpentCard + M.ldSpentEnh, f0 = S.best, t0 = S.realm * 9 + S.tier; wallSec = 0; const r0 = M.retries;
        F.n = [0, 0]; F.t = [0, 0]; F.loss = [0, 0]; let fightT = 0, walkT = 0, deadT = 0, kiepT = 0;
        for (let t = 0; t < sesMin * 60 * 2; t++) {
          for (let i = 0; i < 60; i++) { const ph = S.b.phase; simStep(1 / 60); if (ph === 'walk' && S.b.phase === 'fight') fStart = S.b.time; if (ph === 'fight') fightT += 1 / 60; else if (ph === 'walk') walkT += 1 / 60; else deadT += 1 / 60; }
          if (S.wallF && S.b.mode === 'main') wallSec++;
          if (t % 3 === 0) { tick = t; chores(); }
          if (!(S.realm in reach)) reach[S.realm] = lbl;
        }
        const st = stats(), f = S.floor, ehp = tune.eHp * Math.pow(tune.eHpG, f - 1), eatk = tune.eAtk * Math.pow(tune.eAtkG, f - 1);
        const edmg = eatk * (1 - st.def / (st.def + 3 * eatk));
        const kills = S.cnt.kills - k0, secs = sesMin * 120;
        const eq = Object.values(S.eq[S.setIdx]); const q = [0, 0, 0, 0]; eq.forEach(it => q[it.rar]++);
        const gearAtk = eq.filter(it => it.main.k === 'atk').reduce((a, it) => a + it.main.v, 0), gearHp = eq.filter(it => it.main.k === 'hp').reduce((a, it) => a + it.main.v, 0);
        const cards = Object.entries(S.cards).filter(([id]) => id !== 's0').map(([id, c]) => id + ':' + c.lv + (c.st ? '*' + c.st : '')).join(' ');
        rows.push({ mobT: +(F.t[0] / Math.max(1, F.n[0])).toFixed(1), bossT: +(F.t[1] / Math.max(1, F.n[1])).toFixed(1), bossW: F.n[1] + '/' + (F.n[1] + F.loss[1]), mobL: F.loss[0], lbl, realm: realmLabel(), floor: f, best: S.best, dBest: S.best - f0, tiers: S.realm * 9 + S.tier - t0,
          kps: +(kills / secs).toFixed(2), secPerKill: +(secs / Math.max(1, kills)).toFixed(1), fightPct: Math.round(100 * fightT / secs), deadPct: Math.round(100 * deadT / secs), deaths: deaths - de0,
          atk: Math.round(st.atk), hp: Math.round(st.hp), def: Math.round(st.def), crit: Math.round(st.crit), dodge: Math.round(st.dodge), spd: +st.spd.toFixed(2),
          hitsToKill: +(ehp / st.atk).toFixed(1), hitsToDie: +(st.hp / Math.max(1e-9, edmg)).toFixed(1),
          gearAtk: Math.round(gearAtk), gearHp: Math.round(gearHp), q: q.join('/'),
          up: [S.up.atk, S.up.hp, S.up.def, S.up.mind].join('/'),
          ldIncome: Math.round((S.ld + M.ldSpentBreak + M.ldSpentCard + M.ldSpentEnh - ld0) / secs * 2), ldBank: Math.round(S.ld), gem: S.gem, breakCost: Math.round(breakCost()),
          wt: st.wt, cards, enh: eq.map(it => it.enh || 0).join(','), wallPct: Math.round(100 * wallSec / secs), retries: M.retries - r0, expRate: Math.round(S.expRate), need: expNeed(), exp: Math.round(S.exp), bossLv: S.dung.bossLv });
      }
    }
    return { reach, M, gemIn, rows, deathsTotal: deaths, dDeaths };
  }, [ovs, sesMin, days, split, enhEvery, wtForce]);
  console.log(JSON.stringify(r)); await b.close();
})();
