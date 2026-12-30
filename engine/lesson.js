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
    const N = lesson.new, R = shuffle(lesson.review.slice(), rnd);
    // 단원 종류(kind)마다 낼 수 있는 문제들. 새로 할 때마다 종류·순서·단어를 섞음
    const T = L.types({ unit, lesson, opts, rnd });
    const kinds = { phonics: ['letter', 'letter', 'pick', 'word', 'mean', 'ox'], read: ['read', 'spell', 'spell', 'word', 'mean', 'ox', 'pick'], sentence: ['build', 'build', 'fill', 'pick', 'read', 'mean', 'ox'] }[unit.kind]
      || ['pick', 'pick', 'word', 'mean', 'ox', 'read', 'letter'];
    // 이 단어로 낼 수 있는 문제 중, 바로 앞 문제와 다르고 이번 레슨에 가장 적게 나온 종류를 고름
    const kindOf = k => ({ spell: 'build', mean: 'word' }[k] || k);
    const used = {}; let prev = '';
    const ask = id => {
      const can = shuffle(kinds.slice(), rnd).map(k => ({ k, make: T[k] })).filter(x => kindOf(x.k) !== prev && T.ok(x.k, id));
      const share = k => (used[k] || 0) / kinds.filter(x => x === k).length;
      can.sort((x, y) => share(x.k) - share(y.k));
      const c = can[0] || { k: 'pick', make: T.pick };
      used[c.k] = (used[c.k] || 0) + 1; prev = kindOf(c.k);
      return c.make(id);
    };
    const news = shuffle(N.slice(), rnd);
    const olds = R.filter(id => !N.includes(id));
    while (news.length < 4 && olds.length) news.push(olds.shift());
    const [a, b, c, d] = news;
    const match = { type: 'match', wordIds: shuffle([a, b, c, d], rnd), letters: unit.kind === 'phonics' };
    // 말한 단어를 바로 묻지 않고 한 단어 건너서 물음
    const steps = [say(a), say(b), ask(a), say(c), ask(b), say(d), ask(c)];
    const tail = [match, ask(d)];
    if (lesson.trace) tail.push({ type: 'trace', letter: lesson.trace });
    if (rnd() < .5) tail.reverse();
    steps.push(...tail);
    // 복습: 앞 레슨 단어가 있으면 그것으로, 없으면 이번 단어로
    const back = [...olds, ...shuffle(news.slice(), rnd)];
    prev = steps.at(-1).type;
    steps.push(ask(back[0]));
    if (olds.length > 1) steps.push(say(olds[1]));
    steps.push(ask(back[1]));
    return { lessonId, level, unitId: unit.id, title: lesson.title, unitTitle: unit.title, steps };
  },

  // 문제 만드는 함수들. ok(종류, 단어) = 그 단어로 낼 수 있는지
  types({ unit, lesson, opts, rnd }) {
    const W = L.word;
    const firstLetter = w => w.letter || w.en[0].toUpperCase();
    const letterPool = unit.kind === 'phonics' ? unit.words.map(w => w.letter) : 'ABCDEFGHJKLMNPRSTW'.split('');
    const T = {
      ok(k, id) {
        const w = W(id);
        if (k === 'letter') return unit.kind === 'phonics' || !/^(o|e|i|u|a|wh|sh|ch|th|kn|g[ei])/.test(w.en);   // 소리와 글자가 헷갈리는 말은 빼기
        if (k === 'build') return (w.tokens || []).length > 1;
        if (k === 'fill') return !!w.blank;
        return true;
      },
      pick: id => ({ type: 'pick', wordId: id, opts: opts(id) }),
      read: id => ({ type: 'read', wordId: id, opts: opts(id) }),
      word: id => ({ type: 'word', wordId: id, opts: opts(id) }),
      mean: id => ({ type: 'word', mean: true, wordId: id, opts: opts(id) }),   // 한국어 뜻을 보고 영어 단어 고르기
      ox: id => ({ type: 'ox', wordId: id, shownId: rnd() < .5 ? id : opts(id).find(x => x !== id) }),
      letter(id) {
        const w = W(id), l = firstLetter(w);
        // 소리가 비슷한 글자(B와 V 등)는 보기에 같이 넣지 않음
        const alike = Tok.content.alikeSounds.filter(g => g.includes(l)).flat();
        const others = shuffle(letterPool.filter(x => x !== l && !alike.includes(x)), rnd).slice(0, 2);
        return { type: 'letter', wordId: id, word: w.en, pic: w.pic, img: w.img, answer: l, end: !!w.end, opts: shuffle([l, ...others], rnd) };
      },
      spell(id) {
        const w = W(id), tokens = w.en.split('');
        const extra = shuffle('abdeghilmnopstu'.split('').filter(x => !tokens.includes(x)), rnd).slice(0, 1);
        return { type: 'build', wordId: id, sample: { id, sentence: w.en, ko: w.ko, pic: w.pic, img: w.img, tokens, extra, spell: true } };
      },
      build(id) { const w = W(id); return { type: 'build', wordId: id, sample: { id, sentence: w.en, ko: w.ko, pic: w.pic, img: w.img, tokens: w.tokens, extra: w.extra } }; },
      fill(id) {
        const last = x => W(x).tokens.at(-1), group = unit.lessons.find(l => l.new.includes(id)).new;
        return { type: 'fill', wordId: id, answer: last(id), opts: shuffle([last(id), ...shuffle(group.filter(x => x !== id), rnd).slice(0, 2).map(last)], rnd) };
      }
    };
    return T;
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
