// 코스 완주 인증서: 마지막 섬 친구를 구하면 구한 친구들이 모두 모인 인증서를 보여 준다
import { ISLANDS } from '../../course/skills';
import { useI18n } from '../../i18n';
import { Friend } from '../../widgets/Friend';

// 제목, 칭찬, 친구들, 오늘 날짜
export function Certificate() {
  const { t } = useI18n();
  return (
    <div className="certificate">
      <strong>🏆 {t('certTitle')}</strong>
      <p>{t('courseGraduate')}</p>
      <div className="cert-friends">
        {ISLANDS.map((i) => <Friend key={i.id} shape={i.friend.shape} colors={i.friend.colors} look="free" size={34} />)}
      </div>
      <small>{new Date().toLocaleDateString()}</small>
    </div>
  );
}
