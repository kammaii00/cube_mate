// 빨리 맞추기에서 다음 회전으로 넘어갈 때 붙일 응원 음성을 고른다 (화면과 무관한 순수 로직)

/** 한 구간(처음~절반, 절반~마지막)이 이보다 짧으면 칭찬을 한 번만, 더 짧으면 안 한다 (매번 칭찬하면 정신없어서) */
const TWO_PRAISES_FROM = 6;
const ONE_PRAISE_FROM = 4;
/** 무작위로 들려줄 짧은 칭찬 */
const PRAISES = Array.from({ length: 10 }, (_, i) => `guidePraise${i + 1}`);
let lastPraise = '';

// 바로 전 칭찬과 겹치지 않게 칭찬 하나를 무작위로 고른다
function pickPraise(): string {
  const choices = PRAISES.filter((p) => p !== lastPraise);
  lastPraise = choices[Math.floor(Math.random() * choices.length)];
  return lastPraise;
}

// from번째와 to번째 사이를 고르게 나눠 칭찬할 곳을 정한다 (길면 두 곳, 짧으면 가운데 한 곳, 아주 짧으면 없음)
function praiseSpots(from: number, to: number): number[] {
  const length = to - from;
  if (length < ONE_PRAISE_FROM) return [];
  if (length < TWO_PRAISES_FROM) return [from + Math.round(length / 2)];
  return [from + Math.round(length / 3), from + Math.round((length * 2) / 3)];
}

// 회전 s번을 마쳤을 때 들려줄 응원 음성 (없으면 null). 절반·마지막 직전은 정해진 말이고,
// 칭찬은 절반 말 앞뒤로 두 번씩 고르게 나온다 (22번 풀이면 4·7번째, 14·18번째)
export function cheerFor(s: number, total: number): string | null {
  const half = Math.floor(total / 2);
  const last = total - 1;
  if (s === last) return 'guideLast';
  if (s === half) return 'guideHalf';
  return [...praiseSpots(0, half), ...praiseSpots(half, last)].includes(s) ? pickPraise() : null;
}
