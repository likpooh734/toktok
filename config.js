// 톡톡 설정값. 여기 값만 바꾸면 앱 전체에 반영됩니다.
// 네이티브 앱으로 옮길 때 이 파일은 그대로 설정 JSON이 됩니다.
window.Tok = window.Tok || {};
Tok.config = {
  version: '28',

  // 캐릭터: 고양이 3마리 중 첫 실행 때 한 마리를 고름
  character: {
    cats: [                         // id는 그림 파일 이름의 앞부분(img/cats/)
      { id: 'cheese', name: '치즈' },
      { id: 'white', name: '하얀' },
      { id: 'calico', name: '삼색' }
    ],
    nameSuggestions: ['콩이', '단풍', '보리', '호두'],
    nameMaxLength: 8,
    // 「아기」로 시작해 먹이 누적 개수로 자랍니다. [어린이, 어른]
    growAt: [5, 15],
    stageNames: ['아기', '아기', '어린이', '어른'],
    // 옷: 시작할 때 1벌, 연속 출석 목표를 채우면 1벌씩. id는 저장된 기록에 쓰이니 바꾸지 말 것, file은 그림 파일 이름의 끝부분
    outfits: [
      { id: 'ribbon', file: 'ribbon', name: '리본', unlock: { type: 'start' } },
      { id: 'cap', file: 'flower', name: '화관', unlock: { type: 'streak', days: 3 } },
      { id: 'scarf', file: 'cape', name: '망토', unlock: { type: 'streak', days: 7 } },
      { id: 'crown', file: 'dress', name: '드레스와 왕관', unlock: { type: 'streak', days: 14 } }
    ]
  },

  // 연속 출석: 하루에 레슨 1개를 끝내면 그날 출석, 날짜는 기기 시간 밤 12시에 바뀜
  streak: {
    rule: 'lessons',                // 'lessons' 또는 'minutes'
    minLessons: 1,
    minMinutes: 5,
    goals: [3, 7, 14]
  },

  // 하루 학습 시간
  daily: {
    limitMinutes: 10,               // 이 시간을 넘으면 먹이가 더 나오지 않음(레슨은 할 수 있음)
    idleSeconds: 45                 // 이만큼 아무것도 안 누르면 시간을 세지 않음
  },

  // 칭찬: 화면 글자는 한국어, 음성은 짧은 영어
  praise: {
    voice: 'en',                    // 'en' | 'ko' | 'off'
    comboAt: 3                      // 연속 정답 이 개수부터 콤보 표시
  },

  // 다시 내기: 틀렸거나 오래 안 본 단어를 다음 레슨 뒤쪽에 섞음
  review: {
    perLesson: 3,                   // 레슨 하나에 많아야 몇 개
    staleDays: 3, staleDaysKnown: 7, // 이만큼 안 본 단어. 5번 넘게 맞힌 단어는 뒤의 날수
    retryMax: 3                     // 레슨 끝 「다시 도전!」으로 다시 낼 틀린 문제 수
  },

  // 레벨 조절 제안 기준
  levelSuggest: {
    upAccuracy: 0.9, upLessons: 5,  // 최근 5개 레슨 정답률 90% 이상 + 이 레벨 레슨을 다 끝냈으면 「올려볼까요?」
    downAccuracy: 0.5, downLessons: 3
  },

  // 말하기
  speech: {
    listenMs: 6000,
    maxTries: 2,
    record: true,                   // 못 알아들으면 아이 목소리 다시 들려주기
    rate: 0.9, slowRate: 0.62,       // 아이용으로 조금 천천히. 너무 느리면 오히려 기계음처럼 들림
    pitch: 1.08,
    soundsVersion: '1',             // audio/의 소리 파일을 바꿀 때만 올림(앱 버전과 따로라 업데이트 때 다시 받지 않음)
    iosGain: 2                      // 아이패드·아이폰에서 소리 파일을 몇 배로 키울지
  }
};
