// Survivor stories: search, filters, load more, and a reader dialog. Public-figure summaries link to their source.
import { useState } from 'react';
import { Button, CircularProgress, Dialog, DialogContent, IconButton, InputAdornment, TextField } from '@mui/material';
import seed from '../data/seed';
import type { Story } from '../data/types';
import { useApp } from '../state/AppContext';
import { Icon } from '../components/Icon';
import { BtnLabel, ChipGroup, PageHeader, Tags, h2Style, muted, rule } from '../components/ui';

const FILTERS = ['All', 'Public figures', 'Stage IV', 'Caregivers', 'Breast', 'Lung', 'Colorectal', 'Prostate', 'Ovarian', 'Pancreatic', 'Melanoma'];
const PAGE = 9;

const plural = (n: number, w: string) => n + (n === 1 ? ' ' + w : ' ' + w + 's');
const tagsFor = (x: Story) => x.real
  ? [x.type, x.stage4 ? 'Stage IV' : null, x.outcome].filter(Boolean) as string[]
  : [x.type, x.stage4 ? 'Stage IV' : null, x.role === 'Caregiver' ? 'Caregiver' : null,
    x.role === 'Caregiver' ? 'Caregiving ' + plural(x.years || 0, 'year') : plural(x.years || 0, 'year') + ' since diagnosis'].filter(Boolean) as string[];
const metaFor = (x: Story, full?: boolean) => x.real ? 'Diagnosed at ' + x.age + ' · ' + x.place
  : x.age + ' · ' + x.place + (full ? ' · ' + x.type + (x.stage4 ? ', stage IV' : '') : '');

function StoryDialog({ story, onClose }: { story: Story | null; onClose: () => void }) {
  const { wide } = useApp();
  return (
    <Dialog open={!!story} onClose={onClose} fullWidth maxWidth="sm" fullScreen={!wide} aria-labelledby="sty-title">
      {story && <DialogContent>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '8px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ color: 'var(--color-accent)' }}><Icon icon="quote" size={28} /></div>
            <IconButton aria-label="Close story" onClick={onClose}><Icon icon="x" size={20} /></IconButton>
          </div>
          <h2 id="sty-title" style={h2Style(28, { lineHeight: 1.15 })}>{story.quote}</h2>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.65 }}>{story.story}</p>
          <Tags tags={tagsFor(story)} />
          <div style={{ borderTop: rule, paddingTop: 12 }}>
            <div style={{ fontWeight: 800, fontSize: 16 }}>{story.name}</div>
            <div style={{ fontSize: 13, color: muted }}>{metaFor(story, true)}</div>
          </div>
          {story.real && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--color-surface)', padding: '14px 16px' }}>
              <div style={{ fontSize: 13, lineHeight: 1.5, color: muted }}>Summary written by Cancer Companion from public reporting. It is not in {story.name.split(' ')[0]}’s own words.</div>
              {story.sourceUrl && <div><Button variant="outlined" color="secondary" size="small" href={story.sourceUrl} target="_blank" rel="noopener noreferrer"><BtnLabel icon="link" size={14} gap={6}>Read more on {story.source}</BtnLabel></Button></div>}
            </div>
          )}
        </div>
      </DialogContent>}
    </Dialog>
  );
}

export function StoriesView() {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [count, setCount] = useState(PAGE);
  const [loading, setLoading] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);

  const sq = query.trim().toLowerCase();
  const stories = seed.stories.filter(x =>
    (filter === 'All' || (filter === 'Stage IV' ? x.stage4 : filter === 'Public figures' ? x.real : filter === 'Caregivers' ? x.role === 'Caregiver' : x.type === filter)) &&
    (!sq || (x.name + ' ' + x.type + ' ' + x.place + ' ' + x.quote + ' ' + x.story).toLowerCase().includes(sq)));
  const loadMore = () => { setLoading(true); setTimeout(() => { setLoading(false); setCount(c => c + PAGE); }, 600); };

  return (
    <div data-screen-label="Stories" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader kicker="Survivor stories" title="In their words"
        sub="People living with cancer, many with stage IV, and the people caring for them share what has helped." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ maxWidth: 420 }}>
          <TextField label="Search stories" value={query} onChange={e => { setQuery(e.target.value); setCount(PAGE); }} fullWidth size="small" type="search"
            InputProps={{ startAdornment: <InputAdornment position="start"><Icon icon="search" size={18} /></InputAdornment> }} />
        </div>
        <ChipGroup label="Filter stories" options={FILTERS} isOn={c => c === filter} onToggle={c => { setFilter(c); setCount(PAGE); }} />
        <div aria-live="polite" style={{ fontSize: 13, fontWeight: 600, color: muted }}>Showing {Math.min(count, stories.length)} of {stories.length} stories</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,300px),1fr))', gap: 2, background: 'var(--color-divider)', border: rule }}>
        {stories.slice(0, count).map(x => (
          <article key={x.id} style={{ background: 'var(--color-bg)', padding: 22, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
            {x.real
              ? <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--color-accent-700)' }}>Public figure</div>
              : <div style={{ color: 'var(--color-accent)' }}><Icon icon="quote" size={22} /></div>}
            <h2 style={h2Style(19, { lineHeight: 1.25, letterSpacing: '-0.01em' })}>{x.quote}</h2>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: muted }}>{x.story.length > 150 ? x.story.slice(0, x.story.lastIndexOf(' ', 150)) + '…' : x.story}</p>
            <Tags tags={tagsFor(x)} />
            <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, borderTop: rule, paddingTop: 12 }}>
              <div style={{ minWidth: 0 }}><div style={{ fontWeight: 800, fontSize: 15 }}>{x.name}</div><div style={{ fontSize: 12, color: muted }}>{metaFor(x)}</div></div>
              <Button size="small" variant="text" onClick={() => setOpenId(x.id)} aria-label={'Read ' + x.name + '’s story'}>Read</Button>
            </div>
          </article>
        ))}
      </div>
      {!stories.length && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
          <div style={{ fontWeight: 800, fontSize: 18 }}>No stories match.</div>
          <Button variant="outlined" color="secondary" onClick={() => { setFilter('All'); setQuery(''); }}>Clear filters</Button>
        </div>
      )}
      {stories.length > count && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Button variant="outlined" color="secondary" onClick={loadMore} disabled={loading}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>{loading && <CircularProgress size={16} color="inherit" />}{loading ? 'Loading…' : 'Load more stories'}</span>
          </Button>
        </div>
      )}
      <p style={{ margin: 0, fontSize: 12, color: muted }}>Patient and caregiver stories are illustrative samples written for testing. Public-figure stories are summaries of public reporting.</p>
      <StoryDialog story={openId == null ? null : seed.stories.find(s => s.id === openId) || null} onClose={() => setOpenId(null)} />
    </div>
  );
}
