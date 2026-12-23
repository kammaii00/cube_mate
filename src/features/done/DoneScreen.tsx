// 완성 화면: 색종이·칭찬으로 축하하고, 스티커를 붙여 주고, 상장을 받을 수 있게 한다
import { useEffect, useState } from 'react';
import { useI18n, type MessageKey } from '../../i18n';
import { Cube3D } from '../../render/Cube3D';
import { useUnlocked } from '../../paid/entitlement';
import { UnlockFlow } from '../../paid/UnlockFlow';
import { PRAISE_KEYS, pickPraise, playPraise } from '../../rewards/praise';
import { boardsDone, type SolveReward } from '../../rewards/store';
import { Confetti } from '../../widgets/Confetti';
import { Mascot } from '../../widgets/Mascot';
import { outfitFor } from '../../widgets/outfits';
import { CertificateSheet } from './CertificateSheet';
import { StickerBoard } from './StickerBoard';
import { TransformPopup } from './TransformPopup';
import './rewards.css';

interface Props {
  /** 완성된 큐브 상태 (사용자가 잡고 있는 방향 그대로) */
  state: string;
  moveCount: number;
  /** 배우면서 맞췄을 때: 공식별 사용 횟수 */
  formulas?: [string, number][] | null;
  /** 이번 완성으로 받은 보상 (스티커 수, 변신 여부) */
  reward: SolveReward;
  onHome: () => void;
}

// 축하 → 스티커판 → 상장·홈으로 가기 순서로 보여준다 (출시판에서 아직 안 샀으면 맨 아래 어른용 열기 카드)
export function DoneScreen({ state, moveCount, formulas, reward, onHome }: Props) {
  const { t, lang } = useI18n();
  const [praise] = useState(pickPraise);
  const [showTransform, setShowTransform] = useState(false);
  const [showCert, setShowCert] = useState(false);
  const unlocked = useUnlocked();
  const [showUnlock, setShowUnlock] = useState(false);
  const outfit = outfitFor(boardsDone(reward.solves));

  // 화면이 열리면 칭찬 음성을 들려주고, 판을 다 채웠으면 잠시 뒤 변신 창을 띄운다
  useEffect(() => {
    const cancelPraise = playPraise(praise, lang);
    const timer = reward.transformed ? setTimeout(() => setShowTransform(true), 1800) : undefined;
    // 칭찬이 시작되기 전에 홈으로 나가면 홈에서 뒤늦게 들리지 않게 취소한다
    return () => {
      cancelPraise();
      clearTimeout(timer);
    };
    // 화면이 처음 열릴 때 한 번만 실행한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="screen done">
      <Confetti />
      <div className="celebrate">
        <div className="celebrate-cubie"><Mascot size={84} outfit={outfit} /></div>
        <div className="praise-bubble">
          <b>{t(PRAISE_KEYS[praise] as MessageKey)}</b>
          <span>{t('doneText', { n: moveCount })}</span>
        </div>
      </div>
      <Cube3D state={state} spin />
      <StickerBoard onBoard={reward.onBoard} />
      {formulas && formulas.length > 0 && (
        <div className="learned">
          <b>{t('doneLearned')}</b>
          {formulas.map(([id, count]) => (
            <span key={id}>{t(('formula' + id[0].toUpperCase() + id.slice(1)) as MessageKey)} ×{count}</span>
          ))}
        </div>
      )}
      <div className="done-actions">
        <button className="btn sky big" onClick={() => setShowCert(true)}>{t('certOpen')}</button>
        <button className="btn primary big" onClick={onHome}>{t('doneHome')}</button>
      </div>
      {!unlocked && (
        <button className="unlock-card" onClick={() => setShowUnlock(true)}>
          <b>{t('unlockCardTitle')}</b>
          <p>{t('unlockCardNote')}</p>
        </button>
      )}
      {showUnlock && <UnlockFlow reason="more" onClose={() => setShowUnlock(false)} />}
      {showTransform && outfit && <TransformPopup outfit={outfit} onClose={() => setShowTransform(false)} />}
      {showCert && <CertificateSheet solves={reward.solves} onClose={() => setShowCert(false)} />}
    </main>
  );
}
