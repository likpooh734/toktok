// 레벨 4 · 1단원 「고양이 이야기」: 짧은 이야기를 듣고 따라 말하기
// 레슨 하나 = 이야기 하나(문장 4개, 순서대로). 문장 순서를 바꾸지 마세요.
// 그림은 img/story/의 장면 그림(scene: true면 크게 보여 줌). 고치는 법은 README.md 「단원 추가·수정」.
Tok.content.addUnit(4, {
  id: "L4U1",
  title: "고양이 이야기",
  icon: "📖",
  kind: "story",
  words: [
    {id: "st-look-cat", en: "Look at the cat.", ko: "고양이를 봐.", pic: "🐱", img: "img/story/l4_jump_1.webp", scene: true, accept: ["look at the cat", "look", "cat"]},
    {id: "st-cat-can-jump", en: "The cat can jump.", ko: "고양이는 뛸 수 있어.", pic: "🐱", img: "img/story/l4_jump_2.webp", scene: true, accept: ["the cat can jump", "can jump", "jump"]},
    {id: "st-jump-cat-jump", en: "Jump, cat, jump!", ko: "뛰어, 고양이야, 뛰어!", pic: "🐱", img: "img/story/l4_jump_3.webp", scene: true, accept: ["jump cat jump", "jump", "jumps"]},
    {id: "st-oh-no", en: "Oh no!", ko: "아이고!", pic: "💦", img: "img/story/l4_jump_4.webp", scene: true, accept: ["oh no", "no", "oh", "ono"]},

    {id: "st-cat-has-ball", en: "The cat has a ball.", ko: "고양이에게 공이 있어.", pic: "⚽", img: "img/story/l4_ball_1.webp", scene: true, accept: ["the cat has a ball", "has a ball", "ball"]},
    {id: "st-ball-can-roll", en: "The ball can roll.", ko: "공은 굴러갈 수 있어.", pic: "⚽", img: "img/story/l4_ball_2.webp", scene: true, accept: ["the ball can roll", "can roll", "roll", "role", "rolls"]},
    {id: "st-run-cat-run", en: "Run, cat, run!", ko: "달려, 고양이야, 달려!", pic: "🏃", img: "img/story/l4_ball_3.webp", scene: true, accept: ["run cat run", "run", "ran", "runs"]},
    {id: "st-got-it", en: "Got it!", ko: "잡았다!", pic: "⚽", img: "img/story/l4_ball_4.webp", scene: true, accept: ["got it", "gotit", "got", "godit", "good it"]},

    {id: "st-here-is-box", en: "Here is a box.", ko: "여기 상자가 있어.", pic: "📦", img: "img/story/l4_box_1.webp", scene: true, accept: ["here is a box", "box", "boxes", "books"]},
    {id: "st-cat-in-box", en: "The cat is in the box.", ko: "고양이가 상자 안에 있어.", pic: "📦", img: "img/story/l4_box_2.webp", scene: true, accept: ["the cat is in the box", "in the box", "box"]},
    {id: "st-here-comes-dog", en: "Here comes the dog.", ko: "강아지가 와.", pic: "🐶", img: "img/story/l4_box_3.webp", scene: true, accept: ["here comes the dog", "comes the dog", "dog", "dogs"]},
    {id: "st-boo", en: "Boo!", ko: "까꿍!", pic: "🙀", img: "img/story/l4_box_4.webp", scene: true, accept: ["boo", "boom", "blue", "book", "who", "poo", "bu"]}
  ],
  lessons: [
    {id: "L4U1-1", title: "점프 점프", new: ["st-look-cat", "st-cat-can-jump", "st-jump-cat-jump", "st-oh-no"], review: []},
    {id: "L4U1-2", title: "데굴데굴 공", new: ["st-cat-has-ball", "st-ball-can-roll", "st-run-cat-run", "st-got-it"], review: ["st-cat-can-jump", "st-oh-no"]},
    {id: "L4U1-3", title: "상자 속 고양이", new: ["st-here-is-box", "st-cat-in-box", "st-here-comes-dog", "st-boo"], review: ["st-cat-has-ball", "st-got-it"]}
  ]
});
