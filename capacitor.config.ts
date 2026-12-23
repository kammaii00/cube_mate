// 출시판을 아이폰·안드로이드 앱으로 감싸는 설정 (Capacitor).
// npm run build:app 으로 만든 dist-app 폴더를 앱 안에 통째로 넣는다 (인터넷 주소를 부르지 않음).
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // 스토어에 한 번 올리면 바꿀 수 없는 앱 ID (정우 확정 2026-12-08)
  appId: 'com.podokorean.cube',
  appName: 'My First Cube',
  webDir: 'dist-app',
  plugins: {
    // 상태 표시줄 글자는 늘 어두운 색 (앱 바탕이 밝은 하늘색이라, 다크 모드에서도 시계가 보이게)
    SystemBars: {
      style: 'LIGHT',
    },
    SplashScreen: {
      launchShowDuration: 800,
      backgroundColor: '#d9f0ff',
      showSpinner: false,
    },
  },
};

export default config;
