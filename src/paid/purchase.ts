// 결제 창구: 평생 이용권 하나를 사고(buy), 다른 기기·재설치 뒤 되살린다(restore).
// 실제 앱에서는 네이티브(앱스토어·구글 플레이) 연결을 registerStore로 끼운다.
// 개발 중(npm run dev:app)에는 가짜 창구가 바로 열어 줘서 흐름을 시험할 수 있다.
import { setUnlocked } from './entitlement';

/** 스토어에 등록할 상품 ID (앱스토어·플레이 콘솔에 같은 이름으로 만든다, 비소모성) */
export const PRODUCT_ID = 'cubemate_lifetime';

export type BuyResult = 'ok' | 'cancel' | 'fail';

/** 가격을 물어본 결과: 받았으면 price, 못 받았으면 price는 null이고 code에 이유 코드 */
export interface PriceResult {
  price: string | null;
  code: string;
}

/** 스토어가 이 시간(밀리초) 안에 답하지 않으면 TIMEOUT으로 본다 */
const PRICE_TIMEOUT_MS = 15000;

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

// 스토어 오류에서 이유 코드를 꺼낸다 (예: PRODUCT_NOT_FOUND). 코드가 없으면 UNKNOWN
export function errorCode(e: unknown): string {
  const code = (e as { code?: unknown } | null)?.code;
  return typeof code === 'string' && code ? code : 'UNKNOWN';
}

// 가격 글자를 받아 온다. 못 받으면 구매 창에 보여 줄 이유 코드를 돌려준다
export async function fetchPrice(): Promise<PriceResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject({ code: 'TIMEOUT' }), PRICE_TIMEOUT_MS);
  });
  try {
    const price = await Promise.race([store.price(), timeout]);
    return price ? { price, code: '' } : { price: null, code: 'NO_PRICE' };
  } catch (e) {
    return { price: null, code: errorCode(e) };
  } finally {
    clearTimeout(timer);
  }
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
