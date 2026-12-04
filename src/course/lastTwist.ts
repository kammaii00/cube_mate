// 완성 섬 같이 해 보기에서 큐브가 이미 다 맞아 있을 때(앞 섬에서 우연히 완성): 꼭짓점 두 개를 일부러 돌려 놓는 안내
import { applyMoves } from '../core/moves';
import type { GuideChunk } from './guide';
import type { GuideStep } from './practice';
import { twistDance } from './twist';

// 다 맞은 모습(노란색 위)에서 시작해, 따라 하면 윗면 꼭짓점 두 개만 돌아가는 안내 한 묶음
export function mixStep(start: string): GuideStep {
  const parts: GuideChunk[] = [
    { why: 'mixDance', moves: twistDance(2), dance: false, slide: 'twist', reps: 2 },
    { why: 'mixTurn', moves: ['U'], dance: false, reps: 1 },
    { why: 'mixDance', moves: twistDance(4), dance: false, slide: 'twist', reps: 4 },
    { why: 'mixTurn', moves: ["U'"], dance: false, reps: 1 },
  ];
  const moves = parts.flatMap((p) => p.moves);
  return { start, moves, chunks: parts.flatMap((p) => p.moves.map(() => p)), piece: [], slot: [], colors: '', stage: 7 };
}

// 안내를 다 따라 한 뒤 모습 (노란색 위)
export function mixedState(step: GuideStep): string {
  return applyMoves(step.start, step.moves);
}
