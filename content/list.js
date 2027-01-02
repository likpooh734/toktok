// 학습 내용 목록. 새 단원 파일을 만들면 아래 files에 한 줄 추가하면 끝입니다(순서 = 배우는 순서).
// 자세한 방법은 README.md 「단원 추가·수정」을 보세요.
window.Tok = window.Tok || {};
Tok.content = Tok.content || {};

Tok.content.files = [
  'level1/unit1-animals.js',
  'level1/unit2-colors.js',
  'level1/unit3-numbers.js',
  'level1/unit4-family.js',
  'level1/unit5-food.js',
  'level2/unit1-sounds.js',
  'level2/unit2-sounds.js',
  'level2/unit3-read.js',
  'level3/unit1-hello.js',
  'level3/unit2-like.js',
  'level3/unit3-feel.js',
  'level3/unit4-see.js',
  'level3/unit5-can.js',
  'level4/unit1-story.js'
];

Tok.content.levelTitles = { 1: '레벨 1 · 쉬운 단어', 2: '레벨 2 · 단어와 글자 소리', 3: '레벨 3 · 생활 문장', 4: '레벨 4 · 짧은 이야기' };

// ---------- 아래는 고치지 않아도 됩니다 ----------
Tok.content.levels = {};
Tok.content.problems = [];   // 내용 파일에서 찾은 실수(어른 화면 「내용 확인」에 보임)

Tok.content.addUnit = function (level, unit) {
  const C = Tok.content, bad = m => C.problems.push(`${unit?.id || '이름 없는 단원'}: ${m}`);
  if (!unit || !unit.id || !Array.isArray(unit.words) || !Array.isArray(unit.lessons)) { bad('id, words, lessons 칸이 있어야 해요'); return; }
  const allIds = new Set(Object.values(C.levels).flatMap(l => l.units.flatMap(u => u.words.map(w => w.id))));
  const ids = new Set();
  unit.words = unit.words.filter(w => {
    if (!w || !w.id || !w.en) { bad('단어에 id와 en이 있어야 해요 ' + JSON.stringify(w)); return false; }
    if (ids.has(w.id) || allIds.has(w.id)) { bad(`단어 id "${w.id}"가 겹쳐요(다른 단원과도 달라야 해요)`); return false; }
    if (!w.pic && !w.img) bad(`"${w.id}"에 그림(pic 또는 img)이 없어요`);
    if (!Array.isArray(w.accept)) w.accept = [w.en];
    if (!w.ko) w.ko = '';
    ids.add(w.id); return true;
  });
  const learned = new Set();
  unit.lessons = unit.lessons.filter(l => {
    const refs = [...(l.new || []), ...(l.review || [])];
    const missing = refs.filter(id => !ids.has(id));
    if (!l.id) { bad('레슨에 id가 없어요'); return false; }
    if (missing.length) { bad(`레슨 "${l.id}"에 없는 단어: ${missing.join(', ')} (이 레슨은 빼고 열어요)`); return false; }
    if (refs.length < 3) { bad(`레슨 "${l.id}"는 단어가 3개 이상이어야 해요 (이 레슨은 빼고 열어요)`); return false; }
    (l.review || []).forEach(id => { if (!learned.has(id)) bad(`레슨 "${l.id}" 복습 단어 "${id}"를 앞 레슨에서 아직 안 배웠어요`); });
    l.new = l.new || []; l.review = l.review || [];
    l.new.forEach(id => learned.add(id));
    return true;
  });
  if (!C.levels[level]) C.levels[level] = { level, title: C.levelTitles[level] || `레벨 ${level}`, units: [] };
  C.levels[level].units.push(unit);
};

// 단원 파일을 목록 순서대로 불러옴(쉼표 빠짐 같은 실수는 「내용 확인」에 적힘)
addEventListener('error', e => { if (/\/content\//.test(e.filename || '')) Tok.content.problems.push(`${(e.filename || '').split('/content/')[1].split('?')[0]} ${e.lineno}번째 줄: ${e.message}`); });
Tok.content.ready = (async () => {
  for (const f of Tok.content.files) {
    await new Promise(res => {
      const s = document.createElement('script');
      s.src = 'content/' + f + '?v=' + Tok.config.version;
      s.onload = res;
      s.onerror = () => { Tok.content.problems.push(`파일을 못 찾았어요: content/${f}`); res(); };
      document.head.appendChild(s);
    });
  }
  // (선택) 미리 만든 단어 소리 파일 목록. 없으면 기기 목소리로 읽어요(README 「자연스러운 목소리」).
  await new Promise(res => {
    const s = document.createElement('script');
    s.src = 'audio/list.js?v=' + Tok.config.version; s.onload = res; s.onerror = res;
    document.head.appendChild(s);
  });
})();
