// 아이가 버튼을 안 누르고 머뭇거리면 어떤 버튼을 반짝일지 알려 주는 훅
import { useEffect, useState } from 'react';
import { isSpeaking } from '../../voice/voice';

/** 큐비 말과 회전이 끝난 뒤 이만큼 가만히 있으면 '다시 보기'를 반짝인다(ms) */
export const REPLAY_AFTER = 8000;
/** 그래도 이만큼까지 가만히 있으면 다음으로 가는 버튼을 반짝인다(ms) */
export const NEXT_AFTER = 16000;
const TICK = 500;

export type Nudge = 'replay' | 'next' | null;

// 가만히 있은 시간(ms)에 맞춰 반짝일 버튼을 고른다. 다시 볼 회전이 없으면 바로 다음 버튼
export function nudgeFor(idleMs: number, canReplay: boolean): Nudge {
  if (idleMs >= NEXT_AFTER) return 'next';
  if (idleMs >= REPLAY_AFTER) return canReplay ? 'replay' : 'next';
  return null;
}

// active인 동안 가만히 있은 시간을 센다 (큐비가 말하는 중에는 세지 않음). turnKey가 바뀌면(버튼을 누르면) 처음부터 다시 센다
export function useIdleNudge(active: boolean, turnKey: number, canReplay: boolean): Nudge {
  const [idle, setIdle] = useState(0);
  useEffect(() => {
    setIdle(0);
    if (!active) return;
    const timer = setInterval(() => {
      if (!isSpeaking()) setIdle((ms) => ms + TICK);
    }, TICK);
    return () => clearInterval(timer);
  }, [active, turnKey]);
  return active ? nudgeFor(idle, canReplay) : null;
}
