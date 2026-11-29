// 조각 소개·퀴즈에서 칸을 차례로 깜빡이는 훅: 색 하나씩 같이 세기, 조각 칸과 옆 가운데를 같은 색끼리 짝지어 보여 주기
import { useEffect, useState } from 'react';

/** 세기 한 번, 짝 하나를 보여 주는 간격(ms) */
const COUNT_MS = 900;
const PAIR_MS = 900;

export type CellFlash = { cells: number[]; id: number } | null;

/** 깜빡임 번호 (Cube3D는 번호가 바뀔 때만 깜빡이므로 훅끼리 겹치지 않게 하나로 센다) */
let seq = 100_000;
const nextId = () => ++seq;

// 칸을 하나씩 깜빡이며 "하나! 둘! 셋!"을 말한다. 다 세면 counting이 false가 된다 (resetKey가 바뀌면 처음부터)
export function useCounting(cells: number[] | undefined, resetKey: unknown, speak: (name: string) => void) {
  const [n, setN] = useState(0);
  const [flash, setFlash] = useState<CellFlash>(null);
  useEffect(() => {
    setN(0);
    setFlash(null);
    if (!cells?.length) return;
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setN(i);
      if (i > cells.length) return clearInterval(timer);
      setFlash({ cells: [cells[i - 1]], id: nextId() });
      speak(`introCount${i}`);
    }, COUNT_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);
  const total = cells?.length ?? 0;
  return { counting: n <= total && total > 0, counted: Math.min(n, total), flash };
}

// 짝(조각 칸, 가운데 칸)들을 차례로 깜빡인다. loop면 계속 반복, 아니면 한 바퀴만
export function usePairFlash(pairs: number[][] | null, loop = false): CellFlash {
  const [flash, setFlash] = useState<CellFlash>(null);
  const key = pairs?.map((p) => p.join('-')).join(',') ?? '';
  useEffect(() => {
    setFlash(null);
    if (!pairs?.length) return;
    let i = 0;
    const tick = () => {
      if (!loop && i >= pairs.length) return clearInterval(timer);
      setFlash({ cells: pairs[i % pairs.length], id: nextId() });
      i += 1;
    };
    const timer = setInterval(tick, PAIR_MS);
    tick();
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, loop]);
  return flash;
}
