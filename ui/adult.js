// 어른 화면(덧셈 잠금): 학습 기록, 어려워한 단어, 레벨 제안 확인·변경, 설정, 문제 유형 미리보기, 음성 인식 기록
window.Tok = window.Tok || {};
Tok.ui = Tok.ui || {};
{
const D = Tok.ui.dom, { esc, $, $$ } = D;
const P = () => Tok.engine.progress;
const LS = () => Tok.engine.lesson;

Tok.ui.lock = function (app) {
  const a = 3 + Math.floor(Math.random() * 7), b = 4 + Math.floor(Math.random() * 6);
  app.innerHTML = `<div class="adult lock">
    <h2>어른 확인</h2><p>아래 덧셈의 답을 넣어 주세요.</p>
    <div class="qq">${a} + ${b} = ?</div>
    <input type="number" inputmode="numeric" id="ans" aria-label="답">
    <div class="row"><button id="ok">확인</button><button class="ghost" id="back">돌아가기</button></div>
    <div id="msg" class="msg"></div></div>`;
  const ans = $(app, '#ans');
  const check = () => { if (+ans.value === a + b) Tok.go('adultOpen'); else { $(app, '#msg').textContent = '다시 계산해 주세요.'; ans.value = ''; } };
  $(app, '#ok').onclick = check;
  ans.onkeydown = e => { if (e.key === 'Enter') check(); };
  $(app, '#back').onclick = () => Tok.go('home');
};

const opt = (v, cur, label) => `<option value="${esc(v)}" ${String(cur) === String(v) ? 'selected' : ''}>${esc(label)}</option>`;

Tok.ui.adult = function (app) {
  const st = Tok.state, cfg = Tok.config, S = path => P().setting(st, cfg, path);
  const days = Object.keys(st.days).sort().reverse().slice(0, 14);
  const pct = (n, d) => d ? Math.round(n / d * 100) + '%' : '-';
  const words = Object.entries(st.words).map(([id, w]) => ({ id, w, word: LS().word(id),
    pickRate: w.pickTry ? w.pickOk / w.pickTry : null, sayRate: w.sayTry ? w.sayOk / w.sayTry : null })).filter(x => x.word);
  const hard = words.filter(x => (x.w.pickTry >= 2 && x.pickRate < .7) || (x.w.sayTry >= 2 && x.sayRate < .5))
    .sort((a, b) => ((a.pickRate ?? 1) + (a.sayRate ?? 1)) - ((b.pickRate ?? 1) + (b.sayRate ?? 1))).slice(0, 12);
  const good = words.filter(x => x.w.pickTry >= 2 && x.pickRate >= .9).slice(0, 20);
  const sg = st.suggestion;
  const max = LS().maxLevel();
  const log = Tok.speechLog;
  const says = log.filter(l => !/준비/.test(l.word));
  const allLessons = LS().allLessons(st.profile.level);

  app.innerHTML = `<div class="adult">
    <div class="row head"><h2>어른 화면</h2><button class="ghost" data-act="close">닫기</button></div>
    <div class="stats">
      <div><b>${P().streakNow(st)}일</b>연속 출석 (최고 ${st.streak.best}일)</div>
      <div><b>${esc(D.fmtTime(st.days[P().dayKey()]?.seconds || 0))}</b>오늘 학습 시간</div>
      <div><b>${st.history.length}개</b>끝낸 레슨</div>
      <div><b>${D.ic('🍎')} ${st.character.food}</b>${esc(st.character.name)} · ${esc(cfg.character.stageNames[P().stage(st.character.food, cfg)])}</div>
    </div>

    <h3>날짜별 기록</h3>
    <div class="scroll"><table><thead><tr><th>날짜</th><th>학습 시간</th><th>레슨</th><th>고르기 정답률</th><th>먹이</th></tr></thead><tbody>
      ${days.map(k => { const d = st.days[k]; return `<tr><td>${esc(k.slice(5).replace('-', '/'))}</td><td>${esc(D.fmtTime(d.seconds))}</td><td>${d.lessons}</td><td>${pct(d.correct, d.total)}</td><td>${d.food}</td></tr>`; }).join('') || '<tr><td colspan="5">아직 기록이 없어요.</td></tr>'}
    </tbody></table></div>

    <h3>어려워한 단어</h3>
    <div class="wordlist">${hard.map(x => `<span>${D.pic(x.word)} ${esc(x.word.en)} <small>고르기 ${x.w.pickOk}/${x.w.pickTry} · 말하기 ${x.w.sayOk}/${x.w.sayTry}</small></span>`).join('') || '<span class="muted">아직 없어요.</span>'}</div>
    <h3>다시 나올 단어</h3>
    <p class="muted">틀렸거나 며칠 안 본 단어예요. 레슨마다 ${cfg.review.perLesson}개까지 섞여 나와요.</p>
    <div class="wordlist">${LS().due(st).slice(0, 12).map(d => LS().word(d.id)).map(w => `<span>${D.pic(w)} ${esc(w.en)}</span>`).join('') || '<span class="muted">아직 없어요.</span>'}</div>
    <h3>잘 아는 단어</h3>
    <div class="wordlist">${good.map(x => `<span>${D.pic(x.word)} ${esc(x.word.en)}</span>`).join('') || '<span class="muted">아직 없어요.</span>'}</div>

    <h3>레벨</h3>
    <p>지금 레벨 <b>${st.profile.level}</b>${st.profile.placementLevel ? ` · 처음 레벨 찾기 결과 레벨 ${st.profile.placementLevel}` : ''} · 이 레벨 레슨 ${allLessons.filter(l => st.lessons[l.id]?.count).length}/${allLessons.length}개 끝냄</p>
    ${sg?.status === 'open' ? `<div class="sugg"><p>${sg.kind === 'up' ? `최근 정답률이 높아요. 레벨 ${sg.to}로 올려볼까요?` : `최근 많이 어려워해요. 레벨 ${sg.to}로 내려볼까요?`}${sg.ready ? '' : ` (레벨 ${sg.to} 내용은 아직 준비 중이에요)`}</p>
      <div class="row"><button data-act="apply" ${sg.ready ? '' : 'disabled'}>${sg.kind === 'up' ? '올리기' : '내리기'}</button><button class="ghost" data-act="keep">그대로 두기</button></div></div>` : '<p class="muted">레벨 제안 없음</p>'}
    <label>직접 바꾸기 <select data-set="level">${Array.from({ length: Math.max(3, max) }, (_, i) => i + 1).map(l => `<option value="${l}" ${st.profile.level === l ? 'selected' : ''} ${l > max ? 'disabled' : ''}>레벨 ${l}${l > max ? ' (준비 중)' : ''}</option>`).join('')}</select></label>

    <h3>설정</h3>
    <label>하루 학습 시간 <select data-set="daily.limitMinutes">${[5, 10, 15, 20].map(v => opt(v, S('daily.limitMinutes'), v + '분')).join('')}</select></label>
    <label>칭찬 음성 <select data-set="praise.voice">${opt('en', S('praise.voice'), '짧은 영어')}${opt('ko', S('praise.voice'), '한국어')}${opt('off', S('praise.voice'), '끄기')}</select></label>
    <h3>영어 목소리</h3>
    <div class="row"><label>목소리 <select data-voice>${Tok.audio.enVoiceList().map(v => opt(v.id, Tok.audio.currentVoiceId(), v.label)).join('') || '<option>목소리 없음</option>'}</select></label>
      <label>빠르기 <select data-set="speech.rate">${[[0.8, '느리게'], [0.9, '조금 천천히(기본)'], [1, '보통']].map(([v, n]) => opt(v, S('speech.rate'), n)).join('')}</select></label>
      <button data-act="hearVoice">들어 보기</button></div>
    <p class="muted">${Tok.audio.hasSoundFiles() ? `단어 소리 파일 ${Tok.audio.hasSoundFiles()}개를 쓰고 있어요. 파일이 없는 말만 위 목소리로 읽어요.` : '단어 소리 파일이 없어서 기기 목소리로 읽어요.'}
</p>

    <label><input type="checkbox" data-set="speech.record" ${S('speech.record') ? 'checked' : ''}> 못 알아들으면 아이 목소리 녹음 다시 들려주기</label>
    <label>말할 때 듣는 시간 <select data-set="speech.listenMs">${[4000, 6000, 8000].map(v => opt(v, S('speech.listenMs'), v / 1000 + '초')).join('')}</select></label>
    ${Tok.audio.recConflict ? '<div class="row"><span>이 기기는 녹음과 음성 인식을 같이 쓰면 오류가 나서 녹음을 껐어요.</span><button class="ghost" data-act="resetConf">다시 시험</button></div>' : ''}
    <div class="row"><label>아이 이름 <input data-el="child" maxlength="10" autocomplete="off" placeholder="이름" value="${esc(Tok.childName)}"></label><button class="ghost" data-act="saveChild">이름 저장</button><span class="msg" data-el="childMsg"></span></div>
    <p class="muted">아이 이름은 이 아이패드에만 저장되고 인터넷으로 보내지 않아요.</p>
    <div class="row"><label>캐릭터 이름 <input data-el="name" maxlength="${cfg.character.nameMaxLength}" value="${esc(st.character.name)}"></label><button class="ghost" data-act="rename">바꾸기</button></div>

    <h3>문제 유형 미리보기 <small class="muted">(기록·먹이 없음)</small></h3>
    <div class="row">${[['say', '따라 말하기'], ['pick', '그림 고르기'], ['match', '짝 맞추기'], ['word', '단어 고르기'], ['ox', 'O X'], ['trace', '따라 쓰기'], ['build', '문장 만들기(레벨 3)'], ['letter', '첫 글자(레벨 2)'], ['smatch', '소리 짝 맞추기'], ['recall', '그림 보고 말하기'], ['order', '그림 순서(레벨 4)'], ['gap', '빠진 장면(레벨 4)'], ['blocks', '낱말 블록(레벨 4)'], ['l4', '레벨 4 레슨 한 번']].map(([t, n]) => `<button class="ghost" data-prev="${t}">${n}</button>`).join('')}</div>

    <h3>음성 인식 기록 <small class="muted">말하기 ${says.length}번 · 정답 처리 ${pct(says.filter(l => l.ok).length, says.length)} · 첫 시도 정답 ${pct(says.filter(l => l.ok && l.attempt === 1).length, says.filter(l => l.attempt === 1).length)}</small></h3>
    <div class="scroll short"><table><thead><tr><th>시간</th><th>단어</th><th>회</th><th>들린 말</th><th>판정</th><th>오류</th></tr></thead><tbody>
      ${log.slice().reverse().slice(0, 80).map(l => `<tr><td>${esc(l.t)}</td><td>${esc(l.word)}</td><td>${l.attempt}</td><td>${esc(l.heard.join(' / ') || '(없음)')}${l.conf != null ? ' <small>' + l.conf + '</small>' : ''}</td><td class="${l.ok ? 'ok' : 'no'}">${l.ok ? 'O' : 'X'}</td><td>${esc(l.err)}${l.rec ? ' <small>녹음</small>' : ''}</td></tr>`).join('') || '<tr><td colspan="6">아직 기록이 없어요.</td></tr>'}
    </tbody></table></div>
    <div class="row"><button data-act="copy">기록 복사</button><button class="ghost" data-act="clearLog">음성 기록 지우기</button><span class="msg" data-el="msg"></span></div>

    <h3>기기</h3>
    <div class="env">음성 인식: ${Tok.audio.hasRecognition ? '있음' : '없음'} · 녹음: ${window.MediaRecorder ? '있음' : '없음'} · 인터넷: ${navigator.onLine ? '연결' : '끊김'} · 영어 목소리: ${esc(Tok.audio.voices().en)} · 한국어 목소리: ${esc(Tok.audio.voices().ko)} · 소리: ${esc(Tok.audio.routes())} · 홈 화면 앱: ${navigator.standalone ? '예' : '아니오'} · 앱 ${esc(cfg.version)}<br>${esc(navigator.userAgent)}</div>

    <h3>내용 확인 <small class="muted">(단원 ${LS().units(st.profile.level).length}개 · 레슨 ${allLessons.length}개 · 단어 ${LS().units(st.profile.level).reduce((a, u) => a + u.words.length, 0)}개)</small></h3>
    ${Tok.content.problems.length ? `<ul class="problems">${Tok.content.problems.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : '<p class="muted">내용 파일에 문제 없음</p>'}

    <h3>처음부터 다시</h3>
    <p class="muted">캐릭터·출석·기록이 모두 지워지고 첫 실행 화면으로 돌아가요.</p>
    <div class="row"><button class="danger" data-act="reset">모두 지우기</button></div>
  </div>`;

  const msg = $(app, '[data-el=msg]');
  $(app, '[data-act=close]').onclick = () => Tok.go('home');
  $$(app, '[data-set]').forEach(el => el.onchange = () => {
    const k = el.dataset.set;
    if (k === 'level') { st.profile.level = +el.value; if (st.suggestion) st.suggestion.status = 'applied'; }
    else st.settings[k] = el.type === 'checkbox' ? el.checked : (isNaN(+el.value) ? el.value : +el.value);
    Tok.save();
  });
  const vsel = $(app, '[data-voice]');
  if (vsel) vsel.onchange = () => { st.settings['speech.voice'] = vsel.value; Tok.audio.refreshVoices(); Tok.save(); };
  $(app, '[data-act=hearVoice]').onclick = () => { Tok.audio.unlock(); Tok.audio.en('Hello! Cat. Dog. Rabbit. Great job!'); };
  const ap = $(app, '[data-act=apply]'); if (ap) ap.onclick = () => { st.profile.level = sg.to; sg.status = 'applied'; Tok.save(); Tok.go('adultOpen'); };
  const kp = $(app, '[data-act=keep]'); if (kp) kp.onclick = () => { sg.status = 'kept'; sg.at = Date.now(); Tok.save(); Tok.go('adultOpen'); };
  const rc = $(app, '[data-act=resetConf]'); if (rc) rc.onclick = () => { Tok.audio.resetRecConflict(); Tok.go('adultOpen'); };
  const childIn = $(app, '[data-el=child]');
  const saveChild = () => { Tok.setChildName(childIn.value); $(app, '[data-el=childMsg]').textContent = '저장했어요: ' + Tok.appTitle(); };
  $(app, '[data-act=saveChild]').onclick = saveChild;
  childIn.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) saveChild(); };
  $(app, '[data-act=rename]').onclick = () => { const v = $(app, '[data-el=name]').value.trim(); if (v) { st.character.name = v.slice(0, cfg.character.nameMaxLength); Tok.save(); msg.textContent = '이름을 바꿨어요.'; } };
  $$(app, '[data-prev]').forEach(b => b.onclick = () => { Tok.audio.unlock(); Tok.go('preview', { type: b.dataset.prev }); });
  $(app, '[data-act=copy]').onclick = async () => {
    const text = ['톡톡 기록', `레벨 ${st.profile.level}, 끝낸 레슨 ${st.history.length}, 연속 ${P().streakNow(st)}일, 먹이 ${st.character.food}`,
      ...days.map(k => { const d = st.days[k]; return `${k}\t${d.seconds}초\t레슨 ${d.lessons}\t${pct(d.correct, d.total)}`; }),
      '--- 음성 인식', navigator.userAgent,
      ...log.map(l => [l.t, l.word, l.attempt, l.heard.join(' / '), l.conf ?? '', l.ok ? 'O' : 'X', l.err, l.rec ? 'rec' : ''].join('\t'))].join('\n');
    try { await navigator.clipboard.writeText(text); msg.textContent = '복사했어요. 채팅에 붙여 넣어 주세요.'; }
    catch { msg.textContent = '복사가 막혔어요. 화면을 캡처해 주세요.'; }
  };
  let armedLog = false;
  $(app, '[data-act=clearLog]').onclick = e => { if (!armedLog) { armedLog = true; e.target.textContent = '한 번 더 누르면 지워요'; return; } Tok.clearSpeechLog(); Tok.go('adultOpen'); };
  let armed = false;
  $(app, '[data-act=reset]').onclick = e => { if (!armed) { armed = true; e.target.textContent = '한 번 더 누르면 모두 지워요'; return; } Tok.resetAll(); };
};

// 미리보기용 문제 만들기
Tok.ui.previewPlan = function (type) {
  const u = LS().units(1)[0]; const ids = u.words.map(w => w.id);
  const sh = a => LS().shuffle(a.slice());
  const pickStep = () => { const [a, ...r] = sh(ids); return { type: 'pick', wordId: a, opts: sh([a, ...r.slice(0, 3)]) }; };
  // 레벨 4 문제는 레벨 4 두 번째 레슨을 만들어서 그 종류만 꺼냄
  const l4 = () => { const u4 = LS().units(4)[0]; return u4 ? LS().build(u4.lessons[Math.min(1, u4.lessons.length - 1)].id) : { steps: [] }; };
  const of4 = f => l4().steps.filter(f);
  const steps = {
    say: () => sh(ids).slice(0, 2).map(id => ({ type: 'say', wordId: id })),
    pick: () => [pickStep(), pickStep()],
    word: () => { const s = pickStep(), t = pickStep(); return [{ ...s, type: 'word' }, { ...t, type: 'word', mean: true }]; },
    ox: () => { const s = pickStep(), t = pickStep(); return [{ type: 'ox', wordId: s.wordId, shownId: s.wordId }, { type: 'ox', wordId: t.wordId, shownId: t.opts.find(x => x !== t.wordId) }]; },
    match: () => [{ type: 'match', wordIds: sh(ids).slice(0, 4) }],
    trace: () => [{ type: 'trace', letter: 'C' }, { type: 'trace', letter: 'A' }],
    build: () => Tok.content.buildSamples.map(s => ({ type: 'build', sample: s })),
    letter: () => Tok.content.placement.filter(p => p.type === 'letter').map(p => ({ ...p, type: 'letter' })),
    smatch: () => [{ type: 'match', wordIds: sh(ids).slice(0, 4), sound: true }],
    recall: () => sh(ids).slice(0, 2).map(id => ({ type: 'say', wordId: id, recall: true })),
    order: () => of4(s => s.type === 'order'),
    gap: () => of4(s => s.type === 'gap'),
    // a·box·the 소리를 들어 볼 수 있게 정한 문장 2개 + 이번 레슨 것 하나
    blocks: () => { const u4 = LS().units(4)[0]; if (!u4) return []; const T4 = LS().types({ unit: u4, lesson: u4.lessons[0], opts: () => [], rnd: Math.random }); return [...['st-here-is-box', 'st-cat-has-ball'].filter(id => LS().word(id)).map(id => T4.blocks(id)), ...of4(s => s.type === 'build')]; },
    l4: () => l4().steps
  }[type]();
  return { lessonId: 'preview-' + type, level: 0, steps };
};
}
