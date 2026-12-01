// 노란 십자 섬의 화면 연습 문제: 윗면 노란 모양(점·꺾인 모양·막대)을 맞춰 잡고 "샌드위치 춤"으로 노란 십자를 만든다.
// 샌드위치 춤 = 기울여(앞면) + 오른손 춤 + 세워(앞면). 막대는 가로로, 꺾인 모양은 뒤·왼쪽에 두고 추고, 점이면 아무 데서나 춘다
import { applyMoves, invertMove, type Move } from '../core/moves';
import { YELLOW_UP } from './petal';
import { PIECES } from './pieces';
import { SANDWICH, buttonMoves, nextButton, pickOne, press, randomTurns, stepsTo, type Puzzle, type PuzzleButton, type YCrossKind } from './puzzle';

/** 윗면 모서리 칸 (뒤, 왼쪽, 오른쪽, 앞): 노란 십자가 될 자리 */
export const TOP_EDGES = [1, 3, 5, 7];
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

/** 종류마다 누를 수 있는 버튼: 춤 한 번은 샌드위치 춤을 6동작으로 나눠 차례로, 나머지는 윗면 돌리기와 샌드위치 춤 */
const BUTTONS: Record<YCrossKind, PuzzleButton[]> = {
  sandwich1: SANDWICH,
  sandwichHold: ['U', "U'", 'sandwich'],
  sandwichDot: ['U', "U'", 'sandwich'],
};

/** 종류마다 다 맞춘 모습에서 거꾸로 하는 회전 (막대 가로 / 막대 세로·꺾인 모양 다른 방향 / 점) */
function setupOf(kind: YCrossKind, rand: () => number): Move[] {
  if (kind === 'sandwich1') return UNSANDWICH;
  // 점: 다 맞춘 모습에서 샌드위치 춤 두 번 → 윗면 한 번 → 춤 한 번이면 노란 모서리가 모두 옆을 본다
  if (kind === 'sandwichDot') return [...SANDWICH, ...SANDWICH, 'U', ...SANDWICH, ...randomTurns('U', rand)];
  // 맞춰 잡기: 세로 막대, 또는 뒤·왼쪽이 아닌 곳의 꺾인 모양 (윗면을 1~3번 돌려 놓는다)
  const twice = pickOne([false, true], rand);
  return [...UNSANDWICH, ...(twice ? UNSANDWICH : []), ...(twice ? randomTurns('U', rand, 1) : [pickOne(['U', "U'"] as Move[], rand)])];
}

// 문제 하나를 만든다: 큐브를 통째로 무작위로 돌린 다 맞춘 모습에서 샌드위치 춤을 거꾸로 춰서 노란 모양을 작게 만든다
export function makeYCross(kind: YCrossKind, rand = Math.random): Puzzle {
  const solved = applyMoves(YELLOW_UP, randomTurns('y', rand));
  const state = yellowEdgesOnly(applyMoves(solved, setupOf(kind, rand)));
  // 반짝이는 칸 = 노란 두 색 조각의 노란 칸 (돌리면 따라 움직인다), 빈 십자 자리는 하늘색
  const cells = yellowCells(state);
  const buttons = BUTTONS[kind];
  const base = { kind, state, cells, slot: TOP_EDGES, buttons, goal: isYellowCross };
  // 춤 한 번(동작 나눔): 버튼 6개를 차례로 다 눌러야 성공
  if (kind === 'sandwich1') return { ...base, guided: true, distance: (s) => (isYellowCross(s) ? 0 : 1) };
  return { ...base, distance: (s) => stepsTo(s, buttons, isYellowCross, kind === 'sandwichDot' ? 7 : 5) };
}

/** 노란 모양 순서 (샌드위치 춤을 출 때마다 다음으로) */
export const YSHAPES: YShape[] = ['dot', 'l', 'line', 'cross'];

// 배운 방법(윗면 돌려 맞춰 잡고 샌드위치 춤)으로 노란 십자까지 가는 회전들 (소개 장면용)
export function ycrossPath(state: string): Move[] {
  const buttons: PuzzleButton[] = ['U', "U'", 'sandwich'];
  const rule = { buttons, distance: (s: string) => stepsTo(s, buttons, isYellowCross, 7) };
  const moves: Move[] = [];
  for (let s = state, k = 0; k < 8 && !isYellowCross(s); k++) {
    const button = nextButton(s, rule);
    if (!button) break;
    moves.push(...buttonMoves(button));
    s = press(s, button);
  }
  return moves;
}
