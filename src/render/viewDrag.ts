// 손가락(마우스)과 버튼으로 큐브를 보는 방향 관리. 끌기는 늘 화면 기준: 위로 끌면 위로, 옆으로 끌면 옆으로 돈다
import * as THREE from 'three';

/** 끈 거리 1px당 도는 각도 */
const SPEED = 0.012;
/** 손을 떼면 돌아오는 화면에서 위아래로 기울일 수 있는 한계 */
const TILT_LIMIT = 1.4;
const UP = new THREE.Vector3(0, 1, 0);
const SIDE = new THREE.Vector3(1, 0, 0);
const HOME = new THREE.Quaternion();

export type ViewKind = 'side' | 'flip' | 'top' | 'reset';

export class ViewDrag {
  /** 지금 큐브가 돌아가 있는 방향 */
  readonly turn = new THREE.Quaternion();
  active = false;
  private x = 0;
  private y = 0;
  /** 위아래로 기울인 양 (sticky가 아닐 때 한계 확인용) */
  private tilt = 0;
  /** true면 끌어서 돌린 방향을 손을 떼도 그대로 둔다 */
  private sticky = false;
  /** 손을 떼면 돌아갈 고정 방향 (윗면 보기·처음 모양, 아니면 null) */
  private fixed: THREE.Quaternion | null = null;
  /** 부드럽게 따라갈 목표 방향 (sticky일 때) */
  private readonly goal = new THREE.Quaternion();
  private readonly topView: THREE.Quaternion;
  /** 화면의 오른쪽 방향 (위아래 끌기의 회전축) */
  private readonly screenRight: THREE.Vector3;

  // 카메라가 큐브를 보는 방향으로 화면 기준 회전축과 윗면 보기 방향을 정한다
  constructor(viewDirection: THREE.Vector3) {
    const v = viewDirection.clone().normalize();
    this.screenRight = new THREE.Vector3().crossVectors(UP, v).normalize();
    // 윗면이 카메라를 똑바로 보고 앞면이 화면 아래쪽에 오는 방향
    this.topView = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.acos(v.y), Math.atan2(v.x, v.z), 0, 'YXZ'));
  }

  // 끌기 시작
  start(x: number, y: number): void {
    this.active = true;
    this.x = x;
    this.y = y;
  }

  // 끄는 중: 움직인 만큼 화면의 세로축·가로축 둘레로 돌리고, 움직인 거리를 돌려준다
  move(x: number, y: number): number {
    if (!this.active) return 0;
    const dx = x - this.x;
    const dy = y - this.y;
    this.x = x;
    this.y = y;
    let pitch = dy * SPEED;
    if (!this.sticky) pitch = THREE.MathUtils.clamp(this.tilt + pitch, -TILT_LIMIT, TILT_LIMIT) - this.tilt;
    this.tilt += pitch;
    this.turn.premultiply(new THREE.Quaternion().setFromAxisAngle(UP, dx * SPEED));
    this.turn.premultiply(new THREE.Quaternion().setFromAxisAngle(this.screenRight, pitch));
    return Math.abs(dx) + Math.abs(dy);
  }

  // 끌기 끝: 고정 보기면 그 방향으로 돌아가고, 아니면 끈 방향을 목표로 삼는다
  end(): void {
    this.active = false;
    this.goal.copy(this.fixed ?? this.turn);
  }

  // 끌어서 돌린 방향을 그대로 둘지 정한다 (끄면 처음 방향으로 돌아간다)
  setSticky(on: boolean): void {
    this.sticky = on;
    if (!on) {
      this.goal.identity();
      this.fixed = null;
    }
  }

  // 버튼으로 보는 방향 바꾸기: 옆으로 90°, 위아래 뒤집기, 윗면 보기, 처음 방향
  look(kind: ViewKind): void {
    this.fixed = kind === 'top' ? this.topView : kind === 'reset' ? HOME : null;
    if (this.fixed) this.goal.copy(this.fixed);
    else if (kind === 'side') this.goal.premultiply(new THREE.Quaternion().setFromAxisAngle(UP, Math.PI / 2));
    else this.flip();
  }

  // 좌우로 돌아간 정도는 두고, 똑바로면 뒤집고 뒤집혔거나 기울었으면 똑바로 세운다
  private flip(): void {
    const upright = UP.clone().applyQuaternion(this.goal).y > Math.cos(1);
    const side = SIDE.clone().applyQuaternion(this.goal);
    this.goal.setFromAxisAngle(UP, Math.atan2(-side.z, side.x));
    if (upright) this.goal.multiply(new THREE.Quaternion().setFromAxisAngle(SIDE, Math.PI));
  }

  // 매 프레임: 손을 뗀 상태면 목표(sticky) 또는 처음 방향으로 부드럽게 돌아간다
  update(): void {
    if (this.active) return;
    if (this.sticky) {
      this.turn.slerp(this.goal, 0.18);
      return;
    }
    this.tilt *= 0.86;
    this.turn.slerp(HOME, 0.14);
    if (this.turn.angleTo(HOME) < 0.003) {
      this.turn.identity();
      this.tilt = 0;
    }
  }

  // 윗면 보기로 고정해 둔 상태인지
  onTop(): boolean {
    return this.fixed === this.topView;
  }

  // 처음 방향에서 거의 안 돌아가 있는지
  atHome(): boolean {
    return this.turn.angleTo(HOME) < 0.06;
  }
}
