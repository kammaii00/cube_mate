// 진짜 큐브 연습의 단계별 목표 그림
import { SOLVED } from '../../core/faces';
import { applyMoves, flipUpsideDown, parseAlg } from '../../core/moves';
import { PIECES } from '../../course/pieces';
import { SIDE_CELLS } from '../../course/sides';
import { SPOT_CELLS } from '../../course/spots';
import { stagePicture } from '../learn/frames';

/** 노란색이 위인 다 맞춘 큐브 (잡는 법 그림) */
export const YELLOW_UP = flipUpsideDown(SOLVED);
/** 흰 꽃 그림: 노란 위 큐브에서 앞·뒤·오른쪽·왼쪽을 두 번씩 돌리면 흰 십자가 위로 올라와 꽃이 된다 */
const DAISY = applyMoves(YELLOW_UP, parseAlg('F2 R2 B2 L2'));
/** 노란 위 큐브의 윗면 꼭짓점 칸들 (노란 십자 그림에서는 아직 신경 쓰지 않아 회색) */
const TOP_CORNER_CELLS = new Set(PIECES.filter((p) => p.length === 3 && p.some((i) => i < 9)).flat());
/** 윗면 9칸 */
const TOP_FACE = [0, 1, 2, 3, 4, 5, 6, 7, 8];

// 목표 그림: 흰 꽃은 꽃 모양, 십자·1층은 뒤집어 아래쪽(흰 면)을 본 모습, 노란 십자는 윗면 꼭짓점을 회색으로,
// 옆 색은 노란 십자 그림에 십자 조각의 옆 칸까지, 세 색 조각은 윗면 꼭짓점까지 밝게, 완성은 다 맞춘 큐브의 노란 면
export function goalPicture(stage: number) {
  if (stage === 0) return { state: DAISY, highlight: [1, 3, 4, 5, 7, 13, 22], flipped: false };
  if (stage === 7) return { state: YELLOW_UP, highlight: TOP_FACE, flipped: false };
  const picture = stagePicture(Math.min(stage, 4), YELLOW_UP);
  if (stage < 4) return picture;
  if (stage === 6) return { ...picture, highlight: [...picture.highlight, ...SIDE_CELLS, ...SPOT_CELLS] };
  const state = [...picture.state].map((c, i) => (TOP_CORNER_CELLS.has(i) ? 'X' : c)).join('');
  return { ...picture, state, highlight: stage === 5 ? [...picture.highlight, ...SIDE_CELLS] : picture.highlight };
}
