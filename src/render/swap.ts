// 두 조각이 동시에 서로 자리를 바꾸는 움직임 (옆 색 섬 자리 바꾸기 춤 소개): 큐브 위로 떠올라 두 자리의 가운데를 마주 보며 반 바퀴 돈다.
// 늘 서로 맞은편에 있어 부딪히지 않고, 큐브 시점은 그대로 두어 아이가 보는 앞·오른쪽 방향이 바뀌지 않는다 (왼쪽 조각은 떠오르며 보인다)
import * as THREE from 'three';

/** 조각 하나가 가는 길: 두 자리의 가운데 둘레로 반 바퀴 도는 방향, 조각 자체가 돌아서는 각도 */
export interface CubiePath {
  pivot: THREE.Vector3;
  orbit: number;
  spin: number;
}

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
  cubie.position.copy(home).sub(path.pivot).applyAxisAngle(UP, path.orbit * eased).add(path.pivot);
  const middle = home.clone().sub(path.pivot).applyAxisAngle(UP, path.orbit / 2);
  cubie.position.y += (middle.dot(FRONT_LEFT) > 0 ? OUTER_LIFT : INNER_LIFT) * Math.sin(Math.PI * eased);
  cubie.quaternion.setFromAxisAngle(UP, path.spin * eased);
}
