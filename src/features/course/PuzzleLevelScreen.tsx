// 화면 연습 레벨을 종류에 맞는 화면으로 보낸다: 제자리 조각 찾기는 큐브를 누르는 화면, 나머지는 돌리기 버튼 화면
import type { PuzzleKind } from '../../course/puzzle';
import { PuzzleScreen } from './PuzzleScreen';
import { SpotFindScreen } from './SpotFindScreen';

interface Props {
  kind: PuzzleKind;
  onAnswer: (firstTry: boolean) => void;
  onIntro: () => void;
  wins: number;
  review?: boolean;
}

// 레벨 종류에 맞는 화면 하나를 그린다
export function PuzzleLevelScreen({ kind, ...props }: Props) {
  if (kind === 'spotFind') return <SpotFindScreen {...props} />;
  return <PuzzleScreen kind={kind} {...props} />;
}
