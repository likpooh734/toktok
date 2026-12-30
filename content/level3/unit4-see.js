// 레벨 3 · 4단원 「무엇이 보여?」
// 고치는 법은 저장소의 README.md 「단원 추가·수정」을 보세요.
Tok.content.addUnit(3, {
  id: "L3U4",
  title: "무엇이 보여?",
  icon: "👀",
  kind: "sentence",
  words: [
    {id: "s-i-see-a-cat", en: "I see a cat", ko: "고양이가 보여", pic: "🐱", tokens: ["I", "see", "a", "cat"], extra: [], blank: true, accept: ["I see a cat", "cat"]},
    {id: "s-i-see-a-car", en: "I see a car", ko: "자동차가 보여", pic: "🚗", tokens: ["I", "see", "a", "car"], extra: [], blank: true, accept: ["I see a car", "car"]},
    {id: "s-i-see-a-tree", en: "I see a tree", ko: "나무가 보여", pic: "🌳", tokens: ["I", "see", "a", "tree"], extra: [], blank: true, accept: ["I see a tree", "tree", "three"]},
    {id: "s-i-see-a-star", en: "I see a star", ko: "별이 보여", pic: "⭐", tokens: ["I", "see", "a", "star"], extra: [], blank: true, accept: ["I see a star", "star"]},
    {id: "s-i-see-two-birds", en: "I see two birds", ko: "새 두 마리가 보여", pic: "🐦🐦", tokens: ["I see", "two", "birds"], extra: ["three"], blank: true, accept: ["I see two birds", "birds", "twobirds"]},
    {id: "s-i-see-three-fish", en: "I see three fish", ko: "물고기 세 마리가 보여", pic: "🐟🐟🐟", tokens: ["I see", "three", "fish"], extra: ["two"], blank: true, accept: ["I see three fish", "fish", "threefish"]},
    {id: "s-i-see-a-red-apple", en: "I see a red apple", ko: "빨간 사과가 보여", pic: "🍎", tokens: ["I see", "a red", "apple"], extra: ["a blue"], blank: true, accept: ["I see a red apple", "apple", "redapple"]},
    {id: "s-i-see-a-yellow-banana", en: "I see a yellow banana", ko: "노란 바나나가 보여", pic: "🍌", tokens: ["I see", "a yellow", "banana"], extra: ["a red"], blank: true, accept: ["I see a yellow banana", "banana", "yellowbanana"]}
  ],
  lessons: [
    {id: "L3U4-1", title: "보여요", new: ["s-i-see-a-cat", "s-i-see-a-car", "s-i-see-a-tree", "s-i-see-a-star"], review: []},
    {id: "L3U4-2", title: "몇 개, 무슨 색?", new: ["s-i-see-two-birds", "s-i-see-three-fish", "s-i-see-a-red-apple", "s-i-see-a-yellow-banana"], review: ["s-i-see-a-cat", "s-i-see-a-car"]}
  ]
});
