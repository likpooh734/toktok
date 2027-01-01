// 기기 저장소. 모든 기록은 이 아이패드(브라우저)에만 저장됩니다.
// 네이티브 앱으로 옮길 때는 load/save 두 함수만 바꾸면 됩니다(상태 모양은 그대로).
window.Tok = window.Tok || {};
Tok.engine = Tok.engine || {};
{
const KEY = 'toktok.v1';
const LOG_KEY = 'toktok.v1.speechLog';
const SCHEMA = 1;

function blank() {
  return {
    schema: SCHEMA,
    createdAt: Date.now(),
    profile: { onboarded: false, knows: null, start: null, placementLevel: null, level: 1, micOk: false },
    character: { cat: null, name: '', food: 0, outfits: [], wearing: null },
    lessons: {},        // 레슨 id → { count, bestAcc, lastAt }
    days: {},           // 'YYYY-MM-DD' → { seconds, lessons, food, correct, total }
    streak: { current: 0, best: 0, lastDay: null, goalsHit: [] },
    words: {},          // 단어 id → { sayTry, sayOk, pickTry, pickOk, last: 마지막으로 본 시각, owe: 더 맞힐 횟수 }
    history: [],        // 레슨 기록(최근 300개)
    suggestion: null,   // { kind:'up'|'down', from, to, at, status:'open'|'kept'|'applied' }
    settings: {}        // 어른 화면에서 바꾼 값(설정 파일 값보다 우선)
  };
}

function migrate(s) {
  const b = blank();
  if (!s || typeof s !== 'object') return b;
  // 빠진 칸은 기본값으로 채움(나중에 칸이 늘어도 옛 기록이 깨지지 않게)
  for (const k of Object.keys(b)) {
    if (s[k] == null) s[k] = b[k];
    else if (typeof b[k] === 'object' && !Array.isArray(b[k]) && b[k] !== null) s[k] = Object.assign({}, b[k], s[k]);
  }
  s.schema = SCHEMA;
  return s;
}

function read(key, d) {
  try { const v = localStorage.getItem(key); return v == null ? d : JSON.parse(v); } catch { return d; }
}
function write(key, v) {
  try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; }
}

Tok.engine.store = {
  blank,
  load() { return migrate(read(KEY, null)); },
  save(state) { if (state.history.length > 300) state.history = state.history.slice(-300); return write(KEY, state); },
  reset() { try { localStorage.removeItem(KEY); } catch {} return blank(); },
  loadName() { return read('toktok.name', ''); },
  saveName(v) { return write('toktok.name', v); },
  loadLog() { return read(LOG_KEY, []); },
  saveLog(log) { return write(LOG_KEY, log.slice(-400)); },
  clearLog() { try { localStorage.removeItem(LOG_KEY); } catch {} }
};
}
