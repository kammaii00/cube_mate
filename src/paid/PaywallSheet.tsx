// 어른용 구매 창: 무엇이 열리는지, 가격, 사기·되살리기·나중에. 어른 확인을 통과한 뒤에만 보인다.
import { useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { useI18n } from '../i18n';
import { buyLifetime, fetchPrice, restoreLifetime, type PriceResult } from './purchase';

type Status = 'idle' | 'busy' | 'fail' | 'none' | 'done';

interface Props {
  onClose: () => void;
}

const INCLUDES = ['paywallInc1', 'paywallInc2', 'paywallInc3', 'paywallInc4'] as const;

// 가족 공유는 애플에만 있으므로 안드로이드에서는 안내 문구를 숨긴다
const SHOW_FAMILY = Capacitor.getPlatform() !== 'android';

// 구매 창을 그린다 (사면 '열렸어요' 화면으로 바뀐다)
export function PaywallSheet({ onClose }: Props) {
  const { t } = useI18n();
  // null이면 아직 스토어에 물어보는 중
  const [offer, setOffer] = useState<PriceResult | null>(null);
  const [status, setStatus] = useState<Status>('idle');

  const price = offer?.price ?? null;

  // 스토어 가격을 받아 온다 ('다시 시도'에서도 쓴다)
  const loadPrice = useCallback(() => {
    setOffer(null);
    fetchPrice().then(setOffer);
  }, []);

  // 창이 열리면 바로 가격을 물어본다
  useEffect(loadPrice, [loadPrice]);

  // 이용권을 산다
  async function buy() {
    setStatus('busy');
    const result = await buyLifetime();
    setStatus(result === 'ok' ? 'done' : result === 'cancel' ? 'idle' : 'fail');
  }

  // 산 기록을 되살린다
  async function restore() {
    setStatus('busy');
    setStatus((await restoreLifetime()) ? 'done' : 'none');
  }

  if (status === 'done')
    return (
      <div className="gate-card paywall">
        <strong>🎉 {t('paywallDone')}</strong>
        <p>{t('paywallDoneNote')}</p>
        <button className="btn primary" onClick={onClose}>{t('paywallStart')}</button>
      </div>
    );

  return (
    <div className="gate-card paywall">
      <strong>{t('paywallTitle')}</strong>
      <ul className="paywall-list">
        {INCLUDES.map((key) => <li key={key}>{t(key)}</li>)}
      </ul>
      <p className="paywall-note">{t('paywallOnce')}</p>
      <button className="btn primary big" disabled={status === 'busy' || !price} onClick={buy}>
        {status === 'busy' || !offer ? t('paywallBusy') : price ? t('paywallBuy', { price }) : t('paywallNoStore')}
      </button>
      {offer && !price && (
        <>
          <button className="btn small" disabled={status === 'busy'} onClick={loadPrice}>{t('paywallRetry')}</button>
          <small className="paywall-code">{t('paywallCode', { code: offer.code })}</small>
        </>
      )}
      {status === 'fail' && <p className="gate-wrong">{t('paywallFail')}</p>}
      {status === 'none' && <p className="gate-wrong">{t('paywallNone')}</p>}
      <button className="btn small" disabled={status === 'busy'} onClick={restore}>{t('paywallRestore')}</button>
      {SHOW_FAMILY && <p className="paywall-note">{t('paywallFamily')}</p>}
      <button className="link" onClick={onClose}>{t('paywallLater')}</button>
    </div>
  );
}
