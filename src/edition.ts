// 무료판(친구 테스트용 웹)과 출시판(앱·출시용 웹)을 나누는 스위치
// 값은 빌드할 때 .env(무료판) 또는 .env.app(출시판)의 VITE_EDITION에서 정해진다.

export type Edition = 'free' | 'app';

/** 지금 빌드가 어느 판인지 돌려준다 (값이 없거나 이상하면 무료판) */
export function getEdition(): Edition {
  return import.meta.env.VITE_EDITION === 'app' ? 'app' : 'free';
}

/** 출시판이면 true: 결제·부모 게이트처럼 출시판에만 있는 기능을 켤 때 쓴다 */
export const IS_APP_EDITION = getEdition() === 'app';
