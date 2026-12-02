// 노란 십자 섬 테스트: 샌드위치 춤 화면 연습이 풀리고, 같이 해 보기가 "모양 맞춰 잡고 춤" 규칙을 지키는지
import { describe, expect, it } from 'vitest';
import { applyMoves } from '../src/core/moves';
import { randomState } from '../src/core/scramble';
import { stepCheers } from '../src/course/cheer';
import { guideChunks } from '../src/course/guide';
import { checkCenter, checkFace, remainingPieces } from '../src/course/practice';
import { SANDWICH, buttonMoves, nextButton, press } from '../src/course/puzzle';
import { UNSANDWICH, isHeldRight, isYellowCross, makeYCross, ruleSteps, ycrossPath, yellowShape } from '../src/course/ycross';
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

describe('큐브 통째로 돌리기 되돌리기', () => {
  it('y를 누르고 되돌리면 원래 모습으로 돌아온다 (화면이 꺼지던 버그)', () => {
    const puzzle = makeYCross('sandwichDot', seeded(3));
    for (const button of ['y', "y'"] as const) {
      const forward = buttonMoves(button);
      const back = buttonMoves(button, true);
      expect(applyMoves(applyMoves(puzzle.state, forward), back)).toBe(puzzle.state);
    }
  });
});

describe('노란 십자 화면 연습', () => {
  it('춤 한 번 문제는 기울여 · 오른손 춤 · 세워 3버튼을 차례로 누르면 노란 십자', () => {
    const puzzle = makeYCross('sandwich1', seeded(2));
    expect(puzzle.buttons).toEqual(['F', 'dance', "F'"]);
    expect(puzzle.goal(puzzle.state)).toBe(false);
    expect(puzzle.goal(puzzle.buttons.reduce((s, b) => press(s, b), puzzle.state))).toBe(true);
  });

  it('가운데만 노랄 때 문제는 점에서 시작하고, 힌트 버튼만 따라가면 풀린다', () => {
    for (let seed = 1; seed < 15; seed++) {
      const puzzle = makeYCross('sandwichDot', seeded(seed));
      expect(puzzle.buttons).toEqual(['y', "y'", 'sandwich']);
      expect(puzzle.goal(puzzle.state)).toBe(false);
      expect(yellowShape(puzzle.state)).toBe('dot');
      let state = puzzle.state;
      for (let k = 0; k < 7 && !puzzle.goal(state); k++) state = press(state, nextButton(state, puzzle)!);
      expect(puzzle.goal(state)).toBe(true);
    }
  });

  it('점에서 춤을 한 번 추면 바르게 안 잡힌 모양이 생겨서, 큐브를 돌려 잡아야 한다 (일부러 돌려야 하는 상황)', () => {
    for (let seed = 1; seed < 15; seed++) {
      const puzzle = makeYCross('sandwichDot', seeded(seed));
      const after = press(puzzle.state, 'sandwich');
      expect(['l', 'line']).toContain(yellowShape(after));
      expect(isHeldRight(after)).toBe(false);
      // 큐브를 통째로 돌리면(y 한두 번) 바르게 잡히고, 모양은 그대로다
      const turned = [['y'], ["y'"], ['y', 'y']].map((t) => applyMoves(after, t as never)).filter(isHeldRight);
      expect(turned.length).toBeGreaterThan(0);
      expect(yellowShape(turned[0])).toBe(yellowShape(after));
    }
  });

  it('돌려서 바르게 잡는 도중에는 한 번 돌릴 때마다 가까워진다 ("앗 멀어졌어"가 나오면 안 된다)', () => {
    for (let seed = 1; seed < 15; seed++) {
      const puzzle = makeYCross('sandwichDot', seeded(seed));
      const after = press(puzzle.state, 'sandwich');
      expect(isHeldRight(after)).toBe(false);
      // 어느 쪽으로든 큐브를 한 번 돌리면 그다음 규칙 길이가 줄어든다
      for (const turn of ['y', "y'"] as const) {
        const once = press(after, turn);
        if (isHeldRight(once) || ruleSteps(once) < ruleSteps(after)) continue;
        throw new Error('한 번 돌렸는데 멀어짐');
      }
      expect(ruleSteps(press(after, 'y'))).toBeLessThan(puzzle.distance(after));
      expect(ruleSteps(press(after, "y'"))).toBeLessThan(puzzle.distance(after));
    }
  });

  it('바르게 잡고 춤추는 규칙대로 하면 점에서도 십자가 된다', () => {
    for (let seed = 1; seed < 15; seed++) {
      const puzzle = makeYCross('sandwichDot', seeded(seed));
      expect(isYellowCross(applyMoves(puzzle.state, ycrossPath(puzzle.state)))).toBe(true);
    }
  });
});

describe('노란 십자 같이 해 보기', () => {
  it('샌드위치 춤은 가운데만 노랗거나 바르게 잡았을 때만 추고, 모양이 있는데 아니면 큐브를 통째로 돌려 잡는다', () => {
    for (let k = 0; k < 40; k++) {
      const solution = solveBeginner(randomState(), { oneDance: true });
      const mission = solution.missions.find((m) => m.stage === 4);
      if (!mission) continue; // 2층까지 맞추니 노란 십자가 저절로 된 경우
      let state = remainingPieces(solution, 3).reduce((s, p) => applyMoves(s, p.moves), solution.start);
      for (const chunk of guideChunks(state, mission)) {
        if (chunk.slide === 'sandwich') {
          const shape = yellowShape(state);
          expect(shape === 'dot' || isHeldRight(state)).toBe(true);
          expect(chunk.why).toBe(shape === 'dot' ? 'shapeDot' : shape === 'l' ? 'shapeL' : 'shapeLine');
        } else {
          expect(chunk.why).toBe('shapeTurn');
          expect(chunk.moves.every((m) => m[0] === 'y')).toBe(true);
        }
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
