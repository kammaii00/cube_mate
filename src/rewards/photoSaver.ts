// 휴대폰 앱에서 그림을 공유 창 없이 사진첩에 바로 저장하는 창구 (앱 전용 부품 plugins/photo-saver)
import { Capacitor, registerPlugin } from '@capacitor/core';

/** 저장 결과: 저장됨 / 사진첩 허용 안 함 / 실패 */
export type PhotoSaveResult = 'saved' | 'denied' | 'fail';

const PhotoSaver = registerPlugin<{ save(options: { base64: string; fileName: string }): Promise<void> }>('PhotoSaver');

// 지금 휴대폰 앱으로 실행 중인지 (웹에서는 사진첩에 바로 저장할 수 없다)
export function canSaveToPhotos(): boolean {
  return Capacitor.isNativePlatform();
}

// 캔버스 그림을 사진첩에 저장한다
export async function saveToPhotos(canvas: HTMLCanvasElement, fileName: string): Promise<PhotoSaveResult> {
  try {
    await PhotoSaver.save({ base64: canvas.toDataURL('image/png').split(',')[1], fileName });
    return 'saved';
  } catch (e) {
    return (e as { code?: string }).code === 'DENIED' ? 'denied' : 'fail';
  }
}
