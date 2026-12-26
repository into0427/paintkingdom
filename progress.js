'use strict';
// ===== progress.js =====
// 통솔력 / 리그 / 전투 결과 처리 (결과 화면 2의 글 내용 포함).
// (이 파일만 바꿔서 올리면 돼요. 아래 줄의 버전 번호로 설정 화면에서 확인할 수 있어요)
FV['progress.js'] = '2026.12-xmas';

function leagueIdx(p) { let i = 0; LEAGUES.forEach((l, n) => { if (p >= l.min) i = n; }); return i; }

function unlockedPool(p) {                         // 이 통솔력에서 팔레트(와 AI)에 나올 수 있는 캐릭터
  const pool = BASE.filter(k => CFG.UNITS[k]);
  LEAGUES.forEach(l => { if (p >= l.min) l.unlock.forEach(k => { if (CFG.UNITS[k] && !pool.includes(k)) pool.push(k); }); });
  return pool;
}

function applyResult(a, b) {                       // 전투 결과를 통솔력에 반영
  const tot = a + b, d = tot ? Math.abs(a - b) / tot : 0;
  const delta = Math.round(POWER.ai - 2 + 4 * Math.min(1, d / .5));     // 점유율 차이에 따라 18~22
  const before = SAVE.power, lg0 = leagueIdx(SAVE.maxPower);
  const ch = a > b ? delta : a < b ? -delta : 0;
  SAVE.lossStreak = a < b ? (SAVE.lossStreak || 0) + 1 : a > b ? 0 : (SAVE.lossStreak || 0);   // 연패 횟수 (AI 연패 보호용)
  SAVE.power = Math.max(LEAGUES[lg0].min, SAVE.power + ch);              // 리그 바닥 아래로는 안 떨어짐
  SAVE.maxPower = Math.max(SAVE.maxPower, SAVE.power);
  const earned = Math.max(0, Math.floor(SAVE.maxPower / PALETTE_STEP) - SAVE.palGiven);
  SAVE.palGiven += earned; SAVE.palettes += earned;
  persist();
  const lg1 = leagueIdx(SAVE.maxPower);
  return { ch, real: SAVE.power - before, earned, promoted: lg1 > lg0 ? lg1 : -1 };
}

function showOutcome(a, b) {                       // 종료 화면에 통솔력/팔레트 결과 표시
  const r = applyResult(a, b), lg = LEAGUES[leagueIdx(SAVE.maxPower)];
  const lab = a > b ? '+' + r.ch : a < b ? (r.real === 0 ? '리그 바닥이라 유지' : r.real) : '무승부';
  let h = `👑 통솔력 <b>${SAVE.power}</b> (${lab}) · ${lg.name}`;
  if (r.promoted >= 0) {
    const names = LEAGUES[r.promoted].unlock.map(k => CFG.UNITS[k] && CFG.UNITS[k].name).filter(Boolean).join('·');
    h += `<br>🎉 ${LEAGUES[r.promoted].name} 승급!` + (names ? ` ${names}이(가) 팔레트에 나와요` : '');
  }
  if (r.earned) h += `<br>🎁 팔레트 +${r.earned}`;
  const drops = a > b ? LAB.dropWin : a < b ? LAB.dropLose : LAB.dropDraw;      // 판이 끝나면 물감 방울
  SAVE.drops = (SAVE.drops || 0) + drops; h += `<br>🧪 물감 방울 +${drops} (페인트 실험실에서 써요)`;
  h += xmasResult(a, b);
  evalMissions(missionCtx(a, b)).forEach(m => { h += `<br>✅ 미션 완료! ${m.txt} (+${MISSION_GEMS[m.lv - 1]}💎)`; });
  if (S.event) {                                   // 특별 지휘관 보상
    if (S.event.type === 'jackpot') {              // 보석 잭팟: 승패와 상관없이 처치 수 × 보석
      const g = S.event.kills * JACKPOT.gemsPerKill; SAVE.gems += g;
      h += `<br>💎 보석 잭팟! 처치 ${S.event.kills} × ${JACKPOT.gemsPerKill} = ${g}💎`;
    } else if (a > b) { SAVE.palettes += S.event.pal; h += `<br>⚡ 특별 지휘관을 쓰러뜨렸어요! 🎁 팔레트 +${S.event.pal}`; }
    else h += `<br>⚡ 특별 지휘관에게 졌어요… 다음엔 꼭!`;
  }
  persist();
  $('pinfo').innerHTML = h; syncOpal();
}

/* ---------- 크리스마스 이벤트 ---------- */
const xmasForce = /[?&]xmas\b/.test(location.search);                     // 주소 뒤에 ?xmas 를 붙이면 날짜와 상관없이 이벤트 테스트
function xmasToday() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function xmasThemeOn() { const t = xmasToday(); return xmasForce || (t >= XMAS.themeFrom && t <= XMAS.themeTo); }
function xmasQuestOn() { const t = xmasToday(); return xmasForce || (t >= XMAS.questFrom && t <= XMAS.questTo); }
function xmasState() { return (SAVE.xmas && typeof SAVE.xmas === 'object') ? SAVE.xmas : (SAVE.xmas = { streak: 0, day: '', claimed: false }); }

function xmasResult(a, b) {                         // 판이 끝날 때마다 연승 기록 → 달성하면 크리스마스 팔레트 지급
  if (!xmasQuestOn()) return '';
  const x = xmasState(), t = xmasToday();
  if (x.claimed) return '';
  if (x.day !== t) { x.day = t; x.streak = 0; }
  const prev = x.streak;
  if (a > b) x.streak++; else if (a < b) x.streak = 0;
  if (x.streak >= XMAS.streak) { x.claimed = true; SAVE.xmasPal = (SAVE.xmasPal || 0) + 1; return `<br>🎄 ${XMAS.streak}연승 달성! 🎁 크리스마스 팔레트를 받았어요! (팔레트 화면에서 열어요)`; }
  return `<br>🎄 크리스마스 연승 ${x.streak}/${XMAS.streak}` + (a < b && prev > 0 ? ' (연패로 초기화…)' : '');
}

function syncOpal() { $('opal').hidden = SAVE.palettes <= 0; $('opal').textContent = `🎨 팔레트 열기 (${SAVE.palettes})`; }