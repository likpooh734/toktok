// 직접 그린 그림 목록. tools/make-art.js가 만듭니다(직접 고치지 않기).
// 단어 id로 먼저 찾고(artById), 없으면 이모지로 찾습니다(art). 둘 다 없으면 이모지가 그대로 나옵니다.
Tok.content.artById = {
  'ph-igloo': 'igloo', 'cat': 'cat', 'dog': 'dog', 'fish': 'fish', 'bird': 'bird', 'rabbit': 'rabbit',
  'duck': 'duck', 'pig': 'pig', 'cow': 'cow', 'lion': 'lion', 'tiger': 'tiger', 'bear': 'bear',
  'monkey': 'monkey', 'frog': 'frog', 'horse': 'horse', 'sheep': 'sheep', 'elephant': 'elephant', 'mouse': 'mouse',
  'panda': 'panda', 'chicken': 'chicken', 'penguin': 'penguin', 'giraffe': 'giraffe', 'zebra': 'zebra', 'snake': 'snake',
  'turtle': 'turtle', 'whale': 'whale', 'dolphin': 'dolphin', 'octopus': 'octopus', 'shark': 'shark', 'bee': 'bee',
  'butterfly': 'butterfly', 'ant': 'ant', 'ladybug': 'ladybug', 'red': 'red', 'blue': 'blue', 'yellow': 'yellow',
  'green': 'green', 'orange': 'orange', 'purple': 'purple', 'pink': 'pink', 'black': 'black', 'white': 'white',
  'brown': 'brown', 'gray': 'gray', 'rainbow': 'rainbow', 'one': 'one', 'two': 'two', 'three': 'three',
  'four': 'four', 'five': 'five', 'six': 'six', 'seven': 'seven', 'eight': 'eight', 'nine': 'nine',
  'ten': 'ten', 'mom': 'mom', 'dad': 'dad', 'baby': 'baby', 'sister': 'sister', 'brother': 'brother',
  'grandma': 'grandma', 'grandpa': 'grandpa', 'family': 'family', 'friend': 'friend', 'home': 'home', 'apple': 'apple',
  'banana': 'banana', 'grapes': 'grapes', 'strawberry': 'strawberry', 'watermelon': 'watermelon', 'peach': 'peach', 'lemon': 'lemon',
  'cherry': 'cherry', 'pear': 'pear', 'pineapple': 'pineapple', 'orangefruit': 'orange-fruit', 'carrot': 'carrot', 'milk': 'milk',
  'water': 'water', 'bread': 'bread', 'egg': 'egg', 'rice': 'rice', 'cake': 'cake', 'cookie': 'cookie',
  'pizza': 'pizza', 'corn': 'corn', 'cheese': 'cheese', 'icecream': 'ice-cream', 'candy': 'candy', 'potato': 'potato',
  'tomato': 'tomato', 'onion': 'onion', 'mushroom': 'mushroom', 'hamburger': 'hamburger', 'juice': 'juice', 'donut': 'donut',
  'noodles': 'noodles', 'ph-apple': 'apple', 'ph-ball': 'ball', 'ph-car': 'car', 'ph-door': 'door', 'ph-egg': 'egg',
  'ph-foot': 'foot', 'ph-gift': 'gift', 'ph-hat': 'hat', 'ph-jeans': 'jeans', 'ph-key': 'key', 'ph-leaf': 'leaf',
  'ph-moon': 'moon', 'ph-nose': 'nose', 'ph-octopus': 'octopus', 'ph-pen': 'pen', 'ph-queen': 'queen', 'ph-robot': 'robot',
  'ph-sun': 'sun', 'ph-tree': 'tree', 'ph-umbrella': 'umbrella', 'ph-violin': 'violin', 'ph-watch': 'watch', 'ph-box': 'box',
  'ph-yo-yo': 'yo-yo', 'ph-zebra': 'zebra', 'rd-bat': 'bat', 'rd-map': 'map', 'rd-bag': 'bag', 'rd-van': 'van',
  'rd-bed': 'bed', 'rd-leg': 'leg', 'rd-web': 'web', 'rd-net': 'net', 'rd-lip': 'lip', 'rd-pin': 'pin',
  'rd-kid': 'kid', 'rd-dig': 'dig', 'rd-fox': 'fox', 'rd-pot': 'pot', 'rd-log': 'log', 'rd-hot': 'hot',
  'rd-bus': 'bus', 'rd-cup': 'cup', 'rd-nut': 'nut', 'rd-bug': 'bug', 's-hello': 'hello', 's-good-morning': 'good-morning',
  's-good-night': 'good-night', 's-see-you-later': 'see-you-later', 's-thank-you': 'thank-you', 's-i-am-sorry': 'sorry', 's-i-love-you': 'love', 's-help-me-please': 'help',
  's-i-like-apples': 'like-apple', 's-i-like-dogs': 'like-dog', 's-i-like-milk': 'like-milk', 's-i-like-pizza': 'like-pizza', 's-i-dont-like-onions': 'dont-like-onion', 's-i-dont-like-carrots': 'dont-like-carrot',
  's-i-dont-like-bugs': 'dont-like-bug', 's-i-dont-like-rain': 'dont-like-rain', 's-i-am-happy': 'happy', 's-i-am-sad': 'sad', 's-i-am-hungry': 'hungry', 's-i-am-sleepy': 'sleepy',
  's-i-am-hot': 'hot', 's-i-am-cold': 'cold', 's-i-am-angry': 'angry', 's-i-am-sick': 'sick', 's-i-see-a-cat': 'cat', 's-i-see-a-car': 'car',
  's-i-see-a-tree': 'tree', 's-i-see-a-star': 'star', 's-i-see-two-birds': 'two-birds', 's-i-see-three-fish': 'three-fish', 's-i-see-a-red-apple': 'apple', 's-i-see-a-yellow-banana': 'banana',
  's-i-can-run': 'run', 's-i-can-jump': 'jump', 's-i-can-swim': 'swim', 's-i-can-sing': 'sing', 's-i-want-water': 'water', 's-i-want-juice': 'juice',
  's-i-want-ice-cream': 'ice-cream', 's-i-want-cookies': 'cookie'
};
Tok.content.art = {
  '🐱': 'cat', '🐶': 'dog', '🐟': 'fish', '🐦': 'bird', '🐰': 'rabbit', '🦆': 'duck',
  '🐷': 'pig', '🐮': 'cow', '🦁': 'lion', '🐯': 'tiger', '🐻': 'bear', '🐵': 'monkey',
  '🐸': 'frog', '🐴': 'horse', '🐑': 'sheep', '🐘': 'elephant', '🐭': 'mouse', '🐼': 'panda',
  '🐔': 'chicken', '🐧': 'penguin', '🦒': 'giraffe', '🦓': 'zebra', '🐍': 'snake', '🐢': 'turtle',
  '🐳': 'whale', '🐬': 'dolphin', '🐙': 'octopus', '🦈': 'shark', '🐝': 'bee', '🦋': 'butterfly',
  '🐜': 'ant', '🐞': 'ladybug', '🔴': 'red', '🔵': 'blue', '🟡': 'yellow', '🟢': 'green',
  '🟠': 'orange', '🟣': 'purple', '🩷': 'pink', '⚫': 'black', '⚪': 'white', '🟤': 'brown',
  '🩶': 'gray', '🌈': 'rainbow', '1️⃣': 'one', '2️⃣': 'two', '3️⃣': 'three', '4️⃣': 'four',
  '5️⃣': 'five', '6️⃣': 'six', '7️⃣': 'seven', '8️⃣': 'eight', '9️⃣': 'nine', '🔟': 'ten',
  '👩': 'mom', '👨': 'dad', '👶': 'baby', '👧': 'sister', '👦': 'brother', '👵': 'grandma',
  '👴': 'grandpa', '👨‍👩‍👧‍👦': 'family', '🧑‍🤝‍🧑': 'friend', '🏡': 'home', '🍎': 'apple', '🍌': 'banana',
  '🍇': 'grapes', '🍓': 'strawberry', '🍉': 'watermelon', '🍑': 'peach', '🍋': 'lemon', '🍒': 'cherry',
  '🍐': 'pear', '🍍': 'pineapple', '🍊': 'orange-fruit', '🥕': 'carrot', '🥛': 'milk', '💧': 'water',
  '🍞': 'bread', '🥚': 'egg', '🍚': 'rice', '🍰': 'cake', '🍪': 'cookie', '🍕': 'pizza',
  '🌽': 'corn', '🧀': 'cheese', '🍦': 'ice-cream', '🍬': 'candy', '🥔': 'potato', '🍅': 'tomato',
  '🧅': 'onion', '🍄': 'mushroom', '🍔': 'hamburger', '🧃': 'juice', '🍩': 'donut', '🍜': 'noodles',
  '⚽': 'ball', '🚗': 'car', '🚪': 'door', '🦶': 'foot', '🎁': 'gift', '👒': 'hat',
  '👖': 'jeans', '🔑': 'key', '🍃': 'leaf', '🌙': 'moon', '👃': 'nose', '🖊️': 'pen',
  '👸': 'queen', '🤖': 'robot', '☀️': 'sun', '🌳': 'tree', '☂️': 'umbrella', '🎻': 'violin',
  '⌚': 'watch', '📦': 'box', '🪀': 'yo-yo', '🦇': 'bat', '🗺️': 'map', '👜': 'bag',
  '🚐': 'van', '🛏️': 'bed', '🦵': 'leg', '🕸️': 'web', '🥅': 'net', '👄': 'lip',
  '📌': 'pin', '🧒': 'kid', '⛏️': 'dig', '🦊': 'fox', '🍲': 'pot', '🪵': 'log',
  '🥵': 'hot', '🚌': 'bus', '☕': 'cup', '🥜': 'nut', '🐛': 'bug', '👋': 'hello',
  '🌞': 'good-morning', '🌛': 'good-night', '🙇': 'sorry', '❤️': 'love', '🆘': 'help', '🌧️': 'rain',
  '😊': 'happy', '😢': 'sad', '🍽️': 'hungry', '😴': 'sleepy', '🥶': 'cold', '😠': 'angry',
  '🤒': 'sick', '⭐': 'star', '🐦🐦': 'two-birds', '🐟🐟🐟': 'three-fish', '🏃': 'run', '🦘': 'jump',
  '🏊': 'swim', '🎤': 'ui-mic', '🔥': 'ui-fire', '⏰': 'ui-clock', '👗': 'ui-dress', '🔒': 'ui-lock',
  '🔍': 'ui-search', '🧱': 'ui-blocks', '🌱': 'ui-sprout', '🔤': 'ui-abc', '🐾': 'ui-paw', '🎨': 'ui-palette',
  '🔢': 'ui-123', '🔡': 'ui-abc', '📖': 'ui-book', '💛': 'love', '👀': 'ui-eyes', '💪': 'ui-strong',
  '🏠': 'home'
};
Tok.content.artUrl = (pic, id) => {
  const f = Tok.content.artById[id] || Tok.content.art[pic];
  return f ? `img/words/${f}.svg?v=${Tok.config.version}` : '';
};
// 레슨을 열 때 그 레슨에 나올 그림만 미리 받기
Tok.content.preloadArt = steps => {
  const ids = new Set((JSON.stringify(steps).match(/"[\w-]+"/g) || []).map(s => s.slice(1, -1)));
  ids.forEach(id => {
    if (Tok.content.artById[id]) { new Image().src = Tok.content.artUrl('', id); return; }
    const w = Tok.engine?.lesson?.word(id);   // 이야기 장면 그림처럼 파일을 직접 적은 그림
    if (w?.img) new Image().src = w.img + (w.img.includes('?') ? '' : '?v=' + Tok.config.version);
  });
};
