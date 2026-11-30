// 2층 섬 테스트: 화면 연습 문제(미끄럼틀 춤)가 풀리고, 모서리가 제대로 놓여 있는지
import { describe, expect, it } from 'vitest';
import { glideState } from '../src/course/glide';
import { FR, SLIDE_FRONT, SLIDE_RIGHT, TOP_LAYER, cheerOf, layer2Setup, makeLayer2 } from '../src/course/layer2';
import { followCells } from '../src/course/pieces';

/** 윗층 칸 */
const TOP_CELLS = TOP_LAYER;
import { YELLOW_UP } from '../src/course/petal';
import { nextButton, press } from '../src/course/puzzle';
import { applyMoves } from '../src/core/moves';
import { randomState } from '../src/core/scramble';
import { checkFace, remainingPieces } from '../src/course/practice';
import { solveBeginner } from '../src/solver/beginner';

// 같은 결과가 나오도록 고정된 난수
function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
}

describe('2층 화면 연습 (미끄럼틀 춤)', () => {
  it('노란색이 위인 큐브의 윗면 가운데는 노랑(D)이다', () => {
    expect(YELLOW_UP[4]).toBe('D');
  });

  it('오른쪽 춤은 위 앞에 맞춰진 모서리를 오른쪽 앞 2층으로 보낸다', () => {
    const { solved, state, cells } = layer2Setup(SLIDE_RIGHT, [], seeded(3));
    // 모서리가 위 앞(윗면 7, 앞면 19)에 있고 옆 색이 앞 가운데와 같다
    expect([...cells].sort()).toEqual([19, 7].sort());
    expect(state[19]).toBe(state[22]);
    expect(applyMoves(state, SLIDE_RIGHT)).toBe(solved);
    expect(FR.every((i) => !TOP_LAYER.includes(i))).toBe(true);
  });

  it('종류마다 문제가 만들어지고 힌트 버튼만 따라가면 풀린다', () => {
    for (const kind of ['slideChoose', 'slideMatch'] as const)
      for (let seed = 1; seed < 15; seed++) {
        const puzzle = makeLayer2(kind, seeded(seed));
        expect(puzzle.goal(puzzle.state)).toBe(false);
        let state = puzzle.state;
        for (let k = 0; k < 4 && !puzzle.goal(state); k++) state = press(state, nextButton(state, puzzle)!);
        expect(puzzle.goal(state)).toBe(true);
      }
  });

  it('춤 한 번 문제는 8버튼을 차례로 누르면 풀린다', () => {
    const puzzle = makeLayer2('slide1', seeded(5));
    expect(puzzle.buttons).toHaveLength(8);
    const state = puzzle.buttons.reduce((s, b) => press(s, b), puzzle.state);
    expect(puzzle.goal(state)).toBe(true);
  });
});

describe('2층 같이 해 보기', () => {
  it('2층 모서리 조각은 미끄럼틀 춤 묶음과 모서리 이유를 쓴다', () => {
    for (let k = 0; k < 20; k++) {
      const solution = solveBeginner(randomState(), { oneDance: true });
      const edges = remainingPieces(solution, 3).filter((p) => p.stage === 3);
      expect(edges.length).toBeGreaterThan(0);
      for (const piece of edges) {
        const whys = new Set(piece.chunks.map((c) => c.why));
        expect(whys.has('turnSlot') || whys.has('turnStuck')).toBe(false);
        expect(piece.chunks.some((c) => c.slide || c.steps)).toBe(true);
        // 미끄럼틀 춤으로 넣을 때는 "세 색 친구 불러오기" 4동작 뒤에 "손잡고 같이 내려가기" 4동작
        if (whys.has('edgeFront') || whys.has('edgeRight')) expect(piece.chunks.filter((c) => c.why === 'pairDown' || c.why === 'pairDownFront').every((c) => c.moves.length === 4)).toBe(true);
      }
    }
  });

  it('2층 확인은 흰 면 8칸을 본다', () => {
    expect(checkFace(3, 'UUUUUUUUU').ok).toBe(true);
    expect(checkFace(3, 'UUUUUUUUR').ok).toBe(false);
  });
});

describe('조각 하나 스르르 옮기기 (미끄럼틀 소개)', () => {
  it('위 앞 조각을 굴려 오른쪽 앞 2층 자리에 놓으면 오른쪽 미끄럼틀 춤을 춘 것과 그 자리 색이 같다', () => {
    const { solved, state, cells } = layer2Setup(SLIDE_RIGHT, [], () => 0);
    const end = glideState(state, cells, FR);
    expect(FR.map((i) => end[i])).toEqual(FR.map((i) => solved[i]));
    expect(cells.every((i) => end[i] === 'X')).toBe(true);
  });
});

describe('짝꿍 이야기', () => {
  it('미끄럼틀 춤 앞 4동작 뒤에 세 색 친구가 두 색 조각 바로 옆(윗층)에 온다', () => {
    for (const dance of [SLIDE_RIGHT, SLIDE_FRONT]) {
      const { state, corner } = layer2Setup(dance, [], () => 0);
      const after = corner.map((c) => c); // 칸 번호를 따라간다
      const moved = dance.slice(0, 4).reduce((cells, m) => followCells(cells, m), after);
      expect(moved.every((i) => TOP_CELLS.includes(i))).toBe(true);
      expect(applyMoves(state, dance).length).toBe(54);
    }
  });
});

describe('앞 미끄럼틀 춤 레슨', () => {
  it('앞 미끄럼틀 연습도 8버튼을 차례로 누르면 풀리고, 세 색 친구가 함께 반짝인다', () => {
    const puzzle = makeLayer2('slideFront', seeded(4));
    expect(puzzle.buttons).toHaveLength(8);
    expect(puzzle.story).toBe(true);
    expect(puzzle.cells.length).toBe(5);
    const state = puzzle.buttons.reduce((s, b) => press(s, b), puzzle.state);
    expect(puzzle.goal(state)).toBe(true);
  });
});

describe('미끄럼틀 춤 구호', () => {
  it('오른쪽 춤은 왼쪽 비켜·올려·돌아와·내려 / 오른쪽 비켜·기울여·돌아와·세워', () => {
    expect(SLIDE_RIGHT.map((_, i) => cheerOf(SLIDE_RIGHT, i))).toEqual(['cheerAwayLeft', 'cheerRaise', 'cheerBack', 'cheerDown', 'cheerAwayRight', 'cheerTilt', 'cheerBack', 'cheerStand']);
  });
  it('왼쪽 춤은 앞 마디 구호가 먼저, 오른쪽 마디 구호가 나중', () => {
    expect(SLIDE_FRONT.map((_, i) => cheerOf(SLIDE_FRONT, i))).toEqual(['cheerAwayRight', 'cheerTilt', 'cheerBack', 'cheerStand', 'cheerAwayLeft', 'cheerRaise', 'cheerBack', 'cheerDown']);
  });
});
