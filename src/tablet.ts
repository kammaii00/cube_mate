// 태블릿 화면 맞추기: 화면은 휴대폰 폭(약 500px)에 맞춰 만들어져 있어서 아이패드·태블릿에서는 작게 보인다.
// 짧은 쪽이 700px 이상인 기기면 viewport 폭을 줄여, 브라우저가 화면 전체를 크게(최대 1.6배) 그리게 한다.
// (터치·끌기 좌표는 브라우저가 알아서 맞춰 주므로 3D 큐브 조작도 그대로 된다. 컴퓨터 브라우저는 이 설정을 무시한다)

const TABLET_SHORT_SIDE = 700;
const DESIGN_WIDTH = 540;
const MAX_SCALE = 1.6;
/** 가로로 눕히면 세로 길이가 이만큼은 남도록 덜 키운다 */
const LANDSCAPE_HEIGHT = 760;

// 지금 방향의 화면 크기에 맞춰 viewport 폭을 정한다
function fitViewport(meta: HTMLMetaElement) {
  const { width, height } = window.screen;
  const short = Math.min(width, height);
  if (short < TABLET_SHORT_SIDE) return;
  const landscape = window.matchMedia('(orientation: landscape)').matches;
  const across = landscape ? Math.max(width, height) : short;
  const scale = Math.max(1, Math.min(MAX_SCALE, short / (landscape ? LANDSCAPE_HEIGHT : DESIGN_WIDTH)));
  meta.content = `width=${Math.round(across / scale)}, viewport-fit=cover`;
}

// 앱이 시작될 때 한 번 맞추고, 기기를 돌릴 때마다 다시 맞춘다
export function setupTabletViewport(): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
  if (!meta) return;
  fitViewport(meta);
  window.matchMedia('(orientation: landscape)').addEventListener('change', () => fitViewport(meta));
}
