// 옆 색 섬 테스트: 자리 바꾸기 춤이 앞·왼쪽 옆 색만 바꾸고, 화면 연습이 풀리며, 꼬마 코스 풀이가 "맞춰 보고 오른쪽·뒤에 두고 춤" 규칙을 지키는지
import { swapState } from '../src/course/glide';
import { describe, expect, it } from 'vitest';
import { applyMoves } from '../src/core/moves';
import { randomState } from '../src/core/scramble';
import { stepCheers } from '../src/course/cheer';
import { guideChunks } from '../src/course/guide';
import { remainingPieces } from '../src/course/practice';
import { FISH, nextButton, press } from '../src/course/puzzle';
import { YELLOW_UP } from '../src/course/petal';
import { UNFISH, isSidesDone, matchShine, makeSides, sideEdgesOnly, sideMatches, sideSteps, sidesPlan } from '../src/course/sides';
import { FORMULAS } from '../src/solver/beginner/lesson';
import { solveBeginner } from '../src/solver/beginner';

// 같은 결과가 나오도록 고정된 난수
function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}

describe('자리 바꾸기 춤', () => {
  it('풀이 엔진 공식과 같고, 구호는 올려·왼쪽 비켜·내려·왼쪽 비켜·올려·왼쪽 두 번·내려·왼쪽 비켜', () => {
    expect(FISH).toEqual(FORMULAS.fishDance);
    expect(stepCheers(FISH)).toEqual(['cheerRaise', 'cheerAwayLeft', 'cheerDown', 'cheerAwayLeft', 'cheerRaise', 'cheerAwayTwice', 'cheerDown', 'cheerAwayLeft']);
  });

  it('오른쪽·뒤 옆 색은 그대로, 앞·왼쪽만 바꾸고 1·2층과 노란 십자는 그대로', () => {
    const swapped = applyMoves(YELLOW_UP, UNFISH);
    expect(sideMatches(swapped)).toEqual([true, false, true, false]);
    expect(isSidesDone(applyMoves(swapped, FISH))).toBe(true);
    for (const i of [1, 3, 5, 7]) expect(swapped[i]).toBe('D');
    for (let i = 9; i < 54; i++) if (![9, 10, 11, 18, 19, 20, 36, 37, 38, 45, 46, 47].includes(i)) expect(swapped[i]).toBe(YELLOW_UP[i]);
  });
});

describe('화면 연습', () => {
  it('자리 바꾸기 춤 8버튼을 차례로 누르면 옆 색 완성', () => {
    const p = makeSides('fish1', seeded(3));
    expect(p.guided).toBe(true);
    expect(p.goal(p.buttons.reduce(press, p.state))).toBe(true);
  });

  it('맞춰 보고 춤추기: 힌트 버튼만 따라가면 풀리고, 늘 춤이 한 번은 필요하다', () => {
    for (let seed = 1; seed < 80; seed++) {
      const p = makeSides('fishHold', seeded(seed));
      expect(p.goal(p.state)).toBe(false);
      let s = p.state;
      let danced = false;
      for (let k = 0; k < 20 && !p.goal(s); k++) {
        const b = nextButton(s, p);
        expect(b).not.toBeNull();
        danced ||= b === 'fish';
        s = press(s, b!);
      }
      expect(p.goal(s)).toBe(true);
      expect(danced).toBe(true);
      expect(sidesPlan(p.state).length).toBeGreaterThan(0);
      expect(sideSteps(p.state)).toBeLessThan(Infinity);
    }
  });
});

describe('같이 해 보기 (꼬마 코스 풀이)', () => {
  it('섞은 큐브를 끝까지 풀고, 옆 색 단계는 맞춰 보기·잡기·자리 바꾸기 춤(많아야 2번)만 쓴다', () => {
    for (let n = 0; n < 150; n++) {
      const sol = solveBeginner(randomState(), { oneDance: true, kidLast: true });
      const steps = remainingPieces({ start: sol.start, moves: sol.moves, missions: sol.missions }, 5).filter((p) => p.stage === 5);
      expect(steps.length).toBeLessThanOrEqual(1);
      for (const step of steps) {
        const chunks = guideChunks(step.start, sol.missions.find((m) => m.stage === 5)!);
        expect(chunks.every((c) => ['sideTurn', 'sideHold', 'sideSwap', 'sideAny'].includes(c.why))).toBe(true);
        expect(chunks.filter((c) => c.slide === 'fish').reduce((k, c) => k + c.reps, 0)).toBeLessThanOrEqual(2);
        // 잡고 추는 춤 앞에서는 맞는 두 개가 늘 오른쪽·뒤에 있다
        let s = step.start;
        for (const c of chunks) {
          if (c.why === 'sideSwap') expect(sideMatches(s)).toEqual([true, false, true, false]);
          s = applyMoves(s, c.moves);
        }
        expect(isSidesDone(s)).toBe(true);
      }
    }
  });
});

describe('자리 바꾸기 소개 그림', () => {
  it('두 조각이 자리만 바꾼 모습이 춤을 춘 결과와 같다', () => {
    const base = sideEdgesOnly(applyMoves(YELLOW_UP, UNFISH));
    expect(swapState(base, [7, 19], [3, 37])).toBe(sideEdgesOnly(applyMoves(base, FISH)));
  });
});

describe('자리 바꾸기 춤 버튼 연습', () => {
  it('반짝이는 칸은 어긋난 앞·왼쪽 조각 둘뿐', () => {
    for (let k = 0; k < 20; k++) {
      const p = makeSides('fish1');
      expect(p.cells).toEqual([19, 37]);
      expect(sideMatches(p.state)).toEqual([true, false, true, false]);
    }
  });
});

describe('맞춰 보고 춤추기 반짝임', () => {
  it('두 개가 맞으면 맞는 옆 칸과 가운데만 반짝인다', () => {
    expect(matchShine(sideEdgesOnly(applyMoves(YELLOW_UP, UNFISH)))).toEqual([46, 49, 10, 13]);
  });
  it('맞는 게 두 개보다 적으면 그대로 둔다', () => {
    expect(matchShine(applyMoves(YELLOW_UP, ['U']))).toBeNull();
  });
});
