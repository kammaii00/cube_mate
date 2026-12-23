import { Capacitor } from '@capacitor/core';

// 심사용 열기 코드(안드로이드 전용): 구글 심사팀이 유료 기능까지 써 볼 수 있게 하는 코드.
// 화면에는 버튼이 없다. 어른 확인 창의 제목을 REVIEW_HOLD_MS 동안 누르고 있으면 입력란이 나온다.
// 여는 법과 코드는 플레이 콘솔 '앱 액세스 권한'에 적어 심사팀에게 알린다 (store/android/app-access-en.md).
// 출시 후 바꾸거나 지우려면 REVIEW_CODE만 고치면 된다.
export const REVIEW_CODE = 'review-cube-2026';

/** 입력란을 열려면 제목을 눌러야 하는 시간 (밀리초) */
export const REVIEW_HOLD_MS = 3000;

/** 코드 입력란을 쓰는 기기인지: 안드로이드 앱에서만 (애플은 자체 코드로 유료 기능을 여는 것을 금지한다, 심사 지침 3.1.1) */
export const REVIEW_CODE_ON = Capacitor.getPlatform() === 'android';

/** 입력한 글자가 심사용 코드와 같은지 본다 (대소문자·앞뒤 공백 무시, 안드로이드가 아니면 언제나 false) */
export function isReviewCode(input: string, on = REVIEW_CODE_ON): boolean {
  return on && input.trim().toLowerCase() === REVIEW_CODE.toLowerCase();
}
