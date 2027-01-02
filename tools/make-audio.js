// audio/ 안의 mp3로 소리 목록(audio/list.js)과 느린 소리(audio/slow/)를 만듭니다. 실행: node tools/make-audio.js (ffmpeg 필요)
// 파일 이름 규칙: 단어는 그대로(ice cream → ice-cream.mp3), 알파벳은 letter-a.mp3, 칭찬·문장은 say-….mp3
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
process.chdir(path.join(__dirname, '..'));
const c = { console, addEventListener() {}, document: { createElement: () => ({}), head: { appendChild() {} } } };
c.window = c; vm.createContext(c);
const run = f => vm.runInContext(fs.readFileSync(f, 'utf8'), c);
['config.js', 'content/list.js', 'content/phrases.js'].forEach(run);
c.Tok.content.files.forEach(f => run('content/' + f));
const C = c.Tok.content, P = C.phrases, units = Object.values(C.levels).flatMap(l => l.units);
const slug = t => t.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const want = {}, orig = {};
const add = (text, file) => { orig[text.toLowerCase()] ??= text; want[text.toLowerCase()] ??= file + '.mp3'; };
add('Good job!', 'good'); add('Great!', 'great');
units.forEach(u => { u.words.forEach(w => add(w.en, slug(w.en))); u.lessons.forEach(l => l.trace && add(l.trace, 'letter-' + l.trace.toLowerCase())); });
// 레벨 4 낱말 블록: 문장 속 낱말 하나하나(look.mp3 …). 관사 a는 알파벳 소리와 따로 a-word.mp3(목록 글자 "a.")
const toks = en => en.replace(/[^A-Za-z' ]+/g, ' ').trim().split(/\s+/).filter(Boolean).map(t => t.toLowerCase());
units.filter(u => u.kind === 'story').forEach(u => u.words.forEach(w => toks(w.en).forEach(t => t === 'a' ? add('a.', 'a-word') : add(t, slug(t)))));
C.placement.forEach(p => { const t = p.sentence || p.word || p.answer.en; add(t, slug(t)); });
[...P.praiseEn, ...P.softEn, ...Object.values(P.doneEn), ...[3, 7, 14].map(n => n + ' days in a row!')].forEach(t => add(t, 'say-' + slug(t)));
Object.entries(C.koClips).forEach(([t, f]) => add(t, f));
fs.mkdirSync('audio/slow', { recursive: true });
const have = {}, missing = [];
for (const [t, f] of Object.entries(want)) {
  if (!fs.existsSync('audio/' + f)) { missing.push(f); continue; }
  have[t] = f;
  if (!/^(say-|good\.|great\.|ko-)/.test(f)) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', 'audio/' + f, '-af', 'atempo=0.72', '-b:a', '64k', 'audio/slow/' + f]);
}
fs.writeFileSync('audio/list.js', '// tools/make-audio.js가 만든 파일. 글자(소문자) → audio/ 안의 파일\nTok.content.sounds = ' + JSON.stringify(have, null, 1) + ';\n');
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(Object.entries(want).filter(([, f]) => missing.includes(f)).map(([text, file]) => ({ file, text: orig[text] })), null, 1)); // 없는 소리 목록 저장
console.log(`있음 ${Object.keys(have).length}, 없음 ${missing.length}`, missing.join(' '));
