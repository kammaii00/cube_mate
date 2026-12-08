// 상장 창: 아이 이름을 받아 상장 그림을 만들고, 사진으로 저장할 수 있게 한다
import { useEffect, useState } from 'react';
import { useI18n, type Translate } from '../../i18n';
import { useParentGate } from '../../paid/ParentGate';
import { drawCertificate, saveCertificate } from '../../rewards/certificate';
import { loadRewards, saveName } from '../../rewards/store';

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

// 이름 입력 → 상장 미리보기 → 저장 순서로 보여준다
export function CertificateSheet({ solves = 0, friends, onClose }: Props) {
  const { t, lang } = useI18n();
  const [name, setName] = useState(() => loadRewards().name);
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [saved, setSaved] = useState(false);
  const { gate, guard } = useParentGate();
  const lines = certLines(t, solves, friends);

  // 이름을 저장하고 상장 그림을 만든다
  async function make() {
    if (!name.trim()) return;
    saveName(name);
    const date = new Date().toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const drawn = await drawCertificate({
      title: t('certTitle'),
      name: t('certNameLine', { name: name.trim() }),
      body: lines.body,
      count: lines.count,
      date,
      from: t('certFrom'),
      footer: t('certFooter'),
    });
    setCanvas(drawn);
  }

  // 저장해 둔 이름이 있으면 바로 상장을 만들어 보여준다
  useEffect(() => {
    if (name.trim()) make();
    // 처음 열 때 한 번만 실행한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 상장 그림을 기기에 저장한다 (공유 창이 열리므로 출시판은 어른 확인 뒤에)
  async function save() {
    if (!canvas) return;
    await saveCertificate(canvas, `${lines.file}-${name.trim()}`);
    setSaved(true);
  }

  return (
    <div className="reward-overlay" role="dialog" aria-modal="true">
      <div className="reward-card cert">
        {canvas ? (
          <>
            <img className="cert-preview" src={canvas.toDataURL('image/png')} alt={t('certTitle')} />
            <button className="btn primary big" onClick={() => guard(save)}>{t('certSave')}</button>
            {saved && <p className="hint">{t('certSaved')}</p>}
            <button className="link" onClick={() => setCanvas(null)}>✏️ {t('certNameAsk')}</button>
          </>
        ) : (
          <>
            <h2>{t('certNameAsk')}</h2>
            <input
              className="cert-name"
              value={name}
              maxLength={12}
              placeholder={t('certNamePlaceholder')}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && make()}
              autoFocus
            />
            <button className="btn primary big" disabled={!name.trim()} onClick={make}>{t('certMake')}</button>
          </>
        )}
        <button className="btn small" onClick={onClose}>{t('certClose')}</button>
      </div>
      {gate}
    </div>
  );
}
