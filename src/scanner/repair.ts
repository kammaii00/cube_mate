// 카메라가 몇 칸의 색을 헷갈려 "있을 수 없는 큐브"가 됐을 때, 헷갈렸을 법한 칸 두 개의 색을 맞바꿔 고친다.
// (색마다 9칸으로 나누기 때문에, 한 칸을 잘못 읽으면 다른 한 칸도 함께 바뀌어 있다)
import { FACES, type Face } from '../core/faces';
import { countProblems } from '../core/validate';

/** 칸 위치와 색으로, 그 칸을 그 색으로 볼 때의 색 차이(작을수록 그럴듯함)를 준다 */
export type CellCost = (pos: number, face: Face) => number;

// 두 칸의 색을 맞바꾼 상태를 만든다
function swapped(state: string, i: number, j: number): string {
  const cells = [...state];
  [cells[i], cells[j]] = [cells[j], cells[i]];
  return cells.join('');
}

// 맞바꾸면 문제가 사라지는 두 칸 중 가장 그럴듯한 것(색 차이가 가장 적게 늘어나는 것)을 찾는다. 없으면 null
export function repairBySwap(state: string, cost: CellCost): { state: string; extra: number } | null {
  const pairs: { i: number; j: number; extra: number }[] = [];
  for (let i = 0; i < 54; i++)
    for (let j = i + 1; j < 54; j++) {
      if (i % 9 === 4 || j % 9 === 4 || state[i] === state[j]) continue;
      const a = state[i] as Face;
      const b = state[j] as Face;
      pairs.push({ i, j, extra: cost(i, b) + cost(j, a) - cost(i, a) - cost(j, b) });
    }
  pairs.sort((x, y) => x.extra - y.extra);
  for (const { i, j, extra } of pairs) {
    const next = swapped(state, i, j);
    if (countProblems(next) === 0) return { state: next, extra };
  }
  return null;
}

/** 면 순서대로의 색 번호 (cost 함수에 넘길 때) */
export const faceIndex = (face: Face) => FACES.indexOf(face);
