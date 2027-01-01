// 첫 실행(어른과 함께): 고양이 고르기 → 인사 → 질문 3개(영어 아는 정도, 시작 방법, 캐릭터 이름) → 마이크 준비
window.Tok = window.Tok || {};
Tok.ui = Tok.ui || {};
{
const D = Tok.ui.dom, { esc, $, $$, wait } = D;
const PH = () => Tok.content.phrases;

function shell(app, qNo, inner) {
  const segs = [1, 2, 3].map(n => `<i class="${n <= qNo ? 'on' : ''}"></i>`).join('');
  app.innerHTML = `<div class="onb">
    ${qNo ? `<div class="onb-top"><div class="segs">${segs}</div><span>질문 ${qNo}/3</span></div>` : ''}
    ${inner}</div>`;
}
function charLine(text, anim = 'bounce') {
  return `<div class="talk">${Tok.ui.character({ stage: 1, anim })}<div class="bubble">${esc(text)}</div></div>`;
}
function choose(app, opts) {
  return new Promise(res => $$(app, '[data-opt]').forEach(b => b.onclick = () => { Tok.audio.unlock(); res(b.dataset.opt); }));
}
async function react(app, text) {
  const bub = $(app, '.bubble'); if (bub) bub.textContent = text;
  $$(app, '[data-opt]').forEach(b => b.disabled = true);
  await Promise.all([Tok.audio.ko(text), wait(1300)]);   // 말이 끝난 뒤에 넘어감
  await wait(250);
}

// 레벨 찾기: 문제 5개, 한 번씩만
async function placement(app) {
  const items = Tok.content.placement;
  const results = [];
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    app.innerHTML = `<div class="lesson"><div class="top"><div class="bar"><i style="width:${i / items.length * 100}%"></i></div></div><div class="ex" data-el="ex"></div></div>`;
    const ex = $(app, '[data-el=ex]');
    const words = {};
    let step;
    if (it.type === 'pick') {
      [it.answer, ...it.others].forEach(w => words[w.id] = w);
      step = { type: 'pick', wordId: it.answer.id, opts: Tok.engine.lesson.shuffle([it.answer.id, ...it.others.map(o => o.id)]), oneShot: true };
    } else if (it.type === 'letter') step = { ...it, type: 'letter', oneShot: true };
    else step = { type: 'build', sample: it, oneShot: true };
    const ctx = { word: id => words[id], stat() {}, log() {}, touch() {}, setting: p => Tok.engine.progress.setting(Tok.state, Tok.config, p), skipSpeak: true, setSkipSpeak() {} };
    const r = await Tok.ui.exercises[step.type](ex, step, ctx);
    results.push({ level: it.level, ok: !!(r.ok && r.firstTry) });
    await wait(300);
  }
  return Tok.engine.progress.placementLevel(results);
}

Tok.ui.onboarding = async function (app) {
  const st = Tok.state, prof = st.profile;
  // 마이크를 허용하면 화면이 새로 열릴 수 있어서, 이름까지 지었으면 마이크 단계부터 이어 감
  if (!st.character.name) await questions(app);
  if (!st.character.cat) await Tok.ui.chooseCatAgain(app);
  await micStep(app);
  prof.onboarded = true;
  Tok.save();
};

// 고양이 3마리 중 고르기: 누르면 표시만 되고, 아래 버튼을 눌러야 정해짐. 지금 단계와 옷 그대로 보여 줌
async function chooseCat(app, title, note, extra = '') {
  const ch = Tok.state.character, cfg = Tok.config;
  const stage = Tok.engine.progress.stage(ch.food, cfg);
  shell(app, 0, `<h1 class="app-t">${esc(title)}</h1>
    <p class="onb-note">${esc(note)}</p>
    <div class="cats">${cfg.character.cats.map(c => `<button class="cat-opt" data-cat="${esc(c.id)}" aria-pressed="false">${Tok.ui.character({ cat: c.id, stage, outfit: ch.wearing, label: c.name + ' 고양이' })}<span>${esc(c.name)}</span></button>`).join('')}</div>
    <button class="big" data-opt="go" disabled>이 고양이랑 할래</button>
    ${extra}`);
  const saf = $(app, '[data-act=safari]'); if (saf) saf.onclick = Tok.openSafari;
  let cat = null;
  $$(app, '[data-cat]').forEach(b => b.onclick = () => {
    Tok.audio.unlock();
    cat = b.dataset.cat;
    $$(app, '[data-cat]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    $(app, '[data-opt=go]').disabled = false;
  });
  await choose(app);
  ch.cat = cat;
}
// 고양이가 나오기 전부터 쓰던 기기: 업데이트 뒤 한 번만 고름. 이름·먹이·옷·출석은 그대로
Tok.ui.chooseCatAgain = async function (app) {
  const ch = Tok.state.character;
  await chooseCat(app, `${D.nm(ch.name)}가 고양이가 됐어요! 누구로 할까?`, '이름, 먹이, 옷, 출석 기록은 그대로예요.');
  Tok.save();
};

async function questions(app) {
  const st = Tok.state, prof = st.profile, cfg = Tok.config;
  // 0. 고양이 고르기, 인사
  await chooseCat(app, '같이 놀 고양이를 골라 줘!', '어른과 함께 시작해 주세요.', `${!Tok.inKakao && navigator.standalone === false ? '<div class="note">홈 화면에 추가해 쓸 거라면, 추가한 아이콘으로 열어서 시작해 주세요.</div>' : ''}
    ${Tok.inKakao ? '<div class="note">카카오톡 안에서는 말하기가 안 될 수 있어요. 사파리로 열어 주세요.</div><button class="mid" data-act="safari">사파리로 열기</button>' : ''}`);
  shell(app, 0, `${charLine(PH().hello)}<p class="onb-note">너랑 영어 놀이를 할 친구예요.</p><button class="big" data-opt="go">안녕!</button>`);
  Tok.audio.ko(PH().hello);
  await choose(app);
  shell(app, 0, `${charLine('질문 3개만 할게요!')}<button class="big" data-opt="go">좋아!</button>`);
  Tok.audio.ko('질문 3개만 할게요!');
  await choose(app);

  // 1. 영어 아는 정도
  shell(app, 1, `${charLine('영어를 얼마나 알아?', '')}
    <div class="choices">
      <button class="choice" data-opt="none">${D.ic('🌱')} 처음이에요</button>
      <button class="choice" data-opt="some">${D.ic('🔤')} 알파벳을 알아요</button>
      <button class="choice" data-opt="words">${D.ic('🐶')} 쉬운 단어도 알아요</button>
    </div>`);
  Tok.audio.ko('영어를 얼마나 알아?');
  prof.knows = await choose(app);
  await react(app, PH().onboardReact['know_' + prof.knows]);

  // 2. 시작 방법
  shell(app, 2, `${charLine('어디서부터 시작할까?', '')}
    <div class="choices">
      <button class="choice" data-opt="basic">${D.ic('🧱')} 기초부터 시작</button>
      <button class="choice" data-opt="test">${D.ic('🔍')} 내 레벨 찾기 <small>추천</small></button>
    </div>`);
  Tok.audio.ko('어디서부터 시작할까?');
  prof.start = await choose(app);
  await react(app, PH().onboardReact['start_' + prof.start]);
  if (prof.start === 'test') {
    const lv = await placement(app);
    prof.placementLevel = lv;
    const max = Tok.engine.lesson.maxLevel();
    prof.level = Math.min(lv, max);
    const msg = lv > max ? `레벨 ${lv}도 할 수 있겠어! 지금은 레벨 ${max}까지 있어서 레벨 ${max}부터 할게.` : `레벨 ${lv}부터 하면 딱 좋겠어!`;
    shell(app, 2, `${charLine(msg)}<button class="big" data-opt="go">좋아!</button>`);
    Tok.audio.ko(msg);
    await choose(app);
  } else { prof.level = 1; }

  // 3. 캐릭터 이름
  shell(app, 3, `${charLine('내 이름을 지어 줄래?', '')}
    <div class="name-box">
      <input id="nm" maxlength="${cfg.character.nameMaxLength}" placeholder="이름" autocomplete="off" aria-label="캐릭터 이름">
      <div class="chips">${cfg.character.nameSuggestions.map(n => `<button class="chip" data-nm="${esc(n)}">${esc(n)}</button>`).join('')}</div>
      <button class="big" data-act="ok" disabled>이 이름으로 할래</button>
    </div>`);
  Tok.audio.ko('내 이름을 지어 줄래?');
  const nm = $(app, '#nm'), ok = $(app, '[data-act=ok]');
  const sync = () => { ok.disabled = !nm.value.trim(); };
  nm.oninput = sync;
  $$(app, '[data-nm]').forEach(c => c.onclick = () => { nm.value = c.dataset.nm; sync(); });
  await new Promise(r => { ok.onclick = r; nm.onkeydown = e => { if (e.key === 'Enter' && nm.value.trim()) r(); }; });
  nm.blur();
  st.character.name = nm.value.trim().slice(0, cfg.character.nameMaxLength);
  const start = cfg.character.outfits.filter(o => o.unlock.type === 'start').map(o => o.id);
  st.character.outfits = start; st.character.wearing = start[0] || null;
  st.character.hatched = true;   // 이름을 지으면 깨어난 아기 모습(1단계)으로 시작
  Tok.save();
  const hi = `나는 이제 ${D.nm(st.character.name)}야! 고마워!`;
  shell(app, 3, `<div class="talk">${Tok.ui.character({ stage: 1, outfit: st.character.wearing, anim: 'bounce' })}<div class="bubble">${esc(hi)}</div></div>
    <p class="onb-note">레슨을 끝내면 ${esc(D.nm(st.character.name))}에게 먹이를 줄 수 있어요. 먹이를 먹으면 쑥쑥 자라요.</p>
    <button class="big" data-opt="go">다음</button>`);
  Tok.audio.ko('우와, 마음에 쏙 들어! 이름 지어 줘서 고마워!');
  await choose(app);
}

// 4. 마이크 준비 (음성 인식이 있는 기기만)
async function micStep(app) {
  const prof = Tok.state.profile;
  if (Tok.audio.hasRecognition) {
    shell(app, 0, `${charLine('말하기 놀이를 하려면 마이크가 필요해요.', '')}
      <p class="onb-note">어른이 눌러 주세요. 허용 창이 뜨면 「허용」을 눌러 주세요. 허용하면 화면이 한 번 새로 열릴 수 있어요.</p>
      <div class="stack-btn"><button class="big" data-act="mic">${D.ic('🎤')} 마이크 준비하기</button><button class="mid soft" data-act="skip">나중에 할게요</button></div>
      <div class="note" data-el="note"></div>`);
    await new Promise(r => {
      $(app, '[data-act=skip]').onclick = r;
      $(app, '[data-act=mic]').onclick = async e => {
        Tok.audio.unlock();
        Tok.audio.stop();   // 안내 목소리가 남아 있으면 마이크가 그 소리를 듣게 됨
        e.target.disabled = true;
        const ok2 = await Tok.ui.micCheck($(app, '[data-el=note]'));
        e.target.disabled = false;
        if (ok2) { prof.micOk = true; Tok.save(); setTimeout(r, 900); }
      };
    });
  }
}

// 마이크·음성 인식 시험: "hello" 라고 말하기
Tok.ui.micCheck = async function (note) {
  if (!navigator.onLine) { note.textContent = '인터넷이 끊겨서 지금은 시험할 수 없어요.'; return false; }
  note.textContent = '"hello" 라고 말해 보세요';
  const res = await Tok.audio.listen({ record: false, ms: 5000 });
  const ok = Tok.engine.lesson.isMatch({ en: 'hello', accept: ['hello', 'hallo', 'hullo', 'yellow', 'hi', 'hey'] }, res.heard);
  Tok.addSpeechLog({ word: 'hello(준비)', attempt: 1, ...res, ok });
  if (res.err === 'not-allowed' || res.err === 'service-not-allowed') {
    note.textContent = '마이크·음성 인식이 허용되지 않았어요. 허용 창이 떴다면 허용을 누르고, 화면이 새로 열리면 다시 눌러 주세요. 사파리 설정에서 받아쓰기가 꺼져 있어도 이렇게 나와요.';
    return false;
  }
  if (res.heard.length) {
    note.textContent = '들린 말: ' + res.heard[0] + ' · 준비 끝!';
    if (Tok.engine.progress.setting(Tok.state, Tok.config, 'speech.record')) Tok.audio.prepareRecorder();
    return true;
  }
  note.textContent = '아무 말도 못 들었어요' + (res.err ? ' (' + res.err + ')' : '') + '. 한 번 더 눌러 볼까요?';
  return false;
};
}
