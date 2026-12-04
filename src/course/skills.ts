// 꼬마 코스의 섬 정의: 조각 알기 퀴즈(화면만) → 진짜 섞은 큐브로 흰 꽃 → 흰 십자 → 1층 → 2층 → 노란 십자 → 옆 색 → 세 색 조각 → 완성
import type { Face } from '../core/faces';
import type { PuzzleKind } from './puzzle';

/** 구해 줄 친구의 모양: 가운데 조각(한 색) / 모서리(두 색) / 꼭짓점(세 색) */
export type FriendShape = 'center' | 'edge' | 'corner';

/** 퀴즈 레벨: 모서리 찾기 / 꼭짓점 찾기 / 이 조각은 어디로 가야 할까 */
export type QuizKind = 'findEdge' | 'findCorner' | 'whereEdge';

/** 진짜 큐브 레벨('내 큐브로 하기'): together면 큐비가 조각마다 같이 해 준다(첫 판), 아니면 혼자 한 것만 센다(혼자 판) */
export interface PracticeLevel {
  together: boolean;
}

/** 화면 연습 레벨: 화면 속 큐브를 버튼으로 돌려 조각 하나 제자리로 (꽃잎 올리기·내리기, 꼭짓점 넣기) */
export interface PuzzleLevel {
  puzzle: PuzzleKind;
}

/** 레벨 하나: 퀴즈 종류 / 진짜 큐브 연습 / 화면 연습 */
export type CourseLevel = QuizKind | PracticeLevel | PuzzleLevel;

export interface Island {
  id: number;
  kind: 'quiz' | 'practice';
  friend: { shape: FriendShape; colors: Face[] };
  /** quiz: 레벨별 문제 종류 */
  quiz?: QuizKind[];
  /** practice: 초보자 풀이의 몇 번째 단계까지 하는지 (0 흰 꽃, 1 흰 십자, 2 1층, 3 2층, 4 노란 십자, 5 옆 색, 6 세 색 조각 자리, 7 완성) */
  stage?: number;
  /** 레벨들 (practice 섬은 화면 연습 레벨 뒤에 진짜 큐브 연습 레벨) */
  levels: CourseLevel[];
}

/** 섬마다 진짜 큐브 레벨은 하나: 한 번 통과하면 다음 섬이 열린다 (같이 3번·혼자 3번 반복 대신, 2026-12 첫 완주 중심 구조) */
const PRACTICE_LEVELS: PracticeLevel[] = [{ together: true }];

export const ISLANDS: Island[] = [
  {
    id: 0,
    kind: 'quiz',
    friend: { shape: 'center', colors: ['U'] },
    quiz: ['findEdge', 'findCorner', 'whereEdge'],
    levels: ['findEdge', 'findCorner', 'whereEdge'],
  },
  {
    id: 1,
    kind: 'practice',
    friend: { shape: 'edge', colors: ['U', 'F'] },
    stage: 0,
    levels: [{ puzzle: 'side' }, { puzzle: 'bottom' }, { puzzle: 'busy' }, ...PRACTICE_LEVELS],
  },
  {
    id: 2,
    kind: 'practice',
    friend: { shape: 'edge', colors: ['U', 'R'] },
    stage: 1,
    levels: [{ puzzle: 'drop' }, { puzzle: 'match' }, ...PRACTICE_LEVELS],
  },
  {
    id: 3,
    kind: 'practice',
    friend: { shape: 'corner', colors: ['U', 'F', 'R'] },
    stage: 2,
    levels: [{ puzzle: 'dance1' }, { puzzle: 'danceMore' }, { puzzle: 'bring' }, ...PRACTICE_LEVELS],
  },
  {
    id: 4,
    kind: 'practice',
    // 2층에 들어가는 조각처럼 노란색이 없는 초록·빨강 모서리 친구 (콩콩)
    friend: { shape: 'edge', colors: ['F', 'R'] },
    stage: 3,
    levels: [{ puzzle: 'slide1' }, { puzzle: 'slideFront' }, { puzzle: 'slideChoose' }, { puzzle: 'slideMatch' }, ...PRACTICE_LEVELS],
  },
  {
    id: 5,
    kind: 'practice',
    // 노란 십자를 만드는 노란·초록 모서리 친구 (삐약이)
    friend: { shape: 'edge', colors: ['D', 'F'] },
    stage: 4,
    levels: [{ puzzle: 'sandwich1' }, { puzzle: 'sandwichDot' }, ...PRACTICE_LEVELS],
  },
  {
    id: 6,
    kind: 'practice',
    // 옆 색을 맞추는 노란·빨강 모서리 친구 (폴짝이)
    friend: { shape: 'edge', colors: ['D', 'R'] },
    stage: 5,
    levels: [{ puzzle: 'fish1' }, { puzzle: 'fishHold' }, ...PRACTICE_LEVELS],
  },
  {
    id: 7,
    kind: 'practice',
    // 세 색 조각을 제자리로 보내는 노랑·초록·빨강 꼭짓점 친구 (빙빙이)
    friend: { shape: 'corner', colors: ['D', 'F', 'R'] },
    stage: 6,
    levels: [{ puzzle: 'spotFind' }, { puzzle: 'swing1' }, { puzzle: 'swingHold' }, ...PRACTICE_LEVELS],
  },
  {
    id: 8,
    kind: 'practice',
    // 노란 꼭짓점을 돌려 큐브를 완성하는 노랑·파랑·빨강 꼭짓점 친구 (도리)
    friend: { shape: 'corner', colors: ['D', 'B', 'R'] },
    stage: 7,
    levels: [{ puzzle: 'twist1' }, { puzzle: 'twistUp' }, { puzzle: 'twistNext' }, ...PRACTICE_LEVELS],
  },
];

// 진짜 연습 레벨 정보를 꺼낸다
export function practiceLevel(island: Island, level: number): PracticeLevel {
  return island.levels[level] as PracticeLevel;
}

// 화면 연습 레벨이면 그 종류, 아니면 null
export function puzzleOf(island: Island, level: number): PuzzleKind | null {
  const info = island.levels[level];
  return typeof info === 'object' && 'puzzle' in info ? info.puzzle : null;
}

// 화면에서 빨리 푸는 레벨인지 (퀴즈·화면 연습: 맞히면 결과 카드 없이 바로 다음 문제, 도움 없이 맞혀야 셈)
export function isQuick(island: Island, level: number): boolean {
  return island.kind === 'quiz' || puzzleOf(island, level) !== null;
}

/** 한 레벨에서 별을 받으려면 성공해야 하는 횟수 (퀴즈·화면 연습은 처음에 맞힌 문제. 진짜 큐브 레벨 별은 나중에 혼자 판에서) */
export const WINS_PER_LEVEL = 3;

/** 섬 하나에 모을 수 있는 별 (진짜 큐브를 큐비 도움 없이 혼자 통과한 판마다 하나) */
export const STARS_PER_ISLAND = 3;
/** 별은 셋째 판부터 모은다 (첫 판 = 같이 완주, 둘째 판 = 혼자 완주) */
export const STAR_FROM_RUN = 3;
/** 코스 전체 섬 수: 마지막 섬을 끝내면 한 판 완주 */
export const COURSE_ISLAND_COUNT = ISLANDS.length;

/** 다음 레벨·다음 섬으로 넘어가려면 성공해야 하는 횟수 (별은 그 뒤에 모은다) */
export const PASS_WINS = 1;
