// 직접 그린 그림 목록: 이모지 → img/words/ 안의 파일 이름. 여기에 있으면 이모지 대신 그림이 나옵니다.
Tok.content.art = {
  '🐱': 'cat', '🐶': 'dog', '🐟': 'fish', '🐦': 'bird', '🐰': 'rabbit', '🦆': 'duck',
  '🐷': 'pig', '🐮': 'cow', '🦁': 'lion', '🐯': 'tiger', '🐻': 'bear', '🐵': 'monkey',
  '🐸': 'frog', '🐴': 'horse', '🐑': 'sheep', '🐘': 'elephant', '🐭': 'mouse', '🐼': 'panda',
  '🐔': 'chicken', '🐧': 'penguin', '🦒': 'giraffe', '🦓': 'zebra', '🐍': 'snake', '🐢': 'turtle',
  '🐳': 'whale', '🐬': 'dolphin', '🐙': 'octopus', '🦈': 'shark', '🐝': 'bee', '🦋': 'butterfly',
  '🐜': 'ant', '🐞': 'ladybug'
};
Tok.content.artUrl = pic => Tok.content.art[pic] ? `img/words/${Tok.content.art[pic]}.svg?v=${Tok.config.version}` : '';
Object.keys(Tok.content.art).forEach(p => { new Image().src = Tok.content.artUrl(p); }); // 미리 받아 두기
