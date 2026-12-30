// 홈: 캐릭터, 연속 출석, 오늘 남은 시간, 단원 진도, 레슨 시작
window.Tok = window.Tok || {};
Tok.ui = Tok.ui || {};
{
const D = Tok.ui.dom, { esc, $, $$ } = D;
const PH = () => Tok.content.phrases;
const P = () => Tok.engine.progress;
const LS = () => Tok.engine.lesson;

Tok.ui.home = function (app) {
  const st = Tok.state, cfg = Tok.config, ch = st.character;
  const stage = P().stage(ch.food, cfg);
  const streak = P().streakNow(st), lit = P().attendedToday(st);
  const remain = P().remainingSeconds(st, cfg);
  const limit = P().setting(st, cfg, 'daily.limitMinutes') * 60;
  const nextId = LS().nextLesson(st);
  const found = nextId && LS().findLesson(nextId);
  const unit = found?.unit;
  const toNext = P().toNextStage(ch.food, cfg);
  const greet = remain > 0 ? D.vary(PH().homeGreet, 'greet')(D.nm(ch.name)) : PH().doneToday(D.nm(ch.name));
  const sugg = st.suggestion?.status === 'open';
  const off = Tok.inKakao ? '카카오톡 안에서는 말하기가 안 될 수 있어요. 사파리로 열어 주세요.' : Tok.audio.offReason();
  const goal = P().nextGoal(st, cfg);

  app.innerHTML = `<div class="home">
    <h1 class="app-t">${esc(Tok.appTitle())}</h1>
    <div class="home-top">
      <div class="pill ${lit ? 'lit' : ''}" aria-label="연속 출석 ${streak}일"><span class="flame">${D.ic('🔥')}</span><b>${streak}</b>일</div>
      <div class="pill time" aria-label="오늘 남은 시간"><span>${D.ic('⏰')}</span><div class="tbar"><i style="width:${Math.round(remain / limit * 100)}%"></i></div><b>${remain > 0 ? Math.ceil(remain / 60) + '분' : '끝'}</b></div>
      <button class="pill btn" data-act="closet" aria-label="옷장">${D.ic('👗')}</button>
    </div>
    <div class="talk home-char">
      <div class="bubble">${esc(greet)}</div>
      ${Tok.ui.character({ stage, outfit: ch.wearing, mood: remain > 0 ? 'happy' : 'idle', anim: 'bounce', label: ch.name })}
      <div class="char-name">${esc(ch.name)} <small>${esc(cfg.character.stageNames[stage])}</small></div>
      <div class="char-sub">${D.ic('🍎')} ${ch.food}개 먹음${toNext != null ? ` · 다음 성장까지 ${toNext}개` : ' · 다 자랐어요!'}</div>
    </div>
    ${unit ? `<div class="unit">
      <small>레벨 ${found.level}</small><div class="unit-t">${D.ic(unit.icon || '')} ${esc(unit.title)}</div>
      <div class="dots">${unit.lessons.map(l => `<i class="${st.lessons[l.id]?.count ? 'done' : ''} ${l.id === nextId ? 'now' : ''}" title="${esc(l.title)}"></i>`).join('')}</div>
    </div>` : ''}
    <div class="stack-btn">
      ${!nextId ? '<div class="note">이 레벨의 레슨이 아직 준비 중이에요.</div>' : remain > 0
        ? `<button class="big" data-act="go">레슨 시작</button>`
        : `<button class="mid" data-act="go">연습하기 (먹이는 내일)</button>`}
    </div>
    ${!lit && remain > 0 ? `<div class="note">${esc(PH().streakNudge)}${goal ? ` 목표 ${goal}일!` : ''}</div>` : ''}
    ${sugg ? '<div class="note">레벨 이야기가 있어요. 어른에게 보여 주세요.</div>' : ''}
    ${Tok.inKakao ? '<button class="mid" data-act="safari">사파리로 열기</button>' : ''}
    ${off ? `<div class="note">${esc(off)}</div>` : (Tok.audio.hasRecognition && !st.profile.micOk ? '<button class="mid soft" data-act="mic">' + D.ic('🎤') + ' 마이크 준비하기</button><div class="note" data-el="note"></div>' : '')}
  </div>
  <button class="adult-link" data-act="adult">어른</button>`;

  const go = $(app, '[data-act=go]');
  if (go) go.onclick = () => { Tok.audio.unlock(); Tok.go('lesson', { lessonId: nextId }); };
  const saf = $(app, '[data-act=safari]'); if (saf) saf.onclick = Tok.openSafari;
  $(app, '[data-act=adult]').onclick = () => Tok.go('adult');
  $(app, '[data-act=closet]').onclick = () => closet(app);
  const mic = $(app, '[data-act=mic]');
  if (mic) mic.onclick = async () => { Tok.audio.unlock(); mic.disabled = true; const ok = await Tok.ui.micCheck($(app, '[data-el=note]')); mic.disabled = false; if (ok) { st.profile.micOk = true; Tok.save(); setTimeout(() => Tok.go('home'), 1200); } };
};

// 옷장: 받은 옷 입히기, 못 받은 옷은 받는 방법 안내
function closet(app) {
  const st = Tok.state, cfg = Tok.config, ch = st.character;
  const have = new Set(ch.outfits);
  const stage = P().stage(ch.food, cfg);
  const el = document.createElement('div');
  el.className = 'sheet';
  el.innerHTML = `<div class="sheet-in closet">
    <p>${esc(D.nm(ch.name))}의 옷장</p>
    <div class="closet-grid">
      <button class="cl ${!ch.wearing ? 'on' : ''}" data-o="">${Tok.ui.character({ stage, mood: 'idle' })}<span>안 입기</span></button>
      ${cfg.character.outfits.map(o => have.has(o.id)
        ? `<button class="cl ${ch.wearing === o.id ? 'on' : ''}" data-o="${esc(o.id)}">${Tok.ui.character({ stage, outfit: o.id, mood: 'idle' })}<span>${esc(o.name)}</span></button>`
        : `<div class="cl locked">${Tok.ui.character({ stage, outfit: o.id, mood: 'idle' })}<span>${D.ic('🔒')} ${o.unlock.days}일 연속이면 받아요</span></div>`).join('')}
    </div>
    <button class="mid" data-act="close">닫기</button></div>`;
  app.appendChild(el);
  $$(el, '[data-o]').forEach(b => b.onclick = () => { ch.wearing = b.dataset.o || null; Tok.save(); el.remove(); Tok.go('home'); });
  $(el, '[data-act=close]').onclick = () => el.remove();
}
}
