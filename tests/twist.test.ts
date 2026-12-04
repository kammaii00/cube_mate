// 완성 섬 테스트: 도리도리 춤, 화면 연습, 소개 장면, 같이 해 보기, 벌써 다 맞은 큐브에서 꼭짓점 돌려 놓기
import { describe, expect, it } from 'vitest';
import { applyMoves, flipUpsideDown } from '../src/core/moves';
import { randomState } from '../src/core/scramble';
import { stepCheers } from '../src/course/cheer';
import { cycleState } from '../src/course/glide';
import { mixStep, mixedState } from '../src/course/lastTwist';
import { YELLOW_UP } from '../src/course/petal';
import { checkFace, remainingPieces } from '../src/course/practice';
import { TWIST, nextButton, press, type Puzzle } from '../src/course/puzzle';
import { isUp, makeTwist } from '../src/course/twist';
import { TWIST_SLIDES } from '../src/features/course/introTwist';
import { solveBeginner } from '../src/solver/beginner';
import { TOP_CORNERS } from '../src/solver/beginner/kidLast';
import { FORMULAS } from '../src/solver/beginner/lesson';

// 같은 결과가 나오도록 고정된 난수
function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}

// 반짝이는 버튼만 따라 눌러 목표에 닿는지
function follow(p: Puzzle): string {
  let s = p.state;
  for (let k = 0; k < 20 && !p.goal(s); k++) s = press(s, nextButton(s, p)!);
  return s;
}

// 윗면 노란색이 위를 보지 않는 꼭짓점 수
const sideways = (s: string) => TOP_CORNERS.filter((c) => s[c[0]] !== s[4]).length;

describe('도리도리 춤', () => {
  it('풀이 엔진 공식과 같고, 구호는 내려·아래 비켜·올려·아래 돌아와', () => {
    expect(TWIST).toEqual(FORMULAS.twist);
    expect(stepCheers(TWIST)).toEqual(['cheerDown', 'cheerBottomAway', 'cheerRaise', 'cheerBottomBack']);
  });

  it('소개: 제자리에서 도는 조각은 노란색이 위로 가고, 믿고 끝까지 하면 완성', () => {
    const { base, glide } = TWIST_SLIDES.twChange;
    expect(isUp(base)).toBe(false);
    expect(isUp(cycleState(base, glide.from, glide.to))).toBe(true);
    expect(sideways(TWIST_SLIDES.twGoal.base)).toBe(2);
    expect(applyMoves(TWIST_SLIDES.twTrust.base, TWIST_SLIDES.twTrust.moves)).toBe(YELLOW_UP);
    for (const s of [TWIST_SLIDES.twDance, TWIST_SLIDES.twUp]) expect(isUp(applyMoves(s.base, s.moves))).toBe(true);
  });
});

describe('화면 연습', () => {
  it('한 동작씩: 8버튼을 차례로 누르면 노란색이 위로', () => {
    for (let seed = 1; seed < 10; seed++) {
      const p = makeTwist('twist1', seeded(seed));
      expect(p.goal(p.state)).toBe(false);
      expect(p.goal(p.buttons.reduce(press, p.state))).toBe(true);
    }
  });

  it('반짝이는 버튼을 따라 누르면 풀린다', () => {
    for (let seed = 1; seed < 30; seed++)
      for (const kind of ['twistUp', 'twistNext'] as const) {
        const p = makeTwist(kind, seeded(seed * 7));
        expect(p.goal(p.state)).toBe(false);
        expect(p.goal(follow(p))).toBe(true);
      }
  });

  it('춤 도중에 윗줄을 돌리면 길이 없어 되돌리라고 한다', () => {
    const p = makeTwist('twistNext', seeded(5));
    expect(p.distance(press(press(p.state, 'twist'), 'U'))).toBe(Infinity);
  });
});

describe('같이 해 보기', () => {
  it('아무 큐브나 마지막까지 따라 하면 다 맞는다', () => {
    for (let k = 0; k < 20; k++) {
      const solution = solveBeginner(randomState(), { oneDance: true, kidLast: true });
      const last = remainingPieces(solution, 7).slice(-1)[0];
      const end = applyMoves(last.start, last.moves);
      expect([0, 1, 2, 3, 4, 5].every((f) => new Set(end.slice(f * 9, f * 9 + 9)).size === 1)).toBe(true);
    }
  });

  it('다 맞은 큐브는 꼭짓점 두 개만 돌려 놓고, 마지막 춤만 남는다', () => {
    const step = mixStep(YELLOW_UP);
    const mixed = mixedState(step);
    expect(sideways(mixed)).toBe(2);
    // 윗면 꼭짓점 밖은 그대로
    const corners = TOP_CORNERS.flat();
    expect([...mixed].every((c, i) => corners.includes(i) || c === YELLOW_UP[i])).toBe(true);
    const left = remainingPieces(solveBeginner(flipUpsideDown(mixed), { oneDance: true, kidLast: true }), 7);
    expect(left.map((p) => p.stage)).toEqual([7]);
    expect(left[0].chunks.map((c) => c.why)).toContain('twistDance');
    expect(sideways(applyMoves(left[0].start, left[0].moves))).toBe(0);
  });

  it('노란 면 확인은 8칸 모두', () => {
    expect(checkFace(7, 'DDDDDDDDD').ok).toBe(true);
    expect(checkFace(7, 'DDDDDDDDF')).toEqual({ ok: false, count: 7, total: 8 });
  });
});
