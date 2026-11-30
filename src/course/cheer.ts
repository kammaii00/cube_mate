// 춤 구호: 동작마다 짧은 말을 붙여 노래처럼 외운다 (2층 미끄럼틀 춤, 1층 오른손 춤 공통)
import type { Move } from '../core/moves';

/** 미끄럼틀 춤 구호(4박자 × 2): 위 줄 비켜(오른쪽 줄 마디는 왼쪽으로, 앞면 마디는 오른쪽으로) / 옆 줄 올려(오른쪽) 또는 기울여(앞면) / 위 줄 돌아와 / 옆 줄 내려(오른쪽) 또는 세워(앞면) */
export type Cheer = 'cheerAwayLeft' | 'cheerAwayRight' | 'cheerRaise' | 'cheerTilt' | 'cheerBack' | 'cheerDown' | 'cheerStand';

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

/** 1층 오른손 춤(R U R' U')의 구호: 올려! 왼쪽 비켜! 내려! 돌아와! (2층 미끄럼틀 춤과 같은 말) */
export function danceCheer(move: Move): Cheer {
  if (move === 'R') return 'cheerRaise';
  if (move === 'U') return 'cheerAwayLeft';
  if (move === "R'") return 'cheerDown';
  return 'cheerBack';
}
