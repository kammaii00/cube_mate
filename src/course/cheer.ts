// 춤 구호: 동작마다 짧은 말을 붙여 노래처럼 외운다 (2층 미끄럼틀 춤, 1층 오른손 춤, 노란 십자 샌드위치 춤, 옆 색 자리 바꾸기 춤 공통)
import type { Move } from '../core/moves';

/** 미끄럼틀 춤 구호(4박자 × 2): 위 줄 비켜(오른쪽 줄 마디는 왼쪽으로, 앞면 마디는 오른쪽으로) / 옆 줄 올려(오른쪽) 또는 기울여(앞면) / 위 줄 돌아와 / 옆 줄 내려(오른쪽) 또는 세워(앞면) */
export type Cheer = 'cheerAwayLeft' | 'cheerAwayRight' | 'cheerRaise' | 'cheerTilt' | 'cheerBack' | 'cheerDown' | 'cheerStand' | 'cheerAwayTwice';

// 춤 동작들(8개 또는 한 마디 4개) 중 i번째 동작의 구호
export function cheerOf(moves: Move[], i: number): Cheer {
  const beat = i % 4;
  // 비켜: 이 마디의 옆 줄(2박)이 오른쪽 줄이면 위 줄이 왼쪽으로, 앞면이면 오른쪽으로 비킨다
  if (beat === 0) return moves[i + 1]?.[0] === 'R' ? 'cheerAwayLeft' : 'cheerAwayRight';
  if (beat === 2) return 'cheerBack';
  const right = moves[i][0] === 'R';
  if (beat === 1) return right ? 'cheerRaise' : 'cheerTilt';
  return right ? 'cheerDown' : 'cheerStand';
}

/** 1층 오른손 춤(R U R' U')의 구호: 올려! 왼쪽 비켜! 내려! 돌아와! (2층 미끄럼틀 춤과 같은 말). 자리 바꾸기 춤의 위 두 번(U2)은 '왼쪽 두 번!' */
export function danceCheer(move: Move): Cheer {
  if (move === 'R') return 'cheerRaise';
  if (move === 'U') return 'cheerAwayLeft';
  if (move === 'U2') return 'cheerAwayTwice';
  if (move === "R'") return 'cheerDown';
  return 'cheerBack';
}

/** 오른손 춤 동작 순서 (R U R' U') */
const RIGHT_HAND = ['R', 'U', "R'", "U'"];

// 샌드위치 춤(기울여 + 오른손 춤 + 세워)인지
export function isSandwich(moves: Move[]): boolean {
  return moves.length === 6 && moves[0] === 'F' && moves[5] === "F'" && moves.slice(1, 5).every((m, i) => m === RIGHT_HAND[i]);
}

/** 자리 바꾸기 춤 동작 순서 (R U R' U R U2 R' U) */
const FISH_STEPS = ['R', 'U', "R'", 'U', 'R', 'U2', "R'", 'U'];

// 춤 동작들 전체의 구호: 오른손 춤(반복 포함)은 올려·왼쪽 비켜·내려·돌아와, 샌드위치 춤은 기울여 + 오른손 춤 + 세워,
// 자리 바꾸기 춤은 올려·왼쪽 비켜·내려·왼쪽 비켜·올려·왼쪽 두 번·내려·왼쪽 비켜, 미끄럼틀 춤(또는 그 한 마디)은 비켜·올려/기울여·돌아와·내려/세워
export function stepCheers(moves: Move[]): Cheer[] {
  const isRightHand = moves.length % 4 === 0 && moves.every((m, i) => m === RIGHT_HAND[i % 4]);
  const isFish = moves.length % 8 === 0 && moves.every((m, i) => m === FISH_STEPS[i % 8]);
  if (isRightHand || isFish) return moves.map(danceCheer);
  if (isSandwich(moves)) return ['cheerTilt', ...moves.slice(1, 5).map(danceCheer), 'cheerStand'];
  return moves.map((_, i) => cheerOf(moves, i));
}
