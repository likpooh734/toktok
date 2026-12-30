// 레벨 1 · 3단원 「숫자 1~10」
// 고치는 법은 저장소의 README.md 「단원 추가·수정」을 보세요.
Tok.content.addUnit(1, {
  id: "L1U3",
  title: "숫자 1~10",
  icon: "🔢",
  words: [
    { id: "one", en: "one", ko: "하나", pic: "1️⃣", accept: ["one", "won", "wan", "run", "fun", "when", "juan", "on"] },
    { id: "two", en: "two", ko: "둘", pic: "2️⃣", accept: ["two", "to", "too", "tu", "do", "chew", "tool", "true"] },
    { id: "three", en: "three", ko: "셋", pic: "3️⃣", accept: ["three", "tree", "free", "sri", "tea", "three"] },
    { id: "four", en: "four", ko: "넷", pic: "4️⃣", accept: ["four", "for", "fore", "floor", "pour", "door", "fur", "far"] },
    { id: "five", en: "five", ko: "다섯", pic: "5️⃣", accept: ["five", "fife", "fight", "fine", "hive", "file", "pipe"] },
    { id: "six", en: "six", ko: "여섯", pic: "6️⃣", accept: ["six", "sex", "sick", "sicks", "sax", "sticks", "socks"] },
    { id: "seven", en: "seven", ko: "일곱", pic: "7️⃣", accept: ["seven", "heaven", "sevin", "kevin", "severn", "sev"] },
    { id: "eight", en: "eight", ko: "여덟", pic: "8️⃣", accept: ["eight", "ate", "eat", "hate", "aid", "ape", "eighth"] },
    { id: "nine", en: "nine", ko: "아홉", pic: "9️⃣", accept: ["nine", "nein", "night", "mine", "line", "none", "nyne"] },
    { id: "ten", en: "ten", ko: "열", pic: "🔟", accept: ["ten", "tin", "tan", "pen", "then", "den", "town", "tent"] }
  ],
  lessons: [
    { id: "L1U3-1", title: "하나 둘 셋 넷", new: ["one", "two", "three", "four"], review: [], trace: "O" },
    { id: "L1U3-2", title: "다섯부터 여덟", new: ["five", "six", "seven", "eight"], review: ["two", "four"], trace: "S" },
    { id: "L1U3-3", title: "열까지 세기", new: ["nine", "ten"], review: ["one", "three", "five", "seven", "eight", "six"], trace: "T" }
  ]
});
