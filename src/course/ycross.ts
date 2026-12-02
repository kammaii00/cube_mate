// 노란 십자 섬의 화면 연습 문제: 윗면 노란 모양(점·꺾인 모양·막대)을 맞춰 잡고 "샌드위치 춤"으로 노란 십자를 만든다.
// 샌드위치 춤 = 기울여(앞면) + 오른손 춤 + 세워(앞면). 막대는 가로로, 꺾인 모양은 뒤·왼쪽에 두고 추고, 점이면 아무 데서나 춘다
import { applyMoves, invertMove, type Move } from '../core/moves';
import { YELLOW_UP } from './petal';
import { PIECES } from './pieces';
import { SANDWICH, randomTurns, type Puzzle, type PuzzleButton, type YCrossKind } from './puzzle';

/** 윗면 모서리 칸 (뒤, 왼쪽, 오른쪽, 앞): 노란 십자가 될 자리 */
export const TOP_EDGES = [1, 3, 5, 7];
/** 바르게 잡을 때 보는 두 칸: 왼쪽 가운데(4번, 노랑이어야 함)와 내 쪽(앞) 가운데(8번, 노랑이 아니어야 함) */
export const HOLD_CELLS = [3, 7];
/** 노란색 (노란색이 위인 큐브의 윗면 가운데 글자) */
const YELLOW = 'D';
/** 샌드위치 춤을 거꾸로 (문제를 만들 때 십자에서 거꾸로 춰서 모양을 작게 만든다) */
export const UNSANDWICH: Move[] = [...SANDWICH].reverse().map(invertMove);
/** 노란 모양 이름 */
export type YShape = 'dot' | 'l' | 'line' | 'cross';

// 윗면 노란 모양: 점(가운데만) / 꺾인 모양(이웃한 두 개) / 막대(마주 보는 두 개) / 십자(네 개)
export function yellowShape(state: string): YShape {
  const [back, left, right, front] = TOP_EDGES.map((i) => state[i] === YELLOW);
  const count = [back, left, right, front].filter(Boolean).length;
  if (count === 4) return 'cross';
  if (count === 0) return 'dot';
  return (back && front) || (left && right) ? 'line' : 'l';
}

// 바르게 잡았는지: 윗면 왼쪽 가운데(4번)는 노랑이고, 내 쪽(앞) 가운데(8번)는 노랑이 아니다
export function isHeldRight(state: string): boolean {
  return state[3] === YELLOW && state[7] !== YELLOW;
}

// 노란 십자가 다 됐는지
export function isYellowCross(state: string): boolean {
  return TOP_EDGES.every((i) => state[i] === YELLOW);
}

// 노란색이 있는 두 색 조각의 노란 칸과 가운데만 색을 남기고 나머지는 회색(X)으로 바꾼다 (세 색 조각·1·2층은 회색)
export function yellowEdgesOnly(state: string): string {
  const keep = new Set(PIECES.filter((p) => p.length === 2).flat().filter((i) => state[i] === YELLOW));
  return [...state].map((c, i) => (i % 9 === 4 || keep.has(i) ? c : 'X')).join('');
}

// 노란 두 색 조각의 노란 칸들 (가운데 빼고): 반짝이며 따라 움직일 칸
export function yellowCells(state: string): number[] {
  return [...state].flatMap((c, i) => (c === YELLOW && i % 9 !== 4 ? [i] : []));
}

/** 종류마다 누를 수 있는 버튼: 춤 한 번은 기울여 · 오른손 춤(한 덩어리) · 세워 차례로, 나머지는 큐브 통째로 돌리기(y)와 샌드위치 춤 */
const BUTTONS: Record<YCrossKind, PuzzleButton[]> = {
  sandwich1: ['F', 'dance', "F'"],
  sandwichDot: ['y', "y'", 'sandwich'],
};

/** 종류마다 만드는 모습 (다 맞춘 모습에서 회전: 막대 가로 / 가운데만 노란 점) */
function setupOf(kind: YCrossKind, rand: () => number): Move[] {
  if (kind === 'sandwich1') return UNSANDWICH;
  // 점: 다 맞춘 모습에서 샌드위치 춤 두 번 → 윗면 한 번 → 춤 한 번이면 노란 모서리가 모두 옆을 본다
  return [...SANDWICH, ...SANDWICH, 'U', ...SANDWICH, ...randomTurns('U', rand)];
}

// 문제 하나를 만든다: 큐브를 통째로 무작위로 돌린 다 맞춘 모습에서 샌드위치 춤을 거꾸로 춰서 노란 모양을 작게 만든다
export function makeYCross(kind: YCrossKind, rand = Math.random): Puzzle {
  const solved = applyMoves(YELLOW_UP, randomTurns('y', rand));
  const state = yellowEdgesOnly(applyMoves(solved, setupOf(kind, rand)));
  // 반짝이는 칸 = 노란 두 색 조각의 노란 칸 (돌리면 따라 움직인다). 빈 십자 자리는 하늘색으로 칠하지 않고 회색 그대로 둔다
  const cells = yellowCells(state);
  const buttons = BUTTONS[kind];
  const base = { kind, state, cells, buttons, goal: isYellowCross };
  // 춤 한 번(동작 나눔): 버튼 3개(기울여 · 오른손 춤 · 세워)를 차례로 다 눌러야 성공
  if (kind === 'sandwich1') return { ...base, guided: true, distance: (s) => (isYellowCross(s) ? 0 : 1) };
  // 가운데만 노란색일 때: 배운 규칙(바르게 잡고 춤)을 따라가는 것이 가까워지는 것이다
  return { ...base, distance: ruleSteps };
}

// 배운 방법(바르게 잡고 샌드위치 춤, 십자가 될 때까지)대로 하면 버튼을 몇 번 더 눌러야 하는지.
// 모양이 있는데 바르게 안 잡혔으면 큐브 돌리기를 1번(한 방향) 또는 2번 누르고, 그다음 춤. (연습에서 "멀어졌어"를 판단할 때 쓴다: 한 번 돌려서 바르게 잡히는 중간 상태도 가까워진 것으로 센다)
export function ruleSteps(state: string): number {
  let steps = 0;
  let s = state;
  for (let k = 0; k < 8; k++) {
    if (isYellowCross(s)) return steps;
    if (yellowShape(s) !== 'dot' && !isHeldRight(s)) {
      const turn = (['y', "y'"] as Move[]).find((t) => isHeldRight(applyMoves(s, [t])));
      steps += turn ? 1 : 2;
      s = applyMoves(s, turn ? [turn] : ['y', 'y']);
    }
    steps += 1;
    s = applyMoves(s, SANDWICH);
  }
  return isYellowCross(s) ? steps : Infinity;
}

// 배운 방법(바르게 잡고 샌드위치 춤, 십자가 될 때까지)으로 노란 십자까지 가는 회전들 (소개 장면용).
// 모양이 있는데 바르게 안 잡혔으면 큐브 통째로 돌려(y) 잡고, 가운데만 노랗거나 잘 잡혔으면 바로 춤
export function ycrossPath(state: string): Move[] {
  const moves: Move[] = [];
  let s = state;
  for (let k = 0; k < 8 && !isYellowCross(s); k++) {
    if (yellowShape(s) !== 'dot' && !isHeldRight(s)) {
      const turn = (['y', "y'", 'y2'] as Move[]).find((t) => isHeldRight(applyMoves(s, [t])));
      const turns: Move[] = turn === 'y2' ? ['y', 'y'] : turn ? [turn] : [];
      moves.push(...turns);
      s = applyMoves(s, turns);
    }
    moves.push(...SANDWICH);
    s = applyMoves(s, SANDWICH);
  }
  return moves;
}
