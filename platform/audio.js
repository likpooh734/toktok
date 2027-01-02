// 소리 담당: 원어민 발음(영어), 칭찬 음성(한국어), 음성 인식, 아이 목소리 녹음·재생.
// 네이티브 앱으로 옮길 때 이 파일만 기기 음성 기능으로 바꾸면 됩니다(화면 코드는 그대로).
window.Tok = window.Tok || {};
{
const cfg = () => Tok.config.speech;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let blocked = '';           // 이번 접속에서 말하기를 끈 이유
let lastMicErr = '';
let stream = null;
let recConflict = false;    // 녹음과 인식을 같이 쓰면 오류 나는 기기

// ---------- 목소리 고르기 ----------
// 기기에 있는 영어 목소리 중 자연스러운 것을 점수로 골라요. 어른 화면에서 직접 바꿀 수도 있어요(설정 speech.voice).
// 장난감 목소리(Bubbles, Zarvox …)와 기계음이 강한 목소리(Eddy, Flo, Reed … eloquence)는 빼요.
const NOVELTY = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|pipe organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|fred|kathy|princess|deranged|hysterical|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
const GOOD = /samantha|ava|allison|susan|zoe|nicky|evan|tom|joelle|noelle|nathan|alex|karen|daniel|moira|tessa/i;
function quality(v) {
  const id = (v.voiceURI || '') + ' ' + v.name;
  if (/premium|프리미엄/i.test(id)) return 'premium';
  if (/enhanced|고품질|향상/i.test(id)) return 'enhanced';
  if (/siri/i.test(id)) return 'siri';
  return '';
}
function voiceScore(v, lang) {
  const id = (v.voiceURI || '') + ' ' + v.name;
  if (/eloquence|speech\.synthesis\.voice/i.test(id) || NOVELTY.test(v.name)) return -1000;
  let s = { premium: 100, enhanced: 80, siri: 70, '': 0 }[quality(v)];
  if (lang === 'en') { if (/^en[-_]US/i.test(v.lang)) s += 15; else if (/^en[-_](GB|AU|IE|CA)/i.test(v.lang)) s += 5; if (GOOD.test(v.name)) s += 20; }
  if (lang === 'ko' && /yuna|유나|sora|소라/i.test(v.name)) s += 20;
  if (v.localService) s += 3;
  return s;
}
let allVoices = [];
let enVoice = null, koVoice = null;
const listFor = lang => allVoices.filter(v => (lang === 'en' ? /^en/i : /^ko/i).test(v.lang) && voiceScore(v, lang) > -1000)
  .sort((a, b) => voiceScore(b, lang) - voiceScore(a, lang) || a.name.localeCompare(b.name));
function pickVoices() {
  allVoices = window.speechSynthesis?.getVoices?.() || [];
  const chosen = Tok.state?.settings?.['speech.voice'];
  const en = listFor('en');
  enVoice = (chosen && en.find(v => v.voiceURI === chosen)) || en[0] || allVoices.find(v => /^en/i.test(v.lang)) || null;
  koVoice = listFor('ko')[0] || allVoices.find(v => /^ko/i.test(v.lang)) || null;
}
if (window.speechSynthesis) { pickVoices(); speechSynthesis.onvoiceschanged = pickVoices; setTimeout(pickVoices, 800); }

// ---------- 미리 만든 「다정한 선생님」 소리 파일 (audio/list.js: 글자 → 파일 이름) ----------
// <audio>로 틀면 일부 iOS에서 다음 음성 인식이 멈춘다는 신고가 있어 Web Audio로 틉니다.
// 파일이 없거나 못 틀면 기기 목소리로 대신합니다. 느린 소리는 audio/slow/의 같은 이름 파일.
const soundFor = text => (Tok.content?.sounds || {})[String(text).trim().toLowerCase()];
// 아이패드·아이폰은 마이크가 켜져 있으면 소리를 통화용으로 낮춥니다(WebKit 236219).
// 그래서 들을 때만 마이크를 켜고, 소리를 낼 때는 재생용(playback)으로 돌립니다.
// 'play-and-record'로 두면 음성 인식이 안 된다는 신고(WebKit 321436)가 있어 들을 때는 'auto'를 씁니다.
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
// force: 이미 같은 값이어도 한 번 바꿨다 되돌려 다시 적용(마이크를 쓰는 동안 바꾼 값은 아이패드가 무시할 때가 있음)
function session(type, force) {
  try {
    const s = navigator.audioSession; if (!s) return;
    if (force && s.type === type) s.type = type === 'playback' ? 'auto' : 'playback';
    if (s.type !== type) s.type = type;
  } catch {}
}
// 따라 말하기가 끝난 뒤 소리가 작게 남지 않게: 끝난 즉시, 그리고 마이크가 완전히 꺼질 즈음 두 번 더 재생용으로 돌림
let micEndedAt = 0;
function afterMic() {
  micEndedAt = Date.now();
  session('playback', true);
  [700, 1600].forEach(ms => setTimeout(() => { if (!listening) session('playback', true); }, ms));
}
let out = null;
function output() { // 아이패드 스피커에서 더 크게. 커진 소리가 찢어지지 않게 눌러 줌
  if (out) return out;
  if (!isIOS) return out = actx.destination;
  const g = actx.createGain(), c = actx.createDynamicsCompressor();
  g.gain.value = cfg().iosGain;
  c.threshold.value = -6; c.knee.value = 3; c.ratio.value = 20; c.attack.value = .002; c.release.value = .12;
  g.connect(c); c.connect(actx.destination);
  return out = g;
}
let actx = null, clipSrc = null, speakNo = 0;
// 아이패드는 앱을 내려 두었다 다시 열거나 마이크를 쓴 뒤 소리 장치가 멈춘 채 남을 때가 있음(켜짐으로 표시되기도 함).
// 그래서 화면을 누를 때마다 살아 있는지 보고, 멈췄으면 그 자리에서 새로 만듦(새로 만드는 일은 누른 순간에만 됨)
let madeAt = 0, stale = false, listening = false, clock = { t: 0, at: 0 };
const route = { file: 0, el: 0, device: 0, remade: 0 };   // 소리를 어떤 길로 냈는지(어른 화면의 기기 정보)
function newContext() {
  const old = actx;
  actx = new (window.AudioContext || window.webkitAudioContext)(); out = null; clipSrc = null;
  madeAt = Date.now(); stale = false; clock = { t: 0, at: 0 };
  try { old?.close().catch(() => {}); } catch {}
}
setInterval(() => { if (actx) clock = { t: actx.currentTime, at: Date.now() }; }, 500);
function revive() {
  if (!actx || listening || Date.now() - madeAt < 1000) return;
  const age = Date.now() - clock.at;
  const frozen = actx.state === 'running' && clock.at && age > 100 && age < 2000 && actx.currentTime === clock.t;
  if (!stale && !frozen && actx.state === 'running') return;
  try { session('playback', Date.now() - micEndedAt < 60000); newContext(); actx.resume().catch(() => {}); route.remade++; } catch {}
}
document.addEventListener('click', revive, true);
// 앱을 다시 열 때도 소리 모드가 마이크용으로 남아 있을 수 있어, 보이는 즉시 재생용으로 다시 적용
document.addEventListener('visibilitychange', () => { if (document.hidden) stale = true; else if (!listening) session('playback', true); });
addEventListener('pageshow', e => { if (e.persisted) stale = true; if (!listening) session('playback', true); });
const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('늦음')), ms))]);
const clipData = {}, clipBuf = {};
const load = path => clipData[path] ||= fetch('audio/' + path + '?a=' + cfg().soundsVersion).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { delete clipData[path]; return null; });
// 처음에 받아 두면 인터넷이 끊겨도 소리가 남. 한꺼번에 받으면 지금 들을 소리가 뒤로 밀려서 4개씩만
function preload() {
  const q = Object.values(Tok.content?.sounds || {});
  const next = async () => { while (q.length) await load(q.shift()); };
  for (let i = 0; i < 4; i++) next();
}
// 이번 레슨에 나올 소리를 먼저 받음
function preloadFirst(texts) { new Set(texts.map(soundFor).filter(Boolean)).forEach(f => { load(f); load('slow/' + f); }); }
function hushClip() { try { clipSrc?.stop(); } catch {} clipSrc = null; }
async function playClip(path, no) {
  try {
    if (!actx) return false;
    session('playback');
    if (actx.state !== 'running') await Promise.race([actx.resume(), new Promise(r => setTimeout(r, 1000))]);
    if (actx.state !== 'running') return false;
    if (!clipBuf[path]) { const d = await within(load(path), 5000); if (!d) return false; clipBuf[path] = await within(actx.decodeAudioData(d.slice(0)), 2000); }
    if (no !== speakNo) return true; // 그사이 다른 소리나 마이크가 시작됨
    hushClip(); window.speechSynthesis?.cancel();
    const src = clipSrc = actx.createBufferSource(); src.buffer = clipBuf[path]; src.connect(output());
    const ctx = actx, t0 = ctx.currentTime;
    const ended = new Promise(res => { src.onended = res; setTimeout(res, src.buffer.duration * 1000 + 500); src.start(); });
    await Promise.race([ended, new Promise(r => setTimeout(r, 400))]);
    if (ctx.currentTime === t0 && no === speakNo) { hushClip(); return false; } // 켜져 있다는데 시계가 멈춤 = 소리가 안 남
    route.file++;
    await ended;
    return true;
  } catch { return false; }
}

// 위 방법이 안 되면 같은 소리 파일을 일반 재생기로 틂
async function playFile(path, no) {
  if (no !== speakNo) return true;
  const d = await within(load(path), 1500).catch(() => null);
  if (no !== speakNo) return true;
  if (!d) return false;
  const url = URL.createObjectURL(new Blob([d], { type: 'audio/mpeg' }));
  const ok = await playUrl(url); URL.revokeObjectURL(url);
  if (ok) route.el++;
  return ok;
}
const playSound = async (path, no) => await playClip(path, no) || await playFile(path, no);

function say(text, lang, rate) {
  route.device++;
  if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
    return new Promise(res => {
      try {
        speechSynthesis.cancel(); session('playback');
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang === 'ko' ? 'ko-KR' : (enVoice?.lang || 'en-US'); u.rate = rate; u.pitch = lang === 'ko' ? 1 : cfg().pitch;
        const v = lang === 'ko' ? koVoice : enVoice; if (v) u.voice = v;
        let done = false; const fin = () => { if (!done) { done = true; res(); } };
        u.onend = fin; u.onerror = fin;
        setTimeout(fin, 2500 + text.length * (rate < .7 ? 240 : 130));
        speechSynthesis.speak(u);
      } catch { res(); }
    });
  }
  return Promise.resolve();
}
async function sayEn(text, slow) {
  const no = ++speakNo, file = soundFor(text);
  if (file && await playSound((slow ? 'slow/' : '') + file, no)) return;
  if (no !== speakNo) return;
  hushClip();
  const r = Tok.engine.progress.setting(Tok.state, Tok.config, 'speech.rate') || cfg().rate;
  return say(text, 'en', slow ? cfg().slowRate : r);
}

// ---------- 소리 재생 ----------
const player = new Audio(); player.playsInline = true;
let recPlaying = false;
function playUrl(url) {
  return new Promise(res => {
    if (!url) return res(false);
    recPlaying = true; session('playback');
    let done = false; const fin = ok => { if (!done) { done = true; recPlaying = false; res(ok); } };
    player.onpause = () => fin(true);
    player.onended = () => fin(true); player.onerror = () => fin(false);
    player.playbackRate = 1; player.src = url;
    const p = player.play(); if (p && p.catch) p.catch(() => fin(false));
    setTimeout(() => fin(true), 7000);
  });
}
// 아이패드는 손가락으로 누른 순간에만 소리를 열 수 있어서, 시작 버튼을 누를 때 조용한 소리로 미리 열어 둡니다.
function unlock() {
  try { if (!actx) newContext(); actx.resume().catch(() => {}); } catch {}
  try {
    const n = 800, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    const w = (o, str) => [...str].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true);
    v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    player.src = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
    const p = player.play(); if (p && p.catch) p.catch(() => {});
    if (window.speechSynthesis && window.SpeechSynthesisUtterance) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
  } catch {}
}

// ---------- 녹음 ----------
let micGranted = false;     // 이번 접속에서 녹음용 마이크를 허용받았는지
async function getStream() {
  if (stream && stream.getAudioTracks().some(t => t.readyState === 'live')) return stream;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return null;
  session('auto');
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); micGranted = true; return stream; }
  catch (e) { stream = null; lastMicErr = e.name || String(e); return null; }
}
// 마이크를 켜 두면 다음 소리가 작아지므로 바로 끔
function closeStream() { stream?.getTracks().forEach(t => t.stop()); stream = null; }
// 허용 창을 미리 한 번 띄우고 닫아 둠
async function prepareRecorder() { if (micGranted) return; await getStream(); closeStream(); }
function startRecorder(record) {
  if (!record || recConflict || !stream) return null;
  try {
    const chunks = []; const mr = new MediaRecorder(stream);
    mr.ondataavailable = e => e.data && e.data.size && chunks.push(e.data);
    const out = new Promise(res => { mr.onstop = () => res(chunks.length ? URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/mp4' })) : null); });
    mr.start();
    return { stop() { try { if (mr.state !== 'inactive') mr.stop(); } catch {} return out; } };
  } catch { return null; }
}

// ---------- 한 번 듣기 ----------
// 결과: { heard:[...], conf, err, audio, ms, recorded }
async function listen({ record = true, ms, onready } = {}) {
  listening = true;
  if (record && micGranted && !recConflict) await getStream();
  session('auto');
  return new Promise(resolve => {
    const r = new SR();
    r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
    const heard = new Set(); let conf = null; let err = ''; let ended = false;
    const rec = startRecorder(record);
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
      closeStream(); listening = false; if (isIOS) stale = true; // 마이크를 쓴 뒤에도 다음에 누를 때 소리 장치를 새로 만듦
      afterMic();
      // 오류에 따라 이 접속에서 말하기 끄기
      if (err === 'not-allowed' || err === 'service-not-allowed') blocked = 'mic';
      else if (err === 'network') blocked = 'network';
      if (err === 'audio-capture' && rec && !recConflict) { recConflict = true; try { localStorage.setItem('toktok.recConflict', '1'); } catch {} stream?.getTracks().forEach(t => t.stop()); stream = null; }
      resolve({ heard: [...heard].filter(Boolean), conf, err, audio, ms: Date.now() - t0, recorded: !!rec });
    };
    const timer = setTimeout(() => { try { r.stop(); } catch {} setTimeout(() => r.onend && r.onend(), 1500); }, ms || cfg().listenMs);
    onready?.();
    try { r.start(); } catch { err = 'start-failed'; r.onend(); }
  });
}
try { recConflict = ['1', 'true'].includes(localStorage.getItem('toktok.recConflict')); } catch {}

Tok.audio = {
  hasRecognition: !!SR,
  speechOn: () => !!SR && navigator.onLine && !blocked,
  offReason() {
    if (!SR) return '이 브라우저는 음성 인식이 없어서 말하기는 쉬어요.';
    if (!navigator.onLine) return '인터넷이 끊겨서 말하기는 쉬어요.';
    if (blocked === 'mic') return '마이크나 음성 인식이 허용되지 않아 말하기는 쉬어요.';
    if (blocked === 'network') return '인터넷이 불안정해서 말하기는 쉬어요.';
    return '';
  },
  en: sayEn,
  ko: async text => {
    const no = ++speakNo, file = soundFor(text);
    if (file && await playSound(file, no)) return;
    if (no !== speakNo) return;
    hushClip(); return say(text, 'ko', 1.0);
  },
  stop: () => { speakNo++; hushClip(); try { window.speechSynthesis?.cancel(); if (recPlaying) player.pause(); } catch {} },
  preload,
  preloadFirst,
  routes: () => `파일 ${route.file}, 재생기 ${route.el}, 기기 목소리 ${route.device}, 다시 켬 ${route.remade}, 소리 모드 ${navigator.audioSession?.type || '없음'}`,
  play: playUrl,
  unlock,
  listen,
  prepareRecorder,
  get recConflict() { return recConflict; },
  resetRecConflict() { recConflict = false; try { localStorage.removeItem('toktok.recConflict'); } catch {} },
  get micError() { return lastMicErr; },
  voices: () => ({ en: enVoice ? `${enVoice.name} (${enVoice.lang})` : '기본', ko: koVoice ? `${koVoice.name} (${koVoice.lang})` : '없음' }),
  // 어른 화면 목소리 목록: [{ id, label }].
  enVoiceList() {
    pickVoices();
    const q = { premium: ' · 프리미엄', enhanced: ' · 고품질', siri: ' · Siri', '': '' };
    const list = listFor('en').map(v => ({ id: v.voiceURI, label: `${v.name} (${v.lang})${q[quality(v)]}` }));
    return list;
  },
  currentVoiceId: () => enVoice?.voiceURI || '',
  refreshVoices: pickVoices,
  hasSoundFiles: () => Object.keys(Tok.content?.sounds || {}).length
};
}
