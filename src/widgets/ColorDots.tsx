// 색 점: 조각 이름 옆에 색 개수만큼 동그라미를 그려, 글을 몰라도 '두 색 조각'·'세 색 조각'을 알 수 있게 한다
import { FACE_COLORS, type Face } from '../core/faces';

/** 조각 색을 모를 때 쓰는 기본 색 (빨강·초록·파랑: 흰 바탕에서도 잘 보인다) */
const DEFAULT: Face[] = ['R', 'F', 'B'];

interface Props {
  /** 점 개수 (한 색 1, 두 색 2, 세 색 3) */
  count: number;
  /** 점 색 (없으면 기본 색) */
  colors?: Face[];
  size?: number;
}

// 색 점을 한 줄로 그린다
export function ColorDots({ count, colors = DEFAULT, size = 14 }: Props) {
  return (
    <span className="color-dots" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} style={{ width: size, height: size, background: FACE_COLORS[colors[i] ?? DEFAULT[i]] }} />
      ))}
    </span>
  );
}
