// 화면 연습 문제 만들기: 종류에 따라 흰 꽃 / 흰 십자 / 1층 / 2층 / 노란 십자 / 옆 색 / 세 색 조각 / 완성 문제를 만든다
import { makeCorner } from './corner';
import { makeCross } from './cross';
import { makeLayer2 } from './layer2';
import { makePetal } from './petal';
import type { ButtonKind, CornerKind, CrossKind, Layer2Kind, PetalKind, Puzzle, PuzzleKind, SideKind, TwistKind, YCrossKind } from './puzzle';
import { makeSides } from './sides';
import { makeSpots } from './spots';
import { makeTwist } from './twist';
import { makeYCross } from './ycross';

const PETALS: PuzzleKind[] = ['side', 'bottom', 'busy'];
const CROSSES: PuzzleKind[] = ['drop', 'match'];
const LAYER2: PuzzleKind[] = ['slide1', 'slideFront', 'slideChoose', 'slideMatch'];
const YCROSS: PuzzleKind[] = ['sandwich1', 'sandwichDot'];
const SIDES: PuzzleKind[] = ['fish1', 'fishHold'];
const SPOTS: PuzzleKind[] = ['swing1', 'swingHold'];
const TWISTS: PuzzleKind[] = ['twist1', 'twistUp', 'twistNext'];

// 종류에 맞는 문제 하나를 만든다
export function makePuzzle(kind: ButtonKind, rand = Math.random): Puzzle {
  if (PETALS.includes(kind)) return makePetal(kind as PetalKind, rand);
  if (CROSSES.includes(kind)) return makeCross(kind as CrossKind, rand);
  if (LAYER2.includes(kind)) return makeLayer2(kind as Layer2Kind, rand);
  if (YCROSS.includes(kind)) return makeYCross(kind as YCrossKind, rand);
  if (SIDES.includes(kind)) return makeSides(kind as SideKind, rand);
  if (SPOTS.includes(kind)) return makeSpots(kind as 'swing1' | 'swingHold', rand);
  if (TWISTS.includes(kind)) return makeTwist(kind as TwistKind, rand);
  return makeCorner(kind as CornerKind, rand);
}
