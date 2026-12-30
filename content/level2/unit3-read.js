// 레벨 2 · 3단원 「짧은 단어 읽기」
// 고치는 법은 저장소의 README.md 「단원 추가·수정」을 보세요.
Tok.content.addUnit(2, {
  id: "L2U3",
  title: "짧은 단어 읽기",
  icon: "📖",
  kind: "read",
  words: [
    {id: "rd-bat", en: "bat", ko: "박쥐", pic: "🦇", accept: ["bat", "bats", "bad", "bet", "pat", "but", "back"]},
    {id: "rd-map", en: "map", ko: "지도", pic: "🗺️", accept: ["map", "maps", "mop", "nap", "mat", "mad", "met"]},
    {id: "rd-bag", en: "bag", ko: "가방", pic: "👜", accept: ["bag", "bags", "back", "beg", "bug", "big", "pack"]},
    {id: "rd-van", en: "van", ko: "승합차", pic: "🚐", accept: ["van", "vans", "ban", "fan", "been", "bang", "band"]},
    {id: "rd-bed", en: "bed", ko: "침대", pic: "🛏️", accept: ["bed", "beds", "bad", "bet", "bird", "pet", "bad"]},
    {id: "rd-leg", en: "leg", ko: "다리", pic: "🦵", accept: ["leg", "legs", "lag", "lake", "egg", "lek", "rag"]},
    {id: "rd-web", en: "web", ko: "거미줄", pic: "🕸️", accept: ["web", "webs", "wet", "where", "whip", "well", "weber"]},
    {id: "rd-net", en: "net", ko: "그물", pic: "🥅", accept: ["net", "nets", "nat", "not", "neck", "met", "ned"]},
    {id: "rd-lip", en: "lip", ko: "입술", pic: "👄", accept: ["lip", "lips", "leap", "rip", "lid", "lit", "sleep"]},
    {id: "rd-pin", en: "pin", ko: "핀", pic: "📌", accept: ["pin", "pins", "pen", "bin", "thin", "pink", "been"]},
    {id: "rd-kid", en: "kid", ko: "어린이", pic: "🧒", accept: ["kid", "kids", "kit", "kate", "keith", "did", "kick"]},
    {id: "rd-dig", en: "dig", ko: "땅을 파다", pic: "⛏️", accept: ["dig", "digs", "dick", "big", "deep", "pig", "did"]},
    {id: "rd-fox", en: "fox", ko: "여우", pic: "🦊", accept: ["fox", "foxes", "box", "folks", "fax", "forks", "socks"]},
    {id: "rd-pot", en: "pot", ko: "냄비", pic: "🍲", accept: ["pot", "pots", "part", "pop", "port", "but", "hot"]},
    {id: "rd-log", en: "log", ko: "통나무", pic: "🪵", accept: ["log", "logs", "lock", "long", "rog", "dog", "look"]},
    {id: "rd-hot", en: "hot", ko: "더운", pic: "🥵", accept: ["hot", "hut", "hat", "heart", "hop", "hard", "how"]},
    {id: "rd-bus", en: "bus", ko: "버스", pic: "🚌", accept: ["bus", "buses", "boss", "pass", "bass", "but", "must"]},
    {id: "rd-cup", en: "cup", ko: "컵", pic: "☕", accept: ["cup", "cups", "cop", "cap", "cut", "cub", "come"]},
    {id: "rd-nut", en: "nut", ko: "땅콩", pic: "🥜", accept: ["nut", "nuts", "not", "nat", "night", "knot", "net"]},
    {id: "rd-bug", en: "bug", ko: "벌레", pic: "🐛", accept: ["bug", "bugs", "bag", "back", "big", "buck", "book"]}
  ],
  lessons: [
    {id: "L2U3-1", title: "가운데 소리 a", new: ["rd-bat", "rd-map", "rd-bag", "rd-van"], review: []},
    {id: "L2U3-2", title: "가운데 소리 e", new: ["rd-bed", "rd-leg", "rd-web", "rd-net"], review: ["rd-bat", "rd-bag"]},
    {id: "L2U3-3", title: "가운데 소리 i", new: ["rd-lip", "rd-pin", "rd-kid", "rd-dig"], review: ["rd-map", "rd-bed"]},
    {id: "L2U3-4", title: "가운데 소리 o", new: ["rd-fox", "rd-pot", "rd-log", "rd-hot"], review: ["rd-web", "rd-pin"]},
    {id: "L2U3-5", title: "가운데 소리 u", new: ["rd-bus", "rd-cup", "rd-nut", "rd-bug"], review: ["rd-fox", "rd-van", "rd-leg"]}
  ]
});
