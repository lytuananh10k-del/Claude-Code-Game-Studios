// PROTOTYPE - NOT FOR PRODUCTION
// Question: Số liệu tăng + đột phá cảnh giới có đủ cuốn để quay lại không?
// Date: 2026-12-18
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
const V = (value, min, max, step) => ({ value, min, max, step });
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: V(0.5, 0, 1, 0.05),
  // --- hero base stats (before căn cốt, gear, cards, realm)
  baseAtk: V(10, 1, 100, 1),          // attack
  baseHp: V(100, 10, 1000, 10),       // max health
  baseDef: V(3, 0, 50, 1),            // defence
  baseSpd: V(1, 0.3, 3, 0.05),        // attacks per second
  baseCrit: V(5, 0, 50, 1),           // crit chance %
  baseCritDmg: V(150, 100, 300, 5),   // crit damage %
  baseDodge: V(3, 0, 40, 1),          // dodge %
  defK: V(0.3, 0.05, 5, 0.05),        // damage taken x (1 - def / (def + defK x enemy attack))
  // --- căn cốt upgrades
  startPts: V(3, 0, 20, 1),           // căn cốt points at the start
  ptsPerTier: V(5, 1, 30, 1),         // points for each tiểu cảnh giới breakthrough
  ptsRealmBonus: V(5, 0, 50, 1),      // extra points when a whole realm is passed
  ptAtk: V(1, 0.1, 20, 0.1),          // attack per Sức Mạnh point
  ptHp: V(20, 1, 200, 1),             // health per Thể Phách point
  ptDef: V(1, 0.1, 20, 0.1),          // defence per Thân Pháp point
  ptRealmMul: V(5, 1, 10, 0.5),       // Sức Mạnh / Thể Phách / Thân Pháp flat value per point x per đại cảnh giới (keeps points worth ~1/3 of gear)
  breakCost: V(30, 0, 200, 5),        // breakthrough Linh Dịch cost, in kills' worth at the current floor
  mindElem: V(0.4, 0, 5, 0.1),        // element attack % per Thần Thức level
  mindSkill: V(0.015, 0, 0.3, 0.005),  // skill damage per Thần Thức level
  skillEvery: V(4, 2, 10, 1),         // every Nth hit is a công pháp strike
  skillMul: V(2.2, 1, 6, 0.1),        // skill strike damage x attack
  firstHit: V(0.8, 0.1, 2, 0.05),     // seconds from meeting an enemy to the first punch or cut, whatever the weapon's speed
  // --- enemies
  eHp: V(24, 5, 300, 1),              // floor 1 enemy health
  eHpG: V(1.14, 1.05, 1.3, 0.01),     // health growth per floor
  eAtk: V(3, 1, 50, 1),               // floor 1 enemy attack
  eAtkG: V(1.14, 1.05, 1.3, 0.01),    // attack growth per floor
  eInt: V(1.5, 0.5, 4, 0.1),          // seconds between enemy attacks
  bossHp: V(4, 1, 20, 0.5),           // boss health multiplier
  bossAtk: V(2.6, 1, 6, 0.1),         // boss attack multiplier
  bossInt: V(1.2, 0.5, 3, 0.1),       // seconds between boss attacks
  killsPerFloor: V(5, 1, 15, 1),      // enemies per floor
  bossEvery: V(5, 2, 20, 1),          // every Nth floor is a boss
  kiepFloorOff: V(5, -10, 20, 1),     // Thiên Kiếp fights at the best floor reached minus this
  kiepHp: V(5.5, 1, 30, 0.5),           // Thiên Kiếp health multiplier
  kiepAtk: V(2, 1, 8, 0.1),           // Thiên Kiếp attack multiplier
  kiepPity: V(0.08, 0, 0.3, 0.01),    // each failed Thiên Kiếp makes the next this much weaker, down to half
  // --- rewards and growth
  rewardBase: V(6, 1, 60, 1),         // Linh Dịch per floor-1 kill
  rewardG: V(1.14, 1.03, 1.3, 0.01),  // reward growth per floor
  bossReward: V(5, 1, 20, 1),         // boss reward multiplier
  // --- tu vi (breakthrough exp)
  tuviBase: V(1000000, 1000, 100000000, 1000), // tu vi for all 9 breakthroughs of Luyện Khí (to Trúc Cơ)
  tuviRealmMul: V(10, 2, 30, 0.5),    // each đại cảnh giới needs this x the one before (Trúc Cơ 10M, Kim Đan 100M...)
  tuviTierG: V(1.29, 1, 3, 0.01),     // inside a đại cảnh giới, each tiểu cảnh giới needs this x the one before; 1.29 = 10^(1/9), so every
                                      // breakthrough, across realms too, needs ~1.29x the last (1.8 made T1-T4 free and T9 a wall)
  expKillBase: V(46, 1, 10000, 1),    // tu vi per kill on floor 1 (raised from 27 with smooth tiers and less offline tu vi: Hóa Thần stays at day 7 for an attentive player)
  expFloorG: V(1.06, 1, 1.4, 0.005),  // tu vi per kill x per floor: higher floors give more
  bossExp: V(5, 1, 30, 0.5),          // a boss kill gives this x tu vi
  realmMul: V(1.12, 1, 1.5, 0.01),    // all hero stats x per tiểu cảnh giới gained
  realmJump: V(1.5, 1, 5, 0.05),      // all hero stats x again per đại cảnh giới gained
  farmClears: V(2, 0, 6, 1),          // floors farmed after a defeat
  // --- tự cày khi gặp tường: after losing on one floor this many times in a row, the hero settles a floor lower
  wallLosses: V(2, 1, 10, 1),         // defeats in a row on one floor that make it a wall
  wallGain: V(0.05, 0, 0.5, 0.01),    // retry the wall once power √(damage x toughness) has grown this much
  wallRetrySec: V(300, 30, 3600, 30), // or after this many seconds of building up, whichever comes first
  healKill: V(0.15, 0, 0.5, 0.01),     // heal % of max HP per kill
  regenWalk: V(0.08, 0, 0.5, 0.01),   // heal % of max HP per second between fights
  // --- loot
  dropChance: V(0.14, 0, 1, 0.01),    // equipment drop chance per kill
  // --- equipment: bậc = đại cảnh giới, phẩm = Trắng / Tím / Vàng / Kim Cương
  gearRealmMul: V(6, 1, 10, 0.1),     // main stat x per đại cảnh giới (Luyện Khí 1, Trúc Cơ x this, ...)
  gearKyMul: V(2, 1, 3, 0.05),        // main stat x per kỳ inside a đại cảnh giới (Sơ 1, Trung x this, Hậu x this²)
  gearPctRealm: V(0.15, 0, 1, 0.01),  // a % main stat (Vân Lý, Ngọc Bội, Pháp Bảo) x (1 + this x the item's đại cảnh giới), so later bậc replace old ones
  qMul0: V(1, 0.1, 10, 0.1),          // Trắng main stat x
  qMul1: V(1.6, 0.1, 10, 0.1),        // Tím main stat x
  qMul2: V(2.5, 0.1, 10, 0.1),        // Vàng main stat x
  qMul3: V(4, 0.1, 20, 0.1),          // Kim Cương main stat x
  // drop chance % of Trắng / Tím / Vàng / Kim Cương, the same in every đại cảnh giới (the Trúc Cơ rows)
  dropSo0: V(55, 0, 100, 0.5), dropSo1: V(41, 0, 100, 0.5), dropSo2: V(3.5, 0, 100, 0.5), dropSo3: V(0.5, 0, 100, 0.5),       // Sơ kỳ (T1-3)
  dropTrung0: V(45, 0, 100, 0.5), dropTrung1: V(50, 0, 100, 0.5), dropTrung2: V(4, 0, 100, 0.5), dropTrung3: V(1, 0, 100, 0.5), // Trung kỳ (T4-6)
  dropHau0: V(38, 0, 100, 0.5), dropHau1: V(55, 0, 100, 0.5), dropHau2: V(5.5, 0, 100, 0.5), dropHau3: V(1.5, 0, 100, 0.5),     // Hậu kỳ (T7-9)
  bossRolls: V(2, 1, 5, 1),           // a boss rolls the phẩm this many times and keeps the best
  smeltBase: V(8, 1, 100, 1),         // Linh Dịch from smelting, base
  // --- vũ khí: the Vũ Khí slot drops as Quyền, Song Đao or Súng at random; bare hands fight as Quyền
  wQuyenSpd: V(1, 0.3, 3, 0.05),      // Quyền attack speed x (medium)
  wQuyenDmg: V(0.85, 0.1, 3, 0.05),   // Quyền damage per punch x
  wQuyenCombo: V(0.05, 0, 0.3, 0.01), // Liên hoàn: each punch in a row on one enemy adds this much damage
  wQuyenComboMax: V(0.5, 0, 3, 0.05), // ... up to this much; a dodge always answers with a punch
  wDaoSpd: V(0.6, 0.2, 3, 0.05),      // Song Đao attack speed x (slow: two cuts each attack)
  wDaoDmg: V(0.92, 0.1, 3, 0.01),     // Song Đao damage per cut x
  wDaoCrit: V(10, 0, 50, 1),          // Song Đao crit chance +
  wDaoBleed: V(0.6, 0, 3, 0.05),      // a crit cut makes the enemy bleed this x its damage ...
  wDaoBleedSec: V(3, 0.5, 10, 0.5),   // ... over this many seconds
  wSungSpd: V(1.6, 0.3, 4, 0.05),     // Súng attack speed x (fastest)
  wSungDmg: V(0.45, 0.1, 3, 0.01),    // Súng damage per shot x
  wSungEvery: V(3, 2, 10, 1),         // every Nth shot is a ngũ hành bullet (its công pháp)
  wSungElem: V(1.5, 1, 4, 0.05),      // ngũ hành bonus x on those bullets
  wSungRange: V(104, 88, 150, 1),     // Súng starts shooting when the enemy walks in this close (battle px, hero at 30, melee at 88)
  // --- cường hóa: each item has its own level, paid with Linh Dịch
  enhMax: V(15, 1, 30, 1),            // highest cường hóa level
  enhPer: V(0.06, 0, 0.3, 0.01),      // Tấn Công / Phòng Ngự / Sinh Lực main stat x (1 + this x level)
  enhPctPer: V(0.03, 0, 0.3, 0.01),   // the same for % main stats (Né, Bạo kích, ngũ hành), lower so they stay under their caps
  enhBase: V(10, 1, 500, 1),          // Linh Dịch for +0 -> +1, in kills' worth on the floor the item dropped on
  enhG: V(1.45, 1, 2, 0.05),          // each level costs this x the one before (+14 -> +15 is ~180x the first level)
  enhKeep: V(0.7, 0, 1, 0.05),        // share of the old item's level a new item takes over when it replaces it
  enhRefund: V(0.5, 0, 1, 0.05),      // share of the Linh Dịch spent on cường hóa that smelting gives back
  bagStart: V(50, 10, 200, 10),       // starting bag slots
  bagStep: V(10, 5, 50, 5),           // slots per expansion
  bagCost: V(20, 5, 200, 5),          // Tiên Thạch per expansion
  // --- dungeons, tokens, shop
  tokBSec: V(1800, 10, 7200, 10),     // seconds per blue token
  tokRSec: V(3600, 30, 14400, 30),    // seconds per red token
  tokBMax: V(5, 1, 20, 1),
  tokRMax: V(3, 1, 10, 1),
  trialWaves: V(12, 3, 40, 1),        // enemies in Thí Luyện Đài
  trialMul: V(2.5, 1, 10, 0.5),       // trial Linh Dịch and tu vi per kill x
  bossGem: V(5, 0, 50, 1),            // Tiên Thạch for beating Yêu Vương level 1
  bossGemLv: V(1, 0, 10, 0.5),        // extra Tiên Thạch per Yêu Vương level
  trialStep: V(5, 1, 20, 1),          // Yêu Vương level L fights a boss of floor L x this
  // --- Trấn Yêu Tháp: free to climb, one gate boss per floor, first clears pay
  towerRealm: V(2, 0, 4, 1),          // opens at this đại cảnh giới (2 = Kim Đan)
  towerBase: V(70, 1, 300, 1),        // floor n fights the gate boss of main floor towerBase + n x towerStep
  towerStep: V(2, 1, 10, 1),
  towerHp: V(1, 0.3, 5, 0.05),        // extra health x on tower bosses
  towerLd: V(3, 0, 20, 0.5),          // Linh Dịch per win, in boss kills' worth on its floor
  towerGem: V(3, 0, 50, 1),           // Tiên Thạch the first time a floor is cleared
  towerGem10: V(20, 0, 200, 5),       // extra Tiên Thạch on every 10th floor's first clear
  towerShards: V(3, 0, 20, 1),        // card shards on every 10th floor's first clear
  towerCd: V(90, 0, 3600, 10),        // seconds of rest after a loss before the next climb
  autoBrkSec: V(0.6, 0.1, 5, 0.1),    // Tự đột phá waits this long between breakthroughs, so each one is seen
  petInt: V(3.5, 1, 10, 0.5),         // seconds between linh thú strikes
  gachaCost: V(30, 5, 200, 5),        // Tiên Thạch per pull
  freeGemSec: V(1800, 30, 7200, 30),  // seconds between free Tiên Thạch
  freeGem: V(5, 1, 50, 1),            // free Tiên Thạch amount
  buffSec: V(180, 30, 1200, 30),      // đan dược duration
  buffMul: V(1.5, 1, 4, 0.1),         // đan dược attack multiplier
  // --- cards: Linh Dịch raises Lv (max 10), shards raise stars
  cardLdBase: V(2000, 10, 100000, 10), // Linh Dịch for Lv.1 -> 2 of a Luyện Khí card
  cardLdG: V(2.2, 1.1, 4, 0.05),        // each level costs this x the one before
  cardRealmMul: V(30, 2, 100, 1),     // a card of a later đại cảnh giới costs this x per realm
  cardStarMax: V(5, 0, 10, 1),        // most stars a card can reach
  cardStarShard: V(2, 1, 20, 1),      // shards for star n = n x this
  cardStarBonus: V(0.2, 0, 1, 0.05),  // each star adds this x to the card's effect
  mobSize: V(136, 60, 200, 2),       // drawn size of a normal enemy, battle px (the hero is 124 tall)
  bossSize: V(172, 80, 260, 2),      // drawn size of a boss
  fastMul: V(2, 1, 5, 1),             // x2 button speed
  offlineCapH: V(8, 1, 48, 1),        // hours of offline earnings
  offlineEff: V(0.6, 0, 1, 0.05),     // offline Linh Dịch, x the rate measured while playing
  offlineXpEff: V(0.4, 0, 1, 0.05),   // offline tu vi, x the rate measured while playing (lower than Linh Dịch's, so playing counts for more)
};
