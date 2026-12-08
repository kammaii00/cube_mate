// 열기 흐름: 아이에게 "어른을 불러 줘!" → 어른 확인 → 어른용 구매 창. 잠긴 곳을 누르거나 완성 화면에서 연다.
import { useEffect, useState } from 'react';
import { useI18n } from '../i18n';
import { useSay } from '../voice/voice';
import { Mascot } from '../widgets/Mascot';
import { ParentGate } from './ParentGate';
import { PaywallSheet } from './PaywallSheet';
import './paid.css';

/** 왜 열었는지: 오늘 빨리 맞추기를 다 함 / 잠긴 섬 / 완성 화면에서 어른이 직접 */
export type UnlockReason = 'fast' | 'island' | 'more';

const CALL = {
  fast: { text: 'unlockFast', voice: 'paidCallFast' },
  island: { text: 'unlockIsland', voice: 'paidCallIsland' },
  more: { text: 'unlockMore', voice: 'paidCallParent' },
} as const;

interface Props {
  reason: UnlockReason;
  onClose: () => void;
}

// 세 단계(아이 안내 → 어른 확인 → 구매 창)를 차례로 보여 준다
export function UnlockFlow({ reason, onClose }: Props) {
  const { t } = useI18n();
  const say = useSay();
  const [step, setStep] = useState<'call' | 'gate' | 'pay'>(reason === 'more' ? 'gate' : 'call');

  // 아이 안내 단계면 큐비가 어른을 불러 달라고 말한다
  useEffect(() => {
    if (step === 'call') say(CALL[reason].voice, { force: true });
  }, [step, reason, say]);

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
          <button className="link" onClick={onClose}>{t('unlockLater')}</button>
        </div>
      )}
    </div>
  );
}
