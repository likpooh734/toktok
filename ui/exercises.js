// 문제 유형별 화면. 각 함수는 (그릴 곳, 문제, ctx)를 받아 끝나면 결과를 돌려줍니다.
// 결과: { ok, firstTry, scorable(정답률에 넣을지), listenOnly, skipped }
window.Tok = window.Tok || {};
Tok.ui = Tok.ui || {};
{
const D = Tok.ui.dom, { esc, $, $$, wait, icons } = D;
const PH = () => Tok.content.phrases;
const A = () => Tok.audio;

const hearRow = (slow = true) => `<div class="hear-row"><button class="hear" data-act="hear">${icons.speaker}<span>듣기</span></button>${slow ? `<button class="hear slow" data-act="slow" aria-label="천천히 듣기">${icons.turtle}</button>` : ''}</div>`;
function wireHear(root, text) {
  const h = $(root, '[data-act=hear]'), s = $(root, '[data-act=slow]');
  // 누른 버튼은 소리가 나는 동안 노랗게 표시
  let n = 0;
  const on = (b, slow) => async () => {
    const my = ++n;
    [h, s].forEach(x => x?.classList.toggle('playing', x === b));
    await A().en(text, slow);
    if (my === n) b.classList.remove('playing');
  };
  if (h) h.onclick = on(h, false);
  if (s) s.onclick = on(s, true);
}

// ---------- 듣고 따라 말하기 ----------
function say(host, step, ctx) {
  return new Promise(resolve => {
    const w = ctx.word(step.wordId);
    const speak = () => !ctx.skipSpeak && A().speechOn();
    // recall: 소리 없이 그림만 보고 먼저 말하기. 말할 수 없으면 보통 따라 말하기로
    let recall = !!step.recall && speak(), hinted = false, shown = false;
    const reveal = () => { if (!recall || shown) return; shown = true; $(host, '.stage')?.classList.remove('recall'); };
    const draw = () => {
      const canSay = speak();
      host.innerHTML = `<div class="stage${recall ? ' recall' : ''}">
        <div class="pic">${recall ? '<span class="new-tag think">🤔 기억나?</span>' : step.isNew ? '<span class="new-tag">✨ 새 단어</span>' : step.again ? '<span class="new-tag again">다시 만났네!</span>' : ''}<div><div class="emo ${!Tok.content.artUrl(w.pic, w.id) && [...(w.pic || '')].length > 3 ? 'many' : ''}">${D.pic(w)}</div>${w.letter ? `<div class="ph"><b>${esc(w.letter)}${esc(w.letter.toLowerCase())}</b>「${esc(w.sound)}」 소리${w.end ? '(끝)' : ''}</div>` : ''}<div class="en ${w.en.length > 11 ? 'long' : ''}">${esc(w.en)}</div><div class="ko">${esc(w.ko)}</div></div></div>
        <div class="ctrl">
          <div class="say" data-el="say">${recall ? PH().recallPrompt : canSay ? PH().sayPrompt : PH().listenPrompt}</div>
          ${recall ? `<div class="hear-row"><button class="hear hint" data-act="hear">${icons.speaker}<span>힌트 듣기</span></button></div>` : hearRow()}
          ${canSay ? `<button class="mic" data-act="mic">${icons.mic}<span>따라 말하기</span></button>
            <button class="linkish" data-act="cant">${esc(PH().cantSpeak)}</button>` : `<button class="next" data-act="next">다음</button>`}
        </div></div>`;
      wireHear(host, w.en);
      if (recall) $(host, '[data-act=hear]').addEventListener('click', () => { hinted = true; reveal(); });
      const sayEl = $(host, '[data-el=say]');
      if (!canSay) {
        $(host, '[data-act=next]').onclick = () => resolve({ ok: true, scorable: false, listenOnly: true });
        return;
      }
      const mic = $(host, '[data-act=mic]');
      $(host, '[data-act=cant]').onclick = () => { ctx.setSkipSpeak(); resolve({ ok: true, scorable: false, skipped: true }); };
      let attempt = 0;
      mic.onclick = async () => {
        attempt++;
        A().stop();
        mic.disabled = true; mic.classList.add('on'); mic.querySelector('span').textContent = '잠깐만…';
        $$(host, '.hear').forEach(b => b.disabled = true);
        sayEl.textContent = PH().sayIt(w.en);
        const res = await A().listen({ record: ctx.setting('speech.record'), ms: ctx.setting('speech.listenMs'), onready: () => { mic.querySelector('span').textContent = '듣고 있어요…'; } });
        mic.classList.remove('on'); mic.querySelector('span').textContent = '따라 말하기';
        const ok = Tok.engine.lesson.isMatch(w, res.heard);
        ctx.log({ word: w.en, attempt, ...res, ok });
        $$(host, '.hear').forEach(b => b.disabled = false);
        if (!A().speechOn()) { // 권한·인터넷 문제 → 이 접속에선 듣기만
          sayEl.textContent = A().offReason();
          mic.remove(); $(host, '[data-act=cant]')?.remove();
          const nx = document.createElement('button'); nx.className = 'next'; nx.textContent = '다음';
          nx.onclick = () => resolve({ ok: true, scorable: false, listenOnly: true });
          $(host, '.ctrl').appendChild(nx); return;
        }
        if (ctx.setting('speech.record') && !A().recConflict && !res.err) await A().prepareRecorder();
        if (ok) { reveal(); resolve({ ok: true, firstTry: attempt === 1, scorable: false, said: true, recall: !!step.recall && recall, hinted }); return; }
        reveal();
        sayEl.textContent = PH().heardYou;
        if (res.audio) { await wait(250); await A().play(res.audio); }
        await wait(300);
        await A().en(w.en);
        if (attempt < ctx.setting('speech.maxTries')) { sayEl.textContent = '한 번 더 말해 볼까?'; mic.disabled = false; }
        else resolve({ ok: false, scorable: false, said: true });
      };
    };
    draw();
    if (!recall) A().en(w.en);
  });
}

// ---------- 듣고 그림 고르기 (그림 3개) ----------
function pick(host, step, ctx) {
  return new Promise(resolve => {
    const w = ctx.word(step.wordId);
    host.innerHTML = `<div class="quiz">
      <div class="q"><span data-el="say">${PH().pickPrompt}</span>${hearRow()}</div>
      <div class="opts n${step.opts.length}">${step.opts.map(id => { const o = ctx.word(id); return `<button class="opt" data-id="${esc(id)}" aria-label="${esc(o.ko || o.en)}">${D.pic(o)}</button>`; }).join('')}</div></div>`;
    wireHear(host, w.en);
    A().en(w.en);
    let tries = 0, solved = false;
    $$(host, '.opt').forEach(b => b.onclick = () => {
      if (solved || b.classList.contains('miss')) return; tries++;
      if (b.dataset.id === w.id) {
        solved = true; b.classList.add('good');
        $$(host, '.opt').forEach(x => x !== b && x.classList.add('dim'));
        ctx.stat(w.id, 'pick', tries === 1);
        A().en(w.en).then(() => resolve({ ok: true, firstTry: tries === 1, scorable: true }));
      } else if (step.oneShot) { // 레벨 찾기: 한 번만
        solved = true; b.classList.add('miss'); $$(host, '.opt').forEach(x => x.dataset.id === w.id && x.classList.add('good'));
        setTimeout(() => resolve({ ok: false, firstTry: false, scorable: true }), 700);
      } else { b.classList.add('miss'); $(host, '[data-el=say]').textContent = D.vary(PH().tryAgain, 'try'); A().en(w.en); }
    });
  });
}

// ---------- 그림과 단어 짝 맞추기 (3~4쌍) ----------
function match(host, step, ctx) {
  return new Promise(resolve => {
    const ids = step.wordIds.slice(0, 4);
    const left = Tok.engine.lesson.shuffle(ids.slice()), right = Tok.engine.lesson.shuffle(ids.slice());
    const snd = !!step.sound && !step.letters;
    const rightTile = (id, n) => snd
      ? `<button class="tile snd-tile c${n}" data-side="R" data-id="${esc(id)}" aria-label="소리 ${n + 1}">${icons.speaker}<b>${n + 1}</b></button>`
      : `<button class="tile word-tile ${!step.letters && ids.some(x => ctx.word(x).en.length > 11) ? 'long' : ''}" data-side="R" data-id="${esc(id)}">${esc(step.letters ? ctx.word(id).letter + ctx.word(id).letter.toLowerCase() : ctx.word(id).en)}</button>`;
    host.innerHTML = `<div class="quiz">
      <div class="q"><span data-el="say">${step.letters ? PH().matchLetterPrompt : snd ? PH().matchSoundPrompt : PH().matchPrompt}</span></div>
      <div class="pairs${snd ? ' snd' : ''}${ids.some(x => ctx.word(x).scene) ? ' scenes' : ''}">
        <div class="col">${left.map(id => `<button class="tile pic-tile" data-side="L" data-id="${esc(id)}" aria-label="${esc(ctx.word(id).ko)}">${D.pic(ctx.word(id))}</button>`).join('')}</div>
        <div class="col">${right.map(rightTile).join('')}</div>
      </div></div>`;
    let sel = { L: null, R: null }, done = 0, mistakes = 0, said = Promise.resolve();
    $$(host, '.tile').forEach(t => t.onclick = () => {
      if (t.classList.contains('done')) return;
      const side = t.dataset.side;
      if (side === 'R') said = A().en(ctx.word(t.dataset.id).en);
      if (sel[side]) sel[side].classList.remove('sel');
      sel[side] = t; t.classList.add('sel');
      if (sel.L && sel.R) {
        const a = sel.L, b = sel.R; sel = { L: null, R: null };
        if (a.dataset.id === b.dataset.id) {
          [a, b].forEach(x => { x.classList.remove('sel'); x.classList.add('done'); });
          ctx.stat(a.dataset.id, 'pick', true);
          if (++done === ids.length) Promise.all([said, wait(450)]).then(() => resolve({ ok: true, firstTry: mistakes === 0, scorable: true }));
        } else {
          mistakes++;
          [a, b].forEach(x => { x.classList.remove('sel'); x.classList.add('miss'); setTimeout(() => x.classList.remove('miss'), 450); });
          ctx.stat(a.dataset.id, 'pick', false);
        }
      }
    });
  });
}

// ---------- 알파벳 손가락 따라 쓰기 ----------
function trace(host, step, ctx) {
  return new Promise(resolve => {
    const L = step.letter;
    host.innerHTML = `<div class="quiz trace">
      <div class="q"><span data-el="say">${esc(PH().tracePrompt(L))}</span>${hearRow(false)}</div>
      <div class="trace-box"><canvas aria-label="${esc(L)} 따라 쓰기 칸"></canvas><div class="trace-fallback hide">${esc(L)}</div></div>
      <div class="row-btns"><button class="mid soft" data-act="clear">지우기</button><button class="next" data-act="done" disabled>다 썼어요</button></div></div>`;
    $(host, '[data-act=hear]').onclick = () => A().en(L);
    A().en(L);
    const cv = $(host, 'canvas'), box = $(host, '.trace-box');
    const ctx2 = cv.getContext && cv.getContext('2d');
    const doneBtn = $(host, '[data-act=done]');
    const finish = () => resolve({ ok: true, firstTry: true, scorable: false });
    doneBtn.onclick = finish;
    if (!ctx2) { $(host, '.trace-fallback').classList.remove('hide'); cv.classList.add('hide'); doneBtn.disabled = false; return; }

    const dpr = window.devicePixelRatio || 1;
    const size = Math.floor(Math.max(220, Math.min((box.clientWidth || 380) - 20, (window.innerHeight || 700) * .47)));   // 정수여야 아래 점 뽑기가 맞음
    cv.style.width = cv.style.height = size + 'px';
    cv.width = cv.height = Math.round(size * dpr);
    ctx2.scale(dpr, dpr);
    const font = `700 ${size * .78}px "Arial Rounded MT Bold","Helvetica Neue",Arial,sans-serif`;
    // 글자 모양 점 뽑기(맞게 썼는지 보는 기준)
    const off = document.createElement('canvas'); off.width = off.height = size;
    const o = off.getContext('2d');
    o.font = font; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(L, size / 2, size * .54);
    const px = o.getImageData(0, 0, size, size).data; const target = [];
    const stepPx = Math.max(4, Math.round(size / 45));
    for (let y = 0; y < size; y += stepPx) for (let x = 0; x < size; x += stepPx) if (px[(y * size + x) * 4 + 3] > 128) target.push([x, y]);
    const covered = new Uint8Array(target.length);
    const brush = size * .085;
    let drawn = 0, nearCount = 0, length = 0;

    function guide() {
      ctx2.clearRect(0, 0, size, size);
      ctx2.font = font; ctx2.textAlign = 'center'; ctx2.textBaseline = 'middle';
      ctx2.fillStyle = 'rgba(79,179,232,.22)'; ctx2.fillText(L, size / 2, size * .54);
      ctx2.setLineDash([6, 8]); ctx2.lineWidth = 3; ctx2.strokeStyle = 'rgba(47,151,209,.75)'; ctx2.strokeText(L, size / 2, size * .54); ctx2.setLineDash([]);
    }
    guide();
    const score = () => {
      const cov = covered.reduce((a, b) => a + b, 0) / Math.max(1, target.length);
      const prec = drawn ? nearCount / drawn : 0;
      return { cov, prec };
    };
    let last = null, ended = false;
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * size / r.width, (e.clientY - r.top) * size / r.height]; };
    const mark = ([x, y]) => {
      drawn++; let near = false;
      for (let i = 0; i < target.length; i++) {
        const dx = target[i][0] - x, dy = target[i][1] - y;
        if (dx * dx + dy * dy < brush * brush) { covered[i] = 1; near = true; }
      }
      if (near) nearCount++;
    };
    cv.style.touchAction = 'none';
    cv.onpointerdown = e => { ctx.touch(); last = pos(e); mark(last); cv.setPointerCapture?.(e.pointerId); };
    cv.onpointermove = e => {
      if (!last) return; ctx.touch();
      const p = pos(e);
      ctx2.lineCap = 'round'; ctx2.lineJoin = 'round'; ctx2.lineWidth = size * .07; ctx2.strokeStyle = '#ff6b5b';
      ctx2.beginPath(); ctx2.moveTo(last[0], last[1]); ctx2.lineTo(p[0], p[1]); ctx2.stroke();
      // 빨리 그어도 빈틈이 없게 사이사이도 센다
      const dist = Math.hypot(p[0] - last[0], p[1] - last[1]), n = Math.max(1, Math.ceil(dist / (brush / 2)));
      for (let i = 1; i <= n; i++) mark([last[0] + (p[0] - last[0]) * i / n, last[1] + (p[1] - last[1]) * i / n]);
      length += dist; last = p;
      if (length >= size * .3) doneBtn.disabled = false;   // 삐뚤어도 어느 정도 그렸으면 넘어갈 수 있게
    };
    cv.onpointerup = cv.onpointercancel = () => {
      last = null; const { cov, prec } = score();
      if (!ended && cov >= .85 && prec >= .5) {   // 거의 다 따라 썼으면 저절로 넘어감
        ended = true; $(host, '[data-el=say]').textContent = '다 썼어! 멋지다!';
        setTimeout(finish, 700);
      }
    };
    $(host, '[data-act=clear]').onclick = () => { covered.fill(0); drawn = nearCount = length = 0; doneBtn.disabled = true; guide(); };
  });
}

// ---------- 단어 블록으로 문장 만들기 (레벨 3용 틀) ----------
function build(host, step, ctx) {
  return new Promise(resolve => {
    const s = step.sample;
    const LS = Tok.engine.lesson;
    const bank = LS.shuffle([...s.tokens, ...(s.extra || [])].map((t, i) => ({ t, i })));
    host.innerHTML = `<div class="quiz${s.sound ? ' blocks' : ''}">
      <div class="q"><span data-el="say">${s.sound ? PH().blocksPrompt : s.spell ? PH().spellPrompt : PH().buildPrompt}</span>${hearRow()}</div>
      ${s.pic || s.img ? `<div class="mini-pic">${D.pic(s)}</div>` : ''}
      ${s.sound ? '' : `<div class="ko-hint">${esc(s.ko || '')}</div>`}
      <div class="slots ${s.spell ? 'spell' : ''}" data-el="ans"></div>
      <div class="bank" data-el="bank">${bank.map(b => `<button class="block${s.sound ? ' snd' : ''}" data-i="${b.i}" data-t="${esc(b.t)}">${s.sound ? icons.speaker : ''}<span>${esc(b.t)}</span></button>`).join('')}</div>
      <button class="next" data-act="check" disabled>확인</button></div>`;
    wireHear(host, s.sentence);
    A().en(s.sentence);
    const ans = $(host, '[data-el=ans]'), bankEl = $(host, '[data-el=bank]'), chk = $(host, '[data-act=check]');
    let tries = 0;
    const update = () => { chk.disabled = !ans.children.length; };
    $$(host, '.block').forEach(b => b.onclick = () => {
      const toAns = b.parentElement === bankEl;
      if (s.sound && toAns) A().en(LS.tokenSound(b.dataset.t));   // 블록을 누르면 그 낱말 소리
      (toAns ? ans : bankEl).appendChild(b); update();
    });
    const norm = a => a.join(' ').toLowerCase();
    chk.onclick = () => {
      tries++;
      const got = [...ans.children].map(b => b.dataset.t);
      if (norm(got) === norm(s.tokens)) { if (step.wordId) ctx.stat(step.wordId, 'pick', tries === 1); chk.disabled = true; $$(host, '.block').forEach(b => b.disabled = true); ans.classList.add('good'); A().en(s.sentence).then(() => resolve({ ok: true, firstTry: tries === 1, scorable: true })); }
      else if (step.oneShot) { chk.disabled = true; resolve({ ok: false, firstTry: false, scorable: true }); }
      else { ans.classList.add('miss'); setTimeout(() => ans.classList.remove('miss'), 450); $(host, '[data-el=say]').textContent = D.vary(PH().tryAgain, 'try'); A().en(s.sentence); }
    };
  });
}

// ---------- 처음 소리 글자 고르기 (레벨 찾기·레벨 2용) ----------
function letter(host, step, ctx) {
  return new Promise(resolve => {
    host.innerHTML = `<div class="quiz">
      <div class="q"><span data-el="say">${step.end ? PH().letterEndPrompt : PH().letterPrompt}</span>${hearRow()}</div>
      <div class="pic small"><div class="emo">${D.pic(step)}</div></div>
      <div class="opts">${step.opts.map(l => `<button class="opt letter" data-l="${esc(l)}">${esc(l)}</button>`).join('')}</div></div>`;
    wireHear(host, step.word);
    A().en(step.word);
    let tries = 0, solved = false;
    $$(host, '.opt').forEach(b => b.onclick = () => {
      if (solved || b.classList.contains('miss')) return; tries++;
      if (b.dataset.l === step.answer) { solved = true; if (step.wordId) ctx.stat(step.wordId, 'pick', tries === 1); b.classList.add('good'); A().en(step.word).then(() => resolve({ ok: true, firstTry: tries === 1, scorable: true })); }
      else { b.classList.add('miss'); if (step.oneShot) { solved = true; setTimeout(() => resolve({ ok: false, firstTry: false, scorable: true }), 500); } }
    });
  });
}

// ---------- 글자를 읽고 그림 고르기 (레벨 2) ----------
function read(host, step, ctx) {
  return new Promise(resolve => {
    const w = ctx.word(step.wordId);
    host.innerHTML = `<div class="quiz">
      <div class="q"><span data-el="say">${PH().readPrompt}</span><div class="read-word ${w.en.length > 8 ? 'long' : ''}">${esc(w.en)}</div>${hearRow()}</div>
      <div class="opts n${step.opts.length}">${step.opts.map(id => { const o = ctx.word(id); return `<button class="opt" data-id="${esc(id)}" aria-label="${esc(o.ko || o.en)}">${D.pic(o)}</button>`; }).join('')}</div></div>`;
    wireHear(host, w.en);
    let tries = 0, solved = false;
    $$(host, '.opt').forEach(b => b.onclick = () => {
      if (solved || b.classList.contains('miss')) return; tries++;
      if (b.dataset.id === w.id) {
        solved = true; b.classList.add('good'); ctx.stat(w.id, 'pick', tries === 1);
        A().en(w.en).then(() => resolve({ ok: true, firstTry: tries === 1, scorable: true }));
      } else { b.classList.add('miss'); $(host, '[data-el=say]').textContent = D.vary(PH().tryAgain, 'try'); A().en(w.en); }
    });
  });
}

// ---------- 문장 빈칸 고르기 (레벨 3) ----------
function fill(host, step, ctx) {
  return new Promise(resolve => {
    const w = ctx.word(step.wordId);
    host.innerHTML = `<div class="quiz">
      <div class="q"><span data-el="say">${PH().fillPrompt}</span>${hearRow()}</div>
      <div class="mini-pic">${D.pic(w)}</div>
      <div class="fill-line">${esc(w.tokens.slice(0, -1).join(' '))} <u data-el="gap">&nbsp;&nbsp;?&nbsp;&nbsp;</u></div>
      <div class="ko-hint">${esc(w.ko)}</div>
      <div class="bank">${step.opts.map(t => `<button class="block" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div></div>`;
    wireHear(host, w.en);
    A().en(w.en);
    let tries = 0, solved = false;
    $$(host, '.block').forEach(b => b.onclick = () => {
      if (solved || b.classList.contains('miss')) return; tries++;
      if (b.dataset.t === step.answer) {
        solved = true; b.classList.add('good'); $(host, '[data-el=gap]').textContent = step.answer; ctx.stat(w.id, 'pick', tries === 1);
        A().en(w.en).then(() => resolve({ ok: true, firstTry: tries === 1, scorable: true }));
      } else { b.classList.add('miss'); $(host, '[data-el=say]').textContent = D.vary(PH().tryAgain, 'try'); A().en(w.en); }
    });
  });
}

// ---------- 듣고 단어 고르기 (그림 없이 글자로) ----------
function word(host, step, ctx) {
  return new Promise(resolve => {
    const w = ctx.word(step.wordId);
    host.innerHTML = `<div class="quiz">
      <div class="q"><span data-el="say">${step.mean ? PH().meanPrompt : PH().wordPrompt}</span>${step.mean ? '' : hearRow()}</div>
      ${step.mean ? `<div class="mean">${Tok.ui.character({ stage: Tok.engine.progress.stage(Tok.state.character.food, Tok.config), outfit: Tok.state.character.wearing })}<div class="mean-b">${esc(w.ko)}</div></div>` : ''}
      <div class="word-opts">${step.opts.map(id => `<button class="opt word" data-id="${esc(id)}">${esc(ctx.word(id).en)}</button>`).join('')}</div></div>`;
    wireHear(host, w.en);
    if (!step.mean) A().en(w.en);
    let tries = 0, solved = false;
    $$(host, '.opt').forEach(b => b.onclick = () => {
      if (solved || b.classList.contains('miss')) return; tries++;
      if (b.dataset.id === w.id) {
        solved = true; b.classList.add('good'); ctx.stat(w.id, 'pick', tries === 1);
        A().en(w.en).then(() => resolve({ ok: true, firstTry: tries === 1, scorable: true }));
      } else { b.classList.add('miss'); $(host, '[data-el=say]').textContent = D.vary(PH().tryAgain, 'try'); A().en(w.en); }
    });
  });
}

// ---------- 이야기 듣기 (레벨 4) ----------
// 장면 그림을 한 장씩 보여 주며 문장 소리를 먼저 들려줌.
// along(마지막 같이 말하기)이면 문장마다 「따라 말하기」 버튼으로 말해 보고 넘어감(정답률에는 안 넣음). 말할 수 없으면 잠깐 쉬었다 넘어감
function story(host, step, ctx) {
  return new Promise(resolve => {
    const ws = step.wordIds.map(id => ctx.word(id));
    host.innerHTML = `<div class="story">
      <div class="q"><span data-el="say">${esc(step.along ? PH().storyAlongPrompt : PH().storyPrompt)}</span></div>
      <button class="story-pic" data-act="again" aria-label="다시 듣기"><span data-el="pic"></span></button>
      <div class="story-txt"><div class="en" data-el="en"></div><div class="ko" data-el="ko"></div></div>
      <div class="dots">${ws.map((_, i) => `<button class="dot" data-i="${i}" aria-label="${i + 1}번째 장면"></button>`).join('')}</div>
      <div class="ctrl">${hearRow()}${step.along ? `<button class="mic hide" data-act="mic">${icons.mic}<span>따라 말하기</span></button><button class="linkish hide" data-act="skip">${esc(PH().storySkip)}</button>` : ''}<button class="next" data-act="next" disabled>다음</button></div></div>`;
    const root = $(host, '.story'), sayEl = $(root, '[data-el=say]'), nx = $(root, '[data-act=next]');
    const mic = $(root, '[data-act=mic]'), skip = $(root, '[data-act=skip]');
    const canSay = () => !!step.along && !ctx.skipSpeak && A().speechOn();
    let cur = -1, auto = true, tries = 0, waiter = null;
    const done1 = () => { const f = waiter; waiter = null; skip?.classList.add('hide'); f && f(); };
    const alive = () => root.isConnected;
    const show = i => {
      cur = i; const w = ws[i];
      $(root, '[data-el=pic]').innerHTML = D.pic(w);
      $(root, '[data-el=en]').textContent = w.en;
      $(root, '[data-el=ko]').textContent = w.ko;
      $$(root, '.dot').forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('seen', k < i || !auto); });
      wireHear(root, w.en);
      tries = 0;
    };
    // 따라 말하기: 맞게 말하거나 여러 번 해 보면 다음 문장으로
    if (mic) mic.onclick = async () => {
      const w = ws[cur]; if (!w) return;
      tries++; A().stop();
      const lab = mic.querySelector('span');
      mic.disabled = true; mic.classList.add('on'); lab.textContent = '잠깐만…';
      $$(root, '.hear').forEach(b => b.disabled = true);
      sayEl.textContent = PH().sayIt(w.en);
      const res = await A().listen({ record: false, ms: ctx.setting('speech.listenMs'), onready: () => { lab.textContent = '듣고 있어요…'; } });
      mic.classList.remove('on'); lab.textContent = '따라 말하기'; mic.disabled = false;
      $$(root, '.hear').forEach(b => b.disabled = false);
      if (!alive()) return;
      const ok = Tok.engine.lesson.isMatch(w, res.heard);
      ctx.log({ word: w.en, attempt: tries, ...res, ok });
      if (!A().speechOn()) { sayEl.textContent = A().offReason(); mic.classList.add('hide'); done1(); return; }
      if (ok) { sayEl.textContent = D.vary(PH().praiseSay, 'along'); await wait(900); done1(); }
      else if (tries < ctx.setting('speech.maxTries')) { sayEl.textContent = '한 번 더 말해 볼까?'; await A().en(w.en); }
      else { sayEl.textContent = PH().moveOn; await wait(900); done1(); }
    };
    if (skip) skip.onclick = () => { A().stop(); done1(); };
    // 그만하기 확인 창이 떠 있는 동안에는 다음 장면으로 넘어가지 않음
    const held = async () => { while (alive() && document.querySelector('.sheet')) await wait(300); };
    const playAll = async () => {
      for (let i = 0; i < ws.length && alive(); i++) {
        await held(); if (!alive()) return;
        show(i);
        if (mic) mic.disabled = true;   // 문장 소리가 나는 동안은 못 누름
        await A().en(ws[i].en);
        if (mic) mic.disabled = false;
        if (!alive()) return;
        if (step.along && canSay()) {
          sayEl.textContent = PH().storyYourTurn;
          mic.classList.remove('hide'); skip.classList.remove('hide');
          await new Promise(r => { waiter = r; });
          if (alive()) sayEl.textContent = PH().storyAlongPrompt;
        } else if (step.along) {
          sayEl.textContent = PH().storyYourTurn;
          await wait(Math.max(1800, ws[i].en.length * 110));
          if (alive()) sayEl.textContent = PH().storyAlongPrompt;
        } else await wait(700);
      }
      if (!alive()) return;
      auto = false; show(cur);
      sayEl.textContent = step.along && canSay() ? PH().storyEndAlong : PH().storyEnd;
      nx.disabled = false; nx.classList.add('ready');
    };
    $(root, '[data-act=again]').onclick = () => { if (!auto && cur >= 0) A().en(ws[cur].en); };
    $$(root, '.dot').forEach(d => d.onclick = () => { if (auto) return; show(+d.dataset.i); A().en(ws[cur].en); });
    nx.onclick = () => { A().stop(); resolve({ ok: true, scorable: false, listenOnly: true }); };
    playAll();
  });
}

// ---------- 그림 순서 맞추기 (레벨 4) ----------
// 섞인 장면 그림 4장을 들은 이야기 순서대로 1~4 칸에 놓기. 그림을 누르면 그 문장 소리가 남
function order(host, step, ctx) {
  return new Promise(resolve => {
    const ws = step.wordIds.map(id => ctx.word(id));
    const bank = Tok.engine.lesson.shuffle(ws.map((w, i) => ({ w, i })));
    host.innerHTML = `<div class="quiz order">
      <div class="q"><span data-el="say">${PH().orderPrompt}</span><div class="hear-row"><button class="hear" data-act="hear">${icons.speaker}<span>이야기 다시 듣기</span></button></div></div>
      <div class="ord-slots">${ws.map((_, i) => `<div class="ord-slot" data-s="${i}"><b>${i + 1}</b></div>`).join('')}</div>
      <div class="ord-bank" data-el="bank">${bank.map(b => `<button class="ord-card" data-i="${b.i}" aria-label="${esc(b.w.ko)}">${D.pic(b.w)}</button>`).join('')}</div></div>`;
    const root = $(host, '.order'), sayEl = $(root, '[data-el=say]'), bankEl = $(root, '[data-el=bank]'), slots = $$(root, '.ord-slot');
    let n = 0, tries = 0, busy = false;
    const alive = () => root.isConnected;
    const playStory = async () => {
      const my = ++n;
      for (let i = 0; i < ws.length; i++) {
        if (my !== n || !alive()) break;
        slots.forEach((x, k) => x.classList.toggle('now', k === i));
        await A().en(ws[i].en); await wait(250);
      }
      if (my === n) slots.forEach(x => x.classList.remove('now'));
    };
    $(root, '[data-act=hear]').onclick = playStory;
    const check = async () => {
      busy = true; tries++;
      const wrong = slots.filter((sl, i) => $(sl, '.ord-card')?.dataset.i !== String(i));
      if (!wrong.length) {
        root.classList.add('solved'); n++;
        slots.forEach(sl => sl.classList.add('good'));
        await playStory();
        resolve({ ok: true, firstTry: tries === 1, scorable: true }); return;
      }
      // 맞게 놓은 그림은 그대로 두고, 틀린 그림만 돌려보냄
      slots.filter(sl => !wrong.includes(sl)).forEach(sl => sl.classList.add('fixed'));
      wrong.forEach(sl => sl.classList.add('miss'));
      sayEl.textContent = D.vary(PH().tryAgain, 'try');
      await wait(650);
      wrong.forEach(sl => { sl.classList.remove('miss'); const c = $(sl, '.ord-card'); if (c) bankEl.appendChild(c); });
      busy = false;
    };
    $$(root, '.ord-card').forEach(c => c.onclick = () => {
      if (busy) return;
      const slot = c.closest('.ord-slot');
      if (slot) { if (slot.classList.contains('fixed')) return; bankEl.appendChild(c); return; }
      n++; A().en(ws[+c.dataset.i].en);
      const empty = slots.find(sl => !$(sl, '.ord-card'));
      if (!empty) return;
      empty.appendChild(c);
      if (slots.every(sl => $(sl, '.ord-card'))) setTimeout(check, 400);
    });
    playStory();
  });
}

// ---------- 빠진 장면 찾기 (레벨 4) ----------
// 이야기 4칸 중 한 칸이 「?」. 이야기를 듣고 그 칸에 맞는 그림을 3장 중에서 고름
function gap(host, step, ctx) {
  return new Promise(resolve => {
    const ws = step.wordIds.map(id => ctx.word(id)), k = step.missing, w = ws[k];
    host.innerHTML = `<div class="quiz gap">
      <div class="q"><span data-el="say">${PH().gapPrompt}</span>${hearRow()}</div>
      <div class="gap-row">${ws.map((x, i) => `<button class="gap-cell${i === k ? ' q' : ''}" data-i="${i}" aria-label="${i + 1}번째 장면">${i === k ? '<b>?</b>' : D.pic(x)}</button>`).join('')}</div>
      <div class="opts n${step.opts.length}">${step.opts.map(id => { const o = ctx.word(id); return `<button class="opt" data-id="${esc(id)}" aria-label="${esc(o.ko || o.en)}">${D.pic(o)}</button>`; }).join('')}</div></div>`;
    const root = $(host, '.gap'), cells = $$(root, '.gap-cell');
    wireHear(root, w.en);
    let n = 0;
    const alive = () => root.isConnected;
    const playStory = async () => {
      const my = ++n;
      for (let i = 0; i < ws.length; i++) {
        if (my !== n || !alive()) break;
        cells.forEach((x, j) => x.classList.toggle('now', j === i));
        await A().en(ws[i].en); await wait(250);
      }
      if (my === n) cells.forEach(x => x.classList.remove('now'));
    };
    cells.forEach(c => c.onclick = () => { n++; cells.forEach(x => x.classList.toggle('now', x === c)); A().en(ws[+c.dataset.i].en); });
    $$(root, '.hear').forEach(b => b.addEventListener('click', () => { n++; cells.forEach((x, j) => x.classList.toggle('now', j === k)); }));
    let tries = 0, solved = false;
    $$(root, '.opt').forEach(b => b.onclick = () => {
      if (solved || b.classList.contains('miss')) return; tries++; n++;
      if (b.dataset.id === w.id) {
        solved = true; b.classList.add('good');
        $$(root, '.opt').forEach(x => x !== b && x.classList.add('dim'));
        const q = cells[k]; q.classList.remove('q'); q.innerHTML = D.pic(w);
        ctx.stat(w.id, 'pick', tries === 1);
        A().en(w.en).then(() => resolve({ ok: true, firstTry: tries === 1, scorable: true }));
      } else { b.classList.add('miss'); $(root, '[data-el=say]').textContent = D.vary(PH().tryAgain, 'try'); cells.forEach((x, j) => x.classList.toggle('now', j === k)); A().en(w.en); }
    });
    playStory();
  });
}

// ---------- 그림과 소리가 맞으면 O, 다르면 X ----------
function ox(host, step, ctx) {
  return new Promise(resolve => {
    const w = ctx.word(step.wordId), shown = ctx.word(step.shownId), same = step.wordId === step.shownId;
    host.innerHTML = `<div class="quiz">
      <div class="q"><span data-el="say">${PH().oxPrompt}</span>${hearRow()}</div>
      <div class="pic small"><div class="emo">${D.pic(shown)}</div></div>
      <div class="ox"><button class="opt o" data-v="1" aria-label="맞아요">O</button><button class="opt x-btn" data-v="" aria-label="달라요">X</button></div></div>`;
    wireHear(host, w.en);
    A().en(w.en);
    let solved = false;
    $$(host, '.opt').forEach(b => b.onclick = async () => {
      if (solved) return; solved = true;
      const right = !!b.dataset.v === same;
      ctx.stat(w.id, 'pick', right);
      b.classList.add(right ? 'good' : 'miss');
      if (!right) { // 답을 보여 주고 부드럽게 넘어감
        $$(host, '.opt').forEach(x => x !== b && x.classList.add('good'));
        $(host, '[data-el=say]').textContent = same ? '이 그림이 맞아! 잘 들어 봐.' : '이 그림은 아니야. 들은 말은 이거야!';
        $(host, '.pic .emo').innerHTML = D.pic(w);
      }
      await A().en(w.en);
      if (!right) await wait(500);
      resolve({ ok: right, firstTry: right, scorable: true });
    });
  });
}

Tok.ui.exercises = { say, pick, match, trace, build, letter, read, fill, word, ox, story, order, gap };
}
