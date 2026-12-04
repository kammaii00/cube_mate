// 문제를 풀었을 때의 결과: 칭찬, 이번 레벨의 도장 진행, 친구를 구했으면 큰 축하 창(친구 도감, 마지막 섬이면 완주 상장)
import { useEffect, useState } from 'react';
import { ISLANDS } from '../../course/skills';
import { currentLevel, firstOpenLevel, winsNeeded, type WinResult } from '../../course/progress';
import { useI18n, type MessageKey } from '../../i18n';
import { useSay } from '../../voice/voice';
import { Bubble } from '../../widgets/Bubble';
import { Confetti } from '../../widgets/Confetti';
import { ColorDots } from '../../widgets/ColorDots';
import { Friend } from '../../widgets/Friend';
import { StampRow } from '../../widgets/PraiseStamp';
import { CertificateSheet } from '../done/CertificateSheet';
import { FriendBook, savedCount } from './FriendBook';
import { levelName } from './LevelPicker';
import { LevelPicture } from './LevelPicture';

interface Props {
  island: number;
  level: number;
  /** 큐비의 도움(보여 주고 같이 하기)을 받았거나 퀴즈를 한 번에 못 맞혔는지 */
  helped: boolean;
  result: WinResult;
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
export function ResultCard({ island, level, helped, counted, result, review = false, onNext, onMap, onLevels }: Props) {
  const { t } = useI18n();
  const say = useSay();
  const [praise] = useState(() => praiseKey(helped, review));
  const [popup, setPopup] = useState(result.rescued);
  const [cert, setCert] = useState(false);
  const info = ISLANDS[island];
  /** 이번 레벨 성공 횟수 (도장): 퀴즈·화면 연습은 3개, 진짜 큐브는 1개로 통과 */
  const goal = winsNeeded(island, level);
  const wins = Math.min(goal, result.data.wins[island][level]);
  const last = island === ISLANDS.length - 1;
  /** 구한 친구가 몇 색 조각인지 ("두 색 친구야!": 친구 색 개수 = 조각 색 개수) */
  const friendKind = `friendKind${info.friend.colors.length}` as MessageKey;
  /** 다음 버튼이 보낼 곳: 별을 받았으면 별 없는 첫 레벨, 섬을 다 깼으면 다음 섬 (그림을 버튼에 넣는다) */
  const open = result.passed && !result.rescued ? firstOpenLevel(result.data, island) : -1;
  const nextIsland = result.rescued && !last;
  const target = open >= 0 ? { island, level: open } : nextIsland ? { island: island + 1, level: currentLevel(result.data, island + 1) } : null;
  const label: MessageKey = nextIsland ? 'courseNextIsland' : open >= 0 ? 'courseNextLevel' : 'courseNext';

  // 카드가 열리면 칭찬 → (별) → (구출) 순으로 말해 주고, 별을 받았으면 큰 별이 튀어나올 때 반짝 소리를 낸다
  useEffect(() => {
    say([praise, ...(result.rescued ? [`courseRescued${island}`, ...(last ? ['courseGraduate'] : [])] : [])]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const closePopup = () => setPopup(false);

  return (
    <>
      {result.rescued && <Confetti />}
      <Bubble tone="good">
        <strong className="move-title">{t(praise)}</strong>
      </Bubble>
      <div className="star-card">
        <div className="star-card-head">
          <LevelPicture island={island} level={level} scale={0.8} />
          <small>{levelName(island, level, t)}</small>
        </div>
        <div className="star-goal">
          <StampRow count={wins} total={goal} size={60} fresh={counted && !review ? wins - 1 : -1} />
        </div>
      </div>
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
            <FriendBook data={result.data} fresh={island} />
            {last && <button className="btn sky big" onClick={() => setCert(true)}>{t('certOpen')}</button>}
            <button className="btn primary big" onClick={closePopup}>{t('courseOk')}</button>
          </div>
        </div>
      )}
      {cert && <CertificateSheet friends={savedCount(result.data)} onClose={() => setCert(false)} />}
    </>
  );
}
