// 레슨 완료: 축하 → 결과 카드 3개 → 먹이 주기(성장) → 연속 출석 불꽃·새 옷
window.Tok = window.Tok || {};
Tok.ui = Tok.ui || {};
{
const D = Tok.ui.dom, { esc, $, wait } = D;
const P = () => Tok.engine.progress;

const tap = (app, sel) => new Promise(r => { $(app, sel).onclick = r; });

Tok.ui.done = async function (app, plan, run) {
  const st = Tok.state, cfg = Tok.config, ch = st.character;
  const stageBefore = P().stage(ch.food, cfg);
  const out = P().completeLesson(st, cfg, {
    lessonId: plan.lessonId, level: plan.level, correct: run.correct, total: run.total,
    seconds: run.seconds, startedWithTime: run.startedWithTime, say: { tried: run.sayTry, ok: run.sayOk }
  });
  P().updateSuggestion(st, cfg, Tok.engine.lesson.allLessons(st.profile.level).map(l => l.id), Tok.engine.lesson.maxLevel());
  Tok.save();
  const acc = run.total ? Math.round(run.correct / run.total * 100) : 100;

  // 1. 축하 + 결과 카드
  app.innerHTML = `<div class="done">
    <div class="confetti" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
    ${Tok.ui.character({ stage: stageBefore, outfit: ch.wearing, anim: 'jump' })}
    <h2>레슨 끝!</h2>
    <div class="cards">
      <div class="card c-food"><small>먹이</small><b>${out.food ? D.ic('🍎') + ' ×1' : '내일 또!'}</b></div>
      <div class="card c-acc"><small>정답률</small><b>${acc}%</b></div>
      <div class="card c-time"><small>걸린 시간</small><b>${esc(D.fmtTime(run.seconds))}</b></div>
    </div>
    ${out.food ? '' : '<p class="soft-p">오늘 10분을 다 써서 먹이는 내일 받을 수 있어요.</p>'}
    <button class="big" data-act="next">${out.food ? '먹이 주기 ' + D.ic('🍎') : '계속'}</button></div>`;
  D.cheer('good', acc >= 80 ? '레슨 끝! 정말 잘했어!' : '레슨 끝! 끝까지 해냈어!', acc >= 80 ? Tok.content.phrases.doneEn.great : Tok.content.phrases.doneEn.did);
  await tap(app, '[data-act=next]');

  // 2. 먹이 주기
  if (out.food) {
    const after = P().stage(ch.food, cfg);
    app.innerHTML = `<div class="done feed">
      <div class="feed-stage"><span class="apple">${D.ic('🍎')}</span>${Tok.ui.character({ stage: stageBefore, outfit: ch.wearing })}</div>
      <h2 data-el="t">냠냠!</h2><p class="soft-p" data-el="s"></p>
      <button class="big hide" data-act="next">계속</button></div>`;
    if (out.grew) Tok.ui.character.preload({ stage: after, outfit: ch.wearing });
    const stageEl = $(app, '.feed-stage');
    await wait(50); stageEl.classList.add('go');
    await wait(900);
    stageEl.querySelector('.char').outerHTML = Tok.ui.character({ stage: stageBefore, outfit: ch.wearing, anim: 'munch' });
    await Promise.all([D.cheer('good', '냠냠!', Tok.content.phrases.doneEn.yummy), wait(1300)]);
    if (out.grew) {
      stageEl.querySelector('.char').outerHTML = Tok.ui.character({ stage: after, outfit: ch.wearing, anim: 'grow' });
      $(app, '[data-el=t]').textContent = '쑥 자랐어!';
      $(app, '[data-el=s]').textContent = `${D.nm(ch.name)}가 ${cfg.character.stageNames[after]} 모습이 됐어요!`;
      D.cheer('good', `쑥 자랐어! ${D.nm(ch.name)}가 ${cfg.character.stageNames[after]} 모습이 됐어요!`, Tok.content.phrases.doneEn.grew);
    } else {
      stageEl.querySelector('.char').outerHTML = Tok.ui.character({ stage: after, outfit: ch.wearing, anim: 'bounce' });
      const left = P().toNextStage(ch.food, cfg);
      $(app, '[data-el=s]').textContent = left != null ? `다음 성장까지 먹이 ${left}개!` : '배불러! 고마워!';
    }
    $(app, '[data-act=next]').classList.remove('hide');
    await tap(app, '[data-act=next]');
  }

  // 3. 연속 출석
  if (out.streakLit) {
    const goals = cfg.streak.goals;
    const newO = out.newOutfits.map(id => cfg.character.outfits.find(o => o.id === id)).filter(Boolean);
    app.innerHTML = `<div class="done streak">
      <div class="big-flame">${D.ic('🔥')}</div>
      <h2>${out.streak}일 연속!</h2>
      <div class="goals">${goals.map(g => `<div class="goal ${out.streak >= g ? 'hit' : ''}"><b>${g}</b><small>일</small></div>`).join('')}</div>
      ${newO.length ? `<div class="gift">${Tok.ui.character({ stage: P().stage(ch.food, cfg), outfit: newO[0].id, anim: 'bounce' })}<p>새 옷을 받았어요: <b>${esc(newO.map(o => o.name).join(', '))}</b></p></div>` : `<p class="soft-p">${P().nextGoal(st, cfg) ? `${P().nextGoal(st, cfg)}일이 되면 새 옷을 받아요!` : '대단해!'}</p>`}
      <div class="stack-btn">${newO.length ? '<button class="big" data-act="wear">입혀 볼래!</button><button class="mid" data-act="next">나중에</button>' : '<button class="big" data-act="next">계속</button>'}</div></div>`;
    D.cheer('good', `${out.streak}일 연속! 불꽃이 켜졌어!`, goals.includes(out.streak) ? `${out.streak} days in a row!` : Tok.content.phrases.doneEn.fire);
    await new Promise(r => {
      $(app, '[data-act=next]').onclick = r;
      const w = $(app, '[data-act=wear]'); if (w) w.onclick = () => { ch.wearing = newO[0].id; Tok.save(); r(); };
    });
  }
  Tok.go('home');
};
}
