// 완성 섬 같이 해 보기에서 큐브가 이미 다 맞아 있을 때: 크게 축하하고, 마지막 춤을 배우게 꼭짓점을 돌려 놓자고 한다
import { useEffect } from 'react';
import { useI18n } from '../../i18n';
import { Cube3D } from '../../render/Cube3D';
import { useSay } from '../../voice/voice';
import { Bubble } from '../../widgets/Bubble';
import { Confetti } from '../../widgets/Confetti';

interface Props {
  /** 다 맞은 큐브 모습 (노란색 위) */
  state: string;
  onGo: () => void;
}

// 축하 말을 하고 "돌려 놓자" 버튼을 보여 준다
export function LuckyCard({ state, onGo }: Props) {
  const { t } = useI18n();
  const say = useSay();
  useEffect(() => {
    say(['luckyTitle', 'luckyNote']);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <Confetti />
      <div className="cube-stage"><Cube3D state={state} highlight={[4, 22]} glow /></div>
      <Bubble tone="good">
        <strong className="move-title">{t('luckyTitle')}</strong>
        <small>{t('luckyNote')}</small>
        <small className="course-tip">{t('practiceRehold')}</small>
      </Bubble>
      <button className="btn primary big" onClick={onGo}>{t('luckyGo')} ▶</button>
    </>
  );
}
