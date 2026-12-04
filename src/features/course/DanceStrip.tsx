// 춤 칸 줄(오른손 춤 4칸, 샌드위치 춤 6칸(가운데 오른손 춤 4칸을 묶어서), 미끄럼틀 춤 8칸): 같이 해 보기에서 지금 춤의 몇 번째 동작인지 화면 연습 버튼과 같은 그림으로 보여 준다
import type { Face } from '../../core/faces';
import type { Move } from '../../core/moves';
import { isSandwich } from '../../course/cheer';
import { DANCE } from '../../course/puzzle';
import { useI18n } from '../../i18n';
import { MoveIcon } from '../../widgets/MoveIcon';

interface Props {
  /** 춤 동작들 (없으면 오른손 춤) */
  steps?: Move[];
  /** 동작마다 번호 대신 보여 줄 구호 (미끄럼틀 춤) */
  words?: string[];
  /** 지금 동작 번호 (0부터) */
  at: number;
  /** 몇 번째 춤인지와 모두 몇 번 추는지 */
  round: number;
  rounds: number;
  /** 지금 큐브의 위·앞·오른쪽 가운데 색 */
  colors: { U: Face; F: Face; R: Face };
}

// 춤 동작 칸들을 번호와 함께 그리고, 지금 칸만 반짝인다.
// 샌드위치 춤은 가운데 4칸을 "💃 오른손 춤" 테두리로 묶어, 앞뒤에 기울여·세워만 붙었다는 걸 보여 준다
export function DanceStrip({ steps = DANCE, words, at, round, rounds, colors }: Props) {
  const { t } = useI18n();
  const step = (i: number) => (
    <span key={i} className={`dance-step${i === at ? ' now' : i < at ? ' done' : ''}`}>
      <MoveIcon move={steps[i]} colors={colors} size={34} />
      <small>{words ? words[i] : i + 1}</small>
    </span>
  );
  const sandwich = isSandwich(steps);
  return (
    <div className={`dance-strip${sandwich ? ' sandwich' : steps.length === 8 || steps.length === 4 ? ' eight' : ''}`}>
      {sandwich ? (
        <>
          {step(0)}
          <span className="dance-group">
            <small className="dance-group-name">{t('moveName_dance')}</small>
            <span className="dance-group-steps">{[1, 2, 3, 4].map(step)}</span>
          </span>
          {step(5)}
        </>
      ) : (
        steps.map((_, i) => step(i))
      )}
      {rounds > 1 && <small className="dance-round">{t('courseWhyDanceNow', { r: round, n: rounds })}</small>}
    </div>
  );
}
