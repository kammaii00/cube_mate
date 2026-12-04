// 세 색 조각 섬 테스트: 빙글빙글 춤이 윗면 꼭짓점 셋만 옮기고, 화면 연습이 풀리며, 소개의 조각 옮기기와 같이 해 보기가 규칙대로인지
import { describe, expect, it } from 'vitest';
import { applyMoves } from '../src/core/moves';
import { randomState } from '../src/core/scramble';
import { stepCheers } from '../src/course/cheer';
import { cycleState } from '../src/course/glide';
import { guideChunks } from '../src/course/guide';
import { YELLOW_UP } from '../src/course/petal';
import { remainingPieces } from '../src/course/practice';
import { SWING, nextButton, press } from '../src/course/puzzle';
import { MOVING_CELLS, SPOT_CELLS, UNSWING, isSpotsDone, makeSpotQuestion, makeSpots, spotSteps } from '../src/course/spots';
import { SPOT_SLIDES } from '../src/features/course/introSpot';
import { solveBeginner } from '../src/solver/beginner';
import { cornerHomes } from '../src/solver/beginner/kidLast';
import { FORMULAS } from '../src/solver/beginner/lesson';

// 같은 결과가 나오도록 고정된 난수
function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}

describe('빙글빙글 춤', () => {
  it('풀이 엔진 공식과 같고, 구호는 비켜·올려·돌아와·왼쪽 올려·비켜·내려·돌아와·왼쪽 내려', () => {
    expect(SWING).toEqual(FORMULAS.swing);
    expect(stepCheers(SWING)).toEqual(['cheerAwayLeft', 'cheerRaise', 'cheerBack', 'cheerLeftRaise', 'cheerAwayLeft', 'cheerDown', 'cheerBack', 'cheerLeftDown']);
  });

  it('오른쪽 앞을 뺀 윗면 세 색 조각 칸만 바꾼다', () => {
    const before = applyMoves(YELLOW_UP, UNSWING);
    expect(cornerHomes(before)).toEqual([true, false, false, false]);
    for (let i = 0; i < 54; i++) if (!MOVING_CELLS.includes(i)) expect(before[i]).toBe(YELLOW_UP[i]);
  });

  it('소개의 세 조각 옮기기 끝 모습은 춤을 춘 모습과 같다', () => {
    const { base, glide } = SPOT_SLIDES.csSwap;
    expect(cycleState(base, glide.from, glide.to)).toBe(applyMoves(base, SWING));
  });

  it('소개의 규칙 장면은 끝까지 하면 모두 제자리', () => {
    for (const slide of [SPOT_SLIDES.csHold, SPOT_SLIDES.csAny]) expect(isSpotsDone(applyMoves(slide.base, slide.moves))).toBe(true);
    expect(cornerHomes(SPOT_SLIDES.csAny.base).some(Boolean)).toBe(false);
  });
});

describe('화면 연습', () => {
  it('빙글빙글 춤 8버튼을 차례로 누르면 모두 제자리', () => {
    const p = makeSpots('swing1', seeded(3));
    expect(p.goal(p.buttons.reduce(press, p.state))).toBe(true);
  });

  it('잡고 춤추기: 힌트 버튼만 따라가면 풀린다', () => {
    for (let seed = 1; seed < 80; seed++) {
      const p = makeSpots('swingHold', seeded(seed));
      expect(p.goal(p.state)).toBe(false);
      let s = p.state;
      for (let k = 0; k < 20 && !p.goal(s); k++) {
        const b = nextButton(s, p);
        expect(b).not.toBeNull();
        s = press(s, b!);
      }
      expect(p.goal(s)).toBe(true);
      expect(spotSteps(p.state)).toBeLessThan(Infinity);
    }
  });

  it('제자리 조각 찾기: 제자리는 보이는 곳의 조각 하나뿐', () => {
    for (let seed = 1; seed < 80; seed++) {
      const q = makeSpotQuestion(seeded(seed));
      expect(cornerHomes(q.state).filter(Boolean)).toHaveLength(1);
      expect(q.home).not.toContain(0);
      expect(q.home.every((i) => SPOT_CELLS.includes(i))).toBe(true);
    }
  });
});

describe('같이 해 보기', () => {
  it('섞은 큐브의 세 색 조각 단계는 큐브 잡기와 빙글빙글 춤만 쓰고 끝나면 모두 제자리', () => {
    for (let n = 0; n < 20; n++) {
      const solution = solveBeginner(randomState(), { oneDance: true, fullDaisy: true, kidLast: true });
      const pieces = remainingPieces(solution, 6);
      const last = pieces[pieces.length - 1];
      expect(isSpotsDone(applyMoves(last.start, last.moves))).toBe(true);
      for (const mission of solution.missions.filter((m) => m.stage === 6))
        for (const chunk of guideChunks(solution.start, mission)) expect(['spotHold', 'spotSwing', 'spotAny']).toContain(chunk.why);
    }
  });
});
