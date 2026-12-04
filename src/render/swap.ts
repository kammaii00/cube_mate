// 조각들이 동시에 자리를 옮기는 움직임: 두 조각 자리 바꾸기(옆 색 섬 소개)와 세 조각 빙글 옮기기(세 색 조각 섬 소개).
// 두 조각 자리 바꾸기: 큐브 위로 떠올라 두 자리의 가운데를 마주 보며 반 바퀴 돈다.
// 늘 서로 맞은편에 있어 부딪히지 않고, 큐브 시점은 그대로 두어 아이가 보는 앞·오른쪽 방향이 바뀌지 않는다 (왼쪽 조각은 떠오르며 보인다)
import * as THREE from 'three';

/** 조각 하나가 가는 길: 두 자리의 가운데 둘레로 반 바퀴 도는 방향, 조각 자체가 돌아서는 각도 */
export type CubiePath = { pivot: THREE.Vector3; orbit: number; spin: number } | { to: THREE.Vector3; turn: THREE.Quaternion };

/** 여러 조각이 동시에 옮겨 갈 때 위로 떠오르는 높이 */
const CYCLE_LIFT = 1.4;

/** 큐브 위로 떠오르는 높이: 앞·왼쪽 모서리 쪽 길은 낮게, 가운데 쪽 길은 높게 해서 두 조각이 겹쳐 보이지 않게 */
const OUTER_LIFT = 0.9;
const INNER_LIFT = 1.8;
const FRONT_LEFT = new THREE.Vector3(-1, 0, 1);
const UP = new THREE.Vector3(0, 1, 0);

// 윗면 두 조각(a, b 제자리 위치)이 서로의 자리로 가는 길을 만든다. angle은 a가 b 자리의 방향으로 돌아서는 각도
export function swapPaths(a: THREE.Vector3, b: THREE.Vector3, angle: number): [CubiePath, CubiePath] {
  const pivot = a.clone().add(b).multiplyScalar(0.5);
  const orbit = Math.sign(angle) * Math.PI;
  return [
    { pivot, orbit, spin: angle },
    { pivot, orbit, spin: -angle },
  ];
}

// 조각을 길의 eased(0~1) 지점에 놓는다
export function placeSwapped(cubie: THREE.Group, home: THREE.Vector3, path: CubiePath, eased: number): void {
  // 여러 조각 옮기기: 새 자리로 곧장 날아가며 그 자리의 방향으로 돌아선다
  if ('to' in path) {
    cubie.position.copy(home).lerp(path.to, eased);
    cubie.position.y += CYCLE_LIFT * Math.sin(Math.PI * eased);
    cubie.quaternion.identity().slerp(path.turn, eased);
    return;
  }
  cubie.position.copy(home).sub(path.pivot).applyAxisAngle(UP, path.orbit * eased).add(path.pivot);
  const middle = home.clone().sub(path.pivot).applyAxisAngle(UP, path.orbit / 2);
  cubie.position.y += (middle.dot(FRONT_LEFT) > 0 ? OUTER_LIFT : INNER_LIFT) * Math.sin(Math.PI * eased);
  cubie.quaternion.setFromAxisAngle(UP, path.spin * eased);
}

// 조각들이 새 자리로 가는 길: moves는 조각마다 [처음 자리, 갈 자리, 처음 칸 방향 3개, 갈 칸 방향 3개]
export function cyclePath(to: THREE.Vector3, before: THREE.Vector3[], after: THREE.Vector3[]): CubiePath {
  const basis = (v: THREE.Vector3[]) => new THREE.Matrix4().makeBasis(v[0], v[1], v[2]);
  const rotation = basis(after).multiply(basis(before).transpose());
  return { to, turn: new THREE.Quaternion().setFromRotationMatrix(rotation) };
}
