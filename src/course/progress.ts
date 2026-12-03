// 꼬마 코스 기록: 레벨마다 성공한 횟수, 이어서 하는 큐브 판, 출석·성공 기록을 이 기기(localStorage)에만 저장한다
import { applyMoves, parseAlg } from '../core/moves';
import { freshHistory, logSuccess, readHistory, type History, type HistoryKind } from './history';
import { COURSE_ISLAND_COUNT, ISLANDS, PASS_WINS, STARS_PER_ISLAND, STAR_FROM_RUN, WINS_PER_LEVEL, isQuick } from './skills';

const STORAGE_KEY = 'cube-mate-course2';
/** 저장 모양 번호: 3부터 섬마다 진짜 큐브 레벨이 하나다 (예전: 같이 해 보기·혼자 해 보기 두 레벨) */
const VERSION = 3;
/** 로컬 개발(npm run dev)에서는 테스트하기 쉽게 모든 섬과 레벨을 연다 (배포·단위 테스트에서는 그대로 잠금) */
export const UNLOCK_ALL = import.meta.env.DEV && import.meta.env.MODE !== 'test';

/** 이어서 하는 큐브 판: 섬을 끝낼 때 큐브 모양을 기억해 두고, 다음 섬에서 다시 섞지 않고 그 큐브로 이어 간다 */
export interface CourseRun {
  /** 이 큐브로 다음에 할 섬 (아직 만들지 않은 섬이면 새 섬이 열릴 때까지 기다린다) */
  island: number;
  /** 지금 큐브 모양 (54글자, 흰색 위·초록 앞 기준) */
  state: string;
  /** 저장한 시각 (ms) */
  at: number;
}

export interface CourseData {
  /** wins[섬][레벨] = 성공 횟수 (PASS_WINS면 통과, 퀴즈·화면 연습은 WINS_PER_LEVEL이면 별) */
  wins: number[][];
  /** 소개를 본 레벨들 (섬 × 10 + 레벨, 레벨에 처음 들어갈 때 한 번 보여 준다) */
  intro: number[];
  run: CourseRun | null;
  /** 끝낸 판 수 (첫 판 = 모든 섬을 같이 완주, 둘째 판 = 혼자 완주) */
  finished: number;
  /** cubeStars[섬] = 큐브를 혼자 통과해 모은 섬 별 (셋째 판부터, 최대 STARS_PER_ISLAND) */
  cubeStars: number[];
  /** 출석·성공 기록 (나중에 연속 출석·랭킹 포인트용) */
  history: History;
}

// 처음 기록 (성공 0번)
function fresh(): CourseData {
  return { wins: ISLANDS.map((i) => i.levels.map(() => 0)), intro: [], run: null, finished: 0, cubeStars: ISLANDS.map(() => 0), history: freshHistory() };
}

// 옛 기록 한 줄(섬 하나)을 지금 레벨 모양에 맞춘다.
// 예전 모양(VERSION 3 전)의 진짜 큐브 섬은 끝의 같이·혼자 두 레벨을 하나로 합친다(둘 중 많이 한 쪽).
// 섬에 레벨이 앞쪽에 새로 생기면(예: 흰 꽃 섬 화면 연습) 옛 기록은 뒤쪽 레벨에 맞춘다
function migrateRow(row: number[], old: unknown[], island: number, version: number): number[] {
  let list = old.map((w) => Number(w) || 0);
  if (version < VERSION && ISLANDS[island].kind === 'practice' && list.length >= 2)
    list = [...list.slice(0, -2), Math.max(list[list.length - 2], list[list.length - 1])];
  const shift = row.length - list.length;
  return row.map((_, k) => Math.min(WINS_PER_LEVEL, Math.max(0, list[k - shift] ?? 0)));
}

// 저장된 이어 하기 판을 읽는다 (모양이 깨졌으면 없음)
function readRun(raw: unknown): CourseRun | null {
  const run = raw as Partial<CourseRun> | null | undefined;
  if (!run || typeof run.island !== 'number' || typeof run.state !== 'string' || run.state.length !== 54) return null;
  return { island: run.island, state: run.state, at: Number(run.at) || 0 };
}

// 저장된 기록을 읽는다 (없거나 깨져 있으면 처음 기록)
export function loadCourse(): CourseData {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    const base = fresh();
    const version = Number(raw.v) || 0;
    if (Array.isArray(raw.wins)) base.wins = base.wins.map((row, i) => migrateRow(row, Array.isArray(raw.wins[i]) ? raw.wins[i] : [], i, version));
    if (Array.isArray(raw.intro)) base.intro = raw.intro.filter((n: unknown) => typeof n === 'number');
    base.run = readRun(raw.run);
    base.finished = Math.max(0, Math.floor(Number(raw.finished) || 0));
    if (Array.isArray(raw.cubeStars)) base.cubeStars = base.cubeStars.map((_, i) => Math.min(STARS_PER_ISLAND, Math.max(0, Math.floor(Number(raw.cubeStars[i]) || 0))));
    base.history = readHistory(raw.history);
    return base;
  } catch {
    return fresh();
  }
}

// 기록을 저장한다 (저장할 수 없는 환경이면 조용히 넘어간다)
export function saveCourse(data: CourseData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: VERSION, ...data }));
  } catch {
    // 개인 정보 보호 모드 등에서는 저장이 안 될 수 있다
  }
}

// 레벨을 통과하려면 몇 번 성공해야 하는지 (퀴즈·화면 연습은 세 번, 진짜 큐브는 한 번)
export function winsNeeded(island: number, level: number): number {
  return isQuick(ISLANDS[island], level) ? WINS_PER_LEVEL : PASS_WINS;
}

// 레벨을 통과했는지
export function levelPassed(data: CourseData, island: number, level: number): boolean {
  return data.wins[island][level] >= winsNeeded(island, level);
}

// 섬에서 통과한 레벨 수 (섬 별은 혼자 판이 생기면 따로 센다)
export function passedCount(data: CourseData, island: number): number {
  return ISLANDS[island].levels.filter((_, k) => levelPassed(data, island, k)).length;
}

// 섬을 다 깼는지 (= 모든 레벨을 한 번씩 통과해서 친구를 구했는지)
export function islandDone(data: CourseData, island: number): boolean {
  return ISLANDS[island].levels.every((_, k) => levelPassed(data, island, k));
}

// 섬이 열렸는지 (첫 섬이거나 앞 섬을 다 깼으면)
export function islandOpen(data: CourseData, island: number): boolean {
  return UNLOCK_ALL || island === 0 || islandDone(data, island - 1);
}

// 레벨 고르기에서 고를 수 있는 마지막 레벨 (다 깼거나 로컬 개발이면 전부)
export function lastOpenLevel(data: CourseData, island: number): number {
  return UNLOCK_ALL || islandDone(data, island) ? ISLANDS[island].levels.length - 1 : currentLevel(data, island);
}

// 섬에서 아직 통과하지 못한 첫 레벨 (다 통과했으면 -1)
export function firstOpenLevel(data: CourseData, island: number): number {
  return ISLANDS[island].levels.findIndex((_, k) => !levelPassed(data, island, k));
}

// 섬에서 지금 할 레벨 (다 깼으면 마지막 레벨을 다시 연습)
export function currentLevel(data: CourseData, island: number): number {
  const k = firstOpenLevel(data, island);
  return k < 0 ? ISLANDS[island].levels.length - 1 : k;
}

/** 성공을 기록한 결과: 이번에 처음 통과했는지, 섬을 다 깼는지 */
export interface WinResult {
  data: CourseData;
  passed: boolean;
  rescued: boolean;
}

// 문제 하나를 성공했다고 기록한다 (counted가 false면 = 도움을 받았으면 횟수는 그대로). 출석·성공 기록도 함께 쌓는다
export function recordWin(data: CourseData, island: number, level: number, counted: boolean, helped = !counted): WinResult {
  const wasDone = islandDone(data, island);
  const before = data.wins[island][level];
  const wins = data.wins.map((row) => [...row]);
  if (counted) wins[island][level] = Math.min(WINS_PER_LEVEL, before + 1);
  const quick = isQuick(ISLANDS[island], level);
  const need = winsNeeded(island, level);
  const passed = before < need && wins[island][level] >= need;
  const rescued = !wasDone && islandDone({ ...data, wins }, island);
  const kinds: HistoryKind[] = [...(quick && passed ? ['pass' as const] : []), ...(quick ? [] : ['cube' as const]), ...(rescued ? ['clear' as const] : [])];
  const history = counted || !quick ? logSuccess(data.history, kinds, island, level, helped) : data.history;
  // 별: 셋째 판부터, 큐브를 큐비 도움 없이 통과했고 이 판에서 아직 이 섬 별을 못 받았을 때 (판마다 섬 별 하나)
  const earned = !quick && counted && !helped && data.finished >= STAR_FROM_RUN - 1 && data.cubeStars[island] < Math.min(STARS_PER_ISLAND, data.finished - 1);
  const cubeStars = earned ? data.cubeStars.map((n, i) => (i === island ? n + 1 : n)) : data.cubeStars;
  const next = { ...data, wins, history, cubeStars };
  saveCourse(next);
  return { data: next, passed, rescued };
}

// 큐브를 통째로 옆으로 돌려 앞 가운데 색이 초록(앞면)이 되게 한다 (풀이 중 큐브를 통째로 돌리는 y 회전이 있어서, 끝난 모양을 '초록이 앞' 기준으로 맞춘다)
export function greenFront(state: string): string {
  let now = state;
  for (let n = 0; n < 4 && now[22] !== 'F'; n++) now = applyMoves(now, parseAlg('y'));
  return now;
}

// 섬을 끝낸 큐브 모양을 기억해 둔다 (다음 섬에서 다시 섞지 않고 이어 간다)
export function saveRun(data: CourseData, island: number, state: string, time: number = Date.now()): CourseData {
  // 마지막 섬까지 끝냈으면 한 판 완주: 판 수를 올리고 이어 갈 큐브는 비운다
  const done = island >= COURSE_ISLAND_COUNT;
  const next = done ? { ...data, run: null, finished: data.finished + 1 } : { ...data, run: { island, state: greenFront(state), at: time } };
  saveCourse(next);
  return next;
}

// 이 섬에서 이어 갈 큐브 모양 (없으면 undefined: 처음처럼 섞고 보여 준다)
export function runFor(data: CourseData, island: number): string | undefined {
  return data.run && data.run.island === island ? data.run.state : undefined;
}

// 소개를 봤다고 기록한다 (번호 = 섬 × 10 + 레벨)
export function markIntro(data: CourseData, id: number): CourseData {
  const next = { ...data, intro: [...new Set([...data.intro, id])] };
  saveCourse(next);
  return next;
}
