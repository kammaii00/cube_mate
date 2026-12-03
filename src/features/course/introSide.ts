// 옆 색 섬 소개 장면들: 목표(옆 색이 아래 가운데와 같게) → 두 조각이 자리 바꾸는 모습 → 자리 바꾸기 춤 → 맞는 두 개를 오른쪽·뒤에 두고 춤 → 마주 보면 아무 데서나 춤
import { applyMoves, type Move } from '../../core/moves';
import { YELLOW_UP } from '../../course/petal';
import { FISH } from '../../course/puzzle';
import { SIDE_CELLS, SIDE_CENTERS, SWAP_CELLS as SWAPPED, UNFISH, sideCount, sideEdgesOnly, sidesPlan } from '../../course/sides';
import { bestSideTurn, sideHoldTurn } from '../../solver/beginner/kidLast';
import type { Slide } from './introSlides';

/** 앞 조각(윗칸 7·옆칸 19)과 왼쪽 조각(윗칸 3·옆칸 37) */
const FRONT_EDGE = [7, 19];
const LEFT_EDGE = [3, 37];
/** 맞는 두 개가 이웃해 있지만 오른쪽·뒤가 아닌 모습: 앞·왼쪽이 바뀐 큐브를 윗면 한 번, 큐브 한 번 돌린다 */
const HOLD_SETUP: Move[] = [...UNFISH, 'U', 'y'];
/** 맞는 두 개가 마주 보는 모습: 자리 바꾸기 춤 사이에 윗면을 돌려 가며 찾는다 */
const ANY_SETUP: Move[] =
  (['U', "U'", 'U2'] as Move[])
    .map((u): Move[] => [...FISH, u, ...FISH])
    .find((setup) => {
      const s = applyMoves(YELLOW_UP, setup);
      const aligned = applyMoves(s, bestSideTurn(s));
      return sideCount(aligned) < 4 && !sideHoldTurn(aligned);
    }) ?? [...FISH, 'U', ...FISH];

// 규칙대로 다 맞추는 장면: 윗면·큐브 돌리기는 그림 줄을 끄고(-1), 자리 바꾸기 춤 동작만 구호 그림 줄에서 밝힌다
const plan = (setup: Move[]) => {
  const base = sideEdgesOnly(applyMoves(YELLOW_UP, setup));
  const steps = sidesPlan(base);
  const moves = steps.flatMap((p) => p.moves);
  const stripMap = steps.flatMap((p) => p.moves.map((_, i) => (p.dance ? i : -1)));
  return { base, cells: SIDE_CELLS, moves, finish: SIDE_CELLS, vivid: true, fast: true, strip: 'cheer' as const, stripMap, stripSteps: FISH };
};

export const SIDE_SLIDES = {
  sdGoal: { base: sideEdgesOnly(YELLOW_UP), cells: [...SIDE_CELLS, ...SIDE_CENTERS], moves: [], vivid: true, noNote: true, text: 'introSide' },
  // 춤 없이 앞·왼쪽 두 조각이 휙 자리를 바꾸는 모습만 먼저 보여 주고, 다 가면 자리를 바꾼 두 조각만 반짝인다
  sdSwap: {
    base: sideEdgesOnly(applyMoves(YELLOW_UP, UNFISH)), cells: [...FRONT_EDGE, ...LEFT_EDGE], moves: [], glide: { from: FRONT_EDGE, to: LEFT_EDGE, swap: true },
    finish: SWAPPED, hint: SWAPPED, calm: true, vivid: true, text: 'introSideSwap',
  },
  sdFish: {
    base: sideEdgesOnly(applyMoves(YELLOW_UP, UNFISH)), cells: SWAPPED, moves: FISH, finish: SWAPPED, vivid: true, calm: true,
    hint: SWAPPED, strip: 'cheer' as const, stripFrom: 0, stripLen: FISH.length, text: 'introFish',
  },
  sdHold: { ...plan(HOLD_SETUP), text: 'introSideHold' },
  sdAny: { ...plan(ANY_SETUP), text: 'introSideAny' },
} satisfies Record<string, Slide>;
