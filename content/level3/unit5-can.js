// 레벨 3 · 5단원 「할 수 있어, 갖고 싶어」
// 고치는 법은 저장소의 README.md 「단원 추가·수정」을 보세요.
Tok.content.addUnit(3, {
  id: "L3U5",
  title: "할 수 있어, 갖고 싶어",
  icon: "💪",
  kind: "sentence",
  words: [
    {id: "s-i-can-run", en: "I can run", ko: "나는 달릴 수 있어", pic: "🏃", tokens: ["I", "can", "run"], extra: ["like"], blank: true, accept: ["I can run", "run", "ran"]},
    {id: "s-i-can-jump", en: "I can jump", ko: "나는 점프할 수 있어", pic: "🦘", tokens: ["I", "can", "jump"], extra: ["milk"], blank: true, accept: ["I can jump", "jump"]},
    {id: "s-i-can-swim", en: "I can swim", ko: "나는 수영할 수 있어", pic: "🏊", tokens: ["I", "can", "swim"], extra: ["a"], blank: true, accept: ["I can swim", "swim"]},
    {id: "s-i-can-sing", en: "I can sing", ko: "나는 노래할 수 있어", pic: "🎤", tokens: ["I", "can", "sing"], extra: ["am"], blank: true, accept: ["I can sing", "sing", "thing"]},
    {id: "s-i-want-water", en: "I want water", ko: "나는 물을 원해", pic: "💧", tokens: ["I", "want", "water"], extra: ["am"], blank: true, accept: ["I want water", "water"]},
    {id: "s-i-want-juice", en: "I want juice", ko: "나는 주스를 원해", pic: "🧃", tokens: ["I", "want", "juice"], extra: ["can"], blank: true, accept: ["I want juice", "juice"]},
    {id: "s-i-want-ice-cream", en: "I want ice cream", ko: "나는 아이스크림을 원해", pic: "🍦", tokens: ["I", "want", "ice cream"], extra: ["see"], blank: true, accept: ["I want ice cream", "icecream", "cream"]},
    {id: "s-i-want-cookies", en: "I want cookies", ko: "나는 쿠키를 원해", pic: "🍪", tokens: ["I", "want", "cookies"], extra: ["am"], blank: true, accept: ["I want cookies", "cookies", "cookie"]}
  ],
  lessons: [
    {id: "L3U5-1", title: "할 수 있어요", new: ["s-i-can-run", "s-i-can-jump", "s-i-can-swim", "s-i-can-sing"], review: []},
    {id: "L3U5-2", title: "갖고 싶어요", new: ["s-i-want-water", "s-i-want-juice", "s-i-want-ice-cream", "s-i-want-cookies"], review: ["s-i-can-run", "s-i-can-jump"]}
  ]
});
