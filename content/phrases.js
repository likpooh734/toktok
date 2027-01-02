// 화면에 나오는 말(데이터). 칭찬은 매번 다르게 고르고, 같은 말이 연달아 나오지 않게 합니다.
window.Tok = window.Tok || {};
Tok.content = Tok.content || {};

Tok.content.phrases = {
  praise: ['잘했어!', '정답이야!', '멋져!', '최고야!', '와, 대단해!', '바로 그거야!', '귀가 정말 좋구나!', '척척박사네!', '완벽해!', '훌륭해!'],
  // 칭찬 음성(영어). 화면 글자는 위 한국어 칭찬
  praiseEn: ['Good job!', 'Great!', 'Great job!', 'Awesome!', 'Nice!', 'Well done!', 'You got it!', 'Super!', 'Excellent!', 'Perfect!'],
  softEn: ['Nice try!', "It's okay!", 'Good try!'],
  // 레슨 끝 화면 영어 음성(소리 파일 만들기 도구가 이 목록도 읽음)
  doneEn: { great: 'Lesson complete! Great job!', did: 'Lesson complete! You did it!', yummy: 'Yummy!', grew: 'Wow, you grew!', fire: 'Your fire is on!' },
  praiseSay: ['발음 좋다!', '목소리 멋져!', '또박또박 잘 말했어!', '진짜 영어 같아!', '잘 따라 했어!'],
  combo: (n, name) => `${n}개 연속 정답!${name ? ` ${Tok.ui.dom.nm(name)}가 신났어!` : ''}`,
  praiseRecall: ['혼자 기억해 냈어!', '와, 기억력 최고!', '듣지 않고 말했네!'],
  praiseDare: ['도전 성공!', '어려운 것도 척척!', '도전 문제도 맞혔어!'],
  challengeTag: '⭐ 도전!',
  retryTag: '🔁 다시 도전!',
  tryAgain: ['괜찮아, 다시 해 보자!', '아깝다! 한 번 더!', '다시 골라 볼까?', '천천히 해도 돼!'],
  heardYou: '다시 들어볼까?',
  sayIt: w => `"${w}" 말해 봐!`,
  sayPrompt: '잘 듣고 따라 말해 봐!',
  listenPrompt: '잘 듣고 소리 내어 말해 봐!',
  pickPrompt: '소리를 듣고 그림을 골라 봐!',
  matchPrompt: '그림과 단어 짝을 맞춰 봐!',
  matchSoundPrompt: '소리 카드를 눌러 듣고, 맞는 그림과 짝지어 봐!',
  recallPrompt: '그림을 보고 먼저 말해 봐! 모르면 힌트를 들어 봐.',
  blocksPrompt: '블록을 눌러 소리를 듣고, 들은 순서대로 놓아 봐!',
  orderPrompt: '이야기를 듣고 그림을 순서대로 눌러 봐!',
  gapPrompt: '빈칸 「?」에 들어갈 그림을 골라 봐!',
  tracePrompt: l => `손가락으로 ${l} 를 따라 써 봐!`,
  buildPrompt: '들은 문장을 블록으로 만들어 봐!',
  letterPrompt: '처음 소리는 어떤 글자일까?',
  letterEndPrompt: '끝 소리는 어떤 글자일까?',
  meanPrompt: '영어로 어떤 말일까?',
  wordPrompt: '소리를 듣고 단어를 골라 봐!',
  oxPrompt: '그림과 소리가 같으면 O, 다르면 X!',
  readPrompt: '읽어 보고 그림을 골라 봐!',
  spellPrompt: '소리에 맞게 글자를 놓아 봐!',
  fillPrompt: '빈칸에 들어갈 말은 무엇일까?',
  storyPrompt: '고양이 이야기를 들어 봐!',
  storyAlongPrompt: '이번엔 같이 말해 볼까?',
  storyYourTurn: '따라 말하기 버튼을 누르고 말해 봐!',
  storySkip: '다음 문장으로',
  storyEnd: '그림을 누르면 다시 들을 수 있어.',
  storyEndAlong: '잘했어! 점을 누르면 다시 듣고 말해 볼 수 있어.',
  matchLetterPrompt: '그림과 처음 소리 글자를 맞춰 봐!',
  cantSpeak: '지금 말할 수 없어요',
  moveOn: '괜찮아, 다음으로 가자!',
  // 캐릭터 한마디
  // 이름 뒤 조사는 Tok.ui.dom.nm(이름)으로 붙임 (단풍 → 단풍이가)
  hello: '안녕!',
  homeGreet: [
    name => `${name}가 너를 기다렸어!`,
    name => `오늘도 같이 놀자!`,
    name => `${name}는 배가 고파요~`,
    name => `영어 놀이 할 시간!`
  ],
  doneToday: name => `오늘은 충분히 했어! 내일 또 만나, ${name}가 기다릴게.`,
  streakNudge: '오늘 레슨 1개면 불꽃이 켜져요!',
  // 첫 실행 반응
  onboardReact: {
    know_none: '좋아, 처음부터 천천히 하자!',
    know_some: '오, 알파벳을 아는구나!',
    know_words: '단어도 알아? 멋진걸!',
    start_basic: '좋아, 기초부터 시작!',
    start_test: '어디까지 아는지 알아볼까?'
  }
};

// 첫 실행 안내 음성(한국어). 화면 글자 → 읽을 말과 소리 파일. 파일이 없으면 기기 목소리로 읽음
// 이름처럼 바뀌는 말은 소리에 넣지 않음
Tok.content.koClips = {
  '안녕!': 'ko-hi',
  '질문 3개만 할게요!': 'ko-three',
  '영어를 얼마나 알아?': 'ko-q-know',
  '좋아, 처음부터 천천히 하자!': 'ko-know-none',
  '오, 알파벳을 아는구나!': 'ko-know-some',
  '단어도 알아? 멋진걸!': 'ko-know-words',
  '어디서부터 시작할까?': 'ko-q-start',
  '좋아, 기초부터 시작!': 'ko-start-basic',
  '어디까지 아는지 알아볼까?': 'ko-start-test',
  '레벨 1부터 하면 딱 좋겠어!': 'ko-level1',
  '레벨 2부터 하면 딱 좋겠어!': 'ko-level2',
  '레벨 3부터 하면 딱 좋겠어!': 'ko-level3',
  '내 이름을 지어 줄래?': 'ko-q-name',
  '우와, 마음에 쏙 들어! 이름 지어 줘서 고마워!': 'ko-thanks-name'
};

// 레벨 찾기 문제 5개 (쉬운 것 → 어려운 것). level은 그 문제가 재는 레벨.
Tok.content.placement = [
  { level: 1, type: 'pick', answer: { id: 'p-dog', en: 'dog', ko: '강아지', pic: '🐶' },
    others: [{ id: 'p-cat', en: 'cat', pic: '🐱' }, { id: 'p-fish', en: 'fish', pic: '🐟' }] },
  { level: 1, type: 'pick', answer: { id: 'p-apple', en: 'apple', ko: '사과', pic: '🍎' },
    others: [{ id: 'p-banana', en: 'banana', pic: '🍌' }, { id: 'p-grape', en: 'grapes', pic: '🍇' }] },
  { level: 2, type: 'letter', word: 'ball', pic: '⚽', answer: 'B', opts: ['B', 'D', 'P'] },
  { level: 2, type: 'letter', word: 'sun', pic: '☀️', answer: 'S', opts: ['C', 'S', 'Z'] },
  { level: 3, type: 'build', sentence: 'I like cats', ko: '나는 고양이를 좋아해', tokens: ['I', 'like', 'cats'], extra: ['dog'] }
];

// 소리가 비슷해서 보기에 같이 내지 않는 글자들
Tok.content.alikeSounds = [['B', 'V'], ['C', 'K', 'Q', 'G', 'X'], ['F', 'P', 'V'], ['J', 'Z', 'G'], ['L', 'R'], ['A', 'E', 'I'], ['O', 'U', 'A'], ['I', 'Y'], ['S', 'C', 'Z', 'X'], ['U', 'W', 'Y'], ['T', 'D'], ['M', 'N']];

// 문장 만들기 보기. 어른 화면 「문제 유형 미리보기」에서 시험할 수 있습니다.
Tok.content.buildSamples = [
  { sentence: 'I like dogs', ko: '나는 강아지를 좋아해', tokens: ['I', 'like', 'dogs'], extra: ['cat'] },
  { sentence: 'Hello, I am a fox', ko: '안녕, 나는 여우야', tokens: ['Hello,', 'I', 'am', 'a', 'fox'], extra: ['cat'] }
];
