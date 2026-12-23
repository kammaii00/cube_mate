// 빨리 맞추기에서 다음 회전으로 넘어갈 때 붙일 응원 음성을 고른다 (화면과 무관한 순수 로직)

/** 이만큼 돌릴 때마다 한 번만 칭찬한다 (매번 칭찬하면 정신없어서) */
const PRAISE_EVERY = 5;
/** 무작위로 들려줄 짧은 칭찬 */
const PRAISES = Array.from({ length: 10 }, (_, i) => `guidePraise${i + 1}`);
let lastPraise = '';

// 바로 전 칭찬과 겹치지 않게 칭찬 하나를 무작위로 고른다
function pickPraise(): string {
  const choices = PRAISES.filter((p) => p !== lastPraise);
  lastPraise = choices[Math.floor(Math.random() * choices.length)];
  return lastPraise;
}

// 회전 s번을 마쳤을 때 들려줄 응원 음성 (없으면 null). 절반·마지막 직전은 정해진 말이고,
// 칭찬은 5번마다 한 번, 절반·마지막 말과 바로 붙는 곳은 건너뛴다
export function cheerFor(s: number, total: number): string | null {
  const half = Math.floor(total / 2);
  if (total - s === 1) return 'guideLast';
  if (s === half) return 'guideHalf';
  if (s % PRAISE_EVERY !== 0 || Math.abs(s - half) < 2 || total - s < 3) return null;
  return pickPraise();
}
