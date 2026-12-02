// 출석·성공 기록: 나중에 연속 출석과 랭킹 포인트를 계산할 수 있게 날짜를 붙인 기록만 이 기기에 쌓는다
// (포인트 숫자는 저장하지 않는다. 규칙이 바뀌어도 이 기록으로 다시 계산한다)

/** 기록 종류: pass 화면 연습·퀴즈 레벨 첫 통과, clear 섬 첫 통과(진짜 큐브), cube 진짜 큐브 레벨 성공(도움 여부 h) */
export type HistoryKind = 'pass' | 'clear' | 'cube';

export interface HistoryEvent {
  /** 종류 */
  t: HistoryKind;
  /** 날짜 (이 기기 시간 기준 YYYY-MM-DD) */
  d: string;
  /** 섬 번호 */
  i: number;
  /** 레벨 번호 */
  l: number;
  /** 큐비 도움을 받았는지 (cube만) */
  h?: boolean;
}

export interface History {
  /** 무언가 하나라도 성공한 날짜들 (출석, 오래된 순, 중복 없음) */
  days: string[];
  events: HistoryEvent[];
}

/** 기록을 너무 많이 쌓지 않게 남겨 둘 최대 개수 (오래된 것부터 버린다) */
const MAX_EVENTS = 3000;

// 이 기기 시간 기준 날짜 글자를 만든다 (예: 2026-12-02)
export function dayOf(time: number = Date.now()): string {
  const d = new Date(time);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// 빈 기록
export function freshHistory(): History {
  return { days: [], events: [] };
}

// 저장돼 있던 값에서 기록을 읽는다 (모양이 깨진 항목은 버린다)
export function readHistory(raw: unknown): History {
  const obj = (raw ?? {}) as { days?: unknown; events?: unknown };
  const days = Array.isArray(obj.days) ? obj.days.filter((d): d is string => typeof d === 'string') : [];
  const events = Array.isArray(obj.events)
    ? obj.events.filter((e): e is HistoryEvent => !!e && typeof e.t === 'string' && typeof e.d === 'string' && typeof e.i === 'number' && typeof e.l === 'number')
    : [];
  return { days, events };
}

// 성공 하나를 기록한다: 오늘을 출석으로 넣고, 생긴 일들을 덧붙인다
export function logSuccess(history: History, kinds: HistoryKind[], island: number, level: number, helped: boolean, time: number = Date.now()): History {
  const d = dayOf(time);
  const days = history.days.includes(d) ? history.days : [...history.days, d];
  const added = kinds.map((t): HistoryEvent => (t === 'cube' ? { t, d, i: island, l: level, h: helped } : { t, d, i: island, l: level }));
  return { days, events: [...history.events, ...added].slice(-MAX_EVENTS) };
}

// 오늘까지 이어진 연속 출석 일수 (오늘 안 했으면 어제까지 이어진 일수)
export function streakOf(history: History, time: number = Date.now()): number {
  const set = new Set(history.days);
  const oneDay = 24 * 60 * 60 * 1000;
  let at = set.has(dayOf(time)) ? time : time - oneDay;
  let count = 0;
  while (set.has(dayOf(at))) {
    count++;
    at -= oneDay;
  }
  return count;
}
