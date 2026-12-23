// 열기 흐름: 아이에게 "어른을 불러 줘!" → 어른 확인 → 어른용 구매 창. 잠긴 곳을 누르거나 완성 화면에서 연다.
import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { stopVoice, useSay } from '../voice/voice';
import { Mascot } from '../widgets/Mascot';
import { ParentGate } from './ParentGate';
import { PaywallSheet } from './PaywallSheet';
import './paid.css';

/** 왜 열었는지: 오늘 빨리 맞추기를 다 함 / 잠긴 섬 / 완성 화면에서 어른이 직접 */
export type UnlockReason = 'fast' | 'island' | 'more';

/** 이유마다 글자는 다르지만 음성은 '엄마 아빠를 불러 줘!' 하나만 쓴다 (녹음 줄이기) */
const CALL = {
  fast: { text: 'unlockFast' },
  island: { text: 'unlockIsland' },
  more: { text: 'unlockMore' },
} as const;
const CALL_VOICE = 'paidCallParent';

interface Props {
  reason: UnlockReason;
  onClose: () => void;
}

// 세 단계(아이 안내 → 어른 확인 → 구매 창)를 차례로 보여 준다
export function UnlockFlow({ reason, onClose }: Props) {
  const { t } = useI18n();
  const say = useSay();
  const [step, setStep] = useState<'call' | 'gate' | 'pay'>(reason === 'more' ? 'gate' : 'call');

  // 아이 안내 단계면 큐비가 어른을 불러 달라고 말하고, 단계를 넘기거나 창을 닫으면 멈춘다
  useEffect(() => {
    if (step !== 'call') return;
    say(CALL_VOICE, { force: true });
    return stopVoice;
  }, [step, say]);

  if (step === 'gate') return <ParentGate onPass={() => setStep('pay')} onCancel={onClose} />;
  return (
    <div className="gate-overlay" role="dialog" aria-modal="true">
      {step === 'pay' ? (
        <PaywallSheet onClose={onClose} />
      ) : (
        <div className="gate-card unlock-call">
          <Mascot size={88} />
          <strong>{t(CALL[reason].text)}</strong>
          <p>{t('unlockCallParent')}</p>
          <button className="btn primary" onClick={() => setStep('gate')}>{t('unlockParentHere')}</button>
          <small className="unlock-note">{t('unlockParentNote')}</small>
          <button className="link" onClick={onClose}>{t('unlockLater')}</button>
        </div>
      )}
    </div>
  );
}
