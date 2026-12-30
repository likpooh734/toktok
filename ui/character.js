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

// 옷. a = { cx, hy, headR, neckY }
const outfits = {
  ribbon: a => `<g transform="translate(${f(a.cx + a.headR * .6)} ${f(a.hy - a.headR * .78)}) rotate(18) scale(${f(a.headR / 50)})"><path d="M0 0c-6-10-20-16-24-8s6 16 24 8zM0 0c6-10 20-16 24-8s-6 16-24 8z" fill="#ff5d7a" ${sw(2.6)}/><circle r="6" fill="#ff8fa3" ${sw(2.6)}/></g>`,
  cap: a => {
    const w = a.headR * .56, y = a.hy - a.headR * .8;
    return `<g><path d="M${f(a.cx - w)} ${f(y)}a${f(w)} ${f(w * .82)} 0 0 1 ${f(w * 2)} 0z" fill="#ffd23f" ${sw()}/><path d="M${f(a.cx - w * .4)} ${f(y)}h${f(w * 2.1)}q4 7-5 9h${f(-w * 2)}z" fill="#3fa7e0" ${sw()}/><circle cx="${f(a.cx)}" cy="${f(y - w * .82)}" r="5" fill="#3fa7e0" ${sw(2.5)}/></g>`;
  },
  scarf: a => {
    const w = a.headR * .72, y = a.neckY;
    return `<g><rect x="${f(a.cx - w)}" y="${f(y - 9)}" width="${f(w * 2)}" height="18" rx="9" fill="#4cb782" ${sw()}/><path d="M${f(a.cx - w * .5)} ${f(y - 8)}v16M${f(a.cx)} ${f(y - 8)}v16M${f(a.cx + w * .5)} ${f(y - 8)}v16" stroke="#fff" stroke-width="6" opacity=".85"/><path d="M${f(a.cx - w * .55)} ${f(y + 4)}l-9 26h18z" fill="#4cb782" ${sw()}/></g>`;
  },
  crown: a => {
    const w = a.headR * .4, y = a.hy - a.headR * .86;
    return `<g><path d="M${f(a.cx - w)} ${f(y)}l-4-26l${f(w * .55)} 14l${f(w * .45 + 4)}-22l${f(w * .45 + 4)} 22l${f(w * .55)}-14l-4 26z" fill="#ffd23f" ${sw()}/><circle cx="${f(a.cx)}" cy="${f(y - 8)}" r="5" fill="#ff5d7a"/></g>`;
  }
};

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
        ${outfit && outfits[outfit] ? outfits[outfit](anchor) : ''}`;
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
    const ruff = stage === 3 && outfit !== 'scarf' ? `<path d="M${cx - 26} ${f(S.hy + S.hr * .82)}l7 12l6-10l7 12l6-12l7 10l7-12" fill="${CREAM}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` : '';
    const anchor = { cx, hy: S.hy, headR: S.hr, neckY: S.hy + S.hr * .95 };
    return `<ellipse cx="100" cy="${f(bottom + 6)}" rx="${f(S.brx * 1.6)}" ry="8" fill="rgba(0,0,0,.12)"/>
      ${tail(cx + S.brx * .45, S.by + S.bry * .45, S.tl)}
      ${raise ? '' : arm(-1) + arm(1)}
      <ellipse cx="${cx}" cy="${S.by}" rx="${S.brx}" ry="${S.bry}" fill="${FUR}" ${sw()}/>
      <ellipse cx="${cx}" cy="${f(S.by + S.bry * .22)}" rx="${f(S.brx * .6)}" ry="${f(S.bry * .68)}" fill="${CREAM}"/>
      ${legs}
      ${raise ? arm(-1) + arm(1) : ''}
      ${ruff}
      ${head({ cx, cy: S.hy, r: S.hr }, mood)}
      ${outfit && outfits[outfit] ? outfits[outfit](anchor) : ''}`;
  }
};

Tok.ui.character = function (opts = {}) {
  const kind = kinds[Tok.config.character.kind] || kinds.fox;
  const cls = ['char', opts.anim ? 'char-' + opts.anim : ''].join(' ');
  return `<svg class="${cls}" viewBox="0 -20 200 240" role="img" aria-label="${opts.label || '여우 친구'}">${kind(opts)}</svg>`;
};
Tok.ui.character.outfitIds = Object.keys(outfits);
}
