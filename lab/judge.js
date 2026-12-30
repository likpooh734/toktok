// 너그러운 판정: 레슨 단어 중 목표 단어가 가장 가깝고, 2등과 차이가 나면 통과.
// 기준값은 합성 목소리로 맞춘 것이라, 실제 아이 목소리 기록을 보고 다시 조정해야 합니다.
export const MIN_SCORE = -13, MIN_MARGIN = 2.5;
// 'pass' 통과 / 'other' 레슨의 다른 단어로 분명히 들림 / 'unsure' 잘 못 들음(틀림으로 세지 않고 다시 기회를 줌)
export function judge(target, r) {
  const [a, b] = r.ranked;
  if (!(a.score > MIN_SCORE && a.score - b.score >= MIN_MARGIN)) return 'unsure';
  return a.word === target ? 'pass' : 'other';
}
