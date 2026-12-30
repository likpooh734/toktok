// 레벨 1 · 2단원 「알록달록 색깔」
// 고치는 법은 저장소의 README.md 「단원 추가·수정」을 보세요.
Tok.content.addUnit(1, {
  id: "L1U2",
  title: "알록달록 색깔",
  icon: "🎨",
  words: [
    { id: "red", en: "red", ko: "빨간색", pic: "🔴", accept: ["red", "read", "bread", "rad", "wed", "rid", "led", "raid"] },
    { id: "blue", en: "blue", ko: "파란색", pic: "🔵", accept: ["blue", "blew", "blu", "glue", "bloo", "boo", "flu"] },
    { id: "yellow", en: "yellow", ko: "노란색", pic: "🟡", accept: ["yellow", "hello", "jello", "yello", "fellow", "mellow", "yell"] },
    { id: "green", en: "green", ko: "초록색", pic: "🟢", accept: ["green", "grin", "greene", "clean", "grain", "grean", "queen"] },
    { id: "orange", en: "orange", ko: "주황색", pic: "🟠", accept: ["orange", "oranges", "orang", "arrange", "orinj", "oran"] },
    { id: "purple", en: "purple", ko: "보라색", pic: "🟣", accept: ["purple", "people", "purpel", "pebble", "paper", "popple"] },
    { id: "pink", en: "pink", ko: "분홍색", pic: "🩷", accept: ["pink", "think", "bink", "ping", "peak", "pin", "pinky"] },
    { id: "black", en: "black", ko: "검은색", pic: "⚫", accept: ["black", "block", "back", "flack", "plaque", "blake", "blacks"] },
    { id: "white", en: "white", ko: "흰색", pic: "⚪", accept: ["white", "wight", "right", "wide", "why", "quite", "bite"] },
    { id: "brown", en: "brown", ko: "갈색", pic: "🟤", accept: ["brown", "brian", "crown", "brawn", "bran", "round", "browne"] },
    { id: "gray", en: "gray", ko: "회색", pic: "🩶", accept: ["gray", "grey", "grade", "great", "pray", "clay", "grape"] },
    { id: "rainbow", en: "rainbow", ko: "무지개", pic: "🌈", accept: ["rainbow", "rainbows", "rain bow", "rainbo", "rambo", "ribbon"] }
  ],
  lessons: [
    { id: "L1U2-1", title: "빨강 파랑 노랑", new: ["red", "blue", "yellow", "green"], review: [], trace: "R" },
    { id: "L1U2-2", title: "꽃밭의 색깔", new: ["orange", "purple", "pink", "white"], review: ["red", "green"], trace: "G" },
    { id: "L1U2-3", title: "무지개가 떴어요", new: ["black", "brown", "gray", "rainbow"], review: ["blue", "yellow", "pink"], trace: "Y" }
  ]
});
