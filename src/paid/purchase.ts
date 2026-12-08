// 결제 창구: 평생 이용권 하나를 사고(buy), 다른 기기·재설치 뒤 되살린다(restore).
// 실제 앱에서는 네이티브(앱스토어·구글 플레이) 연결을 registerStore로 끼운다.
// 개발 중(npm run dev:app)에는 가짜 창구가 바로 열어 줘서 흐름을 시험할 수 있다.
import { setUnlocked } from './entitlement';

/** 스토어에 등록할 상품 ID (앱스토어·플레이 콘솔에 같은 이름으로 만든다, 비소모성) */
export const PRODUCT_ID = 'cubemate_lifetime';

export type BuyResult = 'ok' | 'cancel' | 'fail';

export interface Store {
  /** 기기 나라에 맞춘 가격 글자 (예: ₩19,900). 못 받으면 null */
  price(): Promise<string | null>;
  /** 결제 창을 띄운다 */
  buy(): Promise<BuyResult>;
  /** 이 계정(가족 공유 포함)으로 산 기록이 있으면 true */
  restore(): Promise<boolean>;
}

// 개발용 가짜 창구: 잠깐 기다린 뒤 성공한다
const fakeStore: Store = {
  price: async () => '₩19,900 (TEST)',
  buy: () => new Promise((ok) => setTimeout(() => ok('ok'), 600)),
  restore: async () => false,
};

// 연결된 창구가 없을 때(배포된 웹 등): 아무것도 팔지 않는다
const noStore: Store = {
  price: async () => null,
  buy: async () => 'fail',
  restore: async () => false,
};

let store: Store = import.meta.env.DEV ? fakeStore : noStore;

// 네이티브 결제 연결을 끼운다 (앱 시작 때 한 번)
export function registerStore(next: Store): void {
  store = next;
}

// 가격 글자를 받아 온다
export function fetchPrice(): Promise<string | null> {
  return store.price().catch(() => null);
}

// 이용권을 산다: 성공하면 이 기기에 열림을 기록한다
export async function buyLifetime(): Promise<BuyResult> {
  const result = await store.buy().catch((): BuyResult => 'fail');
  if (result === 'ok') setUnlocked(true);
  return result;
}

// 산 기록을 되살린다: 있으면 열림을 기록하고 true
export async function restoreLifetime(): Promise<boolean> {
  const found = await store.restore().catch(() => false);
  if (found) setUnlocked(true);
  return found;
}
