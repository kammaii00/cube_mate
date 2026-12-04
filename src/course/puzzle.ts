// 화면 연습 공통: 문제 모양, 돌리기 버튼(한 면 돌리기 또는 "오른손 춤"), 목표까지 몇 번 남았는지 찾기
import { applyMoves, invertMove, type Move } from '../core/moves';
import { PIECES } from './pieces';

/** 흰 꽃 섬: 옆 꽃잎 / 아래 꽃잎 / 자리 비우고 올리기 */
export type PetalKind = 'side' | 'bottom' | 'busy';
/** 흰 십자 섬: 맞춰진 꽃잎 내리기 / 색 맞춰 내리기 */
export type CrossKind = 'drop' | 'match';
/** 1층 섬: 오른손 춤 한 번 / 들어갈 때까지 여러 번 / 자리 위로 데려와서 춤 */
export type CornerKind = 'dance1' | 'danceMore' | 'bring';
/** 2층 섬: 미끄럼틀 춤 한 번 / 오른쪽·앞 골라 보내기 / 윗면 돌려 색 맞추고 보내기 */
export type Layer2Kind = 'slide1' | 'slideFront' | 'slideChoose' | 'slideMatch';
/** 노란 십자 섬: 샌드위치 춤 한 번(막대 → 십자) / 가운데만 노랄 때 십자까지 */
export type YCrossKind = 'sandwich1' | 'sandwichDot';
/** 옆 색 섬: 자리 바꾸기 춤 한 번(앞·왼쪽 바꾸기) / 맞춰 보고 잡고 춤 */
export type SideKind = 'fish1' | 'fishHold';
/** 세 색 조각 섬: 제자리 조각 찾기(누르기) / 빙글빙글 춤 한 번 / 제자리 조각을 잡고 춤 */
export type SpotKind = 'spotFind' | 'swing1' | 'swingHold';
/** 완성 섬: 도리도리 춤 한 동작씩 / 노란색이 위를 볼 때까지 / 다음 꼭짓점 데려와 끝까지 */
export type TwistKind = 'twist1' | 'twistUp' | 'twistNext';
export type PuzzleKind = PetalKind | CrossKind | CornerKind | Layer2Kind | YCrossKind | SideKind | SpotKind | TwistKind;
/** 돌리기 버튼으로 푸는 화면 연습 (제자리 조각 찾기는 큐브를 눌러 푸는 따로 된 화면) */
export type ButtonKind = Exclude<PuzzleKind, 'spotFind'>;

/** 버튼 하나: 한 면 돌리기, 또는 춤 하나를 한 번에 (오른손 춤, 오른쪽·왼쪽 미끄럼틀 춤, 샌드위치 춤, 자리 바꾸기 춤, 빙글빙글 춤, 도리도리 춤) */
export type DanceButton = 'dance' | 'slideR' | 'slideF' | 'sandwich' | 'fish' | 'swing' | 'twist';
export type PuzzleButton = Move | DanceButton;
export const DANCE: Move[] = ['R', 'U', "R'", "U'"];
/** 미끄럼틀 춤 (2층 섬): 오른쪽 = U R U' R' · U' F' U F, 앞 = U' F' U F · U R U' R' */
export const SLIDE_MOVES: Record<'slideR' | 'slideF', Move[]> = {
  slideR: ['U', 'R', "U'", "R'", "U'", "F'", 'U', 'F'],
  slideF: ["U'", "F'", 'U', 'F', 'U', 'R', "U'", "R'"],
};

/** 샌드위치 춤 (노란 십자 섬): 앞면 기울이기 · 오른손 춤 · 앞면 세우기 = F R U R' U' F' */
export const SANDWICH: Move[] = ['F', ...DANCE, "F'"];

/** 자리 바꾸기 춤 (옆 색 섬): 올려 · 왼쪽 비켜 · 내려 · 왼쪽 비켜 · 올려 · 왼쪽 두 번 · 내려 · 왼쪽 비켜 = R U R' U R U2 R' U.
 * 오른쪽과 뒤의 옆 색은 그대로 두고 앞과 왼쪽 모서리를 바꾼다 */
export const FISH: Move[] = ['R', 'U', "R'", 'U', 'R', 'U2', "R'", 'U'];

/** 빙글빙글 춤 (세 색 조각 섬): 왼쪽 비켜 · 올려 · 돌아와 · 왼쪽 올려 · 왼쪽 비켜 · 내려 · 돌아와 · 왼쪽 내려 = U R U' L' U R' U' L.
 * 오른쪽 앞 위 세 색 조각은 그대로 두고 나머지 세 개의 자리를 빙글 바꾼다 */
export const SWING: Move[] = ['U', 'R', "U'", "L'", 'U', "R'", "U'", 'L'];

/** 도리도리 춤 (완성 섬): 내려 · 아래 비켜 · 올려 · 아래 돌아와 = R' D' R D.
 * 두 번 또는 네 번 추면 오른쪽 앞 위 꼭짓점이 제자리에서 돌아간다 (아래가 잠깐 망가졌다가 다 돌리면 돌아온다) */
export const TWIST: Move[] = ["R'", "D'", 'R', 'D'];

// 춤 버튼인지 (한 번 누르면 여러 회전을 빠르게 돈다)
export function isDance(button: PuzzleButton): button is DanceButton {
  return button === 'dance' || button === 'slideR' || button === 'slideF' || button === 'sandwich' || button === 'fish' || button === 'swing' || button === 'twist';
}

// 춤 버튼이 도는 회전들
export function danceMoves(button: DanceButton): Move[] {
  if (button === 'dance') return DANCE;
  if (button === 'fish') return FISH;
  if (button === 'swing') return SWING;
  if (button === 'twist') return TWIST;
  return button === 'sandwich' ? SANDWICH : SLIDE_MOVES[button];
}

export interface Puzzle {
  kind: PuzzleKind;
  /** 노란색이 위인 큐브 그림 */
  state: string;
  /** 반짝일 조각이 지금 있는 칸들 */
  cells: number[];
  /** 지금 모습에 따라 cells 대신 반짝일 칸 (null이면 cells 그대로) */
  shine?: (state: string) => number[] | null;
  /** 누를 수 있는 버튼들 */
  buttons: PuzzleButton[];
  /** 조각이 들어갈 빈자리 칸 (비어 있는 동안 하늘색으로 칠한다) */
  slot?: number[];
  /** 미끄럼틀 춤 짝꿍 이야기: 8버튼을 "① 꼭짓점 친구 불러오기 / ② 손잡고 같이 내려가기" 두 줄로 나눠 보여 준다 */
  story?: boolean;
  /** true면 buttons를 그 순서대로 하나씩 다 눌러야 성공: 차례인 버튼이 처음부터 늘 반짝인다 (오른손 춤을 한 동작씩 배울 때) */
  guided?: boolean;
  /** 다 됐는지 */
  goal: (state: string) => boolean;
  /** 다 될 때까지 버튼을 몇 번 더 눌러야 하는지 (너무 멀면 Infinity) */
  distance: (state: string) => number;
}

// 버튼 하나가 실제로 돌리는 회전들 (undo면 거꾸로)
export function buttonMoves(button: PuzzleButton, undo = false): Move[] {
  const moves = isDance(button) ? danceMoves(button) : [button];
  return undo ? [...moves].reverse().map(invertMove) : moves;
}

// 목표까지 버튼을 최소 몇 번 눌러야 하는지 (max번 안에 안 되면 Infinity)
export function stepsTo(state: string, buttons: PuzzleButton[], goal: (s: string) => boolean, max: number): number {
  let layer = [state];
  const seen = new Set(layer);
  for (let depth = 0; depth <= max; depth++) {
    if (layer.some(goal)) return depth;
    const next: string[] = [];
    for (const s of layer)
      for (const b of buttons) {
        const t = press(s, b);
        if (!seen.has(t)) {
          seen.add(t);
          next.push(t);
        }
      }
    layer = next;
  }
  return Infinity;
}

// 버튼 하나를 누른 뒤 모습
export function press(state: string, button: PuzzleButton): string {
  return applyMoves(state, buttonMoves(button));
}

// 지금 눌러야 할 버튼 하나 (목표에 한 걸음 가까워지는 첫 버튼, 없으면 null)
export function nextButton(state: string, puzzle: Pick<Puzzle, 'buttons' | 'distance'>): PuzzleButton | null {
  const now = puzzle.distance(state);
  if (now === 0 || now === Infinity) return null;
  return puzzle.buttons.find((b) => puzzle.distance(press(state, b)) === now - 1) ?? null;
}

// 빈자리 칸이 아직 회색(X)이면 하늘색(S)으로 칠한 그림 (조각이 들어오면 그 색이 보인다)
export function paintSlot(state: string, slot?: number[]): string {
  if (!slot) return state;
  return [...state].map((c, i) => (c === 'X' && slot.includes(i) ? 'S' : c)).join('');
}

// 흰색 조각(keep이 고른 모양)과 가운데만 색을 남기고 나머지는 회색(X)으로 바꾼다
export function keepWhite(state: string, keep: (piece: number[]) => boolean): string {
  const gray = new Set(PIECES.filter((p) => p.length > 1 && !(p.some((i) => state[i] === 'U') && keep(p))).flat());
  return [...state].map((c, i) => (gray.has(i) ? 'X' : c)).join('');
}

// 목록에서 하나를 무작위로 고른다
export function pickOne<T>(list: T[], rand: () => number): T {
  return list[Math.floor(rand() * list.length)];
}

// 같은 회전을 0~3번 무작위로 만든다
export function randomTurns(face: string, rand: () => number, min = 0): Move[] {
  return Array.from({ length: min + Math.floor(rand() * (4 - min)) }, () => face);
}
