// PROTOTYPE - NOT FOR PRODUCTION
// DOM interface: HUD, the 6 tab panels, popups, toasts, sound effects. Reads game.js state.
'use strict';
const $ = s => document.querySelector(s);
const ui = { tab: 1, popup: null, sel: null, cat: 'tp', qf: 'path', shop: 'today', card: null, toastT: 0, lastR: -9, pull: null, info: null, cache: {} };
const TABS = [['bag', 'Túi'], ['up', 'Cấp'], ['card', 'Thẻ'], ['dungeon', 'Hầm ngục'], ['quest', 'Nhiệm vụ'], ['shop', 'Cửa hàng']];
const ic = (n, c) => '<img class="ic ' + (c || '') + '" src="' + ICON[n] + '" alt="">';
const bar = (p, c) => '<div class="bar"><i style="width:' + Math.max(0, Math.min(100, p * 100)).toFixed(1) + '%;background:' + (c || '#f6c945') + '"></i></div>';
function setHTML(el, h) {
  if (el._h === h) return; const sc = el.querySelector('.scroll'), top = sc ? sc.scrollTop : 0;
  el.innerHTML = h; el._h = h; const s2 = el.querySelector('.scroll'); if (s2) s2.scrollTop = top;
}
function setText(id, v) { const c = ui.cache; if (c[id] !== v) { c[id] = v; $(id).textContent = v; } }
function toast(m) { const t = $('#toast'); t.textContent = m; t.className = 'show'; ui.toastT = 2.4; }
function markDirty() { ui.lastR = -9; }

// ---------- sound ----------
const NOTES = [261.6, 293.7, 329.6, 392, 440, 523.3, 440, 392];
let bgmT = 0, bgmI = 0;
function sfx(n) {
  if (!state || !state.opt.sfx) return;
  const t = { hit: [[620, 0.05, 'square', 0.12]], skill: [[300, 0.08, 'sawtooth', 0.16], [760, 0.12, 'square', 0.12]], hurt: [[140, 0.1, 'sawtooth', 0.14]],
    kill: [[480, 0.06, 'triangle', 0.2], [720, 0.1, 'triangle', 0.2]], up: [[520, 0.06, 'square', 0.15], [780, 0.1, 'square', 0.15]], ok: [[660, 0.07, 'triangle', 0.2]],
    break: [[392, 0.15, 'triangle', 0.25], [523, 0.15, 'triangle', 0.25], [784, 0.3, 'triangle', 0.25]], die: [[200, 0.3, 'sawtooth', 0.18]] }[n] || [];
  t.forEach((a, i) => setTimeout(() => tone(a[0], a[1], a[2], a[3]), i * 70));
}
function bgmStep(dt) { if (!state.opt.bgm) return; bgmT += dt; if (bgmT >= 0.5) { bgmT = 0; tone(NOTES[bgmI++ % NOTES.length] / 2, 0.45, 'triangle', 0.05); } }

/** An item's icon: weapons by their kind. */
const itemIcon = it => it.slot === 'kiem' ? (it.wt || 'quyen') : it.slot;
const pctN = v => f1(v * 100).replace('.', ',');
/** What a weapon kind does, from the live config. */
function weaponText(wt) {
  const x = v => 'x' + String(Math.round(v * 100) / 100);
  if (wt === 'quyen') return 'Tốc đánh trung bình (' + x(tune.wQuyenSpd) + '), mỗi đòn ' + x(tune.wQuyenDmg) + '. Liên hoàn: mỗi đòn liên tiếp vào một con +' + pctN(tune.wQuyenCombo) + '% (tối đa +' + pctN(tune.wQuyenComboMax) + '%). Né được thì phản đòn ngay.';
  if (wt === 'dao') return 'Đánh chậm (' + x(tune.wDaoSpd) + '), mỗi đòn chém 2 nhát ' + x(tune.wDaoDmg) + '. +' + tune.wDaoCrit + '% bạo kích; nhát bạo kích làm quái chảy máu ' + tune.wDaoBleedSec + ' giây.';
  return 'Đánh nhanh nhất (' + x(tune.wSungSpd) + '), mỗi phát ' + x(tune.wSungDmg) + ', bắn ngay khi quái tới gần. Cứ ' + tune.wSungEvery + ' phát có 1 đạn ngũ hành ' + x(tune.wSungElem) + '.';
}

// ---------- tab views ----------
function viewBag() {
  const S = state; let cells = '';
  S.bag.forEach(it => { cells += '<div class="cell" data-a="item:' + it.id + '" style="border-color:' + RCOL[it.rar] + '">' + ic(itemIcon(it)) + '<i>' + RSHORT[it.realm] + '</i>' + (it.enh ? '<em class="enl">+' + it.enh + '</em>' : '') + (isBetter(it) ? '<b class="upm"></b>' : '') + '</div>'; });
  for (let i = S.bag.length; i < S.bagCap; i++) cells += '<div class="cell e"></div>';
  return '<div class="hd"><span>Trữ Vật Giới</span><span class="cap">' + S.bag.length + '/' + S.bagCap + '</span></div>' + bar(S.bag.length / S.bagCap, '#5ccf6a') +
    '<div class="scroll grid">' + cells + '</div><div class="row3"><button class="btn ' + (S.opt.smelt ? 'on' : '') + '" data-a="autoSm">Tự luyện hóa: ' + (SMELT_MODES.find(m => m[0] === (S.opt.smelt || 0)) || SMELT_MODES[0])[1] + '</button>' +
    '<button class="btn" data-a="smeltAll">Luyện hóa hết</button><button class="btn" data-a="bagExp">Mở rộng túi ' + ic('gem', 's') + tune.bagCost + '</button></div>';
}
function viewUp() {
  const S = state, st = stats(); const modes = [[1, '+1'], [5, '+5'], [0, 'Hết']];
  const pm = ptMul(), per = { atk: '+' + fmt(tune.ptAtk * pm) + ' Công Kích / điểm', def: '+' + fmt(tune.ptDef * pm) + ' Phòng Thủ, +0.15% Né / điểm', mind: '+' + tune.mindElem + '% ngũ hành, +' + f1(tune.mindSkill * 100) + '% công pháp / điểm', hp: '+' + fmt(tune.ptHp * pm) + ' Khí huyết / điểm' };
  const cur = { atk: fmt(st.atk), def: fmt(st.def), mind: 'x' + f1(st.skill), hp: fmt(st.hp) };
  let h = '<div class="tv">Tu vi ' + fmt(S.exp) + ' / ' + fmt(expNeed()) + '</div>';
  h += '<div class="autos"><button class="tg ' + (S.opt.autoBrk ? 'on' : '') + '" data-a="autoBrk"><span>Tự đột phá</span><i>' + (S.opt.autoBrk ? 'Bật' : 'Tắt') + '</i></button>'
    + '<button class="tg ' + (S.opt.autoPts ? 'on' : '') + '" data-a="autoPts"><span>Tự cộng điểm</span><i>' + (S.opt.autoPts ? 'Bật' : 'Tắt') + '</i></button></div>';
  h += '<div class="hd"><span>Điểm căn cốt: <b style="color:#9bffb0">' + S.pts + '</b></span><span class="modes">' + modes.map(m => '<button class="mini ' + (S.upMode === m[0] ? 'on' : '') + '" data-a="upmode:' + m[0] + '">' + m[1] + '</button>').join('') + '<button class="mini" data-a="respec">Phân bổ lại</button></span></div>';
  UPS.forEach(u => {
    h += '<div class="urow">' + ic(u.icon, 'big') + '<div class="ut"><b>' + u.name + (u.sub ? ' <small>/ ' + u.sub + '</small>' : '') + '</b><span>' + per[u.k] + '</span><em>Hiện tại ' + cur[u.k] + ' · đã cộng ' + S.up[u.k] + '</em></div>' +
      '<button class="btn buy ' + (S.pts > 0 ? '' : 'dis') + '" data-a="upg:' + u.k + '">' + (S.upMode === 1 ? '+1' : S.upMode === 5 ? '+5' : 'Hết') + '</button></div>';
  });
  return h + '<div class="note">Tự đột phá: tự bấm đột phá tiểu cảnh giới khi đủ tu vi và Linh Dịch (Thiên Kiếp vẫn do bạn bấm). Tự cộng điểm: chia điểm mới theo tỉ lệ đang cộng; Phân bổ lại sẽ tắt nó.<br>Mỗi lần đột phá tiểu cảnh giới nhận ' + tune.ptsPerTier + ' điểm (qua cả một cảnh giới thêm ' + tune.ptsRealmBonus + '). Mỗi đại cảnh giới, mỗi điểm Sức Mạnh, Thể Phách, Thân Pháp mạnh x' + tune.ptRealmMul + '.</div>';
}
function cardIcon(c) { return ICON[c.id] || ICON[c.cat]; }
function viewCards() {
  const S = state; let h = '<div class="subtabs">' + CATS.map(c => '<button class="' + (ui.cat === c[0] ? 'on' : '') + '" data-a="ccat:' + c[0] + '">' + c[1] + '</button>').join('') + '</div><div class="scroll cgrid">';
  CARDS.filter(c => c.cat === ui.cat).forEach(c => {
    const cs = S.cards[c.id], lock = c.realm > S.realm, act = (c.cat === 'lt' && S.beast === c.id) || (c.cat === 'hh' && S.skin === c.id);
    h += '<div class="card ' + (lock ? 'lock' : '') + (cs ? '' : ' none') + (ui.card === c.id ? ' sel' : '') + (act ? ' act' : '') + '" data-a="card:' + c.id + '"><div class="cimg"><img class="ic" src="' + cardIcon(c) + '" alt=""></div><b>' + c.name + '</b><span>' +
      (lock ? 'Cần ' + REALMS[c.realm] : cs ? 'Lv.' + cs.lv + (c.free ? '' : ' · <i class="star">★' + (cs.st || 0) + '</i>') : 'Chưa có') + '</span></div>';
  });
  h += '</div>';
  return h + '<div class="note">Chạm vào thẻ để xem thông tin và nâng cấp.</div>';
}
function viewDung() {
  const S = state, row = (icn, name, d, btn) => '<div class="drow">' + ic(icn, 'big') + '<div class="ut"><b>' + name + '</b><span>' + d + '</span></div>' + btn + '</div>';
  const busy = S.b.mode !== 'main', two = (a, b) => '<div class="b2">' + a + b + '</div>';
  const t1 = Math.max(0, Math.ceil(tune.tokBSec - S.tokBt)), t2 = Math.max(0, Math.ceil(tune.tokRSec - S.tokRt)), mm = t => Math.ceil(t / 60) + 'p';
  let h = '<div class="hd"><span>Bí Cảnh</span></div>';
  h += '<div class="tokens"><span>' + ic('tokenB', 's') + ' ' + S.tokB + '/' + tune.tokBMax + (S.tokB < tune.tokBMax ? ' <small>(+1 sau ' + mm(t1) + ')</small>' : ' <small>(đầy)</small>') + '</span><span>' + ic('tokenR', 's') + ' ' + S.tokR + '/' + tune.tokRMax + (S.tokR < tune.tokRMax ? ' <small>(+1 sau ' + mm(t2) + ')</small>' : ' <small>(đầy)</small>') + '</span></div>';
  const swB = S.dung.trialOk && S.tokB > 0 && !busy, swR = S.dung.bossLv > 1 && S.tokR > 0 && !busy;
  h += row('dungeon', 'Thí Luyện Đài', 'Diệt ' + tune.trialWaves + ' lính: Linh Dịch và tu vi x' + tune.trialMul, two('<button class="btn ' + (S.tokB < 1 || busy ? 'dis' : '') + '" data-a="dung:trial">Vào ' + ic('tokenB', 's') + '1</button>', '<button class="btn sw ' + (swB ? '' : 'dis') + '" data-a="sweep:trial">Càn quét' + (swB ? ' x' + S.tokB : '') + '</button>'));
  h += row('fire', 'Thử Thách Yêu Vương Lv.' + S.dung.bossLv, 'Yêu Vương tầng ' + S.dung.bossLv * tune.trialStep + ': Tiên Thạch + mảnh thẻ. Càn quét nhận thưởng Lv.' + Math.max(1, S.dung.bossLv - 1), two('<button class="btn ' + (S.tokR < 1 || busy ? 'dis' : '') + '" data-a="dung:boss">Vào ' + ic('tokenR', 's') + '1</button>', '<button class="btn sw ' + (swR ? '' : 'dis') + '" data-a="sweep:boss">Càn quét' + (swR ? ' x' + S.tokR : '') + '</button>'));
  const T = S.tower, open = towerOpen(), cd = Math.ceil(T.cd || 0);
  h += row(open ? 'trophy' : 'lock', 'Trấn Yêu Tháp', open ? 'Tầng ' + T.fl + ' (ngang boss tầng ' + towerF(T.fl) + ') · cao nhất ' + T.best + '. Miễn phí, thắng thì leo tiếp; lần đầu qua tầng có Tiên Thạch, mỗi 10 tầng thêm mảnh thẻ.' : 'Mở ở ' + REALMS[tune.towerRealm] + ': leo tháp miễn phí, không tốn Lệnh Bài',
    '<button class="btn ' + (!open || busy || cd > 0 ? 'dis' : '') + '" data-a="dung:tower">' + (cd > 0 ? 'Nghỉ ' + cd + 's' : 'Leo tháp') + '</button>');
  h += row(S.realm >= 3 ? 'sword' : 'lock', 'Luận Kiếm Đài', S.realm >= 3 ? 'Đấu trường tu sĩ: sắp mở' : 'Mở ở Nguyên Anh', '<button class="btn dis">Sắp mở</button>');
  return h;
}
function questRow(q, cur, claimed, locked, act, rew) {
  const done = cur >= q.n;
  return '<div class="qrow ' + (locked ? 'lock' : '') + '"><div class="ut"><b>' + q.t + '</b>' + bar(cur / q.n, done ? '#5ccf6a' : '#f6c945') + '<small>' + fmt(Math.min(cur, q.n)) + '/' + fmt(q.n) + '</small></div>' +
    '<div class="rw">' + ic('gem', 's') + '+' + q.gem + '</div><button class="btn ' + (claimed ? 'dis' : done && !locked ? '' : 'dis') + '" data-a="' + act + ':' + q.id + '">' + (claimed ? 'Đã nhận' : locked ? 'Khóa' : done ? 'Nhận' : 'Chưa đạt') + '</button></div>';
}
function viewQuest() {
  const S = state; let h = '<div class="tu"><span>Tu hành ' + S.tu + '/' + CHEST_AT[3] + '</span><div class="chb">' + bar(S.tu / CHEST_AT[3], '#ffb02e') + '</div>';
  h += '<div class="chs">' + CHEST_AT.map((t, i) => { const got = S.chest.includes(i), rdy = S.tu >= t && !got; return '<button class="chest ' + (got ? 'got' : rdy ? 'rdy' : '') + '" style="left:' + (t / CHEST_AT[3] * 100 - 8) + '%" data-a="chest:' + i + '">' + ic('shop') + '<small>' + t + '</small></button>'; }).join('') + '</div></div>';
  h += '<div class="scroll ql">';
  if (ui.qf === 'daily') dailies().forEach(q => { h += questRow(Object.assign({}, q, { t: q.t.replace('#', fmt(q.n)) }), S.dcnt[q.c] || 0, S.dclaim[q.id], false, 'qd'); });
  else if (ui.qf === 'path') { let shown = 0; PATH.forEach(q => { if (S.pclaim[q.id] || shown >= 4) return; h += questRow(q, q.f(S), false, shown > 0, 'qp'); shown++; }); if (!shown) h += '<div class="note">Đã hoàn thành Tiên Lộ!</div>'; }
  else { // claimable first, then the rest, finished lines last
    const rows = ACH.map(a => { const q = achStep(a); return { a, q, o: q ? (a.f(S) >= q.n ? 0 : 1) : 2 }; }).sort((x, y) => x.o - y.o);
    rows.forEach(({ a, q }) => { h += q ? questRow(Object.assign({}, q, { t: q.t + ' <small>bậc ' + (q.i + 1) + '/' + a.steps.length + '</small>' }), a.f(S), false, false, 'qa')
      : questRow({ id: a.id, t: a.t.replace('#', fmt(a.steps[a.steps.length - 1])), n: 1, gem: a.gem[a.gem.length - 1] }, 1, true, false, 'qa'); }); }
  h += '</div><div class="subtabs">' + [['path', 'Tiên Lộ'], ['daily', 'Hằng Ngày'], ['ach', 'Thành Tựu']].map(c => '<button class="' + (ui.qf === c[0] ? 'on' : '') + '" data-a="qf:' + c[0] + '">' + c[1] + '</button>').join('') + '</div>';
  return h;
}
const SHOPCATS = [['today', 'Cửa hàng hôm nay'], ['pack', 'Gói vật phẩm'], ['gacha', 'Mở hộp Gacha'], ['gem', 'Tiên Thạch']];
function item(icn, name, d, price, act, dis) { return '<div class="irow">' + ic(icn, 'big') + '<div class="ut"><b>' + name + '</b><span>' + d + '</span></div><button class="btn ' + (dis ? 'dis' : '') + '" data-a="' + act + '">' + price + '</button></div>'; }
function viewShop() {
  const S = state, g = n => ic('gem', 's') + n; let r = '';
  if (ui.shop === 'today') {
    r += item('gift', 'Lễ vật đạo quán', 'Quà miễn phí mỗi ngày', S.freebie ? 'Đã nhận' : 'Nhận +10', 'buy:free', S.freebie);
    r += item('flask', 'Bình Linh Dịch', '+' + fmt(Math.max(300, rewardAt(S.floor, 0) * 60)) + ' Linh Dịch', g(15), 'buy:ld', S.gem < 15);
    r += item('tokenB', 'Lệnh Bài Xanh x3', 'Vào Thí Luyện Đài', g(12), 'buy:tb', S.gem < 12);
    r += item('tokenR', 'Lệnh Bài Đỏ x1', 'Thử thách Yêu Vương', g(25), 'buy:tr', S.gem < 25);
    r += item('pill', 'Đan Dược Tăng Lực', 'Công kích x' + tune.buffMul + ' trong ' + tune.buffSec / 60 + ' phút', g(10), 'buy:pill', S.gem < 10);
  } else if (ui.shop === 'pack') {
    r += item('bao', 'Túi Trang Bị Tím', '5 trang bị ' + REALMS[S.realm] + ' từ phẩm Tím', g(25), 'buy:p1', S.gem < 25);
    r += item('phap', 'Túi Trang Bị Vàng', '3 trang bị ' + REALMS[S.realm] + ' từ phẩm Vàng', g(45), 'buy:p2', S.gem < 45);
    r += item('tokens', 'Gói Lệnh Bài', 'Xanh x3 + Đỏ x1', g(40), 'buy:p3', S.gem < 40);
    r += item('bag', 'Mở rộng túi', '+' + tune.bagStep + ' ô chứa', g(tune.bagCost), 'buy:bag', S.gem < tune.bagCost);
  } else if (ui.shop === 'gacha') {
    [['cp', 'chestCP', 'Rương Công Pháp', 'Tâm Pháp & Kiếm Quyết'], ['lt', 'chestLT', 'Rương Linh Thú', 'Linh Thú & Hóa Hình'], ['dd', 'chestDD', 'Rương Đan Dược', 'Đan dược, Linh Dịch, Lệnh Bài']].forEach(c => {
      r += '<div class="irow g">' + ic(c[1], 'big') + '<div class="ut"><b>' + c[2] + '</b><span>' + c[3] + '</span></div><div class="gb"><button class="btn ' + (S.gem < tune.gachaCost ? 'dis' : '') + '" data-a="pull:' + c[0] + ':1">x1 ' + g(tune.gachaCost) + '</button><button class="btn ' + (S.gem < tune.gachaCost * 9 ? 'dis' : '') + '" data-a="pull:' + c[0] + ':10">x10 ' + g(tune.gachaCost * 9) + '</button></div></div>';
    });
  } else {
    const left = Math.max(0, Math.ceil(tune.freeGemSec - S.freeT)), rdy = left <= 0;
    r += item('gem', 'Thiên Địa Ban Thưởng', rdy ? 'Sẵn sàng nhận' : 'Còn ' + Math.floor(left / 60) + 'p ' + (left % 60) + 's', rdy ? 'Nhận +' + tune.freeGem : 'Chờ', 'buy:gem', !rdy);
    r += '<div class="note">Bản thử nghiệm: không có giao dịch tiền thật. Tiên Thạch kiếm từ nhiệm vụ, bí cảnh và độ kiếp.</div>';
  }
  return '<div class="shop"><div class="cats">' + SHOPCATS.map(c => '<button class="' + (ui.shop === c[0] ? 'on' : '') + '" data-a="scat:' + c[0] + '">' + c[1] + '</button>').join('') + '</div><div class="scroll sr">' + r + '</div></div>';
}
const VIEWS = [viewBag, viewUp, viewCards, viewDung, viewQuest, viewShop];

// ---------- popups ----------
function statRows() {
  const st = stats(), r = (a, b) => '<div class="sr2"><span>' + a + '</span><b>' + b + '</b></div>';
  let h = r('Tấn Công', fmt(st.atk)) + r('Phòng Ngự', fmt(st.def)) + r('Sinh Lực', fmt(st.hp)) + r('Né', f1(st.dodge) + '%') + r('Công Tốc', f1(st.spd) + '/s') +
    r('Tỷ Lệ Bạo Kích', f1(st.crit) + '%') + r('S.Thương Bạo Kích', f1(st.critDmg) + '%') + r('Hút Huyết', f1(st.ls) + '%');
  ELEMS.forEach(e => { h += '<div class="sr2"><span style="color:' + ECOL[e] + '">' + EN[e] + '</span><b>' + f1(st.eAtk[e]) + '% / ' + f1(st.eRes[e]) + '%</b></div>'; });
  return h;
}
function popStatus() {
  const S = state; let slots = '';
  SLOTS.forEach(sl => { const it = S.eq[S.setIdx][sl.id]; slots += '<div class="eq ' + (it ? 'has' : '') + '" data-a="eqslot:' + sl.id + '" style="' + (it ? 'border-color:' + RCOL[it.rar] : '') + '">' + ic(sl.id === 'kiem' ? (it && it.wt) || 'quyen' : sl.id) + '<small>' + (sl.id === 'kiem' && it ? WEAPONS[it.wt || 'quyen'].name : sl.name) + '</small>' + (it ? '<i>' + RSHORT[it.realm] + '</i>' + (it.enh ? '<em class="enl">+' + it.enh + '</em>' : '') : '') + '</div>'; });
  return '<div class="ph"><span>Bảng Đạo Hạnh</span><button class="x" data-a="close">' + ic('x') + '</button></div><div class="two"><div class="stl"><div class="sh">Lối đánh: <b>' + WEAPONS[weaponType()].name + (equipped('kiem') ? '' : ' (tay không)') + '</b></div>' + statRows() + '</div>' +
    '<div class="eqr"><div class="eqg">' + slots + '</div><div class="sets"><button class="btn ' + (S.setIdx === 0 ? 'on' : '') + '" data-a="set:0">Bộ I</button><button class="btn ' + (S.setIdx === 1 ? 'on' : '') + '" data-a="set:1">Bộ II</button></div>' + enhAllBtn() + '</div></div>';
}
/** Cường hóa đều: live when one level is affordable (keeping the breakthrough's Linh Dịch), else it says what it needs. */
function enhAllBtn() {
  const need = enhAllNeed();
  if (!need) return '<button class="btn enall dis">Đã cường hóa tối đa</button>';
  return state.ld >= need ? '<button class="btn enall" data-a="enhall">Cường hóa đều</button>' : '<button class="btn enall dis">Cường hóa đều <small>cần ' + ic('drop', 's') + fmt(need) + '</small></button>';
}
function tog(k, label) { return '<button class="tg ' + (state.opt[k] ? 'on' : '') + '" data-a="opt:' + k + '"><span>' + label + '</span><i>' + (state.opt[k] ? 'Bật' : 'Tắt') + '</i></button>'; }
function popMenu() {
  const S = state, ig = [['gear', 'Cài đặt', 'settings'], ['bell', 'Thông báo', 'notice'], ['mail', 'Hòm thư', 'mail'], ['book', 'Đồ Giám', 'dex'], ['trophy', 'Kỷ Lục', 'rank']];
  return '<div class="ph"><span>Menu</span><button class="x" data-a="close">' + ic('x') + '</button></div><div class="mn"><div class="ver">Phiên bản 0.1.0 · Đạo hiệu: <input id="nameIn" maxlength="16" value="' + S.name.replace(/"/g, '') + '"></div>' +
    '<div class="tgs">' + tog('bgm', 'Nhạc nền (BGM)') + tog('sfx', 'Âm thanh (SFX)') + tog('save', 'Chế độ tiết kiệm') + tog('fx', 'Hiệu ứng') + tog('cmp', 'So sánh trang bị') + tog('fps', 'Hiện FPS') + tog('hd', 'Độ nét cao (×3)') + '<button class="tg on" data-a="fpscap"><span>Giới hạn FPS</span><i>' + (S.opt.save ? '30 (tiết kiệm)' : S.opt.cap ? String(S.opt.cap) : 'Tối đa') + '</i></button></div>' +
    '<div class="ig">' + ig.map(i => '<button class="ib" data-a="popup:' + i[2] + '">' + ic(i[0], 'big') + '<small>' + i[1] + '</small>' + (i[2] === 'mail' && !S.mail.welcome ? '<b class="dot"></b>' : '') + '</button>').join('') + '</div></div>';
}
function statLine(k, v) { const pct = !FLATK[k]; return LABEL[k] + ' +' + (pct ? f1(v) + '%' : fmt(v)); }
/** One item: stats with cường hóa, the swap preview against the worn item, and its buttons. */
function popItem() {
  const S = state, it = findItem(ui.sel); if (!it) return '';
  const eqd = S.eq[S.setIdx][it.slot] === it, cur = eqd ? null : equipped(it.slot), e = it.enh || 0, max = tune.enhMax;
  const pctK = !FLATK[it.main.k], show = v => pctK ? f1(v) + '%' : fmt(v);
  let cmp = '';
  if (S.opt.cmp && cur) {
    const ne = enhAfter(it, cur), d = mainV(it, ne) - mainV(cur), ok = itemPower(it, ne) >= itemPower(cur);
    cmp = '<div class="cmp ' + (ok ? 'good' : 'bad') + '">So với đang mặc: ' + (ok ? 'Mạnh hơn' : 'Yếu hơn') + ' (' + (d >= 0 ? '+' : '-') + show(Math.abs(d)) + ')</div>';
    if (ne > e) cmp += '<div class="cmp good">Thay vào: nhận +' + ne + ' cường hóa từ món đang mặc (món cũ về +0)</div>';
    if (it.slot === 'kiem' && (cur.wt || 'quyen') !== it.wt) cmp += '<div class="cmp wtc">Đổi lối đánh: ' + WEAPONS[cur.wt || 'quyen'].name + ' → ' + WEAPONS[it.wt].name + '</div>';
  } else if (S.opt.cmp && !eqd) cmp = '<div class="cmp good">Ô trang bị đang trống</div>';
  const enh = '<div class="enh"><span>Cường hóa <b>+' + e + '</b> / ' + max + '</span>' + (e < max ? '<span>' + LABEL[it.main.k] + ' ' + show(mainV(it)) + ' → <b>' + show(mainV(it, e + 1)) + '</b></span>' : '<span>Đã tối đa</span>') + '</div>';
  const enhBtns = e < max ? '<div class="row3"><button class="btn ' + (S.ld >= enhCost(it) ? '' : 'dis') + '" data-a="enh:' + it.id + '">Cường hóa +' + (e + 1) + ' ' + ic('drop', 's') + fmt(enhCost(it)) + '</button><button class="btn ' + (S.ld >= enhCost(it) ? '' : 'dis') + '" data-a="enhmax:' + it.id + '">Tối đa</button></div>' : '';
  return '<div class="ph"><span style="color:' + RCOL[it.rar] + '">' + it.name + (e ? ' +' + e : '') + '</span><button class="x" data-a="close">' + ic('x') + '</button></div><div class="itm"><div class="ih">' + ic(itemIcon(it), 'big') + '<div>' + gearTag(it) + '<br>' + SLOT[it.slot].name + (eqd ? ' · đang mặc' : '') + '</div></div>' +
    (it.slot === 'kiem' ? '<div class="wtd"><b>' + WEAPONS[it.wt || 'quyen'].name + ':</b> ' + weaponText(it.wt || 'quyen') + '</div>' : '') + '<div class="main">' + statLine(it.main.k, mainV(it)) + (e ? ' <small>(gốc ' + show(baseV(it)) + ')</small>' : '') + '</div>' + it.subs.map(s => '<div class="sub">' + statLine(s.k, s.v) + '</div>').join('') + cmp + enh + enhBtns +
    '<div class="row3">' + (eqd ? '<button class="btn" data-a="unequip:' + it.slot + '">Tháo</button>' : '<button class="btn" data-a="equip:' + it.id + '">Trang bị</button><button class="btn" data-a="smelt:' + it.id + '">Luyện hóa +' + fmt(smeltValue(it)) + '</button>') + '</div></div>';
}
const FXL = { hpP: 'Sinh Lực', atkP: 'Tấn Công', defP: 'Phòng Ngự', skill: 'S.Thương Công Pháp' };
const fxName = k => FXL[k] || LABEL[k] || k;
const pctS = v => '+' + (Math.round(v * 10) / 10) + '%';
/** Full card sheet: what it does now and next, its level and stars, and every action. */
function popCard() {
  const S = state, c = CARD[ui.card]; if (!c) { ui.popup = null; return ''; }
  const cs = S.cards[c.id], own = !!(cs && cs.lv > 0), lock = c.realm > S.realm, st = own ? (cs.st || 0) : 0, smax = tune.cardStarMax;
  const cat = CATS.find(x => x[0] === c.cat)[1], pw = own ? cardPow(cs) : 0;
  const nextPw = own && cs.lv < CARD_MAX ? (cs.lv + 1) * (1 + tune.cardStarBonus * st) : 0;
  const starPw = own && st < smax ? cs.lv * (1 + tune.cardStarBonus * (st + 1)) : 0;
  const stars = c.free ? '' : '<div class="cdst">' + Array.from({ length: smax }, (_, i) => '<i class="' + (i < st ? 'on' : '') + '">★</i>').join('') + '</div>';
  let h = '<div class="cd"><div class="ph"><span>' + c.name + '</span><button class="x" data-a="close">' + ic('x') + '</button></div>';
  h += '<div class="cdh"><div class="cdi"><img src="' + cardIcon(c) + '" alt=""></div><div class="cdm"><div class="cdc">' + cat + ' · ' + REALMS[c.realm] + '</div>'
    + '<div class="cdl">' + (own ? 'Lv.' + cs.lv + ' / ' + (c.free ? 1 : CARD_MAX) : lock ? 'Mở khóa ở ' + REALMS[c.realm] : 'Chưa có') + '</div>' + stars + '</div></div>';
  h += '<div class="cdb">';
  const fx = Object.keys(c.fx);
  if (!fx.length) h += '<div class="cdr"><span>' + c.d + '</span></div>';
  else {
    h += '<div class="cdt">Hiệu ứng</div>';
    fx.forEach(k => {
      const v = c.fx[k];
      h += '<div class="cdr"><span>' + fxName(k) + '</span>' + (own ? '<b>' + pctS(v * pw) : '<b class="dim">Lv.1 ' + pctS(v)) + '</b>' + (nextPw ? '<em>→ ' + pctS(v * nextPw) + '</em>' : '') + '</div>';
    });
    if (c.cat === 'lt') h += '<div class="cdr"><span>Linh thú xuất kích</span>' + (own ? '<b>' : '<b class="dim">Lv.1 ') + Math.round((0.5 + 0.08 * (own ? pw : 1)) * 100) + '% công</b>' + (nextPw ? '<em>→ ' + Math.round((0.5 + 0.08 * nextPw) * 100) + '%</em>' : '') + '</div>'
      + '<div class="cdn">Đánh mỗi ' + tune.petInt + ' giây khi được triệu hồi.</div>';
    h += '<div class="cdn">Mỗi cấp: ' + c.d.replace(/\/cấp$/, '') + '. Mỗi sao: +' + Math.round(tune.cardStarBonus * 100) + '% hiệu lực.' + (own ? ' Hiệu lực hiện tại x' + (Math.round(pw * 10) / 10) + '.' : '') + '</div>';
  }
  if (own && !c.free) {
    h += '<div class="cdt">Bồi dưỡng</div>';
    h += '<div class="cdr"><span>Nâng cấp (Linh Dịch)</span><b>' + (cs.lv < CARD_MAX ? ic('drop', 's') + fmt(cardCost(c.id)) : 'Tối đa') + '</b></div>';
    h += '<div class="cdr"><span>Đột phá sao (mảnh thẻ)</span><b>' + (st < smax ? cs.sh + ' / ' + starCost(c.id) : 'Tối đa') + '</b>' + (starPw ? '<em>→ x' + (Math.round(starPw * 10) / 10) + '</em>' : '') + '</div>';
    h += '<div class="cdn">Mảnh có từ thẻ trùng khi mở rương và từ Thử Thách Yêu Vương.</div>';
  } else if (!own) h += '<div class="cdn">' + (lock ? 'Đạt ' + REALMS[c.realm] + ' để mở. ' : '') + 'Nhận thẻ từ ' + (c.cat === 'tp' || c.cat === 'kq' ? 'Rương Công Pháp' : 'Rương Linh Thú') + ' trong Cửa hàng.</div>';
  h += '</div><div class="cdf">';
  if (own && !c.free) {
    h += '<button class="btn cbtn ' + (canUpCard(c.id) ? '' : 'dis') + '" data-a="cup:' + c.id + '">' + (cs.lv < CARD_MAX ? 'Nâng Lv.' + (cs.lv + 1) + '<small>' + ic('drop', 's') + fmt(cardCost(c.id)) + '</small>' : 'Lv. Max') + '</button>';
    h += '<button class="btn cbtn ' + (canStarCard(c.id) ? '' : 'dis') + '" data-a="cstar:' + c.id + '">' + (st < smax ? 'Lên ★' + (st + 1) + '<small>' + cs.sh + '/' + starCost(c.id) + ' mảnh</small>' : '★ Max') + '</button>';
  }
  if (own && c.cat === 'lt') h += '<button class="btn cbtn" data-a="cuse:' + c.id + '">' + (S.beast === c.id ? 'Thu hồi' : 'Triệu hồi') + '</button>';
  if (own && c.cat === 'hh') h += '<button class="btn cbtn ' + (S.skin === c.id ? 'dis' : '') + '" data-a="cuse:' + c.id + '">' + (S.skin === c.id ? 'Đang mặc' : 'Mặc') + '</button>';
  if (!own) h += '<button class="btn cbtn" data-a="close">Đóng</button>';
  return h + '</div></div>';
}
function popInfo(title, body) { return '<div class="ph"><span>' + title + '</span><button class="x" data-a="close">' + ic('x') + '</button></div><div class="info scroll">' + body + '</div>'; }
function popupHTML() {
  const S = state, p = ui.popup; if (!p) return '';
  if (p === 'status') return popStatus(); if (p === 'menu') return popMenu(); if (p === 'item') return popItem(); if (p === 'card') return popCard();
  if (p === 'pull') return popInfo('Kết quả mở rương', ui.pull.map(x => '<div class="res">' + x + '</div>').join(''));
  if (p === 'win') return popInfo('Hóa Thần!', '<div class="note big">Chúc mừng đạo hữu đã đạt cảnh giới Hóa Thần. Tiếp tục leo tháp để tìm cực hạn.</div>');
  if (p === 'offline') { // welcome-back card: time away and what it earned
    const o = S.offline, m = Math.floor(o.sec / 60), cap = o.sec >= tune.offlineCapH * 3600 - 1;
    const row = (icon, name, v) => '<div class="wbr">' + ic(icon) + '<span>' + name + '</span><b>+' + fmt(v) + '</b></div>';
    return '<div class="wb"><div class="wbt">Chào mừng trở lại</div><div class="wbs">Bế quan ' + (m >= 60 ? Math.floor(m / 60) + ' giờ ' : '') + (m % 60) + ' phút' + (cap ? ' (tối đa ' + tune.offlineCapH + ' giờ)' : '') + '</div>'
      + row('drop', 'Linh Dịch', o.ld) + (o.xp ? row('up', 'Tu vi', o.xp) : '') + '<button class="btn wbb" data-a="close">Nhận</button></div>';
  }
  if (p === 'settings') return popInfo('Cài đặt', '<div class="note">Tiến trình tự lưu vào trình duyệt.</div><button class="btn" data-a="wipe">Xóa tiến trình và bắt đầu lại</button>');
  if (p === 'notice') return popInfo('Thông báo', '<div class="note">Phiên bản thử nghiệm 0.1.0: leo tầng, đột phá, mở rương, thử bí cảnh, leo Trấn Yêu Tháp.<br>Luận Kiếm Đài sẽ mở sau.</div>');
  if (p === 'mail') return popInfo('Hòm thư', '<div class="irow"><div class="ut"><b>Thư chào mừng</b><span>Lễ vật từ Thanh Vân Quán: 20 Tiên Thạch</span></div><button class="btn ' + (S.mail.welcome ? 'dis' : '') + '" data-a="mail">' + (S.mail.welcome ? 'Đã nhận' : 'Nhận') + '</button></div>');
  if (p === 'dex') { const all = MOBS.concat(GATE_BOSSES); return popInfo('Đồ Giám Yêu Thú', '<div class="dx">' + all.map(m => '<div class="dxi ' + (S.seen[m.kind] ? '' : 'unk') + '"><img class="ic" src="' + ICON['mob_' + m.kind] + '" alt=""><b>' + (S.seen[m.kind] ? m.name : '???') + '</b><span style="color:' + ECOL[m.elem] + '">' + EN[m.elem] + '</span></div>').join('') + '</div>'); }
  if (p === 'rank') { const r = (a, b) => '<div class="rk"><span>' + a + '</span><b>' + b + '</b></div>', stars = Object.values(S.cards).reduce((a, c) => a + (c.st || 0), 0);
    return popInfo('Kỷ Lục: ' + S.name, r('Cảnh giới', realmLabel()) + r('Tầng cao nhất', S.best) + r('Trấn Yêu Tháp', 'tầng ' + S.tower.best) + r('Yêu Vương', 'Lv.' + (S.dung.bossLv - 1)) +
      r('Yêu thú đã diệt', fmt(S.cnt.kills)) + r('Bí cảnh hoàn thành', fmt(S.cnt.dung)) + r('Lần cường hóa', fmt(S.cnt.enh || 0)) + r('Tổng sao thẻ', stars) + '<div class="note">Bản này chạy offline nên chỉ ghi kỷ lục của bạn, không có bảng xếp hạng với người khác.</div>'); }
  return '';
}
function openPopup(p) { ui.popup = p; ui.lastR = -9; }

// ---------- actions ----------
function buy(id) {
  const S = state, spend = n => { if (S.gem < n) { toast('Không đủ Tiên Thạch'); return false; } S.gem -= n; sfx('ok'); return true; };
  if (id === 'free') { if (!S.freebie) { S.freebie = true; S.gem += 10; sfx('ok'); } }
  else if (id === 'ld') { if (spend(15)) S.ld += Math.max(300, Math.ceil(rewardAt(S.floor, 0) * 60)); }
  else if (id === 'tb') { if (spend(12)) S.tokB += 3; } else if (id === 'tr') { if (spend(25)) S.tokR += 1; }
  else if (id === 'pill') { if (spend(10)) { S.buff = tune.buffSec; dirtyStats(); } }
  else if (id === 'p1') { if (spend(25)) { for (let i = 0; i < 5; i++) addItem(genItem(S.floor, 2, 1)); } }
  else if (id === 'p2') { if (spend(45)) { for (let i = 0; i < 3; i++) addItem(genItem(S.floor, 2, 2)); } }
  else if (id === 'p3') { if (spend(40)) { S.tokB += 3; S.tokR += 1; } }
  else if (id === 'bag') { if (spend(tune.bagCost)) S.bagCap += tune.bagStep; }
  else if (id === 'gem') { if (S.freeT >= tune.freeGemSec) { S.freeT = 0; S.gem += tune.freeGem; sfx('ok'); } }
}
function pull(type, n) {
  const S = state, cost = tune.gachaCost * (n === 10 ? 9 : 1); if (S.gem < cost) return toast('Không đủ Tiên Thạch');
  S.gem -= cost; S.cnt.gacha += n; S.dcnt.gacha += n; const res = [];
  for (let i = 0; i < n; i++) {
    if (type === 'dd') {
      const r = rng();
      if (r < 0.6) { const v = Math.ceil(rewardAt(S.floor, 0) * 20); S.ld += v; res.push('Linh Dịch +' + fmt(v)); } else if (r < 0.85) { S.buff = tune.buffSec; dirtyStats(); res.push('Đan Dược Tăng Lực'); } else { S.tokB++; res.push('Lệnh Bài Xanh +1'); }
    } else {
      const pool = type === 'cp' ? unlockedCards('tp').concat(unlockedCards('kq')) : unlockedCards('lt').concat(unlockedCards('hh'));
      if (!pool.length) { S.gem += tune.gachaCost; res.push('Chưa có thẻ nào mở khóa'); break; }
      const c = pick(pool), isNew = !S.cards[c.id]; gainCard(c.id); res.push((isNew ? 'MỚI: ' : 'Mảnh: ') + c.name);
    }
  }
  sfx('ok'); ui.pull = res; openPopup('pull');
}
function act(a) {
  const S = state, p = a.split(':'), k = p[0], v = p[1];
  if (k === 'tab') { ui.tab = +v; } else if (k === 'exit') { if (S.b.mode !== 'main') failMode(); }
  else if (k === 'fast') S.fast = !S.fast; else if (k === 'hold') { S.hold = !S.hold; toast(S.hold ? 'Khóa tầng: chỉ cày tầng này' : 'Tự vượt ải'); }
  else if (k === 'brk') breakthrough(); else if (k === 'status') openPopup('status'); else if (k === 'menu') openPopup('menu');
  else if (k === 'close') ui.popup = null; else if (k === 'popup') openPopup(v);
  else if (k === 'upg') upgrade(v); else if (k === 'respec') respec(); else if (k === 'upmode') S.upMode = +v;
  else if (k === 'item') { ui.sel = +v; openPopup('item'); } else if (k === 'enh') enhance(findItem(+v)); else if (k === 'enhmax') enhanceMax(findItem(+v)); else if (k === 'enhall') enhanceAll();
  else if (k === 'wall') wallRetry(true); else if (k === 'equip') { equipItem(+v); ui.popup = null; }
  else if (k === 'smelt') { smeltItem(+v); ui.popup = null; } else if (k === 'smeltAll') smeltAll();
  else if (k === 'autoSm') { const i = SMELT_MODES.findIndex(m => m[0] === (S.opt.smelt || 0)); S.opt.smelt = SMELT_MODES[(i + 1) % SMELT_MODES.length][0]; }
  else if (k === 'bagExp') { if (S.gem >= tune.bagCost) { S.gem -= tune.bagCost; S.bagCap += tune.bagStep; sfx('ok'); } else toast('Không đủ Tiên Thạch'); }
  else if (k === 'eqslot') { const it = S.eq[S.setIdx][v]; if (it) { ui.sel = it.id; openPopup('item'); } }
  else if (k === 'unequip') { unequip(v); ui.popup = 'status'; } else if (k === 'set') { S.setIdx = +v; dirtyStats(); }
  else if (k === 'ccat') { ui.cat = v; ui.card = null; } else if (k === 'card') { ui.card = v; openPopup('card'); }
  else if (k === 'cup') upgradeCard(v); else if (k === 'cstar') starCard(v); else if (k === 'cuse') { const c = CARD[v]; if (c.cat === 'lt') S.beast = S.beast === v ? null : v; else S.skin = v; dirtyStats(); sfx('ok'); }
  else if (k === 'dung') enter(v); else if (k === 'qf') ui.qf = v;
  else if (k === 'qd' || k === 'qp' || k === 'qa') claimQuest(k, v);
  else if (k === 'sweep') sweep(v); else if (k === 'autoPts') toggleAutoPts();
  else if (k === 'autoBrk') { S.opt.autoBrk = !S.opt.autoBrk; toast(S.opt.autoBrk ? 'Tự đột phá: bật (Thiên Kiếp vẫn bấm tay)' : 'Tự đột phá: tắt'); }
  else if (k === 'chest') { const i = +v; if (S.tu >= CHEST_AT[i] && !S.chest.includes(i)) { S.chest.push(i); S.gem += 5 + i * 3; S.tokB += 1; if (i === 3) S.tokR += 1; sfx('ok'); toast('Rương: +' + (5 + i * 3) + ' Tiên Thạch'); } }
  else if (k === 'scat') ui.shop = v; else if (k === 'buy') buy(v); else if (k === 'pull') pull(v, +p[2]);
  else if (k === 'opt') { S.opt[v] = !S.opt[v]; if (v === 'hd') fit(); } else if (k === 'fpscap') { const i = FPS_CAPS.indexOf(S.opt.cap || 0); S.opt.cap = FPS_CAPS[(i + 1) % FPS_CAPS.length]; } else if (k === 'mail') { if (!S.mail.welcome) { S.mail.welcome = true; S.gem += 20; sfx('ok'); } }
  else if (k === 'wipe') { wipeSave(); location.reload(); }
  markDirty();
}
function uiInit() {
  buildIcons();
  $('#tabbar').innerHTML = TABS.map((t, i) => '<button class="tab" data-a="tab:' + i + '">' + ic(t[0]) + '<span>' + t[1] + '</span><b class="dot" id="dot' + i + '"></b></button>').join('');
  $('#bExit').innerHTML = ic('back'); $('#bStatus').innerHTML = ic('person') + '<span>Tình trạng</span>'; $('#bMenu').innerHTML = ic('menu') + '<span>Menu</span><b class="dot" id="dotMenu"></b>';
  $('#ldIc').src = ICON.drop; $('#gemIc').src = ICON.gem;
  $('#stage').addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el || el.classList.contains('dis')) return; startAudio(); act(el.dataset.a); });
  $('#stage').addEventListener('change', e => { if (e.target.id === 'nameIn') { state.name = e.target.value.trim() || 'Vô Danh Đạo Nhân'; } });
  $('#title').addEventListener('click', () => { if (scene === 'title') startGame(); });
  $('#pause').addEventListener('click', () => { if (scene === 'pause') scene = 'play'; });
}
function uiFrame(dt) {
  const S = state, B = S.b, show = scene === 'play' || scene === 'pause';
  $('#stage').className = scene === 'figures' ? 'fig' : show ? 'live' : '';
  $('#title').hidden = scene !== 'title'; $('#pause').hidden = scene !== 'pause';
  if (ui.toastT > 0) { ui.toastT -= dt; if (ui.toastT <= 0) $('#toast').className = ''; }
  if (!show) return;
  const need = B.mode === 'main' ? floorNeed() : B.mode === 'trial' ? tune.trialWaves : 1, en = expNeed();
  setText('#realm', REALMS[S.realm] + ' · T' + S.tier + '\n' + KY[kyOf(S.tier)]); setText('#ldv', fmt(S.ld)); setText('#gemv', fmt(S.gem));
  const bt = B.mode === 'main' ? String(S.floor) : B.mode === 'trial' ? 'Đài' : B.mode === 'boss' ? 'Vương' : B.mode === 'tower' ? 'Tháp' : 'Kiếp';
  setText('#badge', bt); $('#badge').className = bt.length > 3 ? 'w' : ''; // a word wider than the coin gets a smaller font
  $('#kfill').style.width = (B.mode === 'main' ? S.fk / need : B.mode === 'trial' ? B.wave / need : 0) * 100 + '%';
  $('#efill').style.width = Math.min(1, S.exp / en) * 100 + '%';
  setText('#fast', 'x' + (S.fast ? tune.fastMul : 1)); $('#fast').className = S.fast ? 'on' : '';
  const el = peekElem(); if (ui.cache.el !== el) { ui.cache.el = el; $('#elem').src = ICON[el]; $('#elem').title = EN[el]; }
  $('#lock').hidden = !S.hold;
  const wall = !!S.wallF && B.mode === 'main'; $('#wall').hidden = !wall;
  if (wall) setText('#wall', 'Đang tích lũy, cần mạnh hơn để qua tầng ' + S.wallF + '\nSức mạnh ' + Math.floor(wallProg() * 100) + '% · tự thử lại sau ' + Math.floor(Math.max(0, tune.wallRetrySec - S.wallT) / 60) + ':' + String(Math.floor(Math.max(0, tune.wallRetrySec - S.wallT) % 60)).padStart(2, '0') + ' · chạm để thử ngay' + (wallHint() ? '\n' + wallHint() : '')); $('#bExit').className = B.mode !== 'main' ? 'on' : 'off';
  const canB = S.exp >= en && B.mode === 'main' && !maxRealm(); $('#brk').hidden = !canB; if (canB) setText('#brk', (S.tier < 9 ? 'Đột phá! ' + fmt(breakCost()) : 'Độ Thiên Kiếp! ' + (S.kiepPaid ? '(thử lại)' : fmt(breakCost()))));
  $('#buff').hidden = !(S.buff > 0); if (S.buff > 0) setText('#buff', 'Đan Dược ' + Math.ceil(S.buff) + 's');
  $('#dotMenu').hidden = S.mail.welcome; $('#ldBox').className = B.ripple > 0 ? 'cnt pop' : 'cnt';
  const dots = [S.bag.some(isBetter), S.pts > 0, CARDS.some(c => canStarCard(c.id) || (canUpCard(c.id) && S.cards[c.id].lv < 3)), S.tokB > 0 && B.mode === 'main', questState() > 0, !S.freebie];
  dots.forEach((d, i) => { $('#dot' + i).hidden = !d; });
  document.querySelectorAll('.tab').forEach((t, i) => { t.className = 'tab' + (ui.tab === i ? ' on' : ''); });
  if (S.t - ui.lastR > 0.3 || ui.lastR < 0) {
    ui.lastR = S.t; setHTML($('#content'), VIEWS[ui.tab]());
    const pe = $('#popup'); pe.hidden = !ui.popup; if (ui.popup) { const ae = document.activeElement; if (!(ae && ae.id === 'nameIn')) setHTML(pe, popupHTML()); }
  }
}
