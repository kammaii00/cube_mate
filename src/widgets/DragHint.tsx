// 큐브 위에 손가락이 옆으로 쓱 미는 그림을 띄워 "끌어서 돌릴 수 있어"를 알려 준다. 이 기기에서 한 번 끌어 보면 다시 나오지 않는다
import { useRef, useState, type PointerEvent, type ReactNode } from 'react';

/** 한 번이라도 큐브를 끌어 봤는지 기억하는 열쇠 */
const KEY = 'cube-mate-dragged';
/** 누른 채 이만큼(px) 움직이면 끌었다고 본다 (CubeScene의 칸 누르기 기준과 같다) */
const MOVED = 8;

// 이 기기에서 큐브를 끌어 본 적이 있는지 읽는다
function draggedBefore(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

// 끌어 봤다고 기억해 둔다 (저장이 막혀도 이번 화면에서는 숨긴다)
function rememberDragged(): void {
  try {
    localStorage.setItem(KEY, '1');
  } catch {
    /* 저장 못 해도 괜찮다 */
  }
}

interface Props {
  children: ReactNode;
  /** false면 손가락 그림을 잠시 숨긴다 (예: 맞힌 뒤) */
  show?: boolean;
}

// 큐브를 감싸고, 아이가 끌어 보기 전까지 손가락 그림을 위에 띄운다
export function DragHint({ children, show = true }: Props) {
  const [dragged, setDragged] = useState(draggedBefore);
  const start = useRef<{ x: number; y: number } | null>(null);

  // 누른 자리를 기억한다
  function down(e: PointerEvent) {
    start.current = { x: e.clientX, y: e.clientY };
  }

  // 누른 채 충분히 움직이면 끌었다고 보고 그림을 치운다
  function move(e: PointerEvent) {
    const s = start.current;
    if (dragged || !s || Math.abs(e.clientX - s.x) + Math.abs(e.clientY - s.y) < MOVED) return;
    rememberDragged();
    setDragged(true);
  }

  // 손을 떼면 누른 자리를 잊는다
  function up() {
    start.current = null;
  }

  return (
    <div className="drag-hint-area" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {children}
      {!dragged && show && (
        <span className="drag-hint" aria-hidden="true">
          {/* 큐브를 옆으로 돌린다는 뜻의 양쪽 화살표 (손가락이 이 길을 따라 민다) */}
          <svg className="drag-hint-arc" viewBox="0 0 200 60">
            <path className="ink" d="M20 22 Q100 52 180 22" />
            <polygon points="7,17 24,12 16,32" />
            <polygon points="193,17 184,32 176,12" />
            <path className="line" d="M20 22 Q100 52 180 22" />
          </svg>
          <span className="drag-hint-finger">
            <i className="drag-hint-dot" />
            <span className="drag-hint-hand">👆</span>
          </span>
        </span>
      )}
    </div>
  );
}
