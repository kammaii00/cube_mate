// 오래 누르기: 정해진 시간 동안 떼지 않고 누르고 있으면 일을 한다. 손을 떼거나 벗어나면 취소한다
import { useCallback, useEffect, useRef } from 'react';

// 오래 누르기를 붙일 요소에 넣을 이벤트들을 돌려준다
export function useLongPress(action: () => void, ms: number) {
  const timer = useRef<number>();

  // 기다리던 것을 취소한다
  const cancel = useCallback(() => window.clearTimeout(timer.current), []);

  // 누르기 시작하면 시간을 잰다
  function start() {
    cancel();
    timer.current = window.setTimeout(action, ms);
  }

  // 창이 닫히면 취소한다
  useEffect(() => cancel, [cancel]);

  return { onPointerDown: start, onPointerUp: cancel, onPointerLeave: cancel, onPointerCancel: cancel };
}
