// 꼬마 코스의 "따라 돌리기": 큐비가 정한 회전들을 3D로 한 번씩 보여 주고 아이가 따라 돌린다.
// 같이 해 보기는 "목표 → 이유 → 동작" 순서: 조각이 갈 자리를 먼저 보여 주고, 묶음이 바뀔 때마다 왜 하는지 먼저 말한다
import { useEffect, useMemo, useState } from 'react';
import { FACE_COLORS, type Face } from '../../core/faces';
import { parseMove, statesAlong, wholeTurns, type Move } from '../../core/moves';
import type { GuideChunk } from '../../course/guide';
import { stepCheers } from '../../course/cheer';
import { DANCE, danceMoves } from '../../course/puzzle';
import { useI18n, type MessageKey } from '../../i18n';
import { GLOW_ARROW_LEAD, GLOW_TIME, LEAD_TIME } from '../../render/CubeScene';
import { Cube3D } from '../../render/Cube3D';
import { afterVoice, useSay } from '../../voice/voice';
import { Bubble } from '../../widgets/Bubble';
import { describeMove } from '../guide/moveText';
import { DanceStrip } from './DanceStrip';
import { whyKey, whySlide, type GoalCard } from './guideText';
import { PieceIntro } from './PieceIntro';
import { usePairFlash } from './useCellFlash';
import { HOLD_CELLS } from '../../course/ycross';
import type { SlideId } from './introSlides';

/** 빨리 맞추기와 같은 속도 (90° 한 번에 1.5초) */
const TURN_MS = 1500;
/** 이유 말이 끝난 뒤 큐브가 움직이기 시작하기까지 잠깐 쉬는 시간(ms) */
const TALK_GAP_MS = 400;
/** 한 회전이 끝난 뒤 다음 회전으로 넘어가기 전에 쉬는 시간(ms): 같은 춤 안에서는 짧게, 묶음이 바뀌면 길게 */
const NEXT_GAP_MS = 1000;
const NEXT_CHUNK_GAP_MS = 2000;
/** 말이 아무리 길어도 이만큼 지나면 움직인다(ms) */
const TALK_MAX_MS = 12000;

interface Props {
  start: string;
  moves: Move[];
  /** 첫 회전 앞에 들려줄 말 (문구 키) */
  intro: MessageKey;
  /** 위에 보여 줄 진행 글자 (문구 키, {i}/{n}) */
  stepLabel: MessageKey;
  /** 회전마다 그 회전이 속한 묶음 (있으면 묶음이 바뀔 때마다 "왜 이렇게 돌리는지"를 먼저 보여 준다) */
  chunks?: GuideChunk[];
  /** 주면 첫 회전 전에 목표(조각이 갈 자리)를 먼저 보여 준다 */
  goal?: GoalCard;
  /** 마지막 회전까지 따라 했을 때 */
  onDone: () => void;
  /** 따라 하다 실수했을 때 (지금 큐브 모습을 다시 보여 주고 큐비가 이어서 한다). 없으면 버튼이 없다 */
  onLost?: () => void;
}

// 회전 하나를 안내하는 음성 이름 (빨리 맞추기와 같은 녹음, 큐브 통째로 돌리기는 녹음이 없다)
function turnVoice(move: Move, first: boolean): string[] {
  if (wholeTurns(move)) return [];
  return [turnKey(move, first)];
}

// 한 줄 돌리기 음성 키
function turnKey(move: Move, first: boolean): string {
  const half = parseMove(move).turns === 2;
  return first ? (half ? 'guideTurn2' : 'guideTurn') : half ? 'guideThen2' : 'guideThen';
}

// 묶음의 춤 동작들 (미끄럼틀 춤 8칸, 샌드위치 춤 6칸, 아니면 오른손 춤 4칸)
function danceSteps(chunk: GuideChunk) {
  return chunk.steps ?? (chunk.slide ? danceMoves(chunk.slide) : DANCE);
}

// 춤 묶음이면 지금 동작의 구호, 아니면 null
function cheerNow(chunk: GuideChunk | undefined, pos: number) {
  if (!chunk || !(chunk.dance || chunk.slide || chunk.steps)) return null;
  const steps = danceSteps(chunk);
  return stepCheers(steps)[pos % steps.length];
}

// 지금 큐브의 위·앞·오른쪽 가운데 색 (춤 그림 색칠용)
function centersOf(state: string): { U: Face; F: Face; R: Face } {
  return { U: state[4], F: state[22], R: state[13] } as { U: Face; F: Face; R: Face };
}

// 목표를 보여 준 뒤 회전을 하나씩 보여 주고, 다음/이전/다시 보기로 넘긴다
export function MovePlayer({ start, moves, intro, stepLabel, chunks, goal, onDone, onLost }: Props) {
  const { t } = useI18n();
  const say = useSay();
  const states = useMemo(() => statesAlong(start, moves), [start, moves]);
  const [step, setStep] = useState(0);
  const [playId, setPlayId] = useState(0);
  const [again, setAgain] = useState(false);
  /** true면 첫 회전 전에 목표 그림을 보여 주는 중 */
  const [atGoal, setAtGoal] = useState(!!goal);
  /** 설명(처음 안내·이유)을 다 말한 playId (그 번호의 회전은 이 뒤에 움직인다) */
  const [talkedId, setTalkedId] = useState(-1);
  /** 회전을 다 보여 준 playId (이 뒤에 쉬었다가 저절로 다음 회전으로 넘어간다) */
  const [endedId, setEndedId] = useState(-1);
  /** 다시 보는 중인 소개 장면 (배운 방법 버튼) */
  const [review, setReview] = useState<SlideId | null>(null);
  const move = moves[step];
  const first = step === 0 || again;
  const chunk = chunks?.[step];
  /** 지금 회전이 그 묶음 안에서 몇 번째인지 (0이면 묶음의 첫 회전: 이유를 먼저 말한다) */
  let pos = 0;
  while (chunks && step - pos > 0 && chunks[step - pos - 1] === chunk) pos++;
  const why = chunk && pos === 0 ? whyKey(chunk) : null;
  /** 움직이기 전에 먼저 말할 설명: 처음 안내, 묶음의 이유 */
  const talk = [...(step === 0 && !again && !goal ? [intro] : []), ...(why ? [why] : [])];
  /** true면 설명을 말하는 중이라 큐브는 아직 움직이지 않는다 */
  const talking = talk.length > 0 && talkedId !== playId;
  // 노란 십자: 큐브를 돌려 바르게 잡는 차례에는 윗면을 보여 주고 4번(왼쪽 가운데)·8번(내 쪽 가운데)을 반짝인다. 그 밖의 차례에는 원래 시점
  const hasHold = !!chunks?.some((c) => c.why === 'shapeTurn');
  const lookTop = hasHold && chunk?.why === 'shapeTurn';
  /** 같은 춤 안의 둘째 동작부터는 반짝임 없이 화살표만 잠깐 보여 주고 바로 돈다 (춤이 이어서 흘러가게) */
  const flowing = pos > 0 && !!chunk && !!(chunk.dance || chunk.slide || chunk.steps);
  const waitMs = wholeTurns(move) || flowing ? LEAD_TIME : GLOW_TIME + GLOW_ARROW_LEAD;
  /** 마지막 회전까지 다 보여 준 뒤 */
  const finished = step === moves.length - 1 && endedId === playId;
  const holdFlash = usePairFlash(lookTop && !atGoal ? [HOLD_CELLS] : null, true);

  // 목표를 말해 주고, 회전이 바뀌거나 다시 보기를 누르면 (묶음 첫 회전이면 이유부터) 그 회전을 말해 준다
  useEffect(() => {
    if (atGoal && goal) say([intro, goal.text]);
    // 설명(처음 안내·이유)이 있으면 그 말이 다 끝난 뒤에 큐브가 움직인다 (아래 구호 효과가 이어 받는다)
    else {
      if (!talk.length) return;
      say(talk);
      return afterVoice(() => setTalkedId(playId), TALK_GAP_MS, TALK_MAX_MS);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playId]);

  // 큐브가 움직일 때: 춤(미끄럼틀 춤, 1층 오른손 춤, 샌드위치 춤)은 동작마다 짧은 구호(비켜! 올려! 돌아와! 내려!)를 회전이 시작되는 순간에 외치고,
  // 나머지는 돌리는 말을 바로 해 준다
  useEffect(() => {
    if (atGoal || talking || !move) return;
    const cheer = cheerNow(chunk, pos);
    if (!cheer) return say(turnVoice(move, first));
    const timer = setTimeout(() => say(cheer), waitMs);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playId, talking, atGoal]);

  // 회전을 다 보여 주면 잠깐 쉬었다가 저절로 다음 회전으로 넘어간다 (마지막 회전 뒤에는 '돌렸어!'를 눌러 끝낸다)
  useEffect(() => {
    if (atGoal || talking || endedId !== playId || step >= moves.length - 1) return;
    const timer = setTimeout(() => goTo(step + 1), chunks?.[step + 1] === chunk ? NEXT_GAP_MS : NEXT_CHUNK_GAP_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endedId, playId, talking, atGoal]);

  // 목표를 다 봤으면 첫 회전을 시작한다
  function startMoves() {
    setAtGoal(false);
    setPlayId((id) => id + 1);
  }

  // 주어진 회전으로 가서 애니메이션을 다시 튼다 (마지막 다음이면 끝)
  function goTo(next: number) {
    if (next >= moves.length) return onDone();
    setAgain(next <= step);
    setStep(Math.max(0, next));
    setPlayId((id) => id + 1);
  }

  if (review) return <PieceIntro slides={[review]} onDone={() => setReview(null)} doneLabel="practiceReviewOk" />;
  if (atGoal && goal)
    return (
      <>
        <p className="course-step">{t(stepLabel, { i: 0, n: moves.length })}</p>
        <div className="cube-stage">
          <Cube3D
            state={goal.view.state}
            highlight={goal.view.highlight}
            marks={{ piece: goal.view.piece, slot: goal.view.slot, label: { text: t(goal.label), color: goal.color && FACE_COLORS[goal.color] }, quietSlot: true }}
            glow
          />
        </div>
        <Bubble>
          <small>{t(intro)}</small>
          <strong className="move-title">{t(goal.text)}</strong>
        </Bubble>
        <button className="btn primary big" onClick={startMoves}>{t('practiceReviewOk')} ▶</button>
      </>
    );

  const title = describeMove(move, t, first, true).title;
  const how = chunk ? whySlide(chunk) : null;
  return (
    <>
      <p className="course-step">{t(stepLabel, { i: step + 1, n: moves.length })}</p>
      <div className="cube-stage">
        <Cube3D state={states[step]} move={talking ? undefined : move} playId={playId} duration={TURN_MS} glow={!flowing} onAnimationEnd={() => setEndedId(playId)} sticky={hasHold} view={hasHold ? { kind: lookTop ? 'top' : 'reset', id: playId } : null} flash={holdFlash} />
      </div>
      <Bubble>
        {step === 0 && !again && !goal && <small>{t(intro)}</small>}
        {why ? <strong className="move-title">{t(why)}</strong> : <strong className="move-title">{title}</strong>}
        {why ? <span className="move-sub">{title}</span> : chunk && <small className="course-tip">{t(whyKey(chunk))}</small>}
        {chunk && (chunk.dance || chunk.slide || chunk.steps) && <DanceStrip steps={danceSteps(chunk)} words={stepCheers(danceSteps(chunk)).map((c) => t(c))} at={pos % danceSteps(chunk).length} round={Math.floor(pos / danceSteps(chunk).length) + 1} rounds={chunk.reps} colors={centersOf(states[step])} />}
        {how && <button className="link how-to" onClick={() => setReview(how.slide)}>📖 {t('courseHowTo', { name: t(how.name) })}</button>}
      </Bubble>
      <button className="btn primary big" style={{ visibility: finished ? 'visible' : 'hidden' }} disabled={!finished} onClick={() => goTo(step + 1)}>{t('guideNext')} ▶</button>
      <div className="row">
        {onLost && <button className="btn small" onClick={onLost}>{t('guideLost')}</button>}
        <button className="btn small" onClick={() => goTo(step - pos)}>↻ {t('guideReplay')}</button>
      </div>
    </>
  );
}
