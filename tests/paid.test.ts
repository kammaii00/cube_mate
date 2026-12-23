// 무료/유료 경계 테스트: 무료판은 늘 열림, 출시판은 섬 0~2와 빨리 맞추기 처음 3번 뒤 하루 1번
import { describe, expect, it } from 'vitest';
import { FAST_FREE_FIRST, FREE_ISLANDS, canFastSolve, canIsland, isUnlocked, type PaidState } from '../src/paid/entitlement';
import { isReviewCode } from '../src/paid/review';

const base: PaidState = { unlocked: false, fastDone: 0, lastFastDay: '' };
const DAY = '2027-01-20';

describe('무료판', () => {
  it('언제나 전부 열려 있다', () => {
    expect(isUnlocked(base, false)).toBe(true);
    expect(canIsland(8, base, false)).toBe(true);
    expect(canFastSolve(DAY, { ...base, fastDone: 99, lastFastDay: DAY }, false)).toBe(true);
  });
});

describe('출시판 (안 샀을 때)', () => {
  it('섬 0~2만 열린다', () => {
    expect(canIsland(FREE_ISLANDS - 1, base, true)).toBe(true);
    expect(canIsland(FREE_ISLANDS, base, true)).toBe(false);
  });

  it('빨리 맞추기는 처음 3번은 같은 날에도 된다', () => {
    for (let n = 0; n < FAST_FREE_FIRST; n++) expect(canFastSolve(DAY, { ...base, fastDone: n, lastFastDay: DAY }, true)).toBe(true);
  });

  it('3번 뒤에는 하루 한 번', () => {
    const used = { ...base, fastDone: FAST_FREE_FIRST, lastFastDay: DAY };
    expect(canFastSolve(DAY, used, true)).toBe(false);
    expect(canFastSolve('2027-01-21', used, true)).toBe(true);
  });

  it('사면 다 열린다', () => {
    const paid = { ...base, unlocked: true, fastDone: 10, lastFastDay: DAY };
    expect(canIsland(8, paid, true)).toBe(true);
    expect(canFastSolve(DAY, paid, true)).toBe(true);
  });
});

describe('심사용 코드', () => {
  it('심사용 열림이면 출시판에서도 모든 섬이 열린다', () => {
    expect(canIsland(8, { ...base, review: true }, true)).toBe(true);
  });
  it('코드는 대소문자와 앞뒤 공백을 무시한다', () => {
    expect(isReviewCode('  Review-Cube-2026 ', true)).toBe(true);
    expect(isReviewCode('wrong', true)).toBe(false);
  });

  it('안드로이드가 아니면 맞는 코드도 통하지 않는다 (아이폰 심사 규정)', () => {
    expect(isReviewCode('review-cube-2026', false)).toBe(false);
    expect(isReviewCode('review-cube-2026')).toBe(false);
  });
});
