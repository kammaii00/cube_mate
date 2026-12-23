// 풀이 안내 화면: 3D 큐브와 화살표로 회전을 한 번씩 천천히 보여준다
import { useEffect, useMemo, useRef, useState } from 'react';
import { parseMove, statesAlong, type Move } from '../../core/moves';
import { useI18n, type MessageKey } from '../../i18n';
import { Cube3D } from '../../render/Cube3D';
import type { Solution } from '../../solver/solverClient';
import { PAUSE, stopVoice, useSay } from '../../voice/voice';
import { Bubble } from '../../widgets/Bubble';
import { cheerFor } from './cheerVoice';
import { CheckPrompt } from './CheckPrompt';
import { describeMove } from './moveText';
import { RecoverFlow } from './RecoverFlow';
import { useIdleNudge } from './useIdleNudge';
import { pickWatch, watchKey } from './watchSticker';
import { SoundToggle } from '../../widgets/SoundToggle';

// 빨리 맞추기는 어린아이가 눈으로 따라오도록 90° 회전 한 번을 1.5초로 천천히 보여준다 (기본 1.1초)
const TURN_MS = 1500;
// 잡는 법 안내(0단계)에서 흰색(위)·빨강(오른쪽)·초록(앞) 가운데 칸만 선명하게 보여 기준 색을 알려준다
const HOLD_CENTERS = [4, 13, 22];

// 잡는 법을 다시 알려줄 단계: 전체 회전의 1/3, 2/3 지점 (첫 회전은 이미 잡는 법을 들었으니 제외)
function isKeepStep(step: number, total: number): boolean {
  return step > 1 && (step === Math.round(total / 3) || step === Math.round((total * 2) / 3));
}
// 회전 하나를 안내하는 음성 이름 (화면 문구와 같은 말)
function turnVoice(move: string, full: boolean): string {
  const { turns } = parseMove(move);
  return full ? (turns === 2 ? 'guideTurn2' : 'guideTurn') : turns === 2 ? 'guideThen2' : 'guideThen';
}

interface Props {
  solution: Solution;
  /** 다시 길을 찾아서 이어 가는 풀이면 true (처음 안내 대신 "찾았다!"부터) */
  resumed?: boolean;
  /** 사진을 다 찍고 바로 넘어왔으면 true ("다 찍었어!" 말을 끊지 않고 이어서 안내한다) */
  afterScan?: boolean;
  onDone: () => void;
  onBack: () => void;
  /** '달라'에서 지금 모습을 찾았을 때: 그 모습에서 시작하는 새 풀이 */
  onRecovered: (start: string, moves: Move[]) => void;
  /** 지금 모습을 못 찾았을 때: 받은 면을 채운 상태로 전체 입력(카메라/칠하기)으로 간다 */
  onReenter: (state: string, how: 'scan' | 'paint') => void;
}

// 0단계(잡는 법 안내)부터 마지막 회전까지 한 번씩 진행한다
export function GuideScreen({ solution, resumed = false, afterScan = false, onDone, onBack, onRecovered, onReenter }: Props) {
  const { start, moves } = solution;
  const { t } = useI18n();
  const say = useSay();
  /** 다음 단계 안내 앞에 붙일 응원 음성 (앞으로 넘어갈 때만) */
  const cheer = useRef<string | null>(null);
  /** "모르겠으면 다시 보기" 음성은 한 번만 */
  const helped = useRef(false);
  const states = useMemo(() => statesAlong(start, moves), [start, moves]);
  const [step, setStep] = useState(0);
  const [playId, setPlayId] = useState(0);
  const [auto, setAuto] = useState(false);
  const [animating, setAnimating] = useState(false);
  /** 뒤로/다시 보기로 온 회전이면 "그다음" 대신 처음 문장(화살표 방향으로)을 다시 보여준다 */
  const [again, setAgain] = useState(false);
  /** 지금 보여줄 것: 회전 안내 / "똑같아?" 확인 / '달라' 뒤 찾기 */
  const [mode, setMode] = useState<'turn' | 'check' | 'recover'>('turn');
  /** 마지막으로 "맞아"라고 한 단계 (그 뒤의 회전에서만 실수를 찾는다) */
  const checkpoint = useRef(0);
  const total = moves.length;
  const move = step > 0 ? moves[step - 1] : null;
  // 첫 회전이 끝나면 "다시 보기" 버튼을 반짝여, 모르면 다시 볼 수 있다는 걸 알려준다 (음성 cubiHelp와 함께)
  const hintReplay = step === 1 && !animating;
  // 버튼을 안 누르고 머뭇거리면 '다시 보기' → '돌렸어!' 순서로 반짝여 다음에 할 일을 알려준다 (자동 넘기기 중에는 안 함)
  const nudge = useIdleNudge(mode === 'turn' && !animating && !(auto && step > 0 && step < total), playId, step > 0);
  const description = move ? describeMove(move, t, step === 1 || again, true) : null;
  const watch = useMemo(() => (move ? pickWatch(states[step - 1], move) : null), [move, states, step]);

  /** 마지막 "맞아" 뒤로 안내한 회전들 ('달라'일 때 이 안에서 실수를 찾는다) */
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const recent = useMemo(() => moves.slice(checkpoint.current, step), [moves, step, mode]);

  // 단계를 바꾸고 해당 회전 애니메이션을 재생한다
  function goTo(next: number, checked = false) {
    // 잡는 법을 다시 알려줄 단계(1/3·2/3 지점)로 넘어가기 전에 먼저 "너의 큐브도 이렇게 생겼어?"라고 묻는다.
    // '맞아'를 누르면 그 단계로 가서 회전 안내 뒤 잡는 법 음성이 나온다.
    if (!checked && next === step + 1 && isKeepStep(next, total)) {
      setMode('check');
      say(['checkAsk', 'checkHow']);
      return;
    }
    setMode('turn');
    if (next > total) {
      onDone();
      return;
    }
    cheer.current = next === step + 1 && step > 0 ? cheerFor(step, total) : null;
    setAgain(next <= step);
    setStep(Math.max(0, next));
    setPlayId((id) => id + 1);
    setAnimating(next > 0);
  }

  // 단계가 바뀌거나 다시 보기를 누르면 큐비가 그 단계 안내를 말해 준다
  useEffect(() => {
    if (step === 0) {
      say([resumed ? 'recoverFound' : 'guideTotal', 'guideHold'], { enqueue: afterScan && !resumed && playId === 0 });
      return;
    }
    // 행동 안내를 먼저 하고, 1/3·2/3 지점에서는 한 템포 쉬었다가 잡는 법을 다시 알려준다
    const keep = !again && isKeepStep(step, total) ? [PAUSE, 'guideKeep'] : [];
    const pre = cheer.current ? [cheer.current] : [];
    const look = watch ? [watchKey(watch.color)] : [];
    say([...pre, turnVoice(moves[step - 1], step === 1 || again), ...look, ...keep]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playId]);

  // 첫 회전을 보고 나면 "모르겠으면 다시 보기를 눌러 줘"를 한 번 이어서 말한다
  useEffect(() => {
    if (!hintReplay || helped.current) return;
    helped.current = true;
    say('cubiHelp', { enqueue: true });
  }, [hintReplay, say]);

  // 자동 넘기기가 켜져 있으면 애니메이션이 끝나고 잠시 뒤 다음 단계로 간다
  useEffect(() => {
    if (!auto || mode !== 'turn' || animating || step === 0 || step >= total) return;
    const timer = setTimeout(() => goTo(step + 1), 2500);
    return () => clearTimeout(timer);
  });

  // "맞아"를 누르면 여기까지를 확인한 곳으로 기억하고 다음 회전으로 간다
  function confirm() {
    checkpoint.current = step;
    goTo(step + 1, true);
  }

  // '달라' 화면에서 하던 말을 멈추고 회전 안내로 돌아간다
  function leaveRecover() {
    stopVoice();
    setMode('turn');
  }

  // '달라'를 골랐을 때: 면 몇 개로 지금 큐브 모습을 찾는다
  if (mode === 'recover') {
    return (
      <main className="screen guide repair">
        <header className="topbar">
          <button className="link" onClick={leaveRecover}>‹ {t('back')}</button>
          <h2>{t('recoverTitle')}</h2>
          <SoundToggle />
        </header>
        <RecoverFlow
          checkpoint={states[checkpoint.current]}
          recent={recent}
          rest={moves.slice(checkpoint.current)}
          onResolved={onRecovered}
          onSame={confirm}
          onFull={onReenter}
          onCancel={leaveRecover}
        />
      </main>
    );
  }

  const checking = mode === 'check';
  return (
    <main className="screen guide">
      <header className="topbar">
        <button className="link" onClick={onBack}>‹ {t('back')}</button>
        <h2>{step === 0 ? t('guideHoldTitle') : t('guideStep', { i: step, n: total })}</h2>
        <SoundToggle />
      </header>
      <div className="progress"><i style={{ width: `${(step / total) * 100}%` }} /></div>

      <div className="cube-stage">
        <Cube3D
          state={checking ? states[step] : states[Math.max(0, step - 1)]}
          move={checking ? null : move}
          watch={watch}
          playId={playId}
          duration={TURN_MS}
          highlight={step === 0 ? HOLD_CENTERS : null}
          glow
          onAnimationEnd={() => setAnimating(false)}
        />
      </div>

      {checking ? (
        <CheckPrompt onYes={confirm} onNo={() => setMode('recover')} />
      ) : description ? (
        <Bubble>
          <strong className="move-title">{description.title}</strong>
          {description.note && <small>{description.note}</small>}
          {watch && <small className="watch-note">{t(watchKey(watch.color) as MessageKey)}</small>}
        </Bubble>
      ) : (
        <Bubble>
          {resumed && <strong className="move-title">{t('recoverFound')}</strong>}
          <strong className="move-title">{t('guideTotal', { n: total })}</strong>
          <small>{t('guideHold')}</small>
        </Bubble>
      )}

      {checking ? null : step === 0 ? (
        <button className={`btn primary big${nudge ? ' nudge' : ''}`} onClick={() => goTo(1)}>{t('guideStart')}</button>
      ) : (
        <>
          <button className={`btn primary big${nudge === 'next' ? ' nudge' : ''}`} onClick={() => goTo(step + 1)}>
            {step === total ? t('guideFinish') : `${t('guideNext')} ▶`}
          </button>
          <div className="row">
            <button className="btn small" onClick={() => goTo(step - 1)}>◀ {t('guidePrev')}</button>
            <button className={`btn small${nudge === 'replay' ? ' nudge' : hintReplay && !nudge ? ' glow' : ''}`} onClick={() => goTo(step)}>↻ {t('guideReplay')}</button>
          </div>
          <label className="toggle">
            <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} />
            {t('guideAuto')}
          </label>
          <button className="btn small" onClick={() => setMode('recover')}>{t('guideDiff')}</button>
        </>
      )}
      <p className="hint">{step === 0 ? '' : t('guideKeep')}</p>
    </main>
  );
}
