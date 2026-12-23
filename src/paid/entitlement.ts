// 무료/유료 경계: 출시판에서 '평생 이용권'을 샀는지, 무료로 쓸 수 있는 만큼 남았는지 정한다.
// 무료판(친구 테스트용 웹)은 언제나 전부 열려 있다. 기록은 이 기기(localStorage)에만 둔다.
import { useSyncExternalStore } from 'react';
import { dayOf } from '../course/history';
import { IS_APP_EDITION } from '../edition';

/** 무료로 열려 있는 섬 수 (섬 0·1·2) */
export const FREE_ISLANDS = 3;
/** 빨리 맞추기: 처음 이만큼은 무료, 그 뒤로는 하루 한 번 */
export const FAST_FREE_FIRST = 3;

const KEY = 'cube-mate-paid';

export interface PaidState {
  /** 평생 이용권을 샀거나 되살렸으면 true */
  unlocked: boolean;
  /** 구글 심사용 열기 코드(안드로이드 전용)로 열었으면 true (어른 확인 창에서만 입력) */
  review?: boolean;
  /** 지금까지 무료로 끝낸 빨리 맞추기 수 */
  fastDone: number;
  /** 마지막으로 빨리 맞추기를 끝낸 날 (YYYY-MM-DD) */
  lastFastDay: string;
}

// 처음 상태
function fresh(): PaidState {
  return { unlocked: false, fastDone: 0, lastFastDay: '' };
}

// 이 기기에 저장된 상태를 읽는다 (없거나 깨졌으면 처음 상태)
function read(): PaidState {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return raw && typeof raw === 'object' ? { ...fresh(), ...raw } : fresh();
  } catch {
    return fresh();
  }
}

let state = read();
const listeners = new Set<() => void>();

// 상태를 바꾸고 저장한 뒤, 지켜보는 화면에 알린다
function write(next: PaidState): void {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // 저장소를 못 쓰면 이번 실행에서만 기억한다
  }
  listeners.forEach((listener) => listener());
}

/** 테스트용: 저장소에서 다시 읽는다 */
export function reloadPaid(): void {
  state = read();
}

// 다 열려 있는지: 무료판이거나 이용권이 있으면 true
export function isUnlocked(s: PaidState = state, app = IS_APP_EDITION): boolean {
  return !app || s.unlocked || !!s.review;
}

// 이 섬에 들어갈 수 있는지 (무료 섬이거나 다 열려 있으면 true)
export function canIsland(island: number, s: PaidState = state, app = IS_APP_EDITION): boolean {
  return island < FREE_ISLANDS || isUnlocked(s, app);
}

// 빨리 맞추기를 지금 시작해도 되는지: 처음 3번은 그냥, 그 뒤로는 오늘 아직 안 했으면
export function canFastSolve(today = dayOf(), s: PaidState = state, app = IS_APP_EDITION): boolean {
  return isUnlocked(s, app) || s.fastDone < FAST_FREE_FIRST || s.lastFastDay !== today;
}

// 빨리 맞추기를 하나 끝냈다고 기록한다 (이용권이 있으면 셀 필요 없음)
export function recordFastSolve(today = dayOf()): void {
  if (isUnlocked()) return;
  write({ ...state, fastDone: state.fastDone + 1, lastFastDay: today });
}

// 심사용 열기 코드를 맞혔을 때 연다 (on=false면 다시 잠근다)
export function setReview(on: boolean): void {
  write({ ...state, review: on });
}

// 이용권을 샀거나 되살렸을 때 연다 (false면 다시 잠근다: 환불 등)
export function setUnlocked(on: boolean): void {
  write({ ...state, unlocked: on });
}

// 상태가 바뀔 때 알려 받는다
function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// 화면에서 '다 열려 있는지'를 지켜본다 (사면 바로 다시 그린다)
export function useUnlocked(): boolean {
  return useSyncExternalStore(subscribe, () => isUnlocked());
}
