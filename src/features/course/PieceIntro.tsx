// 소개 화면: 장면(introSlides)마다 큐브를 돌려 보이며 설명한다 (조각 친구, 꽃잎 올리기·내리기, 오른손 춤)
import { useEffect, useState } from 'react';
import { SOLVED } from '../../core/faces';
import { applyMove, invertMove, type Move } from '../../core/moves';
import { followCells, homeFace } from '../../course/pieces';
import type { Face } from '../../core/faces';
import { useI18n, type MessageKey } from '../../i18n';
import { Cube3D } from '../../render/Cube3D';
import { useSay } from '../../voice/voice';
import { Bubble } from '../../widgets/Bubble';
import { ColorDots } from '../../widgets/ColorDots';
import { SLIDES, type Slide, type SlideId } from './introSlides';
import { useCounting, usePairFlash } from './useCellFlash';

export type { SlideId };

/** 멈춰서 보여 주는 시간과 회전 시간(ms) */
const STILL_MS = 1300;
const TURN_MS = 1200;
/** 빨리 돌리는 장면(오른손 춤)의 멈춤·회전 시간(ms) */
const FAST_STILL_MS = 250;
const FAST_TURN_MS = 520;
const FAST_LEAD_MS = 150;
/** 같은 종류 조각 전부를 보여 주는 시간, 다 맞춘 칸을 반짝이는 시간(ms) */
const ALL_MS = 2600;
const FINISH_MS = 2000;

interface Props {
  slides: SlideId[];
  onDone: () => void;
  /** 마지막 장 버튼 문구 (없으면 "찾으러 가자!") */
  doneLabel?: MessageKey;
}

// 소개를 한 장씩 보여 주고, 마지막 장에서 "시작하기"로 끝낸다
export function PieceIntro({ slides, onDone, doneLabel = 'introStart' }: Props) {
  const { t } = useI18n();
  const say = useSay();
  const [k, setK] = useState(0);
  const slide: Slide = SLIDES[slides[k]];
  const last = k === slides.length - 1;
  /** 지금 모습, 반짝이는 칸, 돌리는 중인 회전, 한 바퀴(돌리기 → 되돌리기, 또는 돌리기 → 반짝) 중 몇 번째 회전인지 */
  const [view, setView] = useState({ state: slide.base ?? SOLVED, cells: slide.cells, move: null as Move | null, id: 0, step: 0 });
  /** true면 같은 종류 조각 전부를 밝게 보여 주는 중 (그다음 하나만 움직인다) */
  const [showAll, setShowAll] = useState(!!slide.all);
  /** 다 맞췄을 때 반짝이는 칸 (id가 바뀔 때마다 한 번) */
  const [flash, setFlash] = useState<{ cells: number[]; id: number } | null>(null);
  /** 다시 보기를 누른 횟수 (바뀌면 큐브를 새로 그려 뒤집기 장면까지 처음부터 보여 준다) */
  const [replay, setReplay] = useState(0);

  // 지금 장의 애니메이션을 맨 처음 모습으로 되돌린다
  function rewind() {
    setView({ state: slide.base ?? SOLVED, cells: slide.cells, move: null, id: 0, step: 0 });
    setShowAll(!!slide.all);
    setFlash(null);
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

  // 장이 바뀌면 처음 모습으로 돌아간다
  useEffect(() => {
    rewind();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);

  // 색을 다 센 뒤(세기가 없으면 바로) 설명(큰 문장 → 작은 글씨 → 짝 맞추기 말)을 말해 준다
  useEffect(() => {
    if (counting) return;
    say([slide.text, `${slide.text}Note` as MessageKey, ...(slide.pairs ? [`${slide.text}Match` as MessageKey] : [])]);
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
    const n = slide.moves.length;
    if (counting || showAll || !n || view.move) return;
    if (slide.finish && view.step === n) {
      setFlash((f) => ({ cells: slide.finish!, id: (f?.id ?? 0) + 1 }));
      const timer = setTimeout(() => setView({ state: slide.base ?? SOLVED, cells: slide.cells, move: null, id: view.id, step: 0 }), FINISH_MS);
      return () => clearTimeout(timer);
    }
    const move = view.step < n ? slide.moves[view.step] : invertMove(slide.moves[2 * n - 1 - view.step]);
    const timer = setTimeout(() => setView((v) => ({ ...v, move, id: v.id + 1 })), slide.fast ? FAST_STILL_MS : STILL_MS);
    return () => clearTimeout(timer);
  }, [view, slide, showAll, counting]);

  // 회전이 끝나면 돌린 뒤 모습과 옮겨 간 칸으로 바꾼다. 되돌려서 처음 모습이 되면 전부 밝히기부터 다시 반복한다
  function turned() {
    if (!view.move) return;
    const step = slide.finish ? view.step + 1 : (view.step + 1) % (2 * slide.moves.length);
    setView({ state: applyMove(view.state, view.move), cells: followCells(view.cells, view.move), move: null, id: view.id, step });
    if (step === 0 && slide.all) setShowAll(true);
  }

  const finished = !!slide.finish && view.step === slide.moves.length;
  return (
    <>
      <div className="cube-stage">
        <Cube3D
          key={replay}
          state={view.state}
          move={view.move}
          playId={view.id}
          duration={slide.fast ? FAST_TURN_MS : TURN_MS}
          lead={slide.fast ? FAST_LEAD_MS : undefined}
          highlight={counting ? slide.cells : showAll ? slide.all : finished ? slide.finish : view.cells}
          keepHighlight
          bright={slide.bright}
          glow={!slide.fast || !view.move}
          dim={!slide.flip && !slide.vivid}
          sticky={!!slide.flip}
          view={slide.flip ? { kind: 'flip', id: k + 1 } : null}
          flash={countFlash ?? pairFlash ?? flash}
          onAnimationEnd={turned}
        />
        <button className="intro-replay" onClick={restart} aria-label={t('guideReplay')}>↺</button>
      </div>
      <Bubble>
        {counting ? (
          <strong className="move-title intro-count">
            <ColorDots count={counted} colors={counted ? countColors(slide) : undefined} size={18} />
            {Array.from({ length: counted }, (_, i) => t(`introCount${i + 1}` as MessageKey)).join(' ')}
          </strong>
        ) : (
          <strong className="move-title">
            {slide.dots && <ColorDots count={slide.dots} colors={countColors(slide)} size={18} />}
            {t(slide.text)}
          </strong>
        )}
        {showAll && !counting && <small>{t(`${slide.text}All` as MessageKey)}</small>}
        {!counting && <small className="course-tip">{t(`${slide.text}Note` as MessageKey)}</small>}
        {slide.pairs && <small>{t(`${slide.text}Match` as MessageKey)}</small>}
      </Bubble>
      <button className="btn primary big" onClick={() => (last ? onDone() : setK(k + 1))}>
        {t(last ? doneLabel : 'introNext')}
      </button>
    </>
  );
}

// 세는 칸들의 색 (다 맞춘 큐브 기준: 칸 번호의 면 색) — 색 점을 그 조각 색으로 칠한다
function countColors(slide: Slide): Face[] | undefined {
  return slide.count?.map(homeFace);
}
