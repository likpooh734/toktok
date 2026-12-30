// 레벨 2 · 2단원 「글자 소리 M~Z」
// 고치는 법은 저장소의 README.md 「단원 추가·수정」을 보세요.
Tok.content.addUnit(2, {
  id: "L2U2",
  title: "글자 소리 M~Z",
  icon: "🔡",
  kind: "phonics",
  words: [
    {id: "ph-moon", en: "moon", ko: "달", pic: "🌙", letter: "M", sound: "므", accept: ["moon", "moons", "move", "mood", "noon", "mun"]},
    {id: "ph-nose", en: "nose", ko: "코", pic: "👃", letter: "N", sound: "느", accept: ["nose", "noses", "knows", "no", "nos", "rose", "note"]},
    {id: "ph-octopus", en: "octopus", ko: "문어", pic: "🐙", letter: "O", sound: "아", accept: ["octopus", "october", "optimus", "octapus", "octo"]},
    {id: "ph-pen", en: "pen", ko: "펜", pic: "🖊️", letter: "P", sound: "프", accept: ["pen", "pens", "pan", "pin", "ben", "ten", "when"]},
    {id: "ph-queen", en: "queen", ko: "여왕", pic: "👸", letter: "Q", sound: "쿠", accept: ["queen", "queens", "quin", "green", "clean", "twin", "quinn"]},
    {id: "ph-robot", en: "robot", ko: "로봇", pic: "🤖", letter: "R", sound: "르", accept: ["robot", "robots", "robert", "lobot", "robo", "rowboat"]},
    {id: "ph-sun", en: "sun", ko: "해", pic: "☀️", letter: "S", sound: "스", accept: ["sun", "son", "sung", "some", "sum", "song"]},
    {id: "ph-tree", en: "tree", ko: "나무", pic: "🌳", letter: "T", sound: "트", accept: ["tree", "trees", "three", "free", "tea", "t"]},
    {id: "ph-umbrella", en: "umbrella", ko: "우산", pic: "☂️", letter: "U", sound: "어", accept: ["umbrella", "umbrellas", "umbrela", "ambrella", "cinderella"]},
    {id: "ph-violin", en: "violin", ko: "바이올린", pic: "🎻", letter: "V", sound: "브", accept: ["violin", "violins", "violet", "violent", "island"]},
    {id: "ph-watch", en: "watch", ko: "손목시계", pic: "⌚", letter: "W", sound: "우", accept: ["watch", "watches", "wash", "what", "which", "walk", "watt"]},
    {id: "ph-box", en: "box", ko: "상자", pic: "📦", letter: "X", sound: "크스", end: true, accept: ["box", "boxes", "books", "fox", "bucks", "bog", "walks"]},
    {id: "ph-yo-yo", en: "yo-yo", ko: "요요", pic: "🪀", letter: "Y", sound: "여", accept: ["yo-yo", "yoyo", "yo", "yoyos", "yoyou", "yo yo", "your"]},
    {id: "ph-zebra", en: "zebra", ko: "얼룩말", pic: "🦓", letter: "Z", sound: "즈", accept: ["zebra", "zebras", "libra", "debra", "jebra", "cobra"]}
  ],
  lessons: [
    {id: "L2U2-1", title: "M N O P 소리", new: ["ph-moon", "ph-nose", "ph-octopus", "ph-pen"], review: [], trace: "m"},
    {id: "L2U2-2", title: "Q R S 소리", new: ["ph-queen", "ph-robot", "ph-sun"], review: ["ph-moon", "ph-nose"], trace: "r"},
    {id: "L2U2-3", title: "T U V 소리", new: ["ph-tree", "ph-umbrella", "ph-violin"], review: ["ph-pen", "ph-sun"], trace: "u"},
    {id: "L2U2-4", title: "W X Y Z 소리", new: ["ph-watch", "ph-box", "ph-yo-yo", "ph-zebra"], review: ["ph-robot", "ph-tree"], trace: "z"}
  ]
});
