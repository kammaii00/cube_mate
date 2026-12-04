// 완성 섬의 화면 연습 문제: 노란색이 옆을 보는 꼭짓점을 도리도리 춤으로 돌려 위를 보게 한다.
// 규칙: 오른쪽 앞 위 꼭짓점의 노란색이 위를 볼 때까지 춤(2번 또는 4번) → 윗줄만 돌려 다음 꼭짓점 → 다 돌리면 망가졌던 아래도 돌아온다
import { applyMoves, invertMove, type Move } from '../core/moves';
import { TOP_CORNERS } from '../solver/beginner/kidLast';
import { YELLOW_UP } from './petal';
import { TWIST, pickOne, press, randomTurns, stepsTo, type Puzzle, type PuzzleButton, type TwistKind } from './puzzle';

/** 오른쪽 앞 위 꼭짓점의 칸들 (돌리는 자리는 늘 여기) */
export const FRONT_RIGHT = TOP_CORNERS[0];
/** 그 꼭짓점의 윗면 칸 */
const UP_CELL = FRONT_RIGHT[0];
/** 윗줄의 칸들 (윗면 9칸 + 옆면 윗줄): 나머지가 아래 두 층 */
const TOP_LAYER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 18, 19, 20, 36, 37, 38, 45, 46, 47];

// 도리도리 춤을 times번 추는 회전들
export function twistDance(times: number): Move[] {
  return Array.from({ length: times }, () => TWIST).flat();
}

// 꼭짓점 두 개를 돌려 완성하는 순서: 첫 꼭짓점 first번 춤 → 윗줄 turn → 둘째 꼭짓점 나머지 번 춤 → 윗줄 되돌리기
export function twistPlan(first: 2 | 4, turn: Move): Move[] {
  return [...twistDance(first), turn, ...twistDance(6 - first), invertMove(turn)];
}

// 그 순서를 거꾸로 해서, 순서대로 하면 solved가 되는 "꼭짓점 두 개가 돌아간" 모습을 만든다
export function twisted(solved: string, plan: Move[]): string {
  return applyMoves(solved, [...plan].reverse().map(invertMove));
}

// 오른쪽 앞 위 꼭짓점의 노란색이 위를 보는지
export function isUp(state: string): boolean {
  return state[UP_CELL] === state[4];
}

// 아래 두 층이 다 맞은 모습 그대로인지
function lowerIntact(state: string, solved: string): boolean {
  return [...state].every((c, i) => TOP_LAYER.includes(i) || c === solved[i]);
}

// 완성까지 버튼 수: 윗줄은 노란색이 위를 보거나 아래가 멀쩡할 때만 돌린다 (춤 도중에 돌리면 길이 없다 → 되돌리라고 알려 준다)
export function twistSteps(state: string, solved: string, max = 14): number {
  let layer = [state];
  const seen = new Set(layer);
  for (let depth = 0; depth <= max && layer.length; depth++) {
    if (layer.includes(solved)) return depth;
    const next: string[] = [];
    for (const s of layer) {
      const buttons: PuzzleButton[] = isUp(s) || lowerIntact(s, solved) ? ['twist', 'U', "U'"] : ['twist'];
      for (const b of buttons) {
        const t = press(s, b);
        if (seen.has(t)) continue;
        seen.add(t);
        next.push(t);
      }
    }
    layer = next;
  }
  return Infinity;
}

// 문제 하나를 만든다 (노란색이 위, 큐브를 통째로 무작위로 돌린 모습에서)
export function makeTwist(kind: TwistKind, rand = Math.random): Puzzle {
  const solved = applyMoves(YELLOW_UP, randomTurns('y', rand));
  const first = kind === 'twist1' ? 2 : pickOne<2 | 4>([2, 4], rand);
  const turn = pickOne<Move>(['U', "U'", 'U2'], rand);
  const start = twisted(solved, twistPlan(first, turn));
  // 반짝이는 곳은 조각이 아니라 늘 오른쪽 앞 자리
  const base = { kind, state: start, cells: FRONT_RIGHT, shine: () => FRONT_RIGHT };
  // 한 동작씩: 8동작(춤 두 번)을 차례로 다 누른다
  if (kind === 'twist1') return { ...base, buttons: twistDance(2), guided: true, goal: isUp, distance: (s) => (isUp(s) ? 0 : 1) };
  if (kind === 'twistUp') {
    const target = applyMoves(start, twistDance(first));
    const goal = (s: string) => s === target;
    return { ...base, buttons: ['twist'], goal, distance: (s) => stepsTo(s, ['twist'], goal, 6) };
  }
  // 끝까지: 처음에 윗줄이 돌아가 있을 수도 있다
  const state = applyMoves(start, randomTurns('U', rand));
  return { ...base, state, buttons: ['U', 'twist', "U'"], goal: (s) => s === solved, distance: (s) => twistSteps(s, solved) };
}
