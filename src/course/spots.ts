// 세 색 조각 섬의 화면 연습 문제: 윗면 세 색 조각을 제자리(둘레 가운데 세 개와 색이 같은 곳)로 보낸다. 돌아가 있어도 제자리면 된다.
// 규칙: 제자리 조각을 오른쪽 앞에 두고 빙글빙글 춤 → 하나도 없으면 아무 데서나 춤추고 다시 본다
import { applyMoves, invertMove, type Move } from '../core/moves';
import { TOP_CORNERS, TOP_EDGE_CELLS, cornerHoldTurn, cornerHomes } from '../solver/beginner/kidLast';
import { YELLOW_UP } from './petal';
import { SWING, pickOne, randomTurns, type Puzzle, type PuzzleButton } from './puzzle';

/** 빙글빙글 춤을 거꾸로 (다 맞춘 모습에서 거꾸로 춰서 세 조각의 자리가 바뀐 문제를 만든다) */
export const UNSWING: Move[] = [...SWING].reverse().map(invertMove);
/** 윗면 세 색 조각의 칸 전부 */
export const SPOT_CELLS = TOP_CORNERS.flat();
/** 빙글빙글 춤이 자리를 바꾸는 세 조각의 칸 (오른쪽 앞 조각은 그대로) */
export const MOVING_CELLS = TOP_CORNERS.slice(1).flat();

// 칸이 있는 면의 가운데 칸
const centerOf = (cell: number) => Math.floor(cell / 9) * 9 + 4;

// 조각 칸마다 같은 색인 둘레 가운데를 짝짓는다 (돌아간 제자리 조각도 색끼리 맞춰 보여 준다)
export function colorPairs(state: string, cells: number[]): number[][] {
  return cells.map((cell) => [cell, cells.map(centerOf).find((c) => state[c] === state[cell]) ?? centerOf(cell)]);
}

// 제자리 조각이 딱 하나면 그 조각과 둘레 가운데를 함께 반짝인다 (아니면 null: 윗면 세 색 조각 모두)
export function homeShine(state: string): number[] | null {
  const homes = cornerHomes(state);
  if (homes.filter(Boolean).length !== 1) return null;
  const cells = TOP_CORNERS[homes.indexOf(true)];
  return [...cells, ...cells.map(centerOf)];
}

// 윗면 두 색·세 색 조각과 가운데만 색을 남기고 나머지는 회색(X)으로 바꾼다
export function spotsOnly(state: string): string {
  return [...state].map((c, i) => (i % 9 === 4 || TOP_EDGE_CELLS.includes(i) || SPOT_CELLS.includes(i) ? c : 'X')).join('');
}

// 세 색 조각이 모두 제자리인지
export function isSpotsDone(state: string): boolean {
  return cornerHomes(state).every(Boolean);
}

/** 배운 규칙대로 하는 한 덩어리: 큐브 잡기(dance=false) 또는 빙글빙글 춤 한 번(dance=true) */
export interface SpotStep {
  moves: Move[];
  dance: boolean;
}

// 배운 규칙(제자리 조각을 오른쪽 앞에 두고 춤, 없으면 아무 데서나)대로 다 제자리에 보내는 덩어리들
export function spotsPlan(state: string): SpotStep[] {
  const plan: SpotStep[] = [];
  let s = state;
  for (let k = 0; k < 6 && !isSpotsDone(s); k++) {
    const hold = cornerHoldTurn(s) ?? [];
    if (hold.length) plan.push({ moves: hold, dance: false });
    plan.push({ moves: SWING, dance: true });
    s = applyMoves(s, [...hold, ...SWING]);
  }
  return plan;
}

// 배운 규칙대로 하면 버튼을 몇 번 더 눌러야 하는지 (춤은 한 번, y2는 두 번)
export function spotSteps(state: string): number {
  const plan = spotsPlan(state);
  const end = applyMoves(state, plan.flatMap((p) => p.moves));
  if (!isSpotsDone(end)) return Infinity;
  return plan.reduce((n, p) => n + (p.dance ? 1 : p.moves.reduce((m, move) => m + (move.endsWith('2') ? 2 : 1), 0)), 0);
}

/** 종류마다 누를 수 있는 버튼: 춤 한 번은 빙글빙글 춤 8동작 차례로, 잡고 춤추기는 큐브 통째로 돌리기와 춤 */
const BUTTONS: Record<'swing1' | 'swingHold', PuzzleButton[]> = {
  swing1: SWING,
  swingHold: ['y', "y'", 'swing'],
};

/** 잡고 춤추기 문제 모습: 다 맞춘 모습에서 빙글빙글 춤을 거꾸로 한두 번(사이에 큐브를 돌려) 뒤 큐브를 무작위로 돌린다 */
function holdSetup(rand: () => number): Move[] {
  const twice = rand() < 0.5 ? [...randomTurns('y', rand, 1), ...UNSWING] : [];
  return [...UNSWING, ...twice, ...randomTurns('y', rand)];
}

// 문제 하나를 만든다: 큐브를 통째로 무작위로 돌린 다 맞춘 모습에서 세 색 조각의 자리가 어긋나게 만든다
export function makeSpots(kind: 'swing1' | 'swingHold', rand = Math.random): Puzzle {
  const solved = applyMoves(YELLOW_UP, randomTurns('y', rand));
  let setup: Move[] = UNSWING;
  if (kind === 'swingHold') {
    do setup = holdSetup(rand);
    while (isSpotsDone(applyMoves(solved, setup)));
  }
  const state = spotsOnly(applyMoves(solved, setup));
  const base = { kind, state, buttons: BUTTONS[kind], goal: isSpotsDone };
  // 춤 한 번(동작 나눔): 8동작을 차례로 다 눌러야 성공. 반짝이는 건 실제로 자리가 바뀌는 세 조각만
  if (kind === 'swing1') return { ...base, cells: MOVING_CELLS, guided: true, distance: (s) => (isSpotsDone(s) ? 0 : 1) };
  return { ...base, cells: SPOT_CELLS, shine: homeShine, distance: spotSteps };
}

/** 제자리 조각 찾기 문제: 큐브 모습과 제자리에 있는 조각의 칸들 */
export interface SpotQuestion {
  state: string;
  home: number[];
}

// 한 조각의 색을 제자리에서 돌려 놓는다 (돌아가 있어도 제자리라는 걸 보여 주는 그림)
export function twistCorner(state: string, cells: number[]): string {
  const out = [...state];
  cells.forEach((cell, k) => (out[cell] = state[cells[(k + 1) % cells.length]]));
  return out.join('');
}

// 제자리 조각이 딱 하나(앞이나 오른쪽에서 두 면 넘게 보이는 곳)인 문제를 만든다. 절반은 제자리에서 돌아간 모습
export function makeSpotQuestion(rand = Math.random): SpotQuestion {
  const solved = applyMoves(YELLOW_UP, randomTurns('y', rand));
  const swung = applyMoves(solved, UNSWING);
  // 왼쪽 뒤(마지막)는 윗면 한 칸만 보여서 뺀다
  const options = (['', 'y', "y'", 'y2'] as const)
    .map((turn) => applyMoves(swung, turn ? [turn] : []))
    .filter((s) => !cornerHomes(s)[3]);
  const picked = pickOne(options, rand);
  const home = TOP_CORNERS[cornerHomes(picked).indexOf(true)];
  const state = spotsOnly(picked);
  return { state: rand() < 0.5 ? twistCorner(state, home) : state, home };
}
