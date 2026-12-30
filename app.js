// 톡톡 시험 레슨: 화면과 동작. 학습 내용은 lesson-data.js에 있습니다.
{
const LESSON = window.TOKTOK_LESSONS.level1Animals;
const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---------- 저장 (이 기기에만) ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem('toktok.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('toktok.' + k, JSON.stringify(v)); } catch {} }
};
const settings = Object.assign({ record: true, listenMs: 6000 }, store.get('settings', {}));
let log = store.get('log', []);
let recConflict = store.get('recConflict', false); // 녹음과 음성 인식을 같이 쓰면 안 되는 기기로 판명되면 true
const saveLog = () => store.set('log', log.slice(-400));

// ---------- 아이 이름 (어른 화면에서 입력, 이 기기에만 저장. 기록 복사에도 넣지 않음) ----------
let childName = store.get('name', '');
const appTitle = () => (childName ? childName + ' ' : '') + '톡톡';
function applyTitle() {
  document.title = appTitle();
  document.querySelector('meta[name="apple-mobile-web-app-title"]')?.setAttribute('content', appTitle()); // 홈 화면에 추가할 때 나오는 이름
}
applyTitle();

// ---------- 음성 인식·녹음 가능 여부 ----------
const IN_KAKAO = /KAKAOTALK/i.test(navigator.userAgent);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let speechBlocked = '';   // 이번 접속에서 말하기를 끈 이유
const speechOn = () => !!SR && navigator.onLine && !speechBlocked;
addEventListener('online', () => render());
addEventListener('offline', () => render());

// ---------- 원어민 발음 ----------
let ttsCap = null;
window.claude?.use?.('tts').then(t => { ttsCap = t; }).catch(() => {});
let voice = null;
function pickVoice() {
  const vs = window.speechSynthesis?.getVoices?.() || [];
  const us = vs.filter(v => /^en[-_]US/i.test(v.lang));
  voice = us.find(v => /samantha/i.test(v.name)) || us.find(v => v.localService) || us[0] || vs.find(v => /^en/i.test(v.lang)) || null;
}
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

// 미리 만든 「다정한 선생님」 목소리(audio/*.mp3). 못 틀면 아래 기기 목소리로 대신합니다.
// <audio>로 틀면 일부 iOS에서 다음 음성 인식이 멈춘다는 신고가 있어 Web Audio로 틉니다.
const CLIPS = { 'Good job!': 'good', 'Great!': 'great' };
LESSON.words.forEach(w => { CLIPS[w.en] = w.id; });
const clipData = {};
for (const f of Object.values(CLIPS)) clipData[f] = fetch('audio/' + f + '.mp3?v=1').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => null);
let actx = null, clipSrc = null; const clipBuf = {};
function unlockClips() { try { actx ||= new (window.AudioContext || window.webkitAudioContext)(); actx.resume().catch(() => {}); } catch {} }
function hush() { window.speechSynthesis?.cancel?.(); try { clipSrc?.stop(); } catch {} clipSrc = null; }
async function playClip(file, no) {
  try {
    if (!actx) return false;
    if (actx.state !== 'running') await Promise.race([actx.resume(), wait(400)]);
    if (actx.state !== 'running') return false;
    if (!clipBuf[file]) { const d = await clipData[file]; if (!d) return false; clipBuf[file] = await actx.decodeAudioData(d.slice(0)); }
    if (no !== speakNo) return true; // 그사이 다른 소리나 마이크가 시작됨
    hush();
    const src = clipSrc = actx.createBufferSource(); src.buffer = clipBuf[file]; src.connect(actx.destination);
    await new Promise(res => { src.onended = res; setTimeout(res, src.buffer.duration * 1000 + 500); src.start(); });
    return true;
  } catch { return false; }
}
let speakNo = 0;
async function speak(text) {
  const no = ++speakNo, file = CLIPS[text];
  if (file && await playClip(file, no)) return;
  if (no === speakNo) await deviceSpeak(text);
}
let praiseNo = 0;
const praise = () => speak(['Good job!', 'Great!'][praiseNo++ % 2]);

function deviceSpeak(text) {
  if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
    return new Promise(res => {
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US'; u.rate = 0.8; if (voice) u.voice = voice;
        let done = false; const fin = () => { if (!done) { done = true; res(); } };
        u.onend = fin; u.onerror = fin;
        setTimeout(fin, 2500 + text.length * 120);
        speechSynthesis.speak(u);
      } catch { res(); }
    });
  }
  if (ttsCap) return ttsCap.speak(text, { language: 'en', rate: 0.85 }).catch(() => {});
  return Promise.resolve();
}

// ---------- 소리 재생 (아이 목소리) ----------
const player = new Audio();
player.playsInline = true;
function playBlob(url) {
  return new Promise(res => {
    if (!url) return res(false);
    let done = false; const fin = ok => { if (!done) { done = true; res(ok); } };
    player.onended = () => fin(true); player.onerror = () => fin(false);
    player.src = url;
    const p = player.play();
    if (p && p.catch) p.catch(() => fin(false));
    setTimeout(() => fin(true), 7000);
  });
}

// 아이패드는 손가락으로 누른 순간에만 소리를 틀 수 있어서, 시작 버튼을 누를 때 조용한 소리로 미리 열어 둡니다.
function unlockAudio() {
  try {
    const n = 800, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    const w = (o, str) => [...str].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true);
    v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    player.src = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
    const p = player.play(); if (p && p.catch) p.catch(() => {});
  } catch {}
}

// ---------- 마이크 스트림 (녹음용) ----------
let stream = null;
async function getStream() {
  if (stream && stream.getAudioTracks().some(t => t.readyState === 'live')) return stream;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return null;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); return stream; }
  catch (e) { stream = null; lastMicErr = e.name || String(e); return null; }
}
let lastMicErr = '';
function startRecorder() {
  if (!settings.record || recConflict || !stream) return null;
  try {
    const chunks = [];
    const mr = new MediaRecorder(stream);
    mr.ondataavailable = e => e.data && e.data.size && chunks.push(e.data);
    const out = new Promise(res => { mr.onstop = () => res(chunks.length ? URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/mp4' })) : null); });
    mr.start();
    return { stop() { try { if (mr.state !== 'inactive') mr.stop(); } catch {} return out; } };
  } catch { return null; }
}

// ---------- 너그러운 채점 ----------
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function isMatch(word, heard) {
  const tol = word.en.length <= 4 ? 1 : 2;
  const okList = word.accept.map(s => s.toLowerCase());
  for (const h of heard) {
    const clean = h.toLowerCase().replace(/[^a-z\s']/g, ' ').trim();
    if (!clean) continue;
    const toks = [clean.replace(/\s+/g, ''), ...clean.split(/\s+/)];
    for (const t of toks) {
      if (okList.includes(t)) return true;
      if (okList.some(a => lev(t, a) <= (a === word.en ? tol : 0))) return true;
    }
  }
  return false;
}

// ---------- 한 번 듣기 ----------
// 결과: { heard:[...], conf, err, audio }
function listenOnce() {
  return new Promise(resolve => {
    const r = new SR();
    r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
    const heard = new Set(); let conf = null; let err = ''; let ended = false;
    const rec = startRecorder();
    const t0 = Date.now();
    r.onresult = e => {
      for (let i = 0; i < e.results.length; i++) for (let j = 0; j < e.results[i].length; j++) {
        const a = e.results[i][j]; if (a.transcript) heard.add(a.transcript.trim());
        if (e.results[i].isFinal && j === 0 && typeof a.confidence === 'number') conf = a.confidence;
      }
    };
    r.onerror = e => { err = e.error || 'error'; };
    r.onend = async () => {
      if (ended) return; ended = true; clearTimeout(timer);
      const audio = rec ? await rec.stop() : null;
      resolve({ heard: [...heard].filter(Boolean), conf, err, audio, ms: Date.now() - t0, recorded: !!rec });
    };
    const timer = setTimeout(() => { try { r.stop(); } catch {} setTimeout(() => r.onend && r.onend(), 1500); }, settings.listenMs);
    try { r.start(); } catch (e) { err = 'start-failed'; r.onend(); }
  });
}

// ---------- 레슨 상태 ----------
let S = { screen: 'home' };
function newLesson() {
  const words = LESSON.words;
  const learn = words.map(w => ({ type: 'learn', id: w.id }));
  const quiz = shuffle(words.slice()).map(w => {
    const others = shuffle(words.filter(o => o.id !== w.id)).slice(0, 2);
    return { type: 'pick', id: w.id, opts: shuffle([w, ...others]).map(o => o.id) };
  });
  return { screen: 'lesson', steps: [...learn, ...quiz], i: 0 };
}
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const W = id => LESSON.words.find(w => w.id === id);
function snapshotState() { return S.screen === 'lesson' ? { screen: 'lesson', steps: S.steps, i: S.i } : { screen: 'home' }; }

// ---------- 그림 ----------
const micSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const buddySvg = `<svg class="buddy" viewBox="0 0 200 200" aria-hidden="true">
  <ellipse cx="100" cy="186" rx="60" ry="9" fill="rgb(0 0 0/.15)"/>
  <path d="M100 22c46 0 70 46 70 92 0 42-30 70-70 70s-70-28-70-70c0-46 24-92 70-92z" fill="#fff"/>
  <path d="M42 120c18 8 38-4 58 4s40 8 58-2c-2 36-26 62-58 62s-56-26-58-64z" fill="#ffc93c"/>
  <circle cx="78" cy="96" r="9" fill="#13324d"/><circle cx="122" cy="96" r="9" fill="#13324d"/>
  <circle cx="81" cy="93" r="3" fill="#fff"/><circle cx="125" cy="93" r="3" fill="#fff"/>
  <path d="M88 116q12 10 24 0" stroke="#13324d" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="62" cy="114" r="8" fill="#ff9d8f"/><circle cx="138" cy="114" r="8" fill="#ff9d8f"/></svg>`;

// ---------- 화면 그리기 ----------
function render() {
  if (S.screen === 'home') return renderHome();
  if (S.screen === 'lesson') { const st = S.steps[S.i]; return st ? (st.type === 'learn' ? renderLearn(st) : renderPick(st)) : renderDone(); }
  if (S.screen === 'done') return renderDone();
  if (S.screen === 'lock') return renderLock();
  if (S.screen === 'adult') return renderAdult();
}

function renderHome() {
  const offNote = IN_KAKAO ? '카카오톡 안에서는 말하기가 안 될 수 있어요. 사파리로 열어 주세요.' : !SR ? '이 브라우저는 음성 인식이 없어요. 듣고 고르기만 해요.' : (!navigator.onLine ? '인터넷이 끊겨서 말하기는 쉬어요.' : (speechBlocked || ''));
  app.innerHTML = `
    <div class="home">
      ${buddySvg}
      <h1>${esc(appTitle())}</h1>
      <p>${esc(LESSON.title)} · 단어 ${LESSON.words.length}개</p>
      <div class="stack-btn">
        <button class="big" id="go">레슨 시작</button>
        ${SR ? '<button class="mid" id="prep">마이크 준비하기</button>' : ''}
        ${IN_KAKAO ? '<button class="mid" id="safari">사파리로 열기</button>' : ''}
      </div>
      <div class="note" id="note">${esc(offNote)}</div>
    </div>
    <button class="adult-link" id="adultBtn">어른</button>`;
  app.querySelector('#go').onclick = () => { unlockAudio(); unlockClips(); deviceSpeak(' '); S = newLesson(); render(); };
  app.querySelector('#adultBtn').onclick = () => { S = { screen: 'lock' }; render(); };
  const saf = app.querySelector('#safari');
  if (saf) saf.onclick = () => { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.origin + location.pathname); };
  const prep = app.querySelector('#prep');
  if (prep) prep.onclick = () => prepMic(prep);
}

// 처음 한 번: 마이크·음성 인식 허용 받고 hello로 시험
async function prepMic(btn) {
  const note = app.querySelector('#note');
  if (!navigator.onLine) { note.textContent = '인터넷이 끊겨서 음성 인식을 시험할 수 없어요.'; return; }
  btn.disabled = true; note.textContent = '"hello" 라고 말해 보세요';
  const resP = listenOnce();
  const res = await resP;
  addLog({ word: 'hello(준비)', attempt: 1, ...res, ok: isMatch({ en: 'hello', accept: ['hello', 'hallo', 'hullo', 'yellow', 'hi'] }, res.heard) });
  if (res.err === 'not-allowed' || res.err === 'service-not-allowed') {
    note.textContent = '마이크·음성 인식 허용 창이 떴다면 허용을 누르고, 그다음 다시 눌러 주세요. (사파리 설정에서 받아쓰기가 꺼져 있어도 이렇게 나와요)';
  } else if (res.heard.length) {
    note.textContent = '들린 말: ' + res.heard[0] + ' · 준비 끝!';
  } else {
    note.textContent = '아무 말도 못 들었어요' + (res.err ? ' (' + res.err + ')' : '') + '. 한 번 더 눌러 볼까요?';
  }
  if (settings.record && !recConflict) {
    const s = await getStream();
    if (!s) note.textContent += ' · 녹음 준비 실패(' + (lastMicErr || '알 수 없음') + ')';
  }
  btn.disabled = false;
}

function topBar() {
  const pct = Math.round((S.i / S.steps.length) * 100);
  return `<div class="top"><button class="x" id="quit" aria-label="그만하기">×</button><div class="bar"><i style="width:${pct}%"></i></div></div>`;
}
function wireTop() { app.querySelector('#quit').onclick = () => { speakNo++; hush(); S = { screen: 'home' }; render(); }; }
function nextStep() { S.i++; render(); }

function renderLearn(st) {
  const w = W(st.id);
  const canSay = speechOn();
  app.innerHTML = `${topBar()}
    <div class="stage">
      <div class="pic"><div><div class="emo">${w.pic}</div><div class="en">${esc(w.en)}</div><div class="ko">${esc(w.ko)}</div></div></div>
      <div class="ctrl">
        <div class="say" id="say">${canSay ? '잘 듣고 따라 말해 봐!' : '잘 듣고 소리 내어 말해 봐!'}</div>
        <button class="hear" id="hear">🔊 다시 듣기</button>
        ${canSay ? `<button class="mic" id="mic">${micSvg}<span>따라 말하기</span></button>` : ''}
        <button class="next ${canSay ? 'hide' : ''}" id="next">다음</button>
      </div>
    </div>`;
  wireTop();
  const say = app.querySelector('#say'), mic = app.querySelector('#mic'), next = app.querySelector('#next'), hear = app.querySelector('#hear');
  hear.onclick = () => speak(w.en);
  next.onclick = nextStep;
  speak(w.en);
  if (!canSay) return;
  let attempt = 0;
  mic.onclick = async () => {
    attempt++;
    speakNo++; hush();
    mic.disabled = true; hear.disabled = true; mic.classList.add('on');
    mic.querySelector('span').textContent = '듣고 있어요…';
    say.textContent = '"' + w.en + '" 말해 봐!';
    const res = await listenOnce();
    mic.classList.remove('on'); mic.querySelector('span').textContent = '따라 말하기';
    const ok = isMatch(w, res.heard);
    addLog({ word: w.en, attempt, ...res, ok });
    if (res.err === 'not-allowed' || res.err === 'service-not-allowed') {
      speechBlocked = '마이크나 음성 인식이 허용되지 않아 말하기는 쉬어요.';
      say.textContent = '말하기는 쉬고, 듣기만 해요.'; mic.classList.add('hide'); next.classList.remove('hide'); hear.disabled = false; return;
    }
    if (res.err === 'network') {
      speechBlocked = '인터넷 연결이 불안정해서 말하기는 쉬어요.';
      say.textContent = '인터넷이 불안정해요. 다음으로 가자!'; mic.classList.add('hide'); next.classList.remove('hide'); hear.disabled = false; return;
    }
    if (res.err === 'audio-capture' && res.recorded && !recConflict) {
      // 이 기기는 녹음과 인식을 같이 못 씀 → 다음부터 녹음 없이
      recConflict = true; store.set('recConflict', true);
      stream?.getTracks().forEach(t => t.stop()); stream = null;
    }
    if (settings.record && !recConflict && !stream && !res.err) await getStream();
    if (ok) {
      say.textContent = '잘했어! 👏'; praise();
      next.classList.remove('hide'); mic.classList.add('hide'); hear.disabled = false;
      setTimeout(() => { if (S.steps?.[S.i] === st) nextStep(); }, 1600);
      return;
    }
    say.textContent = '다시 들어볼까?';
    if (res.audio) { await wait(250); const played = await playBlob(res.audio); if (!played) say.textContent = '다시 들어볼까? (내 목소리를 못 틀었어요)'; }
    await wait(300);
    await speak(w.en);
    hear.disabled = false;
    if (attempt < 2) { say.textContent = '한 번 더 말해 볼까?'; mic.disabled = false; next.classList.remove('hide'); }
    else { say.textContent = '괜찮아, 다음으로 가자!'; mic.classList.add('hide'); next.classList.remove('hide'); }
  };
}

function renderPick(st) {
  const w = W(st.id);
  app.innerHTML = `${topBar()}
    <div class="quiz">
      <div class="q"><span id="say">소리를 듣고 그림을 골라 봐!</span><button class="hear" id="hear">🔊 듣기</button></div>
      <div class="opts">${st.opts.map(id => `<button class="opt" data-id="${id}" aria-label="${esc(W(id).ko)}">${W(id).pic}</button>`).join('')}</div>
    </div>`;
  wireTop();
  const say = app.querySelector('#say');
  app.querySelector('#hear').onclick = () => speak(w.en);
  speak(w.en);
  let tries = 0, solved = false;
  app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    if (solved) return; tries++;
    if (b.dataset.id === w.id) {
      solved = true; b.classList.add('good'); say.textContent = '맞았어! ' + w.en;
      addLog({ word: w.en, kind: 'pick', attempt: tries, heard: [], ok: tries === 1 });
      speak(w.en).then(() => setTimeout(() => { if (S.steps?.[S.i] === st) nextStep(); }, 500));
    } else { b.classList.add('miss'); say.textContent = '다시 골라 볼까?'; speak(w.en); }
  });
}

function renderDone() {
  S = { screen: 'done' };
  app.innerHTML = `
    <div class="done">
      ${buddySvg}
      <h2>레슨 끝!</h2>
      <p>먹이 1개를 받았어요 🍎</p>
      <p style="font-size:16px;opacity:.85">(캐릭터 키우기는 다음 버전에서 붙여요)</p>
      <div class="stack-btn"><button class="big" id="again">한 번 더</button><button class="mid" id="home">처음으로</button></div>
    </div>`;
  praise();
  app.querySelector('#again').onclick = () => { unlockAudio(); unlockClips(); S = newLesson(); render(); };
  app.querySelector('#home').onclick = () => { S = { screen: 'home' }; render(); };
}

// ---------- 어른 화면 ----------
function renderLock() {
  const a = 3 + Math.floor(Math.random() * 7), b = 4 + Math.floor(Math.random() * 6);
  app.innerHTML = `<div class="adult lock">
      <h2>어른 확인</h2>
      <div class="qq">${a} + ${b} = ?</div>
      <input type="number" inputmode="numeric" id="ans" aria-label="답">
      <div class="row"><button id="ok">확인</button><button class="ghost" id="back">돌아가기</button></div>
      <div id="msg"></div></div>`;
  const ans = app.querySelector('#ans');
  const check = () => { if (+ans.value === a + b) { S = { screen: 'adult' }; render(); } else { app.querySelector('#msg').textContent = '다시 계산해 주세요.'; ans.value = ''; } };
  app.querySelector('#ok').onclick = check;
  ans.onkeydown = e => { if (e.key === 'Enter') check(); };
  app.querySelector('#back').onclick = () => { S = { screen: 'home' }; render(); };
}

function addLog(e) {
  const d = new Date(); const p = n => String(n).padStart(2, '0');
  log.push({
    t: `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`,
    kind: e.kind || 'say', word: e.word, attempt: e.attempt, heard: e.heard || [],
    conf: e.conf == null ? null : Math.round(e.conf * 100) / 100, ok: !!e.ok, err: e.err || '', rec: !!e.recorded, ms: e.ms || 0
  });
  saveLog();
}

function renderAdult() {
  const says = log.filter(l => l.kind === 'say' && !/준비/.test(l.word));
  const firstTry = says.filter(l => l.attempt === 1);
  const heardAny = says.filter(l => l.heard.length);
  const okN = says.filter(l => l.ok).length;
  const pct = (n, d) => d ? Math.round(n / d * 100) + '%' : '-';
  const byWord = LESSON.words.map(w => { const r = says.filter(l => l.word === w.en); return { w, n: r.length, ok: r.filter(l => l.ok).length }; });
  const errs = {}; says.forEach(l => { if (l.err) errs[l.err] = (errs[l.err] || 0) + 1; });
  const rows = log.slice().reverse().slice(0, 150);
  app.innerHTML = `<div class="adult">
    <h2>시험 기록</h2>
    <div class="stats">
      <div><b>${says.length}</b>말하기 시도</div>
      <div><b>${pct(okN, says.length)}</b>정답 처리</div>
      <div><b>${pct(firstTry.filter(l => l.ok).length, firstTry.length)}</b>첫 시도 정답</div>
      <div><b>${pct(heardAny.length, says.length)}</b>무슨 말이든 들림</div>
    </div>
    <h3>단어별</h3>
    <div class="row">${byWord.map(x => `<span>${x.w.pic} ${esc(x.w.en)} ${x.ok}/${x.n}</span>`).join(' · ')}</div>
    <h3>오류</h3>
    <div>${Object.keys(errs).length ? Object.entries(errs).map(([k, v]) => `${esc(k)} ${v}회`).join(', ') : '없음'}</div>
    <h3>아이 이름</h3>
    <div class="row"><input type="text" id="name" maxlength="10" autocomplete="off" aria-label="아이 이름" placeholder="이름" value="${esc(childName)}"><button id="saveName">이름 저장</button><span id="nameMsg"></span></div>
    <div class="env">이 아이패드에만 저장되고 인터넷으로 보내지 않아요.</div>
    <h3>설정</h3>
    <label><input type="checkbox" id="optRec" ${settings.record ? 'checked' : ''}> 말할 때 녹음해서 못 알아들으면 들려주기</label>
    <label>듣는 시간 <select id="optMs">${[4000, 6000, 8000].map(v => `<option value="${v}" ${settings.listenMs === v ? 'selected' : ''}>${v / 1000}초</option>`).join('')}</select></label>
    ${recConflict ? '<div class="row"><span>이 기기는 녹음과 음성 인식을 같이 쓰면 오류가 나서 녹음을 껐어요.</span><button class="ghost" id="resetConf">다시 시험</button></div>' : ''}
    <h3>기록 (최근 순)</h3>
    <div class="scroll"><table><thead><tr><th>시간</th><th>단어</th><th>회</th><th>들린 말</th><th>판정</th><th>오류</th></tr></thead><tbody>
      ${rows.map(l => `<tr><td>${esc(l.t)}</td><td>${esc(l.word)}${l.kind === 'pick' ? ' (고르기)' : ''}</td><td>${l.attempt}</td><td>${l.kind === 'pick' ? '-' : esc(l.heard.join(' / ') || '(없음)')}${l.conf != null ? ' <small>' + l.conf + '</small>' : ''}</td><td class="${l.ok ? 'ok' : 'no'}">${l.ok ? 'O' : 'X'}</td><td>${esc(l.err)}${l.rec ? ' <small>녹음</small>' : ''}</td></tr>`).join('') || '<tr><td colspan="6">아직 기록이 없어요.</td></tr>'}
    </tbody></table></div>
    <h3>기기</h3>
    <div class="env">음성 인식: ${SR ? '있음' : '없음'} · 녹음: ${window.MediaRecorder ? '있음' : '없음'} · 인터넷: ${navigator.onLine ? '연결' : '끊김'} · 원어민 목소리: ${esc(voice ? voice.name + ' (' + voice.lang + ')' : '기본')} · 홈 화면 앱: ${navigator.standalone ? '예' : '아니오'}<br>${esc(navigator.userAgent)}</div>
    <div class="row" style="margin-top:18px">
      <button id="copy">기록 복사</button>
      <button class="ghost" id="clear">기록 지우기</button>
      <button class="ghost" id="close">닫기</button>
      <span id="msg"></span>
    </div></div>`;
  const msg = app.querySelector('#msg');
  app.querySelector('#optRec').onchange = e => { settings.record = e.target.checked; store.set('settings', settings); };
  app.querySelector('#optMs').onchange = e => { settings.listenMs = +e.target.value; store.set('settings', settings); };
  const nameIn = app.querySelector('#name');
  const saveName = () => {
    childName = nameIn.value.trim(); store.set('name', childName); applyTitle();
    app.querySelector('#nameMsg').textContent = '저장했어요: ' + appTitle();
  };
  app.querySelector('#saveName').onclick = saveName;
  nameIn.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) saveName(); };
  const rc = app.querySelector('#resetConf'); if (rc) rc.onclick = () => { recConflict = false; store.set('recConflict', false); render(); };
  app.querySelector('#copy').onclick = async () => {
    const text = ['톡톡 시험 기록', `시도 ${says.length}, 정답 처리 ${pct(okN, says.length)}, 첫 시도 정답 ${pct(firstTry.filter(l => l.ok).length, firstTry.length)}`, navigator.userAgent,
      ...log.map(l => [l.t, l.kind, l.word, l.attempt, l.heard.join(' / '), l.conf ?? '', l.ok ? 'O' : 'X', l.err, l.rec ? 'rec' : ''].join('\t'))].join('\n');
    try { await navigator.clipboard.writeText(text); msg.textContent = '복사했어요. 채팅에 붙여 넣어 주세요.'; }
    catch { msg.textContent = '복사가 막혔어요. 표를 화면 캡처해 주세요.'; }
  };
  let armed = false;
  app.querySelector('#clear').onclick = e => {
    if (!armed) { armed = true; e.target.textContent = '한 번 더 누르면 지워요'; return; }
    log = []; saveLog(); render();
  };
  app.querySelector('#close').onclick = () => { S = { screen: 'home' }; render(); };
}

// ---------- 시작 ----------
function start(data) {
  if (data && data.screen === 'lesson' && Array.isArray(data.steps)) S = { screen: 'lesson', steps: data.steps, i: data.i | 0 };
  render();
}
const hot = window.claude?.hot;
hot?.snapshot?.(snapshotState);
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
