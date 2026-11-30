// 2층 섬의 화면 연습 문제: 노란색이 없는 모서리를 오른쪽 앞 2층 자리에 "미끄럼틀 춤"으로 넣는다.
// 모서리 옆 색이 앞 가운데와 같으면 오른쪽 미끄럼틀 춤, 오른쪽 가운데와 같으면 왼쪽 미끄럼틀 춤(앞 춤)
import { applyMoves, invertMove, type Move } from '../core/moves';
import { YELLOW_UP } from './petal';
import { PIECES, followCells } from './pieces';
import { SLIDE_MOVES, pickOne, randomTurns, stepsTo, type Layer2Kind, type Puzzle, type PuzzleButton } from './puzzle';

/** 오른쪽 미끄럼틀 춤: 위 앞 모서리를 오른쪽 앞 2층으로 / 왼쪽(앞) 미끄럼틀 춤: 위 오른쪽 모서리를 오른쪽 앞 2층으로 */
export const SLIDE_RIGHT = SLIDE_MOVES.slideR;
export const SLIDE_FRONT = SLIDE_MOVES.slideF;
/** 미끄럼틀 춤이 짝꿍으로 데려오는 흰 꼭짓점의 자리 (오른쪽 앞 아래: 아래, 앞, 오른쪽) */
export const DFR = [29, 26, 15];
/** 오른쪽 앞 2층 자리 칸 (앞, 오른쪽) */
export const FR = [23, 12];
/** 윗층 칸들 (윗면 + 옆면 맨 윗줄): 2층 문제에서는 이 칸들만 달라도 된다 */
export const TOP_LAYER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 18, 19, 20, 36, 37, 38, 45, 46, 47];

/** 종류마다 누를 수 있는 버튼: 춤 한 번은 오른쪽 미끄럼틀 춤을 8동작으로 나눠 차례로, 고르기는 춤 두 개(왼쪽 미끄럼틀이 왼쪽 버튼, 오른쪽 미끄럼틀이 오른쪽 버튼), 색 맞추기는 윗면도 */
const BUTTONS: Record<Layer2Kind, PuzzleButton[]> = {
  slide1: SLIDE_RIGHT,
  slideFront: SLIDE_FRONT,
  slideChoose: ['slideF', 'slideR'],
  slideMatch: ['U', "U'", 'slideF', 'slideR'],
};

// 회전들을 거꾸로 (춤을 거꾸로 춰서 모서리를 빼낼 때)
function reverse(moves: Move[]): Move[] {
  return [...moves].reverse().map(invertMove);
}

export { cheerOf, danceCheer, type Cheer } from './cheer';

// 윗층에 있는 조각(노란색이 붙은 조각)을 모두 회색(X)으로 칠한다. 2층에 넣을 모서리와 1·2층, 가운데만 색이 남는다
export function grayTop(state: string): string {
  const gray = new Set(PIECES.filter((p) => p.length > 1 && p.some((i) => state[i] === 'D')).flat());
  return [...state].map((c, i) => (gray.has(i) ? 'X' : c)).join('');
}

// 다 맞춘 모습(노란색 위, 큐브를 통째로 무작위로 돌림)에서 오른쪽 앞 2층 모서리를 춤을 거꾸로 춰서 윗층으로 빼낸다
// corner: 짝꿍이 될 흰 꼭짓점이 있는 칸 (미끄럼틀 춤 앞 4동작이 위로 불러와 조각 옆에 앉힌다)
export function layer2Setup(dance: Move[], top: Move[], rand = Math.random): { solved: string; state: string; cells: number[]; corner: number[] } {
  const solved = applyMoves(YELLOW_UP, randomTurns('y', rand));
  const moves = [...reverse(dance), ...top];
  const follow = (cells: number[]) => moves.reduce((c, m) => followCells(c, m), cells);
  return { solved, state: applyMoves(solved, moves), cells: follow(FR), corner: follow(DFR) };
}

// 문제 하나를 만든다. slide1: 모서리가 위 앞에 맞춰져 있다(오른쪽 미끄럼틀 춤). slideFront: 위 오른쪽에 맞춰져 있다(왼쪽 미끄럼틀 춤). slideChoose: 위 앞 또는 위 오른쪽에 맞춰져 있다. slideMatch: 윗면을 한 번 더 돌려 놓는다
export function makeLayer2(kind: Layer2Kind, rand = Math.random): Puzzle {
  const dance = kind === 'slide1' ? SLIDE_RIGHT : kind === 'slideFront' ? SLIDE_FRONT : pickOne([SLIDE_RIGHT, SLIDE_FRONT], rand);
  const top = kind === 'slideMatch' ? randomTurns('U', rand, 1) : [];
  const { solved, state, cells, corner } = layer2Setup(dance, top, rand);
  const goal = (s: string) => [...s].every((c, i) => TOP_LAYER.includes(i) || c === solved[i]);
  const buttons = BUTTONS[kind];
  // 두 색 조각과 짝꿍 꼭짓점을 함께 반짝인다
  const base = { kind, state: grayTop(state), cells: [...cells, ...corner], slot: FR, buttons, goal };
  // 춤 한 번(동작 나눔): 버튼 8개를 차례대로 다 눌러야 성공. 앞 4개는 "꼭짓점 친구 불러오기", 뒤 4개는 "손잡고 같이 내려가기"
  if (kind === 'slide1' || kind === 'slideFront') return { ...base, guided: true, story: true, distance: (s) => (goal(s) ? 0 : 1) };
  return { ...base, distance: (s) => stepsTo(s, buttons, goal, 4) };
}
