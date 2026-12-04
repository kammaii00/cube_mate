// 세 색 조각 섬 소개 장면들: 목표 → 제자리(돌아가 있어도 됨) → 세 조각이 빙글 옮기는 모습 → 빙글빙글 춤 → 제자리 조각을 오른쪽 앞에 두고 춤 → 하나도 없으면 아무 데서나
import { applyMoves, type Move } from '../../core/moves';
import { YELLOW_UP } from '../../course/petal';
import { followCells } from '../../course/pieces';
import { SWING } from '../../course/puzzle';
import { MOVING_CELLS, SPOT_CELLS, UNSWING, colorPairs, spotsOnly, spotsPlan, twistCorner } from '../../course/spots';
import { TOP_CORNERS, cornerHomes } from '../../solver/beginner/kidLast';
import type { Slide } from './introSlides';

/** 오른쪽 앞 위 세 색 조각 */
const FRONT_RIGHT = TOP_CORNERS[0];
/** 제자리 조각이 오른쪽 앞이 아닌 곳에 하나 있는 모습 */
const HOLD_SETUP: Move[] = [...UNSWING, 'y'];
/** 제자리 조각이 하나도 없는 모습: 거꾸로 춘 춤 두 번(사이에 큐브를 돌려) 중에서 찾는다 */
const ANY_SETUP: Move[] =
  (['y', "y'", 'y2'] as Move[])
    .map((y): Move[] => [...UNSWING, y, ...UNSWING])
    .find((setup) => !cornerHomes(applyMoves(YELLOW_UP, setup)).some(Boolean)) ?? UNSWING;

/** 춤을 추기 전 모습 (한 번 추면 다 맞는다) */
const BEFORE = spotsOnly(applyMoves(YELLOW_UP, UNSWING));
/** 춤이 옮기는 세 조각의 칸들이 가는 곳 */
const MOVED_TO = SWING.reduce((cells, m) => followCells(cells, m), MOVING_CELLS);
/** 제자리에서 돌아가 있는 오른쪽 앞 조각 */
const TWISTED = twistCorner(spotsOnly(YELLOW_UP), FRONT_RIGHT);

// 규칙대로 다 맞추는 장면: 큐브 돌리기는 그림 줄을 끄고(-1), 빙글빙글 춤 동작만 구호 그림 줄에서 밝힌다
const plan = (setup: Move[]) => {
  const base = spotsOnly(applyMoves(YELLOW_UP, setup));
  const steps = spotsPlan(base);
  const moves = steps.flatMap((p) => p.moves);
  const stripMap = steps.flatMap((p) => p.moves.map((_, i) => (p.dance ? i : -1)));
  return { base, cells: SPOT_CELLS, moves, finish: SPOT_CELLS, vivid: true, fast: true, strip: 'cheer' as const, stripMap, stripSteps: SWING };
};

export const SPOT_SLIDES = {
  csGoal: { base: spotsOnly(YELLOW_UP), cells: SPOT_CELLS, moves: [], vivid: true, noNote: true, text: 'introSpot' },
  csHome: { base: TWISTED, cells: FRONT_RIGHT, moves: [], vivid: true, pairs: colorPairs(TWISTED, FRONT_RIGHT), text: 'introSpotHome' },
  // 춤 없이 세 조각이 휙 자리를 옮기는 모습만 먼저 보여 주고, 다 가면 옮긴 세 조각만 반짝인다
  csSwap: {
    base: BEFORE, cells: MOVING_CELLS, moves: [], glide: { from: MOVING_CELLS, to: MOVED_TO, cycle: true },
    finish: MOVING_CELLS, hint: MOVING_CELLS, calm: true, vivid: true, text: 'introSpotSwap',
  },
  csSwing: {
    base: BEFORE, cells: MOVING_CELLS, moves: SWING, finish: MOVING_CELLS, vivid: true, calm: true,
    hint: MOVING_CELLS, strip: 'cheer' as const, stripFrom: 0, stripLen: SWING.length, text: 'introSwing',
  },
  csHold: { ...plan(HOLD_SETUP), text: 'introSpotHold' },
  csAny: { ...plan(ANY_SETUP), text: 'introSpotAny' },
} satisfies Record<string, Slide>;
