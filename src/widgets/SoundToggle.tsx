// 큐비 목소리 켜기/끄기 버튼: 제목줄 오른쪽 위(홈은 오른쪽 위 구석)에 두는 동그란 🔊/🔇 버튼
import { useI18n } from '../i18n';
import { setVoiceMuted, useVoiceMuted } from '../voice/voice';

// 누를 때마다 큐비 목소리를 끄고 켠다 (효과음은 그대로)
export function SoundToggle() {
  const { t } = useI18n();
  const muted = useVoiceMuted();
  const label = t(muted ? 'voiceOn' : 'voiceOff');
  return (
    <button className={`sound-toggle${muted ? ' off' : ''}`} onClick={() => setVoiceMuted(!muted)} aria-label={label} aria-pressed={muted} title={label}>
      {muted ? '🔇' : '🔊'}
    </button>
  );
}
