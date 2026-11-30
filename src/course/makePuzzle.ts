// 화면 연습 문제 만들기: 종류에 따라 흰 꽃 / 흰 십자 / 1층 / 2층 문제를 만든다
import { makeCorner } from './corner';
import { makeCross } from './cross';
import { makeLayer2 } from './layer2';
import { makePetal } from './petal';
import type { CornerKind, CrossKind, Layer2Kind, PetalKind, Puzzle, PuzzleKind } from './puzzle';

const PETALS: PuzzleKind[] = ['side', 'bottom', 'busy'];
const CROSSES: PuzzleKind[] = ['drop', 'match'];
const LAYER2: PuzzleKind[] = ['slide1', 'slideFront', 'slideChoose', 'slideMatch'];

// 종류에 맞는 문제 하나를 만든다
export function makePuzzle(kind: PuzzleKind, rand = Math.random): Puzzle {
  if (PETALS.includes(kind)) return makePetal(kind as PetalKind, rand);
  if (CROSSES.includes(kind)) return makeCross(kind as CrossKind, rand);
  if (LAYER2.includes(kind)) return makeLayer2(kind as Layer2Kind, rand);
  return makeCorner(kind as CornerKind, rand);
}
