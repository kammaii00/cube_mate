// 같이 해 보기에서 큐비가 이끄는 조각 하나를 "목표 → 이유 → 동작"으로 나눈다:
// 조각이 갈 자리(목표)와, 같은 목적의 회전 묶음마다 왜 하는지(이유)를 꼬마 코스 말로 정한다
import type { Face } from '../core/faces';
import { applyMoves, parseMove, type Move } from '../core/moves';
import type { Chunk, Mission } from '../solver/beginner/lesson';
import { followCells } from './pieces';
import { SIDE_CELLS, SIDE_CENTERS } from './sides';
import { SPOT_CELLS } from './spots';

/** 꼬마 코스에서 말해 주는 이유 (흰 꽃은 꽃잎 올리기를 더 잘게 나눈다) */
export type GuideWhy =
  | 'petalBusy' | 'petalMove' | 'petalSide' | 'petalBottom'
  | 'turnColor' | 'setupPetal' | 'drop'
  | 'turnSlot' | 'setupAbove' | 'cornerRight' | 'cornerFront' | 'cornerUp' | 'turnStuck' | 'cornerStuck'
  | 'edgeSlot' | 'edgeTurnStuck' | 'setupMatch' | 'edgeFront' | 'edgeRight' | 'edgeStuck' | 'pairDown' | 'pairDownFront'
  | 'shapeTurn' | 'shapeDot' | 'shapeL' | 'shapeLine'
  | 'sideTurn' | 'sideHold' | 'sideSwap' | 'sideAny'
  | 'spotHold' | 'spotSwing' | 'spotAny'
  | 'twistBring' | 'twistDance' | 'twistLast' | 'mixDance' | 'mixTurn';

/** 같은 이유로 하는 회전 묶음 (dance면 오른손 춤을 reps번 춘다, slide면 2층 미끄럼틀 춤이나 노란 십자 샌드위치 춤, 옆 색 자리 바꾸기 춤, 세 색 조각 빙글빙글 춤, 완성 도리도리 춤) */
export interface GuideChunk {
  why: GuideWhy;
  moves: Move[];
  dance: boolean;
  slide?: 'slideR' | 'slideF' | 'sandwich' | 'fish' | 'swing' | 'twist';
  /** 춤의 일부만 하는 묶음의 동작들 (짝꿍 이야기: 미끄럼틀 춤 앞 4동작 / 뒤 4동작) */
  steps?: Move[];
  reps: number;
  /** 맞춰야 하는 가운데 색 (흰 십자: 꽃잎 옆 색) */
  color?: string;
}

/** 노란 위 큐브의 꽃잎 자리(윗면 모서리 칸) */
const PETAL_SPOTS = [1, 3, 5, 7];
/** 흰색 (면 글자) */
const WHITE = 'U';

/** 흰 십자·1층 묶음은 풀이의 이유를 그대로 쓴다 */
const SAME: Partial<Record<Chunk['why'], GuideWhy>> = {
  turnColor: 'turnColor', setupPetal: 'setupPetal', drop: 'drop',
  turnSlot: 'turnSlot', setupAbove: 'setupAbove', turnStuck: 'turnStuck',
  cornerRight: 'cornerRight', cornerFront: 'cornerFront', cornerUp: 'cornerUp', cornerStuck: 'cornerStuck',
  setupMatch: 'setupMatch', edgeFront: 'edgeFront', edgeRight: 'edgeRight', edgeStuck: 'edgeStuck',
};
/** 2층 단계에서는 큐브 통째 돌리기 이유를 모서리 말로 바꾼다 */
const EDGE_WHY: Partial<Record<GuideWhy, GuideWhy>> = { turnSlot: 'edgeSlot', turnStuck: 'edgeTurnStuck' };
/** 2층 공식 → 미끄럼틀 춤 버튼 이름 */
const SLIDES: Partial<Record<string, 'slideR' | 'slideF'>> = { toRight: 'slideR', toFront: 'slideF' };

// 칸이 윗줄(위 줄을 돌리면 움직이는 칸)에 있는지
function onTopLayer(cell: number): boolean {
  return followCells([cell], 'U')[0] !== cell;
}

// 흰 꽃 꽃잎 하나의 회전들을 묶음으로 나눈다: 윗면 돌리기(자리 비우기·옮기기), 옆면 돌리기(올리기·옮기기)
function splitPetal(start: string, moves: Move[], piece: number[]): GuideChunk[] {
  const out: GuideChunk[] = [];
  let state = start;
  let white = piece.find((i) => start[i] === WHITE) ?? piece[0];
  for (let i = 0; i < moves.length; ) {
    const face = parseMove(moves[i]).face;
    let j = i + 1;
    while (j < moves.length && parseMove(moves[j]).face === face) j++;
    const group = moves.slice(i, j);
    // 윗면: 다른 꽃잎이 이미 있고 이 꽃잎은 아래쪽에 있으면 "자리 비우기", 아니면 "옮기기"
    const busy = PETAL_SPOTS.some((c) => c !== white && state[c] === WHITE) && !onTopLayer(white);
    state = applyMoves(state, group);
    white = group.reduce((c, m) => followCells([c], m)[0], white);
    const lifted = PETAL_SPOTS.includes(white);
    const why: GuideWhy = face === 'U' ? (busy ? 'petalBusy' : 'petalMove')
      : !lifted ? 'petalMove'
      : group.length === 1 && parseMove(group[0]).turns === 2 ? 'petalBottom' : 'petalSide';
    const last = out[out.length - 1];
    if (last && last.why === why && why === 'petalMove') last.moves.push(...group);
    else out.push({ why, moves: [...group], dance: false, reps: 1 });
    i = j;
  }
  return out;
}

/** 노란 십자 단계의 이유: 윗면 돌려 모양 맞추기, 점·꺾인 모양·막대에서 샌드위치 춤 */
const SHAPE_WHY: Partial<Record<Chunk['why'], GuideWhy>> = { setupShape: 'shapeTurn', shapeDot: 'shapeDot', shapeL: 'shapeL', shapeLine: 'shapeLine' };
/** 옆 색 단계의 이유: 윗면 돌려 맞춰 보기, 맞는 두 개를 오른쪽·뒤에 잡기, 자리 바꾸기 춤(잡고 / 아무 데서나) */
const SIDE_WHY: Partial<Record<Chunk['why'], GuideWhy>> = { setupSide: 'sideTurn', holdSide: 'sideHold', sideSwap: 'sideSwap', sideAny: 'sideAny' };

/** 세 색 조각 단계의 이유: 제자리 조각을 오른쪽 앞에 잡기, 빙글빙글 춤(잡고 / 아무 데서나) */
const SPOT_WHY: Partial<Record<Chunk['why'], GuideWhy>> = { holdCorner: 'spotHold', cornerSwap: 'spotSwing', cornerAny: 'spotAny' };

// 미션(조각 하나)의 묶음들을 꼬마 코스 묶음으로 바꾼다
export function guideChunks(start: string, mission: Mission): GuideChunk[] {
  return mission.chunks.flatMap((c): GuideChunk[] => {
    // 노란 십자: 윗면 돌리기와 샌드위치 춤 (조각 하나가 아니라 윗면 모양을 보고 한다)
    if (mission.stage === 4 && SHAPE_WHY[c.why]) return [{ why: SHAPE_WHY[c.why]!, moves: c.moves, dance: false, slide: c.formula === 'cross' ? 'sandwich' : undefined, reps: 1 }];
    // 옆 색: 윗면 돌리기, 큐브 잡기, 자리 바꾸기 춤 (윗면 모서리 넷을 함께 본다)
    if (mission.stage === 5 && SIDE_WHY[c.why]) return [{ why: SIDE_WHY[c.why]!, moves: c.moves, dance: false, slide: c.formula === 'fishDance' ? 'fish' : undefined, reps: c.reps ?? 1 }];
    // 세 색 조각 자리: 큐브 잡기, 빙글빙글 춤 (윗면 꼭짓점 넷을 함께 본다)
    if (mission.stage === 6 && SPOT_WHY[c.why]) return [{ why: SPOT_WHY[c.why]!, moves: c.moves, dance: false, slide: c.formula === 'swing' ? 'swing' : undefined, reps: c.reps ?? 1 }];
    // 완성: 윗줄만 돌려 다음 꼭짓점 데려오기(마지막이면 맞추기), 도리도리 춤
    if (mission.stage === 7) return [twistChunk(mission, c)];
    if (c.why === 'petal') return splitPetal(applyMoves(start, movesBefore(mission, c)), c.moves, followAll(mission.piece, movesBefore(mission, c)));
    const why = SAME[c.why] ?? 'petalMove';
    const slide = c.formula ? SLIDES[c.formula] : undefined;
    // 2층 미끄럼틀 춤으로 조각을 넣을 때: "꼭짓점 친구 불러오기"(앞 4동작)와 "손잡고 같이 내려가기"(뒤 4동작) 두 묶음으로 나눈다
    if (slide && (why === 'edgeFront' || why === 'edgeRight')) {
      const [call, down] = [c.moves.slice(0, 4), c.moves.slice(4)];
      return [
        { why, moves: call, dance: false, steps: call, reps: 1 },
        { why: why === 'edgeRight' ? 'pairDownFront' : 'pairDown', moves: down, dance: false, steps: down, reps: 1 },
      ];
    }
    return [{ why: (mission.stage === 3 && EDGE_WHY[why]) || why, moves: c.moves, dance: c.formula === 'right', slide, reps: c.reps ?? 1, color: c.color }];
  });
}

// 완성 단계의 묶음 하나: 뒤에 춤이 더 없는 윗줄 돌리기는 "마지막 맞추기"
function twistChunk(mission: Mission, chunk: Chunk): GuideChunk {
  if (chunk.formula === 'twist') return { why: 'twistDance', moves: chunk.moves, dance: false, slide: 'twist', reps: chunk.reps ?? 2 };
  const more = mission.chunks.slice(mission.chunks.indexOf(chunk) + 1).some((c) => c.formula === 'twist');
  return { why: more ? 'twistBring' : 'twistLast', moves: chunk.moves, dance: false, reps: 1 };
}

// 미션 안에서 그 묶음 앞에 한 회전들
function movesBefore(mission: Mission, chunk: Chunk): Move[] {
  return mission.chunks.slice(0, mission.chunks.indexOf(chunk)).flatMap((c) => c.moves);
}

// 칸들이 회전들을 따라 옮겨 간 칸
function followAll(cells: number[], moves: Move[]): number[] {
  return moves.reduce((c, m) => followCells(c, m), cells);
}

// 조각이 갈 자리 (시작 모습 기준 칸들): 흰 십자·1층은 풀이가 정한 자리, 흰 꽃은 다 돌린 뒤 꽃잎이 놓인 자리
export function guideSlot(mission: Mission): number[] {
  if (mission.slot) return mission.slot;
  return followAll(mission.piece, mission.chunks.flatMap((c) => c.moves));
}

/** 목표 그림: 갈 자리는 하늘색으로 칠하고, 조각과 자리 두 곳만 반짝인다 (조각은 화살표 이름표로 가리킨다) */
export interface GoalView {
  state: string;
  highlight: number[];
  piece: number[];
  slot: number[];
  /** 흰 십자: 꽃잎 옆 색 (이름표 색과 목표 문구에 쓴다) */
  side?: Face;
  /** 조각이 이미 자기 자리에 거꾸로 들어가 있으면 true (자리를 하늘색으로 덮지 않는다) */
  stuck: boolean;
}

/** 노란 위 큐브의 윗면 모서리 칸 (노란 십자 자리) */
const CROSS_SPOTS = [1, 3, 5, 7];

// 조각 하나의 목표 그림을 만든다 (조각이 자기 자리에 거꾸로 있으면 진짜 색 그대로 조각만 반짝인다)
// 노란 십자는 조각 대신 윗면: 아직 노란색이 아닌 십자 자리를 하늘색으로 칠하고 십자 자리를 반짝인다.
// 옆 색은 노란 십자 조각의 옆 칸과 그 아래 가운데를, 세 색 조각은 윗면 꼭짓점 넷을 반짝인다
export function goalView(start: string, piece: number[], slot: number[], stage: number): GoalView {
  if (stage >= 6) return { state: start, highlight: SPOT_CELLS, piece: [], slot: [], stuck: false };
  if (stage === 5) return { state: start, highlight: [...SIDE_CELLS, ...SIDE_CENTERS], piece: [], slot: [], stuck: false };
  if (stage === 4) {
    const state = [...start].map((c, i) => (CROSS_SPOTS.includes(i) && c !== 'D' ? 'S' : c)).join('');
    return { state, highlight: [...CROSS_SPOTS, 4], piece: [], slot: [], stuck: false };
  }
  const side = stage === 1 ? (piece.map((i) => start[i]).find((c) => c !== WHITE) as Face | undefined) : undefined;
  const stuck = [...piece].sort().join() === [...slot].sort().join();
  if (stuck) return { state: start, highlight: piece, piece, slot: [], side, stuck };
  const state = [...start].map((c, i) => (slot.includes(i) ? 'S' : c)).join('');
  return { state, highlight: [...piece, ...slot], piece, slot, side, stuck };
}
