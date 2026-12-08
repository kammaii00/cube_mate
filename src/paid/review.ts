// 심사용 열기 코드: 구글·애플 심사팀이 유료 기능까지 써 볼 수 있게 하는 코드.
// 어른 확인 창 안에서만 입력할 수 있고, 심사 메모에 적어서 심사팀에게만 알려 준다.
// 출시 후 바꾸거나 지우려면 REVIEW_CODE만 고치면 된다.
export const REVIEW_CODE = 'review-cube-2026';

/** 입력한 글자가 심사용 코드와 같은지 본다 (대소문자·앞뒤 공백 무시) */
export function isReviewCode(input: string): boolean {
  return input.trim().toLowerCase() === REVIEW_CODE.toLowerCase();
}
