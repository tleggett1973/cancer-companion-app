// Guides: tabbed article lists (Stage IV, Living with cancer, Nutrition), the article reader and the resource directory.
import { useState, type CSSProperties } from 'react';
import { Button, ButtonBase, Tab, Tabs } from '@mui/material';
import seed from '../data/seed';
import type { GuideCat } from '../data/types';
import { useApp } from '../state/AppContext';
import { Icon } from '../components/Icon';
import { BtnLabel, ChipGroup, PageHeader, h2Style, hair, inkRule, kickerStyle, muted, rule } from '../components/ui';

const CAT_LABEL: Record<GuideCat, string> = { living: 'Living with cancer', stage4: 'Stage IV', nutrition: 'Nutrition' };
const RES_CATS = ['All', 'Helplines', 'Financial & legal', 'Palliative & hospice', 'Clinical trials', 'Caregivers', 'Colorado'];

function copyText(text: string, ok: string, toast: (m: string, s?: 'error') => void) {
  const fail = () => toast('Couldn’t copy to the clipboard. Your browser may have blocked it.', 'error');
  try { navigator.clipboard ? navigator.clipboard.writeText(text).then(() => toast(ok), fail) : fail(); } catch { fail(); }
}

function Article({ id }: { id: string }) {
  const app = useApp();
  const art = seed.guides.find(g => g.id === id);
  if (!art) return <div><p>That guide isn’t available.</p><Button variant="text" color="secondary" onClick={app.closeArticle}><BtnLabel icon="back">All guides</BtnLabel></Button></div>;
  const saved = app.savedGuides.includes(art.id);
  const toggleSave = () => {
    app.setSavedGuides(s => saved ? s.filter(x => x !== art.id) : [...s, art.id]);
    app.showToast(saved ? 'Removed from saved guides.' : 'Saved. You’ll find it marked in the guide list.');
  };
  return (
    <article aria-labelledby="art-h" style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 720 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <Button variant="text" color="secondary" onClick={app.closeArticle}><BtnLabel icon="back">All guides</BtnLabel></Button>
        <Button variant="outlined" color="secondary" onClick={toggleSave} aria-pressed={saved}><BtnLabel icon="bookmark">{saved ? 'Saved' : 'Save'}</BtnLabel></Button>
      </div>
      <div>
        <div style={{ ...kickerStyle, color: 'var(--color-accent-700)' }}>{CAT_LABEL[art.cat]} · {art.minutes} min read</div>
        <h1 id="art-h" style={{ margin: '8px 0 0', fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 'clamp(30px,4.5vw,44px)', lineHeight: 1.06, letterSpacing: '-0.025em', textWrap: 'balance' } as CSSProperties}>{art.title}</h1>
        <p style={{ margin: '14px 0 0', fontSize: 19, lineHeight: 1.5 }}>{art.summary}</p>
      </div>
      {art.sections.map(sec => (
        <section key={sec.h} style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: rule, paddingTop: 18 }}>
          <h2 style={h2Style(22, { letterSpacing: '-0.015em', lineHeight: 1.2 })}>{sec.h}</h2>
          {sec.p.filter(Boolean).map((para, i) => <p key={i} style={{ margin: 0, fontSize: 16, lineHeight: 1.65 }}>{para}</p>)}
          {!!sec.list?.length && (
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column' }}>
              {sec.list.map(li => (
                <li key={li} style={{ display: 'flex', gap: 12, padding: '8px 0', borderBottom: hair, fontSize: 15, lineHeight: 1.5 }}>
                  <span style={{ width: 8, height: 8, background: 'var(--color-accent)', flex: 'none', marginTop: 7 }} /><span>{li}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
      <section aria-labelledby="ask-h" style={{ background: 'var(--color-accent-100)', padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2 id="ask-h" style={h2Style(20, { letterSpacing: 0, lineHeight: 1.2 })}>Questions to ask your care team</h2>
        <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 15, lineHeight: 1.5 }}>
          {art.ask.map(q => <li key={q}>{q}</li>)}
        </ol>
        <div>
          <Button variant="text" color="secondary" onClick={() => copyText(art.title + '\n' + art.ask.map((q, i) => (i + 1) + '. ' + q).join('\n'), 'Questions copied. Paste them into your notes for the next visit.', app.showToast)}>
            <BtnLabel icon="copy">Copy questions</BtnLabel>
          </Button>
        </div>
      </section>
      <p style={{ margin: 0, fontSize: 13, color: muted }}>General information for education, not medical advice. Your care team knows your situation best.</p>
    </article>
  );
}

function ResourceDirectory() {
  const [cat, setCat] = useState('All');
  const list = seed.resources.filter(r => cat === 'All' || r.cat === cat);
  return (
    <section aria-labelledby="res-h" style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 12 }}>
      <div style={{ borderTop: inkRule, paddingTop: 16 }}>
        <h2 id="res-h" style={h2Style(28, { lineHeight: 1.2 })}>Resource directory</h2>
        <p style={{ margin: '6px 0 0', color: muted, fontSize: 15, maxWidth: '60ch' }}>National and Colorado organizations that help people with advanced cancer and their families. Most services are free.</p>
      </div>
      <ChipGroup label="Filter resources" options={RES_CATS} isOn={c => c === cat} onToggle={setCat} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,300px),1fr))', gap: 2, background: 'var(--color-divider)', border: rule }}>
        {list.map(r => (
          <div key={r.name} style={{ background: 'var(--color-bg)', padding: 18, display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-accent-700)' }}>{r.cat}</div>
            <div style={{ fontWeight: 800, fontSize: 17, lineHeight: 1.2 }}>{r.name}</div>
            <div style={{ fontSize: 14, color: muted, lineHeight: 1.5 }}>{r.desc}</div>
            <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: '4px 8px', paddingTop: 6 }}>
              {r.phone && <Button size="small" variant="text" color="secondary" href={'tel:' + r.phone.replace(/[^0-9]/g, '')} aria-label={'Call ' + r.name + ' at ' + r.phone}><BtnLabel icon="phone" size={14} gap={6}>{r.phone}</BtnLabel></Button>}
              <Button size="small" variant="text" color="secondary" href={'https://' + r.web} target="_blank" rel="noopener noreferrer"><BtnLabel icon="link" size={14} gap={6}>{r.web}</BtnLabel></Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function GuidesView() {
  const app = useApp();
  if (app.articleId) return <div data-screen-label="Guides" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}><Article id={app.articleId} /></div>;
  return (
    <div data-screen-label="Guides" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader kicker="Guides" title="Information you can use"
        sub="Plain-language guides reviewed against national cancer organizations’ patient information. Use them to prepare questions, not to replace your care team’s advice." />
      <Tabs value={app.guideTab} onChange={(_, v: GuideCat) => app.setGuideTab(v)} variant="scrollable" scrollButtons={false} aria-label="Guide categories">
        <Tab value="stage4" label="Stage IV" />
        <Tab value="living" label="Living with cancer" />
        <Tab value="nutrition" label="Nutrition" />
      </Tabs>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {seed.guides.filter(g => g.cat === app.guideTab).map(g => (
          <ButtonBase key={g.id} onClick={() => app.openArticle(g.id)} aria-label={'Read guide: ' + g.title}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'start', textAlign: 'left', width: '100%', padding: '18px 0', borderBottom: rule }}>
              <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ fontWeight: 800, fontSize: 19, lineHeight: 1.2, letterSpacing: '-0.01em' }}>{g.title}</div>
                <div style={{ fontSize: 14, color: muted, lineHeight: 1.5, maxWidth: '70ch' }}>{g.summary}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: muted }}>{g.minutes} min read{app.savedGuides.includes(g.id) ? ' · Saved' : ''}</div>
              </div>
              <Icon icon="arrow" size={20} />
            </div>
          </ButtonBase>
        ))}
      </div>
      {app.guideTab === 'stage4' && <ResourceDirectory />}
    </div>
  );
}
