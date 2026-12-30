// 레벨 3 · 2단원 「나는 좋아해」
// 고치는 법은 저장소의 README.md 「단원 추가·수정」을 보세요.
Tok.content.addUnit(3, {
  id: "L3U2",
  title: "나는 좋아해",
  icon: "💛",
  kind: "sentence",
  words: [
    {id: "s-i-like-apples", en: "I like apples", ko: "나는 사과를 좋아해", pic: "🍎", tokens: ["I", "like", "apples"], extra: ["cat"], blank: true, accept: ["I like apples", "apples", "apple"]},
    {id: "s-i-like-dogs", en: "I like dogs", ko: "나는 강아지를 좋아해", pic: "🐶", tokens: ["I", "like", "dogs"], extra: ["milk"], blank: true, accept: ["I like dogs", "dogs", "dog"]},
    {id: "s-i-like-milk", en: "I like milk", ko: "나는 우유를 좋아해", pic: "🥛", tokens: ["I", "like", "milk"], extra: ["dogs"], blank: true, accept: ["I like milk", "milk"]},
    {id: "s-i-like-pizza", en: "I like pizza", ko: "나는 피자를 좋아해", pic: "🍕", tokens: ["I", "like", "pizza"], extra: ["fish"], blank: true, accept: ["I like pizza", "pizza"]},
    {id: "s-i-dont-like-onions", en: "I don't like onions", ko: "나는 양파를 안 좋아해", pic: "🧅", tokens: ["I", "don't", "like", "onions"], extra: [], blank: true, accept: ["I don't like onions", "onions", "onion"]},
    {id: "s-i-dont-like-carrots", en: "I don't like carrots", ko: "나는 당근을 안 좋아해", pic: "🥕", tokens: ["I", "don't", "like", "carrots"], extra: [], blank: true, accept: ["I don't like carrots", "carrots", "carrot"]},
    {id: "s-i-dont-like-bugs", en: "I don't like bugs", ko: "나는 벌레를 안 좋아해", pic: "🐛", tokens: ["I", "don't", "like", "bugs"], extra: [], blank: true, accept: ["I don't like bugs", "bugs", "bug"]},
    {id: "s-i-dont-like-rain", en: "I don't like rain", ko: "나는 비를 안 좋아해", pic: "🌧️", tokens: ["I", "don't", "like", "rain"], extra: [], blank: true, accept: ["I don't like rain", "rain"]}
  ],
  lessons: [
    {id: "L3U2-1", title: "좋아하는 것", new: ["s-i-like-apples", "s-i-like-dogs", "s-i-like-milk", "s-i-like-pizza"], review: []},
    {id: "L3U2-2", title: "안 좋아하는 것", new: ["s-i-dont-like-onions", "s-i-dont-like-carrots", "s-i-dont-like-bugs", "s-i-dont-like-rain"], review: ["s-i-like-apples", "s-i-like-dogs"]}
  ]
});
