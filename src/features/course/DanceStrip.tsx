// 춤 칸 줄(오른손 춤 4칸, 샌드위치 춤 6칸(3칸 두 줄), 미끄럼틀 춤 8칸): 같이 해 보기에서 지금 춤의 몇 번째 동작인지 화면 연습 버튼과 같은 그림으로 보여 준다
import type { Face } from '../../core/faces';
import type { Move } from '../../core/moves';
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

// 춤 동작 칸들을 번호와 함께 그리고, 지금 칸만 반짝인다
export function DanceStrip({ steps = DANCE, words, at, round, rounds, colors }: Props) {
  const { t } = useI18n();
  return (
    <div className={`dance-strip${steps.length === 6 ? ' six' : ''}`}>
      {steps.map((m, i) => (
        <span key={i} className={`dance-step${i === at ? ' now' : i < at ? ' done' : ''}`}>
          <MoveIcon move={m} colors={colors} size={34} />
          <small>{words ? words[i] : i + 1}</small>
        </span>
      ))}
      {rounds > 1 && <small className="dance-round">{t('courseWhyDanceNow', { r: round, n: rounds })}</small>}
    </div>
  );
}
