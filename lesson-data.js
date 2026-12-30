// 톡톡 학습 내용 (화면 코드와 분리). 네이티브 앱으로 옮길 때 이 데이터만 JSON으로 가져가면 됩니다.
// accept: 아이 발음이나 인식 오차로 자주 나올 만한 말. 이 목록과 철자가 비슷한 말(1~2글자 차이)은 정답 처리합니다.
window.TOKTOK_LESSONS = {
  level1Animals: {
    id: "L1-animals",
    level: 1,
    title: "동물 친구들",
    words: [
      { id: "cat",    en: "cat",    ko: "고양이", pic: "🐱", accept: ["cat", "cats", "kat", "cap", "cut", "kit", "caught", "pat"] },
      { id: "dog",    en: "dog",    ko: "강아지", pic: "🐶", accept: ["dog", "dogs", "doug", "dock", "duck", "talk", "dark", "doc"] },
      { id: "fish",   en: "fish",   ko: "물고기", pic: "🐟", accept: ["fish", "fishes", "fist", "fit", "feesh", "fifth", "dish"] },
      { id: "bird",   en: "bird",   ko: "새",     pic: "🐦", accept: ["bird", "birds", "bert", "burt", "bud", "word", "board", "bored", "burd"] },
      { id: "lion",   en: "lion",   ko: "사자",   pic: "🦁", accept: ["lion", "lions", "line", "lying", "ryan", "liam", "lyon", "leon"] },
      { id: "rabbit", en: "rabbit", ko: "토끼",   pic: "🐰", accept: ["rabbit", "rabbits", "rapid", "rabid", "ribbit", "rabbi"] }
    ]
  }
};
