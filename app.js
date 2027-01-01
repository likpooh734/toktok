// 톡톡: 시작과 화면 이동. 화면은 ui/, 규칙은 engine/, 학습 내용은 content/, 소리는 platform/에 있습니다.
{
const app = document.getElementById('app');
const store = Tok.engine.store;

Tok.state = store.load();
Tok.save = () => store.save(Tok.state);
Tok.speechLog = store.loadLog();
Tok.addSpeechLog = e => {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  Tok.speechLog.push({
    t: `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`,
    word: e.word, attempt: e.attempt, heard: e.heard || [], conf: e.conf == null ? null : Math.round(e.conf * 100) / 100,
    ok: !!e.ok, err: e.err || '', rec: !!e.recorded, ms: e.ms || 0
  });
  store.saveLog(Tok.speechLog);
};
Tok.clearSpeechLog = () => { Tok.speechLog = []; store.clearLog(); };
Tok.resetAll = () => { Tok.state = store.reset(); Tok.clearSpeechLog(); Tok.go('home'); };

// 아이 이름: 어른 화면에서 넣고 이 기기에만 저장. 기록 복사에도 넣지 않음
Tok.childName = store.loadName();
Tok.appTitle = () => (Tok.childName ? Tok.childName + ' ' : '') + '톡톡';
Tok.setChildName = v => { Tok.childName = v.trim(); store.saveName(Tok.childName); applyTitle(); };
function applyTitle() {
  document.title = Tok.appTitle();
  document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute('content', Tok.appTitle()); // 홈 화면에 추가할 때 나오는 이름
}
applyTitle();
// 카카오톡 안에서 열면 말하기가 안 될 수 있어 사파리로 여는 버튼을 보여 줌
Tok.inKakao = /KAKAOTALK/i.test(navigator.userAgent);
Tok.openSafari = () => { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.origin + location.pathname); };

let busy = false;   // 레슨·첫 실행 중에는 다른 화면으로 다시 그리지 않음
Tok.current = 'home';
Tok.go = async function (screen, params = {}) {
  Tok.current = screen;
  Tok.audio.stop();
  window.scrollTo?.(0, 0);
  const st = Tok.state;
  if (!st.profile.onboarded && screen !== 'adult' && screen !== 'adultOpen') {
    if (busy) return; busy = true;
    try { await Tok.ui.onboarding(app); } finally { busy = false; }
    return Tok.go('home');
  }
  if (!st.character.cat && screen === 'home') {
    if (busy) return; busy = true;
    try { await Tok.ui.chooseCatAgain(app); } finally { busy = false; }
    return Tok.go('home');
  }
  if (screen === 'home') return Tok.ui.home(app);
  if (screen === 'adult') return Tok.ui.lock(app);
  if (screen === 'adultOpen') return Tok.ui.adult(app);
  if (screen === 'lesson' || screen === 'preview') {
    const preview = screen === 'preview';
    const plan = preview ? Tok.ui.previewPlan(params.type) : Tok.engine.lesson.build(params.lessonId, Math.random, Tok.state);
    if (!plan) return Tok.go('home');
    busy = true;
    let run;
    try { run = await Tok.ui.runLesson(app, plan, { preview }); } finally { busy = false; }
    if (preview) return Tok.go('adultOpen');
    if (run.finished) return Tok.ui.done(app, plan, run);
    return Tok.go('home');
  }
};

// 날짜가 바뀐 뒤 다시 열면 홈을 새로 그림(남은 시간·불꽃)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && !busy && Tok.current === 'home') Tok.go('home');
});
addEventListener('online', () => { if (!busy && Tok.current === 'home') Tok.go('home'); });
addEventListener('offline', () => { if (!busy && Tok.current === 'home') Tok.go('home'); });

Tok.content.ready.then(() => { Tok.audio.preload(); Tok.go('home'); });
}
