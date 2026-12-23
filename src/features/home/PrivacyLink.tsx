// 홈 맨 아래 "개인정보처리방침": 누르면 앱에 들어 있는 문서(public/privacy.html)를 앱 안 창으로 보여 준다
// 바깥 브라우저로 나가지 않아서 인터넷 없이도 열리고, 어른 확인도 필요 없다. 앱 언어를 주소로 알려 주면 문서가 그 언어를 위에 보여 준다
import { useState } from 'react';
import { useI18n } from '../../i18n';

// 개인정보처리방침 글자 버튼과 문서 창을 그린다
export function PrivacyLink() {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button className="privacy-link" onClick={() => setOpen(true)}>{t('privacyPolicy')}</button>
      {open && (
        <div className="gate-overlay" role="dialog" aria-modal="true" aria-label={t('privacyPolicy')}>
          <div className="gate-card privacy-card">
            <strong>{t('privacyPolicy')}</strong>
            <iframe src={`/privacy.html?lang=${lang}`} title={t('privacyPolicy')} />
            <button className="btn primary" onClick={() => setOpen(false)}>{t('feedbackClose')}</button>
          </div>
        </div>
      )}
    </>
  );
}
