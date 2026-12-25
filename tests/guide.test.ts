import { describe, expect, it } from 'vitest';
import { cheerFor } from '../src/features/guide/cheerVoice';
import { NEXT_AFTER, REPLAY_AFTER, nudgeFor } from '../src/features/guide/useIdleNudge';

// 회전 total번 동안 나오는 응원 음성들을 [몇 번째 뒤, 이름]으로 모은다
const cheers = (total: number) =>
  Array.from({ length: total - 1 }, (_, i) => [i + 1, cheerFor(i + 1, total)] as const).filter(([, name]) => name);

describe('빨리 맞추기 응원 음성', () => {
  it('22번 돌릴 때 절반 말 앞뒤로 칭찬이 두 번씩 나온다', () => {
    expect(cheers(22).map(([s]) => s)).toEqual([4, 7, 11, 14, 18, 21]);
    expect(cheers(22).filter(([, name]) => name?.startsWith('guidePraise')).map(([s]) => s)).toEqual([4, 7, 14, 18]);
    expect(cheerFor(11, 22)).toBe('guideHalf');
    expect(cheerFor(21, 22)).toBe('guideLast');
  });
  it('회전 수가 달라도 응원이 연달아 나오지 않는다', () => {
    for (let total = 6; total <= 22; total++) {
      const at = cheers(total).map(([s]) => s);
      at.slice(1).forEach((s, i) => expect(s - at[i]).toBeGreaterThan(1));
    }
  });
});

describe('머뭇거릴 때 반짝일 버튼', () => {
  it('다시 보기 → 다음 순서로 바뀌고, 다시 볼 회전이 없으면 바로 다음', () => {
    expect(nudgeFor(REPLAY_AFTER - 1, true)).toBeNull();
    expect(nudgeFor(REPLAY_AFTER, true)).toBe('replay');
    expect(nudgeFor(NEXT_AFTER, true)).toBe('next');
    expect(nudgeFor(REPLAY_AFTER, false)).toBe('next');
  });
});
