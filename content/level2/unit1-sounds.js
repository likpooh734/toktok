// 레벨 2 · 1단원 「글자 소리 A~L」
// 고치는 법은 저장소의 README.md 「단원 추가·수정」을 보세요.
Tok.content.addUnit(2, {
  id: "L2U1",
  title: "글자 소리 A~L",
  icon: "🔤",
  kind: "phonics",
  words: [
    {id: "ph-apple", en: "apple", ko: "사과", pic: "🍎", letter: "A", sound: "애", accept: ["apple", "apples", "appel", "ample", "opal"]},
    {id: "ph-ball", en: "ball", ko: "공", pic: "⚽", letter: "B", sound: "브", accept: ["ball", "balls", "bowl", "bull", "wall", "fall", "boll", "call"]},
    {id: "ph-car", en: "car", ko: "자동차", pic: "🚗", letter: "C", sound: "크", accept: ["car", "cars", "card", "core", "cow", "far", "tar", "ca"]},
    {id: "ph-door", en: "door", ko: "문", pic: "🚪", letter: "D", sound: "드", accept: ["door", "doors", "dog", "dough", "more", "tour", "for"]},
    {id: "ph-egg", en: "egg", ko: "달걀", pic: "🥚", letter: "E", sound: "에", accept: ["egg", "eggs", "ek", "ag", "leg", "peg"]},
    {id: "ph-foot", en: "foot", ko: "발", pic: "🦶", letter: "F", sound: "프", accept: ["foot", "feet", "food", "put", "fud", "full"]},
    {id: "ph-gift", en: "gift", ko: "선물", pic: "🎁", letter: "G", sound: "그", accept: ["gift", "gifts", "give", "kift", "lift", "get"]},
    {id: "ph-hat", en: "hat", ko: "모자", pic: "👒", letter: "H", sound: "흐", accept: ["hat", "hats", "hot", "head", "had", "heart", "cat"]},
    {id: "ph-igloo", en: "igloo", ko: "이글루", img: "img/igloo.svg", letter: "I", sound: "이", accept: ["igloo", "igloos", "iglu", "eagle", "glue"]},
    {id: "ph-jeans", en: "jeans", ko: "청바지", pic: "👖", letter: "J", sound: "즈", accept: ["jeans", "jean", "genes", "gene", "jins", "teens"]},
    {id: "ph-key", en: "key", ko: "열쇠", pic: "🔑", letter: "K", sound: "크", accept: ["key", "keys", "ki", "kee", "tea", "he", "p"]},
    {id: "ph-leaf", en: "leaf", ko: "나뭇잎", pic: "🍃", letter: "L", sound: "르", accept: ["leaf", "leaves", "leave", "leap", "live", "reef", "lift"]}
  ],
  lessons: [
    {id: "L2U1-1", title: "A B C D 소리", new: ["ph-apple", "ph-ball", "ph-car", "ph-door"], review: [], trace: "a"},
    {id: "L2U1-2", title: "E F G H 소리", new: ["ph-egg", "ph-foot", "ph-gift", "ph-hat"], review: ["ph-apple", "ph-ball"], trace: "e"},
    {id: "L2U1-3", title: "I J K L 소리", new: ["ph-igloo", "ph-jeans", "ph-key", "ph-leaf"], review: ["ph-door", "ph-gift"], trace: "k"}
  ]
});
