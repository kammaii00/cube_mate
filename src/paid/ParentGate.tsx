// 부모 확인(어른 게이트): 결제·의견 보내기 앞에서 어른만 풀 수 있는 곱셈 문제를 낸다.
// 글을 못 읽는 아이도 알 수 있게 큐비가 "어른에게 보여 줘!"라고 말한다. 한 번 통과하면 5분 동안은 다시 묻지 않는다.
import { useEffect, useState, type ReactNode } from 'react';
import { IS_APP_EDITION } from '../edition';
import { useI18n } from '../i18n';
import { setReview } from './entitlement';
import { REVIEW_CODE_ON, REVIEW_HOLD_MS, isReviewCode } from './review';
import { useLongPress } from './useLongPress';
import { stopVoice, useSay } from '../voice/voice';
import '../features/home/home.css';

const PASS_MS = 5 * 60 * 1000;
let passedAt = 0;

// 두 자리 × 한 자리 곱셈 문제를 만든다 (예: 17 × 6)
function makeQuestion() {
  const a = 12 + Math.floor(Math.random() * 18);
  const b = 3 + Math.floor(Math.random() * 7);
  return { a, b };
}

// 방금(5분 안에) 어른 확인을 통과했는지
function passedRecently(): boolean {
  return Date.now() - passedAt < PASS_MS;
}

interface Props {
  onPass: () => void;
  onCancel: () => void;
}

// 어른 확인 창을 그린다 (틀리면 새 문제)
export function ParentGate({ onPass, onCancel }: Props) {
  const { t } = useI18n();
  const say = useSay();
  const [q, setQ] = useState(makeQuestion);
  const [answer, setAnswer] = useState('');
  const [wrong, setWrong] = useState(false);
  /** 심사용 코드 입력란을 펼쳤는지 (버튼은 없고, 안드로이드에서 창 제목을 길게 누르면 열린다) */
  const [codeOpen, setCodeOpen] = useState(false);
  const [code, setCode] = useState('');
  const hold = useLongPress(() => setCodeOpen(true), REVIEW_HOLD_MS);

  // 심사용 코드가 맞으면 이 기기에서 모든 섬과 기능을 연다
  function checkCode() {
    if (!isReviewCode(code)) return setWrong(true);
    setReview(true);
    onPass();
  }

  // 창이 열리면 큐비가 어른을 부른다 (아이 안내와 같은 음성 하나로). 창을 닫으면 멈춘다
  useEffect(() => {
    say('paidCallParent', { force: true });
    return stopVoice;
  }, [say]);

  // 답을 확인한다
  function check() {
    if (Number(answer) === q.a * q.b) {
      passedAt = Date.now();
      return onPass();
    }
    setWrong(true);
    setAnswer('');
    setQ(makeQuestion());
  }

  return (
    <div className="gate-overlay" role="dialog" aria-modal="true" aria-label={t('gateTitle')}>
      <div className="gate-card">
        <strong className="gate-title" {...(REVIEW_CODE_ON ? hold : {})}>👨‍👩‍👧 {t('gateTitle')}</strong>
        <p>{t('gateNote')}</p>
        <p className="gate-question">{q.a} × {q.b} = ?</p>
        <input
          className="gate-input"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          value={answer}
          aria-label={t('gateTitle')}
          onChange={(e) => setAnswer(e.target.value.replace(/\D/g, ''))}
          onKeyDown={(e) => e.key === 'Enter' && answer && check()}
          autoFocus
        />
        {wrong && <p className="gate-wrong">{t('gateWrong')}</p>}
        {/* 심사용 코드 입력란: 안드로이드 앱에서 제목을 길게 눌러야 나온다 (구글 심사용) */}
        {codeOpen && (
          <>
            <input className="gate-input" aria-label={t('reviewCodeLabel')} placeholder={t('reviewCodeLabel')} value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && code && checkCode()} />
            <button className="btn small" disabled={!code} onClick={checkCode}>{t('reviewCodeOk')}</button>
          </>
        )}
        <button className="btn primary" disabled={!answer} onClick={check}>{t('gateOk')}</button>
        <button className="link" onClick={onCancel}>{t('gateCancel')}</button>
      </div>
    </div>
  );
}

// 어른 확인이 필요한 일을 감싸는 훅: guard(일)을 부르면 출시판에서는 확인을 먼저 받고 그 일을 한다
export function useParentGate(): { gate: ReactNode; guard: (action: () => void) => void } {
  const [pending, setPending] = useState<(() => void) | null>(null);

  // 무료판이거나 방금 통과했으면 바로, 아니면 확인 창을 띄운다
  function guard(action: () => void) {
    if (!IS_APP_EDITION || passedRecently()) return action();
    setPending(() => action);
  }

  const gate = pending ? (
    <ParentGate
      onPass={() => {
        setPending(null);
        pending();
      }}
      onCancel={() => setPending(null)}
    />
  ) : null;
  return { gate, guard };
}
