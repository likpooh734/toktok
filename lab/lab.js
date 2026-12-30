import { load, recognize } from './asr.js';
import { judge } from './judge.js';
import { listen } from './mic.js';
const $ = id => document.getElementById(id);
const WORDS = window.TOKTOK_LESSONS.level1Animals.words;
const NAMES = WORDS.map(w => w.en);
let cur = WORDS[0], ready = false, busy = false; const log = [];
const player = new Audio();

function play(name) {
  return new Promise(res => {
    const fin = () => { clearTimeout(t); res(); }; const t = setTimeout(fin, 4000);
    player.onended = player.onerror = fin; player.src = 'audio/' + name + '.mp3?v=2'; player.play().catch(fin);
  });
}
function oldVoice(text) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.8;
  const v = speechSynthesis.getVoices().filter(v => /^en[-_]US/i.test(v.lang));
  const pick = v.find(x => /samantha/i.test(x.name)) || v.find(x => x.localService) || v[0]; if (pick) u.voice = pick;
  speechSynthesis.speak(u);
}
function show() {
  $('pic').textContent = cur.pic; $('en').textContent = cur.en;
  $('words').replaceChildren(...WORDS.map(w => {
    const b = document.createElement('button'); b.textContent = w.pic; b.setAttribute('aria-label', w.ko);
    b.setAttribute('aria-pressed', w === cur); b.disabled = busy; b.onclick = () => { cur = w; show(); play(w.en); }; return b;
  }));
  for (const id of ['newVoice', 'oldVoice']) $(id).disabled = busy;
  $('mic').disabled = !ready || busy;
}
$('newVoice').onclick = () => play(cur.en);
$('oldVoice').onclick = () => oldVoice(cur.en);
$('load').onclick = async () => {
  $('load').disabled = true; $('bar').hidden = false; $('loadMsg').textContent = '받는 중이에요…'; const t0 = performance.now();
  try {
    await load(p => { $('bar').value = p; if (p >= 1) $('loadMsg').textContent = '거의 다 됐어요…'; });
    ready = true; $('loadMsg').textContent = `준비 끝! (${((performance.now() - t0) / 1000).toFixed(1)}초)`; $('say').textContent = '노란 버튼을 누르고 말해 보세요.';
  } catch (e) { $('load').disabled = false; $('loadMsg').textContent = '준비하지 못했어요. 와이파이를 확인하고 다시 눌러 주세요. (' + e.message + ')'; }
  $('bar').hidden = true; show();
};
$('mic').onclick = async () => {
  const w = cur; busy = true; show(); player.pause(); window.speechSynthesis?.cancel(); $('mic').classList.add('on'); $('say').textContent = '마이크를 켜는 중…';
  let praise = null;
  try {
    const { audio, spoke } = await listen(() => { $('say').textContent = `"${w.en}" 말해 보세요!`; });
    if (!spoke) { $('say').textContent = '소리가 작았어요. 한 번 더 말해 볼까요?'; add({ word: w.en, ok: false, best: '-', text: '(소리 없음)', ms: 0 }); }
    else {
      $('say').textContent = '듣고 있어요…';
      const r = await recognize(audio, NAMES), ok = judge(w.en, r), top = r.ranked[0];
      add({ word: w.en, ok, best: `${top.word} ${top.score.toFixed(1)} (차이 ${(top.score - r.ranked[1].score).toFixed(1)})`, text: r.text || '(없음)', ms: r.ms });
      $('say').textContent = ok ? '잘했어요! 👏' : '한 번 더 말해 볼까요?'; praise = ok ? 'good' : 'again';
    }
  } catch (e) {
    $('say').textContent = e.name === 'NotAllowedError' ? '마이크가 막혀 있어요. 설정에서 마이크를 허용해 주세요.' : '마이크를 쓰지 못했어요. (' + (e.name || e) + ')';
    add({ word: w.en, ok: false, best: '-', text: '오류: ' + (e.name || e), ms: 0 });
  }
  $('mic').classList.remove('on'); if (praise) await play(praise); busy = false; show();
};
function add(x) {
  log.push(x); const ok = log.filter(l => l.ok).length; $('sum').textContent = `${log.length}번 중 ${ok}번 통과`;
  const tr = document.createElement('tr'); for (const c of [x.word, x.ok ? '통과' : '다시', x.best, x.text, x.ms ? (x.ms / 1000).toFixed(1) + '초' : '-']) { const td = document.createElement('td'); td.textContent = c; tr.append(td); } $('log').prepend(tr);
}
$('copy').onclick = async () => {
  const text = ['톡톡 음성 시험실', $('loadMsg').textContent, $('sum').textContent, '홈 화면 앱: ' + (navigator.standalone ? '예' : '아니오'), navigator.userAgent, ...log.map(l => [l.word, l.ok ? 'O' : 'X', l.best, l.text, l.ms].join('\t'))].join('\n');
  try { await navigator.clipboard.writeText(text); $('copyMsg').textContent = '복사했어요.'; } catch { $('copyMsg').textContent = '복사가 막혔어요. 화면을 캡처해 주세요.'; }
};
show();
