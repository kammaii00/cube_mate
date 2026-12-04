// 큐브 끌어 돌리기: 얼마나 돌아가 있어도 위로 끌면 화면에서 위로, 옆으로 끌면 옆으로 도는지 확인
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { ViewDrag } from '../src/render/viewDrag';

const VIEW = new THREE.Vector3(0.62, 0.55, 0.9).normalize();
const RIGHT = new THREE.Vector3(0, 1, 0).cross(VIEW).normalize();
const SCREEN_UP = VIEW.clone().cross(RIGHT).normalize();

// 화면 가운데에 보이는 점이 (dx, dy)만큼 끌었을 때 화면에서 움직인 방향
function moved(drag: ViewDrag, dx: number, dy: number) {
  const point = VIEW.clone().applyQuaternion(drag.turn.clone().invert());
  drag.start(0, 0);
  drag.move(dx, dy);
  const step = point.applyQuaternion(drag.turn).sub(VIEW);
  drag.end();
  return { right: step.dot(RIGHT), up: step.dot(SCREEN_UP) };
}

describe('큐브 끌어 돌리기', () => {
  it('옆으로 아무리 돌려 둬도 위로 끌면 위로만 움직인다', () => {
    for (let dx = -600; dx <= 600; dx += 50) {
      const drag = new ViewDrag(VIEW);
      drag.setSticky(true);
      drag.start(0, 0);
      drag.move(dx, 0);
      drag.end();
      const step = moved(drag, 0, -1);
      expect(step.up).toBeGreaterThan(0.01);
      expect(Math.abs(step.right)).toBeLessThan(0.001);
    }
  });

  it('뒤집어 둬도 오른쪽으로 끌면 오른쪽으로 움직인다', () => {
    const drag = new ViewDrag(VIEW);
    drag.setSticky(true);
    drag.start(0, 0);
    drag.move(0, -260);
    drag.end();
    expect(moved(drag, 1, 0).right).toBeGreaterThan(0.005);
  });

  it('손을 떼면 돌아오는 화면은 처음 방향으로 돌아온다', () => {
    const drag = new ViewDrag(VIEW);
    drag.start(0, 0);
    drag.move(200, -500);
    drag.end();
    for (let i = 0; i < 100; i++) drag.update();
    expect(drag.atHome()).toBe(true);
  });
});
