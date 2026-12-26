'use strict';
// ===== config.js =====
// 숫자 설정 모음 — 캐릭터 능력치(CFG), 코인 속도, 리그, 팔레트 확률, 이벤트·AI 난이도 등. 밸런스 패치는 보통 이 파일만 바꾸면 돼요.
// (이 파일만 바꿔서 올리면 돼요. 아래 줄의 버전 번호로 설정 화면에서 확인할 수 있어요)
FV['config.js'] = '2026.12-xmas';

const CFG = {
  PREP: 60,            // 전투 전 준비 시간(초)
  BATTLE: 60,          // 전투 시간(초)
  START_COIN: 30,      // 시작 코인
  INCOME_STEPS: [      // 전투 중 코인 지급 단계: [전투 시작 후 몇 초부터, 몇 초마다 1코인]
    [0, 3],            //  0~20초: 3초마다 1코인
    [20, 2],           // 20~40초: 2초마다 1코인
    [40, 1]            // 40~60초: 1초마다 1코인
  ],
  CURSE_MOVE: 0.4,     // 저주 장판 안 이동속도 배율 (60% 감소)
  CURSE_ATK: 0.4,      // 저주 장판 안 공격속도 배율 (60% 감소)
  SPAWN_SHIELD: 4,     // 전투 중 소환한 캐릭터의 무적 시간(초) (타겟에서도 제외됨)
  SPEED_SCALE: 3,      // 이동속도 배율 (1로 하면 적어둔 숫자 그대로, 더 느려요)
  UNITS: {
    knight:   { name: '기사',       icon: '🛡️', cost: 1, hp: 100, atk: 50,  spd: 10, rate: 1,   range: 0,   r: 11, trail: 6, ai: 'melee' },
    archer:   { name: '궁수',       icon: '🏹', cost: 2, hp: 80,  atk: 70,  spd: 8,  rate: 1.2, range: 100, r: 11, arrow: 5, ai: 'ranged' },
    launcher: { name: '페인트런처', icon: '🪨', cost: 4, hp: 200, atk: 100, spd: 0,  rate: 3,   range: 250, r: 14, boom: 15, ai: 'artillery' },
    // 런치킨: 공격 없이 랜덤하게 뛰어다니며 칠함
    chicken:  { name: '런치킨',     icon: '🐔', cost: 2, hp: 70,  atk: 0,   spd: 15, rate: 0,   range: 0,   r: 9,  trail: 7, ai: 'wander' },
    // 타이탄: 거대한 탱커 (trail = 지나간 길에 칠하는 굵기)
    titan:    { name: '타이탄',     icon: '🪓', cost: 4, hp: 500, atk: 200, spd: 7,  rate: 2.2, range: 0,   r: 20, trail: 6, ai: 'melee' },
    // 소방관: atk = 초당 피해, cone = 부채꼴 각도(도), turn = 방향 전환 시간(초), dots = 초당 칠하는 점 개수, dot = 점 크기
    fire:     { name: '소방관',     icon: '🧯', cost: 3, hp: 150, atk: 40,  spd: 8,  rate: 0,   range: 90,  r: 11, cone: 40, turn: 1, dots: 100, dot: 3, ai: 'flame' },
    // 암살자: tp = 순간이동 반경, tpPaint = 도착 지점 칠하는 반경, lateTp = 전투 중 소환해도 순간이동할지(false면 전투 시작 때 있던 암살자만)
    assassin: { name: '암살자',     icon: '🥷', cost: 2, hp: 70,  atk: 80,  spd: 10, rate: 1.8, range: 0,   r: 11, tp: 200, tpPaint: 20, lateTp: true, ai: 'melee' },
    // 마녀: zone = 저주 장판 반경(칠하는 반경도 같음), zoneTime = 장판 지속시간(초)
    witch:    { name: '마녀',       icon: '🧹', cost: 3, hp: 100, atk: 50,  spd: 9,  rate: 2,   range: 90,  r: 11, zone: 25, zoneTime: 4, ai: 'witch' },
    // 마법사: zap = 번개 맞은 곳 칠하는 반경, stun = 경직 시간(초)
    mage:     { name: '마법사',     icon: '🧙', cost: 4, hp: 100, atk: 250, spd: 8,  rate: 3,   range: 120, r: 11, zap: 15, stun: 0.5, ai: 'mage' },
    // 캐슬: 건물. 반경(range) 안에 적이 있으면 rate초마다 summon 캐릭터를 자기 위치에 소환
    castle:   { name: '캐슬',       icon: '🏰', cost: 5, hp: 200, atk: 0,   spd: 0,  rate: 1.5,   range: 120, r: 18, summon: 'knight', ai: 'castle' },
    // 아르마딜로: shield = 쉴드 체력, meet = 구르기 시작 거리, rollSpd = 구르는 속도, chain = 연쇄 반경, cool = 구르기 후 쿨타임(초)
    arma:     { name: '아르마딜로', icon: '🌀', cost: 3, hp: 100, shield: 100, atk: 80, spd: 8, rate: 0, range: 0, r: 11, trail: 5, meet: 30, rollSpd: 22, chain: 75, cool: 2, ai: 'arma' },
    // 꽃순이: splash = 꽃 이펙트 반경, heal = 아군 회복 비율, dots = 걸을 때 초당 흩뿌리는 점 개수, scatter = 흩뿌리는 범위, dot = 점 크기
    flower:   { name: '꽃순이',     icon: '🌸', cost: 4, hp: 120, atk: 40,  spd: 9,  rate: 1.8, range: 70,  r: 11, splash: 35, heal: 0.2, dots: 30, scatter: 12, dot: 3, ai: 'flower' },
    // 해적선: 돌진하며 길을 칠하다 부서지거나 적 후방에 도착하면 해적이 상륙 (rr = 원거리 피해 배율)
    pirateship: { name: '해적선',   icon: '🚢', cost: 3, hp: 300, atk: 0,  spd: 12, rate: 1, range: 0, r: 15, trail: 6, rr: 0.6, ai: 'ship' },
    // 해적킹: dr = 갑옷(한 번 맞을 때마다 줄어드는 피해), range = 갈고리 사거리, cone = 부채꼴 각도, pullEvery = 몇 번째 공격마다 끌어올지, pullRange = 끌어오는 범위
    pirateking: { name: '해적킹',   icon: '⚓', cost: 5, hp: 500, atk: 80, spd: 8,  rate: 1, range: 45, r: 16, trail: 6, dr: 15, cone: 100, pullEvery: 3, pullRange: 90, ai: 'pking' },
    // 두더지: 체력 없는 환경 오브젝트 — 땅속에 숨어 있다가 적이 밟으면 튀어올라요 (trig 감지, delay 지연, burst 피해 반경, paintR 칠 반경, dust 먼지 시간/반경, slow 이속 배율, miss 원거리 빗나감 확률, crawl 5증강 이동 시간)
    mole: { name: '두더지', icon: '🕳️', cost: 3, hp: 1, atk: 110, spd: 0, rate: 0, range: 0, r: 12, trail: 0, nobar: true, ai: 'mole', trig: 16, delay: 0.3, burst: 30, paintR: 45, dust: 4, dustR: 60, slow: 0.6, miss: 0.7, crawl: 1.3 },
    // 엔젤: 약한 원거리 서포터. 주기적으로 '천사의 가호' 장판을 아군 쪽에 펼쳐요 (bcool 재시전 간격, bzone 지속, br 반경, bspd 공속 배율, bonus 보너스 피해 비율, every 몇 번째 타격마다, bheal 4증강 초당 회복 비율)
    angel: { name: '엔젤', icon: '😇', cost: 3, hp: 70, atk: 30, spd: 8, rate: 1.5, range: 100, r: 11, trail: 3, ai: 'angel', bcool: 5, bzone: 4, br: 70, bspd: 1.2, bonus: 0.6, every: 3, bheal: 0.015 },
    // 천상의 문: 건물. 문이 있으면 카드로 소환한 캐릭터가 문에서 나오고, 체력 cloneHp·공격력 cloneAtk 배율의 복제체도 함께 나와요 (복제체는 색칠 안 함, 팀당 문 1개)
    gate: { name: '천상의 문', icon: '⛩️', cost: 3, hp: 120, atk: 0, spd: 0, rate: 0, range: 0, r: 16, trail: 0, ai: 'gate', cloneHp: 1, cloneAtk: 0.5 },
    // 언데드: 약한 기사. 죽으면 무덤이 생기고 reviveT초 뒤 은신 유령(UNDERWORLD_UNITS.ghost)으로 부활해요
    undead: { name: '언데드', icon: '💀', cost: 2, hp: 110, atk: 40, spd: 9, rate: 1.1, range: 0, r: 11, trail: 5, ai: 'melee' },
    // 리퍼(사신): 원거리. 맞은 적은 영구 화상(초당 burn, 쉴드·피해 감소 무시). crowEvery초마다 까마귀 2마리 소환(첫 소환 crowFirst초, 동시에 최대 crowCap마리)
    reaper: { name: '리퍼', icon: '☠️', cost: 4, hp: 300, atk: 50, spd: 8, rate: 1.3, range: 110, r: 15, trail: 4, ai: 'reaper', burn: 10, crowFirst: 1.5, crowEvery: 4, crowCap: 8 }
  }
};

const MAX_PICK = 12;                               // 출전시킬 수 있는 캐릭터 최대 개수

const TEST_UNLOCK_ALL = false;                     // true로 바꾸면 잠긴 색도 전부 써볼 수 있어요 (테스트용)

const BASE = ['knight', 'archer', 'titan', 'launcher', 'chicken'];   // 처음부터 가진 캐릭터

const LEAGUES = [                                  // min = 리그 시작 통솔력(= 바닥), unlock = 이 리그부터 팔레트에 나오는 캐릭터
  { name: '캐주얼 리그', min: 0,   unlock: [] },
  { name: '루키 리그',   min: 100, unlock: ['fire', 'assassin'] },
  { name: '위즈 리그',   min: 200, unlock: ['witch', 'mage'] },
  { name: '스톤 리그',   min: 300, unlock: ['castle'] },
  { name: '가든 리그',   min: 400, unlock: ['arma', 'flower', 'mole'] },
  { name: '오션 리그',   min: 500, unlock: ['pirateship', 'pirateking'] },
  { name: '헤븐 리그',   min: 600, unlock: ['angel', 'gate'] },
  { name: '언더월드 리그', min: 700, unlock: ['undead', 'reaper'] }
];

const POWER = { ai: 20, pvp: 40 };                 // 승패에 따른 통솔력 기준값 (실제로는 점유율 차이에 따라 ±2)

const PALETTE_STEP = 25;                           // 통솔력 최고 기록이 이만큼 오를 때마다 팔레트 1개

const PALETTE = {
  char: 0.40, color: 0.05,                         // 캐릭터 40%, 새 색상 5%, 나머지 55%는 보석
  maxedGems: 60,                                   // 증강을 다 해금한 캐릭터가 또 나오면 보석으로 환급
  newWeight: 3,                                    // 못 가진 캐릭터가 뽑히는 가중치 (가진 캐릭터는 1)
  pity: 4,                                         // 새 캐릭터를 이만큼 연속으로 못 뽑으면 다음 팔레트는 새 캐릭터 확정
  gems: [[20, .5], [40, .3], [80, .15], [150, .05]]   // [보석 개수, 확률]
};

const DEV_BOOST = null;                            // 테스트용: { id: 1, power: 250, gems: 500, palettes: 5 } 처럼 적으면 한 번만 적용돼요 (id를 바꾸면 또 적용)

const AUG_PRICE = [50, 80, 120, 170, 240];         // 1~5번 증강 가격 (보석)

const EGG_EVERY = 5;                               // 황금알 주기(초). 너무 강하면 늘리고, 너무 약하면 줄이세요

const AI_AUG_MULT = 1.0;                           // AI 증강 개수 배율 (1.0 = 같은 통솔력의 평균 플레이어와 같은 수, 올리면 AI가 더 세져요)

// 통솔력 0, 100, 200, ... 에서 평균적인 플레이어가 가진 증강 총 개수 (팔레트 확률 시뮬레이션 결과)
const AI_AUG = [0, 1.2, 2.1, 2.9, 3.7, 4.5, 5.4, 6.6, 8.1, 9.6, 11.2, 12.8, 14.4];

const AI_ACC_BONUS = 0;                            // AI 전체 정확도 가감 (예: 0.05 = 5%p 더 정석대로). 최종 정확도는 항상 15%~80% 안

const AI_ACC_MAX = 0.8, AI_ACC_MIN = 0.15;

const AI_EARLY = [0.7, 0.88];                       // 초반 리그 AI 정확도 배율: [캐주얼, 루키] (1이면 그대로, 작을수록 AI가 약함)

const LOSS_PROTECT = { upto: 2, from: 3, step: 0.12, floor: 0.6 };   // 연패 보호: 통솔력 리그 번호 upto 이하에서 from연패부터 AI 정확도를 step씩 더 깎아요 (최대 floor배까지)

// ---------- 페인트 실험실 ----------
const LAB = {
  dropWin: 3, dropDraw: 2, dropLose: 1,             // 판이 끝날 때 받는 물감 방울 (승/무/패)
  entry: 3,                                         // '농도 올리기' 참가비 (방울)
  refund: 1,                                        // 넘쳐서 꽝이면 돌려받는 방울
  chance: [0.9, 0.8, 0.65, 0.5, 0.35],              // 1~5번째 방울이 성공할 확률
  gems:   [10, 20, 40, 80, 160],                    // 그 단계에서 멈췄을 때 받는 보석
  shard:  [0, 0.1, 0.25, 0.4, 1],                   // 그 단계에서 멈췄을 때 팔레트 조각 1개를 덤으로 받을 확률
  shardNeed: 5                                      // 팔레트 조각이 몇 개 모이면 팔레트 1개가 되는지
};

const EVENT_CHANCE = 0.06;                         // 판마다 특별 지휘관이 나올 확률

const EVENT_MIN_GAP = 3, EVENT_MAX_GAP = 30;       // 직전 이벤트 뒤 최소 몇 판 쉬고, 최대 몇 판 안에는 꼭 나오게 할지

const EVENT_MIN_POWER = 100;                       // 이 통솔력부터 등장

const EVENT_AUG_MULT = 1.6;                        // 증강 마스터: 평균 플레이어 증강 수의 몇 배 (2는 너무 빡셀 수 있어요)

const EVENT_HORDE_BUDGET = 40;                     // 컨셉 군단: AI 시작 코인

const EVENT_PALETTES = { aug: 3, horde: 2, zombie: 3, alien: 3, jackpot: 0 };   // 이기면 받는 팔레트 수 (보석 잭팟은 팔레트 대신 보석)

const EVENT_WEIGHTS = { aug: 1, horde: 1, zombie: 1, alien: 1, jackpot: .5 };   // 종류별 등장 비율 (새 이벤트는 여기에 추가)

const MISSION_GEMS = [10, 20, 40, 100];                 // 난이도(★ / ★★ / ★★★)별 보상 보석

// ---------- 새 특별 이벤트 설정 ----------
const ZOMBIE = { atk: 0.8, hp: 1.05, reviveHp: 0.5, maxGen: 1 };      // 좀비: 공격력 -20%, 체력 +5%, 부활할 때 체력 50%, maxGen 1 = 원래 좀비가 죽인 아군만 부활(부활한 좀비는 연쇄 부활 없음)
const JACKPOT = { hp: 0.4, income: 2, gemsPerKill: 3 };              // 보석 잭팟: 적 체력 -60%, 상대 코인 2배 속도, 처치 1명당 보석 3개
const EVENT_ALIEN_BUDGET = 35;                                         // 외계인 군단 AI 시작 코인
const EVENT_COLORS = { zombie: '#6f8f95', zombieAlt: '#a3b86c', alien: '#8aff2b', jackpot: '#c9f6ff' };   // 이벤트 때 상대 색 (좀비는 내 색과 비슷하면 zombieAlt)
const ALIEN = { ufoEvery: 6, ufoCap: 8, pullRange: 110, pull: 15, holeBudget: 60, holeMaxTime: 30 };    // 블랙홀 수명: 끌어당긴 (적 수 × 초)가 holeBudget에 닿거나, 처음 끌어당긴 뒤 holeMaxTime초가 지나면 사라져요
const ALIEN_UNITS = {                                                  // 외계인 이벤트 전용 유닛 (소환 카드가 아니에요)
  slime:     { name: '슬라임 외계인', icon: '👾', cost: 1, hp: 130, atk: 50, spd: 7, rate: 1, range: 0, r: 11, trail: 6, ai: 'melee', alien: true },
  raygun:    { name: '광선총 외계인', icon: '🛸', cost: 1, hp: 100, atk: 55, spd: 8, rate: 1.2, range: 100, r: 11, arrow: 5, pierce: true, beam: true, ai: 'ranged', alien: true },
  ufo:       { name: 'UFO', icon: '🛸', cost: 3, hp: 150, atk: 0, spd: 0, rate: 0, range: 0, r: 18, ai: 'ufo', alien: true },
  blackhole: { name: '블랙홀', icon: '🕳️', cost: 3, hp: 150, atk: 0, spd: 0, rate: 0, range: 0, r: 16, ai: 'blackhole', alien: true }
};

// ---------- 언더월드 리그 ----------
const UNDEAD = {
  reviveT: 3,          // 언데드가 죽고 유령으로 부활하기까지 (초)
  reveal: 2,           // 유령이 공격한 뒤 모습을 드러내는 시간 (초)
  heavyHp: 200,        // 유령이 약하게 때리는 대상: 체력이 이 값 이상이거나 건물
  heavyMul: 1 / 3,     // 그 대상에게 주는 피해 배율 (60 → 20)
  second: 0.5,         // 5증강: 두 번째로 부활한 유령의 공격력 배율
  secondWait: 1        // 5증강: 유령이 죽고 다시 부활하기까지 (초)
};
const UNDERWORLD_UNITS = {                          // 소환 카드가 아닌 특수 유닛
  ghost: { name: '유령', icon: '👻', cost: 0, hp: 80, atk: 60, spd: 10, rate: 0.8, range: 0, r: 11, trail: 5, ai: 'melee' },
  crow:  { name: '까마귀', icon: '🐦‍⬛', cost: 0, hp: 40, atk: 30, spd: 15, rate: 1.1, range: 0, r: 8, trail: 0, ai: 'melee' }
};

// ---------- 크리스마스 이벤트 ----------
const XMAS = {
  themeFrom: '2026-12-24', themeTo: '2026-12-31',   // 이 기간엔 눈·전구·산타 장식 (기기의 오늘 날짜 기준, 양 끝 날짜 포함)
  questFrom: '2026-12-26', questTo: '2026-12-26',   // 이 기간 안에 연승을 달성하면 크리스마스 팔레트 지급 (한 사람당 1개)
  streak: 5,                                         // 필요한 연승 수 (졌을 때 초기화, 무승부는 그대로)
  rewards: [                                         // 크리스마스 팔레트 보상 (전부 좋은 보상이에요. p는 상대적인 확률)
    { kind: 'color', p: 0.25 },                      // 크리스마스 한정 색상
    { kind: 'char', p: 0.30 },                       // 아직 없는 캐릭터
    { kind: 'tickets', p: 0.25, n: 2 },              // 증강권 n장
    { kind: 'gems', p: 0.20, list: [[200, .5], [300, .35], [500, .15]] }   // 보석 [개수, 확률]
  ],
  fallbackGems: 300                                  // 받을 수 없는 보상(이미 가진 색, 모든 캐릭터 보유 등)이 나오면 대신 주는 보석
};

// ---------- 이펙트 ----------
const FX = { level: 2, shake: true };   // level: 0 = 이펙트 끄기(가벼움) / 1 = 보통 / 2 = 화려하게.  shake: 화면 흔들림 켜기/끄기

// ---------- 오션 리그 ----------
const PIRATE = { push: 25, flagBoost: 1.5, flagTime: 3 };              // 해적선 1증강 밀어내는 속도 / 5증강 깃발: 아군 이속 배율과 지속시간(초)
const PIRATE_UNITS = {                                                  // 해적선이 부서지면 나오는 해적 (소환 카드가 아니에요)
  pirate: { name: '해적', icon: '🏴‍☠️', cost: 0, hp: 90, atk: 40, spd: 10, rate: 1, range: 0, r: 10, trail: 4, ai: 'melee' }
};