// 꼬마 코스 기록 테스트: 옛 기록 옮기기, 통과·별·친구 구출, 이어 하는 큐브 판, 출석 기록
import { beforeEach, describe, expect, it } from 'vitest';
import { SOLVED } from '../src/core/faces';
import { applyMoves, flipUpsideDown, parseAlg } from '../src/core/moves';
import { randomState } from '../src/core/scramble';
import { dayOf, freshHistory, logSuccess, streakOf } from '../src/course/history';
import { greenFront, islandDone, islandOpen, levelPassed, loadCourse, recordWin, runFor, saveRun } from '../src/course/progress';
import { COURSE_ISLAND_COUNT, ISLANDS } from '../src/course/skills';

const KEY = 'cube-mate-course2';
const DAY = 24 * 60 * 60 * 1000;

// 테스트용으로 메모리에만 저장하는 localStorage를 만든다
function memoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
    clear: () => map.clear(),
  };
}

beforeEach(() => {
  (globalThis as { localStorage?: unknown }).localStorage = memoryStorage();
});

describe('옛 기록 옮기기', () => {
  it('예전 같이·혼자 두 레벨은 하나로 합쳐지고, 같이 1번이면 통과로 인정해 다음 섬이 열린다', () => {
    const flower = ISLANDS[1].levels.length; // 화면 연습 3 + 진짜 큐브 1
    // 예전 모양: 화면 연습 3개 + 같이 + 혼자
    localStorage.setItem(KEY, JSON.stringify({ wins: [[3, 3, 3], [3, 3, 3, 1, 0]] }));
    const data = loadCourse();
    expect(data.wins[1]).toHaveLength(flower);
    expect(data.wins[1][flower - 1]).toBe(1);
    expect(islandDone(data, 1)).toBe(true);
    expect(islandOpen(data, 2)).toBe(true);
    expect(data.run).toBeNull();
    expect(data.history.days).toEqual([]);
  });

  it('지금 모양으로 저장된 기록은 그대로 읽는다', () => {
    localStorage.setItem(KEY, JSON.stringify({ v: 3, wins: [[1, 2, 3]], run: { island: 2, state: SOLVED, at: 5 } }));
    const data = loadCourse();
    expect(data.wins[0]).toEqual([1, 2, 3]);
    expect(data.run).toEqual({ island: 2, state: SOLVED, at: 5 });
  });
});

describe('통과·별·친구 구출', () => {
  it('화면 연습은 3번 성공해야 통과하고, 3번째에 다음 레벨이 열린다', () => {
    let data = loadCourse();
    const first = recordWin(data, 1, 0, true);
    expect(first.passed).toBe(false);
    expect(levelPassed(first.data, 1, 0)).toBe(false);
    data = recordWin(first.data, 1, 0, true).data;
    const third = recordWin(data, 1, 0, true);
    expect(third.passed).toBe(true);
    expect(levelPassed(third.data, 1, 0)).toBe(true);
    expect(third.data.history.events.filter((e) => e.t === 'pass')).toHaveLength(1);
    // 통과한 뒤 더 해도 다시 통과로 치지 않는다
    expect(recordWin(third.data, 1, 0, true).passed).toBe(false);
  });

  it('진짜 큐브 레벨은 도움을 받아도 1번이면 통과하고 친구를 구한다', () => {
    let data = loadCourse();
    const last = ISLANDS[1].levels.length - 1;
    for (let k = 0; k < last; k++) for (let n = 0; n < 3; n++) data = recordWin(data, 1, k, true).data;
    expect(islandDone(data, 1)).toBe(false);
    const win = recordWin(data, 1, last, true, true);
    expect(win.passed).toBe(true);
    expect(win.rescued).toBe(true);
    expect(win.data.history.events.filter((e) => e.t === 'cube')).toEqual([{ t: 'cube', d: dayOf(), i: 1, l: last, h: true }]);
    expect(win.data.history.events.some((e) => e.t === 'clear')).toBe(true);
    // 저장도 되어 있다
    expect(islandDone(loadCourse(), 1)).toBe(true);
  });
});

describe('이어 하는 큐브 판', () => {
  it('섬을 끝낸 큐브 모양은 다음 섬에서만 꺼내 쓰고, 다시 불러와도 남아 있다', () => {
    const state = randomState();
    const data = saveRun(loadCourse(), 2, state, 7);
    expect(runFor(data, 2)).toBe(state);
    expect(runFor(data, 3)).toBeUndefined();
    expect(runFor(loadCourse(), 2)).toBe(state);
  });

  it('풀이 중 큐브를 통째로 돌려도(y) 저장할 때는 항상 초록이 앞이다', () => {
    for (let n = 0; n < 10; n++) {
      const s = randomState();
      const turned = applyMoves(s, parseAlg("y'"));
      expect(turned[22]).not.toBe('F');
      expect(greenFront(turned)).toBe(s);
      expect(saveRun(loadCourse(), 2, turned).run!.state).toBe(s);
    }
  });

  it('위아래 뒤집기를 두 번 하면 원래 모양 (노란 위 ↔ 흰 위 바꾸기에 쓴다)', () => {
    for (let n = 0; n < 10; n++) {
      const s = randomState();
      expect(flipUpsideDown(flipUpsideDown(s))).toBe(s);
    }
  });
});

describe('출석 기록', () => {
  it('같은 날은 한 번만 출석으로 넣고, 연속 출석은 오늘(안 했으면 어제)까지 센다', () => {
    const now = new Date(2026, 11, 2, 12).getTime();
    let h = freshHistory();
    h = logSuccess(h, ['pass'], 1, 0, false, now - 2 * DAY);
    h = logSuccess(h, ['pass'], 1, 1, false, now - DAY);
    h = logSuccess(h, [], 1, 1, false, now - DAY);
    expect(h.days).toEqual(['2026-11-30', '2026-12-01']);
    expect(streakOf(h, now)).toBe(2);
    h = logSuccess(h, ['cube'], 1, 3, false, now);
    expect(streakOf(h, now)).toBe(3);
    expect(streakOf(h, now + 2 * DAY)).toBe(0);
  });
});

describe('섬 별과 판', () => {
  const cube = ISLANDS[1].levels.length - 1;
  // 판 수를 정해 둔 기록을 만든다
  function withFinished(finished: number) {
    localStorage.setItem(KEY, JSON.stringify({ v: 3, finished, wins: [[3, 3, 3], [3, 3, 3, 0]] }));
    return loadCourse();
  }

  it('첫 판·둘째 판에는 별이 없고, 셋째 판부터 큐비 도움 없이 큐브를 통과하면 섬 별이 하나 붙는다', () => {
    expect(recordWin(withFinished(0), 1, cube, true, false).data.cubeStars[1]).toBe(0);
    expect(recordWin(withFinished(1), 1, cube, true, false).data.cubeStars[1]).toBe(0);
    expect(recordWin(withFinished(2), 1, cube, true, true).data.cubeStars[1]).toBe(0);
    const third = recordWin(withFinished(2), 1, cube, true, false).data;
    expect(third.cubeStars[1]).toBe(1);
    // 같은 판에서 또 해도 별은 더 늘지 않고, 저장된 기록에도 남는다
    expect(recordWin(third, 1, cube, true, false).data.cubeStars[1]).toBe(1);
    expect(loadCourse().cubeStars[1]).toBe(1);
  });

  it('별은 섬마다 최대 3개, 마지막 섬을 끝내면 한 판이 끝나고 이어 갈 큐브는 비워진다', () => {
    let data = withFinished(7);
    for (let n = 0; n < 5; n++) data = recordWin(data, 1, cube, true, false).data;
    expect(data.cubeStars[1]).toBe(3);
    const done = saveRun(withFinished(0), COURSE_ISLAND_COUNT, randomState());
    expect(done.finished).toBe(1);
    expect(done.run).toBeNull();
    expect(saveRun(withFinished(0), 3, randomState()).finished).toBe(0);
    // 마지막 섬(완성 섬)을 끝내야 완주, 그 앞 섬까지는 큐브를 이어 간다
    expect(saveRun(withFinished(0), ISLANDS.length - 1, randomState()).run?.island).toBe(ISLANDS.length - 1);
    expect(saveRun(withFinished(0), ISLANDS.length, randomState()).finished).toBe(1);
  });
});
