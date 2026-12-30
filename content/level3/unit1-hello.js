// 레벨 3 · 1단원 「인사하기」
// 고치는 법은 저장소의 README.md 「단원 추가·수정」을 보세요.
Tok.content.addUnit(3, {
  id: "L3U1",
  title: "인사하기",
  icon: "👋",
  kind: "sentence",
  words: [
    {id: "s-hello", en: "Hello", ko: "안녕", pic: "👋", tokens: ["Hello"], extra: [], accept: ["Hello", "hallo", "hullo", "yellow", "hi"]},
    {id: "s-good-morning", en: "Good morning", ko: "좋은 아침", pic: "🌞", tokens: ["Good", "morning"], extra: ["night"], accept: ["Good morning", "morning"]},
    {id: "s-good-night", en: "Good night", ko: "잘 자", pic: "🌛", tokens: ["Good", "night"], extra: ["morning"], accept: ["Good night", "night", "goodnight"]},
    {id: "s-see-you-later", en: "See you later", ko: "나중에 봐", pic: "🚌", tokens: ["See", "you", "later"], extra: ["good"], accept: ["See you later", "later", "seeyou"]},
    {id: "s-thank-you", en: "Thank you", ko: "고마워", pic: "🎁", tokens: ["Thank", "you"], extra: ["good"], accept: ["Thank you", "thanks", "thankyou", "sankyou"]},
    {id: "s-i-am-sorry", en: "I am sorry", ko: "미안해", pic: "🙇", tokens: ["I", "am", "sorry"], extra: ["you"], accept: ["I am sorry", "sorry", "imsorry"]},
    {id: "s-i-love-you", en: "I love you", ko: "사랑해", pic: "❤️", tokens: ["I", "love", "you"], extra: ["night"], accept: ["I love you", "love", "loveyou"]},
    {id: "s-help-me-please", en: "Help me please", ko: "도와주세요", pic: "🆘", tokens: ["Help", "me", "please"], extra: ["you"], accept: ["Help me please", "help", "helpme", "please"]}
  ],
  lessons: [
    {id: "L3U1-1", title: "만나고 헤어질 때", new: ["s-hello", "s-good-morning", "s-good-night", "s-see-you-later"], review: []},
    {id: "L3U1-2", title: "마음을 전할 때", new: ["s-thank-you", "s-i-am-sorry", "s-i-love-you", "s-help-me-please"], review: ["s-hello", "s-good-morning"]}
  ]
});
