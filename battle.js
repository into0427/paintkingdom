'use strict';
// ===== battle.js =====
// 전투 계산 — 소환, 피해, 캐릭터별 행동(기사·궁수·런처 등), 투사체, 게임 시작/종료.
// (이 파일만 바꿔서 올리면 돼요. 아래 줄의 버전 번호로 설정 화면에서 확인할 수 있어요)
FV['battle.js'] = '2026.12-uw2';

function newGame(real) {
  S = { phase: 'prep', t: CFG.PREP, coin: [CFG.START_COIN, CFG.START_COIN],
        units: [], shots: [], fx: [], zones: [], holes: [], pads: [], moles: [], dusts: [], misses: [], blessZ: [], graves: [], parts: [], shake: 0, timers: [], stats: { summoned: {}, prepTypes: {}, battleSummons: 0, deaths: {}, kills: {}, killsTotal: 0, prepLeft: 0, crew: 0, pulled: 0, moleHits: 0, moleMiss: 0, moleTwice: 0, blessCast: 0, blessCrit: 0, clones: 0, cloneKills: 0 }, aiPool: unlockedPool(SAVE.maxPower), aiAugs: {}, owner: new Uint8Array(GW * GH), incomeT: 0, drag: null };
  S.event = real ? rollEvent() : null;               // 특별 지휘관 등장 여부 (진짜 게임을 시작할 때만 판정)
  S.cmd = pickCommander(); S.acc = aiAcc(S.cmd); FOE_NAME = S.cmd.name; aiPrep();   // AI 지휘관이 덱을 정하고 배치
  $('over').hidden = true;
}

function startBattle() {
  if (S.phase !== 'prep') return;
  S.phase = 'battle'; S.t = CFG.BATTLE; S.drag = null;
  S.stats.prepLeft = S.coin[0]; S.coin = [0, 0]; S.incomeT = 0; titanGuard();                  // 못 쓴 코인은 사라지고, 전투는 0코인에서 시작
}

function endBattle() {
  S.phase = 'over';
  let a = 0, b = 0;
  for (const t of S.owner) { if (t === 1) a++; else if (t === 2) b++; }
  const tot = S.owner.length;
  $('title').textContent = a > b ? '🎉 승리!' : a < b ? '😢 패배' : '🤝 무승부';
  $('result').innerHTML = `${esc(NICK)} <b>${(a / tot * 100).toFixed(1)}%</b><br>${S.event ? '⚡ ' : ''}${FOE_NAME} <b>${(b / tot * 100).toFixed(1)}%</b>`;
  showOutcome(a, b);
  startRes1(a, b);                                 // 결과 화면 1(점유율 애니메이션) 다음에 결과 화면 2가 나와요
}

const GATE_SKIP = ['castle', 'launcher', 'gate'];   // 건물류(캐슬·페인트런처·문 자신)는 천상의 문 효과를 받지 않아요
function spawn(team, type, x, y, free, mods) {
  if (type === 'mole') return spawnMole(team, x, y, free);   // 두더지는 유닛이 아니라 환경 오브젝트
  if (type === 'blackhole') { S.holes.push({ x, y, team, used: 0 }); return null; }   // 블랙홀은 유닛이 아니라 환경 오브젝트    // free = 소환 카드가 아닌 소환(캐슬/졸병), mods = 능력치 배율
  if (type === 'gate' && gateOf(team)) return null;           // 문은 팀당 1개
  let gate = null;                                          // 문이 있으면 카드로 소환한 캐릭터는 문에서 나와요 (건물 제외)
  if (S.phase === 'battle' && !free && !(mods && mods.clone) && CFG.UNITS[type] && !GATE_SKIP.includes(type)) {   // 전투 중에만 발동
    gate = gateOf(team);
    if (gate) { x = gate.x + (Math.random() - .5) * 16; y = gate.y + (team === 1 ? -1 : 1) * (gate.d.r + 10); }
  }
  let d = CFG.UNITS[type] || EXTRA[type];
  if (mods) { d = Object.assign({}, d); d.hp = Math.round(d.hp * (mods.hp || 1)); d.atk *= mods.atk || 1; d.spd *= mods.spd || 1; }
  if (team === 2 && S.event && S.event.mods) { const m = S.event.mods; d = Object.assign({}, d); d.hp = Math.round(d.hp * (m.hp || 1)); d.atk *= m.atk || 1; }   // 좀비/잭팟 이벤트 능력치
  const u = { team, type, d, x, y, hp: d.hp, max: d.hp, cd: 0, hit: 0,
    face: team === 1 ? -Math.PI / 2 : Math.PI / 2, turn: 0, wx: x, wy: y, wt: 0, acc: 0, spray: false, born: S.phase,
    card: team === 1 && !free, nobar: !!d.nobar, elite: !!(mods && mods.elite), shield: d.shield || 0, shMax: d.shield || 0, inv: (S.phase === 'battle' && !free) ? CFG.SPAWN_SHIELD : 0, rs: 'walk', hits: [], seed: Math.random() * TAU };
  if (!free) applyAug(u, team === 1 ? undefined : (S.aiAugs || {})[type]);   // 내 소환 카드는 해금한 증강, AI는 랜덤 증강이 자동 적용
  if (team === 2 && S.event) { if (S.event.type === 'zombie') { u.zombie = true; u.zgen = 0; } if (S.event.type === 'jackpot') u.glow = true; }
  if (u.d.rr) u.rr = u.d.rr; if (u.d.dr) u.dr = u.d.dr;
  if (type === 'gate' && u.au && u.au.includes(1)) u.hp = u.max = Math.round(u.max * 1.6);   // 튼튼한 문
  S.units.push(u);
  summonFx(u);
  if (gate) gateEmerge(gate, u);
  return u;
}

/* ---- 이펙트 도우미 (보이기만 하는 것들, 게임 결과에는 영향 없어요) ---- */
function burst(x, y, col, n, speed, size, life, up) {   // 페인트 방울이 사방으로 튀어요
  if (!FX.level || S.parts.length > 520) return;
  n = Math.ceil(n * (FX.level >= 2 ? 1 : .5));
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, v = speed * (.35 + Math.random() * .65);
    S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up || 0), r: size * (.6 + Math.random() * .7), c: Array.isArray(col) ? col[i % col.length] : col, life: life * (.7 + Math.random() * .5), max: life, g: up ? -40 : 260 });
  }
}
function addShake(a) { if (FX.shake && FX.level) S.shake = Math.max(S.shake || 0, a); }
function hitFx(e, dmg, src) {                           // 맞았을 때: 공격한 쪽 색 방울
  if (!FX.level || e.type === 'egg') return;
  const col = src ? HEX[src.team] : HEX[3 - e.team], big = dmg >= 90;
  burst(e.x, e.y, col, big ? 9 : 3, big ? 150 : 90, big ? 3 : 2.2, big ? .55 : .4);
  if (big) { S.fx.push({ x: e.x, y: e.y, t: 0, team: src ? src.team : 3 - e.team, r: e.d.r + 4, life: .25, shock: true }); if (dmg >= 140) addShake(.12); }
}
function deathFx(u) {                                  // 쓰러질 때: 색깔 물감이 팡!
  if (!FX.level) return;
  if (u.type === 'egg') { burst(u.x, u.y, '#fde68a', 5, 80, 2, .4); return; }
  const big = u.d.r >= 14, col = HEX[u.team];
  burst(u.x, u.y, [col, col, '#ffffff'], big ? 24 : 13, big ? 220 : 160, big ? 3.6 : 3, .75);
  S.fx.push({ x: u.x, y: u.y, t: 0, team: u.team, r: u.d.r + 8, life: .4, shock: true });
  if (big) addShake(.22);
}
function summonFx(u) {                                 // 전투 중 새로 나올 때: 빛나는 고리와 반짝이
  if (!FX.level || S.phase !== 'battle') return;
  S.fx.push({ x: u.x, y: u.y, t: 0, team: u.team, r: u.d.r + 10, life: .45, shock: true });
  burst(u.x, u.y + 4, ['#ffffff', '#fde047', HEX[u.team]], 8, 60, 2.4, .7, 90);
}
function stepFx(dt) {                                  // 방울/흔들림/끌려오는 적/발사체 꼬리
  S.shake = Math.max(0, (S.shake || 0) - dt);
  for (const p of S.parts) { p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= (1 - 2 * dt); }
  if (S.parts.length) S.parts = S.parts.filter(p => p.life > 0);
  if (FX.level) {
    for (const s of S.shots) {                         // 발사체 꼬리
      const c = s.k === 'wand' ? '#fde68a' : s.k === 'orb' ? '#c084fc' : s.k === 'seed' ? '#f9a8d4' : (s.k === 'parrow' && s.beam) ? '#67e8f9' : (s.k === 'arrow' || s.k === 'parrow') ? '#cbd5e1' : HEX[s.team];
      if (Math.random() < (FX.level >= 2 ? .7 : .35)) S.parts.push({ x: s.x, y: s.y - (s.z || 0), vx: (Math.random() - .5) * 20, vy: (Math.random() - .5) * 20, r: s.k === 'ball' || s.k === undefined ? 2.6 : 1.6, c, life: .3, max: .3, g: 0 });
    }
    if (FX.level >= 2) for (const z of S.zones) if (Math.random() < dt * 10) {   // 저주 장판: 보랏빛 연기가 피어올라요
      const a = Math.random() * TAU, r = z.r * Math.sqrt(Math.random());
      S.parts.push({ x: z.x + Math.cos(a) * r, y: z.y + Math.sin(a) * r, vx: 0, vy: -30, r: 2.6, c: Math.random() < .5 ? '#a78bfa' : '#6d28d9', life: .8, max: .8, g: -20 });
    }
  }
  for (const t of S.units) {                           // 해적킹에게 끌려오는 중인 적 (순간이동이 아니라 쭉 끌려와요)
    const p = t.pull; if (!p) continue;
    if (t.hp <= 0) { t.pull = null; continue; }
    p.t += dt; const k = Math.min(1, p.t / p.dur), e = 1 - Math.pow(1 - k, 3);
    t.x = p.sx + (p.tx - p.sx) * e; t.y = p.sy + (p.ty - p.sy) * e;
    t.stun = Math.max(t.stun || 0, .05);
    if (FX.level && Math.random() < .8) S.parts.push({ x: t.x, y: t.y, vx: 0, vy: 0, r: 2.4, c: '#fbbf24', life: .25, max: .25, g: 0 });   // 끌려오는 길의 금빛 잔상
    if (k >= 1) {
      t.pull = null;
      if (p.dmg) hurt(t, p.dmg, false, p.src);
      S.fx.push({ x: t.x, y: t.y, t: 0, team: p.src.team, r: t.d.r + 8, life: .35, shock: true });
      burst(t.x, t.y, ['#fbbf24', '#ffffff', HEX[p.src.team]], 9, 150, 2.8, .5); addShake(.12);
    }
  }
}

function pickSpot(team, type, yMin, yMax) {
  const r = UDEF(type).r; let x, y;
  for (let i = 0; i < 25; i++) {
    x = r + Math.random() * (W - 2 * r);
    y = Math.min(H - r, Math.max(r, yMin + Math.random() * (yMax - yMin)));
    if (!S.units.some(u => u.team === team && Math.hypot(u.x - x, u.y - y) < r + u.d.r + 4)) break;
  }
  return [x, y];
}

function buy(type) {
  const d = CFG.UNITS[type];
  if (S.phase === 'over' || S.coin[0] < d.cost) return;
  if (type === 'gate' && gateOf(1)) return;                   // 문은 팀당 1개
  S.coin[0] -= d.cost;
  { const st = S.stats; st.summoned[type] = (st.summoned[type] || 0) + 1; if (S.phase === 'battle') st.battleSummons++; else st.prepTypes[type] = 1; }
  const [x, y] = S.phase === 'prep' ? pickSpot(1, type, MID + 24, H - 20) : pickSpot(1, type, H - 40, H - 18);
  spawn(1, type, x, y);
}

function paint(x, y, r, team) {
  const cx = x / CELL, cy = y / CELL, cr = r / CELL;
  const x0 = Math.max(0, Math.floor(cx - cr)), x1 = Math.min(GW - 1, Math.ceil(cx + cr));
  const y0 = Math.max(0, Math.floor(cy - cr)), y1 = Math.min(GH - 1, Math.ceil(cy + cr));
  for (let yy = y0; yy <= y1; yy++)
    for (let xx = x0; xx <= x1; xx++)
      if ((xx + .5 - cx) ** 2 + (yy + .5 - cy) ** 2 <= cr * cr) S.owner[yy * GW + xx] = team;
}

function isHidden(e) { return !!e.stealth && !(e.revealT > 0); }      // 은신 중인 유령 (공격하기 전까지 적이 알아채지 못해요)

function near(u) {
  let b = null, bd = 1e9;
  for (const e of S.units) {
    if (e.team === u.team || e.hp <= 0) continue;
    if (e.inv > 0 || isHidden(e)) continue;        // 무적이거나 은신 중인 캐릭터는 타겟에서 제외
    const d = Math.hypot(e.x - u.x, e.y - u.y);
    if (d < bd) { bd = d; b = e; }
  }
  return [b, bd];
}

function moveTo(u, tx, ty, dt, sp) {
  const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy) || 1;
  const s = Math.min((sp || u.d.spd) * CFG.SPEED_SCALE * (u.cursed ? CFG.CURSE_MOVE : 1) * (u.spdMul || 1) * (u.padSpd || 1) * (u.gateFast > 0 ? 1.3 : 1) * (u.slowT > 0 ? .8 : 1) * dt, d);
  u.x += dx / d * s; u.y += dy / d * s;
}

const forward = (u, dt) => moveTo(u, u.x, u.team === 1 ? 0 : H, dt);

function calcDmg(e, dmg, ranged, cont) {           // 받는 피해 보정 (원거리 저항, 저주 장판 증폭, 갑옷)
  let m = 1;
  if (ranged && e.rr) m *= e.rr;
  if (e.amp) m *= 1 + e.amp;
  dmg *= m;
  if (e.dr && !cont) dmg = Math.max(Math.min(dmg, 5), dmg - e.dr);      // 갑옷: 한 번 맞을 때마다 일정량 감소 (지속 피해는 제외)
  return dmg;
}

function hurt(e, dmg, ranged, src, noRef) {        // 무적이면 무시, 쉴드가 있으면 쉴드만 깎임(남는 피해는 버려짐)
  if (e.inv > 0) return;
  if (ranged && src && src.dustT > 0 && Math.random() < (src.dustMiss || 0)) { S.misses.push({ x: e.x, y: e.y - e.d.r - 6, t: .7 }); if (src.team === 2) S.stats.moleMiss++; return; }   // 두더지 흙먼지 안에서 쏜 원거리 공격은 빗나가요
  if (src && src.type === 'ghost') {                  // 유령: 때리면 모습이 드러나고, 체력 200 이상·건물에게는 피해가 약해요
    src.revealT = (src.au && src.au.includes(3)) ? UNDEAD.reveal / 2 : UNDEAD.reveal;
    if (e.max >= UNDEAD.heavyHp || GATE_SKIP.includes(e.type)) dmg *= UNDEAD.heavyMul;
  }
  if (src && src.blessT > 0 && src.blessE) {        // 천사의 가호: 같은 공격은 한 번으로 세고, 정해진 횟수마다 보너스 피해
    if (src.blessAt !== S.t) { src.blessAt = S.t; src.blessN = (src.blessN || 0) + 1; src.blessCrit = src.blessN >= src.blessE; if (src.blessCrit) src.blessN = 0; }
    if (src.blessCrit) { if (src.team === 1) S.stats.blessCrit++; dmg *= 1 + src.blessB; S.fx.push({ x: e.x, y: e.y - e.d.r, t: 0, team: src.team, r: 11, spark: true }); }
  }
  dmg = calcDmg(e, dmg, ranged);
  e.hit = .12;
  if (src) e.lastHit = src;
  if (dmg > 0) hitFx(e, dmg, src);
  if (e.shield > 0) {
    if (e.shLeak) { const ab = Math.min(e.shield, dmg); e.shield -= ab; e.hp -= dmg - ab; }   // 마법 방패: 막아준 만큼만 흡수, 남는 피해는 본체로
    else e.shield -= dmg;
  } else e.hp -= dmg;
  if (e.thorn && src && !noRef && src.hp > 0) hurt(src, dmg * e.thorn, false, null, true);      // 가시: 받은 피해의 일부를 돌려줌
  if (e.type === 'chicken' && e.au && e.au.includes(4) && !(e.burstCd > 0) && e.hp > 0) { e.burstT = 3; e.burstCd = 5; }   // 놀란 가슴
}

function think(u, dt) {
  u.cd -= dt * (u.cursed ? CFG.CURSE_ATK : 1) * (u.atkMul || 1) * (u.blessT > 0 ? u.blessS : 1); if (u.hit > 0) u.hit -= dt; if (u.inv > 0) u.inv -= dt; if (u.slowT > 0) u.slowT -= dt; if (u.gateFast > 0) u.gateFast -= dt; if (u.revealT > 0) u.revealT -= dt;
  if (u.stun > 0) { u.stun -= dt; u.spray = false; return; }      // 경직 중에는 아무것도 못 함
  const D = u.d;
  if (D.tp && !u.tpDone) teleport(u);
  const [e, d] = near(u);
  if (D.ai === 'egg') return;                       // 알은 가만히 있는 어그로용 유닛
  if (D.ai === 'wander') return wander(u, dt);
  if (D.ai === 'flame') return flame(u, dt, e, d);
  if (D.ai === 'witch' || D.ai === 'mage') return cast(u, dt, e, d);
  if (D.ai === 'angel') return angel(u, dt, e, d);
  if (D.ai === 'reaper') return reaper(u, dt, e, d);
  if (D.ai === 'gate') { if (u.pulse > 0) u.pulse -= dt; return; }     // 문은 가만히 서서 빛나기만 해요
  if (D.ai === 'castle') return castle(u, dt, e, d);
  if (D.ai === 'ufo') return ufo(u, dt);
  if (D.ai === 'ship') return ship(u, dt);
  if (D.ai === 'pking') return pking(u, dt, e, d);
  if (D.ai === 'arma') return arma(u, dt, e, d);
  if (D.ai === 'flower') return bloom(u, dt, e, d);

  if (D.ai === 'melee') {                       // 기사: 가장 가까운 적에게 달려가 칼질, 지나간 길을 칠함
    if (e && d <= D.r + e.d.r + 3) { if (u.cd <= 0) { hurt(e, D.atk * (u.ambushReady ? 2 : 1), false, u); u.ambushReady = false; u.cd = D.rate; } }
    else if (e) moveTo(u, e.x, e.y, dt);
    else forward(u, dt);
    if (D.trail) paint(u.x, u.y, D.trail, u.team);

  } else if (D.ai === 'ranged') {                // 궁수: 사거리 안이면 발사, 아니면 적을 향해 전진
    if (e && d <= D.range) {
      if (u.cd <= 0) { fireArrow(u, e); u.cd = D.rate; }
    } else if (e) moveTo(u, e.x, e.y, dt);
    else forward(u, dt);

  } else if (u.cd <= 0) {                          // 페인트런처: 사거리 안에서 가장 먼 적을 노림
    let b = null, bd = -1;
    for (const x of S.units) {
      if (x.team === u.team || x.hp <= 0) continue;
      const dd = Math.hypot(x.x - u.x, x.y - u.y);
      if (dd <= D.range && dd > bd && !(x.inv > 0) && !isHidden(x)) { bd = dd; b = x; }
    }
    if (b) { S.shots.push({ k: 'ball', team: u.team, sx: u.x, sy: u.y, x: u.x, y: u.y, tx: b.x, ty: b.y, t: 0, z: 0, dmg: D.atk, d: D, src: u, rocket: !!(u.au && u.au.includes(4)), chain2: !!(u.au && u.au.includes(5)) }); u.cd = D.rate; }
  }
}

function castle(u, dt, e, d) {                     // 캐슬: 적이 반경 안에 있으면 일정 주기로 기사 소환
  const D = u.d;
  if (e && d <= D.range && u.cd <= 0) { spawn(u.team, D.summon, u.x, u.y, true, castleMods(u)); u.cd = D.rate; }
}

function pickChain(u) {                            // 아르마딜로: 구르기 연쇄 대상 (아직 안 맞춘 가장 가까운 적)
  let b = null, bd = 1e9;
  for (const e of S.units) {
    if (e.team === u.team || e.hp <= 0 || e.inv > 0 || isHidden(e) || u.hits.includes(e)) continue;
    const dd = Math.hypot(e.x - u.x, e.y - u.y) - e.d.r;
    if (dd <= u.d.chain && dd < bd) { bd = dd; b = e; }
  }
  return b;
}

function arma(u, dt, e, d) {
  const D = u.d;
  if (u.rs === 'roll') {                           // 구르는 중: 맞출 적이 없어지면 멈추고 쿨타임
    u.rtm -= dt;
    if (!u.rt || u.rt.hp <= 0 || u.rt.inv > 0) u.rt = pickChain(u);
    if (!u.rt || u.rtm <= 0) { endRoll(u); return; }
    moveTo(u, u.rt.x, u.rt.y, dt, D.rollSpd);
    paint(u.x, u.y, D.trail + 1, u.team);
    if (Math.hypot(u.rt.x - u.x, u.rt.y - u.y) <= D.r + u.rt.d.r + 2) {
      hurt(u.rt, D.atk, false, u); u.hits.push(u.rt); u.rt = pickChain(u); u.rtm = 2.5;
      if (!u.rt) endRoll(u);
    }
    return;
  }
  if (e) moveTo(u, e.x, e.y, dt); else forward(u, dt);
  paint(u.x, u.y, D.trail, u.team);
  if (u.rs === 'cool') { if (u.cd <= 0) u.rs = 'walk'; return; }
  if (e && d <= D.r + e.d.r + D.meet) { u.rs = 'roll'; u.rt = e; u.hits = []; u.rtm = 2.5; }
}

function bloom(u, dt, e, d) {                      // 꽃순이: 사거리 안이면 꽃씨 던지기, 아니면 걸으면서 도트 페인트
  const D = u.d;
  if (e && d <= D.range) {
    if (u.cd <= 0) { u.cd = D.rate; S.shots.push({ k: 'seed', team: u.team, sx: u.x, sy: u.y, x: u.x, y: u.y, tx: e.x, ty: e.y, t: 0, z: 0, dmg: D.atk, d: D, src: u, slow: !!(u.au && u.au.includes(4)), twice: !!(u.au && u.au.includes(5)) }); }
    return;
  }
  if (e) moveTo(u, e.x, e.y, dt); else forward(u, dt);
  u.acc += D.dots * dt;
  while (u.acc >= 1) {
    u.acc--;
    paint(u.x + (Math.random() - .5) * 2 * D.scatter, u.y + (Math.random() - .5) * 2 * D.scatter, D.dot, u.team);
  }
}

function teleport(u) {                             // 암살자: 처음 한 번, 반경 안에서 가장 먼 적에게 순간이동
  if (u.born === 'battle' && !u.d.lateTp) { u.tpDone = true; return; }
  let b = null, bd = -1;
  for (const e of S.units) {
    if (e.team === u.team || e.hp <= 0) continue;
    const dd = Math.hypot(e.x - u.x, e.y - u.y);
    if (dd <= u.d.tp && dd > bd && !(e.inv > 0) && !isHidden(e) && e.type !== 'egg') { bd = dd; b = e; }
  }
  if (!b) return;                                  // 반경 안에 적이 없으면 첫 적이 나타날 때까지 대기
  u.tpDone = true;
  S.fx.push({ x: u.x, y: u.y, t: 0, team: u.team, r: 12 });
  burst(u.x, u.y, ['#6b7280', '#9ca3af', '#1b1f3b'], 12, 90, 3.4, .6);          // 사라지는 연기
  u.x = b.x; u.y = b.y;
  S.fx.push({ x: u.x, y: u.y, t: 0, team: u.team, r: 12 });
  S.fx.push({ x: u.x, y: u.y, t: 0, team: u.team, r: 26, life: .35, shock: true });
  burst(u.x, u.y, ['#6b7280', '#9ca3af', HEX[u.team]], 12, 110, 3.4, .6);       // 나타나는 연기
  paint(u.x, u.y, u.d.tpPaint, u.team);
  if (u.au && u.au.includes(4)) u.inv = 1.5;                       // 연막탄: 순간이동 직후 무적
  if (u.au && u.au.includes(5)) u.ambushReady = true;              // 기습의 달인: 첫 공격 2배
}

function cast(u, dt, e, d) {                       // 마녀/마법사: 사거리 안이면 멈춰서 시전, 아니면 적을 향해 이동
  const D = u.d;
  if (e && d <= D.range) {
    if (u.cd <= 0) {
      u.cd = D.rate;
      if (D.ai === 'witch') castOrbs(u, e);
      else strike(u, e);
    }
  } else if (e) moveTo(u, e.x, e.y, dt);
  else forward(u, dt);
}

function strike(u, e) {                            // 마법사: 번개 한 방 (단일 피해 + 짧은 경직)
  const D = u.d;
  hurt(e, D.atk, true, u);
  if (!(e.inv > 0)) e.stun = Math.max(e.stun || 0, D.stun);
  paint(e.x, e.y, D.zap, u.team);
  S.fx.push({ x: e.x, y: e.y, t: 0, team: u.team, r: D.zap, bolt: true, life: .4 });
  burst(e.x, e.y, ['#fde047', '#ffffff'], 10, 170, 2.4, .45); addShake(.1);
  if (u.au && u.au.includes(5)) {                  // 체인 라이트닝: 가까운 다른 적 1명에게 튕김 (피해 30%)
    let b = null, bd = 1e9;
    for (const o of S.units) {
      if (o === e || o.team === u.team || o.hp <= 0 || o.inv > 0 || isHidden(o)) continue;
      const dd = Math.hypot(o.x - e.x, o.y - e.y);
      if (dd <= 50 && dd < bd) { bd = dd; b = o; }
    }
    if (b) { hurt(b, D.atk * .3, true, u); paint(b.x, b.y, D.zap, u.team); S.fx.push({ x: b.x, y: b.y, t: 0, team: u.team, r: D.zap, bolt: true }); }
  }
}

function wander(u, dt) {                           // 런치킨: 아레나 아무 곳이나 정해서 뛰어다니며 칠함
  if (Math.hypot(u.wx - u.x, u.wy - u.y) < 6 || (u.wt -= dt) <= 0) {
    u.wx = 15 + Math.random() * (W - 30); u.wy = 15 + Math.random() * (H - 30); u.wt = 3;
  }
  moveTo(u, u.wx, u.wy, dt);
  paint(u.x, u.y, u.d.trail, u.team);
}

const angDiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

function flame(u, dt, e, d) {                      // 소방관: 부채꼴 분사, 방향을 바꾸려면 잠깐 멈춤
  const D = u.d, HALF = D.cone / 2 * Math.PI / 180;
  u.spray = false;
  if (!e) { u.face = u.team === 1 ? -Math.PI / 2 : Math.PI / 2; forward(u, dt); return; }
  const ang = Math.atan2(e.y - u.y, e.x - u.x);
  if (d - e.d.r > D.range) {                       // 사거리 밖: 적을 향해 이동
    u.turn = 0; u.face = ang; moveTo(u, e.x, e.y, dt); return;
  }
  if (u.turn > 0) {                                // 방향 전환 중 (이 동안은 공격 못 함)
    u.turn -= dt; if (u.turn <= 0) u.face = ang;
    return;
  }
  if (angDiff(ang, u.face) > HALF + Math.atan2(e.d.r, d)) { u.turn = D.turn; return; }   // 적이 부채꼴 밖 → 방향 전환 시작
  u.spray = true;                                  // 분사: 부채꼴 안의 모든 적에게 초당 피해
  for (const t of S.units) {
    if (t.team === u.team || t.hp <= 0 || t.inv > 0) continue;
    const dx = t.x - u.x, dy = t.y - u.y, dd = Math.hypot(dx, dy) || 1;
    if (dd - t.d.r > D.range) continue;
    if (angDiff(Math.atan2(dy, dx), u.face) <= HALF + Math.atan2(t.d.r, dd)) { const v = calcDmg(t, D.atk * dt * (u.cursed ? CFG.CURSE_ATK : 1) * blessFlame(u), true, true); t.lastHit = u; if (t.shield > 0) t.shield -= v; else t.hp -= v; }
  }
  u.acc += D.dots * dt * (u.cursed ? CFG.CURSE_ATK : 1);                            // 부채꼴 안에 도트로 페인트 흩뿌리기
  while (u.acc >= 1) {
    u.acc--;
    const rr = D.range * Math.sqrt(Math.random()), aa = u.face + (Math.random() - .5) * 2 * HALF;
    paint(u.x + Math.cos(aa) * rr, u.y + Math.sin(aa) * rr, D.dot, u.team);
  }
}

function separate() {                              // 캐릭터끼리 겹치지 않게 살짝 밀어내기
  const a = S.units;
  for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
    const p = a[i], q = a[j]; if (p.hp <= 0 || q.hp <= 0) continue;
    let dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); const m = (p.d.r + q.d.r) * .9;
    if (d >= m) continue;
    if (d === 0) { dx = 1; dy = 0; d = 1; }
    const pf = p.d.spd ? 1 : 0, qf = q.d.spd ? 1 : 0, tot = pf + qf; if (!tot) continue;
    const push = m - d, nx = dx / d, ny = dy / d;
    p.x -= nx * push * pf / tot; p.y -= ny * push * pf / tot;
    q.x += nx * push * qf / tot; q.y += ny * push * qf / tot;
  }
  for (const u of a) { u.x = Math.min(W - u.d.r, Math.max(u.d.r, u.x)); u.y = Math.min(H - u.d.r, Math.max(u.d.r, u.y)); }
}

function stepShots(dt) {
  for (const s of S.shots) {
    if (s.k === 'orb') {                           // 마녀의 저주구: 맞은 상대만 피해, 떨어진 곳에 저주 장판
      if (s.tgt.hp > 0) { s.tx = s.tgt.x; s.ty = s.tgt.y; }
      const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy) || 1, st = 150 * dt;
      if (d <= st + s.tgt.d.r * .6) {
        if (s.tgt.hp > 0) hurt(s.tgt, s.dmg, true, s.src);
        const D = s.d || CFG.UNITS.witch;
        if (s.src && s.src.au && s.src.au.includes(5))     // 5증강 공평한 저주: 터진 곳 주변의 다른 적들도 20 범위 피해
          for (const o of S.units) if (o.team !== s.team && o !== s.tgt && o.hp > 0 && Math.hypot(o.x - s.tx, o.y - s.ty) <= D.zone + o.d.r) hurt(o, 20, true, s.src);
        paint(s.tx, s.ty, D.zone, s.team);
        S.zones.push({ x: s.tx, y: s.ty, r: D.zone, team: s.team, t: D.zoneTime, amp: s.amp || 0 });
        S.fx.push({ x: s.tx, y: s.ty, t: 0, team: s.team, r: D.zone * .5 });
        s.dead = true;
      } else { s.x += dx / d * st; s.y += dy / d * st; }
    } else if (s.k === 'seed') {                   // 꽃순이의 꽃씨: 떨어진 곳에서 적 피해 + 아군 회복
      s.t += dt / .6;
      const t = Math.min(s.t, 1);
      s.x = s.sx + (s.tx - s.sx) * t; s.y = s.sy + (s.ty - s.sy) * t; s.z = Math.sin(Math.PI * t) * 30;
      if (s.t >= 1) {
        const D = s.d || CFG.UNITS.flower;
        bloomAt(s.tx, s.ty, s.team, D, 1, s.src, s.slow, false);
        if (s.twice) S.timers.push({ t: .6, fn: () => bloomAt(s.tx, s.ty, s.team, D, .5, s.src, s.slow, true) });
        s.dead = true;
      }
    } else if (s.k === 'parrow') {                   // 관통 화살: 방향대로 쭉 날아가며 맞는 적을 모두 공격
      const st = (s.sp || 220) * dt;
      s.x += s.vx * st; s.y += s.vy * st; s.left -= st;
      paint(s.x, s.y, (s.d || CFG.UNITS.archer).arrow, s.team);
      for (const e of S.units) {
        if (e.team === s.team || e.hp <= 0 || e.inv > 0 || s.hit.includes(e)) continue;
        if (Math.hypot(e.x - s.x, e.y - s.y) <= e.d.r + 3) { s.hit.push(e); hurt(e, s.dmg, true, s.src); if (s.beam) S.fx.push({ x: e.x, y: e.y, t: 0, team: s.team, r: 9, spark: true }); }
      }
      if (s.left <= 0 || s.x < -20 || s.x > W + 20 || s.y < -20 || s.y > H + 20) s.dead = true;
    } else if (s.k === 'wand') {                   // 엔젤의 빛구슬: 단일 대상
      if (s.tgt.hp > 0) { s.tx = s.tgt.x; s.ty = s.tgt.y; }
      const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy) || 1, st = 200 * dt;
      if (d <= st + s.tgt.d.r * .6) { if (s.tgt.hp > 0) hurt(s.tgt, s.dmg, true, s.src); paint(s.tx, s.ty, 3, s.team); s.dead = true; }
      else { s.x += dx / d * st; s.y += dy / d * st; }
    } else if (s.k === 'arrow') {
      if (s.tgt.hp > 0) { s.tx = s.tgt.x; s.ty = s.tgt.y; }
      const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy), st = 220 * dt;
      s.a = Math.atan2(dy, dx);
      if (d <= st + s.tgt.d.r * .6) { if (s.tgt.hp > 0) hurt(s.tgt, s.dmg, true, s.src); paint(s.tx, s.ty, (s.d || CFG.UNITS.archer).arrow, s.team); s.dead = true; }
      else { s.x += dx / d * st; s.y += dy / d * st; paint(s.x, s.y, (s.d || CFG.UNITS.archer).arrow, s.team); }
    } else {
      s.t += dt / .9;
      const t = Math.min(s.t, 1);
      s.x = s.sx + (s.tx - s.sx) * t; s.y = s.sy + (s.ty - s.sy) * t; s.z = Math.sin(Math.PI * t) * 50;
      if (s.t >= 1) {
        boomAt(s.tx, s.ty, s.team, s.d || CFG.UNITS.launcher, s.dmg, s.src, 1);
        if (s.rocket && s.src && (s.src.rocketN || 0) < 13) { s.src.rocketN = (s.src.rocketN || 0) + 1; spawn(s.team, 'minion', s.tx, s.ty, true); }   // 로켓 배송: 런처 한 대당 최대 13명                       // 로켓 배송: 졸병 소환
        if (s.chain2) S.timers.push({ t: .6, fn: () => boomAt(s.tx, s.ty, s.team, s.d || CFG.UNITS.launcher, s.dmg, s.src, .75) });   // 연쇄 폭발
        s.dead = true;
      }
    }
  }
  S.shots = S.shots.filter(s => !s.dead);
  for (const f of S.fx) f.t += dt;
  S.fx = S.fx.filter(f => f.t < (f.life || .35));
}

function incomeEvery() {                           // 지금 시점의 코인 지급 간격(초) — CFG.INCOME_STEPS 참고
  const el = CFG.BATTLE - S.t;
  let v = CFG.INCOME_STEPS[0][1];
  for (const st of CFG.INCOME_STEPS) if (el >= st[0]) v = st[1];
  return v;
}

function update(dt) {
  S.t -= dt;
  if (S.phase === 'prep') { if (S.t <= 0) startBattle(); return; }

  S.incomeT += dt;
  while (S.incomeT >= incomeEvery()) {          // 5초마다 코인 +1 (플레이어, AI 모두)
    S.incomeT -= incomeEvery(); S.coin[0]++; S.coin[1] += aiIncome();
    // (AI 지원군은 아래 aiBattle이 판단해요)
  }
  S.aiT = (S.aiT || 0) - dt; if (S.aiT <= 0) { S.aiT = .8; aiBattle(); }       // AI 지휘관이 0.8초마다 상황을 보고 판단
  stepHoles(dt); stepPads(dt); stepMoles(dt); stepBless(dt); stepGraves(dt); stepBurn(dt);
  S.zones.forEach(z => z.t -= dt);                 // 저주 장판: 시간 지나면 사라지고, 안에 있는 적은 저주 상태
  S.zones = S.zones.filter(z => z.t > 0);
  for (const u of S.units) {
    let cu = false, amp = 0;
    if (!u.slowImm) for (const z of S.zones) if (z.team !== u.team && Math.hypot(u.x - z.x, u.y - z.y) <= z.r) { cu = true; amp = Math.max(amp, z.amp || 0); }
    u.cursed = cu; u.amp = amp;
  }
  for (const u of S.units) if (u.hp > 0) { think(u, dt); if (u.au) augTick(u, dt); }
  separate();
  stepShots(dt);
  stepFx(dt);
  S.timers.forEach(tm => { tm.t -= dt; if (tm.t <= 0) { tm.done = true; tm.fn(); } });
  S.timers = S.timers.filter(tm => !tm.done);
  processDeaths();
  S.units = S.units.filter(u => u.hp > 0);
  if (S.t <= 0) endBattle();
}

const EXTRA = (() => {                             // 소환 카드가 아닌 특수 유닛 (졸병 = 기사의 절반)
  const k = CFG.UNITS.knight;
  return { minion: { name: '졸병', icon: '👀', cost: 0, hp: Math.round(k.hp / 2), atk: Math.round(k.atk / 2), spd: k.spd, rate: k.rate, range: 0, r: 8, trail: Math.max(2, Math.round(k.trail / 2)), ai: 'melee' },
          egg: { name: '알', icon: '🥚', cost: 0, hp: 1, atk: 0, spd: 0, rate: 0, range: 0, r: 6, ai: 'egg', nobar: true } };
})();

function endRoll(u) { u.rs = 'cool'; u.cd = u.d.cool; if (u.au && u.au.includes(4)) u.shield = Math.min(u.shMax, u.shield + 120); }   // 재충전

function titanGuard() {                            // 타이탄 아군 보호: 전투 시작 때 타이탄 한 마리당 후방 아군 최대 4명에게 1회 방어 쉴드
  for (const t of S.units) {
    if (t.type !== 'titan' || !t.au || !t.au.includes(4)) continue;
    S.units.filter(o => o !== t && o.team === t.team && o.type !== 'titan' && o.hp > 0 && !o.guarded
        && Math.hypot(o.x - t.x, o.y - t.y) <= 100 && (t.team === 1 ? o.y >= t.y : o.y <= t.y))
      .sort((p, q) => Math.hypot(p.x - t.x, p.y - t.y) - Math.hypot(q.x - t.x, q.y - t.y))
      .slice(0, 4)
      .forEach(o => { o.guarded = true; o.shield = (o.shield || 0) + 1; o.shMax = Math.max(o.shMax || 0, o.shield); });
  }
}

function processDeaths() {                         // 죽은 캐릭터 처리 (흡혈, 자폭, 마녀의 유언)
  for (const u of S.units) {
    if (u.hp > 0 || u.dead) continue;
    u.dead = true;
    deathFx(u);
    if (u.type === 'undead' && !u.clone) graveFor(u, false);                                        // 언데드: 무덤 → 유령 부활 (천상의 문 복제체는 부활 못 해요)
    else if (u.type === 'ghost' && u.au && u.au.includes(5) && !u.second) graveFor(u, true);       // 5증강 저승 끝까지: 유령도 한 번 더 부활
    if (u.type === 'reaper') for (const c of S.units) if (c.owner === u && c.hp > 0) c.hp = 0;     // 리퍼가 쓰러지면 까마귀도 사라져요
    if (u.burn && u.burn.src && u.burn.src.au && u.burn.src.au.includes(5)) igniteNear(u);         // 5증강 불길 번짐
    if (u.team === 1 && u.card && !u.landed) S.stats.deaths[u.type] = (S.stats.deaths[u.type] || 0) + 1;
    if (u.team === 2 && u.type !== 'egg' && u.lastHit && u.lastHit.team === 1) { S.stats.kills[u.lastHit.type] = (S.stats.kills[u.lastHit.type] || 0) + 1; S.stats.killsTotal++; if (u.lastHit.clone) S.stats.cloneKills++; }
    if (u.team === 2 && S.event && S.event.type === 'jackpot' && u.type !== 'egg') S.event.kills++;   // 보석 잭팟: 처치 수 세기
    if (u.team === 1 && S.event && S.event.type === 'zombie' && u.lastHit && u.lastHit.zombie && (u.lastHit.zgen || 0) < ZOMBIE.maxGen && CFG.UNITS[u.type] && u.type !== 'castle') reviveZombie(u);   // 좀비에게 죽으면 적 좀비로 부활
    if (u.type === 'pirateship') shipCrew(u);                                                   // 해적선: 부서지거나 도착하면 해적 상륙
    if (u.type === 'pirateking' && u.au && u.au.includes(4) && !u.clone) spawn(u.team, 'pirate', u.x, u.y, true);   // 해적킹 4증강: 선장의 부름
    const k = u.lastHit;
    if (k && k.hp > 0 && k.vamp) k.hp = Math.min(k.max, k.hp + k.max * k.vamp);
    if (!u.au) continue;
    if (u.type === 'titan' && u.au.includes(5)) {
      for (const e of S.units) if (e.team !== u.team && e.hp > 0 && Math.hypot(e.x - u.x, e.y - u.y) <= 120) hurt(e, 50, true, null);
      for (let i = 0; i < 45; i++) { const a = Math.random() * TAU, r = 120 * Math.sqrt(Math.random()); paint(u.x + Math.cos(a) * r, u.y + Math.sin(a) * r, 3, u.team); }
      S.fx.push({ x: u.x, y: u.y, t: 0, team: u.team, r: 40 });
      S.fx.push({ x: u.x, y: u.y, t: 0, team: u.team, r: 90, life: .6, shock: true });
      burst(u.x, u.y, [HEX[u.team], '#ffffff'], 30, 280, 4, .9); addShake(.4);
    }
    if (u.type === 'witch' && u.au.includes(1)) {
      paint(u.x, u.y, u.d.zone, u.team);
      S.zones.push({ x: u.x, y: u.y, r: u.d.zone, team: u.team, t: u.d.zoneTime, amp: u.au.includes(4) ? .1 : 0 });
    }
  }
}

/* ---- 외계인 이벤트 / 좀비 부활 ---- */
Object.assign(EXTRA, ALIEN_UNITS);                  // 외계인 전용 유닛을 특수 유닛 목록에 추가
const UDEF = t => CFG.UNITS[t] || EXTRA[t];          // 소환 카드든 특수 유닛이든 능력치 찾기

function ufo(u, dt) {                              // UFO: 일정 주기로 외계인을 만들어요 (UFO 하나당 살아있는 외계인 수 제한)
  u.kids = (u.kids || []).filter(k => k.hp > 0);
  u.ut = (u.ut === undefined ? ALIEN.ufoEvery * .5 : u.ut) - dt;
  if (u.ut <= 0 && u.kids.length < ALIEN.ufoCap) {
    u.ut = ALIEN.ufoEvery; u.flip = !u.flip;
    u.kids.push(spawn(u.team, u.flip ? 'slime' : 'raygun', u.x, u.y, true));
    S.fx.push({ x: u.x, y: u.y, t: 0, team: u.team, r: 10 });
  }
}


function reviveZombie(u) {                         // 쓰러진 아군이 그 자리에서 적 좀비로 부활
  const z = spawn(2, u.type, u.x, u.y, true);
  z.zombie = true; z.zgen = (u.lastHit.zgen || 0) + 1; z.hp = Math.max(1, Math.round(z.max * ZOMBIE.reviveHp));
  S.fx.push({ x: u.x, y: u.y, t: 0, team: 2, r: 14 });
}

/* ---- 오션 리그: 해적선 / 해적킹 / 블랙홀(환경) ---- */
Object.assign(EXTRA, PIRATE_UNITS);
Object.assign(EXTRA, UNDERWORLD_UNITS);

function ship(u, dt) {                             // 해적선: 무지성으로 적진을 향해 곧장 돌진 (공격 없음). 적 후방에 도착하면 상륙
  const D = u.d, A = n => u.au && u.au.includes(n), dir = u.team === 1 ? -1 : 1;
  moveTo(u, u.x, u.y + dir * 100, dt);
  paint(u.x, u.y, D.trail, u.team);
  if (A(1)) for (const t of S.units) {             // 쇄빙 돌격: 닿은 적을 조금씩 밀어냄 (타이탄은 절반)
    if (t.team === u.team || t.hp <= 0 || !t.d.spd) continue;
    const dx = t.x - u.x, dy = t.y - u.y, dd = Math.hypot(dx, dy) || 1;
    if (dd > D.r + t.d.r + 3) continue;
    const k = PIRATE.push * dt * (t.type === 'titan' ? .5 : 1) / dd; t.x += dx * k; t.y += dy * k;
  }
  if (A(4)) {                                      // 해적 깃발: 지나간 길 위에서 아군이 빨라짐
    u.padT = (u.padT || 0) - dt;
    if (u.padT <= 0) { u.padT = .25; (S.pads = S.pads || []).push({ x: u.x, y: u.y, r: 22, t: PIRATE.flagTime, team: u.team }); }
  }
  if (u.team === 1 ? u.y <= 34 : u.y >= H - 34) { u.landed = true; u.hp = 0; }      // 도착: 배가 해체되며 해적이 상륙
}

function shipCrew(u) {
  if (u.clone) return;                              // 복제체는 해적을 못 데려와요                             // 해적선이 부서지거나 도착하면 해적이 그 자리에 상륙
  const au = u.au || [], n = au.includes(5) ? 3 : 2, mods = au.includes(3) ? { hp: 1.3, atk: 1.3 } : undefined;
  for (let i = 0; i < n; i++) spawn(u.team, 'pirate', u.x + (i - (n - 1) / 2) * 14, u.y, true, mods);
  if (u.team === 1) S.stats.crew += n;
  S.fx.push({ x: u.x, y: u.y, t: 0, team: u.team, r: 22 });
  S.fx.push({ x: u.x, y: u.y, t: 0, team: u.team, r: 46, life: .5, shock: true });
  burst(u.x, u.y, ['#a16207', '#d4a15a', '#78350f'], 16, 200, 3.4, .8); addShake(.18);   // 나무 파편
}

function pking(u, dt, e, d) {                      // 해적킹: 가까운 적에게 다가가 갈고리를 휘둘러요 (부채꼴 광역 피해, 3번째 공격마다 적을 끌어옴)
  const D = u.d;
  if (u.swing > 0) u.swing -= dt;
  if (e && d <= D.range) { if (u.cd <= 0) { u.cd = D.rate; hookSwing(u, e); } }
  else if (e) moveTo(u, e.x, e.y, dt);
  else forward(u, dt);
  if (D.trail) paint(u.x, u.y, D.trail, u.team);
}

function hookSwing(u, e) {
  const D = u.d, A = n => u.au && u.au.includes(n);
  u.hn = (u.hn || 0) + 1;
  const pull = u.hn % D.pullEvery === 0, ang = Math.atan2(e.y - u.y, e.x - u.x), half = D.cone / 2 * Math.PI / 180;
  const mult = pull && A(3) ? 1.6 : 1;             // 3증강: 끌어오기 공격의 피해 +60%
  const pulled = new Set();
  if (pull) {                                      // 3번째 공격: 앞쪽 반경 안의 적들을 갈고리 사슬로 쭉 끌어와요 (도착하면 피해)
    const pr = D.pullRange * (A(5) ? 1.25 : 1);
    S.fx.push({ x: u.x, y: u.y, t: 0, team: u.team, life: .75, fan: true, ang, half, range: pr });      // 부채꼴 모양으로 퍼지는 황금빛 갈고리 영역
    burst(u.x + Math.cos(ang) * 30, u.y + Math.sin(ang) * 30, ['#fbbf24', '#ffffff'], 14, 200, 3, .6); addShake(.28);
    for (const t of S.units) {
      if (t.team === u.team || t.hp <= 0 || t.inv > 0 || !t.d.spd || t.pull) continue;
      const dx = t.x - u.x, dy = t.y - u.y, dd = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      if (dd > pr || dd < D.r + t.d.r + 2 || angDiff(a, ang) > Math.PI / 2) continue;
      const rel = Math.atan2(Math.sin(a - ang), Math.cos(a - ang)), na = ang + Math.max(-half * .8, Math.min(half * .8, rel)), k = D.r + t.d.r + 4;
      const dur = .22 + dd / pr * .16;
      t.pull = { sx: t.x, sy: t.y, tx: u.x + Math.cos(na) * k, ty: u.y + Math.sin(na) * k, t: 0, dur, src: u, dmg: D.atk * mult };
      t.stun = Math.max(t.stun || 0, dur + (A(5) ? .5 : .05));
      pulled.add(t); if (u.team === 1) S.stats.pulled++;
      S.fx.push({ t: 0, team: u.team, life: dur + .3, chain: true, a: u, b: t });                         // 사슬
    }
  }
  for (const t of S.units) {
    if (t.team === u.team || t.hp <= 0 || pulled.has(t)) continue;
    const dx = t.x - u.x, dy = t.y - u.y, dd = Math.hypot(dx, dy);
    if (dd > D.range + t.d.r * .5 || angDiff(Math.atan2(dy, dx), ang) > half) continue;
    hurt(t, D.atk * mult, false, u);
  }
  u.swing = .25; u.swingAng = ang;
}

function stepHoles(dt) {                           // 블랙홀: 체력도 타게팅도 없는 환경 오브젝트. 상대를 끌어당기며, 끌어당긴 만큼 수명이 줄어요
  for (const h of S.holes) {
    const pr = ALIEN.pullRange * (.6 + .4 * (h.life === undefined ? 1 : h.life));
    let n = 0;
    for (const e of S.units) {
      if (e.team === h.team || e.hp <= 0 || e.d.alien || !e.d.spd) continue;
      const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy);
      if (d > pr || d < 8) continue;
      e.x += dx / d * ALIEN.pull * dt; e.y += dy / d * ALIEN.pull * dt;
      if (!e.slowImm) e.slowT = Math.max(e.slowT || 0, .12);
      n++;
    }
    h.used += n * dt;
    if (n && h.since === undefined) h.since = 0;
    if (h.since !== undefined) h.since += dt;
    h.life = 1 - Math.max(h.used / ALIEN.holeBudget, (h.since || 0) / ALIEN.holeMaxTime);
    if (h.life <= 0) h.dead = true;
  }
  S.holes = S.holes.filter(h => !h.dead);
}

function stepPads(dt) {                            // 해적 깃발 자리: 그 위의 아군은 빨라져요
  S.pads = (S.pads || []).filter(p => (p.t -= dt) > 0);
  for (const u of S.units) u.padSpd = S.pads.some(p => p.team === u.team && Math.hypot(u.x - p.x, u.y - p.y) <= p.r) ? PIRATE.flagBoost : 1;
}

/* ---------- 두더지 ---------- */
function spawnMole(team, x, y, free) {
  const list = free ? null : (team === 1 ? SAVE.augs.mole : (S.aiAugs || {}).mole);
  const au = (list || []).slice(), A = n => au.includes(n), D = Object.assign({}, CFG.UNITS.mole);
  if (A(1)) { D.burst *= 1.25; D.paintR *= 1.25; }
  if (A(2)) D.atk *= 1.3;
  if (A(3)) D.dust *= 1.5;
  if (A(4)) { D.trig *= 1.5; D.delay = 0.1; }
  const m = { team, type: 'mole', x, y, d: D, au, st: 'hide', t: 0, uses: A(5) ? 2 : 1, seed: Math.random() * TAU };
  (S.moles = S.moles || []).push(m);
  return m;
}
function moleTarget(m) {                           // 5증강: 적이 가장 멀리 있는 랜덤 자리로 (적 한가운데로는 안 가요)
  const foes = S.units.filter(e => e.team !== m.team && e.hp > 0 && e.type !== 'egg');
  let best = [m.x, m.y], bd = -1;
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * TAU, r = 70 + Math.random() * 60;
    const x = Math.min(W - 14, Math.max(14, m.x + Math.cos(a) * r)), y = Math.min(H - 14, Math.max(14, m.y + Math.sin(a) * r));
    let md = 1e9; for (const e of foes) md = Math.min(md, Math.hypot(e.x - x, e.y - y));
    if (md > bd) { bd = md; best = [x, y]; }
  }
  return best;
}

function popMole(m) {
  const D = m.d;
  paint(m.x, m.y, D.paintR, m.team);
  for (const e of S.units) if (e.team !== m.team && e.hp > 0 && Math.hypot(e.x - m.x, e.y - m.y) <= D.burst + e.d.r) { hurt(e, D.atk, false, m); if (m.team === 1) S.stats.moleHits++; }
  m.pops = (m.pops || 0) + 1; if (m.team === 1 && m.pops === 2) S.stats.moleTwice++;
  (S.dusts = S.dusts || []).push({ x: m.x, y: m.y, r: D.dustR, t: D.dust, team: m.team, slow: D.slow, miss: D.miss });
  S.fx.push({ x: m.x, y: m.y, t: 0, team: m.team, r: D.burst, life: 0.5, shock: true });
  burst(m.x, m.y, ['#8b6b4a', '#6b4f33', '#c9a46c', HEX[m.team]], 26, 230, 4, 0.9); addShake(0.2);
  m.uses--; m.st = 'pop'; m.t = 0.55;
}

function stepMoles(dt) {
  S.dusts = (S.dusts || []).filter(z => (z.t -= dt) > 0);
  for (const u of S.units) {                       // 흙먼지 안의 적: 감속 + 원거리 빗나감
    u.dustT = Math.max(0, (u.dustT || 0) - dt);
    for (const z of S.dusts) if (z.team !== u.team && Math.hypot(u.x - z.x, u.y - z.y) <= z.r + u.d.r * 0.5) { u.dustT = 0.25; u.dustSlow = z.slow; u.dustMiss = z.miss; }
    if (u.dustT > 0 && !u.slowImm) u.padSpd = (u.padSpd || 1) * (u.dustSlow || 1);
  }
  if (FX.level) for (const z of S.dusts) if (Math.random() < dt * 14) {   // 피어오르는 흙먼지
    const a = Math.random() * TAU, r = z.r * Math.sqrt(Math.random());
    S.parts.push({ x: z.x + Math.cos(a) * r, y: z.y + Math.sin(a) * r, vx: 0, vy: -22, r: 3, c: Math.random() < 0.5 ? '#a07c50' : '#7c5a3a', life: 0.9, max: 0.9, g: -10 });
  }
  for (const m of S.moles || []) {
    const D = m.d;
    if (m.st === 'hide') {
      if (S.phase !== 'battle') continue;
      const hit = S.units.some(e => e.team !== m.team && e.hp > 0 && e.d.spd > 0 && e.type !== 'egg' && Math.hypot(e.x - m.x, e.y - m.y) <= D.trig + e.d.r * 0.5);
      if (hit) { m.st = 'warn'; m.t = D.delay; }
    } else if (m.st === 'warn') {
      m.t -= dt;
      if (Math.random() < 0.5) burst(m.x, m.y, '#8b6b4a', 1, 50, 2.4, 0.4);
      if (m.t <= 0) popMole(m);
    } else if (m.st === 'pop') {
      m.t -= dt;
      if (m.t <= 0) {
        if (m.uses > 0) { const q = moleTarget(m); m.sx = m.x; m.sy = m.y; m.tx = q[0]; m.ty = q[1]; m.st = 'crawl'; m.t = D.crawl; }
        else m.gone = true;
      }
    } else if (m.st === 'crawl') {
      m.t -= dt; const k = 1 - Math.max(0, m.t) / D.crawl;
      m.x = m.sx + (m.tx - m.sx) * k; m.y = m.sy + (m.ty - m.sy) * k;
      if (m.t <= 0) { m.st = 'hide'; burst(m.x, m.y, ['#8b6b4a', '#c9a46c'], 8, 60, 2.6, 0.5); }
    }
  }
  if (S.moles) S.moles = S.moles.filter(m => !m.gone);
  S.misses = (S.misses || []).filter(x => (x.t -= dt) > 0);
}

/* ---------- 엔젤 ---------- */
function blessFlame(u) { return u.blessT > 0 ? u.blessS * (1 + u.blessB / u.blessE) : 1; }   // 소방관(지속 피해): 공속 보너스와 보너스 피해를 합친 만큼 화력 증가

function angel(u, dt, e, d) {                       // 엔젤: 궁수처럼 쏘면서, 주기적으로 아군이 모인 곳에 가호 장판을 펼침
  const D = u.d, A = n => (u.au || []).includes(n);
  u.bCd = (u.bCd == null ? 1 : u.bCd) - dt;         // 첫 가호는 1초 뒤
  if (u.bCd <= 0) u.bCd = castBless(u, A) ? D.bcool * (A(2) ? .7 : 1) : .5;
  if (e && d <= D.range) {
    if (u.cd <= 0) { S.shots.push({ k: 'wand', team: u.team, x: u.x, y: u.y, tgt: e, tx: e.x, ty: e.y, dmg: D.atk, a: 0, d: D, src: u }); u.cd = D.rate; }
  } else if (e) moveTo(u, e.x, e.y, dt);
  else forward(u, dt);
  if (D.trail) paint(u.x, u.y, D.trail, u.team);
}

function castBless(u, A) {                          // 근처에서 아군이 가장 많이 모인 곳에 장판 (아군 2명 이상일 때만)
  const D = u.d, R = D.br * (A(1) ? 1.25 : 1);
  const ally = b => b.team === u.team && b.hp > 0 && b.type !== 'egg';
  let best = null, bn = 0;
  for (const a of S.units) {
    if (!ally(a) || Math.hypot(a.x - u.x, a.y - u.y) > 140) continue;
    let n = 0; for (const b of S.units) if (ally(b) && Math.hypot(b.x - a.x, b.y - a.y) <= R) n++;
    if (n > bn) { bn = n; best = a; }
  }
  if (!best || bn < 2) return false;
  if (u.team === 1) S.stats.blessCast++;
  S.blessZ.push({ x: best.x, y: best.y, r: R, t: D.bzone, max: D.bzone, team: u.team, spd: D.bspd, bonus: D.bonus * (A(3) ? 1.5 : 1), every: A(4) ? 2 : D.every, heal: A(5) ? D.bheal : 0 });
  S.fx.push({ x: best.x, y: best.y, t: 0, team: u.team, r: R * .7, life: .6, shock: true });
  burst(best.x, best.y, ['#fde047', '#ffffff', '#fef3c7'], 14, 90, 2.6, .8, 60);
  return true;
}

function stepBless(dt) {                            // 가호 장판 안의 아군에게 효과 부여 (겹쳐도 중첩 안 됨)
  S.blessZ = S.blessZ.filter(z => (z.t -= dt) > 0);
  for (const u of S.units) {
    if (u.blessT > 0) u.blessT -= dt;
    for (const z of S.blessZ) {
      if (z.team !== u.team || u.type === 'egg' || u.hp <= 0 || Math.hypot(u.x - z.x, u.y - z.y) > z.r + u.d.r * .5) continue;
      u.blessT = .3; u.blessS = z.spd; u.blessB = z.bonus; u.blessE = z.every;
      if (z.heal) u.hp = Math.min(u.max, u.hp + u.max * z.heal * dt);
    }
  }
  if (FX.level) for (const z of S.blessZ) if (Math.random() < dt * 12) {
    const a = Math.random() * TAU, r = z.r * Math.sqrt(Math.random());
    S.parts.push({ x: z.x + Math.cos(a) * r, y: z.y + Math.sin(a) * r, vx: 0, vy: -26, r: 2.2, c: Math.random() < .5 ? '#fde047' : '#ffffff', life: .9, max: .9, g: -10 });
  }
}

/* ---------- 천상의 문 ---------- */
function gateOf(team) { return S.units.find(u => u.type === 'gate' && u.team === team && u.hp > 0); }

function gateEmerge(g, u) {                         // 문에서 캐릭터가 나올 때: 체력 1 복제체도 함께 + 빛기둥
  const au = g.au || [], A = n => au.includes(n), list = [u];
  const x2 = g.x + (Math.random() < .5 ? -1 : 1) * (18 + Math.random() * 8), y2 = g.y + (g.team === 1 ? -1 : 1) * (g.d.r + 10);
  const c = spawn(u.team, u.type, x2, y2, true, { clone: true, atk: A(2) ? .75 : g.d.cloneAtk });   // free=true: 증강 없이 복제
  if (c) {
    const full = c.max;
    c.clone = true; c.card = false; c.nobar = true; c.shield = 0; c.shMax = 0;       // 복제체: 죽어도 사망 기록 없음, 체력바 없음
    c.hp = c.max = A(5) ? Math.max(1, Math.round(full * .25)) : g.d.cloneHp;
    c.d = Object.assign({}, c.d, { trail: 0, arrow: 0 });                               // 색칠 안 함
    c.inv = u.inv;                                                                       // 소환 직후 보호막은 원본과 같게
    list.push(c); if (u.team === 1) S.stats.clones++;
  }
  for (const q of list) { if (A(4)) q.inv = Math.max(q.inv || 0, 2); if (A(3)) q.gateFast = 3; }
  g.pulse = .6;
  S.fx.push({ x: g.x, y: g.y, t: 0, team: g.team, life: .6, gateBeam: true, r: g.d.r });
  burst(g.x, g.y - 6, ['#fde047', '#ffffff', '#fef3c7', HEX[g.team]], 16, 120, 2.8, .8, 80);
}

/* ---------- 언더월드 리그 ---------- */
function graveFor(u, second) {                      // 쓰러진 자리에 무덤을 만들어요
  const au = u.au || [], wait = second ? UNDEAD.secondWait : (au.includes(2) ? UNDEAD.reviveT - 1 : UNDEAD.reviveT);
  S.graves.push({ x: u.x, y: u.y, team: u.team, t: wait, max: wait, au, second });
  burst(u.x, u.y, ['#3b4a8a', '#8aa0ff', '#1b1f3b'], 8, 70, 2.6, .6);
}

function stepGraves(dt) {
  for (const g of S.graves) {
    g.t -= dt;
    if (g.t <= 0 && !g.done) { g.done = true; reviveGhost(g); }
    else if (FX.level && Math.random() < dt * 8) S.parts.push({ x: g.x + (Math.random() - .5) * 12, y: g.y, vx: 0, vy: -26, r: 2, c: Math.random() < .5 ? '#8aa0ff' : '#3b4a8a', life: .7, max: .7, g: -12 });
  }
  if (S.graves.length) S.graves = S.graves.filter(g => !g.done);
}

function reviveGhost(g) {                           // 무덤에서 잉크 유령이 일어나요
  const A = n => g.au.includes(n);
  const gh = spawn(g.team, 'ghost', g.x, g.y, true, { atk: (A(4) ? 1.2 : 1) * (g.second ? UNDEAD.second : 1) });
  if (!gh) return;
  gh.au = g.au.slice(); gh.second = g.second; gh.stealth = true; gh.revealT = 0;
  S.fx.push({ x: g.x, y: g.y, t: 0, team: g.team, r: 26, life: .6, shock: true });
  burst(g.x, g.y, ['#8aa0ff', '#3b4a8a', '#ffffff', '#1b1f3b'], 18, 150, 3, .8, 30); addShake(.12);
}

function ignite(e, src) {                           // 영구 화상: 쉴드·피해 감소를 무시하고 체력을 직접 깎아요 (겹쳐도 한 번만)
  if (!e || e.hp <= 0 || e.type === 'egg') return;
  const dps = (src && src.d && src.d.burn) || 10;
  if (!e.burn || e.burn.dps < dps) e.burn = { src, dps }; else e.burn.src = src;
}

function igniteNear(u) {                            // 5증강 불길 번짐: 화상으로 죽은 자리 근처의 같은 팀(적)에게 화상 전파
  for (const o of S.units) if (o.team === u.team && o !== u && o.hp > 0 && !o.burn && Math.hypot(o.x - u.x, o.y - u.y) <= 40 + o.d.r) ignite(o, u.burn.src);
  S.fx.push({ x: u.x, y: u.y, t: 0, team: 3 - u.team, r: 40, life: .45, shock: true });
  burst(u.x, u.y, ['#7be0ff', '#3b6bff', '#ffffff'], 12, 140, 2.8, .6, 40);
}

function stepBurn(dt) {
  for (const u of S.units) {
    if (!u.burn || u.hp <= 0 || u.inv > 0) continue;
    u.hp -= u.burn.dps * dt; u.lastHit = u.burn.src;
    if (FX.level && Math.random() < dt * 14) S.parts.push({ x: u.x + (Math.random() - .5) * u.d.r * 1.6, y: u.y - u.d.r * .2, vx: (Math.random() - .5) * 20, vy: -38, r: 2.8, c: Math.random() < .5 ? '#7be0ff' : '#3b6bff', life: .6, max: .6, g: -20 });
  }
}

function hellfire(u, e) {                           // 리퍼의 공격: 마법진이 깔리고 → 검푸른 지옥불 기둥이 내려꽂힘 → 직격 + 영구 화상
  S.fx.push({ x: e.x, y: e.y, t: 0, team: u.team, life: .95, hell: true, r: e.d.r });
  S.timers.push({ t: .38, fn: () => {
    S.fx.push({ x: e.x, y: e.y, t: 0, team: u.team, r: e.d.r + 16, life: .5, shock: true });
    burst(e.x, e.y, ['#7be0ff', '#3b6bff', '#ffffff', '#1b1f3b'], 16, 170, 3, .7, 50); addShake(.1);
    if (e.hp <= 0) return;
    hurt(e, u.d.atk, true, u); ignite(e, u);
  } });
}

function reaper(u, dt, e, d) {                      // 리퍼: 사거리에서 지옥불을 떨구고, 주기적으로 까마귀 2마리를 불러요
  const D = u.d, A = n => (u.au || []).includes(n);
  u.crowT = (u.crowT == null ? D.crowFirst : u.crowT) - dt;
  if (u.crowT <= 0) {
    u.crowT = D.crowEvery * (A(3) ? .75 : 1);
    u.crows = (u.crows || []).filter(c => c.hp > 0 && !c.dead);
    const n = Math.min(2, D.crowCap - u.crows.length);
    for (let i = 0; i < n; i++) {
      const c = spawn(u.team, 'crow', u.x + (i ? 13 : -13), u.y + (u.team === 1 ? -8 : 8), true, A(2) ? { hp: 1.25 } : undefined);
      if (c) { c.owner = u; u.crows.push(c); }
    }
    if (n > 0) { S.fx.push({ x: u.x, y: u.y, t: 0, team: u.team, r: 22, life: .5, shock: true }); burst(u.x, u.y, ['#1b1838', '#5b4a9a', '#ff4d4d'], 10, 110, 2.6, .6, 20); }
  }
  if (e && d <= D.range) { if (u.cd <= 0) { hellfire(u, e); u.cd = D.rate; } }
  else if (e) moveTo(u, e.x, e.y, dt);
  else forward(u, dt);
  if (D.trail) paint(u.x, u.y, D.trail, u.team);
}