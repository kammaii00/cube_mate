// 2층 섬의 화면 연습 문제: 노란색이 없는 모서리를 오른쪽 앞 2층 자리에 "미끄럼틀 춤"으로 넣는다.
// 모서리 옆 색이 앞 가운데와 같으면 오른쪽 미끄럼틀 춤, 오른쪽 가운데와 같으면 앞 미끄럼틀 춤
import { applyMoves, invertMove, type Move } from '../core/moves';
import { YELLOW_UP } from './petal';
import { PIECES, followCells } from './pieces';
import { SLIDE_MOVES, pickOne, randomTurns, stepsTo, type Layer2Kind, type Puzzle, type PuzzleButton } from './puzzle';

/** 오른쪽 미끄럼틀 춤: 위 앞 모서리를 오른쪽 앞 2층으로 / 앞 미끄럼틀 춤: 위 오른쪽 모서리를 오른쪽 앞 2층으로 */
export const SLIDE_RIGHT = SLIDE_MOVES.slideR;
export const SLIDE_FRONT = SLIDE_MOVES.slideF;
/** 오른쪽 앞 2층 자리 칸 (앞, 오른쪽) */
export const FR = [23, 12];
/** 윗층 칸들 (윗면 + 옆면 맨 윗줄): 2층 문제에서는 이 칸들만 달라도 된다 */
export const TOP_LAYER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 18, 19, 20, 36, 37, 38, 45, 46, 47];

/** 종류마다 누를 수 있는 버튼: 춤 한 번은 오른쪽 미끄럼틀 춤을 8동작으로 나눠 차례로, 고르기는 춤 두 개, 색 맞추기는 윗면도 */
const BUTTONS: Record<Layer2Kind, PuzzleButton[]> = {
  slide1: SLIDE_RIGHT,
  slideChoose: ['slideR', 'slideF'],
  slideMatch: ['U', "U'", 'slideR', 'slideF'],
};

// 회전들을 거꾸로 (춤을 거꾸로 춰서 모서리를 빼낼 때)
function reverse(moves: Move[]): Move[] {
  return [...moves].reverse().map(invertMove);
}

// 윗층에 있는 조각(노란색이 붙은 조각)을 모두 회색(X)으로 칠한다. 2층에 넣을 모서리와 1·2층, 가운데만 색이 남는다
export function grayTop(state: string): string {
  const gray = new Set(PIECES.filter((p) => p.length > 1 && p.some((i) => state[i] === 'D')).flat());
  return [...state].map((c, i) => (gray.has(i) ? 'X' : c)).join('');
}

// 다 맞춘 모습(노란색 위, 큐브를 통째로 무작위로 돌림)에서 오른쪽 앞 2층 모서리를 춤을 거꾸로 춰서 윗층으로 빼낸다
export function layer2Setup(dance: Move[], top: Move[], rand = Math.random): { solved: string; state: string; cells: number[] } {
  const solved = applyMoves(YELLOW_UP, randomTurns('y', rand));
  const moves = [...reverse(dance), ...top];
  return { solved, state: applyMoves(solved, moves), cells: moves.reduce((c, m) => followCells(c, m), FR) };
}

// 문제 하나를 만든다. slide1: 모서리가 위 앞에 맞춰져 있다. slideChoose: 위 앞 또는 위 오른쪽에 맞춰져 있다. slideMatch: 윗면을 한 번 더 돌려 놓는다
export function makeLayer2(kind: Layer2Kind, rand = Math.random): Puzzle {
  const dance = kind === 'slide1' ? SLIDE_RIGHT : pickOne([SLIDE_RIGHT, SLIDE_FRONT], rand);
  const top = kind === 'slideMatch' ? randomTurns('U', rand, 1) : [];
  const { solved, state, cells } = layer2Setup(dance, top, rand);
  const goal = (s: string) => [...s].every((c, i) => TOP_LAYER.includes(i) || c === solved[i]);
  const buttons = BUTTONS[kind];
  const base = { kind, state: grayTop(state), cells, slot: FR, buttons, goal };
  // 춤 한 번(동작 나눔): 버튼 8개를 차례대로 다 눌러야 성공 (차례는 PuzzleScreen이 보므로 거리는 쓰지 않는다)
  if (kind === 'slide1') return { ...base, guided: true, distance: (s) => (goal(s) ? 0 : 1) };
  return { ...base, distance: (s) => stepsTo(s, buttons, goal, 4) };
}
