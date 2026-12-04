// 조각 하나만 스르르 옮기기 (2층 섬 "미끄럼틀" 소개): 조각을 한 축으로 90° 굴려 다른 자리로 보낸다.
// 큐브 회전이 아니라 조각 하나만 움직이므로, 그 축·방향과 옮긴 뒤 모습을 여기서 계산한다
import { FACELETS, type Vec3 } from '../core/faces';

/** 조각 하나를 굴리는 축(x 0, y 1, z 2)과 방향(+1 / -1, 오른손 법칙 90°) */
export interface GlideTurn {
  axis: 0 | 1 | 2;
  sign: 1 | -1;
}

// 벡터를 축 둘레로 90° 돌린다 (sign +1 = 반시계)
export function rotate90(v: Vec3, axis: 0 | 1 | 2, sign: 1 | -1): Vec3 {
  const [x, y, z] = v;
  if (axis === 0) return [x, -sign * z, sign * y];
  if (axis === 1) return [sign * z, y, -sign * x];
  return [-sign * y, sign * x, z];
}

// 두 벡터가 같은지
function same(a: Vec3, b: Vec3): boolean {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
}

// from 칸의 조각을 to 칸의 자리로 보내는 90° 굴리기를 찾는다 (axis를 주면 그 축으로만, 없으면 null)
export function glideTurn(from: number, to: number, only?: 0 | 1 | 2): GlideTurn | null {
  const a = FACELETS[from].pos;
  const b = FACELETS[to].pos;
  for (const axis of only === undefined ? ([0, 1, 2] as const) : [only])
    for (const sign of [1, -1] as const) if (same(rotate90(a, axis, sign), b)) return { axis, sign };
  return null;
}

// 조각을 옮긴 뒤 모습: 조각의 칸 색은 새 자리로 가고, 떠난 자리는 회색(X), 원래 그 자리에 있던 조각은 사라진다
// (axis: 굴리는 축을 정할 때. 꼭짓점은 축에 따라 색 방향이 달라진다)
// from과 to가 같은 조각이면 제자리에서 뒤집는다: 두 색 조각의 두 칸 색을 맞바꾼다 (노란 십자 소개)
export function glideState(state: string, from: number[], to: number[], axis?: 0 | 1 | 2): string {
  if (from.length === 2 && [...from].sort().join() === [...to].sort().join()) {
    const out = [...state];
    [out[from[0]], out[from[1]]] = [state[from[1]], state[from[0]]];
    return out.join('');
  }
  const turn = glideTurn(from[0], to[0], axis);
  if (!turn) return state;
  const out = [...state];
  for (const i of from) out[i] = 'X';
  for (const i of from) {
    const pos = rotate90(FACELETS[i].pos, turn.axis, turn.sign);
    const normal = rotate90(FACELETS[i].normal, turn.axis, turn.sign);
    const j = FACELETS.findIndex((f) => same(f.pos, pos) && same(f.normal, normal));
    if (j >= 0) out[j] = state[i];
  }
  return out.join('');
}

// 두 조각이 서로 자리를 바꾼 뒤 모습: from[i] 칸과 to[i] 칸의 색을 맞바꾼다
export function swapState(state: string, from: number[], to: number[]): string {
  const out = [...state];
  from.forEach((i, k) => {
    out[i] = state[to[k]];
    out[to[k]] = state[i];
  });
  return out.join('');
}

// 여러 조각이 동시에 자리를 옮긴 뒤 모습: from[i] 칸의 색이 to[i] 칸으로 간다 (칸들은 조각 전체를 담고, to는 from을 다시 늘어놓은 것)
export function cycleState(state: string, from: number[], to: number[]): string {
  const out = [...state];
  from.forEach((i, k) => (out[to[k]] = state[i]));
  return out.join('');
}

// 조각 옮기기가 끝난 뒤 모습 (cycle이면 여러 조각 돌려 옮기기, swap이면 두 조각 자리 바꾸기, 아니면 한 조각 굴리기·뒤집기)
export function glideEnd(state: string, glide: { from: number[]; to: number[]; axis?: 0 | 1 | 2; swap?: boolean; cycle?: boolean }): string {
  if (glide.cycle) return cycleState(state, glide.from, glide.to);
  return glide.swap ? swapState(state, glide.from, glide.to) : glideState(state, glide.from, glide.to, glide.axis);
}
