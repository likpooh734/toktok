// 레슨 진행: 위쪽 진행 막대·닫기, 문제 차례로 보여 주기, 칭찬 띠·콤보, 학습 시간 세기.
window.Tok = window.Tok || {};
Tok.ui = Tok.ui || {};
{
const D = Tok.ui.dom, { esc, $ } = D;
const PH = () => Tok.content.phrases;
const P = () => Tok.engine.progress;

// opts.preview = true 면 기록·먹이 없이 문제만 시험(어른 화면 미리보기)
Tok.ui.runLesson = async function (app, plan, opts = {}) {
  const state = Tok.state, cfg = Tok.config;
  const run = { i: 0, combo: 0, bestCombo: 0, correct: 0, total: 0, sayTry: 0, sayOk: 0, skipSpeak: false, seconds: 0, quit: false };
  const startedWithTime = P().remainingSeconds(state, cfg) > 0;
  const runAt = Date.now();
  Tok.content.preloadArt(plan.steps);
  Tok.audio.preloadFirst(plan.steps.flatMap(s => [s.wordId, ...(s.wordIds || [])]).filter(Boolean).map(id => (opts.words?.[id] || Tok.engine.lesson.word(id))?.en || ''));
  let lastTouch = Date.now();
  const touch = () => { lastTouch = Date.now(); };
  app.addEventListener('pointerdown', touch, true);

  // 학습 시간: 화면이 보이고 최근에 만졌을 때만 1초씩
  const idle = cfg.daily.idleSeconds * 1000;
  const ticker = setInterval(() => {
    if (document.visibilityState === 'hidden' || Date.now() - lastTouch > idle) return;
    run.seconds++;
    if (!opts.preview) { P().addSeconds(state, 1); if (run.seconds % 5 === 0) Tok.save(); }
  }, 1000);

  app.innerHTML = `<div class="lesson">
      <div class="top"><button class="x" data-act="quit" aria-label="그만하기">×</button><div class="bar"><i></i></div><div class="combo-badge hide"></div></div>
      <div class="ex" data-el="ex"></div></div>`;
  const bar = $(app, '.bar'), fill = $(app, '.bar i'), badge = $(app, '.combo-badge'), ex = $(app, '[data-el=ex]');
  const setBar = () => {
    fill.style.width = Math.round(run.i / plan.steps.length * 100) + '%';
    const hot = run.combo >= cfg.praise.comboAt;
    bar.classList.toggle('hot', hot);
    badge.classList.toggle('hide', !hot); badge.innerHTML = `${D.ic('🔥')} ${run.combo}`;
  };
  let quitP = null; const quitted = new Promise(r => { quitP = () => r(null); });
  $(app, '[data-act=quit]').onclick = async () => {
    Tok.audio.stop();
    const yes = await D.confirmSheet(app, { title: '레슨을 그만할까? 지금 그만하면 먹이를 못 받아요.', no: '계속 할래', yes: '그만하기' });
    if (yes) { run.quit = true; quitP && quitP(); }
  };

  const ctx = {
    word: id => opts.words?.[id] || Tok.engine.lesson.word(id),
    get skipSpeak() { return run.skipSpeak; },
    setSkipSpeak() { run.skipSpeak = true; },
    setting: path => P().setting(state, cfg, path),
    touch,
    stat: (id, kind, ok) => { if (!opts.preview) P().wordStat(state, id, kind, ok, runAt); },
    log: e => Tok.addSpeechLog(e)
  };

  try {
    for (; run.i < plan.steps.length && !run.quit; run.i++) {
      setBar();
      const step = plan.steps[run.i];
      const fn = Tok.ui.exercises[step.type];
      const res = await Promise.race([fn(ex, step, ctx), quitted]);
      if (!res || run.quit) break;
      if (step.type === 'say' && res.said) { run.sayTry++; if (res.ok) run.sayOk++; if (!opts.preview) P().wordStat(state, step.wordId, 'say', res.ok, runAt); }
      if (res.scorable) { run.total++; if (res.ok && res.firstTry) run.correct++; }
      if (res.listenOnly || res.skipped) continue;
      if (res.ok && (res.firstTry || step.type === 'say')) run.combo++; else run.combo = 0;
      run.bestCombo = Math.max(run.bestCombo, run.combo);
      setBar();
      if (res.ok) {
        const list = step.type === 'say' ? PH().praiseSay : PH().praise;
        await Promise.race([D.band(app, { kind: 'good', title: D.vary(list, 'praise'), sub: run.combo >= cfg.praise.comboAt ? PH().combo(run.combo) : '' }), quitted]);
      } else {
        await Promise.race([D.band(app, { kind: 'soft', title: PH().moveOn }), quitted]);
      }
      if (run.quit) break;
    }
  } finally {
    clearInterval(ticker);
    app.removeEventListener('pointerdown', touch, true);
    Tok.audio.stop();
  }
  run.i = Math.min(run.i, plan.steps.length);
  if (!opts.preview) Tok.save();
  return { ...run, finished: !run.quit, startedWithTime };
};
}
