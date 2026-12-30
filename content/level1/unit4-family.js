// 레벨 1 · 4단원 「우리 가족」
// 고치는 법은 저장소의 README.md 「단원 추가·수정」을 보세요.
Tok.content.addUnit(1, {
  id: "L1U4",
  title: "우리 가족",
  icon: "🏠",
  words: [
    { id: "mom", en: "mom", ko: "엄마", pic: "👩", accept: ["mom", "mum", "mam", "mama", "mommy", "mon", "ma"] },
    { id: "dad", en: "dad", ko: "아빠", pic: "👨", accept: ["dad", "dada", "daddy", "that", "bad", "did", "dead", "dat"] },
    { id: "baby", en: "baby", ko: "아기", pic: "👶", accept: ["baby", "babe", "bebe", "bobby", "maybe", "babies", "debbie"] },
    { id: "sister", en: "sister", ko: "언니·누나·여동생", pic: "👧", accept: ["sister", "sisters", "sista", "cister", "sis", "system"] },
    { id: "brother", en: "brother", ko: "오빠·형·남동생", pic: "👦", accept: ["brother", "brothers", "bother", "brutha", "brotha", "other"] },
    { id: "grandma", en: "grandma", ko: "할머니", pic: "👵", accept: ["grandma", "granma", "grammy", "gramma", "grand ma", "grandmom"] },
    { id: "grandpa", en: "grandpa", ko: "할아버지", pic: "👴", accept: ["grandpa", "granpa", "grandpop", "grampa", "grand pa", "gramps"] },
    { id: "family", en: "family", ko: "가족", pic: "👨‍👩‍👧‍👦", accept: ["family", "families", "fammy", "famly", "familia", "fam"] },
    { id: "friend", en: "friend", ko: "친구", pic: "🧑‍🤝‍🧑", accept: ["friend", "friends", "fren", "french", "fran", "frend", "trend"] },
    { id: "home", en: "home", ko: "집", pic: "🏡", accept: ["home", "hom", "hum", "phone", "hold", "whom", "homes", "comb"] }
  ],
  lessons: [
    { id: "L1U4-1", title: "엄마 아빠 사랑해", new: ["mom", "dad", "baby", "family"], review: [], trace: "M" },
    { id: "L1U4-2", title: "언니 오빠 할머니", new: ["sister", "brother", "grandma", "grandpa"], review: ["mom", "dad"], trace: "H" },
    { id: "L1U4-3", title: "친구와 우리 집", new: ["friend", "home"], review: ["baby", "family", "sister", "grandma", "brother", "grandpa"], trace: "E" }
  ]
});
