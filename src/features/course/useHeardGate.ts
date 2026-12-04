// 설명을 다 들어야 '다음' 버튼이 켜지게 하는 훅: 장면마다 큐비 설명이 얼마나 나왔는지(0~1)와 버튼을 켜도 되는지 알려 준다
// 한 번 끝까지 들은 장면(이 기기에 기억)은 바로 켠다. 목소리를 꺼 놨으면 잠깐만 기다리고, 음성 파일이 없으면 바로 켜진다
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useVoiceMuted, voiceBatch, voiceProgress } from '../../voice/voice';

const HEARD_KEY = 'cube-mate-intro-heard';
/** 목소리를 꺼 놨을 때 기다리는 시간, 무슨 일이 있어도 이 시간이 지나면 켜는 시간, 확인 간격(ms) */
const MUTED_WAIT_MS = 3000;
const MAX_WAIT_MS = 25000;
const TICK_MS = 100;

// 이 기기에서 끝까지 들은 설명 장면 목록을 읽는다
function readHeard(): string[] {
  try {
    return JSON.parse(localStorage.getItem(HEARD_KEY) ?? '[]') as string[];
  } catch {
    return [];
  }
}

// 끝까지 들은 설명 장면으로 기억해 둔다 (다시 볼 땐 바로 넘어갈 수 있게)
function markHeard(id: string): void {
  try {
    const list = readHeard();
    if (!list.includes(id)) localStorage.setItem(HEARD_KEY, JSON.stringify([...list, id]));
  } catch {
    // 저장소를 못 쓰면 이번에만 적용한다
  }
}

export interface HeardGate {
  /** true면 다음 버튼을 눌러도 된다 */
  ready: boolean;
  /** 설명이 나온 정도 0~1 (버튼 안이 이만큼 차오른다) */
  progress: number;
  /** 방금 다 들어서 켜졌다 (버튼을 반짝인다) */
  fresh: boolean;
  /** 설명 음성을 시작한 바로 뒤에 부른다 */
  begin: () => void;
}

// id 장면의 설명을 다 들었는지 지켜본다
export function useHeardGate(id: string): HeardGate {
  const muted = useVoiceMuted();
  const heardBefore = useMemo(() => readHeard().includes(id), [id]);
  const [run, setRun] = useState<{ id: string; batch: number; at: number } | null>(null);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState<string | null>(null);

  const begin = useCallback(() => setRun({ id, batch: voiceBatch(), at: Date.now() }), [id]);

  // 설명이 시작되면 다 나올 때까지 0.1초마다 얼마나 나왔는지 잰다
  useEffect(() => {
    setProgress(0);
    if (!run || run.id !== id || heardBefore || done === id) return;
    const timer = setInterval(() => {
      const passed = Date.now() - run.at;
      const p = muted ? passed / MUTED_WAIT_MS : voiceProgress(run.batch);
      if (p < 1 && passed < MAX_WAIT_MS) return setProgress(p);
      clearInterval(timer);
      markHeard(id);
      setDone(id);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [run, id, muted, heardBefore, done]);

  const ready = heardBefore || done === id;
  return { ready, progress: ready ? 1 : run?.id === id ? progress : 0, fresh: !heardBefore && done === id, begin };
}
