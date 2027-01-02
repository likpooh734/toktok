// 화면 공통 도구: 글자 이스케이프, 칭찬 띠, 확인 창.
window.Tok = window.Tok || {};
Tok.ui = Tok.ui || {};
{
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const $ = (root, sel) => root.querySelector(sel);
const $$ = (root, sel) => [...root.querySelectorAll(sel)];

// 같은 말이 연달아 나오지 않게 고르기
const lastPick = {};
function vary(list, key) {
  if (list.length < 2) return list[0];
  let s; do { s = list[Math.floor(Math.random() * list.length)]; } while (s === lastPick[key]);
  lastPick[key] = s; return s;
}

const speakerSvg = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const turtleSvg = '<svg viewBox="0 0 32 24" fill="currentColor"><ellipse cx="15" cy="13" rx="10" ry="7"/><circle cx="27" cy="12" r="3.4"/><rect x="7" y="17" width="4" height="5" rx="2"/><rect x="18" y="17" width="4" height="5" rx="2"/><path d="M5 14l-4 2" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
const micSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';

// 아래 띠: kind = 'good' | 'soft'. 「계속」을 누르면 끝남.
function band(host, { kind = 'good', title, sub = '', voice = true, button = '계속', art = '' }) {
  return new Promise(res => {
    const el = document.createElement('div');
    el.className = `band band-${kind}`;
    el.innerHTML = `<div class="band-in">${art ? `<div class="band-art">${art}</div>` : ''}<div class="band-txt"><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div><button class="band-go">${esc(button)}</button></div>`;
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    if (voice) cheer(kind === 'good' ? 'good' : 'soft', title);
    el.querySelector('.band-go').onclick = () => { Tok.audio.stop(); el.remove(); res(); };
  });
}

// 칭찬 소리: 설정에 따라 짧은 영어(기본) 또는 한국어 글자 그대로
function cheer(kind, koText, enText) {
  const v = Tok.engine.progress.setting(Tok.state, Tok.config, 'praise.voice');
  const PH = Tok.content.phrases;
  if (v === 'ko') return Tok.audio.ko(koText);
  if (v === 'en') return Tok.audio.en(enText || vary(kind === 'good' ? PH.praiseEn : PH.softEn, 'en' + kind));
  return Promise.resolve();
}

// 확인 창 (닫기 버튼 등)
function confirmSheet(host, { title, yes, no }) {
  return new Promise(res => {
    const el = document.createElement('div');
    el.className = 'sheet';
    el.innerHTML = `<div class="sheet-in"><p>${esc(title)}</p><button class="big" data-v="0">${esc(no)}</button><button class="mid ghostish" data-v="1">${esc(yes)}</button></div>`;
    host.appendChild(el);
    $$(el, 'button').forEach(b => b.onclick = () => { el.remove(); res(b.dataset.v === '1'); });
  });
}

// 이름 뒤 조사: 받침이 있으면 「이」를 붙여 부름(단풍 → 단풍이가, 콩이 → 콩이가)
function nm(name) {
  const c = String(name || '').trim().slice(-1).charCodeAt(0);
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? name + '이' : name;
}

// 단어 그림: img(그림 파일)가 있으면 그 파일, 없으면 pic(이모지)
function pic(w) {
  const src = w && (w.img ? w.img + (w.img.includes('?') ? '' : '?v=' + Tok.config.version) : Tok.content.artUrl(w.pic, w.id || w.wordId));
  if (src) return `<img class="wimg${w.scene ? ' scene' : ''}" src="${esc(src)}" alt="${esc(w.ko || w.en || '')}" data-emo="${esc(w.pic || '')}" draggable="false">`;
  return esc(w?.pic || '❓');
}

// 화면에 쓰는 작은 그림(불꽃, 시계 등)
function ic(emo) {
  const src = Tok.content.artUrl(emo);
  return src ? `<img class="wimg ic" src="${esc(src)}" alt="" data-emo="${esc(emo)}" draggable="false">` : esc(emo);
}
// 그림을 못 받으면(인터넷 끊김 등) 이모지로 대신
document.addEventListener('error', e => { const t = e.target; if (t.matches?.('img[data-emo]') && t.dataset.emo) t.replaceWith(t.dataset.emo); }, true);

function fmtTime(sec) {
  sec = Math.round(sec); const m = Math.floor(sec / 60), s = sec % 60;
  return m ? `${m}분 ${s}초` : `${s}초`;
}

Tok.ui.dom = { esc, wait, $, $$, vary, band, cheer, nm, pic, ic, confirmSheet, fmtTime, icons: { speaker: speakerSvg, turtle: turtleSvg, mic: micSvg } };
}
