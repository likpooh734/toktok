// 진도·보상 규칙 (화면 없이 상태만 바꾸는 순수 로직). 네이티브 앱에서도 그대로 옮겨 쓸 수 있습니다.
window.Tok = window.Tok || {};
Tok.engine = Tok.engine || {};
{
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function addDays(key, n) {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + n));
}

function setting(state, cfg, path) {
  // 어른 화면에서 바꾼 값 → 없으면 설정 파일 값
  const s = state.settings || {};
  if (path in s) return s[path];
  const [a, b] = path.split('.');
  return cfg[a]?.[b];
}

function today(state, now = new Date()) {
  const k = dayKey(now);
  if (!state.days[k]) state.days[k] = { seconds: 0, lessons: 0, food: 0, correct: 0, total: 0 };
  return state.days[k];
}

function limitSeconds(state, cfg) { return Math.round((setting(state, cfg, 'daily.limitMinutes') || 10) * 60); }

const P = {
  dayKey, addDays, setting,
  today,

  addSeconds(state, n, now) { today(state, now).seconds += n; },

  remainingSeconds(state, cfg, now) {
    return Math.max(0, limitSeconds(state, cfg) - (state.days[dayKey(now)]?.seconds || 0));
  },

  // 보이는 연속 출석 수: 어제나 오늘 출석했으면 이어지고, 아니면 0
  streakNow(state, now = new Date()) {
    const st = state.streak; const t = dayKey(now);
    if (st.lastDay === t || st.lastDay === addDays(t, -1)) return st.current;
    return 0;
  },
  attendedToday(state, now) { return state.streak.lastDay === dayKey(now); },

  stage(food, cfg) {
    const g = cfg.character.growAt; let s = 1;   // 1 = 아기(알에서 깨어난 뒤)
    for (const n of g) if (food >= n) s++;
    return Math.min(s, 3); // 1 ~ 3 (0 = 잠든 모습은 첫 실행 화면에서만)
  },
  // 다음 단계까지 남은 먹이
  toNextStage(food, cfg) {
    const next = cfg.character.growAt.find(n => food < n);
    return next == null ? null : next - food;
  },

  unlockedOutfits(state, cfg) {
    return cfg.character.outfits.filter(o => o.unlock.type === 'start' || (o.unlock.type === 'streak' && state.streak.best >= o.unlock.days)).map(o => o.id);
  },

  // 레슨을 끝냈을 때 한 번 부름. 결과(먹이·성장·출석·새 옷)를 돌려줌.
  completeLesson(state, cfg, r, now = new Date()) {
    const d = today(state, now);
    const t = dayKey(now);
    const out = { food: 0, grew: null, streakLit: false, streak: P.streakNow(state, now), newOutfits: [], goalHit: null };

    d.lessons++; d.correct += r.correct; d.total += r.total;
    const rec = state.lessons[r.lessonId] || { count: 0, bestAcc: 0, lastAt: 0 };
    rec.count++; rec.lastAt = now.getTime(); rec.bestAcc = Math.max(rec.bestAcc, r.total ? r.correct / r.total : 1);
    state.lessons[r.lessonId] = rec;

    // 먹이: 레슨을 시작할 때 오늘 시간이 남아 있었을 때만
    if (r.startedWithTime) {
      const before = P.stage(state.character.food, cfg);
      state.character.food++; d.food++; out.food = 1;
      const after = P.stage(state.character.food, cfg);
      if (after > before) out.grew = { from: before, to: after };
    }

    // 연속 출석
    const rule = setting(state, cfg, 'streak.rule');
    const qualifies = rule === 'minutes' ? d.seconds >= (cfg.streak.minMinutes * 60) : d.lessons >= cfg.streak.minLessons;
    if (qualifies && state.streak.lastDay !== t) {
      const prevBestOutfits = P.unlockedOutfits(state, cfg);
      const cont = state.streak.lastDay === addDays(t, -1);
      state.streak.current = cont ? state.streak.current + 1 : 1;
      state.streak.lastDay = t;
      state.streak.best = Math.max(state.streak.best, state.streak.current);
      out.streakLit = true;
      if (cfg.streak.goals.includes(state.streak.current) && !state.streak.goalsHit.includes(state.streak.current)) {
        state.streak.goalsHit.push(state.streak.current); out.goalHit = state.streak.current;
      }
      const nowOutfits = P.unlockedOutfits(state, cfg);
      out.newOutfits = nowOutfits.filter(id => !prevBestOutfits.includes(id));
      state.character.outfits = Array.from(new Set([...state.character.outfits, ...nowOutfits]));
    }
    out.streak = P.streakNow(state, now);

    state.history.push({ day: t, at: now.getTime(), lessonId: r.lessonId, level: r.level, correct: r.correct, total: r.total,
      seconds: r.seconds, food: out.food, say: r.say || null });
    return out;
  },

  // 다음 목표(3·7·14일)
  nextGoal(state, cfg, now) {
    const cur = P.streakNow(state, now);
    return cfg.streak.goals.find(g => g > cur) ?? null;
  },

  // 레벨 조절 제안. 정답률은 말하기를 뺀 문제로 계산(음성 인식 오류가 레벨을 내리지 않게).
  updateSuggestion(state, cfg, levelLessonIds, maxLevel) {
    const lv = state.profile.level;
    const recent = state.history.filter(h => h.level === lv && h.total > 0);
    const acc = arr => arr.reduce((a, h) => a + h.correct, 0) / Math.max(1, arr.reduce((a, h) => a + h.total, 0));
    const ls = cfg.levelSuggest;
    const allDone = levelLessonIds.every(id => state.lessons[id]?.count);
    const open = state.suggestion?.status === 'open';
    const keptRecently = state.suggestion?.status === 'kept' && Date.now() - state.suggestion.at < 3 * 864e5;
    if (open || keptRecently) return state.suggestion;
    if (recent.length >= ls.upLessons && allDone && acc(recent.slice(-ls.upLessons)) >= ls.upAccuracy && lv < 3) {
      state.suggestion = { kind: 'up', from: lv, to: lv + 1, at: Date.now(), status: 'open', ready: lv + 1 <= maxLevel };
    } else if (recent.length >= ls.downLessons && acc(recent.slice(-ls.downLessons)) < ls.downAccuracy && lv > 1) {
      state.suggestion = { kind: 'down', from: lv, to: lv - 1, at: Date.now(), status: 'open', ready: true };
    }
    return state.suggestion;
  },

  // 레벨 찾기 점수 → 추천 레벨
  placementLevel(results) {
    // results: [{level, ok}]
    const okAt = l => results.filter(r => r.level === l && r.ok).length;
    if (okAt(1) >= 2 && okAt(2) >= 2 && okAt(3) >= 1) return 3;
    if (okAt(1) >= 2 && okAt(2) >= 1) return 2;
    return 1;
  },

  // run = 이번 레슨을 시작한 시각(같은 레슨 안인지 구분하는 데 씀)
  wordStat(state, id, kind, ok, run = 0, now = Date.now()) {
    const owe = P.oweOf(state.words[id]);
    const w = state.words[id] || (state.words[id] = { sayTry: 0, sayOk: 0, pickTry: 0, pickOk: 0 });
    if (kind === 'say') { w.sayTry++; if (ok) w.sayOk++; }
    else { w.pickTry++; if (ok) w.pickOk++; }
    // 다시 낼 단어: 고르기를 틀리면 2번, 말하기를 못 알아들으면 1번 더 맞힐 때까지 다음 레슨들에 다시 나옴.
    // 같은 레슨에서 바로 맞힌 것은 세지 않음
    w.last = now; w.owe = owe;
    if (!ok) { w.owe = Math.max(owe, kind === 'say' ? 1 : 2); w.missSay = kind === 'say' && owe < 2; w.oweRun = run; }
    else if (owe && w.oweRun !== run) { w.owe = owe - 1; w.oweRun = run; }
  },
  // 앞으로 더 맞혀야 하는 횟수. 이 기능이 생기기 전 기록은 자주 틀렸으면 1번으로 봄
  oweOf(w) {
    if (!w) return 0;
    if (w.owe != null) return w.owe;
    return w.pickTry >= 2 && w.pickOk / w.pickTry < .7 ? 1 : 0;
  },

  // 다시 낼 단어 id들(급한 순서): 틀린 단어 먼저, 그다음 오래 안 본 단어
  dueWords(state, cfg, lessonsOf, now = Date.now()) {
    const out = [];
    for (const [id, w] of Object.entries(state.words)) {
      const where = lessonsOf(id); if (!where.length) continue;   // 내용에서 빠진 단어
      const last = w.last || Math.max(0, ...where.map(l => state.lessons[l]?.lastAt || 0));
      const days = last ? (now - last) / 864e5 : 0, owe = P.oweOf(w);
      const rest = w.pickOk >= 5 ? cfg.review.staleDaysKnown : cfg.review.staleDays;   // 여러 번 맞힌 단어는 더 있다가
      if (owe) out.push({ id, score: 1000 * owe + days, miss: true, say: !!w.missSay });
      else if (days >= rest) out.push({ id, score: days, miss: false, say: false });
    }
    return out.sort((a, b) => b.score - a.score);
  }
};
Tok.engine.progress = P;
}
