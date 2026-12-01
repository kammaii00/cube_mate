// 노란 모양 그림 줄 (노란 십자 섬 소개): 점 → 꺾인 모양 → 막대 → 십자 네 모양을 작은 윗면 그림으로 늘어놓고, 지금 큐브의 모양을 밝힌다
import { FACE_COLORS } from '../../core/faces';
import { YSHAPES, yellowShape, type YShape } from '../../course/ycross';
import { useI18n, type MessageKey } from '../../i18n';

/** 모양마다 노란 칸 (윗면 3×3 칸 번호, 꺾인 모양은 뒤·왼쪽, 막대는 가로) */
const CELLS: Record<YShape, number[]> = { dot: [4], l: [1, 3, 4], line: [3, 4, 5], cross: [1, 3, 4, 5, 7] };
/** 모양 이름 문구 */
const NAMES: Record<YShape, MessageKey> = { dot: 'yshapeDot', l: 'yshapeL', line: 'yshapeLine', cross: 'yshapeCross' };
/** 십자 자리가 아닌 귀퉁이 칸 (아직 신경 쓰지 않는 칸) */
const CORNERS = [0, 2, 6, 8];

// 작은 윗면 그림 하나 (노란 칸은 노랑, 십자 자리는 회색, 귀퉁이는 옅게)
function MiniFace({ shape }: { shape: YShape }) {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
      <rect x="0" y="0" width="34" height="34" rx="6" fill="#1b2440" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={2 + (i % 3) * 10.5} y={2 + Math.floor(i / 3) * 10.5} width="9" height="9" rx="2"
          fill={CELLS[shape].includes(i) ? FACE_COLORS.D : CORNERS.includes(i) ? '#4b5468' : '#9aa3b5'} />
      ))}
    </svg>
  );
}

// 네 모양을 화살표로 이어 그리고, 지금 큐브(state)의 모양만 밝게 한다
export function YShapeRow({ state }: { state: string }) {
  const { t } = useI18n();
  const now = yellowShape(state);
  return (
    <div className="yshape-row">
      {YSHAPES.map((shape, i) => (
        <span key={shape} className="yshape-wrap">
          {i > 0 && <span className="yshape-arrow">🥪➜</span>}
          <span className={`yshape${shape === now ? ' now' : ''}`}>
            <MiniFace shape={shape} />
            <small>{t(NAMES[shape])}</small>
          </span>
        </span>
      ))}
    </div>
  );
}
