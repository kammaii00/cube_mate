// 소개 화면: 장면(introSlides)마다 큐브를 돌려 보이며 설명한다 (조각 친구, 꽃잎 올리기·내리기, 오른손 춤)
import { useEffect, useState, type CSSProperties } from 'react';
import { SOLVED } from '../../core/faces';
import { applyMove, invertMove, type Move } from '../../core/moves';
import { stepCheers } from '../../course/cheer';
import { glideEnd } from '../../course/glide';
import { followCells, homeFace } from '../../course/pieces';
import type { Face } from '../../core/faces';
import { useI18n, type MessageKey } from '../../i18n';
import { Cube3D } from '../../render/Cube3D';
import { afterVoice, isSpeaking, useSay } from '../../voice/voice';
import { HOLD_CELLS } from '../../course/ycross';
import { Bubble } from '../../widgets/Bubble';
import { ColorDots } from '../../widgets/ColorDots';
import { DanceStrip } from './DanceStrip';
import { SLIDES, glidesOf, type Slide, type SlideId } from './introSlides';
import { useCounting, usePairFlash } from './useCellFlash';
import { useHeardGate } from './useHeardGate';

export type { SlideId };

/** 멈춰서 보여 주는 시간과 회전 시간(ms) */
const STILL_MS = 1300;
const TURN_MS = 1200;
/** 빨리 돌리는 장면(오른손 춤)의 멈춤·회전 시간(ms): 동작마다 구호(약 1초)가 끝까지 들리게 한 동작 약 1.1초 */
const FAST_STILL_MS = 300;
const FAST_TURN_MS = 650;
const FAST_LEAD_MS = 150;
/** 느긋한 장면(미끄럼틀 춤): 처음 모습을 보여 주는 시간, 회전 사이 멈춤, 회전 시간(ms) */
const CALM_START_MS = 2200;
const CALM_STILL_MS = 500;
const CALM_TURN_MS = 950;
/** 반짝일 칸·구호가 있는 장면에서 큐비 말이 끝나길 기다리는 최대 시간(ms) */
const HINT_MAX_MS = 15000;
/** 설명하려고 멈출 때 최소로 멈추는 시간, 윗면 보기에서 돌아온 뒤 다음 움직임까지 기다리는 시간(ms) */
const PAUSE_MIN_MS = 2200;
const PAUSE_SETTLE_MS = 800;
/** 조각 하나가 스르르 미끄러져 들어가는 시간(ms) */
const GLIDE_MS = 2200;
/** 같은 종류 조각 전부를 보여 주는 시간, 다 맞춘 칸을 반짝이는 시간(ms) */
const ALL_MS = 2600;
const FINISH_MS = 2000;

interface Props {
  slides: SlideId[];
  onDone: () => void;
  /** 마지막 장 버튼 문구 (없으면 "찾으러 가자!") */
  doneLabel?: MessageKey;
}

// 회전 전에 멈춰 보여 주는 시간 (느긋한 장면은 처음에 오래 멈춘다)
function stillMs(slide: Slide, step: number): number {
  if (slide.calm) return step === 0 ? CALM_START_MS : CALM_STILL_MS;
  return slide.fast ? FAST_STILL_MS : STILL_MS;
}

// 멈춘 시간이 지나면 next를 부른다. 반짝일 칸(hint)이나 구호 그림 줄(strip)이 있는 장면은 처음에 큐비 말(설명)이 끝날 때까지 더 기다린다 (정리 함수를 돌려준다)
function waitStill(slide: Slide, step: number, next: () => void): () => void {
  const started = Date.now();
  const timer = setInterval(() => {
    const passed = Date.now() - started;
    if (passed < stillMs(slide, step)) return;
    if ((slide.hint || slide.strip) && step === 0 && isSpeaking() && passed < HINT_MAX_MS) return;
    clearInterval(timer);
    next();
  }, 100);
  return () => clearInterval(timer);
}

// 장면의 step번째 회전에 붙는 구호 (그림 줄에 들어가는 춤 동작일 때만, 번호 줄은 없음)
function cheerAt(slide: Slide, step: number): MessageKey | null {
  if (!slide.strip || slide.strip === 'number' || step >= slide.moves.length) return null;
  // 춤 사이에 큐브를 돌리는 회전이 끼어 있는 장면: 춤 동작일 때만 구호 (돌리는 회전은 구호 없음)
  if (slide.stripMap && slide.stripSteps) {
    const at = slide.stripMap[step];
    return at === undefined || at < 0 ? null : stepCheers(slide.stripSteps)[at];
  }
  const from = slide.stripFrom ?? 0;
  const len = slide.stripLen ?? slide.moves.length - from;
  if (step < from) return null;
  return stepCheers(slide.moves.slice(from, from + len))[(step - from) % len];
}

// 춤 동작 그림 줄: 보여 줄 동작들(준비 동작 뒤, 한 번 분량)을 그리고 지금 동작을 밝힌다. 칸 크기는 늘 같다
function IntroStrip({ slide, step, state }: { slide: Slide; step: number; state: string }) {
  const { t } = useI18n();
  const map = slide.stripMap && slide.stripSteps ? slide.stripMap : null;
  const from = slide.stripFrom ?? 0;
  const len = map ? slide.stripSteps!.length : slide.stripLen ?? slide.moves.length - from;
  const steps = map ? slide.stripSteps! : slide.moves.slice(from, from + len);
  const idx = step - from;
  const finished = step >= slide.moves.length;
  const words = slide.strip === 'number' ? undefined : stepCheers(steps).map((c) => t(c));
  // 춤 사이에 돌리는 회전이 끼면: 그 회전일 때는 아무 칸도 밝히지 않고, 몇 번째 춤인지는 춤이 시작된 횟수로 센다
  const at = map ? (finished ? len : (map[step] ?? -1)) : finished ? len : idx < 0 ? -1 : idx % len;
  const dances = map ? map.filter((m) => m === 0).length : Math.ceil((slide.moves.length - from) / len);
  const round = map ? Math.max(1, map.slice(0, step + 1).filter((m) => m === 0).length) : idx < 0 ? 1 : Math.floor(idx / len) + 1;
  return (
    <div className="intro-strip">
      <DanceStrip
        steps={steps}
        words={words}
        at={at}
        round={round}
        rounds={dances}
        colors={{ U: state[4] as Face, F: state[22] as Face, R: state[13] as Face }}
      />
    </div>
  );
}

// 소개를 한 장씩 보여 주고, 마지막 장에서 "시작하기"로 끝낸다
export function PieceIntro({ slides, onDone, doneLabel = 'introStart' }: Props) {
  const { t } = useI18n();
  const say = useSay();
  const [k, setK] = useState(0);
  const slide: Slide = SLIDES[slides[k]];
  const last = k === slides.length - 1;
  /** 지금 모습, 반짝이는 칸, 돌리는 중인 회전, 한 바퀴(돌리기 → 되돌리기, 또는 돌리기 → 반짝) 중 몇 번째 회전인지 */
  const [view, setView] = useState({ state: slide.base ?? SOLVED, cells: slide.cells, move: null as Move | null, gliding: false, id: 0, step: 0 });
  /** true면 같은 종류 조각 전부를 밝게 보여 주는 중 (그다음 하나만 움직인다) */
  const [showAll, setShowAll] = useState(!!slide.all);
  /** 다 맞췄을 때 반짝이는 칸 (id가 바뀔 때마다 한 번) */
  const [flash, setFlash] = useState<{ cells: number[]; id: number } | null>(null);
  /** 다시 보기를 누른 횟수 (바뀌면 큐브를 새로 그려 뒤집기 장면까지 처음부터 보여 준다) */
  const [replay, setReplay] = useState(0);
  /** true면 장이 열리자마자 큐브를 돌려 윗면을 똑바로 보여 준다 */
  const lookTop = !!slide.lookTop;
  /** 움직임 도중 설명하려고 멈춘 중인 쉼표 (윗면을 보여 주고 4번·8번을 반짝이며 말한다), 끝낸 쉼표 자리, 시점 바꿈 횟수 */
  const [pausing, setPausing] = useState<{ at: number; text: MessageKey; then?: MessageKey } | null>(null);
  /** 쉼표를 마치고 3면 시점으로 돌아온 뒤 말풍선에 보여 줄 말 ("이제 계속 …") */
  const [goText, setGoText] = useState<MessageKey | null>(null);
  const [pauseDone, setPauseDone] = useState(-1);
  const [pauseSeq, setPauseSeq] = useState(0);
  /** 쉼표에서 말이 끝나 3면 시점으로 돌아가는 중 (돌아오는 동안은 아직 이어 가지 않는다) */
  const [pauseEnding, setPauseEnding] = useState(false);
  const showTop = !!pausing && !pauseEnding;
  const pauseFlash = usePairFlash(showTop ? [HOLD_CELLS] : null, true);
  /** 설명을 끝까지 들어야 다음 버튼이 켜진다 (버튼 안이 설명이 나온 만큼 차오른다) */
  const gate = useHeardGate(slides[k]);

  // 지금 장의 애니메이션을 맨 처음 모습으로 되돌린다
  function rewind() {
    setView({ state: slide.base ?? SOLVED, cells: slide.cells, move: null, gliding: false, id: 0, step: 0 });
    setShowAll(!!slide.all);
    setFlash(null);
    setPausing(null);
    setPauseEnding(false);
    setGoText(null);
    setPauseDone(-1);
  }

  // 다시 보기 버튼: 음성은 그대로 두고 움직임만 처음부터 다시 튼다
  function restart() {
    rewind();
    setReplay((r) => r + 1);
  }

  /** 조각 소개: 처음에 칸을 하나씩 깜빡이며 색을 같이 센다 (세는 동안은 큐브를 돌리지 않는다) */
  const { counting, counted, flash: countFlash } = useCounting(slide.count, k, (name) => say(name));
  /** 제자리 소개: 조각 칸과 옆 가운데를 같은 색끼리 짝지어 계속 깜빡인다 */
  const pairFlash = usePairFlash(slide.pairs ?? null, true);
  /** 규칙을 말하는 동안(움직이기 전) 말하는 칸들(예: 조각 윗색과 오른쪽 가운데)을 함께 깜빡인다 */
  const hintFlash = usePairFlash(slide.hint && view.step === 0 && !view.move && !view.gliding ? [slide.hint] : null, true);

  // 장이 바뀌면 처음 모습으로 돌아간다
  useEffect(() => {
    rewind();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);

  // 색을 다 센 뒤(세기가 없으면 바로) 설명(큰 문장 → 작은 글씨 → 짝 맞추기 말)을 말해 준다
  useEffect(() => {
    if (counting) return;
    say([slide.text, ...(slide.noNote ? [] : [slide.note ?? (`${slide.text}Note` as MessageKey)]), ...(slide.pairs ? [`${slide.text}Match` as MessageKey] : [])]);
    gate.begin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k, counting]);

  // 같은 종류 조각 전부를 잠깐 보여 준 뒤 하나만 남긴다
  useEffect(() => {
    if (!showAll || counting) return;
    const timer = setTimeout(() => setShowAll(false), ALL_MS);
    return () => clearTimeout(timer);
  }, [showAll, counting]);

  // 멈춘 그림을 잠깐 보여 준 뒤 다음 회전을 튼다 (앞 절반은 차례로 돌리기, 뒤 절반은 거꾸로 되돌리기).
  // finish가 있으면 다 돌린 뒤 반짝이다가 처음 모습으로 돌아간다
  useEffect(() => {
    const glides = glidesOf(slide);
    const n = glides.length || slide.moves.length;
    if (counting || showAll || !n || view.move || view.gliding || pausing) return;
    if (slide.finish && view.step === n) {
      setFlash((f) => ({ cells: slide.finish!, id: (f?.id ?? 0) + 1 }));
      const timer = setTimeout(() => {
        setPauseDone(-1);
        setGoText(null);
        setView({ state: slide.base ?? SOLVED, cells: slide.cells, move: null, gliding: false, id: view.id, step: 0 });
      }, FINISH_MS);
      return () => clearTimeout(timer);
    }
    // 움직임 도중 설명이 필요한 자리(예: 큐브를 돌려 잡기 전후)면 먼저 멈춘다
    const pause = slide.pauses?.find((p) => p.at === view.step && p.at !== pauseDone);
    if (pause) {
      setPausing(pause);
      setPauseSeq((s) => s + 1);
      return;
    }
    // 조각 하나 옮기기 장면: 회전 대신 조각을 스르르 보낸다
    if (glides.length) return waitStill(slide, view.step, () => setView((v) => ({ ...v, gliding: true, id: v.id + 1 })));
    const move = view.step < n ? slide.moves[view.step] : invertMove(slide.moves[2 * n - 1 - view.step]);
    return waitStill(slide, view.step, () => setView((v) => ({ ...v, move, id: v.id + 1 })));
  }, [view, slide, showAll, counting, pausing, pauseDone]);

  // 쉼표: 윗면 보기로 바꿔 4번·8번을 반짝이며 설명을 말하고, 말이 끝나면 3면이 보이는 시점으로 돌아간 뒤 이어 간다
  useEffect(() => {
    if (!pausing) return;
    say(pausing.text);
    let stopSettle = () => {};
    const stop = afterVoice(() => {
      // 말이 끝나면 3면 시점으로 돌아가고, 이어서 할 말이 있으면 말풍선에 띄워 말한다 (돌아오는 동안 기다린다)
      setPauseEnding(true);
      setPauseSeq((s) => s + 1);
      if (pausing.then) {
        setGoText(pausing.then);
        say(pausing.then);
      }
      stopSettle = afterVoice(() => {
        setPauseDone(pausing.at);
        setPausing(null);
        setPauseEnding(false);
      }, PAUSE_SETTLE_MS, 6000);
    }, PAUSE_MIN_MS);
    return () => {
      stop();
      stopSettle();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pausing]);

  // 구호 그림 줄이 있는 장면: 회전이 시작될 때마다 그 동작의 구호를 외친다 (설명이 끝난 뒤에만 회전이 시작된다)
  useEffect(() => {
    const word = view.move && cheerAt(slide, view.step);
    if (word) say(word);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.id]);

  // 회전이 끝나면 돌린 뒤 모습과 옮겨 간 칸으로 바꾼다. 되돌려서 처음 모습이 되면 전부 밝히기부터 다시 반복한다
  function turned() {
    const now = glidesOf(slide)[view.step];
    if (view.gliding && now) {
      // 제자리 뒤집기와 조각 자리 바꾸기(두 조각·여러 조각)는 반짝이는 칸을 그대로 두고, 옮기기는 간 자리를 반짝인다
      const cells = now.from === now.to || now.swap || now.cycle ? view.cells : now.to;
      return setView({ state: glideEnd(view.state, now), cells, move: null, gliding: false, id: view.id, step: view.step + 1 });
    }
    if (!view.move) return;
    const step = slide.finish ? view.step + 1 : (view.step + 1) % (2 * slide.moves.length);
    setView({ state: applyMove(view.state, view.move), cells: followCells(view.cells, view.move), move: null, gliding: false, id: view.id, step });
    if (step === 0 && slide.all) setShowAll(true);
  }

  const glideNow = glidesOf(slide)[view.step];
  const finished = !!slide.finish && view.step === (glidesOf(slide).length || slide.moves.length);
  const glide = view.gliding && glideNow ? { ...glideNow, end: glideEnd(view.state, glideNow) } : null;
  return (
    <>
      <div className="cube-stage">
        <Cube3D
          key={replay}
          state={view.state}
          move={view.move}
          glide={glide}
          playId={view.id}
          duration={glide ? GLIDE_MS : slide.calm ? CALM_TURN_MS : slide.fast ? FAST_TURN_MS : TURN_MS}
          lead={slide.fast ? FAST_LEAD_MS : undefined}
          highlight={counting ? slide.cells : showAll ? slide.all : finished ? slide.finish : view.cells}
          keepHighlight
          bright={slide.bright}
          glow={!(slide.fast || slide.calm) || !(view.move || glide)}
          dim={!slide.flip && !slide.vivid}
          sticky={!!slide.flip || lookTop || !!slide.pauses}
          view={slide.flip ? { kind: 'flip', id: k + 1 } : lookTop ? { kind: 'top', id: k + 1 } : slide.pauses ? { kind: showTop ? 'top' : 'reset', id: (k + 1) * 1000 + pauseSeq } : null}
          flash={countFlash ?? pairFlash ?? hintFlash ?? pauseFlash ?? flash}
          marks={slide.point && view.step === 0 && !view.move && !view.gliding ? { piece: slide.point.cells, label: { text: t(slide.point.label) } } : null}
          onAnimationEnd={turned}
        />
        <button className="intro-replay" onClick={restart} aria-label={t('guideReplay')}>↺</button>
      </div>
      {/* 춤 동작 그림 줄: 연습 화면의 버튼과 같은 그림을 늘어놓고 지금 동작만 밝힌다 */}
      {slide.strip && <IntroStrip slide={slide} step={view.step} state={view.state} />}
      <Bubble>
        {counting ? (
          <strong className="move-title intro-count">
            <ColorDots count={counted} colors={counted ? countColors(slide) : undefined} size={18} />
            {Array.from({ length: counted }, (_, i) => t(`introCount${i + 1}` as MessageKey)).join(' ')}
          </strong>
        ) : showTop ? (
          // 움직임 도중 설명하려고 멈춘 동안은 그 말을 말풍선에 보여 주고, 3면 시점으로 돌아오면 이어 갈 말("이제 계속 …")로 바꾼다
          <strong className="move-title">{t(pausing!.text)}</strong>
        ) : goText ? (
          <strong className="move-title">{t(goText)}</strong>
        ) : (
          <strong className="move-title">
            {slide.dots && <ColorDots count={slide.dots} colors={countColors(slide)} size={18} />}
            {t(slide.text)}
          </strong>
        )}
        {showAll && !counting && <small>{t(`${slide.text}All` as MessageKey)}</small>}
        {!counting && !pausing && !goText && !slide.noNote && <small className="course-tip">{t(slide.note ?? (`${slide.text}Note` as MessageKey))}</small>}
        {slide.pairs && <small>{t(`${slide.text}Match` as MessageKey)}</small>}
      </Bubble>
      {/* 둘째 장부터는 앞 장으로 돌아가는 버튼도 함께 */}
      <div className={k > 0 ? 'intro-nav' : undefined}>
        {k > 0 && <button className="btn big" onClick={() => setK(k - 1)}>{t('introPrev')}</button>}
        <button
          className={`btn primary big intro-next${gate.fresh ? ' fresh' : ''}`}
          disabled={!gate.ready}
          style={{ '--fill': gate.progress } as CSSProperties}
          onClick={() => (last ? onDone() : setK(k + 1))}
        >
          {t(last ? doneLabel : 'introNext')}
        </button>
      </div>
    </>
  );
}

// 세는 칸들의 색 (다 맞춘 큐브 기준: 칸 번호의 면 색) — 색 점을 그 조각 색으로 칠한다
function countColors(slide: Slide): Face[] | undefined {
  return slide.count?.map(homeFace);
}
