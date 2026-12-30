// 직접 그린 그림 목록: 이모지 → img/words/ 안의 파일 이름. 여기에 있으면 이모지 대신 그림이 나옵니다.
Tok.content.art = {
  '🐱': 'cat', '🐶': 'dog', '🐟': 'fish', '🐦': 'bird', '🦁': 'lion', '🐯': 'tiger',
  '🐻': 'bear', '🐭': 'mouse', '🐰': 'rabbit', '🐳': 'whale', '🐬': 'dolphin', '🦈': 'shark'
};
Tok.content.artUrl = pic => Tok.content.art[pic] ? `img/words/${Tok.content.art[pic]}.svg?v=${Tok.config.version}` : '';
Object.keys(Tok.content.art).forEach(p => { new Image().src = Tok.content.artUrl(p); }); // 미리 받아 두기
