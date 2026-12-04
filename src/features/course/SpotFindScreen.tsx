// 세 색 조각 섬의 첫 화면 연습: 윗면에서 제자리에 있는 세 색 조각(돌아가 있어도 됨)을 찾아 누른다
import { useEffect, useState } from 'react';
import { pieceAt } from '../../course/pieces';
import { WINS_PER_LEVEL } from '../../course/skills';
import { colorPairs, makeSpotQuestion } from '../../course/spots';
import { useI18n } from '../../i18n';
import { Cube3D } from '../../render/Cube3D';
import { afterVoice, useSay } from '../../voice/voice';
import { Bubble } from '../../widgets/Bubble';
import { DragHint } from '../../widgets/DragHint';
import { StampRow } from '../../widgets/PraiseStamp';
import { usePairFlash } from './useCellFlash';

/** 맞힌 뒤 같은 색 짝을 보여 주고 다음으로 넘어가기 전 시간(ms) */
const NEXT_MS = 2800;

interface Props {
  /** 맞혔을 때 (틀렸다가 맞혀도 도장을 준다) */
  onAnswer: (firstTry: boolean) => void;
  /** 소개 다시 보기 */
  onIntro: () => void;
  /** 이 레벨에서 지금까지 맞힌 횟수 */
  wins: number;
}

// 문제를 보여 주고 누르기를 받는다. 맞히면 조각 색과 같은 가운데를 짝지어 깜빡인다
export function SpotFindScreen({ onAnswer, onIntro, wins }: Props) {
  const { t } = useI18n();
  const say = useSay();
  const [q] = useState(() => makeSpotQuestion());
  const [done, setDone] = useState(false);
  const [wrong, setWrong] = useState(false);
  /** 틀린 조각 깜빡임 (id가 바뀔 때마다 한 번) */
  const [flash, setFlash] = useState<{ cells: number[]; id: number } | null>(null);
  const pairs = usePairFlash(done ? colorPairs(q.state, q.home) : null, true);

  // 문제가 나오면 무엇을 할지 말해 준다
  useEffect(() => {
    say(['spotFindAsk', 'spotFindTip']);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 칸을 눌렀을 때: 제자리 조각이면 칭찬하고 잠깐 뒤 결과를 알리고, 아니면 누른 조각을 깜빡인다
  function pick(cell: number) {
    if (done) return;
    if (q.home.includes(cell)) {
      setDone(true);
      say('spotFindRight');
      afterVoice(() => onAnswer(true), NEXT_MS);
      return;
    }
    setWrong(true);
    setFlash((f) => ({ cells: pieceAt(cell), id: (f?.id ?? 0) + 1 }));
    say('spotFindWrong');
  }

  const filled = wins + (done ? 1 : 0);
  return (
    <>
      <div className="quiz-progress" aria-label={`${filled}/${WINS_PER_LEVEL}`}>
        <StampRow count={filled} total={WINS_PER_LEVEL} size={30} fresh={filled > wins ? filled - 1 : -1} />
      </div>
      <div className="cube-stage">
        <DragHint show={!done}>
          <Cube3D state={q.state} highlight={done ? [...q.home, ...colorPairs(q.state, q.home).map((p) => p[1])] : null} glow={done} dim={false} sticky flash={pairs ?? flash} onPick={pick} />
        </DragHint>
      </div>
      <Bubble tone={done ? 'good' : wrong ? 'warn' : 'normal'}>
        <strong className="move-title">{t(done ? 'spotFindRight' : wrong ? 'spotFindWrong' : 'spotFindAsk')}</strong>
        {!done && <small className="course-tip">{t('spotFindTip')}</small>}
      </Bubble>
      <p className="hint">{t('quizDrag')}</p>
      <button className="btn small" onClick={onIntro}>❓ {t('petalIntro')}</button>
    </>
  );
}
