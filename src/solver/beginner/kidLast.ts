// 꼬마 코스의 마지막 층(노란 십자 뒤): 옆 색 맞추기(자리 바꾸기 춤) → 꼭짓점 자리(왔다갔다 춤) → 꼭짓점 돌리기.
// 어려운 공식 대신 아이가 따라 하기 쉬운 규칙만 쓴다: 윗면을 돌려 맞춰 보고, 맞는 조각을 정해진 자리에 두고 춤.
import { applyMoves, type Move } from '../../core/moves';
import type { LessonBuilder } from './lesson';

/** 윗면 모서리의 옆 칸과 그 아래 가운데 칸 (뒤, 왼쪽, 오른쪽, 앞) */
export const SIDE_PAIRS: [number, number][] = [[46, 49], [37, 40], [10, 13], [19, 22]];
/** 윗면 모서리 칸들 (노란 십자 조각: 윗칸과 옆칸) */
export const TOP_EDGE_CELLS = [1, 46, 3, 37, 5, 10, 7, 19];
/** 윗면 꼭짓점 (오른쪽 앞, 왼쪽 앞, 오른쪽 뒤, 왼쪽 뒤): 칸 3개씩 */
export const TOP_CORNERS: number[][] = [[8, 9, 20], [6, 18, 38], [2, 11, 45], [0, 36, 47]];
/** 윗면만 돌리기: 안 돌림 · 한 번 · 반대로 한 번 · 두 번 (가까운 것부터) */
const U_OPTIONS: Move[][] = [[], ['U'], ["U'"], ['U2']];
/** 큐브 통째로 돌리기: 안 돌림 · 한 번 · 반대로 한 번 · 두 번 */
const Y_OPTIONS: Move[][] = [[], ['y'], ["y'"], ['y2']];

// 윗면 모서리 4개가 각각 아래 가운데와 옆 색이 같은지 (뒤, 왼쪽, 오른쪽, 앞)
export function sideMatches(state: string): boolean[] {
  return SIDE_PAIRS.map(([edge, center]) => state[edge] === state[center]);
}

// 옆 색이 맞는 모서리 수
export function sideCount(state: string): number {
  return sideMatches(state).filter(Boolean).length;
}

// 맞는 옆이 가장 많아지는 윗면 돌리기 (같으면 덜 돌리는 쪽)
export function bestSideTurn(state: string): Move[] {
  let best = U_OPTIONS[0];
  for (const turn of U_OPTIONS) if (sideCount(applyMoves(state, turn)) > sideCount(applyMoves(state, best))) best = turn;
  return best;
}

// 맞는 옆 두 개가 오른쪽과 뒤에 오도록 큐브를 통째로 돌리는 회전 (맞는 게 이웃한 두 개가 아니면 null)
export function sideHoldTurn(state: string): Move[] | null {
  if (sideCount(state) !== 2) return null;
  return Y_OPTIONS.find((turn) => {
    const [back, , right] = sideMatches(applyMoves(state, turn));
    return back && right;
  }) ?? null;
}

// 꼭짓점이 제자리(색 세 개가 둘레 가운데 세 개와 같음)에 있는지 (돌아가 있어도 된다)
function cornerHome(state: string, cells: number[]): boolean {
  const colors = cells.map((i) => state[i]).sort().join('');
  const centers = cells.map((i) => state[Math.floor(i / 9) * 9 + 4]).sort().join('');
  return colors === centers;
}

// 윗면 꼭짓점 4개가 제자리인지 (오른쪽 앞, 왼쪽 앞, 오른쪽 뒤, 왼쪽 뒤)
export function cornerHomes(state: string): boolean[] {
  return TOP_CORNERS.map((cells) => cornerHome(state, cells));
}

// 제자리 꼭짓점 하나가 오른쪽 앞에 오도록 큐브를 통째로 돌리는 회전 (제자리가 하나도 없으면 null)
export function cornerHoldTurn(state: string): Move[] | null {
  return Y_OPTIONS.find((turn) => cornerHomes(applyMoves(state, turn))[0]) ?? null;
}

// 6단계 옆 색: 윗면을 돌려 맞는 옆을 가장 많게 → 이웃한 두 개면 오른쪽·뒤에 두고 자리 바꾸기 춤, 아니면 아무 데서나 자리 바꾸기 춤
function solveSides(b: LessonBuilder): void {
  b.begin(5, TOP_EDGE_CELLS);
  for (let k = 0; k < 6; k++) {
    b.add('setup', bestSideTurn(b.state), 'setupSide');
    if (sideCount(b.state) === 4) break;
    const hold = sideHoldTurn(b.state);
    if (hold) b.add('turnCube', hold, 'holdSide');
    b.formula('fishDance', 1, hold ? 'sideSwap' : 'sideAny');
  }
  b.end();
}

// 7단계 꼭짓점 자리: 제자리 꼭짓점을 오른쪽 앞에 두고 왔다갔다 춤 (하나도 없으면 아무 데서나)
function solveCornerSpots(b: LessonBuilder): void {
  b.begin(6, TOP_CORNERS.flat());
  for (let k = 0; k < 6 && !cornerHomes(b.state).every(Boolean); k++) {
    const hold = cornerHoldTurn(b.state);
    if (hold) b.add('turnCube', hold, 'holdCorner');
    b.formula('swing', 1, hold ? 'cornerSwap' : 'cornerAny');
  }
  b.end();
}

// 8단계 꼭짓점 돌리기: 오른쪽 앞 위 꼭짓점의 노란색이 위를 볼 때까지 아래 공식을 두 번씩, 윗면만 돌려 다음 꼭짓점을 데려온다
function solveTwist(b: LessonBuilder): void {
  b.begin(7, TOP_CORNERS.flat());
  const yellow = () => b.state[4];
  for (let k = 0; k < 4; k++) {
    const turn = U_OPTIONS.find((t) => applyMoves(b.state, t)[8] !== yellow());
    if (!turn) break;
    b.add('setup', turn, 'setupTwist');
    b.formula('twist', twistReps(b.state), 'twistCorner');
  }
  b.add('setup', bestSideTurn(b.state), 'setupTwist');
  b.end();
}

// 오른쪽 앞 위 꼭짓점의 노란색이 위를 보려면 아래 공식(R' D' R D)을 몇 번 해야 하는지 (2번 또는 4번)
function twistReps(state: string): number {
  const step: Move[] = ["R'", "D'", 'R', 'D', "R'", "D'", 'R', 'D'];
  return applyMoves(state, step)[8] === state[4] ? 2 : 4;
}

// 꼬마 코스 마지막 층 6~8단계를 차례로 진행한다
export function solveKidLast(b: LessonBuilder): void {
  solveSides(b);
  solveCornerSpots(b);
  solveTwist(b);
}
