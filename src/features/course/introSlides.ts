// 소개 장면들: 조각 친구(한 색·두 색·세 색 조각·제자리), 흰 꽃 꽃잎 올리기, 흰 십자 꽃잎 내리기, 1층 오른손 춤, 2층 미끄럼틀 춤, 노란 십자 샌드위치 춤, 옆 색 자리 바꾸기 춤(introSide.ts), 세 색 조각 빙글빙글 춤(introSpot.ts)
import { applyMoves, invertMove, type Move } from '../../core/moves';
import { DFR, FIRST_LAYER, UNDANCE } from '../../course/corner';
import { FR, SLIDE_FRONT, SLIDE_RIGHT, grayTop, layer2Setup } from '../../course/layer2';
import { UF, YELLOW_UP, daisyBase } from '../../course/petal';
import { CORNERS, EDGES, centerPairs, followCells } from '../../course/pieces';
import { DANCE, SANDWICH, keepWhite, paintSlot } from '../../course/puzzle';
import { HOLD_CELLS, UNSANDWICH, ycrossPath, yellowCells, yellowEdgesOnly } from '../../course/ycross';
import type { MessageKey } from '../../i18n';
import { SIDE_SLIDES } from './introSide';
import { SPOT_SLIDES } from './introSpot';
import { TWIST_SLIDES } from './introTwist';

/** 조각 하나 스르르 옮기기 (to = 갈 자리 칸들, axis = 굴리는 축) */
export interface Glide {
  from: number[];
  to: number[];
  axis?: 0 | 1 | 2;
  /** from 조각과 to 조각이 서로 자리를 바꾼다 */
  swap?: boolean;
  /** 여러 조각이 함께 옮겨 간다: from[i] 칸이 to[i] 칸으로 */
  cycle?: boolean;
}

// 장면의 조각 옮기기들 (없으면 빈 목록)
export function glidesOf(slide: Slide): Glide[] {
  return !slide.glide ? [] : Array.isArray(slide.glide) ? slide.glide : [slide.glide];
}

/** 소개 한 장: 처음 모습, 반짝일 칸, 보여 줄 회전들(없으면 멈춘 그림), 설명 문구 */
export interface Slide {
  /** 처음 모습 (없으면 다 맞춘 큐브) */
  base?: string;
  /** 처음에 함께 밝게 보여 줄 같은 종류 조각 전부 (예: 두 색 조각 12개) */
  all?: number[];
  cells: number[];
  /** 차례로 돌린 뒤 거꾸로 되돌리기를 반복한다 (finish가 있으면 되돌리지 않는다) */
  moves: Move[];
  /** 다 돌리면 이 칸들을 반짝인 뒤 처음 모습으로 돌아가 다시 돌린다 (예: 꽃잎 4개) */
  finish?: number[];
  /** 큐브를 뒤집어 아래(흰 면)를 보여 준다 */
  flip?: boolean;
  /** 흐리게 하지 않고 늘 밝게 둘 칸 (꽃잎 소개: 노란 가운데와 꽃잎 자리) */
  bright?: number[];
  /** 흐리게 하지 않는다 (이미 회색으로 칠한 그림: 남은 색 조각이 모두 잘 보이게) */
  vivid?: boolean;
  /** 빨리 돌린다 (오른손 춤처럼 회전이 많을 때) */
  fast?: boolean;
  /** 느긋하게 돌린다: 처음 모습을 오래 보여 준 뒤 천천히 (미끄럼틀 춤처럼 회전이 길 때) */
  calm?: boolean;
  /** 회전 대신 조각 하나를 from 칸에서 to 칸 자리로 스르르 옮긴다 (미끄럼틀 춤 이름 소개).
   * 여러 개면 차례로, from과 to가 같으면 제자리에서 뒤집는다 (노란 십자: 옆을 보던 노란색이 위로) */
  glide?: Glide | Glide[];
  /** 움직이기 전 멈춘 그림에서 이름표 화살표로 가리킬 조각 (예: 꼭짓점 친구) */
  point?: { cells: number[]; label: MessageKey };
  /** 처음 말하는 동안(움직이기 전) 함께 깜빡일 칸 (예: 조각 윗색과 같은 색 가운데) */
  hint?: number[];
  /** 큐브 아래에 춤 동작 그림 줄을 보여 주고 지금 동작을 밝힌다 (cheer: 칸 아래에 구호, number: 번호) */
  strip?: 'cheer' | 'dance' | 'number';
  /** 그림 줄에 보여 줄 동작: moves 중 몇 번째부터(앞의 준비 동작은 뺀다), 몇 개씩(여러 번 반복하는 춤은 한 번 분량) */
  stripFrom?: number;
  stripLen?: number;
  /** 춤 사이에 큐브를 돌리는 회전이 끼는 장면: 회전마다 그림 줄에서 밝힐 칸 번호(돌리는 회전은 -1)와 줄에 그릴 춤 동작들 */
  stripMap?: number[];
  stripSteps?: Move[];
  /** 움직임 도중 설명하려고 멈추는 자리: at번째 회전 앞에서 윗면을 보여 주고 4번·8번을 반짝이며 text를 말한다 */
  pauses?: { at: number; text: MessageKey; then?: MessageKey }[];
  /** 장이 열리자마자 큐브를 돌려 윗면을 똑바로 보여 준다 (노란 십자 '큐브의 위쪽을 잘 봐!') */
  lookTop?: boolean;
  /** 작은 글씨(…Note) 문구가 없는 장면 */
  noNote?: boolean;
  /** 작은 글씨 문구를 …Note 대신 이 문구로 (같은 큰 글씨를 다른 장면에서 쓸 때) */
  note?: MessageKey;
  /** 제목 옆 색 점 개수 (한 색 1, 두 색 2, 세 색 3) */
  dots?: number;
  /** 처음에 이 칸들을 하나씩 깜빡이며 "하나! 둘!" 같이 센다 (조각 소개) */
  count?: number[];
  /** 조각 칸과 옆 가운데를 같은 색끼리 짝지어 차례로 깜빡인다 (제자리 소개) */
  pairs?: number[][];
  text: MessageKey;
}

/** 흰 꽃 소개 그림들: 다 된 흰 꽃, 꽃잎이 옆에 / 바닥에 / 자리가 차 있을 때 */
const DAISY = daisyBase();
const PETALS = [1, 3, 5, 7];
// 꽃잎 자리에 흰색이 아닌 조각이 있으면 그 조각을 통째로 회색(X)으로 바꾼다
function grayNonPetals(state: string): string {
  const gray = new Set(EDGES.filter((p) => p.some((i) => PETALS.includes(i) && state[i] !== 'U')).flat());
  return [...state].map((c, i) => (gray.has(i) ? 'X' : c)).join('');
}
const after = (moves: Move[]) => ({ base: grayNonPetals(applyMoves(DAISY, moves)), cells: moves.reduce((c, m) => followCells(c, m), UF), finish: PETALS, bright: [4, ...PETALS] });

// 처음 모습에서 칸들이 회전들을 따라 어디로 가는지
const follow = (cells: number[], moves: Move[]) => moves.reduce((c, m) => followCells(c, m), cells);

/** 흰 십자: 흰 모서리와 가운데만 색을 남긴 그림. 꽃잎을 앞 가운데 위로 데려와 두 번 돌려 내린다 */
const edgesOnly = (s: string) => keepWhite(s, (p) => p.length === 2);
const CROSS_CELLS = [28, 30, 32, 34, 16, 25, 43, 52];
const drop = (setup: Move[], moves: Move[]) => {
  const cells = follow(UF, setup);
  const base = edgesOnly(applyMoves(DAISY, setup));
  return { base, cells, moves, finish: follow(cells, moves), vivid: true };
};

/** 1층: 흰 조각과 가운데만 색을 남긴 그림. 꼭짓점을 춤을 거꾸로 춰서 뺀 모습에서 다시 춤으로 넣는다 */
const dance = (times: number, top: Move[] = []) => {
  const setup = [...Array.from({ length: times }, () => UNDANCE).flat(), ...top];
  const moves = [...top.map(invertMove).reverse(), ...Array.from({ length: times }, () => DANCE).flat()];
  const base = keepWhite(applyMoves(YELLOW_UP, setup), () => true);
  return { base, cells: follow(DFR, setup), moves, finish: DFR, fast: true, vivid: true, strip: 'dance' as const, stripFrom: top.length, stripLen: DANCE.length };
};

/** 오른손 춤 이름 소개: 춤을 거꾸로 춰서 위로 뺀 세 색 조각이 춤 없이 스르르 아래 제자리로 굴러 들어가는 모습만 보여 준다.
 * 꼭짓점은 앞면 축(z)으로 오른쪽 아래로 굴러야 흰색이 아래를 보며 제대로 들어간다 */
const cornerGlide = () => {
  const { base, cells } = dance(1);
  return { base, cells, moves: [], glide: { from: cells, to: DFR, axis: 2 as const }, finish: DFR, calm: true, vivid: true };
};

/** 2층: 윗층(노란색 붙은 조각)은 회색. 2층 모서리를 미끄럼틀 춤을 거꾸로 춰서 뺀 모습에서 다시 춤으로 넣는다 */
const MIDDLE_EDGES = EDGES.filter((p) => p.every((i) => YELLOW_UP[i] !== 'U' && YELLOW_UP[i] !== 'D')).flat();
/** 오른쪽·앞 가운데 칸 */
const R_CENTER = 13;
const F_CENTER = 22;
const slide = (steps: Move[], top: Move[] = [], center?: number) => {
  const { state, cells } = layer2Setup(steps, top, () => 0);
  // 규칙 장면: 조각의 윗색 칸과, 그 색과 같은 가운데(보낼 쪽)를 말하는 동안 함께 반짝인다
  const hint = center === undefined ? undefined : [cells.find((i) => i < 9)!, center];
  // 넣을 자리(오른쪽 앞 2층)는 화면 연습처럼 하늘색으로 칠해 보여 준다
  return { base: paintSlot(grayTop(state), FR), cells, moves: [...top.map(invertMove).reverse(), ...steps], finish: FR, calm: true, vivid: true, hint, strip: 'cheer' as const, stripFrom: top.length, stripLen: steps.length };
};

/** 짝꿍 이야기: 미끄럼틀 춤 앞 4동작은 흰 꼭짓점 친구를 불러 조각 옆에 앉히고(call), 뒤 4동작은 둘이 손잡고 같이 내려간다(down) */
const pair = (part: 'call' | 'down', steps: Move[] = SLIDE_RIGHT) => {
  const { state, cells, corner } = layer2Setup(steps, [], () => 0);
  const half = steps.slice(0, 4);
  const start = part === 'call' ? state : applyMoves(state, half);
  const both = part === 'call' ? [...cells, ...corner] : follow([...cells, ...corner], half);
  const moves = part === 'call' ? half : steps.slice(4);
  const finish = follow(both, moves);
  const point = part === 'call' ? { cells: corner, label: 'pointCornerFriend' as const } : undefined;
  return { base: paintSlot(grayTop(start), FR), cells: both, moves, finish, calm: true, vivid: true, point, strip: 'cheer' as const };
};

/** 미끄럼틀 춤 이름 소개: 위 앞에 있는 조각이 춤 없이 스르르 2층 자리로 미끄러져 들어가는 모습만 보여 준다 */
const glide = (steps: Move[] = SLIDE_RIGHT) => {
  const { state, cells } = layer2Setup(steps, [], () => 0);
  return { base: paintSlot(grayTop(state), FR), cells, moves: [], glide: { from: cells, to: FR }, finish: FR, calm: true, vivid: true };
};

/** 노란 십자: 노란 두 색 조각의 노란 칸만 색을 남긴 그림. setup으로 모양을 만들고 moves(윗면 맞추기 + 샌드위치 춤)를 보여 준다.
 * 구호 그림 줄은 from번째 회전부터 샌드위치 춤 6동작씩, 다 추면 노란 칸들이 반짝인다 */
const ycross = (setup: Move[], moves: Move[], from = 0, fast = false) => {
  const base = yellowEdgesOnly(applyMoves(YELLOW_UP, setup));
  const speed = fast ? { fast: true } : { calm: true };
  return { base, cells: yellowCells(base), moves, finish: yellowCells(applyMoves(base, moves)), vivid: true, ...speed, strip: 'cheer' as const, stripFrom: from, stripLen: SANDWICH.length };
};

/** 노란 점 모습(가운데만 노랑): 다 맞춘 모습에서 샌드위치 춤 두 번 → 윗면 한 번 → 춤 한 번 */
const DOT_SETUP: Move[] = [...SANDWICH, ...SANDWICH, 'U', ...SANDWICH];
/** 바르게 잡은 모습: 왼쪽 가운데와 뒤 가운데가 노랑 (십자에서 샌드위치 춤을 두 번 거꾸로) */
const HELD_SETUP: Move[] = [...UNSANDWICH, ...UNSANDWICH];

// 멈춘 그림 한 장 (노란 칸만 색, 말하는 동안 hint 칸이 깜빡인다)
const ystill = (setup: Move[], hint?: number[]) => {
  const base = yellowEdgesOnly(applyMoves(YELLOW_UP, setup));
  return { base, cells: yellowCells(base), moves: [], vivid: true, hint };
};

/** 가운데만 노란색일 때: 아무 데서나 춤추고, 그다음은 큐브를 돌려 바르게 잡고 또 춤 (배운 방법대로 십자까지). 춤 동작마다 구호 그림 줄을 밝힌다 */
const ydot = () => {
  const base = yellowEdgesOnly(applyMoves(YELLOW_UP, DOT_SETUP));
  const moves = ycrossPath(base);
  // 회전마다 춤 안의 몇 번째 동작인지 (큐브 통째로 돌리는 회전은 -1, 돌린 뒤 새 춤은 다시 0부터)
  let count = 0;
  const stripMap = moves.map((m) => {
    if (m[0] === 'y') {
      count = 0;
      return -1;
    }
    return count++ % SANDWICH.length;
  });
  // 큐브를 돌리는 회전(y)이 이어지는 자리마다: 돌리기 전엔 "이 방향으로 돌려야 해", 돌린 뒤엔 "바르게 잡았어!" 하고 윗면에서 4번·8번을 보여 준다
  const pauses: { at: number; text: MessageKey; then?: MessageKey }[] = [];
  moves.forEach((m, i) => {
    if (m[0] !== 'y') return;
    if (moves[i - 1]?.[0] !== 'y') pauses.push({ at: i, text: 'introDotTurn' });
    if (moves[i + 1]?.[0] !== 'y') pauses.push({ at: i + 1, text: 'introDotHeld', then: 'introDotGo' });
  });
  return { base, cells: yellowCells(base), moves, finish: yellowCells(applyMoves(base, moves)), vivid: true, fast: true, hint: [4], strip: 'cheer' as const, stripMap, stripSteps: SANDWICH, pauses };
};

export const SLIDES = {
  center: { cells: [4, 13, 22, 31, 40, 49], moves: ['F'], dots: 1, count: [22], text: 'introCenter' },
  edge: { all: EDGES.flat(), cells: [7, 19], moves: ['F'], dots: 2, count: [7, 19], text: 'introEdge' },
  corner: { all: CORNERS.flat(), cells: [8, 9, 20], moves: ['R'], dots: 3, count: [8, 20, 9], text: 'introCorner' },
  home: { cells: [4, 5, 10, 13], moves: [], pairs: centerPairs([5, 10]), text: 'introHome' },
  daisy: { base: DAISY, cells: [1, 3, 4, 5, 7], moves: ['U'], text: 'introDaisy' },
  petalSide: { ...after(['F']), moves: ["F'"], text: 'introPetalSide' },
  petalBottom: { ...after(['F2']), moves: ['F', 'F'], text: 'introPetalBottom' },
  petalBusy: { ...after(['F', 'U']), moves: ["U'", "F'"], text: 'introPetalBusy' },
  cross: { base: edgesOnly(YELLOW_UP), cells: CROSS_CELLS, moves: [], flip: true, text: 'introCross' },
  crossDrop: { ...drop([], ['F', 'F']), text: 'introCrossDrop' },
  crossMatch: { ...drop(["U'"], ['U', 'F', 'F']), text: 'introCrossMatch' },
  layer: { base: keepWhite(YELLOW_UP, () => true), cells: FIRST_LAYER, moves: [], flip: true, text: 'introLayer' },
  cornerDance1: { ...dance(1), text: 'introCornerDance1' },
  cornerGlide: { ...cornerGlide(), text: 'introCornerDance1', note: 'introCornerHand' },
  cornerDanceWatch: { ...dance(1), text: 'introCornerDance1Note', noNote: true },
  cornerDanceMore: { ...dance(3), text: 'introCornerDanceMore' },
  cornerBring: { ...dance(1, ["U'"]), text: 'introCornerBring' },
  layer2: { base: grayTop(YELLOW_UP), cells: MIDDLE_EDGES, moves: [], vivid: true, text: 'introLayer2' },
  slideGlide: { ...glide(), text: 'introSlideRight' },
  pairCall: { ...pair('call'), text: 'introPairCall' },
  pairDown: { ...pair('down'), text: 'introPairDown' },
  slideGlideFront: { ...glide(SLIDE_FRONT), text: 'introFrontStart' },
  pairCallFront: { ...pair('call', SLIDE_FRONT), text: 'introPairCall' },
  pairDownFront: { ...pair('down', SLIDE_FRONT), text: 'introPairDown' },
  slideRight: { ...slide(SLIDE_RIGHT, [], R_CENTER), text: 'introSlideRule' },
  slideFront: { ...slide(SLIDE_FRONT, [], F_CENTER), text: 'introSlideFront' },
  slideMatch: { ...slide(SLIDE_RIGHT, ['U']), text: 'introSlideMatch' },
  // 노란 십자 첫 레슨: ① 목표(막대에서 옆 노란색이 뒤집혀 십자) → ② 그걸 해 주는 샌드위치 춤 → ③ 막대가 아니어도 춤출 때마다 모양이 바뀜
  // 노란 십자 첫 레슨: 목표 → 바르게 잡기(왼쪽 가운데 노랑, 내 쪽 가운데 노랑 아님) → 가운데만 노랄 때 → 샌드위치 춤(십자가 될 때까지)
  ycGoal: { ...ystill([]), cells: [1, 3, 4, 5, 7], noNote: true, text: 'introYCross' },
  ycHold: { ...ystill(HELD_SETUP, HOLD_CELLS), lookTop: true, text: 'introHold' },
  ycHoldDot: { ...ystill(DOT_SETUP, [4]), lookTop: true, noNote: true, text: 'introHoldDot' },
  ycSandwich: { ...ycross(HELD_SETUP, [...SANDWICH, ...SANDWICH]), text: 'introSandwich' },
  ycDot: { ...ydot(), text: 'introDot' },
  ...SIDE_SLIDES,
  ...SPOT_SLIDES,
  ...TWIST_SLIDES,
} satisfies Record<string, Slide>;
export type SlideId = keyof typeof SLIDES;
