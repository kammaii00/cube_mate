// 앱 시작점: 화면을 페이지에 붙인다
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { IS_APP_EDITION } from './edition';
import { I18nProvider } from './i18n';
import { setupTabletViewport } from './tablet';
import { setupVoiceBackground } from './voice/voice';
// 글꼴은 앱 안에 넣어 둔다 (인터넷 없이도 되고, 구글 등 바깥 서버에 요청하지 않게)
import '@fontsource/jua/400.css';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/800.css';
import './styles.css';

// 출시판을 휴대폰 앱으로 실행하면 앱스토어·구글 플레이 결제를 연결한다 (무료판에는 결제 코드를 아예 넣지 않는다)
if (IS_APP_EDITION) import('./paid/nativeStore').then((m) => m.setupNativeStore());

setupTabletViewport();
setupVoiceBackground();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>,
);
