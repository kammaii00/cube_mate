// 진짜 섞은 큐브 연습(흰 꽃·흰 십자·1층·2층·노란 십자·옆 색·세 색 조각·완성): 마구 섞기 → 같이 해 보기면 (앞 섬 단계는 먼저 혼자 만들고) 큐비한테 보여 주고
// 조각마다 같이, 혼자 해 보기면 혼자 하기(막히면 보여 주고 한 조각 같이 하기) → 한 면 확인 → (옆 색 확인).
// 앞 섬에서 끝낸 큐브 모양(from)이 있으면 다시 섞지 않고 "네 큐브도 이렇게 생겼어?"만 묻고 그 큐브로 이어 간다
import { useEffect, useMemo, useRef, useState } from 'react';
import { emptyState } from '../../core/faces';
import { applyMoves, flipUpsideDown } from '../../core/moves';
import { CheckPrompt } from '../guide/CheckPrompt';
import { mixStep, mixedState } from '../../course/lastTwist';
import { countProblems } from '../../core/validate';
import { betweenView, checkCenter, checkFace, remainingPieces, sameStage, type GuideStep } from '../../course/practice';
import { useI18n, type MessageKey } from '../../i18n';
import { Cube3D } from '../../render/Cube3D';
import { solveLearn } from '../../solver/solverClient';
import { useSay } from '../../voice/voice';
import { Bubble } from '../../widgets/Bubble';
import { EditScreen } from '../edit/EditScreen';
import { ScanScreen } from '../scan/ScanScreen';
import { FaceCheck } from './FaceCheck';
import { IslandTitle } from './IslandTitle';
import { YELLOW_UP, goalPicture } from './goalPicture';
import { goalCard } from './guideText';
import { LuckyCard } from './LuckyCard';
import { MovePlayer } from './MovePlayer';
import { PieceIntro, type SlideId } from './PieceIntro';
import { BeforeCard, NotYetCard, StageDoneCard } from './StageCards';
import { SoundToggle } from '../../widgets/SoundToggle';

interface Props {
  /** 섬 번호 (제목·문구용) */
  island: number;
  /** 초보자 풀이 단계 (0 흰 꽃, 1 흰 십자, 2 1층, 3 2층, 4 노란 십자, 5 옆 색, 6 세 색 조각 자리, 7 완성) */
  stage: number;
  /** 혼자 해 보기 레벨이면 true. false(같이 해 보기)면 섞은 뒤 바로 보여 주고 조각마다 큐비가 이끈다 */
  alone: boolean;
  /** 막혔을 때 다시 볼 소개 장들 (흰 꽃: 꽃잎 올리는 법 3가지). 없으면 다시 보기 버튼이 없다 */
  review?: SlideId[];
  /** 앞 섬에서 끝낸 큐브 모양 (54글자, 흰색 위 기준). 있으면 섞지 않고 이 큐브로 이어 간다 */
  from?: string;
  /** 성공: end = 끝난 큐브 모양 (같이 해서 알게 됐을 때만, 다음 섬에서 이어 가려고) */
  onWin: (helped: boolean, end?: string) => void;
  onBack: () => void;
}

type Phase = 'same' | 'mix' | 'before' | 'notYet' | 'stageGo' | 'work' | 'review' | 'scan' | 'paint' | 'thinking' | 'hold' | 'guide' | 'between' | 'lucky' | 'mixing' | 'face' | 'sides';
/** 같이 해 보기에서 보여 주는 까닭: 앞 단계를 혼자 다 만들었는지 확인(check), 앞 단계부터 같이 만들기(help) */
type Ask = 'check' | 'help' | null;

// 연습 한 번을 처음부터 끝까지 진행한다
export function PracticeScreen({ island, stage, alone, review, from, onWin, onBack }: Props) {
  const { t } = useI18n();
  const say = useSay();
  // 시작: 이어 갈 큐브가 있으면 그것부터, 흰 꽃(첫 섬)은 섞기부터, 이어 갈 큐브가 없는 다음 섬은 지금 큐브를 바로 보여 주기부터 (또 섞으라고 하지 않는다)
  const carry = !alone && stage > 0 && !from;
  const [phase, setPhase] = useState<Phase>(from && !alone ? 'same' : carry ? 'scan' : 'mix');
  const [helped, setHelped] = useState(false);
  const [note, setNote] = useState<{ key: MessageKey; params?: Record<string, number> } | null>(null);
  /** 보여 준 큐브에서 남은 조각들과, 지금 같이 하는 조각 번호 */
  const [pieces, setPieces] = useState<GuideStep[]>([]);
  const [index, setIndex] = useState(0);
  const [ask, setAsk] = useState<Ask>(carry ? 'help' : null);
  /** 보여 주기 화면이 맨 처음 화면(앞 단계 안내 없이 바로)이면 뒤로 누를 때 섬 화면으로 나간다 */
  const [direct, setDirect] = useState(carry);
  /** 보여 주기 화면에서 뒤로 누르면 돌아갈 곳 (따라 하다 실수해서 다시 보여 줄 때는 하던 화면) */
  const [scanBack, setScanBack] = useState<Phase | null>(null);
  /** 마지막으로 보여 준 큐브 모습 (아직이라고 했을 때 다시 찍지 않고 같이 만들려고) */
  const [shown, setShown] = useState('');
  /** 칠하기 화면에 먼저 채워 둘 색 (카메라가 몇 칸을 헷갈렸을 때 찍은 색 그대로, 아니면 빈 큐브) */
  const [paintFrom, setPaintFrom] = useState(emptyState);
  /** 방금 끝난 단계와, 축하한 뒤 갈 곳 (다시 잡기 또는 바로 다음 조각) */
  const [stageDone, setStageDone] = useState<{ done: number; next: 'hold' | 'guide' } | null>(null);
  /** 끝난 큐브 모양 (보여 준 큐브가 이미 이번 단계까지 돼 있었을 때) */
  const [end, setEnd] = useState<string | undefined>(undefined);
  /** 완성 섬에서 큐브가 이미 다 맞아 있었을 때, 꼭짓점을 일부러 돌려 놓는 안내 */
  const [mix, setMix] = useState<GuideStep | null>(null);
  const goal = useMemo(() => goalPicture(stage), [stage]);
  const prev = useMemo(() => goalPicture(Math.max(stage - 1, 0)), [stage]);
  /** 옆 색 확인 문구 (2층·노란 십자는 옆 두 줄: 노란 십자를 만들어도 1·2층이 그대로인지, 옆 색 섬은 윗줄 옆 색까지) */
  const sidesOf = stage >= 5 ? String(stage) : stage >= 3 ? '3' : '';
  const sides = `practiceSides${sidesOf}` as MessageKey;
  const sidesFix = `practiceSidesFix${sidesOf}` as MessageKey;
  /** 같이 해 보기에서 혼자 만들 앞 단계가 있는지 (흰 십자·1층·2층 섬) */
  const first = !alone && stage > 0;
  /** 큐비한테 보여 주기에서 돌아갈 곳 */
  const retry: Phase = alone ? 'work' : first ? 'before' : 'mix';

  // 위쪽 '뒤로': 같이 해 보기는 어느 화면에서든 바로 섬 화면으로 나간다. 소개 다시 보기는 하던 화면으로, 혼자 해 보기의 확인 화면은 하던 화면으로 돌아간다
  function backTo() {
    if (phase === 'review' || (alone && (phase === 'face' || phase === 'sides'))) return setPhase('work');
    onBack();
  }

  /** 화면을 떠났으면 늦게 끝난 풀이 때문에 섬 지도에서 말하지 않는다 */
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // 단계가 바뀔 때 할 말
  useEffect(() => {
    if (phase === 'mix') say(['practiceMix', 'practiceHold', ...(alone || first ? [] : ['courseTogetherNote' as const])]);
    else if (phase === 'before') say([`practiceBefore${stage}`, 'practiceBeforeNote']);
    else if (phase === 'notYet') say(`practiceNotYet${stage}`);
    else if (phase === 'stageGo' && stageDone) say(`practiceStageDone${stageDone.done}`);
    else if (phase === 'work') say(note ? [note.key] : [`practiceGoal${island}`, `practiceTip${island}`]);
    else if (phase === 'sides') say(sides);
    else if (phase === 'hold') say('practiceRehold');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // 같이 해 보기에서 앞 단계를 다 만들었다고(check) 또는 같이 만들자고(help) 하고 큐비한테 보여 주러 간다
  function show(why: Ask, back: Phase | null = null) {
    setAsk(why);
    setScanBack(back);
    setDirect(false);
    setPhase('scan');
  }

  // 큐비한테 보여 줬을 때: 지금 모습에서 남은 조각들을 같이 한다 (이미 다 됐으면 확인으로).
  // 앞 단계를 다 만들었다고 했으면 정말 됐는지 보고, 됐으면 축하한 뒤 이번 단계만 같이 한다
  async function scanned(state: string, why: Ask = ask) {
    setShown(state);
    setPhase('thinking');
    // 흰 꽃은 꽃을 꼭 완성한다 (흰 꽃 섬, 흰 십자 섬에서 흰 꽃부터 같이 만들 때)
    const fullDaisy = stage === 0 || (stage === 1 && why === 'help');
    const solution = await solveLearn(state, { oneDance: true, fullDaisy, kidLast: true }).catch(() => null);
    if (!alive.current) return;
    if (!solution) return scanFailed();
    const left = remainingPieces(solution, stage);
    // 완성 섬을 같이 하는데 벌써 다 맞아 있으면: 축하하고 꼭짓점을 돌려 놓은 뒤 마지막 춤을 같이 한다
    if (!left.length && stage === 7 && !alone) {
      setHelped(true);
      setMix(mixStep(solution.start));
      return setPhase('lucky');
    }
    if (!left.length) {
      setEnd(state);
      setNote({ key: 'practiceAlready' });
      return setPhase('face');
    }
    setHelped(true);
    setPieces(left);
    setIndex(0);
    if (why !== 'check') return setPhase('hold');
    if (left[0].stage < stage) return setPhase('notYet');
    finishStage(stage - 1, 'hold');
  }

  // 보여 준 큐브로 풀이를 못 찾았을 때: 혼자 해 보기는 하던 화면으로, 같이 해 보기는 바로 다시 찍기로 간다
  // (같이 해 보기의 하던 화면은 이번 섬 목표 그림이라, 흰 꽃을 보여 줬는데 흰 십자 그림이 나와 헷갈렸다)
  function scanFailed() {
    if (alone) {
      setNote({ key: 'practiceScanFail' });
      return setPhase('work');
    }
    say('practiceScanFail');
    setPhase('scan');
  }

  // 일부러 돌려 놓기를 다 따라 했으면: 그 모양의 풀이를 찾아, 다시 잡지 않고 바로 마지막 춤을 같이 한다
  async function mixed() {
    if (!mix) return;
    setPhase('thinking');
    const solution = await solveLearn(flipUpsideDown(mixedState(mix)), { oneDance: true, kidLast: true }).catch(() => null);
    if (!alive.current) return;
    if (!solution) return scanFailed();
    say('mixDone');
    setPieces(remainingPieces(solution, stage));
    setIndex(0);
    setPhase('guide');
  }

  // 한 단계를 끝냈을 때: "흰 꽃 완성! 이제 …" 하고 축하한 뒤 다음 단계로 간다
  function finishStage(done: number, next: 'hold' | 'guide') {
    setStageDone({ done, next });
    setPhase('stageGo');
  }

  // 조각 하나를 같이 다 했을 때: 마지막 조각이었으면 바로 완성, 단계가 끝났으면 축하, 남았으면 다음 조각도 같이 할지 고르게 한다
  function guided() {
    const next = pieces[index + 1];
    // 마지막 조각까지 같이 했으면 끝난 모양을 계산해 넘긴다 (풀이는 노란색 위라 흰색 위로 다시 뒤집는다)
    const piece = pieces[index];
    if (!next) return onWin(true, flipUpsideDown(applyMoves(piece.start, piece.moves)));
    if (next.stage !== pieces[index].stage) return finishStage(pieces[index].stage, 'guide');
    say('practiceLeft');
    setPhase('between');
  }

  // 다음 조각도 같이 한다 (다시 찍지 않고 이어서)
  function nextTogether() {
    setIndex(index + 1);
    setPhase('guide');
  }

  // 한 면을 보여 줬을 때: 다 됐으면 (십자·1층은 옆 색 확인 뒤) 성공, 아니면 몇 개 됐는지 알려 준다
  function checked(cells: string) {
    const result = checkFace(stage, cells);
    if (!result.ok) {
      setNote({ key: 'practiceCount', params: { n: result.count, total: result.total } });
      return setPhase('work');
    }
    if (stage === 0) onWin(helped, end);
    else setPhase('sides');
  }

  // 카메라로 다 찍었을 때: 있을 수 없는 큐브로 읽혔으면(색을 헷갈림) 찍은 색을 칠하기 화면에 채워 틀린 칸만 고치게 한다
  function photographed(state: string) {
    if (countProblems(state) === 0) return scanned(state);
    setPaintFrom(state);
    setPhase('paint');
  }

  // 처음부터 직접 칠하기
  function paintAll() {
    setPaintFrom(emptyState());
    setPhase('paint');
  }

  if (phase === 'scan') return <ScanScreen onComplete={photographed} onManual={paintAll} onBack={() => (direct ? onBack() : setPhase(scanBack ?? retry))} />;
  // 칠하기: 큐브 색을 다 칠하면(고치면) 카메라로 보여 준 것과 똑같이 다음 조각 하나를 같이 한다
  if (phase === 'paint') {
    const fixing = paintFrom.includes('?') ? 'manual' : 'scanUnsure';
    return <EditScreen initialState={paintFrom} source={fixing} onSolved={() => undefined} onReady={(state) => scanned(state)} onBack={() => setPhase('scan')} />;
  }

  return (
    <main className="screen guide course">
      <header className="topbar">
        <button className="link" onClick={backTo}>‹ {t('back')}</button>
        <IslandTitle island={island} />
        <SoundToggle />
      </header>
      {phase === 'same' && from && (
        // 앞 섬에서 끝낸 큐브 그대로인지 묻는다: 똑같으면 그 모양으로 바로 같이, 다르면 지금 큐브를 큐비한테 보여 주기
        <>
          <div className="cube-stage"><Cube3D state={flipUpsideDown(from)} /></div>
          <CheckPrompt onYes={() => scanned(from, 'help')} onNo={() => { setAsk('help'); setDirect(true); setPhase('scan'); }} />
        </>
      )}
      {phase === 'mix' && (
        <>
          <div className="cube-stage"><Cube3D state={YELLOW_UP} highlight={[4, 22]} glow /></div>
          <Bubble>
            <strong className="move-title">{t('practiceMix')}</strong>
            <small>{t('practiceHold')}</small>
            {!first && <small className="course-tip">{t(alone ? 'courseAloneNote' : 'courseTogetherNote')}</small>}
          </Bubble>
          <button className="btn primary big" onClick={() => setPhase(alone ? 'work' : first ? 'before' : 'scan')}>{t('practiceMixed')}</button>
        </>
      )}
      {phase === 'before' && <BeforeCard stage={stage} picture={prev} onMade={() => show('check')} onHelp={() => show('help')} />}
      {phase === 'notYet' && <NotYetCard stage={stage} picture={prev} onRetry={() => setPhase('before')} onHelp={() => scanned(shown, 'help')} />}
      {phase === 'stageGo' && stageDone && (
        <StageDoneCard done={stageDone.done} picture={goalPicture(stageDone.done)} onNext={() => (stageDone.next === 'hold' ? setPhase('hold') : nextTogether())} />
      )}
      {phase === 'work' && (
        <>
          <div className="cube-stage">
            <Cube3D state={goal.state} highlight={goal.highlight} />
            <div className="cube-caption">{t(goal.flipped ? 'stageFlipped' : 'stageGoalPic')}</div>
          </div>
          <Bubble tone={note?.key === 'practiceCount' || note?.key === sidesFix ? 'warn' : 'normal'}>
            {note && <strong className="move-title">{t(note.key, note.params)}</strong>}
            <small>{t(`practiceGoal${island}` as MessageKey)}</small>
            <small className="course-tip">{t(`practiceTip${island}` as MessageKey)}</small>
          </Bubble>
          <button className="btn primary big" onClick={() => setPhase('face')}>{t('practiceDone')}</button>
          <div className={review ? 'row' : ''}>
            {review && <button className="btn small" onClick={() => setPhase('review')}>{t('practiceReview')}</button>}
            <button className="btn small" onClick={() => setPhase('scan')}>{t('practiceAsk')}</button>
          </div>
          <p className="hint">{t('practiceAskNote')}</p>
        </>
      )}
      {phase === 'thinking' && <Bubble>{t('practiceThinking')}</Bubble>}
      {phase === 'review' && review && <PieceIntro slides={review} onDone={() => setPhase('work')} doneLabel="practiceReviewOk" />}
      {phase === 'hold' && (
        <>
          <div className="cube-stage"><Cube3D state={YELLOW_UP} highlight={[4, 22]} glow /></div>
          <Bubble><strong className="move-title">{t('practiceRehold')}</strong></Bubble>
          <button className="btn primary big" onClick={() => setPhase('guide')}>{t('practiceHeld')}</button>
        </>
      )}
      {phase === 'guide' && pieces[index] && (
        <MovePlayer
          key={index}
          start={pieces[index].start}
          moves={pieces[index].moves}
          chunks={pieces[index].chunks}
          goal={goalCard(pieces[index])}
          intro={pieces[index].stage >= 4 ? (`practiceGuideIntro${pieces[index].stage}` as MessageKey) : 'practiceGuideIntro'}
          stepLabel="courseGuideStep"
          onDone={guided}
          onLost={() => show('help', 'guide')}
        />
      )}
      {phase === 'lucky' && mix && <LuckyCard state={mix.start} onGo={() => setPhase('mixing')} />}
      {phase === 'mixing' && mix && (
        <MovePlayer key="mix" start={mix.start} moves={mix.moves} chunks={mix.chunks} intro="luckyGuide" stepLabel="courseGuideStep" onDone={mixed} onLost={() => show('help', 'mixing')} />
      )}
      {phase === 'between' && pieces[index + 1] && (
        <>
          <div className="cube-stage"><Cube3D state={pieces[index + 1].start} {...betweenView(pieces, index + 1)} glow /></div>
          <Bubble tone="good"><strong className="move-title">{t('practiceLeft', { n: sameStage(pieces, index + 1).length })}</strong></Bubble>
          <button className="btn primary big" onClick={nextTogether}>{t('practiceNextTogether')}</button>
          {alone && (
            <button
              className="btn big"
              onClick={() => {
                setNote({ key: 'practiceNowTry' });
                setPhase('work');
              }}
            >
              {t('practiceTryAlone')}
            </button>
          )}
        </>
      )}
      {phase === 'face' && <FaceCheck center={checkCenter(stage)} stage={stage} onCells={checked} onCancel={() => setPhase('work')} />}
      {phase === 'sides' && (
        <>
          <div className="cube-stage">
            <Cube3D state={goal.state} highlight={goal.highlight} glow />
            <div className="cube-caption">{t(goal.flipped ? 'stageFlipped' : 'stageGoalPic')}</div>
          </div>
          <Bubble><strong className="move-title">{t(sides)}</strong></Bubble>
          <div className="row">
            <button className="btn big" onClick={() => onWin(helped, end)}>⭕ {t('checkYes')}</button>
            <button
              className="btn big"
              onClick={() => {
                setNote({ key: sidesFix });
                setPhase('work');
              }}
            >
              ❌ {t('checkNo')}
            </button>
          </div>
        </>
      )}
    </main>
  );
}
