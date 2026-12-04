// 완성 섬 소개 장면들: 목표 → 꼭짓점이 제자리에서 도는 모습 → 도리도리 춤 → 두 번에 안 되면 두 번 더 → 윗줄만 돌려 다음 친구 → 믿고 끝까지
import { applyMoves, type Move } from '../../core/moves';
import { YELLOW_UP } from '../../course/petal';
import { TWIST } from '../../course/puzzle';
import { FRONT_RIGHT, twistDance, twistPlan, twisted } from '../../course/twist';
import { TOP_CORNERS } from '../../solver/beginner/kidLast';
import type { Slide } from './introSlides';

/** 윗면 전체 칸 */
const TOP_FACE = [0, 1, 2, 3, 4, 5, 6, 7, 8];
/** 둘째 꼭짓점을 데려오는 윗줄 돌리기 */
const TURN: Move = 'U';
/** 첫 꼭짓점이 춤 두 번짜리인 모습, 네 번짜리인 모습 */
const TWO = twisted(YELLOW_UP, twistPlan(2, TURN));
const FOUR = twisted(YELLOW_UP, twistPlan(4, TURN));
/** 윗면 칸이 노란색이 아닌(노란색이 옆을 보는) 꼭짓점들 */
const sideways = (state: string) => TOP_CORNERS.filter((cells) => state[cells[0]] !== state[4]);
/** 오른쪽 앞 조각이 제자리에서 돌아 노란색이 위로 가는 길 (칸의 색이 옮겨 갈 칸) */
const YELLOW_AT = FRONT_RIGHT.findIndex((i) => TWO[i] === TWO[4]);
const SPUN = FRONT_RIGHT.map((_, i) => FRONT_RIGHT[(i - YELLOW_AT + 3) % 3]);
/** 첫 꼭짓점을 다 돌린 뒤 (아래가 망가져 보인다) */
const FIRST_DONE = applyMoves(TWO, twistDance(2));
/** 그때 데려올 다음 친구 */
const NEXT_FRIEND = sideways(FIRST_DONE)[0];

// 춤 장면: 오른쪽 앞 조각을 노란색이 위를 볼 때까지 times번 춘다
const dancing = (base: string, times: number) => ({
  base, cells: FRONT_RIGHT, moves: twistDance(times), finish: FRONT_RIGHT, vivid: true, fast: true, strip: 'cheer' as const, stripFrom: 0, stripLen: TWIST.length,
});

// 처음부터 끝까지: 춤 → 윗줄 → 춤 → 윗줄. 윗줄 돌리기는 그림 줄을 끄고(-1) 춤 동작만 밝힌다
const whole = () => {
  const round = (times: number) => twistDance(times).map((_, i) => i % TWIST.length);
  const stripMap = [...round(2), -1, ...round(4), -1];
  return { base: TWO, cells: TOP_FACE, moves: twistPlan(2, TURN), finish: TOP_FACE, vivid: true, fast: true, strip: 'cheer' as const, stripMap, stripSteps: TWIST };
};

export const TWIST_SLIDES = {
  twGoal: { base: TWO, cells: sideways(TWO).flat(), moves: [], vivid: true, noNote: true, text: 'introTwist' },
  // 춤 없이 조각이 제자리에서 빙그르 도는 모습만 먼저 보여 준다
  twChange: {
    base: TWO, cells: FRONT_RIGHT, moves: [], glide: { from: FRONT_RIGHT, to: SPUN, cycle: true },
    finish: FRONT_RIGHT, hint: FRONT_RIGHT, calm: true, vivid: true, text: 'introTwistSpin',
  },
  twDance: { ...dancing(TWO, 2), text: 'introTwistDance' },
  twUp: { ...dancing(FOUR, 4), text: 'introTwistUp' },
  twNext: { base: FIRST_DONE, cells: NEXT_FRIEND, moves: [TURN], finish: FRONT_RIGHT, vivid: true, calm: true, text: 'introTwistNext' },
  twTrust: { ...whole(), text: 'introTwistTrust' },
} satisfies Record<string, Slide>;
