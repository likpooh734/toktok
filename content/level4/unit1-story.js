// 레벨 4 · 1단원 「고양이 이야기」: 짧은 이야기를 듣고 따라 말하기
// 레슨 하나 = 이야기 하나(문장 4개, 순서대로). 뒤 이야기일수록 문장이 조금 길어짐. 문장 순서를 바꾸지 마세요.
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
    {id: "st-boo", en: "Boo!", ko: "까꿍!", pic: "🙀", img: "img/story/l4_box_4.webp", scene: true, accept: ["boo", "boom", "blue", "book", "who", "poo", "bu"]},

    {id: "st-cat-red-hat", en: "The cat has a red hat.", ko: "고양이에게 빨간 모자가 있어.", pic: "👒", img: "img/story/l4_hat_1.webp", scene: true, accept: ["the cat has a red hat", "red hat", "has a hat", "hat"]},
    {id: "st-here-comes-wind", en: "Whoosh! Here comes the wind.", ko: "휘잉! 바람이 불어와.", pic: "🌬️", img: "img/story/l4_hat_2.webp", scene: true, accept: ["whoosh here comes the wind", "here comes the wind", "comes the wind", "wind", "whoosh"]},
    {id: "st-hat-goes-up", en: "The hat goes up, up, up.", ko: "모자가 위로, 위로, 위로 올라가.", pic: "👒", img: "img/story/l4_hat_3.webp", scene: true, accept: ["the hat goes up up up", "up up up", "goes up", "up"]},
    {id: "st-hat-on-duck", en: "Look! The hat is on the duck.", ko: "봐! 모자가 오리 위에 있어.", pic: "🦆", img: "img/story/l4_hat_4.webp", scene: true, accept: ["look the hat is on the duck", "the hat is on the duck", "on the duck", "duck", "ducks"]},

    {id: "st-cat-sleepy", en: "The cat is sleepy.", ko: "고양이가 졸려.", pic: "😴", img: "img/story/l4_nap_1.webp", scene: true, accept: ["the cat is sleepy", "sleepy", "sleep", "sleeping"]},
    {id: "st-cat-gets-in-bed", en: "The cat gets in bed.", ko: "고양이가 침대에 들어가.", pic: "🛏️", img: "img/story/l4_nap_2.webp", scene: true, accept: ["the cat gets in bed", "gets in bed", "in bed", "bed"]},
    {id: "st-frog-jumps-bed", en: "A frog jumps on the bed.", ko: "개구리가 침대 위로 뛰어올라.", pic: "🐸", img: "img/story/l4_nap_3.webp", scene: true, accept: ["a frog jumps on the bed", "jumps on the bed", "frog", "frogs"]},
    {id: "st-wake-up-cat", en: "Wake up, cat!", ko: "일어나, 고양이야!", pic: "🙀", img: "img/story/l4_nap_4.webp", scene: true, accept: ["wake up cat", "wake up", "wakeup", "wake"]},

    {id: "st-big-cake", en: "Here is a big cake.", ko: "여기 큰 케이크가 있어.", pic: "🎂", img: "img/story/l4_cake_1.webp", scene: true, accept: ["here is a big cake", "big cake", "cake", "cakes"]},
    {id: "st-cat-dog-sit", en: "The cat and the dog sit down.", ko: "고양이와 강아지가 앉아.", pic: "🐶", img: "img/story/l4_cake_2.webp", scene: true, accept: ["the cat and the dog sit down", "sit down", "cat and dog", "dog"]},
    {id: "st-one-two-three-blow", en: "One, two, three, blow!", ko: "하나, 둘, 셋, 후!", pic: "🕯️", img: "img/story/l4_cake_3.webp", scene: true, accept: ["one two three blow", "one two three", "blow", "blue"]},
    {id: "st-happy-birthday", en: "Happy birthday, cat!", ko: "생일 축하해, 고양이야!", pic: "🎉", img: "img/story/l4_cake_4.webp", scene: true, accept: ["happy birthday cat", "happy birthday", "birthday"]}
  ],
  lessons: [
    {id: "L4U1-1", title: "점프 점프", new: ["st-look-cat", "st-cat-can-jump", "st-jump-cat-jump", "st-oh-no"], review: []},
    {id: "L4U1-2", title: "데굴데굴 공", new: ["st-cat-has-ball", "st-ball-can-roll", "st-run-cat-run", "st-got-it"], review: ["st-cat-can-jump", "st-oh-no"]},
    {id: "L4U1-3", title: "상자 속 고양이", new: ["st-here-is-box", "st-cat-in-box", "st-here-comes-dog", "st-boo"], review: ["st-cat-has-ball", "st-got-it"]},
    {id: "L4U1-4", title: "바람과 모자", new: ["st-cat-red-hat", "st-here-comes-wind", "st-hat-goes-up", "st-hat-on-duck"], review: ["st-cat-in-box", "st-boo"]},
    {id: "L4U1-5", title: "낮잠 시간", new: ["st-cat-sleepy", "st-cat-gets-in-bed", "st-frog-jumps-bed", "st-wake-up-cat"], review: ["st-hat-goes-up", "st-hat-on-duck"]},
    {id: "L4U1-6", title: "생일 파티", new: ["st-big-cake", "st-cat-dog-sit", "st-one-two-three-blow", "st-happy-birthday"], review: ["st-cat-gets-in-bed", "st-wake-up-cat"]}
  ]
});
