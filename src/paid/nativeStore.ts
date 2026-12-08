// 앱스토어·구글 플레이 결제 연결 (@capgo/native-purchases: 애플·구글 결제를 직접 부르고, 바깥 서버로 아무것도 보내지 않는다).
// 휴대폰 앱으로 실행될 때만 끼운다. 웹이나 개발 서버에서는 아무 일도 하지 않는다.
import { Capacitor } from '@capacitor/core';
import { NativePurchases, PURCHASE_TYPE, type Transaction } from '@capgo/native-purchases';
import { setUnlocked } from './entitlement';
import { PRODUCT_ID, registerStore, type BuyResult } from './purchase';

// 이 거래가 평생 이용권을 가진 상태인지 (안드로이드는 결제 완료 상태만, 아이폰은 목록에 있으면 가진 것)
function owns(p: Transaction): boolean {
  if (p.productIdentifier !== PRODUCT_ID) return false;
  return p.purchaseState === undefined || p.purchaseState === '1' || p.purchaseState === 'PURCHASED';
}

// 이 계정(가족 공유 포함)이 이용권을 가지고 있는지 스토어에 물어본다
async function hasLifetime(): Promise<boolean> {
  const { purchases } = await NativePurchases.getPurchases({ productType: PURCHASE_TYPE.INAPP });
  return purchases.some(owns);
}

// 휴대폰 앱이면 결제 창구를 끼우고, 이미 산 기록이 있으면 조용히 연다 (재설치·가족 기기)
export async function setupNativeStore(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  registerStore({
    price: async () => (await NativePurchases.getProduct({ productIdentifier: PRODUCT_ID, productType: PURCHASE_TYPE.INAPP })).product.priceString,
    buy: async (): Promise<BuyResult> => {
      try {
        const done = await NativePurchases.purchaseProduct({ productIdentifier: PRODUCT_ID, productType: PURCHASE_TYPE.INAPP, quantity: 1 });
        return owns(done) || (await hasLifetime()) ? 'ok' : 'fail';
      } catch (e) {
        // 결제 창을 닫았으면 '취소', 그 밖에는 실패
        return /cancel/i.test(String((e as Error)?.message ?? e)) ? 'cancel' : 'fail';
      }
    },
    restore: async () => {
      await NativePurchases.restorePurchases();
      return hasLifetime();
    },
  });
  try {
    if (await hasLifetime()) setUnlocked(true);
  } catch {
    // 스토어에 못 물어보면 지금 기록 그대로 둔다
  }
}
