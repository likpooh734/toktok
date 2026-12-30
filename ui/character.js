// 캐릭터 그림: 아기 여우. 톡톡만의 독창적인 모습으로 그립니다.
// 귀엽게 보이도록: 머리가 크고 둥근 2등신, 큰 눈과 반짝임 두 개, 볼터치, 작은 ω 입, 이마의 작은 크림색 무늬.
// 단계: 0 잠든 아기(첫 실행 인사 때만) → 1 아기 → 2 어린이 → 3 어른. 옷은 머리·목 위치에 맞춰 겹쳐 그립니다.
// 다른 캐릭터를 넣을 때는 kinds에 같은 모양의 함수를 하나 더 추가하고 config.character.kind만 바꾸면 됩니다.
window.Tok = window.Tok || {};
Tok.ui = Tok.ui || {};
{
const TIP = '#8a4a26';
const INK = '#5b3520', FUR = '#ffa04d', FUR2 = '#f2852e', CREAM = '#fff6e8', PINK = '#ffb3c4', PAW = '#c96a2b';
const sw = (w = 3) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const f = n => Math.round(n * 10) / 10;

function eyes(cx, y, gap, r, mood) {
  const L = cx - gap, R = cx + gap;
  if (mood === 'sleep') {
    const c = x => `<path d="M${f(x - r)} ${f(y)}q${f(r)} ${f(r * .9)} ${f(r * 2)} 0" stroke="${INK}" stroke-width="${f(r * .38)}" fill="none" stroke-linecap="round"/>`;
    return c(L) + c(R);
  }
  if (mood === 'happy' || mood === 'eat' || mood === 'cheer') {
    const a = x => `<path d="M${f(x - r)} ${f(y + r * .3)}q${f(r)} ${f(-r * 1.5)} ${f(r * 2)} 0" stroke="${INK}" stroke-width="${f(r * .42)}" fill="none" stroke-linecap="round"/>`;
    return a(L) + a(R);
  }
  const e = x => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r * .86)}" ry="${f(r)}" fill="${INK}"/>
    <circle cx="${f(x + r * .3)}" cy="${f(y - r * .36)}" r="${f(r * .4)}" fill="#fff"/><circle cx="${f(x - r * .3)}" cy="${f(y + r * .38)}" r="${f(r * .17)}" fill="#fff"/>`;
  return `<g class="blink">${e(L)}${e(R)}</g>`;
}
function mouth(cx, y, w, mood) {
  if (mood === 'sleep') return '';
  if (mood === 'eat') return `<ellipse cx="${f(cx)}" cy="${f(y + w * .5)}" rx="${f(w * .7)}" ry="${f(w * .8)}" fill="#c4475a" ${sw(2.5)}/>`;
  if (mood === 'happy' || mood === 'cheer') return `<path d="M${f(cx - w)} ${f(y)}q${f(w)} ${f(w * 1.5)} ${f(w * 2)} 0z" fill="#c4475a" ${sw(2.5)}/><path d="M${f(cx - w * .45)} ${f(y + w * .7)}q${f(w * .45)} ${f(-w * .35)} ${f(w * .9)} 0" fill="#ff8fa0"/>`;
  // ω 입
  return `<path d="M${f(cx - w)} ${f(y)}q${f(w * .5)} ${f(w * .75)} ${f(w)} 0q${f(w * .5)} ${f(w * .75)} ${f(w)} 0" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
}

// 머리. h = { cx, cy, r }
function head({ cx, cy, r }, mood) {
  const ear = s => {
    const b1 = [cx + s * r * .98, cy - r * .3], tip = [cx + s * r * .82, cy - r * 1.28], b2 = [cx + s * r * .22, cy - r * .82];
    const c1 = [cx + s * r * 1.12, cy - r * .95], c2 = [cx + s * r * .45, cy - r * 1.22];
    const m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const ib1 = m(b1, b2, .18), ib2 = m(b1, b2, .82), itip = m(tip, [cx + s * r * .6, cy - r * .6], .42);
    const outline = `M${f(b1[0])} ${f(b1[1])}Q${f(c1[0])} ${f(c1[1])} ${f(tip[0])} ${f(tip[1])}Q${f(c2[0])} ${f(c2[1])} ${f(b2[0])} ${f(b2[1])}z`;
    const t1 = m(b1, tip, .66), t2 = m(b2, tip, .62);
    return `<path d="${outline}" fill="${FUR}"/>
      <path d="M${f(t1[0])} ${f(t1[1])}Q${f(m(c1, tip, .5)[0])} ${f(m(c1, tip, .5)[1])} ${f(tip[0])} ${f(tip[1])}Q${f(m(c2, tip, .5)[0])} ${f(m(c2, tip, .5)[1])} ${f(t2[0])} ${f(t2[1])}z" fill="${TIP}"/>
      <path d="${outline}" fill="none" ${sw()}/>
      <path d="M${f(ib1[0])} ${f(ib1[1])}Q${f(c1[0] - s * r * .1)} ${f(c1[1] + r * .1)} ${f(itip[0])} ${f(itip[1])}Q${f(c2[0] + s * r * .05)} ${f(c2[1] + r * .15)} ${f(ib2[0])} ${f(ib2[1])}z" fill="${PINK}"/>`;
  };
  const tuft = s => `<path d="M${f(cx + s * r * .95)} ${f(cy + r * .02)}l${f(s * r * .3)} ${f(r * .2)}l${f(-s * r * .22)} ${f(r * .1)}l${f(s * r * .2)} ${f(r * .18)}l${f(-s * r * .4)} ${f(r * .08)}z" fill="${FUR}" ${sw(2.6)}/>`;
  // 여우 얼굴 무늬: 흰 볼이 양옆으로 퍼지고, 주황색이 두 눈 사이로 코까지 내려옴
  const mask = `<path d="M${f(cx)} ${f(cy + r * .3)}C${f(cx - r * .12)} ${f(cy + r * .05)} ${f(cx - r * .3)} ${f(cy - r * .1)} ${f(cx - r * .55)} ${f(cy - r * .12)}C${f(cx - r * .85)} ${f(cy - r * .12)} ${f(cx - r * 1.02)} ${f(cy + r * .1)} ${f(cx - r * 1.0)} ${f(cy + r * .32)}C${f(cx - r * .92)} ${f(cy + r * .78)} ${f(cx - r * .4)} ${f(cy + r * .9)} ${f(cx)} ${f(cy + r * .9)}C${f(cx + r * .4)} ${f(cy + r * .9)} ${f(cx + r * .92)} ${f(cy + r * .78)} ${f(cx + r * 1.0)} ${f(cy + r * .32)}C${f(cx + r * 1.02)} ${f(cy + r * .1)} ${f(cx + r * .85)} ${f(cy - r * .12)} ${f(cx + r * .55)} ${f(cy - r * .12)}C${f(cx + r * .3)} ${f(cy - r * .1)} ${f(cx + r * .12)} ${f(cy + r * .05)} ${f(cx)} ${f(cy + r * .3)}z" fill="${CREAM}"/>`;
  const ey = cy + r * .14, gap = r * .43, er = r * .19;
  return `${ear(-1)}${ear(1)}${tuft(-1)}${tuft(1)}
    <ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r * 1.06)}" ry="${f(r * .94)}" fill="${FUR}" ${sw(3.2)}/>
    ${mask}
    <ellipse cx="${f(cx)}" cy="${f(cy - r * .56)}" rx="${f(r * .09)}" ry="${f(r * .15)}" fill="${CREAM}"/>
    <path d="M${f(cx - r * .62)} ${f(cy - r * .7)}q${f(r * .12)} ${f(-r * .1)} ${f(r * .24)} ${f(-r * .04)}M${f(cx + r * .38)} ${f(cy - r * .74)}q${f(r * .12)} ${f(-r * .06)} ${f(r * .24)} ${f(r * .04)}" stroke="${FUR2}" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${eyes(cx, ey, gap, er, mood)}
    <ellipse cx="${f(cx - r * .7)}" cy="${f(cy + r * .44)}" rx="${f(r * .17)}" ry="${f(r * .1)}" fill="${PINK}" opacity=".85"/>
    <ellipse cx="${f(cx + r * .7)}" cy="${f(cy + r * .44)}" rx="${f(r * .17)}" ry="${f(r * .1)}" fill="${PINK}" opacity=".85"/>
    <path d="M${f(cx - r * .1)} ${f(cy + r * .38)}q${f(r * .1)} ${f(-r * .05)} ${f(r * .2)} 0q${f(-r * .02)} ${f(r * .1)} ${f(-r * .1)} ${f(r * .13)}q${f(-r * .08)} ${f(-r * .03)} ${f(-r * .1)} ${f(-r * .13)}z" fill="${INK}"/>
    ${mouth(cx, cy + r * .53, r * .12, mood)}`;
}

// 몽실몽실한 꼬리(끝은 흰색). x,y = 몸 오른쪽 아래, s = 크기
function tail(x, y, s) {
  const p = (a, b) => `${f(x + a * s)} ${f(y + b * s)}`;
  return `<path d="M${p(-.15, .2)}C${p(.6, .42)} ${p(1.3, .05)} ${p(1.18, -.8)}C${p(1.12, -1.2)} ${p(.62, -1.3)} ${p(.42, -1.0)}C${p(.5, -.6)} ${p(.2, -.32)} ${p(-.2, -.35)}z" fill="${FUR}" ${sw()}/>
    <path d="M${p(1.18, -.8)}C${p(1.12, -1.2)} ${p(.62, -1.3)} ${p(.42, -1.0)}C${p(.55, -.78)} ${p(.9, -.66)} ${p(1.18, -.8)}z" fill="${CREAM}" ${sw(2.6)}/>`;
}

// 옷. 자리마다 따로 그림: back(꼬리 앞, 몸 뒤) → body(몸 위, 머리 아래) → top(머리 위) → fx(맨 앞 반짝임)
// a = { cx, hy, headR, neckY, by, brx, bry } (by·brx·bry는 몸 위치와 크기. 잠든 아기는 없음 → top만 그림)
// 오래 할수록 화려하게. 한 벌에 색은 2~3가지, 반짝임은 14일 보상에만.
const GOLD = '#ffd23f', ROSE = '#ff8fb8', ROSE2 = '#f0709f', NAVY = '#5b6fd8', NAVY2 = '#4557b8';
const star5 = (x, y, r, fill = GOLD, line = 0) => {
  let d = ''; for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .5 : r; d += `${i ? 'L' : 'M'}${f(x + Math.cos(t) * q)} ${f(y + Math.sin(t) * q)}`; }
  return `<path d="${d}z" fill="${fill}" ${line ? sw(line) : ''}/>`;
};
const twinkle = (x, y, r, delay) => `<path class="tw" style="animation-delay:${delay}s" d="M${x} ${f(y - r)}Q${f(x + r * .16)} ${f(y - r * .16)} ${f(x + r)} ${y}Q${f(x + r * .16)} ${f(y + r * .16)} ${x} ${f(y + r)}Q${f(x - r * .16)} ${f(y + r * .16)} ${f(x - r)} ${y}Q${f(x - r * .16)} ${f(y - r * .16)} ${x} ${f(y - r)}z" fill="#ffe27a" stroke="#e0a21c" stroke-width="1.6" stroke-linejoin="round"/>`;
const flower = (x, y, r, fill) => `<g ${sw(2.2)}>${[0, 1, 2, 3, 4].map(i => `<circle cx="${f(x + Math.cos(i * 1.2566 - 1.57) * r)}" cy="${f(y + Math.sin(i * 1.2566 - 1.57) * r)}" r="${f(r * .72)}" fill="${fill}"/>`).join('')}<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .62)}" fill="${GOLD}"/></g>`;
const outfits = {
  // 시작: 빨간 리본
  ribbon: { top: a => `<g transform="translate(${f(a.cx + a.headR * .6)} ${f(a.hy - a.headR * .78)}) rotate(18) scale(${f(a.headR / 50)})"><path d="M0 0c-6-10-20-16-24-8s6 16 24 8zM0 0c6-10 20-16 24-8s-6 16-24 8z" fill="#ff5d7a" ${sw(2.6)}/><circle r="6" fill="#ff8fa3" ${sw(2.6)}/></g>` },
  // 3일: 꽃 장식 노란 모자
  cap: { top: a => {
    const r = a.headR, x = a.cx, y = a.hy - r * .72;
    return `<path d="M${f(x - r * .5)} ${f(y)}C${f(x - r * .56)} ${f(y - r * .98)} ${f(x + r * .56)} ${f(y - r * .98)} ${f(x + r * .5)} ${f(y)}z" fill="${GOLD}" ${sw()}/>
      <path d="M${f(x - r * .84)} ${f(y + r * .04)}Q${x} ${f(y - r * .3)} ${f(x + r * .84)} ${f(y + r * .04)}Q${f(x + r * .8)} ${f(y + r * .2)} ${f(x + r * .6)} ${f(y + r * .13)}Q${x} ${f(y - r * .07)} ${f(x - r * .6)} ${f(y + r * .13)}Q${f(x - r * .8)} ${f(y + r * .2)} ${f(x - r * .84)} ${f(y + r * .04)}z" fill="#ffdf6b" ${sw()}/>
      ${flower(x - r * .33, y - r * .11, r * .1, '#fff')}${flower(x + r * .33, y - r * .11, r * .1, '#fff')}${flower(x, y - r * .2, r * .13, ROSE)}`;
  } },
  // 7일: 별무늬 망토 (id는 예전 목도리 그대로 두어 이미 받은 기록이 이어짐)
  scarf: {
    back: a => {
      const x = a.cx, t = a.by - a.bry * .95, b = a.by + a.bry * .92, w = a.brx, L = s => f(x + s * w);
      return `<path d="M${L(-.6)} ${f(t)}C${L(-1.3)} ${f(a.by - a.bry * .3)} ${L(-1.75)} ${f(a.by + a.bry * .4)} ${L(-1.85)} ${f(b)}Q${L(-1.4)} ${f(b + 9)} ${L(-.95)} ${f(b - 1)}Q${L(-.5)} ${f(b + 9)} ${x} ${f(b - 1)}Q${L(.5)} ${f(b + 9)} ${L(.95)} ${f(b - 1)}Q${L(1.4)} ${f(b + 9)} ${L(1.85)} ${f(b)}C${L(1.75)} ${f(a.by + a.bry * .4)} ${L(1.3)} ${f(a.by - a.bry * .3)} ${L(.6)} ${f(t)}z" fill="${NAVY}" ${sw()}/>
        <path d="M${L(-1.12)} ${f(b - 6)}Q${L(-1.12)} ${f(a.by)} ${L(-.8)} ${f(a.by - a.bry * .5)}M${L(1.12)} ${f(b - 6)}Q${L(1.12)} ${f(a.by)} ${L(.8)} ${f(a.by - a.bry * .5)}" stroke="${NAVY2}" stroke-width="3" fill="none" stroke-linecap="round"/>
        ${[-1, 1].map(s => star5(x + s * w * 1.45, a.by + a.bry * .55, w * .17) + star5(x + s * w * 1.24, a.by + a.bry * .02, w * .12)).join('')}`;
    },
    body: a => {
      const x = a.cx, w = a.headR * .7, y = a.neckY;
      return `<path d="M${f(x - w)} ${f(y - 8)}Q${x} ${f(y + 9)} ${f(x + w)} ${f(y - 8)}L${f(x + w * .92)} ${f(y + 7)}Q${x} ${f(y + 24)} ${f(x - w * .92)} ${f(y + 7)}z" fill="${NAVY}" ${sw()}/>${star5(x, y + 12, a.headR * .2, GOLD, 2.6)}`;
    }
  },
  // 14일: 반짝 왕관과 드레스, 주위에 별
  crown: {
    body: a => {
      const x = a.cx, w = a.brx, t = a.by - a.bry * .85, m = a.by - a.bry * .12, b = a.by + a.bry * .7, L = s => f(x + s * w);
      const hem = [-1.42, -.94, -.47, 0, .47, .94, 1.42];
      return `<path d="M${L(-.72)} ${f(t)}Q${L(-.98)} ${f(m - 6)} ${L(-.86)} ${f(m)}C${L(-1.1)} ${f(m + 10)} ${L(-1.35)} ${f(b - 14)} ${L(-1.42)} ${f(b)}${hem.slice(1).map((h, i) => `Q${L((h + hem[i]) / 2)} ${f(b + 13)} ${L(h)} ${f(b)}`).join('')}C${L(1.35)} ${f(b - 14)} ${L(1.1)} ${f(m + 10)} ${L(.86)} ${f(m)}Q${L(.98)} ${f(m - 6)} ${L(.72)} ${f(t)}z" fill="${ROSE}" ${sw()}/>
        <path d="M${L(-.5)} ${f(m + 8)}Q${L(-.62)} ${f(b - 8)} ${L(-.7)} ${f(b + 1)}M${L(.5)} ${f(m + 8)}Q${L(.62)} ${f(b - 8)} ${L(.7)} ${f(b + 1)}M${x} ${f(m + 9)}V${f(b - 2)}" stroke="${ROSE2}" stroke-width="3" fill="none" stroke-linecap="round"/>
        ${[-.95, -.3, .3, .95].map(s => `<circle cx="${L(s)}" cy="${f(b - 7)}" r="2.8" fill="#fff"/>`).join('')}
        <path d="M${L(-.88)} ${f(m - 3)}Q${x} ${f(m + 9)} ${L(.88)} ${f(m - 3)}v7Q${x} ${f(m + 17)} ${L(-.88)} ${f(m + 4)}z" fill="${GOLD}" ${sw(2.4)}/>
        ${[-1, 1].map(s => `<ellipse cx="${L(s * .86)}" cy="${f(t + 9)}" rx="${f(w * .27)}" ry="${f(w * .22)}" fill="#ffd3e3" ${sw(2.6)}/>`).join('')}`;
    },
    top: a => {
      const r = a.headR, x = a.cx, y = a.hy - r * .74, w = r * .5, h = r * .56;
      return `<path d="M${f(x - w)} ${f(y)}L${f(x - w * 1.16)} ${f(y - h * .74)}L${f(x - w * .52)} ${f(y - h * .4)}L${x} ${f(y - h * 1.08)}L${f(x + w * .52)} ${f(y - h * .4)}L${f(x + w * 1.16)} ${f(y - h * .74)}L${f(x + w)} ${f(y)}Q${x} ${f(y - r * .16)} ${f(x - w)} ${f(y)}z" fill="${GOLD}" ${sw()}/>
        ${[[-1.16, -.76], [0, -1.1], [1.16, -.76]].map(([p, q]) => `<circle cx="${f(x + w * p)}" cy="${f(y + h * q)}" r="${f(r * .075)}" fill="#fff" ${sw(2.2)}/>`).join('')}
        <path d="M${x} ${f(y - h * .66)}l${f(r * .1)} ${f(r * .13)}l${f(-r * .1)} ${f(r * .13)}l${f(-r * .1)} ${f(-r * .13)}z" fill="${ROSE2}" ${sw(2)}/>`;
    },
    fx: a => [[8, a.hy - a.headR * .72, 11, 0], [190, a.hy - a.headR * .9, 13, .5], [14, a.hy + a.headR * 1.0, 8, 1], [194, a.hy + a.headR * .22, 7, 1.3], [32, a.hy - a.headR * 1.22, 6, .8]].map(([x, y, r, d]) => twinkle(x, f(y), r, d)).join('')
  }
};
const wear = (outfit, part, a) => (outfit && outfits[outfit] && outfits[outfit][part] ? outfits[outfit][part](a) : '');

const kinds = {
  fox({ stage = 1, outfit = null, mood = 'idle' }) {
    if (stage === 0) {
      // 잠든 아기 여우: 몸을 동그랗게 말고 꼬리로 감싼 모습
      const h = { cx: 80, cy: 150, r: 44 };
      const anchor = { cx: h.cx, hy: h.cy, headR: h.r, neckY: h.cy + h.r * .95 };
      return `<ellipse cx="104" cy="208" rx="78" ry="8" fill="rgba(0,0,0,.12)"/>
        <ellipse cx="118" cy="176" rx="64" ry="30" fill="${FUR}" ${sw()}/>
        <path d="M178 178c12-26-12-48-40-40c22-2 32 12 24 28c-10 20-56 28-92 20c34 18 100 16 108-8z" fill="${FUR}" ${sw()}/>
        <path d="M70 196c-14 0-22-6-24-12c10 6 22 8 34 4z" fill="${CREAM}" ${sw(2.6)}/>
        ${head(h, 'sleep')}
        <text x="140" y="116" font-size="24" fill="${INK}" font-family="sans-serif" opacity=".55">z</text><text x="158" y="96" font-size="17" fill="${INK}" font-family="sans-serif" opacity=".4">z</text>
        ${wear(outfit, 'top', anchor)}`;
    }
    const S = [null,
      { hy: 100, hr: 60, by: 174, brx: 34, bry: 29, tl: 52 },   // 아기: 머리가 아주 크고 몸은 작음
      { hy: 90, hr: 55, by: 164, brx: 40, bry: 37, tl: 58 },    // 어린이
      { hy: 80, hr: 51, by: 154, brx: 46, bry: 46, tl: 64 }     // 어른: 키가 크고 꼬리가 풍성
    ][stage];
    const cx = 100, bottom = S.by + S.bry;
    const raise = mood === 'cheer';
    const arm = s => {
      const x = cx + s * S.brx * .72, y = S.by - S.bry * .3;
      const rot = raise ? s * -135 : s * -12;
      return `<g transform="rotate(${rot} ${f(x)} ${f(y)})"><ellipse cx="${f(x)}" cy="${f(y + 13)}" rx="9" ry="15" fill="${FUR}" ${sw()}/><ellipse cx="${f(x)}" cy="${f(y + 24)}" rx="7" ry="5.5" fill="${PAW}"/></g>`;
    };
    const legs = [-1, 1].map(s => `<ellipse cx="${f(cx + s * S.brx * .45)}" cy="${f(bottom - 3)}" rx="${11 + stage * 2}" ry="8.5" fill="${PAW}" ${sw()}/>`).join('');
    const ruff = stage === 3 && !outfits[outfit]?.body ? `<path d="M${cx - 26} ${f(S.hy + S.hr * .82)}l7 12l6-10l7 12l6-12l7 10l7-12" fill="${CREAM}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` : '';
    const anchor = { cx, hy: S.hy, headR: S.hr, neckY: S.hy + S.hr * .95, by: S.by, brx: S.brx, bry: S.bry };
    return `<ellipse cx="100" cy="${f(bottom + 6)}" rx="${f(S.brx * 1.6)}" ry="8" fill="rgba(0,0,0,.12)"/>
      ${tail(cx + S.brx * .45, S.by + S.bry * .45, S.tl)}
      ${wear(outfit, 'back', anchor)}
      ${raise ? '' : arm(-1) + arm(1)}
      <ellipse cx="${cx}" cy="${S.by}" rx="${S.brx}" ry="${S.bry}" fill="${FUR}" ${sw()}/>
      <ellipse cx="${cx}" cy="${f(S.by + S.bry * .22)}" rx="${f(S.brx * .6)}" ry="${f(S.bry * .68)}" fill="${CREAM}"/>
      ${legs}
      ${wear(outfit, 'body', anchor)}
      ${raise ? arm(-1) + arm(1) : ''}
      ${ruff}
      ${head({ cx, cy: S.hy, r: S.hr }, mood)}
      ${wear(outfit, 'top', anchor)}${wear(outfit, 'fx', anchor)}`;
  }
};

Tok.ui.character = function (opts = {}) {
  const kind = kinds[Tok.config.character.kind] || kinds.fox;
  const cls = ['char', opts.anim ? 'char-' + opts.anim : ''].join(' ');
  return `<svg class="${cls}" viewBox="0 -20 200 240" role="img" aria-label="${opts.label || '여우 친구'}">${kind(opts)}</svg>`;
};
Tok.ui.character.outfitIds = Object.keys(outfits);
}
