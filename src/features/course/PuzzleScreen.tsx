// 화면 연습 하나: 화면 속 큐브를 돌리기 버튼(또는 오른손 춤·미끄럼틀 춤·샌드위치 춤)으로 돌려 반짝이는 조각을 제자리로 보낸다 (흰 꽃·흰 십자·1층·2층·노란 십자·옆 색·세 색 조각·완성)
import { Fragment, useEffect, useRef, useState } from 'react';
import type { Face } from '../../core/faces';
import { applyMove, type Move } from '../../core/moves';
import { makePuzzle } from '../../course/makePuzzle';
import { followCells } from '../../course/pieces';
import { stepCheers } from '../../course/cheer';
import { DanceStrip } from './DanceStrip';
import { buttonMoves, danceMoves, isDance, nextButton, paintSlot, type ButtonKind, type DanceButton, type PuzzleButton } from '../../course/puzzle';
import { WINS_PER_LEVEL } from '../../course/skills';
import { useI18n, type MessageKey } from '../../i18n';
import { Cube3D } from '../../render/Cube3D';
import { afterVoice, useSay } from '../../voice/voice';
import { Bubble } from '../../widgets/Bubble';
import { HOLD_CELLS, isHeldRight, yellowShape } from '../../course/ycross';
import { usePairFlash } from './useCellFlash';
import { StampRow } from '../../widgets/PraiseStamp';
import { MoveIcon } from '../../widgets/MoveIcon';

/** 화면 회전 한 번 시간, 오른손 춤 안의 회전 한 번 시간, 맞힌 뒤 다음으로 넘어가기 전 시간(ms) */
const TURN_MS = 650;
/** 춤 버튼(오른손 춤·미끄럼틀 춤) 안의 회전 한 번 시간(ms): 1층·2층 모두 같은 속도로, 버튼 안 구호 그림을 눈으로 따라갈 수 있게 */
const DANCE_MS = 800;
const DANCE_LEAD_MS = 250;
const NEXT_MS = 1300;
/** 바르게 잡은 뒤 윗면에서 4번·8번을 반짝여 보여 주는 시간(ms) */
const CONFIRM_MS = 1800;
/** 이만큼 멀어지는 쪽으로 돌리면 눌러야 할 버튼을 반짝여 알려 준다 */
const HINT_AFTER = 2;

/** 섬마다 묻는 말 / 다 했을 때 / 멀어졌을 때 문구 */
const PETAL = { ask: 'petalAsk', right: 'petalRight', away: 'petalAway' } as const;
const CROSS = { ask: 'crossAsk', right: 'crossRight', away: 'petalAway' } as const;
const CORNER = { ask: 'cornerAsk', right: 'cornerRight', away: 'cornerAway' } as const;
const LAYER2 = { ask: 'layer2Ask', right: 'layer2Right', away: 'layer2Away' } as const;
const YCROSS = { ask: 'ycrossAsk', right: 'ycrossRight', away: 'ycrossAway' } as const;
const SIDE = { ask: 'sideAsk', right: 'sideRight', away: 'sideAway' } as const;
const SPOT = { ask: 'spotAsk', right: 'spotRight', away: 'spotAway' } as const;
const TWISTED = { ask: 'twistAsk', right: 'twistRight', away: 'twistAway' } as const;
const TEXT: Record<ButtonKind, { ask: MessageKey; right: MessageKey; away: MessageKey; tip: MessageKey }> = {
  side: { ...PETAL, tip: 'petalTipSide' },
  bottom: { ...PETAL, tip: 'petalTipBottom' },
  busy: { ...PETAL, tip: 'petalTipBusy' },
  drop: { ...CROSS, tip: 'crossTipDrop' },
  match: { ...CROSS, tip: 'crossTipMatch' },
  dance1: { ...CORNER, tip: 'cornerTipDance1' },
  danceMore: { ...CORNER, tip: 'cornerTipDanceMore' },
  bring: { ...CORNER, tip: 'cornerTipBring' },
  slide1: { ...LAYER2, tip: 'layer2TipSlide1' },
  slideFront: { ...LAYER2, tip: 'layer2TipSlide1' },
  slideChoose: { ...LAYER2, tip: 'layer2TipChoose' },
  slideMatch: { ...LAYER2, tip: 'layer2TipMatch' },
  sandwich1: { ...YCROSS, tip: 'ycrossTipSandwich1' },
  sandwichDot: { ...YCROSS, tip: 'ycrossTipDot' },
  fish1: { ...SIDE, ask: 'sideAskSwap', tip: 'sideTipFish1' },
  fishHold: { ...SIDE, tip: 'sideTipHold' },
  swing1: { ...SPOT, ask: 'spotAskSwing', tip: 'spotTipSwing1' },
  swingHold: { ...SPOT, tip: 'spotTipHold' },
  twist1: { ...TWISTED, ask: 'twistAskOne', tip: 'twistTipOne' },
  twistUp: { ...TWISTED, tip: 'twistTipUp' },
  twistNext: { ...TWISTED, ask: 'twistAskNext', right: 'twistRightAll', tip: 'twistTipNext' },
};

interface Props {
  kind: ButtonKind;
  /** 다 했을 때 (firstTry: 힌트(버튼 반짝임) 없이 해냈는지. 몇 번 틀려도 스스로 고치면 도장) */
  onAnswer: (firstTry: boolean) => void;
  /** 소개 다시 보기 */
  onIntro: () => void;
  /** 진행 점에 채울 수 (이 레벨에서 맞힌 횟수, 복습이면 이번 판에서 맞힌 수) */
  wins: number;
  /** 복습 중이면 true (멀어진 적이 있어도 진행 점을 채운다) */
  review?: boolean;
}

// 버튼 이름 문구 (예: 앞면 ↷, 오른손 춤, 오른쪽 미끄럼틀)
function buttonName(b: PuzzleButton): MessageKey {
  return (isDance(b) ? `moveName_${b}` : `moveName_${b[0]}${b.endsWith("'") ? 'i' : ''}`) as MessageKey;
}

// 춤 버튼 그림: 춤 동작들을 줄지어 그린다 (오른손 춤 4칸 한 줄, 미끄럼틀 춤 4칸 두 줄,
// 샌드위치 춤은 기울여 · [오른손 춤 4칸 묶음] · 세워 한 줄)
function DanceIcons({ button, colors }: { button: PuzzleButton; colors: { U: Face; F: Face; R: Face } }) {
  if (!isDance(button)) return <MoveIcon move={button} colors={colors} size={50} />;
  const moves = danceMoves(button);
  const icon = (m: Move, i: number, size: number) => <MoveIcon key={i} move={m} colors={colors} size={size} />;
  if (button === 'sandwich')
    return (
      <span className="dance-icons sandwich">
        {icon(moves[0], 0, 22)}
        <span className="dance-icons-group">{moves.slice(1, 5).map((m, i) => icon(m, i, 22))}</span>
        {icon(moves[5], 5, 22)}
      </span>
    );
  const size = moves.length > 4 ? 26 : 34;
  return (
    <span className="dance-icons">
      {[0, 4].filter((k) => k < moves.length).map((k) => (
        <span key={k}>{moves.slice(k, k + 4).map((m, i) => icon(m, i, size))}</span>
      ))}
    </span>
  );
}

// 문제를 보여 주고 돌리기 버튼·되돌리기·처음부터를 받는다
export function PuzzleScreen({ kind, onAnswer, onIntro, wins, review = false }: Props) {
  const { t } = useI18n();
  const say = useSay();
  const text = TEXT[kind];
  const [puzzle] = useState(() => makePuzzle(kind));
  /** 지금 모습, 반짝이는 칸, 남은 회전들(맨 앞이 지금 도는 것), 버튼 누르기 전 모습, 지금까지 누른 버튼들 */
  const [cube, setCube] = useState({ state: puzzle.state, cells: puzzle.cells, queue: [] as Move[], from: puzzle.state, id: 0, history: [] as PuzzleButton[], undoing: false, dance: false });
  const [away, setAway] = useState(0);
  const [note, setNote] = useState<'away' | 'reset' | 'pair' | null>(null);
  const [done, setDone] = useState(false);
  /** 방금 누른 춤 버튼 (큐브 아래에 그 춤의 동작 그림 줄을 보여 준다) */
  const [formula, setFormula] = useState<DanceButton | null>(null);
  /** 버튼 영역 높이: 버튼이 커졌다 접혀도 아래가 밀리지 않게 누를 때 잰 높이를 지킨다 */
  const zoneRef = useRef<HTMLDivElement>(null);
  const [lockHeight, setLockHeight] = useState(0);
  const move = cube.queue[0] ?? null;
  /** 순서대로 누르는 연습에서 지금까지 차례대로 눌렀는지 */
  const onTrack = cube.history.every((b, i) => b === puzzle.buttons[i]);
  /** 큐브를 돌려 바르게 잡은 직후, 윗면에서 4번·8번을 반짝여 보여 주는 중 (이 동안은 버튼을 막는다) */
  const [confirming, setConfirming] = useState(false);
  const busy = !!move || done || confirming;
  /** 춤 버튼 하나(미끄럼틀·오른손 춤)가 돌아가는 중이면 그 버튼이 커진다 */
  const bigDance = !!formula && !!move;
  // 노란 십자 '가운데만 노랄 때': 모양이 있는데 바르게 안 잡혔으면 윗면을 보여 주고 왼쪽 가운데(4번)·내 쪽 가운데(8번)를 반짝인다.
  // 큐브를 돌려서 바르게 잡으면 원래 시점으로 돌아오고 다시 춤을 춘다. (춤이 도는 동안은 옆면이 보이게 윗면 보기를 잠깐 푼다)
  const ycross = kind === 'sandwichDot';
  const shape = ycross ? yellowShape(cube.state) : null;
  const holding = !done && !(move && cube.dance) && (shape === 'l' || shape === 'line') && !isHeldRight(cube.state);
  const held = !done && (shape === 'l' || shape === 'line') && isHeldRight(cube.state);
  // 바르게 안 잡혔다고 알려 주고, 돌려서 바르게 잡은 순간에는 바로 "바르게 잡았어!" 하지 않고 윗면에서 4번·8번을 잠깐 더 반짝여 보여 준 뒤 말한다.
  // (춤을 춰서 저절로 바르게 잡힌 모양이 된 때는 바로 말한다)
  const wasHolding = useRef(false);
  /** 돌려서 바르게 잡은 뒤 3면 시점으로 돌아와 "이제 계속 샌드위치 춤을 춰!"를 보여 주는 중 */
  const [goOn, setGoOn] = useState(false);
  useEffect(() => {
    if (!ycross) return;
    const justHeld = wasHolding.current && !holding && held;
    wasHolding.current = holding;
    if (!held) setGoOn(false);
    if (holding) say('courseWhyShapeTurn');
    else if (!held) return;
    else if (!justHeld) say('courseWhyShapeHeld');
    else {
      // 윗면에서 4번·8번을 반짝이며 "바르게 잡았어!" → 3면 시점으로 돌아와 "이제 계속 샌드위치 춤을 춰!"
      setConfirming(true);
      say('introDotHeld');
      const stop = afterVoice(() => {
        setConfirming(false);
        setGoOn(true);
        say('introDotGo');
      }, CONFIRM_MS, 6000);
      return stop;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [holding, held]);
  const topNow = holding || confirming;
  const holdFlash = usePairFlash(topNow ? [HOLD_CELLS] : null, true);
  const [look, setLook] = useState<{ kind: 'top' | 'reset'; id: number } | null>(ycross ? { kind: 'reset', id: 1 } : null);
  useEffect(() => {
    if (!ycross) return;
    setLook((l) => ({ kind: topNow ? 'top' : 'reset', id: (l?.id ?? 0) + 1 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topNow]);
  // 문제가 나오면 무엇을 할지 말해 준다
  useEffect(() => {
    say([text.ask, text.tip]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 춤 버튼 하나로 춤이 저절로 돌아갈 때: 동작이 시작될 때마다 큐비가 그 동작의 구호를 외친다 (올려! 왼쪽 비켜! …)
  useEffect(() => {
    if (!formula || !move || !cube.dance || cube.undoing) return;
    const moves = danceMoves(formula);
    const i = moves.length - cube.queue.length;
    say(stepCheers(moves)[i]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cube.id]);

  // 순서대로 누르는 춤 연습에서 i번째 버튼의 구호 (2층 짝꿍 이야기 / 1층 오른손 춤 한 번)
  function cheerKey(i: number) {
    if (!puzzle.guided) return null;
    // 춤 버튼이 섞인 차례 연습(샌드위치 춤: 기울여 · 오른손 춤 · 세워)은 앞뒤 한 줄 돌리기에만 구호, 춤 버튼은 춤 이름
    if (puzzle.buttons.some(isDance)) return puzzle.buttons[i] === 'F' ? 'cheerTilt' : puzzle.buttons[i] === "F'" ? 'cheerStand' : null;
    return stepCheers(puzzle.buttons as Move[])[i];
  }

  // 버튼 하나를 누른다 (undo면 기록에서 빼고 거꾸로 돌리고, 아니면 기록에 더한다)
  function tap(button: PuzzleButton, undo = false) {
    if (busy) return;
    const history = undo ? cube.history.slice(0, -1) : [...cube.history, button];
    setFormula(!undo && isDance(button) ? button : null);
    if (!undo && isDance(button)) setLockHeight(zoneRef.current?.offsetHeight ?? 0);
    // 짝꿍 이야기 춤: 버튼을 누를 때마다 큐비가 그 동작의 구호를 따라 부른다 (비켜! 올려! 돌아와! 내려!)
    const cheer = !undo && puzzle.guided ? cheerKey(cube.history.length) : null;
    if (cheer) say(cheer);
    setCube((c) => ({ ...c, queue: buttonMoves(button, undo), from: c.state, id: c.id + 1, history, undoing: undo, dance: isDance(button) }));
  }

  // 회전 하나가 끝나면 다음 회전을 튼다. 버튼 하나를 다 돌렸으면: 다 됐는지, 가까워졌는지 멀어졌는지 알려 준다
  function turned() {
    if (!move) return;
    const state = applyMove(cube.state, move);
    const rest = cube.queue.slice(1);
    setCube((c) => ({ ...c, state, cells: followCells(c.cells, move), queue: rest, id: rest.length ? c.id + 1 : c.id }));
    if (rest.length) return;
    if (puzzle.guided) return stepDone();
    if (puzzle.goal(state)) return right();
    const after = puzzle.distance(state);
    if (cube.undoing && after !== Infinity) return setNote(null);
    if (after === Infinity || after >= puzzle.distance(cube.from)) {
      setAway((n) => n + 1);
      return showNote(after === Infinity ? 'reset' : 'away');
    }
    setNote(null);
  }

  // 순서대로 누르는 연습: 순서대로 다 눌렀으면 성공, 순서가 틀렸으면 되돌리라고 알려 준다
  function stepDone() {
    if (onTrack && cube.history.length === puzzle.buttons.length) return right();
    // 짝꿍 이야기: 앞 4동작을 다 추면 꼭짓점 친구가 조각 옆에 왔다고 알려 준다
    if (puzzle.story && onTrack && !cube.undoing && cube.history.length === 4) {
      setNote('pair');
      return say('layer2PairDone');
    }
    if (cube.undoing || onTrack) return setNote(null);
    setAway((n) => n + 1);
    showNote('away');
  }

  // 큐비가 한마디 하고 말풍선에 남긴다
  function showNote(kind: 'away' | 'reset') {
    setNote(kind);
    say(kind === 'away' ? text.away : 'petalReset');
  }

  // 다 했을 때: 칭찬하고 잠깐 뒤 결과를 알린다 (힌트가 나오기 전에 해냈으면 도장)
  function right() {
    setDone(true);
    setNote(null);
    say(text.right);
    afterVoice(() => onAnswer(away < HINT_AFTER), NEXT_MS);
  }

  // 처음 문제 모습으로 돌아간다
  function restart() {
    if (busy) return;
    setCube((c) => ({ ...c, state: puzzle.state, cells: puzzle.cells, queue: [], id: c.id + 1, history: [], undoing: false }));
    setNote(null);
    setFormula(null);
  }

  const last = cube.history[cube.history.length - 1];
  // 반짝일 버튼: 순서대로 누르는 연습은 차례인 칸(같은 버튼이 여러 번 나와도 그 칸만), 아니면 두 번 멀어진 뒤 다음 버튼
  const hintAt = done || move || !puzzle.guided || !onTrack ? -1 : cube.history.length;
  const hint = done || move || puzzle.guided ? null : away >= HINT_AFTER ? nextButton(cube.state, puzzle) : null;
  const centers = { U: cube.state[4], F: cube.state[22], R: cube.state[13] } as { U: Face; F: Face; R: Face };
  const filled = wins + (done && (review || away < HINT_AFTER) ? 1 : 0);
  const title = done ? text.right : confirming ? 'introDotHeld' : holding ? 'courseWhyShapeTurn' : note === 'away' ? text.away : note === 'reset' ? 'petalReset' : note === 'pair' ? 'layer2PairDone' : held ? (goOn ? 'introDotGo' : 'courseWhyShapeHeld') : text.ask;
  return (
    <>
      <div className="quiz-progress" aria-label={`${filled}/${WINS_PER_LEVEL}`}>
        <StampRow count={filled} total={WINS_PER_LEVEL} size={30} fresh={filled > wins ? filled - 1 : -1} />
      </div>
      <div className="cube-stage petal-stage">
        {/* 끌어서 뒤를 봐도 손을 떼면 처음 방향으로 돌아온다 (버튼 화살표가 보이는 방향과 맞아야 해서 고정하지 않는다) */}
        <Cube3D state={paintSlot(cube.state, puzzle.slot)} move={move} playId={cube.id} duration={cube.dance ? DANCE_MS : TURN_MS} lead={cube.dance ? DANCE_LEAD_MS : undefined} highlight={puzzle.shine?.(cube.state) ?? cube.cells} glow={!move} dim={false} sticky={ycross} view={look} flash={holdFlash} onAnimationEnd={turned} />
      </div>
      <Bubble tone={done || note === 'pair' ? 'good' : note ? 'warn' : 'normal'}>
        <strong className="move-title">{t(title)}</strong>
        {/* 노란 십자: 큐브를 돌려 잡는 중이거나 바르게 잡은 뒤에는 처음 안내(보조 말풍선)가 지금 상황과 맞지 않아 숨긴다 */}
        {!done && !holding && !held && !confirming && <small className="course-tip">{t(text.tip)}</small>}
      </Bubble>
      {/* 춤 버튼을 누르면 그 버튼만 커져서 동작 그림과 구호를 보여 주고 (지금 동작이 밝아진다), 다른 버튼은 춤이 끝날 때까지 사라진다 */}
      <div className={`move-zone${puzzle.buttons.some(isDance) ? ' has-dance' : ''}`} ref={zoneRef} style={bigDance && lockHeight ? { minHeight: lockHeight } : undefined}>
        {bigDance && formula ? (
          <div className="dance-big">
            <DanceStrip
              steps={danceMoves(formula)}
              words={stepCheers(danceMoves(formula)).map((c) => t(c))}
              at={danceMoves(formula).length - cube.queue.length}
              round={1}
              rounds={1}
              colors={centers}
            />
          </div>
        ) : (
        <div className={`move-grid n${puzzle.buttons.length}${puzzle.buttons.some((b) => b === 'slideR') ? ' slides' : ''}${isDance(puzzle.buttons[1] ?? 'U') && puzzle.buttons.length === 3 ? ' mid' : ''}`}>
          {puzzle.buttons.map((b, i) => (
            <Fragment key={i}>
              {/* 짝꿍 이야기: 앞 4개·뒤 4개 줄 위에 그 줄이 하는 일을 적는다 */}
              {puzzle.story && i % 4 === 0 && <div className="story-label">{t(i === 0 ? 'pairCallLabel' : 'pairDownLabel')}</div>}
              <button className={`move-btn${(puzzle.guided ? hintAt === i : hint === b) ? ' hint' : ''}${isDance(b) ? ' dance' : ''}`} disabled={busy} onClick={() => tap(b)} aria-label={t(buttonName(b))}>
                <DanceIcons button={b} colors={centers} />
                <small>{cheerKey(i) ? `${i + 1}. ${t(cheerKey(i)!)}` : `${puzzle.guided ? `${i + 1}. ` : ''}${t(buttonName(b))}`}</small>
              </button>
            </Fragment>
          ))}
        </div>
        )}
      </div>
      <div className="view-buttons">
        <button className={`btn small${note === 'away' || note === 'reset' ? ' pulse' : ''}`} disabled={busy || !last} onClick={() => last && tap(last, true)}>↶ {t('petalUndo')}</button>
        <button className={`btn small${note === 'reset' ? ' pulse' : ''}`} disabled={busy} onClick={restart}>{t('petalRestart')}</button>
        <button className="btn small" onClick={onIntro}>❓ {t('petalIntro')}</button>
      </div>
    </>
  );
}
