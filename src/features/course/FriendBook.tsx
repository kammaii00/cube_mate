// 친구 도감: 섬마다 구한 친구가 한 칸씩 채워지고, 다 채우면 완주 상장을 받는다 (칸 수 = 섬 수)
import { islandDone, type CourseData } from '../../course/progress';
import { COURSE_ISLAND_COUNT, ISLANDS } from '../../course/skills';
import { useI18n } from '../../i18n';
import { Friend } from '../../widgets/Friend';

interface Props {
  data: CourseData;
  /** 방금 구한 친구의 섬 번호 (그 칸만 톡 튀어나오며 붙는다) */
  fresh?: number;
}

// 구한 친구 수를 센다 (섬을 다 깬 기록 그대로라 같은 섬을 다시 해도 늘지 않는다)
export function savedCount(data: CourseData): number {
  return ISLANDS.slice(0, COURSE_ISLAND_COUNT).filter((i) => islandDone(data, i.id)).length;
}

// 도감 칸을 그린다: 구한 친구는 얼굴, 아직이면 점선 칸에 섬 번호
export function FriendBook({ data, fresh }: Props) {
  const { t } = useI18n();
  const left = COURSE_ISLAND_COUNT - savedCount(data);
  return (
    <section className="sticker-board friend-book" aria-label={t('bookTitle')}>
      <b>{t('bookTitle')}</b>
      <div className="sticker-grid">
        {ISLANDS.slice(0, COURSE_ISLAND_COUNT).map((i, k) =>
          islandDone(data, i.id) ? (
            <span key={i.id} className={`sticker got${k === fresh ? ' new' : ''}`}>
              <Friend shape={i.friend.shape} colors={i.friend.colors} look="free" size={38} />
            </span>
          ) : (
            <span key={i.id} className="sticker empty" aria-hidden="true">{k + 1}</span>
          ),
        )}
      </div>
      <small>{left > 0 ? t('bookLeft', { n: left }) : t('bookFull')}</small>
    </section>
  );
}
