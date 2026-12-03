// 옆 색 섬의 화면 연습 문제: 노란 십자 조각의 옆 색을 그 아래 가운데와 맞춘다.
// 규칙: 윗면을 돌려 맞는 옆을 가장 많게 → 맞는 두 개(이웃)를 오른쪽과 뒤에 두고 자리 바꾸기 춤. 두 개가 마주 보면 아무 데서나 춤추고 다시 본다
import { applyMoves, invertMove, type Move } from '../core/moves';
import { SIDE_PAIRS, TOP_EDGE_CELLS, bestSideTurn, sideCount, sideHoldTurn, sideMatches } from '../solver/beginner/kidLast';
import { YELLOW_UP } from './petal';
import { FISH, randomTurns, type Puzzle, type PuzzleButton, type SideKind } from './puzzle';

export { sideCount, sideMatches } from '../solver/beginner/kidLast';

/** 자리 바꾸기 춤을 거꾸로 (다 맞춘 모습에서 거꾸로 춰서 앞·왼쪽 옆 색이 바뀐 문제를 만든다) */
export const UNFISH: Move[] = [...FISH].reverse().map(invertMove);
/** 윗면 모서리의 옆 칸들 (뒤, 왼쪽, 오른쪽, 앞): 반짝이며 따라 움직일 칸 */
export const SIDE_CELLS = SIDE_PAIRS.map(([edge]) => edge);
/** 자리 바꾸기 춤이 서로 바꾸는 두 조각의 옆 칸 (앞, 왼쪽) */
export const SWAP_CELLS = [19, 37];
/** 옆 칸 아래 가운데 칸들 (뒤, 왼쪽, 오른쪽, 앞) */
export const SIDE_CENTERS = SIDE_PAIRS.map(([, center]) => center);

// 옆 색이 두 개 넘게 맞았으면 맞는 옆 칸과 그 아래 가운데를 함께 반짝인다 (아직이면 null)
export function matchShine(state: string): number[] | null {
  const matched = sideMatches(state);
  if (matched.filter(Boolean).length < 2) return null;
  return matched.flatMap((ok, i) => (ok ? [SIDE_CELLS[i], SIDE_CENTERS[i]] : []));
}

// 노란 십자 조각(윗칸·옆칸)과 가운데만 색을 남기고 나머지는 회색(X)으로 바꾼다
export function sideEdgesOnly(state: string): string {
  return [...state].map((c, i) => (i % 9 === 4 || TOP_EDGE_CELLS.includes(i) ? c : 'X')).join('');
}

// 옆 색이 모두 맞았는지
export function isSidesDone(state: string): boolean {
  return sideCount(state) === 4;
}

/** 종류마다 누를 수 있는 버튼: 춤 한 번은 자리 바꾸기 춤 8동작 차례로, 나머지는 윗면 돌리기·큐브 통째로 돌리기와 자리 바꾸기 춤 */
const BUTTONS: Record<SideKind, PuzzleButton[]> = {
  fish1: FISH,
  fishHold: ['U', "U'", 'y', "y'", 'fish'],
};

// 회전들을 버튼 누르는 횟수로 센다 (두 번 돌리기 U2·y2는 두 번)
function presses(moves: Move[]): number {
  return moves.reduce((n, m) => n + (m.endsWith('2') ? 2 : 1), 0);
}

// 배운 규칙(맞춰 보기 → 오른쪽·뒤에 두고 춤, 마주 보면 아무 데서나 춤)대로 하면 버튼을 몇 번 더 눌러야 하는지
export function sideSteps(state: string): number {
  let steps = 0;
  let s = state;
  for (let k = 0; k < 6; k++) {
    const turn = bestSideTurn(s);
    steps += presses(turn);
    s = applyMoves(s, turn);
    if (isSidesDone(s)) return steps;
    const hold = sideHoldTurn(s) ?? [];
    steps += presses(hold) + 1;
    s = applyMoves(s, [...hold, ...FISH]);
  }
  return Infinity;
}

/** 배운 규칙대로 하는 한 덩어리: 윗면 돌리기·큐브 잡기(dance=false) 또는 자리 바꾸기 춤 한 번(dance=true) */
export interface SideStep {
  moves: Move[];
  dance: boolean;
}

// 배운 규칙대로 옆 색을 다 맞추는 덩어리들 (소개 장면용: 춤 동작만 구호 그림 줄에서 밝힌다)
export function sidesPlan(state: string): SideStep[] {
  const plan: SideStep[] = [];
  let s = state;
  for (let k = 0; k < 6; k++) {
    const turn = bestSideTurn(s);
    s = applyMoves(s, turn);
    if (turn.length) plan.push({ moves: turn, dance: false });
    if (isSidesDone(s)) break;
    const hold = sideHoldTurn(s) ?? [];
    if (hold.length) plan.push({ moves: hold, dance: false });
    plan.push({ moves: FISH, dance: true });
    s = applyMoves(s, [...hold, ...FISH]);
  }
  return plan;
}

/** 규칙 연습 문제 모습: 다 맞춘 모습에서 자리 바꾸기 춤 한두 번(사이에 윗면 돌리기) 뒤 윗면·큐브를 무작위로 돌린다 */
function holdSetup(rand: () => number): Move[] {
  const twice = rand() < 0.5 ? [...randomTurns('U', rand, 1), ...FISH] : [];
  return [...FISH, ...twice, ...randomTurns('U', rand), ...randomTurns('y', rand)];
}

// 문제 하나를 만든다: 큐브를 통째로 무작위로 돌린 다 맞춘 모습에서 옆 색이 어긋나게 만든다 (춤을 한 번은 춰야 하는 문제만)
export function makeSides(kind: SideKind, rand = Math.random): Puzzle {
  const solved = applyMoves(YELLOW_UP, randomTurns('y', rand));
  let setup: Move[] = UNFISH;
  if (kind === 'fishHold') {
    do setup = holdSetup(rand);
    while (isSidesDone(applyMoves(solved, [...setup, ...bestSideTurn(applyMoves(solved, setup))])));
  }
  const state = sideEdgesOnly(applyMoves(solved, setup));
  const base = { kind, state, cells: SIDE_CELLS, buttons: BUTTONS[kind], goal: isSidesDone };
  // 춤 한 번(동작 나눔): 8동작을 차례로 다 눌러야 성공
  // 반짝이는 건 실제로 자리가 바뀌는 앞·왼쪽 두 조각만
  if (kind === 'fish1') return { ...base, cells: SWAP_CELLS, guided: true, distance: (s) => (isSidesDone(s) ? 0 : 1) };
  return { ...base, shine: matchShine, distance: sideSteps };
}
