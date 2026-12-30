// 그림 목록 만들기: node tools/make-art.js <art-map.json 경로>
// 단어 id → 파일(byId), 이모지 → 파일(byEmoji) 짝을 content/art.js에 적습니다. img/words/에 없는 파일이 있으면 알려 주고 멈춥니다.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const map = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const all = [...Object.values(map.byId), ...Object.values(map.byEmoji)];
const missing = [...new Set(all)].filter(f => !fs.existsSync(path.join(root, 'img/words', f + '.svg')));
if (missing.length) { console.log('파일 없음:', missing.join(' ')); process.exit(1); }
const obj = (name, m) => {
  const items = Object.entries(m).map(([k, v]) => `'${k}': '${v}'`), lines = [];
  for (let i = 0; i < items.length; i += 6) lines.push('  ' + items.slice(i, i + 6).join(', '));
  return `Tok.content.${name} = {\n${lines.join(',\n')}\n};\n`;
};
fs.writeFileSync(path.join(root, 'content/art.js'), `// 직접 그린 그림 목록. tools/make-art.js가 만듭니다(직접 고치지 않기).
// 단어 id로 먼저 찾고(artById), 없으면 이모지로 찾습니다(art). 둘 다 없으면 이모지가 그대로 나옵니다.
${obj('artById', map.byId)}${obj('art', map.byEmoji)}Tok.content.artUrl = (pic, id) => {
  const f = Tok.content.artById[id] || Tok.content.art[pic];
  return f ? \`img/words/\${f}.svg?v=\${Tok.config.version}\` : '';
};
// 레슨을 열 때 그 레슨에 나올 그림만 미리 받기
Tok.content.preloadArt = steps => {
  const ids = new Set((JSON.stringify(steps).match(/"[\\w-]+"/g) || []).map(s => s.slice(1, -1)));
  ids.forEach(id => { if (Tok.content.artById[id]) new Image().src = Tok.content.artUrl('', id); });
};
`);
console.log('단어', Object.keys(map.byId).length, '이모지', Object.keys(map.byEmoji).length);
