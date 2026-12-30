// 레슨 만들기와 채점 (화면 없음). 레슨 데이터(content)를 받아 문제 순서(steps)를 만듭니다.
window.Tok = window.Tok || {};
Tok.engine = Tok.engine || {};
{
function shuffle(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const pick1 = (a, rnd = Math.random) => a[Math.floor(rnd() * a.length)];

const C = () => Tok.content;

const L = {
  shuffle,
  maxLevel() { return Math.max(1, ...Object.keys(C().levels).filter(k => C().levels[k].units.length).map(Number)); },
  level(n) { return C().levels[n] || null; },
  units(n) { return L.level(n)?.units || []; },
  allLessons(n) { return L.units(n).flatMap(u => u.lessons.map(l => ({ ...l, unitId: u.id, unitTitle: u.title }))); },
  findLesson(id) {
    for (const lv of Object.values(C().levels)) for (const u of lv.units) {
      const l = u.lessons.find(x => x.id === id); if (l) return { lesson: l, unit: u, level: lv.level };
    }
    return null;
  },
  word(id) {
    for (const lv of Object.values(C().levels)) for (const u of lv.units) { const w = u.words.find(x => x.id === id); if (w) return w; }
    return null;
  },

  // 다음에 할 레슨: 아직 안 한 첫 레슨 → 다 했으면 정답률 낮고 오래된 레슨 복습
  nextLesson(state) {
    const lv = Math.min(state.profile.level, L.maxLevel());
    const all = L.allLessons(lv);
    if (!all.length) return null;
    const fresh = all.find(l => !state.lessons[l.id]?.count);
    if (fresh) return fresh.id;
    return all.slice().sort((a, b) => {
      const ra = state.lessons[a.id], rb = state.lessons[b.id];
      return (ra.bestAcc - rb.bestAcc) || (ra.lastAt - rb.lastAt);
    })[0].id;
  },

  // 문제 순서 만들기. 문제 10~12개, 약 4분.
  build(lessonId, rnd = Math.random) {
    const found = L.findLesson(lessonId); if (!found) return null;
    const { lesson, unit, level } = found;
    const idx = unit.lessons.indexOf(lesson);
    // 그림 고르기 보기 후보: 이번 단원에서 지금까지 나온 단어
    const learned = Array.from(new Set(unit.lessons.slice(0, idx + 1).flatMap(l => [...l.new, ...l.review])));
    const pool = learned.length >= 3 ? learned : unit.words.map(w => w.id);
    const opts = ans => shuffle([ans, ...shuffle(pool.filter(id => id !== ans), rnd).slice(0, 2)], rnd);
    const say = id => ({ type: 'say', wordId: id, isNew: lesson.new.includes(id) });
    const pick = id => ({ type: 'pick', wordId: id, opts: opts(id) });
    const N = lesson.new, R = shuffle(lesson.review.slice(), rnd);
    let steps;
    if (L.builders[unit.kind]) {
      steps = L.builders[unit.kind]({ N, R, lesson, unit, pool, say, pick, rnd });
    } else if (N.length >= 4) {
      const [a, b, c, d] = N;
      steps = [say(a), say(b), pick(rnd() < .5 ? a : b), say(c), pick(c), say(d), pick(b), { type: 'match', wordIds: shuffle([a, b, c, d], rnd) }];
      if (lesson.trace) steps.push({ type: 'trace', letter: lesson.trace });
      steps.push(pick(d));
      R.slice(0, 2).forEach((r, i) => steps.push(i === 0 ? say(r) : pick(r)));
      if (R.length < 2) steps.push(pick(pick1([a, c], rnd)));
    } else {
      // 새 단어가 4개보다 적은 레슨(복습 포함): 새 단어를 먼저 말하고, 나머지는 돌아가며 출제
      const r = shuffle(N.slice(), rnd).concat(R.filter(id => !N.includes(id)));
      const at = k => r[k % r.length];
      steps = [say(at(0)), say(at(1)), pick(at(0)), say(at(2)), pick(at(1))];
      if (r.length >= 3) steps.push({ type: 'match', wordIds: r.slice(0, 4) });
      if (lesson.trace) steps.push({ type: 'trace', letter: lesson.trace });
      steps.push(pick(at(2)), say(at(3)), pick(at(3)), pick(at(4)));
    }
    return { lessonId, level, unitId: unit.id, title: lesson.title, unitTitle: unit.title, steps };
  },

  // 레벨 2·3 단원 종류(kind)별 문제 순서. 모두 11~12개
  builders: {
    // 글자 소리: 단어를 말하고, 그 단어의 처음 소리 글자를 고름
    phonics({ N, R, lesson, unit, say, pick, rnd }) {
      const r = [...N, ...R.filter(id => !N.includes(id))];
      const [a, b, c, d] = r;
      const all = unit.words.map(w => w.letter);
      const letter = id => {
        const w = L.word(id);
        // 소리가 비슷한 글자(B와 V 등)는 보기에 같이 넣지 않음
        const alike = Tok.content.alikeSounds.filter(g => g.includes(w.letter)).flat();
        const others = shuffle(all.filter(l => l !== w.letter && !alike.includes(l)), rnd).slice(0, 2);
        return { type: 'letter', wordId: id, word: w.en, pic: w.pic, img: w.img, answer: w.letter, end: !!w.end, opts: shuffle([w.letter, ...others], rnd) };
      };
      return [say(a), letter(a), say(b), letter(b), say(c), letter(c), pick(b), say(d), letter(d),
        { type: 'match', wordIds: shuffle([a, b, c, d], rnd), letters: true }, { type: 'trace', letter: lesson.trace }, r[4] ? letter(r[4]) : pick(a)];
    },
    // 짧은 단어 읽기: 글자를 보고 그림 고르기, 소리를 듣고 글자 블록 맞추기
    read({ N, R, unit, say, pick, rnd }) {
      const [a, b, c, d] = N;
      const read = id => ({ ...pick(id), type: 'read' });
      const spell = id => {
        const w = L.word(id), tokens = w.en.split('');
        const extra = shuffle('abdeghilmnopstu'.split('').filter(x => !tokens.includes(x)), rnd).slice(0, 1);
        return { type: 'build', wordId: id, sample: { sentence: w.en, ko: w.ko, pic: w.pic, tokens, extra, spell: true } };
      };
      return [say(a), read(a), say(b), read(b), spell(a), say(c), read(c), say(d), spell(c), { type: 'match', wordIds: shuffle([a, b, c, d], rnd) }, spell(d), read(R[0] || b)];
    },
    // 생활 문장: 따라 말하기, 블록으로 만들기, 빈칸 고르기
    sentence({ N, R, unit, say, pick, rnd }) {
      const [a, b, c, d] = N;
      const build = id => { const w = L.word(id); return w.tokens.length < 2 ? pick(id) : { type: 'build', wordId: id, sample: { sentence: w.en, ko: w.ko, pic: w.pic, tokens: w.tokens, extra: w.extra } }; };
      const fill = id => {
        const w = L.word(id); if (!w.blank) return pick(id);
        const last = x => L.word(x).tokens.at(-1);
        return { type: 'fill', wordId: id, answer: last(id), opts: shuffle([last(id), ...shuffle(N.filter(x => x !== id), rnd).slice(0, 2).map(last)], rnd) };
      };
      return [say(a), pick(a), say(b), build(b), say(c), fill(c), say(d), build(d), { type: 'match', wordIds: shuffle([a, b, c, d], rnd) }, fill(a), R[0] ? say(R[0]) : pick(c)];
    }
  },

  // ---------- 너그러운 말하기 채점 ----------
  lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  },
  // 음성 인식이 숫자를 「1」처럼 숫자로 돌려줄 때 영어 단어로 바꿈
  numWords(t) {
    const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
    return t.replace(/\d+/g, d => W[+d] ? ' ' + W[+d] + ' ' : ' ');
  },
  isMatch(word, heard) {
    const target = word.en.toLowerCase().replace(/\s+/g, '');   // 'ice cream'처럼 띄어 쓴 말도 붙여서 비교
    const tol = target.length <= 4 ? 1 : target.length <= 10 ? 2 : Math.floor(target.length * .3);   // 문장은 더 너그럽게
    const okList = (word.accept || [target]).map(s => s.toLowerCase().replace(/\s+/g, ''));
    for (const h of heard) {
      const clean = L.numWords(String(h).toLowerCase()).replace(/[^a-z\s']/g, ' ').trim();
      if (!clean) continue;
      const toks = [clean.replace(/\s+/g, ''), ...clean.split(/\s+/)];
      for (const t of toks) {
        if (okList.includes(t)) return true;
        if (L.lev(t, target) <= tol) return true;
      }
    }
    return false;
  }
};
Tok.engine.lesson = L;
}
