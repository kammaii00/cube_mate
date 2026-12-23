// 상장 창: 아이 이름을 받아 상장 그림을 만들고, 사진으로 저장할 수 있게 한다
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useI18n, type MessageKey, type Translate } from '../../i18n';
import { drawCertificate, saveCertificate } from '../../rewards/certificate';
import { loadRewards, saveName } from '../../rewards/store';

/** 저장 결과마다 버튼 아래에 보여줄 말 */
const NOTE: Record<string, MessageKey> = { saved: 'certSaved', denied: 'certDenied', fail: 'certFail' };

interface Props {
  /** 몇 번째 완성인지 (빨리 맞추기 상장에 적는다) */
  solves?: number;
  /** 큐브 배우기 섬 완주 상장이면 구한 친구 수 (있으면 완주 상장 문구로 그린다) */
  friends?: number;
  onClose: () => void;
}

// 상장 종류에 맞는 문구(본문 세 줄·아래 줄·파일 이름)를 고른다
function certLines(t: Translate, solves: number, friends?: number) {
  if (friends !== undefined)
    return { body: [t('courseCertBody1', { n: friends }), t('courseCertBody2', { n: friends }), t('certBody3')], count: t('courseCertCount'), file: t('courseCertFile') };
  return { body: [t('certBody1'), t('certBody2'), t('certBody3')], count: t('certCount', { n: solves }), file: t('certFile') };
}

// 이름 입력 → 상장 미리보기 → 저장 순서로 보여준다. 미리보기에서는 상장 속 이름을 눌러 바로 고친다
export function CertificateSheet({ solves = 0, friends, onClose }: Props) {
  const { t, lang } = useI18n();
  /** 상장에 적힌(저장된) 이름과, 지금 입력 중인 이름 */
  const [name, setName] = useState(() => loadRewards().name.trim());
  const [draft, setDraft] = useState(name);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  /** 마지막 저장 결과 (아직 저장 안 했으면 빈 글자) */
  const [result, setResult] = useState('');
  const [saving, setSaving] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);
  const lines = certLines(t, solves, friends);
  const preview = useMemo(() => canvas?.toDataURL('image/png'), [canvas]);

  // 이 이름으로 상장 그림을 그린다
  function draw(who: string) {
    const date = new Date().toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    return drawCertificate({
      title: t('certTitle'),
      name: t('certNameLine', { name: who }),
      body: lines.body,
      count: lines.count,
      date,
      from: t('certFrom'),
      footer: t('certFooter'),
    });
  }

  // 입력한 이름을 저장하고 상장을 다시 그린다 (비워 두면 원래 이름으로 되돌린다)
  async function applyName() {
    const next = draft.trim() || name;
    if (!next) return;
    setDraft(next);
    if (canvas && next === name) return;
    setName(next);
    saveName(next);
    setResult('');
    setCanvas(await draw(next));
  }

  // 저장해 둔 이름이 있으면 바로 상장을 만들어 보여준다
  useEffect(() => {
    if (name) draw(name).then(setCanvas);
    // 처음 열 때 한 번만 실행한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 상장 그림을 기기에 저장한다 (앱에서는 공유 창 없이 사진첩에 바로 저장하므로 어른 확인이 없다).
  // 이름을 고치다가 바로 눌러도 새 이름이 들어가게 지금 이름으로 다시 그린다
  async function save() {
    const who = draft.trim() || name;
    setSaving(true);
    try {
      setResult(await saveCertificate(await draw(who), `${lines.file}-${who}`));
    } finally {
      setSaving(false);
    }
  }

  // 이름 입력 칸에 공통으로 쓰는 속성
  const nameProps = {
    value: draft,
    maxLength: 12,
    placeholder: t('certNamePlaceholder'),
    onChange: (e: ChangeEvent<HTMLInputElement>) => setDraft(e.target.value),
  };

  return (
    <div className="reward-overlay" role="dialog" aria-modal="true">
      <div className="reward-card cert">
        {canvas ? (
          <>
            <div className="cert-paper">
              <img className="cert-preview" src={preview} alt={t('certTitle')} />
              {/* 상장 속 이름 위에 겹쳐 둔 투명한 입력 칸: 이름을 누르면 그 자리에서 바로 고친다 */}
              <input
                {...nameProps}
                ref={nameInput}
                className="cert-name-edit"
                aria-label={t('certNameEdit')}
                enterKeyHint="done"
                onBlur={applyName}
                onKeyDown={(e) => e.key === 'Enter' && !e.nativeEvent.isComposing && e.currentTarget.blur()}
              />
            </div>
            <button className="btn primary big" disabled={saving} onClick={save}>{t('certSave')}</button>
            {NOTE[result] && <p className="hint">{t(NOTE[result])}</p>}
            <button className="link" onClick={() => nameInput.current?.focus()}>✏️ {t('certNameEdit')}</button>
          </>
        ) : (
          <>
            <h2>{t('certNameAsk')}</h2>
            <input {...nameProps} className="cert-name" onKeyDown={(e) => e.key === 'Enter' && applyName()} autoFocus />
            <button className="btn primary big" disabled={!draft.trim()} onClick={applyName}>{t('certMake')}</button>
          </>
        )}
        <button className="btn small" onClick={onClose}>{t('certClose')}</button>
      </div>
    </div>
  );
}
