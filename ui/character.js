// 캐릭터 그림: 고양이 3마리 중 아이가 고른 한 마리. 그림 파일은 img/cats/{고양이}_{단계}_{옷}.webp
window.Tok = window.Tok || {};
Tok.ui = Tok.ui || {};
{
const STAGES = ['baby', 'baby', 'child', 'adult'];   // 먹이 단계(1 아기, 2 어린이, 3 어른) → 파일 이름
const cfg = () => Tok.config.character;

function src({ cat, stage = 1, outfit = null }) {
  const c = cfg().cats.find(x => x.id === (cat || Tok.state.character.cat)) || cfg().cats[0];
  const o = cfg().outfits.find(x => x.id === outfit);
  return `img/cats/${c.id}_${STAGES[stage]}_${o ? o.file : 'plain'}.webp`;
}

// opts: { cat: 정하지 않으면 고른 고양이, stage: 1~3, outfit: 옷 id, anim: 'bounce'|'jump'|'munch'|'grow', label }
Tok.ui.character = function (opts = {}) {
  const { esc } = Tok.ui.dom;
  return `<span class="char char-${opts.anim || 'still'} cat-${opts.stage || 1}" role="img" aria-label="${esc(opts.label || '고양이 친구')}"><img src="${src(opts)}" alt="" data-emo="🐱" draggable="false" decoding="sync"></span>`;
};
// 곧 나올 모습을 미리 받아 두기(자라는 순간에 빈 화면이 보이지 않게)
Tok.ui.character.preload = opts => { new Image().src = src(opts); };
}
