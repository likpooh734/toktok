// 레벨 3 · 3단원 「내 기분」
// 고치는 법은 저장소의 README.md 「단원 추가·수정」을 보세요.
Tok.content.addUnit(3, {
  id: "L3U3",
  title: "내 기분",
  icon: "😊",
  kind: "sentence",
  words: [
    {id: "s-i-am-happy", en: "I am happy", ko: "나는 기뻐", pic: "😊", tokens: ["I", "am", "happy"], extra: ["dog"], blank: true, accept: ["I am happy", "happy", "imhappy"]},
    {id: "s-i-am-sad", en: "I am sad", ko: "나는 슬퍼", pic: "😢", tokens: ["I", "am", "sad"], extra: ["like"], blank: true, accept: ["I am sad", "sad", "imsad"]},
    {id: "s-i-am-hungry", en: "I am hungry", ko: "나는 배고파", pic: "🍽️", tokens: ["I", "am", "hungry"], extra: ["milk"], blank: true, accept: ["I am hungry", "hungry", "imhungry", "angry"]},
    {id: "s-i-am-sleepy", en: "I am sleepy", ko: "나는 졸려", pic: "😴", tokens: ["I", "am", "sleepy"], extra: ["cat"], blank: true, accept: ["I am sleepy", "sleepy", "imsleepy"]},
    {id: "s-i-am-hot", en: "I am hot", ko: "나는 더워", pic: "🥵", tokens: ["I", "am", "hot"], extra: ["like"], blank: true, accept: ["I am hot", "hot", "imhot"]},
    {id: "s-i-am-cold", en: "I am cold", ko: "나는 추워", pic: "🥶", tokens: ["I", "am", "cold"], extra: ["dog"], blank: true, accept: ["I am cold", "cold", "imcold"]},
    {id: "s-i-am-angry", en: "I am angry", ko: "나는 화났어", pic: "😠", tokens: ["I", "am", "angry"], extra: ["fish"], blank: true, accept: ["I am angry", "angry", "imangry", "hungry"]},
    {id: "s-i-am-sick", en: "I am sick", ko: "나는 아파", pic: "🤒", tokens: ["I", "am", "sick"], extra: ["like"], blank: true, accept: ["I am sick", "sick", "imsick"]}
  ],
  lessons: [
    {id: "L3U3-1", title: "기뻐요 슬퍼요", new: ["s-i-am-happy", "s-i-am-sad", "s-i-am-hungry", "s-i-am-sleepy"], review: []},
    {id: "L3U3-2", title: "더워요 추워요", new: ["s-i-am-hot", "s-i-am-cold", "s-i-am-angry", "s-i-am-sick"], review: ["s-i-am-happy", "s-i-am-sad"]}
  ]
});
