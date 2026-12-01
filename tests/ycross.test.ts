// 노란 십자 섬 테스트: 샌드위치 춤 화면 연습이 풀리고, 같이 해 보기가 "모양 맞춰 잡고 춤" 규칙을 지키는지
import { describe, expect, it } from 'vitest';
import { applyMoves } from '../src/core/moves';
import { randomState } from '../src/core/scramble';
import { stepCheers } from '../src/course/cheer';
import { guideChunks } from '../src/course/guide';
import { checkCenter, checkFace, remainingPieces } from '../src/course/practice';
import { SANDWICH, nextButton, press } from '../src/course/puzzle';
import { TOP_EDGES, UNSANDWICH, makeYCross, yellowShape } from '../src/course/ycross';
import { YELLOW_UP } from '../src/course/petal';
import { solveBeginner } from '../src/solver/beginner';

// 같은 결과가 나오도록 고정된 난수
function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}

describe('샌드위치 춤', () => {
  it('기울여 + 오른손 춤 + 세워 구호', () => {
    expect(stepCheers(SANDWICH)).toEqual(['cheerTilt', 'cheerRaise', 'cheerAwayLeft', 'cheerDown', 'cheerBack', 'cheerStand']);
  });

  it('가로 막대 → 십자, 뒤·왼쪽 ㄱ자 → 가로 막대, 1·2층은 그대로', () => {
    const line = applyMoves(YELLOW_UP, UNSANDWICH);
    expect(yellowShape(line)).toBe('line');
    expect(line[3]).toBe('D');
    expect(applyMoves(line, SANDWICH)).toBe(YELLOW_UP);
    const l = applyMoves(line, UNSANDWICH);
    expect(yellowShape(l)).toBe('l');
    expect([l[1], l[3]]).toEqual(['D', 'D']);
    expect(applyMoves(l, SANDWICH)).toBe(line);
  });
});

describe('노란 십자 화면 연습', () => {
  it('춤 한 번 문제는 기울여 · 오른손 춤 · 세워 3버튼을 차례로 누르면 노란 십자', () => {
    const puzzle = makeYCross('sandwich1', seeded(2));
    expect(puzzle.buttons).toEqual(['F', 'dance', "F'"]);
    expect(puzzle.goal(puzzle.state)).toBe(false);
    expect(puzzle.goal(puzzle.buttons.reduce((s, b) => press(s, b), puzzle.state))).toBe(true);
  });

  it('모양 맞추기·점 문제는 힌트 버튼만 따라가면 풀리고, 점 문제는 점에서 시작한다', () => {
    for (const kind of ['sandwichHold', 'sandwichDot'] as const)
      for (let seed = 1; seed < 15; seed++) {
        const puzzle = makeYCross(kind, seeded(seed));
        expect(puzzle.goal(puzzle.state)).toBe(false);
        if (kind === 'sandwichDot') expect(yellowShape(puzzle.state)).toBe('dot');
        let state = puzzle.state;
        for (let k = 0; k < 7 && !puzzle.goal(state); k++) state = press(state, nextButton(state, puzzle)!);
        expect(puzzle.goal(state)).toBe(true);
      }
  });
});

describe('노란 십자 같이 해 보기', () => {
  it('샌드위치 춤은 점이거나, ㄱ자가 뒤·왼쪽이거나, 막대가 가로일 때만 춘다', () => {
    for (let k = 0; k < 40; k++) {
      const solution = solveBeginner(randomState(), { oneDance: true });
      const mission = solution.missions.find((m) => m.stage === 4);
      if (!mission) continue; // 2층까지 맞추니 노란 십자가 저절로 된 경우
      let state = remainingPieces(solution, 3).reduce((s, p) => applyMoves(s, p.moves), solution.start);
      for (const chunk of guideChunks(state, mission)) {
        if (chunk.slide === 'sandwich') {
          const [back, left, right] = TOP_EDGES.map((i) => state[i] === 'D');
          const shape = yellowShape(state);
          expect(shape === 'dot' || (shape === 'l' && back && left) || (shape === 'line' && left && right)).toBe(true);
          expect(chunk.why).toBe(shape === 'dot' ? 'shapeDot' : shape === 'l' ? 'shapeL' : 'shapeLine');
        } else expect(chunk.why).toBe('shapeTurn');
        state = applyMoves(state, chunk.moves);
      }
      expect(yellowShape(state)).toBe('cross');
    }
  });

  it('노란 십자 확인은 노란 면의 십자 4칸을 본다', () => {
    expect(checkCenter(4)).toBe('D');
    expect(checkFace(4, 'XDXDDDXDX').ok).toBe(true);
    expect(checkFace(4, 'DDDDDDDDU').ok).toBe(true);
    expect(checkFace(4, 'XDXDDDXUX').ok).toBe(false);
  });
});
