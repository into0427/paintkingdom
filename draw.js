'use strict';
// ===== draw.js =====
// 게임 화면 그리기 — 캐릭터 그림, 페인트 칠, 금속 광택, 이펙트.
// (이 파일만 바꿔서 올리면 돼요. 아래 줄의 버전 번호로 설정 화면에서 확인할 수 있어요)
FV['draw.js'] = '2026.12-uw2';

function renderPaint() {
  const d = img.data, o = S.owner, sh = SHINE.on, sw0 = (clock * 38) % (GW + GH * .6 + 60) - 30, tk = Math.floor(clock * 7) * 40503, jp = !!(S && S.event && S.event.type === 'jackpot' && screen === 'game');
  for (let i = 0; i < o.length; i++) {
    const t = o[i], j = i * 4;
    if (!t) { d[j + 3] = 0; continue; }
    const c = COL[t];
    if (t === 1 && sh) {                           // 금속 광택: 결을 따라 일렁이고, 빛줄기가 대각선으로 쓸고 지나가고, 가끔 반짝여요
      const u = (i % GW) + ((i / GW) | 0) * .6, wave = .94 + .06 * Math.sin(u * .35 - clock * .8);
      const k = Math.min(1, Math.max(0, 1 - Math.abs(u - sw0) / 10) * .6 + ((((i * 2654435761) ^ tk) >>> 0) % 420 === 0 ? .5 : 0));
      d[j] = Math.min(255, c[0] * wave + (255 - c[0]) * k); d[j + 1] = Math.min(255, c[1] * wave + (255 - c[1]) * k); d[j + 2] = Math.min(255, c[2] * wave + (255 - c[2]) * k);
    } else if (t === 2 && jp) {                    // 다이아몬드 페인트: 가끔 반짝여요
      const g2 = ((((i * 2654435761) ^ tk) >>> 0) % 300 === 0) ? .8 : 0;
      d[j] = c[0] + (255 - c[0]) * g2; d[j + 1] = c[1] + (255 - c[1]) * g2; d[j + 2] = c[2] + (255 - c[2]) * g2;
    } else { d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; }
    d[j + 3] = 200;
  }
  pctx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(pcv, 0, 0, W, H);
}

function drawTitan(u, c) {
  const x = u.x, y = u.y, r = u.d.r, t = clock * 3 + u.seed;
  ctx.fillStyle = c; ctx.beginPath();              // 질퍽질퍽 출렁이는 몸
  for (let i = 0; i <= 32; i++) {
    const a = i / 32 * TAU, k = r * (1 + .07 * Math.sin(a * 3 + t) + .05 * Math.sin(a * 5 - t * 1.4));
    const px = x + Math.cos(a) * k, py = y + Math.sin(a) * k;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + r * .45, y + r + 2 + Math.sin(t) * 2, 3, 5, 0, 0, TAU); ctx.fill(); ctx.stroke();   // 뚝뚝 떨어지는 물감
  ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(x - r * .5, y + r * .3, r * .16, r * .28, .5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#111';
  [-6, 6].forEach(o => { ctx.beginPath(); ctx.arc(x + o, y + 6, 2.2, 0, TAU); ctx.fill(); });
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 9, y + 1); ctx.lineTo(x - 3, y + 4); ctx.moveTo(x + 9, y + 1); ctx.lineTo(x + 3, y + 4); ctx.stroke();
  ctx.lineCap = 'round';                           // 바이킹 뿔
  [-1, 1].forEach(s => {
    ctx.beginPath(); ctx.moveTo(x + s * r * .85, y - 8); ctx.quadraticCurveTo(x + s * r * 1.35, y - 8, x + s * r * 1.3, y - r * 1.2);
    ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = '#fef3c7'; ctx.lineWidth = 4; ctx.stroke();
  });
  ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 2; ctx.lineCap = 'butt';   // 바이킹 투구
  ctx.fillStyle = '#9ca3af'; ctx.beginPath(); ctx.arc(x, y - 2, r * .92, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#6b7280'; ctx.fillRect(x - r * .92, y - 6, r * 1.84, 4); ctx.strokeRect(x - r * .92, y - 6, r * 1.84, 4);
  ctx.lineCap = 'round';                           // 커다란 칼
  ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + r * .8, y + r * .5); ctx.lineTo(x + r * 1.6, y - r * .8); ctx.stroke();
  ctx.strokeStyle = '#d1d5db'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = '#92400e'; ctx.beginPath(); ctx.moveTo(x + r * .7, y + r * .65); ctx.lineTo(x + r * .95, y + r * .25); ctx.stroke();
}

function drawChicken(u, c) {
  const x = u.x, y = u.y, r = u.d.r, w = Math.sin(clock * 18 + u.seed) * 2;
  ctx.fillStyle = '#ef4444';                       // 벼슬
  [[-4, 1], [0, -2], [4, 1]].forEach(p => { ctx.beginPath(); ctx.arc(x + p[0], y - r + p[1], 3.5, 0, TAU); ctx.fill(); ctx.stroke(); });
  ctx.fillStyle = c;                               // 파닥이는 날개
  ctx.beginPath(); ctx.ellipse(x - r - 1, y + 2 + w, 3, 5, -.4, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + r + 1, y + 2 - w, 3, 5, .4, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x - r * .35, y - r * .4, r * .28, r * .18, -.6, 0, TAU); ctx.fill();
  [-3.5, 3.5].forEach(o => {                       // 깜짝 놀란 눈
    ctx.fillStyle = '#fff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x + o, y - 2, 3.2, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + o, y - 2, 1.1, 0, TAU); ctx.fill();
  });
  ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 6.5, y - 6.5); ctx.lineTo(x - 1.5, y - 8); ctx.moveTo(x + 6.5, y - 6.5); ctx.lineTo(x + 1.5, y - 8); ctx.stroke();
  ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.moveTo(x - 3.5, y + 2); ctx.lineTo(x + 3.5, y + 2); ctx.lineTo(x, y + 8); ctx.closePath(); ctx.fill(); ctx.stroke();   // 부리
  ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(x, y + 10, 2, 0, TAU); ctx.fill();
}

function drawFire(u, c) {
  const D = u.d, x = u.x, y = u.y, r = D.r, HALF = D.cone / 2 * Math.PI / 180;
  if (u.spray) {                                   // 분사 중인 부채꼴
    ctx.globalAlpha = .25; ctx.fillStyle = HEX[u.team];
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, D.range, u.face - HALF, u.face + HALF); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x - r * .35, y - r * .4, r * .28, r * .18, -.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#111';
  [-3.5, 3.5].forEach(o => { ctx.beginPath(); ctx.arc(x + o, y + 3, 1.7, 0, TAU); ctx.fill(); });
  ctx.save(); ctx.translate(x, y); ctx.rotate(u.face);   // 소화기 (바라보는 방향)
  ctx.fillStyle = '#dc2626'; ctx.fillRect(r - 3, -4, 9, 8); ctx.strokeRect(r - 3, -4, 9, 8);
  ctx.strokeStyle = '#374151'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(r + 6, 0); ctx.lineTo(r + 13, 0); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(x, y - 1, r + 1, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();   // 소방관 모자
  ctx.fillRect(x - r - 3, y - 2, r * 2 + 6, 3); ctx.strokeRect(x - r - 3, y - 2, r * 2 + 6, 3);
  ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(x, y - r * .55, 2.6, 0, TAU); ctx.fill();
}

function drawCastle(u, c) {
  const x = u.x, y = u.y;
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(x - 16, y - 8, 32, 22); ctx.strokeRect(x - 16, y - 8, 32, 22);                       // 성벽
  [-16, -5, 6].forEach(o => { ctx.fillRect(x + o, y - 13, 10, 6); ctx.strokeRect(x + o, y - 13, 10, 6); });   // 성벽 위 총안
  ctx.fillStyle = u.hit > 0 ? '#fff' : c; ctx.fillRect(x - 16, y - 1, 32, 4);                      // 팀 색 띠
  ctx.fillStyle = '#4b5563'; ctx.fillRect(x - 5, y + 4, 10, 10); ctx.strokeRect(x - 5, y + 4, 10, 10);   // 성문
  ctx.beginPath(); ctx.moveTo(x, y - 13); ctx.lineTo(x, y - 27); ctx.stroke();                     // 깃발
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - 27); ctx.lineTo(x + 13, y - 23); ctx.lineTo(x, y - 19); ctx.closePath(); ctx.fill(); ctx.stroke();
}

function drawArma(u, c) {
  const x = u.x, y = u.y, r = u.d.r;
  if (u.shield > 0) { ctx.globalAlpha = .28; ctx.fillStyle = '#7dd3fc'; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  if (u.rs === 'roll') {                           // 몸을 돌돌 말고 구르는 중
    ctx.fillStyle = '#9ca3af'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
    ctx.translate(x, y); ctx.rotate(clock * 22 + u.seed); ctx.strokeStyle = '#4b5563'; ctx.lineWidth = 2;
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 5, -r); ctx.lineTo(k * 5, r); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    return;
  }
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9ca3af'; ctx.beginPath(); ctx.arc(x, y - 2, r, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill(); ctx.stroke();   // 등껍질
  ctx.lineWidth = 1.2; [-4, 0, 4].forEach(o => { ctx.beginPath(); ctx.moveTo(x + o, y - 3); ctx.lineTo(x + o * 1.4, y - r); ctx.stroke(); });
  ctx.lineWidth = 2; ctx.fillStyle = c;
  [-1, 1].forEach(s => { ctx.beginPath(); ctx.arc(x + s * r * .7, y - r * .6, 3, 0, TAU); ctx.fill(); ctx.stroke(); });                 // 귀
  ctx.fillStyle = '#d6b3a1'; ctx.beginPath(); ctx.ellipse(x, y + 5, 4.5, 3.2, 0, 0, TAU); ctx.fill(); ctx.stroke();                       // 주둥이
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x, y + 4.5, 1, 0, TAU); ctx.fill();
  [-4, 4].forEach(o => { ctx.beginPath(); ctx.arc(x + o, y + 0, 1.6, 0, TAU); ctx.fill(); });
}

function drawFlower(u, c) {
  const x = u.x, y = u.y, r = u.d.r;
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x - r * .35, y - r * .4, r * .28, r * .18, -.6, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(253,164,175,.9)';          // 볼터치
  [-6.5, 6.5].forEach(o => { ctx.beginPath(); ctx.ellipse(x + o, y + 4, 2.6, 1.7, 0, 0, TAU); ctx.fill(); });
  ctx.fillStyle = '#111'; ctx.lineWidth = 1.2;
  [-3.5, 3.5].forEach(o => { ctx.beginPath(); ctx.arc(x + o, y + 1.5, 1.7, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + o, y - .2); ctx.lineTo(x + o * 1.7, y - 2); ctx.stroke(); });   // 눈, 속눈썹
  ctx.lineWidth = 1; ctx.fillStyle = '#f472b6';    // 머리의 분홍 꽃
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - Math.PI / 2; ctx.beginPath(); ctx.arc(x + 5 + Math.cos(a) * 3.6, y - r + 1 + Math.sin(a) * 3.6, 3, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(x + 5, y - r + 1, 2.4, 0, TAU); ctx.fill(); ctx.stroke();
}

function drawAssassin(u, c) {
  const x = u.x, y = u.y, r = u.d.r;
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  ctx.fillStyle = '#111827'; ctx.fillRect(x - r, y - 7, r * 2, 4); ctx.fillRect(x - r, y + 2, r * 2, r);   // 머리띠, 복면
  ctx.restore();
  ctx.fillStyle = '#fff';
  [-3.5, 3.5].forEach(o => { ctx.beginPath(); ctx.ellipse(x + o, y - .5, 2.4, 1.6, 0, 0, TAU); ctx.fill(); });
  ctx.fillStyle = '#111'; [-3.5, 3.5].forEach(o => { ctx.beginPath(); ctx.arc(x + o, y - .5, .9, 0, TAU); ctx.fill(); });
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.lineCap = 'round'; ctx.strokeStyle = '#111827'; ctx.lineWidth = 3;   // 펄럭이는 머리띠 끈
  const f = Math.sin(clock * 9 + u.seed) * 2;
  ctx.beginPath(); ctx.moveTo(x - r + 1, y - 5); ctx.lineTo(x - r - 7, y - 9 + f); ctx.moveTo(x - r + 1, y - 5); ctx.lineTo(x - r - 8, y - 3 - f); ctx.stroke();
  ctx.strokeStyle = '#d1d5db'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + r - 2, y + 4); ctx.lineTo(x + r + 8, y - 6); ctx.stroke();   // 쿠나이
  ctx.strokeStyle = '#111827'; ctx.beginPath(); ctx.moveTo(x + r - 3, y + 5); ctx.lineTo(x + r, y + 2); ctx.stroke();
}

function drawWitch(u, c) {
  const x = u.x, y = u.y - 3 + Math.sin(clock * 5 + u.seed) * 1.5, r = u.d.r;
  ctx.lineCap = 'round';                           // 빗자루
  ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x - r - 4, y + r - 1); ctx.lineTo(x + r + 8, y + r - 3); ctx.stroke();
  ctx.fillStyle = '#eab308'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x - r - 3, y + r - 1); ctx.lineTo(x - r - 14, y + r - 6); ctx.lineTo(x - r - 14, y + r + 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.lineCap = 'butt'; ctx.lineWidth = 2;
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x - r * .35, y - r * .1, r * .25, r * .16, -.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#111'; [-3.5, 3.5].forEach(o => { ctx.beginPath(); ctx.arc(x + o, y + 3, 1.7, 0, TAU); ctx.fill(); });
  ctx.fillStyle = '#4c1d95';                       // 마녀 모자
  ctx.beginPath(); ctx.ellipse(x, y - r * .55, r + 5, 3.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - r * .65, y - r * .55); ctx.lineTo(x + 3, y - r - 15); ctx.lineTo(x + r * .65, y - r * .55); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.fillRect(x - r * .5, y - r * .55 - 4, r, 3);
}

function drawMage(u, c) {
  const x = u.x, y = u.y, r = u.d.r;
  ctx.lineCap = 'round'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3;   // 번개 지팡이
  ctx.beginPath(); ctx.moveTo(x + r + 4, y + r + 6); ctx.lineTo(x + r + 4, y - r + 1); ctx.stroke();
  ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 1.5; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x + r + 8, y - r - 11); ctx.lineTo(x + r + 1, y - r - 2); ctx.lineTo(x + r + 5, y - r - 2);
  ctx.lineTo(x + r + 1, y - r + 7); ctx.lineTo(x + r + 10, y - r - 4); ctx.lineTo(x + r + 6, y - r - 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.lineCap = 'butt'; ctx.lineWidth = 2;
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x - r * .35, y - r * .4, r * .28, r * .18, -.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#111'; [-3.5, 3.5].forEach(o => { ctx.beginPath(); ctx.arc(x + o, y - 1, 1.7, 0, TAU); ctx.fill(); });
  ctx.fillStyle = '#f9fafb'; ctx.lineWidth = 1;    // 덥수룩한 눈썹
  [-3.5, 3.5].forEach(o => { ctx.beginPath(); ctx.ellipse(x + o, y - 4.5, 3.2, 1.5, 0, 0, TAU); ctx.fill(); ctx.stroke(); });
  ctx.lineWidth = 2;                               // 희고 긴 수염
  ctx.beginPath(); ctx.moveTo(x - r + 2, y + 2); ctx.quadraticCurveTo(x - 6, y + r + 4, x, y + r + 12);
  ctx.quadraticCurveTo(x + 6, y + r + 4, x + r - 2, y + 2); ctx.quadraticCurveTo(x, y + 6, x - r + 2, y + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
}

function drawUnit(u) {
  const D = u.d, x = u.x, y = u.y, r = D.r, c = u.hit > 0 ? '#ffffff' : HEX[u.team];
  ctx.save();
  if (u.clone) ctx.globalAlpha = .55;                // 복제체는 반투명
  ctx.lineWidth = 2; ctx.strokeStyle = '#1b1f3b';
  if (u.type === 'titan') drawTitan(u, c);
  else if (u.type === 'chicken') drawChicken(u, c);
  else if (u.type === 'fire') drawFire(u, c);
  else if (u.type === 'assassin') drawAssassin(u, c);
  else if (u.type === 'witch') drawWitch(u, c);
  else if (u.type === 'angel') drawAngel(u, c);
  else if (u.type === 'gate') drawGate(u, c);
  else if (u.type === 'undead') drawUndead(u, c);
  else if (u.type === 'ghost') drawGhost(u, c);
  else if (u.type === 'reaper') drawReaper(u, c);
  else if (u.type === 'crow') drawCrow(u, c);
  else if (u.type === 'mage') drawMage(u, c);
  else if (u.type === 'castle') drawCastle(u, c);
  else if (u.type === 'arma') drawArma(u, c);
  else if (u.type === 'flower') drawFlower(u, c);
  else if (u.type === 'minion') drawMinion(u, c);
  else if (u.type === 'egg') drawEgg(u, c);
  else if (u.type === 'slime') drawSlime(u, c);
  else if (u.type === 'raygun') drawRayAlien(u, c);
  else if (u.type === 'ufo') drawUfo(u, c);
  else if (u.type === 'pirateship') drawPirateShip(u, c);
  else if (u.type === 'pirateking') drawPirateKing(u, c);
  else if (u.type === 'pirate') drawPirate(u, c);
  else if (u.type === 'launcher') {
    ctx.fillStyle = '#8b5a2b'; ctx.fillRect(x - r, y + 2, r * 2, 7); ctx.strokeRect(x - r, y + 2, r * 2, 7);
    ctx.fillStyle = '#4b5563';
    [-8, 8].forEach(o => { ctx.beginPath(); ctx.arc(x + o, y + 11, 4, 0, TAU); ctx.fill(); ctx.stroke(); });
    ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 8, y + 3); ctx.lineTo(x + 8, y - 12); ctx.stroke();
    ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 2; ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(x + 9, y - 13, 5, 0, TAU); ctx.fill(); ctx.stroke();
  } else {
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x - r * .35, y - r * .4, r * .28, r * .18, -.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#111';
    [-3.5, 3.5].forEach(o => { ctx.beginPath(); ctx.arc(x + o, y + 3, 1.7, 0, TAU); ctx.fill(); });
    if (u.type === 'knight') {
      ctx.fillStyle = u.elite ? '#fbbf24' : '#9ca3af'; ctx.beginPath(); ctx.arc(x, y - 1, r + 1, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#d1d5db'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + r, y + 1); ctx.lineTo(x + r + 9, y - 9); ctx.stroke();
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + r - 2, y + 4); ctx.lineTo(x + r + 1, y); ctx.stroke();
      if (u.elite) {                               // 근위 기사: 금빛 투구 + 붉은 깃털 + 금테
        ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x - 1, y - r - 1); ctx.quadraticCurveTo(x - 9, y - r - 12, x + 1, y - r - 16); ctx.quadraticCurveTo(x + 8, y - r - 8, x + 3, y - r - 1); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r + 2, .25, Math.PI - .25); ctx.stroke();
      }
    } else {
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x + r - 1, y, 9, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + r - 1, y - 9); ctx.lineTo(x + r - 1, y + 9); ctx.stroke();
    }
  }
  if (SHINE.on && u.team === 1 && !u.nobar) shineUnit(u, x, y, r);
  if (u.glow && !u.nobar) glowUnit(u, x, y, r);
  if (u.zombie && !u.nobar) zombieMark(u, x, y, r);
  if (u.inv > 0 && (u.inv > 1 || Math.sin(clock * 30) > 0)) {      // 무적 보호막 (끝나기 1초 전부터 깜빡임)
    ctx.globalAlpha = .3; ctx.fillStyle = '#7dd3fc'; ctx.beginPath(); ctx.arc(x, y, r + 6, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.stroke();
  }
  if (u.burn) drawBurn(x, y, r);                   // 지옥불 화상 표시
  if (u.cursed) { ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 3, 0, TAU); ctx.stroke(); }   // 저주 표시
  if (u.stun > 0) {                                // 경직 표시 (머리 위에 빙글빙글)
    ctx.fillStyle = '#facc15';
    for (let k = 0; k < 3; k++) { const a = clock * 8 + k * TAU / 3; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 8, y - r - 15 + Math.sin(a) * 3, 2, 0, TAU); ctx.fill(); }
  }
  if (u.nobar) { ctx.restore(); return; }          // 홈 화면 장식용 캐릭터는 체력바 없음
  const bw = Math.max(26, r * 2), by = y - r - 9;                    // 체력바
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x - bw / 2, by, bw, 4);
  ctx.fillStyle = '#22c55e'; ctx.fillRect(x - bw / 2, by, bw * Math.max(0, u.hp / u.max), 4);
  if (u.shield > 0) { ctx.fillStyle = '#38bdf8'; ctx.fillRect(x - bw / 2, by - 5, bw * Math.min(1, u.shield / (u.shMax || 1)), 4); }   // 쉴드바
  ctx.restore();
}

function draw() {
  const sh = (S.phase === 'over' || !FX.shake) ? 0 : (S.shake || 0);   // 화면 흔들림
  cv.style.transform = sh > 0 ? `translate(${((Math.random() - .5) * sh * 22).toFixed(1)}px,${((Math.random() - .5) * sh * 22).toFixed(1)}px)` : '';
  ctx.fillStyle = '#fbfbf8'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .06; ctx.fillStyle = HEX[2]; ctx.fillRect(0, 0, W, MID);
  ctx.fillStyle = HEX[1]; ctx.fillRect(0, MID, W, MID); ctx.globalAlpha = 1;
  renderPaint();

  for (const z of S.zones) {                       // 저주 장판
    const a = Math.min(1, z.t);
    ctx.globalAlpha = .35 * a; ctx.fillStyle = '#7c3aed';
    ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
    ctx.globalAlpha = .8 * a; ctx.strokeStyle = '#4c1d95'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.lineDashOffset = -clock * 12;
    ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.stroke();
    ctx.setLineDash([]); ctx.lineDashOffset = 0;
    if (FX.level >= 1) {                              // 빙글빙글 도는 저주 문양
      ctx.strokeStyle = '#c4b5fd'; ctx.lineWidth = 2; ctx.globalAlpha = .7 * a;
      for (let i = 0; i < 3; i++) { const a0 = clock * 1.6 + i * TAU / 3; ctx.beginPath(); ctx.arc(z.x, z.y, z.r * .72, a0, a0 + 1.1); ctx.stroke(); }
      for (let i = 0; i < 2; i++) { const a0 = -clock * 2.2 + i * Math.PI; ctx.beginPath(); ctx.arc(z.x, z.y, z.r * .42, a0, a0 + 1.4); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  }

  ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(27,31,59,.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, MID); ctx.lineTo(W, MID); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = '14px "Jua", sans-serif'; ctx.textAlign = 'left'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = '#1b1f3b';   // 닉네임 표시
  ctx.fillStyle = HEX[2]; if (S.phase !== 'prep') { const fl = S.event ? '⚡ ' + FOE_NAME : FOE_NAME; ctx.strokeText(fl, 8, MID - 8); ctx.fillText(fl, 8, MID - 8); }
  ctx.fillStyle = HEX[1]; ctx.strokeText(NICK, 8, MID + 20); ctx.fillText(NICK, 8, MID + 20);

  const list = S.units.filter(u => S.phase !== 'prep' || u.team === 1).sort((a, b) => a.y - b.y);
  for (const p of S.pads || []) {                  // 해적 깃발이 지나간 자리
    ctx.globalAlpha = Math.min(1, p.t) * .45; ctx.fillStyle = HEX[p.team]; ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, TAU); ctx.fill();
    ctx.globalAlpha = Math.min(1, p.t) * .9; ctx.fillStyle = '#fff'; ctx.fillRect(p.x - 1, p.y - 9, 2, 8); ctx.fillStyle = HEX[p.team]; ctx.fillRect(p.x + 1, p.y - 9, 6, 4);
    ctx.globalAlpha = 1;
  }
  for (const h of S.holes || []) drawHole(h);       // 블랙홀 (환경 오브젝트)
  drawMoles();                                      // 두더지·흙먼지
  drawBless();                                      // 엔젤의 가호 장판
  drawGraves();                                     // 언데드의 무덤
  for (const u of list) drawUnit(u);

  for (const s of S.shots) {
    if (s.k === 'orb') {
      ctx.fillStyle = '#a855f7'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(s.x, s.y, 6, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(s.x - 2, s.y - 2, 1.8, 0, TAU); ctx.fill();
    } else if (s.k === 'wand') {                      // 엔젤의 빛구슬
      ctx.fillStyle = 'rgba(253,224,71,.35)'; ctx.beginPath(); ctx.arc(s.x, s.y, 9, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(s.x, s.y, 4.5, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x - 1, s.y - 1, 1.6, 0, TAU); ctx.fill();
    } else if (s.k === 'seed') {
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(s.x, s.y, 5, 2.5, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f472b6'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(s.x, s.y - s.z, 5, 0, TAU); ctx.fill(); ctx.stroke();
    } else if (s.k === 'parrow' && s.beam) {          // 광선: 길게 빛나는 줄기 (화살과 확실히 다르게)
      const bx = Math.cos(s.a), by = Math.sin(s.a), L = 34;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(34,211,238,.35)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(s.x - bx * L, s.y - by * L); ctx.lineTo(s.x, s.y); ctx.stroke();
      ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s.x - bx * L * .8, s.y - by * L * .8); ctx.lineTo(s.x, s.y); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(s.x - bx * L * .6, s.y - by * L * .6); ctx.lineTo(s.x, s.y); ctx.stroke();
      ctx.lineCap = 'butt';
    } else if (s.k === 'arrow' || s.k === 'parrow') {
      ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(s.x - Math.cos(s.a) * 9, s.y - Math.sin(s.a) * 9); ctx.lineTo(s.x, s.y); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(s.x, s.y, 6, 3, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = HEX[s.team]; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(s.x, s.y - s.z, 7, 0, TAU); ctx.fill(); ctx.stroke();
    }
  }
  for (const f of S.fx) {
    ctx.globalAlpha = 1 - f.t / (f.life || .35); ctx.strokeStyle = HEX[f.team]; ctx.lineWidth = 3;
    if (f.spark) {                                  // 광선 총구 섬광 / 맞은 자리 불꽃
      ctx.strokeStyle = '#e0fbff'; ctx.lineWidth = 2;
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + f.t * 4, q = f.r * (.4 + f.t * 3); ctx.beginPath(); ctx.moveTo(f.x + Math.cos(a) * q * .5, f.y + Math.sin(a) * q * .5); ctx.lineTo(f.x + Math.cos(a) * q, f.y + Math.sin(a) * q); ctx.stroke(); }
    } else if (f.hell) {                                // 리퍼의 지옥불: 지면의 마법진 → 겹겹이 일렁이는 푸른 불기둥 → 사방으로 번지는 불꽃
      const T = f.t, tele = .38, R = f.r + 16;
      if (T < tele + .3) {                              // 마법진 (착탄 직전까지 선명, 이후 사라짐)
        const a = Math.min(1, T / .1) * (T > tele ? Math.max(0, 1 - (T - tele) / .3) : 1);
        ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, .5);
        ctx.globalAlpha = a * .28; ctx.fillStyle = '#2f5bff'; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
        ctx.globalAlpha = a; ctx.strokeStyle = '#8fd0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
        ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, R * .68, 0, TAU); ctx.stroke();
        ctx.rotate(T * 3.2); ctx.lineWidth = 2.2;
        for (let i = 0; i < 6; i++) { const an = i * TAU / 6; ctx.beginPath(); ctx.moveTo(Math.cos(an) * R * .68, Math.sin(an) * R * .68); ctx.lineTo(Math.cos(an + .5) * R, Math.sin(an + .5) * R); ctx.lineTo(Math.cos(an + 1) * R * .68, Math.sin(an + 1) * R * .68); ctx.stroke(); }
        ctx.restore();
      }
      if (T > tele - .1) {                              // 불기둥
        const q = (T - (tele - .1)) / .6, w = f.r * 1.5 + 10, hgt = 230, al = q < .15 ? q / .15 : Math.max(0, 1 - (q - .15) / .85);
        const col = (wd, c1, c2, am) => {
          const gr = ctx.createLinearGradient(0, f.y - hgt, 0, f.y); gr.addColorStop(0, 'rgba(40,70,255,0)'); gr.addColorStop(.5, c1); gr.addColorStop(1, c2);
          ctx.globalAlpha = al * am; ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(f.x - wd, f.y);
          for (let i = 0; i <= 8; i++) { const p = i / 8; ctx.lineTo(f.x - wd * (1 - p * .5) + Math.sin(clock * 30 + i * 1.7) * 3.5, f.y - hgt * p); }
          for (let i = 8; i >= 0; i--) { const p = i / 8; ctx.lineTo(f.x + wd * (1 - p * .5) + Math.sin(clock * 27 + i * 2.1) * 3.5, f.y - hgt * p); }
          ctx.closePath(); ctx.fill();
        };
        col(w, 'rgba(50,90,255,.75)', 'rgba(90,150,255,.95)', 1); col(w * .62, 'rgba(90,200,255,.85)', 'rgba(190,240,255,.95)', 1); col(w * .3, 'rgba(230,250,255,.9)', 'rgba(255,255,255,1)', 1);
        const gl = ctx.createRadialGradient(f.x, f.y, 2, f.x, f.y, R * 1.9); gl.addColorStop(0, 'rgba(170,230,255,.85)'); gl.addColorStop(1, 'rgba(60,110,255,0)');
        ctx.globalAlpha = al; ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(f.x, f.y, R * 1.9, 0, TAU); ctx.fill();                       // 번지는 푸른 불빛
      }
      if (T > tele) {                                   // 착탄: 사방으로 퍼지는 불꽃 혀
        const g = Math.min(1, (T - tele) / .16), fade = Math.max(0, 1 - (T - tele) / .5);
        for (let i = 0; i < 8; i++) {
          const an = i * TAU / 8 + .3, len = (16 + 26 * g) * (i % 2 ? .8 : 1);
          ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(an); ctx.globalAlpha = fade * .9; ctx.fillStyle = i % 2 ? 'rgba(120,210,255,.95)' : 'rgba(70,110,255,.95)';
          ctx.beginPath(); ctx.moveTo(4, -4); ctx.quadraticCurveTo(len * .6, -7, len, 0); ctx.quadraticCurveTo(len * .6, 7, 4, 4); ctx.closePath(); ctx.fill(); ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    } else if (f.gateBeam) {                            // 문에서 소환될 때: 하늘에서 내려오는 빛기둥과 바닥 고리
      const k = f.t / f.life, w = f.r * (1.1 - k * .8), fa = ctx.globalAlpha;
      const gr = ctx.createLinearGradient(0, f.y - 90, 0, f.y);
      gr.addColorStop(0, 'rgba(253,224,71,0)'); gr.addColorStop(1, 'rgba(255,255,255,.95)');
      ctx.fillStyle = gr; ctx.globalAlpha = fa * .85; ctx.fillRect(f.x - w, f.y - 90, w * 2, 90);
      ctx.globalAlpha = fa; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3 * (1 - k) + 1;
      ctx.beginPath(); ctx.ellipse(f.x, f.y, f.r * (.6 + k * 1.2), f.r * (.3 + k * .6), 0, 0, TAU); ctx.stroke();
    } else if (f.shock) {                               // 퍼져나가는 물결 (색 채움 + 굵은 테두리 + 하얀 속테두리)
      const k = f.t / (f.life || .35), rr = f.r * (.3 + k * 1.5), fa = ctx.globalAlpha;
      ctx.globalAlpha = fa * .22; ctx.fillStyle = HEX[f.team] || '#fff'; ctx.beginPath(); ctx.arc(f.x, f.y, rr, 0, TAU); ctx.fill();
      ctx.globalAlpha = fa; ctx.lineWidth = 5 * (1 - k) + 1; ctx.beginPath(); ctx.arc(f.x, f.y, rr, 0, TAU); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 * (1 - k) + .5; ctx.beginPath(); ctx.arc(f.x, f.y, rr * .86, 0, TAU); ctx.stroke();
    } else if (f.fan) {                                 // 해적킹 갈고리: 부채꼴 영역이 확 펼쳐지고, 안쪽으로 빨려드는 물결
      const k = f.t / f.life, open = Math.min(1, f.t / .12), R = f.range * (.55 + .45 * open), fa = ctx.globalAlpha;
      ctx.globalAlpha = fa * .22 * open; ctx.fillStyle = '#fbbf24';
      ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.arc(f.x, f.y, R, f.ang - f.half, f.ang + f.half); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = fa; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2.5; ctx.setLineDash([8, 5]);
      ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.arc(f.x, f.y, R, f.ang - f.half, f.ang + f.half); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {                       // 안쪽으로 모여드는 물결
        const q = (k * 2.2 + i / 4) % 1, rr = R * (1 - q);
        ctx.globalAlpha = fa * (1 - q) * .95; ctx.strokeStyle = i % 2 ? '#fff' : '#fbbf24'; ctx.lineWidth = 3.5 * (1 - q) + 1;
        ctx.beginPath(); ctx.arc(f.x, f.y, rr, f.ang - f.half, f.ang + f.half); ctx.stroke();
      }
      for (let i = -3; i <= 3; i++) {                     // 안으로 휘감기는 줄기
        const a = f.ang + f.half * i / 3.4, q = (k * 2 + Math.abs(i) * .13) % 1;
        ctx.globalAlpha = fa * .8 * (1 - q); ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(f.x + Math.cos(a) * R * (1 - q * .35), f.y + Math.sin(a) * R * (1 - q * .35)); ctx.lineTo(f.x + Math.cos(a) * R * (.7 - q * .6), f.y + Math.sin(a) * R * (.7 - q * .6)); ctx.stroke();
      }
      ctx.lineCap = 'butt';
      ctx.globalAlpha = fa; ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⚓', f.x + Math.cos(f.ang) * 30, f.y + Math.sin(f.ang) * 30 + 9);
    } else if (f.chain) {                               // 해적킹 사슬: 갈고리에서 적까지 고리가 이어져요
      const a = f.a, b = f.b, fa = ctx.globalAlpha;
      const sx = a.x + Math.cos(Math.atan2(b.y - a.y, b.x - a.x)) * 12, sy = a.y + Math.sin(Math.atan2(b.y - a.y, b.x - a.x)) * 12;
      const L = Math.hypot(b.x - sx, b.y - sy), n = Math.max(2, Math.floor(L / 6)), ang = Math.atan2(b.y - sy, b.x - sx);
      ctx.fillStyle = '#e5e7eb'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 1.2;
      for (let i = 1; i < n; i++) {
        const q = i / n, sag = Math.sin(q * Math.PI) * 3 * Math.sin(clock * 20 + i);
        ctx.beginPath(); ctx.ellipse(sx + (b.x - sx) * q - Math.sin(ang) * sag, sy + (b.y - sy) * q + Math.cos(ang) * sag, 3.4, 2, ang + (i % 2 ? 0 : Math.PI / 2), 0, TAU); ctx.fill(); ctx.stroke();
      }
      ctx.globalAlpha = fa; ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🪝', b.x, b.y + 6);
    } else if (f.blossom) {                               // 만개: 작은 꽃 여러 송이가 한꺼번에 활짝
      const k = Math.min(1, f.t / .2);
      for (const q of f.pts) {
        const bx = f.x + q[0], by = f.y + q[1], rr = q[2] * k;
        ctx.fillStyle = '#f472b6'; ctx.lineWidth = 1;
        for (let j = 0; j < 5; j++) { const a = j * TAU / 5 + f.t * 2; ctx.beginPath(); ctx.arc(bx + Math.cos(a) * rr * .6, by + Math.sin(a) * rr * .6, rr * .45, 0, TAU); ctx.fill(); ctx.stroke(); }
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(bx, by, rr * .35, 0, TAU); ctx.fill();
      }
    } else if (f.flower) {                                // 꽃순이의 꽃 이펙트
      ctx.fillStyle = '#f9a8d4'; ctx.lineWidth = 1.5;
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6 + f.t * 3, q = f.r * (.4 + f.t * 2.4);
        ctx.beginPath(); ctx.arc(f.x + Math.cos(a) * q, f.y + Math.sin(a) * q, 8, 0, TAU); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(f.x, f.y, 6, 0, TAU); ctx.fill(); ctx.stroke();
    } else { ctx.beginPath(); ctx.arc(f.x, f.y, (f.r || CFG.UNITS.launcher.boom) * (1 + f.t * 4), 0, TAU); ctx.stroke(); }
    if (f.bolt) {                                  // 마법사의 번개
      ctx.fillStyle = 'rgba(255,247,170,.5)'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 1.6 * (1 - f.t * .8), 0, TAU); ctx.fill();   // 바닥 섬광
      ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(f.x, f.y - 140);
      for (let k = 1; k < 8; k++) ctx.lineTo(f.x + (Math.random() - .5) * 24, f.y - 140 + k * 17.5);
      ctx.lineTo(f.x, f.y);
      ctx.strokeStyle = 'rgba(250,204,21,.35)'; ctx.lineWidth = 14; ctx.stroke();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  for (const p of S.parts || []) {                  // 튀는 페인트 방울들
    const k = Math.max(0, p.life / p.max);
    ctx.globalAlpha = Math.min(1, k * 1.4); ctx.fillStyle = p.c;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (.4 + .6 * k), 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (S.phase === 'prep') {                         // 준비 중에는 상대 진영이 가려짐
    ctx.fillStyle = 'rgba(27,31,59,.88)'; ctx.fillRect(0, 0, W, MID);
    ctx.fillStyle = '#fff'; ctx.font = '18px "Jua", sans-serif'; ctx.textAlign = 'center';
    if (S.event) {                                     // 특별 지휘관은 전투 전에 안내 (이름과 덱은 비밀)
      ctx.fillStyle = '#ffd84d'; ctx.fillText('⚡ 특별 지휘관 등장!', W / 2, MID / 2 - 24);
      ctx.fillStyle = '#fff'; ctx.font = '14px "Jua", sans-serif';
      ctx.fillText(S.event.desc, W / 2, MID / 2 + 2); ctx.fillText(S.event.rewardText || '', W / 2, MID / 2 + 24);
    } else ctx.fillText('❓ 상대 진영 (비공개)', W / 2, MID / 2 + 6);
  }
}

const SHINE = { on: false };                       // 금속 색상(골드·실버 등)이면 칠해진 땅과 캐릭터에 광택 효과

function drawEgg(u, c) {                           // 런치킨의 알
  const x = u.x, y = u.y;
  ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.ellipse(x, y, 5.5, 7, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = c;
  [[-2, -2], [2, 1], [-1, 3]].forEach(q => { ctx.beginPath(); ctx.arc(x + q[0], y + q[1], 1.3, 0, TAU); ctx.fill(); });
}

function drawMinion(u, c) {                        // 졸병: 눈알 달린 페인트볼
  const x = u.x, y = u.y, r = u.d.r, lk = Math.sin(clock * 3 + u.seed) * .7;
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x - r * .4, y - r * .5, r * .28, r * .18, -.6, 0, TAU); ctx.fill();
  [-3.2, 3.2].forEach(o => {
    ctx.fillStyle = '#fff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x + o, y + 1, 3.4, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + o + lk, y + 1.5, 1.4, 0, TAU); ctx.fill();
  });
}

function drawUnitBig(g, type, x, y, sc) {          // 인게임 캐릭터 모습을 다른 캔버스(g)에 크게/작게 그리기
  if (type === 'mole') { moleSprite(g, x, y + 2, (sc || 1) * 1.1, 0.85, HEX[1]); return; }
  const d = CFG.UNITS[type]; if (!d) return;
  const old = ctx, k = 12 / Math.max(12, d.r);
  ctx = g; g.save(); g.translate(x, y); g.scale(sc * k, sc * k);
  try { drawUnit({ team: 1, type, d, x: 0, y: 0, hp: d.hp, max: d.hp, shield: 0, inv: 0, hit: 0, stun: 0, rs: 'walk', spray: false, nobar: true, seed: 1, face: -.3 }); }
  finally { g.restore(); ctx = old; }
}

function mkIcon(type, px) {                        // 버튼/카드에 넣는 작은 캐릭터 그림
  const c = document.createElement('canvas'), n = px * 2;
  c.width = c.height = n; c.style.width = c.style.height = px + 'px';
  drawUnitBig(c.getContext('2d'), type, n / 2, n / 2 + n * .06, n / 46);
  return c;
}

function shineUnit(u, x, y, r) {                   // 금속 색상: 몸통 위로 빛이 스치고 가끔 별 모양으로 반짝여요
  const sd = u.seed || 0, ph = (clock * .8 + sd) % 2.6;
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  if (ph < .7) { ctx.translate(x, y); ctx.rotate(-.6); const px = -r * 1.6 + (ph / .7) * r * 3.2; ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(px - r * .18, -r * 1.6, r * .36, r * 3.2); }
  ctx.restore();
  const sp = (clock * .9 + sd * 1.7) % 3;
  if (sp < .4) {
    const k = 1 - Math.abs(sp - .2) / .2, s = r * .5 * k, sx = x - r * .35, sy = y - r * .55;
    ctx.fillStyle = '#fff'; ctx.beginPath();
    ctx.moveTo(sx, sy - s); ctx.lineTo(sx + s * .25, sy - s * .25); ctx.lineTo(sx + s, sy); ctx.lineTo(sx + s * .25, sy + s * .25);
    ctx.lineTo(sx, sy + s); ctx.lineTo(sx - s * .25, sy + s * .25); ctx.lineTo(sx - s, sy); ctx.lineTo(sx - s * .25, sy - s * .25); ctx.closePath(); ctx.fill();
  }
}

/* ---- 새 이벤트 그림: 외계인 / 좀비 / 다이아몬드 ---- */
function drawSlime(u, c) {                         // 슬라임 외계인: 말랑한 몸에 눈이 크고 검을 들고 있어요
  const x = u.x, y = u.y, r = u.d.r, t = clock * 4 + (u.seed || 0);
  ctx.fillStyle = c; ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const a = i / 24 * TAU, k = r * (1 + .1 * Math.sin(a * 3 + t) + .06 * Math.sin(a * 5 - t * 1.3)), px = x + Math.cos(a) * k, py = y + Math.sin(a) * k * .92 + 2;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x - r * .4, y - r * .3, r * .26, r * .16, -.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#111'; [-4, 4].forEach(o => { ctx.beginPath(); ctx.ellipse(x + o, y + 1, 2.2, 3.4, o * .06, 0, TAU); ctx.fill(); });
  ctx.fillStyle = '#fff'; [-4, 4].forEach(o => { ctx.beginPath(); ctx.arc(x + o - .6, y - .5, .9, 0, TAU); ctx.fill(); });
  ctx.lineCap = 'round'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + r - 1, y + 3); ctx.lineTo(x + r + 9, y - 8); ctx.stroke();
  ctx.strokeStyle = '#a7f3d0'; ctx.lineWidth = 3; ctx.stroke(); ctx.lineCap = 'butt';
}

function drawRayAlien(u, c) {                      // 광선총 외계인: 더듬이, 큰 눈, 광선총
  const x = u.x, y = u.y, r = u.d.r;
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - r + 1); ctx.lineTo(x - 2, y - r - 8); ctx.stroke();
  ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(x - 2, y - r - 9, 2.6, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x - r * .35, y - r * .45, r * .28, r * .18, -.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#0b0b14'; [-1, 1].forEach(s => { ctx.beginPath(); ctx.ellipse(x + s * 4.2, y + 1, 3.4, 5, s * .5, 0, TAU); ctx.fill(); });
  ctx.fillStyle = '#fff'; [-1, 1].forEach(s => { ctx.beginPath(); ctx.arc(x + s * 4.2 - .8, y - .8, 1, 0, TAU); ctx.fill(); });
  ctx.fillStyle = '#6b7280'; ctx.fillRect(x + r - 3, y + 1, 11, 6); ctx.strokeRect(x + r - 3, y + 1, 11, 6);
  ctx.fillStyle = '#22d3ee'; ctx.beginPath(); ctx.arc(x + r + 9, y + 4, 3, 0, TAU); ctx.fill(); ctx.stroke();
}

function drawUfo(u, c) {                           // UFO: 유리 돔 + 원반 + 깜빡이는 불빛
  const x = u.x, y = u.y, t = clock * 3 + (u.seed || 0);
  ctx.fillStyle = 'rgba(165,243,252,.9)'; ctx.beginPath(); ctx.ellipse(x, y - 5, 10, 9, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#9ca3af'; ctx.beginPath(); ctx.ellipse(x, y + 2, 19, 7, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y + 1, 12, 3, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 5; i++) { ctx.fillStyle = Math.sin(t + i * 1.3) > 0 ? '#fde047' : '#fb7185'; ctx.beginPath(); ctx.arc(x - 12 + i * 6, y + 4, 1.6, 0, TAU); ctx.fill(); }
}

function drawHole(h) {                            // 블랙홀: 빙글빙글 소용돌이 + 끌어당기는 범위 (수명이 줄면 작아지고 마지막엔 깜빡여요)
  const x = h.x, y = h.y, t = clock * 2, life = h.life === undefined ? 1 : Math.max(0, h.life), r = 8 + 10 * life;
  if (life < .25 && Math.sin(clock * 24) < 0) return;
  ctx.save(); ctx.globalAlpha = .2; ctx.setLineDash([6, 6]); ctx.lineDashOffset = -clock * 20; ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, ALIEN.pullRange * (.6 + .4 * life), 0, TAU); ctx.stroke(); ctx.restore();
  const g = ctx.createRadialGradient(x, y, 2, x, y, r + 6); g.addColorStop(0, '#000'); g.addColorStop(.6, '#2e1065'); g.addColorStop(1, 'rgba(124,58,237,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r + 6, 0, TAU); ctx.fill();
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = i % 2 ? '#a78bfa' : '#e9d5ff'; ctx.beginPath(); ctx.arc(x, y, r * (.45 + i * .22), t + i * 2, t + i * 2 + 2.4); ctx.stroke(); }
}

function glowUnit(u, x, y, r) {                    // 보석 잭팟 적: 다이아몬드처럼 하얗게 빛나고 반짝여요
  const sd = u.seed || 0;
  ctx.save(); const gr = ctx.createRadialGradient(x, y, r * .5, x, y, r + 9); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(160,240,255,.55)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r + 9, 0, TAU); ctx.fill();
  ctx.globalAlpha = .55 + .25 * Math.sin(clock * 5 + sd); ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r + 2, 0, TAU); ctx.stroke(); ctx.restore();
  const sp = (clock * .9 + sd * 1.7) % 2.4;
  if (sp < .4) {
    const k = 1 - Math.abs(sp - .2) / .2, s = r * .55 * k, sx = x + r * .4, sy = y - r * .5;
    ctx.fillStyle = '#fff'; ctx.beginPath();
    ctx.moveTo(sx, sy - s); ctx.lineTo(sx + s * .25, sy - s * .25); ctx.lineTo(sx + s, sy); ctx.lineTo(sx + s * .25, sy + s * .25);
    ctx.lineTo(sx, sy + s); ctx.lineTo(sx - s * .25, sy + s * .25); ctx.lineTo(sx - s, sy); ctx.lineTo(sx - s * .25, sy - s * .25); ctx.closePath(); ctx.fill();
  }
}

function zombieMark(u, x, y, r) {                  // 좀비: X자 눈과 꿰맨 입
  ctx.save(); ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  [-3.5, 3.5].forEach(o => { ctx.beginPath(); ctx.moveTo(x + o - 2, y + 1); ctx.lineTo(x + o + 2, y + 5); ctx.moveTo(x + o + 2, y + 1); ctx.lineTo(x + o - 2, y + 5); ctx.stroke(); });
  const my = y + r * .62;
  ctx.beginPath(); ctx.moveTo(x - 4, my); ctx.lineTo(x + 4, my); ctx.stroke();
  for (let i = -3; i <= 3; i += 2) { ctx.beginPath(); ctx.moveTo(x + i, my - 1.6); ctx.lineTo(x + i, my + 1.6); ctx.stroke(); }
  ctx.restore();
}

/* ---- 오션 리그 그림: 해적선 / 해적 / 해적킹 ---- */
function drawPirateShip(u, c) {                    // 해적선: 위에서 본 배 (앞쪽으로 뾰족한 선체, 팀 색 돛, 대포 구멍)
  const x = u.x, y = u.y, ang = u.team === 1 ? -Math.PI / 2 : Math.PI / 2;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = '#8b5a2b'; ctx.beginPath(); ctx.moveTo(24, 0); ctx.quadraticCurveTo(14, -13, -8, -13); ctx.lineTo(-20, -9); ctx.lineTo(-20, 9); ctx.lineTo(-8, 13); ctx.quadraticCurveTo(14, 13, 24, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c8935a'; ctx.beginPath(); ctx.ellipse(-2, 0, 15, 7, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = c; ctx.fillRect(-1, -11, 5, 22); ctx.strokeRect(-1, -11, 5, 22);
  ctx.fillStyle = '#1b1f3b'; [-8, 8].forEach(o => { ctx.beginPath(); ctx.arc(-9, o, 2, 0, TAU); ctx.fill(); });
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(1.5, 0, 2.6, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawPirate(u, c) {                        // 해적: 빨간 두건과 안대, 곡도를 든 작은 페인트볼
  const x = u.x, y = u.y, r = u.d.r;
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x - r * .4, y - r * .45, r * .28, r * .18, -.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(x, y - 1, r + .5, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + r - 1, y - 3); ctx.lineTo(x + r + 6, y - 1); ctx.lineTo(x + r + 2, y + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + 3, y + 3, 2.4, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x - 3, y + 3, 1.4, 0, TAU); ctx.fill();
  ctx.lineCap = 'round'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + r - 2, y + 4); ctx.quadraticCurveTo(x + r + 8, y, x + r + 6, y - 8); ctx.stroke();
  ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineCap = 'butt';
}

function drawPirateKing(u, c) {                    // 해적킹: 삼각 모자, 덥수룩한 수염, 쇠갈고리
  const x = u.x, y = u.y, r = u.d.r, D = u.d;
  if (u.swing > 0) {                               // 갈고리를 휘두르는 순간의 부채꼴
    ctx.save(); ctx.globalAlpha = Math.min(.45, u.swing * 2); ctx.fillStyle = '#e5e7eb'; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.arc(x, y, D.range, u.swingAng - D.cone * Math.PI / 360, u.swingAng + D.cone * Math.PI / 360); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(x - r * .4, y - r * .2, r * .26, r * .16, -.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff'; [-5, 5].forEach(o => { ctx.beginPath(); ctx.arc(x + o, y - 1, 2.8, 0, TAU); ctx.fill(); });
  ctx.fillStyle = '#111'; [-5, 5].forEach(o => { ctx.beginPath(); ctx.arc(x + o, y - .5, 1.3, 0, TAU); ctx.fill(); });
  ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 8, y - 5); ctx.lineTo(x - 2, y - 3); ctx.moveTo(x + 8, y - 5); ctx.lineTo(x + 2, y - 3); ctx.stroke();
  ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.moveTo(x - r * .7, y + 1); ctx.quadraticCurveTo(x, y + r * 1.3, x + r * .7, y + 1); ctx.quadraticCurveTo(x, y + r * .35, x - r * .7, y + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.moveTo(x - r - 5, y - r * .45); ctx.lineTo(x - r * .55, y - r * 1.15); ctx.lineTo(x + r * .55, y - r * 1.15); ctx.lineTo(x + r + 5, y - r * .45);
  ctx.quadraticCurveTo(x, y - r * .1, x - r - 5, y - r * .45); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - r - 3, y - r * .45); ctx.quadraticCurveTo(x, y - r * .12, x + r + 3, y - r * .45); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - r * .78, 2.6, 0, TAU); ctx.fill();
  ctx.lineCap = 'round'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + r - 3, y + 4); ctx.lineTo(x + r + 7, y + 4); ctx.arc(x + r + 7, y - 1, 5, Math.PI / 2, -Math.PI * .8, true); ctx.stroke();
  ctx.strokeStyle = '#d1d5db'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.lineCap = 'butt';
}

/* ---------- 두더지 ---------- */
function moleSprite(g, x, y, s, rise, col) {       // rise: 0 = 흙무더기만, 1 = 두더지가 완전히 튀어나옴
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#2b1d12'; g.beginPath(); g.ellipse(0, 3, 7, 3, 0, 0, TAU); g.fill();            // 구멍
  if (rise > 0) {
    const by = 2 - rise * 11;
    g.fillStyle = '#5b4636'; g.beginPath(); g.ellipse(0, by, 8.5, 9.5, 0, 0, TAU); g.fill();       // 몸
    g.fillStyle = '#f9a8b8'; g.beginPath(); g.arc(0, by + 3.5, 3.2, 0, TAU); g.fill();              // 코
    g.fillStyle = '#111'; g.beginPath(); g.arc(-3.5, by - 1.5, 1.1, 0, TAU); g.arc(3.5, by - 1.5, 1.1, 0, TAU); g.fill();   // 눈
    g.fillStyle = '#e7d3b0';                                                                      // 발톱
    g.beginPath(); g.ellipse(-9, by + 6, 3.6, 2.2, -0.4, 0, TAU); g.ellipse(9, by + 6, 3.6, 2.2, 0.4, 0, TAU); g.fill();
  }
  g.fillStyle = '#7c5a3a'; g.beginPath(); g.ellipse(0, 3, 13, 6.5, 0, 0, Math.PI); g.fill();      // 앞쪽 흙무더기
  g.fillStyle = '#9a7650'; g.beginPath(); g.ellipse(-6, 4.5, 3, 1.6, 0, 0, TAU); g.ellipse(6, 5, 2.4, 1.3, 0, 0, TAU); g.fill();
  g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 4, 14.5, 7.5, 0, 0, TAU); g.stroke();   // 팀 색 테두리
  g.restore();
}

function drawMoles() {
  const prep = S.phase === 'prep';
  for (const z of S.dusts || []) {                 // 흙먼지 장판
    const k = Math.min(1, z.t);
    ctx.globalAlpha = 0.22 * k; ctx.fillStyle = '#a07c50'; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.6 * k; ctx.strokeStyle = '#7c5a3a'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.lineDashOffset = -clock * 18;
    ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
    for (let i = 0; i < 3; i++) { const a0 = clock * 1.4 + i * TAU / 3; ctx.beginPath(); ctx.arc(z.x, z.y, z.r * 0.6, a0, a0 + 1); ctx.stroke(); }
  }
  for (const m of S.moles || []) {
    if (prep && m.team !== 1) continue;            // 준비 중에는 상대 두더지가 안 보여요
    const own = m.team === 1, col = HEX[m.team];
    if (m.st === 'hide' || m.st === 'warn') {
      if (own) {                                   // 내 두더지는 감지 범위가 희미하게 보여요
        ctx.globalAlpha = 0.28; ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.setLineDash([3, 4]);
        ctx.beginPath(); ctx.arc(m.x, m.y, m.d.trig, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.globalAlpha = own ? 1 : 0.55;
      const sh = m.st === 'warn' ? (Math.random() - 0.5) * 3 : 0;
      moleSprite(ctx, m.x + sh, m.y, 1, m.st === 'warn' ? 0.3 : 0, col);
    } else if (m.st === 'pop') {
      const el = 0.55 - m.t, rise = el < 0.12 ? el / 0.12 : el < 0.35 ? 1 : Math.max(0, 1 - (el - 0.35) / 0.2);
      ctx.globalAlpha = 1; moleSprite(ctx, m.x, m.y, 1.1, rise, col);
    } else if (m.st === 'crawl') {
      ctx.globalAlpha = 1; moleSprite(ctx, m.x, m.y, 0.85, 0.7 + 0.2 * Math.sin(clock * 20), col);
    }
  }
  ctx.globalAlpha = 1;
  ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#6b7280';
  for (const x of S.misses || []) { ctx.globalAlpha = Math.min(1, x.t / 0.4); ctx.fillText('빗나감', x.x, x.y - (0.7 - x.t) * 14); }
  ctx.globalAlpha = 1;
}

/* ---------- 엔젤 ---------- */
function drawAngel(u, c) {
  const x = u.x, y = u.y - 2 + Math.sin(clock * 4 + u.seed) * 1.8, r = u.d.r, fl = Math.sin(clock * 9 + u.seed) * .18;
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 1.5;               // 날개
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sg * (r + 5), y - 3, 8, 4.5, sg * (-.8 + fl), 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = '#d6a24a'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';                // 지팡이
  ctx.beginPath(); ctx.moveTo(x + r + 1, y + r - 2); ctx.lineTo(x + r + 9, y - r - 1); ctx.stroke(); ctx.lineCap = 'butt';
  ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x + r + 9, y - r - 2, 4, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 2; ctx.fillStyle = c;                      // 몸
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x - r * .35, y - r * .1, r * .25, r * .16, -.6, 0, TAU); ctx.fill();
  ctx.fillStyle = '#111'; [-3.5, 3.5].forEach(o => { ctx.beginPath(); ctx.arc(x + o, y + 2, 1.7, 0, TAU); ctx.fill(); });
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(x, y - r - 4, 7, 2.6, 0, 0, TAU); ctx.stroke();   // 광륜
}

function drawBless() {                              // 천사의 가호 장판: 은은한 금빛 원 + 돌아가는 빛줄기
  for (const z of S.blessZ || []) {
    const k = Math.min(1, z.t / .5, (z.max - z.t) / .25 + .2);
    ctx.globalAlpha = .2 * k; ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
    ctx.globalAlpha = .8 * k; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(z.x, z.y, z.r * .82, 0, TAU); ctx.stroke();
    ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = clock * .8 + i * TAU / 8; ctx.beginPath(); ctx.moveTo(z.x + Math.cos(a) * z.r * .35, z.y + Math.sin(a) * z.r * .35); ctx.lineTo(z.x + Math.cos(a) * z.r * .72, z.y + Math.sin(a) * z.r * .72); ctx.stroke(); }
    ctx.lineCap = 'butt';
  }
  ctx.globalAlpha = 1;
}

/* ---------- 천상의 문 ---------- */
function drawGate(u, c) {
  const x = u.x, r = u.d.r, pu = Math.max(0, u.pulse || 0) / .6, bob = Math.sin(clock * 2 + (u.seed || 0)) * 1.5, y = u.y + bob;
  ctx.fillStyle = `rgba(253,224,71,${.22 + pu * .4})`;                                  // 후광
  ctx.beginPath(); ctx.arc(x, y - 2, r + 9 + pu * 7, 0, TAU); ctx.fill();
  for (const sg of [-1, 1]) {                                                          // 흰 기둥 + 금띠 + 팀 색 보석
    const px = x + sg * (r - 2);
    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.rect(px - 3.5, y - r + 3, 7, r * 2 - 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.fillRect(px - 4.5, y - r + 3, 9, 3); ctx.fillRect(px - 4.5, y + r - 6, 9, 3);
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px, y - r - 1, 3.2, 0, TAU); ctx.fill(); ctx.stroke();
  }
  const gr = ctx.createRadialGradient(x, y + 2, 1, x, y + 2, r);                       // 문 안쪽의 빛
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(.55, 'rgba(253,230,138,.92)'); gr.addColorStop(1, 'rgba(253,224,71,.2)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - r + 5, y + r - 3); ctx.lineTo(x - r + 5, y - 3); ctx.arc(x, y - 3, r - 5, Math.PI, TAU); ctx.lineTo(x + r - 5, y + r - 3); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';   // 문 안에서 소용돌이치는 빛
  for (let i = 0; i < 3; i++) { const a0 = clock * (2 + i * .7) + i * 2; ctx.beginPath(); ctx.arc(x, y + 4, 3.5 + i * 3.2, a0, a0 + 1.7); ctx.stroke(); }
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4.5;                                    // 금빛 아치
  ctx.beginPath(); ctx.arc(x, y - 3, r - 2, Math.PI, TAU); ctx.stroke();
  ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y - 3, r + .3, Math.PI, TAU); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 1.2;            // 아치 위 작은 날개
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sg * 8, y - r - 3, 7, 3.4, sg * -.5 + Math.sin(clock * 6) * .08, 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(x, y - r - 9, 6, 2.2, 0, 0, TAU); ctx.stroke();   // 광륜
  ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.strokeStyle = 'rgba(30,41,59,.5)'; ctx.lineWidth = 1;   // 바닥 구름
  [[-13, r + 1, 6.5], [-4, r + 4, 7.5], [7, r + 2, 7], [15, r, 5]].forEach(([dx, dy, rr], i) => { ctx.beginPath(); ctx.arc(x + dx, y + dy + Math.sin(clock * 2 + i) * 1, rr, 0, TAU); ctx.fill(); });
  if (FX.level && S && S.parts && S.phase === 'battle' && Math.random() < .08) S.parts.push({ x: x + (Math.random() - .5) * r * 1.4, y: y + r - 4, vx: 0, vy: -26, r: 1.8, c: Math.random() < .5 ? '#fde047' : '#fff', life: .9, max: .9, g: -10 });   // 피어오르는 빛 알갱이
}

/* ---------- 언더월드 리그 ---------- */
function drawUndead(u, c) {                         // 초췌한 기사: 찌그러진 투구, 부러진 깃털, 금이 간 칼, 슬픈 얼굴
  const x = u.x, y = u.y + Math.sin(clock * 3 + (u.seed || 0)) * .7, r = u.d.r;
  ctx.fillStyle = '#4b5563'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 1.5;                  // 너덜너덜한 천
  ctx.beginPath(); for (let i = 0; i < 3; i++) { const bx = x - 7 + i * 7; ctx.moveTo(bx - 3, y + r - 3); ctx.lineTo(bx, y + r + 5 + (i % 2) * 2); ctx.lineTo(bx + 3, y + r - 3); } ctx.fill(); ctx.stroke();
  ctx.lineWidth = 2; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(70,90,70,.42)'; ctx.beginPath(); ctx.arc(x, y, r - 1, 0, TAU); ctx.fill();   // 창백한 회녹색 기운
  ctx.fillStyle = '#6b7280'; ctx.beginPath(); ctx.arc(x, y - 1, r + 1, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();   // 헤진 투구
  ctx.fillStyle = '#374151'; ctx.beginPath(); ctx.ellipse(x - 4, y - r + 3, 3.2, 2, -.4, 0, TAU); ctx.fill();     // 찌그러진 자국
  ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 2, y - r); ctx.lineTo(x + 4.5, y - r + 4); ctx.lineTo(x + 1.5, y - r + 7); ctx.stroke();   // 금
  ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - r - 1); ctx.quadraticCurveTo(x - 6, y - r - 9, x - 10, y - r - 3); ctx.stroke();   // 부러진 깃털
  ctx.beginPath(); ctx.moveTo(x + 1, y - r - 1); ctx.quadraticCurveTo(x + 3, y - r - 8, x + 7, y - r - 6); ctx.stroke();
  ctx.fillStyle = '#111'; [-3.5, 3.5].forEach(o => { ctx.beginPath(); ctx.ellipse(x + o, y + 3, 1.5, 2, 0, 0, TAU); ctx.fill(); });   // 축 처진 눈
  ctx.strokeStyle = '#111'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x - 2, y + 1.5); ctx.moveTo(x + 7, y); ctx.lineTo(x + 2, y + 1.5); ctx.stroke();   // 처진 눈썹
  ctx.beginPath(); ctx.arc(x, y + 10, 3, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();                       // 시무룩한 입
  ctx.fillStyle = '#7dd3fc'; ctx.beginPath(); ctx.arc(x + 5.5, y + 6, 1.3, 0, TAU); ctx.fill();            // 눈물 한 방울
  ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + r - 1, y + 3); ctx.lineTo(x + r + 5, y - 4); ctx.stroke();      // 부러진 칼
  ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + r + 6.5, y - 5.5); ctx.lineTo(x + r + 8.5, y - 8); ctx.stroke();
  ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + r - 3, y + 5); ctx.lineTo(x + r + 1, y + 1); ctx.stroke();
}

function drawGhost(u, c) {                          // 잉크 유령: 흐물흐물한 몸, 하얗게 빛나는 눈, 화난 표정, 낫
  const x = u.x, y = u.y + Math.sin(clock * 5 + (u.seed || 0)) * 1.6, r = u.d.r, hid = isHidden(u), mine = u.team === 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(.84, .84); ctx.translate(-x, -y);   // 언데드와 비슷한 크기로
  ctx.globalAlpha = hid ? (mine ? .5 : .15) : (u.second ? .72 : 1);                           // 은신: 내 유령은 반투명, 상대에겐 거의 안 보여요
  ctx.shadowColor = '#bfe0ff'; ctx.shadowBlur = hid ? 4 : 15;
  ctx.fillStyle = c; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y - 2, r + 1, Math.PI, 0); ctx.lineTo(x + r + 1, y + r + 3);
  for (let i = 0; i < 4; i++) ctx.lineTo(x + r + 1 - (i + .5) * (r * 2 + 2) / 4, y + r + 3 + (i % 2 ? -4 : 3) + Math.sin(clock * 6 + i) * 1.5);
  ctx.lineTo(x - r - 1, y + r + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(20,20,60,.5)'; ctx.beginPath(); ctx.arc(x, y - 2, r, 0, TAU); ctx.fill();   // 잉크처럼 어두운 몸
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x - 4, y + r + 6, 1.8, 0, TAU); ctx.arc(x + 5, y + r + 8, 1.4, 0, TAU); ctx.fill();   // 뚝뚝 떨어지는 잉크
  if (u.second) { ctx.strokeStyle = '#e8ecff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 1, y - r); ctx.lineTo(x + 2, y - 3); ctx.lineTo(x - 2, y + 2); ctx.stroke(); }   // 금 간 모습 (두 번째 부활)
  ctx.shadowColor = '#fff'; ctx.shadowBlur = 9; ctx.fillStyle = '#fff';
  [-4, 4].forEach(o => { ctx.beginPath(); ctx.ellipse(x + o, y - 2, 2.4, 3.3, o * .09, 0, TAU); ctx.fill(); });                   // 하얗게 빛나는 눈
  ctx.shadowBlur = 0; ctx.strokeStyle = '#0b0b1a'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x - 2, y - 5); ctx.moveTo(x + 8, y - 8); ctx.lineTo(x + 2, y - 5); ctx.stroke();   // 화난 눈썹
  ctx.beginPath(); ctx.arc(x, y + 7, 3, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();                                         // 화난 입
  ctx.strokeStyle = '#7c8cff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + r + 2, y + r + 3); ctx.lineTo(x + r + 9, y - r - 7); ctx.stroke();   // 낫 자루
  ctx.fillStyle = '#dbe6ff'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 1.5; ctx.beginPath();                                  // 낫 날
  ctx.moveTo(x + r + 9, y - r - 7); ctx.quadraticCurveTo(x + r + 1, y - r - 15, x - 4, y - r - 5); ctx.quadraticCurveTo(x + r, y - r - 9, x + r + 9, y - r - 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawReaper(u, c) {                         // 사신: 검은 후드, 거대한 낫, 붉게 빛나는 눈
  const x = u.x, y = u.y + Math.sin(clock * 2.5 + (u.seed || 0)) * 2, r = u.d.r;
  ctx.fillStyle = 'rgba(30,20,80,.28)'; ctx.beginPath(); ctx.ellipse(x, y + r + 6, r + 5, 5, 0, 0, TAU); ctx.fill();
  ctx.shadowColor = '#3b6bff'; ctx.shadowBlur = 12; ctx.fillStyle = '#14122b'; ctx.strokeStyle = '#05040f'; ctx.lineWidth = 2;   // 망토
  ctx.beginPath(); ctx.moveTo(x - r + 1, y - 3); ctx.quadraticCurveTo(x - r - 5, y + r - 2, x - r - 2, y + r + 8);
  for (let i = 1; i <= 5; i++) ctx.lineTo(x - r - 2 + i * (r * 2 + 4) / 5, y + r + 4 + (i % 2 ? 6 : 0) + Math.sin(clock * 4 + i) * 1.5);
  ctx.quadraticCurveTo(x + r + 5, y + r - 2, x + r - 1, y - 3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.fillStyle = c; ctx.globalAlpha = .75; ctx.fillRect(x - r + 3, y + 3, r * 2 - 6, 3); ctx.globalAlpha = 1;               // 팀 색 허리띠
  ctx.fillStyle = '#1b1838'; ctx.beginPath(); ctx.arc(x, y - 5, r - 2, 0, TAU); ctx.fill(); ctx.stroke();                   // 후드
  ctx.beginPath(); ctx.moveTo(x - 7, y - r + 1); ctx.lineTo(x, y - r - 9); ctx.lineTo(x + 7, y - r + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, y - 4, r - 5, r - 6, 0, 0, TAU); ctx.fill();                       // 어둠 속 얼굴
  ctx.shadowColor = '#ff2a2a'; ctx.shadowBlur = 10; ctx.fillStyle = '#ff3b3b';                                              // 붉게 빛나는 눈
  [-4, 4].forEach(o => { ctx.beginPath(); ctx.ellipse(x + o, y - 5, 2.2, 1.6, o * .12, 0, TAU); ctx.fill(); });
  ctx.shadowBlur = 0;
  const sw = u.cd > u.d.rate - .3 ? -.5 : 0;                                                                                // 공격할 때 낫을 휘둘러요
  ctx.save(); ctx.translate(x + r + 4, y + r + 6); ctx.rotate(sw);
  ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(6, -r * 2 - 18); ctx.stroke(); ctx.lineCap = 'butt';
  ctx.fillStyle = '#cfd8ff'; ctx.strokeStyle = '#05040f'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(6, -r * 2 - 18); ctx.quadraticCurveTo(-2, -r * 2 - 28, -r - 8, -r * 2 - 14); ctx.quadraticCurveTo(-2, -r * 2 - 21, 8, -r * 2 - 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  if (FX.level && S && S.parts && S.phase === 'battle' && Math.random() < .05) S.parts.push({ x: x + (Math.random() - .5) * r, y: y - r, vx: 0, vy: -24, r: 2, c: '#7be0ff', life: .8, max: .8, g: -10 });   // 떠오르는 영혼 불꽃
}

function drawCrow(u, c) {                           // 까마귀: 작고 빠른 검은 새
  const x = u.x, y = u.y, fl = Math.sin(clock * 22 + (u.seed || 0)), dir = u.team === 1 ? -1 : 1;
  ctx.fillStyle = '#262640'; ctx.strokeStyle = '#05040f'; ctx.lineWidth = 1.2;
  for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sg * 7, y - 1, 6, 2.8, sg * (.55 + fl * .5), 0, TAU); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#1b1b2e'; ctx.beginPath(); ctx.ellipse(x, y, 5.5, 6, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y + 1, 5, .3, Math.PI - .3); ctx.stroke();                 // 팀 색 띠
  ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.moveTo(x - 2, y + dir * 5); ctx.lineTo(x, y + dir * 10); ctx.lineTo(x + 2, y + dir * 5); ctx.closePath(); ctx.fill();   // 부리
  ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.arc(x - 2, y + dir * 2, 1.1, 0, TAU); ctx.arc(x + 2, y + dir * 2, 1.1, 0, TAU); ctx.fill();
}

function drawBurn(x, y, r) {                        // 몸 전체가 푸르게 일렁이며 타오르는 화상 표시 (눈에 확 띄게)
  ctx.save();
  ctx.shadowColor = '#5aa0ff'; ctx.shadowBlur = 14;
  ctx.globalAlpha = .3 + Math.sin(clock * 14) * .1; ctx.fillStyle = '#4a8bff'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();            // 몸이 푸르게 일렁임
  ctx.globalAlpha = .6 + Math.sin(clock * 12) * .2; ctx.strokeStyle = '#8fd0ff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r + 3, 0, TAU); ctx.stroke();   // 푸른 불길 테두리
  ctx.globalAlpha = 1;
  for (let i = 0; i < 5; i++) {
    const a = clock * 5 + i * TAU / 5, fx = x + Math.cos(a) * r * .9, fy = y + Math.sin(a) * r * .5 - r * .2, h = 13 + Math.sin(clock * 20 + i * 2) * 3.5;
    ctx.fillStyle = 'rgba(70,120,255,.92)'; ctx.beginPath(); ctx.moveTo(fx - 4, fy); ctx.quadraticCurveTo(fx - 4, fy - h * .6, fx, fy - h); ctx.quadraticCurveTo(fx + 4, fy - h * .6, fx + 4, fy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(190,235,255,.95)'; ctx.beginPath(); ctx.moveTo(fx - 2, fy); ctx.quadraticCurveTo(fx - 2, fy - h * .45, fx, fy - h * .7); ctx.quadraticCurveTo(fx + 2, fy - h * .45, fx + 2, fy); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawGraves() {                             // 언데드의 무덤: 검이 꽂힌 작은 무덤 + 부활까지 남은 시간
  for (const g of S.graves || []) {
    const k = 1 - Math.max(0, g.t) / g.max, soon = g.t < 1;
    if (soon) { ctx.globalAlpha = .25 + Math.sin(clock * 16) * .1; ctx.fillStyle = '#8aa0ff'; ctx.beginPath(); ctx.arc(g.x, g.y, 18, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }   // 곧 부활!
    ctx.fillStyle = '#5b6070'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(g.x, g.y + 4, 11, 5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9ca3af'; ctx.beginPath(); ctx.moveTo(g.x - 6, g.y + 3); ctx.lineTo(g.x - 6, g.y - 4); ctx.arc(g.x, g.y - 4, 6, Math.PI, 0); ctx.lineTo(g.x + 6, g.y + 3); ctx.closePath(); ctx.fill(); ctx.stroke();   // 묘비
    ctx.strokeStyle = '#d1d5db'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(g.x + 9, g.y + 4); ctx.lineTo(g.x + 9, g.y - 12); ctx.stroke();                                              // 꽂힌 검
    ctx.beginPath(); ctx.moveTo(g.x + 5, g.y - 8); ctx.lineTo(g.x + 13, g.y - 8); ctx.stroke();
    ctx.fillStyle = HEX[g.team]; ctx.beginPath(); ctx.moveTo(g.x + 9, g.y - 11); ctx.lineTo(g.x + 15, g.y - 9); ctx.lineTo(g.x + 9, g.y - 6); ctx.closePath(); ctx.fill();                          // 팀 색 천 조각
    ctx.strokeStyle = 'rgba(138,160,255,.95)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(g.x, g.y, 15, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();                              // 부활 진행 고리
  }
}