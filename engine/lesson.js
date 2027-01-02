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

  // 이 단어가 나오는 레슨 id들
  lessonsOf(id) {
    const out = [];
    for (const lv of Object.values(C().levels)) for (const u of lv.units) for (const l of u.lessons) if (l.new.includes(id) || l.review.includes(id)) out.push(l.id);
    return out;
  },
  // 다음 레슨에 다시 낼 단어
  due(state) { return Tok.engine.progress.dueWords(state, Tok.config, L.lessonsOf); },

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
  // state를 주면 틀렸거나 오래 안 본 단어를 복습 자리에 넣음(다른 단원·레벨의 단어도 됨)
  build(lessonId, rnd = Math.random, state = null) {
    const found = L.findLesson(lessonId); if (!found) return null;
    const { lesson, unit, level } = found;
    const idx = unit.lessons.indexOf(lesson);
    // 그림 고르기 보기 후보: 이번 단원에서 지금까지 나온 단어
    const learned = Array.from(new Set(unit.lessons.slice(0, idx + 1).flatMap(l => [...l.new, ...l.review])));
    const pool = learned.length >= 3 ? learned : unit.words.map(w => w.id);
    const opts = (ans, n = 3) => shuffle([ans, ...shuffle(pool.filter(id => id !== ans), rnd).slice(0, n - 1)], rnd);   // 그림 고르기는 4장(n=4), 글자 보기는 3개
    const say = id => ({ type: 'say', wordId: id, isNew: lesson.new.includes(id) });
    const N = lesson.new, due = state ? L.due(state) : [];
    const rank = id => { const i = due.findIndex(d => d.id === id); return i < 0 ? 1e9 : i; };
    const R = shuffle(lesson.review.slice(), rnd).sort((x, y) => rank(x) - rank(y));   // 복습 단어도 급한 것 먼저
    // 단원 종류(kind)마다 낼 수 있는 문제들. 새로 할 때마다 종류·순서·단어를 섞음
    const T = L.types({ unit, lesson, opts, rnd });
    const KINDS = { phonics: ['letter', 'letter', 'pick', 'word', 'mean', 'ox'], read: ['read', 'spell', 'spell', 'word', 'mean', 'ox', 'pick'], sentence: ['build', 'build', 'fill', 'pick', 'read', 'mean', 'ox'], story: ['pick', 'pick', 'ox'] };   // story: 글을 못 읽어도 되는 문제만
    const kindsFor = u => KINDS[u.kind] || ['pick', 'pick', 'word', 'mean', 'ox', 'read', 'letter'];
    const here = { T, kinds: kindsFor(unit) };
    // 다른 단원의 단어는 그 단원의 문제 종류와 보기로 냄
    const placeOf = id => {
      if (unit.words.some(w => w.id === id)) return here;
      const f = L.findLesson(L.lessonsOf(id)[0]), u = f.unit;
      const seen = Array.from(new Set(u.lessons.slice(0, u.lessons.indexOf(f.lesson) + 1).flatMap(l => [...l.new, ...l.review])));
      const from = seen.length >= 3 ? seen : u.words.map(w => w.id);
      const o = (ans, n = 3) => shuffle([ans, ...shuffle(from.filter(x => x !== ans), rnd).slice(0, n - 1)], rnd);
      return { T: L.types({ unit: u, lesson: f.lesson, opts: o, rnd }), kinds: kindsFor(u) };
    };
    // 이 단어로 낼 수 있는 문제 중, 바로 앞 문제와 다르고 이번 레슨에 가장 적게 나온 종류를 고름
    const kindOf = k => ({ spell: 'build', mean: 'word' }[k] || k);
    const used = {}; let prev = '';
    const ask = id => {
      const { T, kinds } = placeOf(id);
      const can = shuffle(kinds.slice(), rnd).map(k => ({ k, make: T[k] })).filter(x => kindOf(x.k) !== prev && T.ok(x.k, id));
      const share = k => (used[k] || 0) / kinds.filter(x => x === k).length;
      can.sort((x, y) => share(x.k) - share(y.k));
      const c = can[0] || { k: 'pick', make: T.pick };
      used[c.k] = (used[c.k] || 0) + 1; prev = kindOf(c.k);
      return c.make(id);
    };
    const story = unit.kind === 'story';   // 이야기: 문장 순서를 지키고, 처음에 이야기 듣기·끝에 같이 말하기
    const news = story ? N.slice() : shuffle(N.slice(), rnd);
    const olds = R.filter(id => !N.includes(id));
    while (news.length < 4 && olds.length) news.push(olds.shift());
    const [a, b, c, d] = news;
    // 짝 맞추기: 레벨 2 글자(phonics)·읽기(read)는 글자로, 나머지는 🔊 소리 카드와 그림으로(글을 못 읽어도 됨)
    const match = { type: 'match', wordIds: shuffle([a, b, c, d], rnd), letters: unit.kind === 'phonics', sound: !['phonics', 'read'].includes(unit.kind) };
    // 말한 단어를 바로 묻지 않고 한 단어 건너서 물음
    const steps = [say(a), say(b), ask(a), say(c), ask(b), say(d)];
    if (story) {
      // 이야기: 듣기 → 따라 말하기·고르기 → 소리 짝 → 그림 순서 → 낱말 블록
      steps.unshift({ type: 'story', wordIds: N.slice() });
      steps.push({ ...match, wordIds: shuffle(N.slice(), rnd) }, { type: 'order', wordIds: N.slice() });
      const canBlock = N.filter(id => T.ok('blocks', id));
      if (canBlock.length) steps.push(T.blocks(pick1(canBlock, rnd)));
    } else {
      steps.push(ask(c));
      const tail = [match, ask(d)];
      if (lesson.trace) tail.push({ type: 'trace', letter: lesson.trace });
      if (rnd() < .5) tail.reverse();
      steps.push(...tail);
    }
    // 복습: 다시 낼 단어 → 앞 레슨 단어 → 이번 단어 순서로 채움
    const again = due.filter(d => !news.includes(d.id)).slice(0, Tok.config.review.perLesson);
    const back = [...new Set([...again.map(d => d.id), ...olds, ...shuffle(news.slice(), rnd)])];
    prev = steps.at(-1).type;
    if (story) {
      // 앞에서 본 문장은 그림만 보고 먼저 말하기 → 빠진 장면 찾기 → 그림 고르기
      const old = back.find(id => !N.includes(id));
      if (old) steps.push({ ...say(old), recall: true, again: !!again.find(x => x.id === old) });
      const k = Math.floor(rnd() * 4), others = shuffle(unit.words.map(w => w.id).filter(id => !N.includes(id)), rnd).slice(0, 2);
      steps.push({ type: 'gap', wordIds: N.slice(), missing: k, opts: shuffle([N[k], ...others], rnd) });
      prev = 'gap';
      steps.push(ask(back.find(id => id !== old && id !== N[k]) || a));
    } else {
      const slots = again.length > 1 || olds.length > 1 ? 3 : 2;
      back.slice(0, slots).forEach((id, i) => {
        const d = again.find(x => x.id === id);
        // 말하기를 어려워한 단어는 듣고 따라 말하기로, 앞에서 배운 단어는 그림만 보고 먼저 말하기로, 나머지는 고르기로. 말하기가 잇달아 나오지 않게
        if (prev !== 'say' && (d ? d.say : i === 1 && slots === 3)) {
          steps.push({ ...say(id), again: !!d, recall: !d && !news.includes(id) && !unit.kind }); prev = 'say';
        } else steps.push(ask(id));
      });
    }
    // 도전!: 점수에 들어가는 마지막 2문제에 표시(그림 고르기는 4장)
    const SCORED = ['pick', 'ox', 'word', 'read', 'letter', 'fill', 'build', 'gap', 'order'];
    let dare = 0;
    for (let i = steps.length - 1; i >= 0 && dare < 2; i--) if (SCORED.includes(steps[i].type) && steps[i].type !== 'order') { steps[i].challenge = true; dare++; }
    if (story) steps.push({ type: 'story', wordIds: N.slice(), along: true });
    return { again: again.map(d => d.id), lessonId, level, unitId: unit.id, title: lesson.title, unitTitle: unit.title, steps };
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
        if (k === 'blocks') { const n = L.words(w.en).length; return n >= 2 && n <= 5; }
        return true;
      },
      pick: id => ({ type: 'pick', wordId: id, opts: opts(id, 4) }),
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
      // 낱말 블록(레벨 4): 블록을 누르면 그 낱말 소리가 남. 글을 못 읽어도 소리로 순서를 맞춤
      blocks(id) {
        const w = W(id), tokens = L.words(w.en);
        const have = tokens.map(t => t.toLowerCase());
        const spare = [...new Set(unit.words.flatMap(x => L.words(x.en)).map(t => t.toLowerCase()))].filter(t => !have.includes(t) && t !== 'a');
        return { type: 'build', wordId: id, sample: { id, sentence: w.en, ko: w.ko, pic: w.pic, img: w.img, scene: w.scene, tokens, extra: shuffle(spare, rnd).slice(0, 1), sound: true } };
      },
      build(id) { const w = W(id); return { type: 'build', wordId: id, sample: { id, sentence: w.en, ko: w.ko, pic: w.pic, img: w.img, tokens: w.tokens, extra: w.extra } }; },
      fill(id) {
        const last = x => W(x).tokens.at(-1), group = unit.lessons.find(l => l.new.includes(id)).new;
        return { type: 'fill', wordId: id, answer: last(id), opts: shuffle([last(id), ...shuffle(group.filter(x => x !== id), rnd).slice(0, 2).map(last)], rnd) };
      }
    };
    return T;
  },

  // 문장을 낱말로 나눔(문장 부호 빼기): "Jump, cat, jump!" → Jump cat jump
  words: en => String(en).replace(/[^A-Za-z' ]+/g, ' ').trim().split(/\s+/).filter(Boolean),
  // 낱말 블록 소리: 관사 a는 알파벳 「에이」 소리와 따로(audio/a-word.mp3, 목록 글자 "a.")
  tokenSound: t => t.toLowerCase() === 'a' ? 'a.' : t,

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
    const target = word.en.toLowerCase().replace(/[^a-z']/g, '');   // 'ice cream'처럼 띄어 쓴 말은 붙이고, 문장 부호는 빼고 비교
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
