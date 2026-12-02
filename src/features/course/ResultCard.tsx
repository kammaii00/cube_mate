// 문제를 풀었을 때의 결과: 칭찬, 이번 레벨의 별 진행, 별을 받았거나 친구를 구했으면 큰 축하 창(스티커판·큐비 변신)
import { useEffect, useState } from 'react';
import { STAR_SOUND_DELAY, playStarWin } from '../../voice/sfx';
import { WINS_PER_LEVEL, ISLANDS, isQuick } from '../../course/skills';
import { currentLevel, firstOpenLevel, levelStar, type WinResult } from '../../course/progress';
import { useI18n, type MessageKey } from '../../i18n';
import type { SolveReward } from '../../rewards/store';
import { boardsDone } from '../../rewards/store';
import { useSay } from '../../voice/voice';
import { Bubble } from '../../widgets/Bubble';
import { Confetti } from '../../widgets/Confetti';
import { ColorDots } from '../../widgets/ColorDots';
import { Friend } from '../../widgets/Friend';
import { StampRow } from '../../widgets/PraiseStamp';
import { StarIcon } from '../../widgets/StarIcon';
import { outfitFor } from '../../widgets/outfits';
import { StickerBoard } from '../done/StickerBoard';
import { TransformPopup } from '../done/TransformPopup';
import { levelName } from './LevelPicker';
import { LevelPicture } from './LevelPicture';

interface Props {
  island: number;
  level: number;
  /** 큐비의 도움(보여 주고 같이 하기)을 받았거나 퀴즈를 한 번에 못 맞혔는지 */
  helped: boolean;
  result: WinResult;
  /** 친구를 구해서 받은 스티커 (구하지 않았으면 null) */
  sticker: SolveReward | null;
  /** 이번 성공이 도장 하나로 셌는지 (도움 없이 했거나 같이 해 보기 레벨) */
  counted: boolean;
  /** 별을 받은 레벨 복습 한 판(3문제)을 끝냈으면 true */
  review?: boolean;
  onNext: () => void;
  onMap: () => void;
  /** 레벨 고르기로 (복습 끝났을 때만 보인다) */
  onLevels?: () => void;
}

// 칭찬 문구를 고른다 (복습 끝이면 복습 칭찬, 도움을 받았으면 다음엔 혼자 해 보자고)
function praiseKey(helped: boolean, review: boolean): MessageKey {
  if (review) return 'courseReviewDone';
  if (helped) return 'courseGoodHint';
  return (['courseGood1', 'courseGood2', 'courseGood3'] as const)[Math.floor(Math.random() * 3)];
}

// 결과 카드와 (필요하면) 친구 구출 창을 그린다
export function ResultCard({ island, level, helped, counted, result, sticker, review = false, onNext, onMap, onLevels }: Props) {
  const { t } = useI18n();
  const say = useSay();
  const [praise] = useState(() => praiseKey(helped, review));
  const [popup, setPopup] = useState(result.rescued);
  const [transform, setTransform] = useState(false);
  const info = ISLANDS[island];
  /** 섬의 레벨(단계)마다 별을 받았는지, 이번 레벨 성공 횟수와 별까지 남은 횟수 */
  const stars = info.levels.map((_, k) => levelStar(result.data, island, k));
  /** 진짜 큐브 레벨은 한 번 통과하면 끝 (별은 나중에 혼자 판에서): 도장 하나만 보여 준다 */
  const quick = isQuick(info, level);
  const goal = quick ? WINS_PER_LEVEL : 1;
  const wins = Math.min(goal, result.data.wins[island][level]);
  const left = goal - wins;
  /** 별 소식: 방금 받았으면 "별을 받았어!", 아직이면 "한 번만 더 하면 별!" 같은 남은 횟수 (복습·진짜 큐브 레벨은 없음) */
  const starNews: MessageKey | null = result.star ? 'courseStar' : review || !left || !quick ? null : (`courseLeft${left}` as MessageKey);
  const last = island === ISLANDS.length - 1;
  /** 구한 친구가 몇 색 조각인지 ("두 색 친구야!": 친구 색 개수 = 조각 색 개수) */
  const friendKind = `friendKind${info.friend.colors.length}` as MessageKey;
  /** 다음 버튼이 보낼 곳: 별을 받았으면 별 없는 첫 레벨, 섬을 다 깼으면 다음 섬 (그림을 버튼에 넣는다) */
  const open = (result.star || result.passed) && !result.rescued ? firstOpenLevel(result.data, island) : -1;
  const nextIsland = result.rescued && !last;
  const target = open >= 0 ? { island, level: open } : nextIsland ? { island: island + 1, level: currentLevel(result.data, island + 1) } : null;
  const label: MessageKey = nextIsland ? 'courseNextIsland' : open >= 0 ? 'courseNextLevel' : 'courseNext';

  // 카드가 열리면 칭찬 → (별) → (구출) 순으로 말해 주고, 별을 받았으면 큰 별이 튀어나올 때 반짝 소리를 낸다
  useEffect(() => {
    say([praise, ...(starNews ? [starNews] : []), ...(result.rescued ? [`courseRescued${island}`, friendKind] : [])]);
    if (!result.star) return;
    const timer = setTimeout(playStarWin, STAR_SOUND_DELAY);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 구출 창을 닫을 때: 스티커판을 다 채웠으면 큐비 변신 창을 이어서 띄운다
  function closePopup() {
    setPopup(false);
    if (sticker?.transformed) setTransform(true);
  }
  const outfit = sticker ? outfitFor(boardsDone(sticker.solves)) : null;

  return (
    <>
      {(result.star || result.rescued) && <Confetti />}
      <Bubble tone="good">
        <strong className="move-title">{t(praise)}</strong>
      </Bubble>
      <div className="star-card">
        <div className="star-card-head">
          <LevelPicture island={island} level={level} scale={0.8} />
          <small>{levelName(island, level, t)}</small>
        </div>
        {result.star ? (
          <>
            <div className="big-star"><StarIcon filled size={118} /></div>
            <div className="won-stamps"><StampRow count={WINS_PER_LEVEL} total={WINS_PER_LEVEL} size={44} fresh={WINS_PER_LEVEL - 1} /></div>
          </>
        ) : (
          <div className="star-goal">
            <StampRow count={wins} total={goal} size={60} fresh={counted && !review ? wins - 1 : -1} />
            {quick && <span className="arrow">➜</span>}
            {quick && <StarIcon filled={wins >= WINS_PER_LEVEL} size={58} />}
          </div>
        )}
        {starNews && <strong>{t(starNews)}</strong>}
      </div>
      {result.star && (
        <div className="result-stars" aria-label={`${stars.filter(Boolean).length}/${stars.length}`}>
          <small>{t(`island${island}Name` as MessageKey)}</small>
          <span>{stars.map((on, k) => <span key={k} className={k === level ? 'new' : ''}><StarIcon filled={on} size={32} /></span>)}</span>
        </div>
      )}
      {!(result.rescued && last) && (
        <button className={`btn primary big${target ? ' next-btn' : ''}`} onClick={onNext}>
          {target && <LevelPicture island={target.island} level={target.level} scale={0.62} />}
          {t(label)}
        </button>
      )}
      {review && onLevels && <button className="btn big" onClick={onLevels}>{t('courseOtherLevel')}</button>}
      <button className="btn big" onClick={onMap}>{t('courseMap')}</button>
      {popup && (
        <div className="reward-overlay" role="dialog" aria-modal="true" onClick={closePopup}>
          <div className="reward-card" onClick={(e) => e.stopPropagation()}>
            <h2>{t(`courseRescued${island}` as MessageKey)}</h2>
            <div className="rescue-friend"><Friend shape={info.friend.shape} colors={info.friend.colors} look="free" size={120} /></div>
            <p className="friend-kind"><ColorDots count={info.friend.colors.length} colors={info.friend.colors} size={16} /> {t(friendKind)}</p>
            <p className="hint">{t(last ? 'courseGraduate' : 'courseRescuedText')}</p>
            {sticker && <StickerBoard onBoard={sticker.onBoard} />}
            <button className="btn primary big" onClick={closePopup}>{t('courseOk')}</button>
          </div>
        </div>
      )}
      {transform && outfit && <TransformPopup outfit={outfit} onClose={() => setTransform(false)} />}
    </>
  );
}
