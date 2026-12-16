// Support groups: Colorado search by ZIP or city, with distance, format and focus filters, and loading/error/empty states.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Alert, Button, InputAdornment, LinearProgress, Skeleton, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import seed from '../data/seed';
import type { Place } from '../data/types';
import { SIMULATE_ERRORS, useApp } from '../state/AppContext';
import { Icon } from '../components/Icon';
import { BtnLabel, ChipGroup, PageHeader, Tag, h2Style, inkRule, muted, rule } from '../components/ui';

type Format = 'any' | 'inperson' | 'virtual';
type Status = 'idle' | 'loading' | 'done' | 'error';
const FOCUS = ['All', 'Stage IV', 'Caregivers', 'Breast', 'Lung', 'Prostate', 'Colorectal', 'Spanish-language', 'Young adults'];
const QUICK = ['Denver', 'Boulder', 'Colorado Springs', 'Fort Collins', 'Grand Junction', '81301'];
const RADII: [string, string][] = [['10', '10 miles'], ['25', '25 miles'], ['50', '50 miles'], ['100', '100 miles'], ['300', 'Statewide']];

/** Resolves a Colorado ZIP code or city name to coordinates, or explains why it can't. */
export function geocode(q: string): Place | { err: string } {
  const s = q.trim().toLowerCase().replace(/[,.]/g, ' ').replace(/\s+/g, ' ').replace(/ (co|colorado)$/, '').trim();
  if (!s) return { err: 'Enter a ZIP code or city.' };
  if (/^\d+$/.test(s)) {
    if (s.length !== 5) return { err: 'ZIP codes have 5 digits.' };
    if (!/^8[01]/.test(s)) return { err: 'That ZIP code is outside Colorado. This search covers Colorado groups.' };
    const key = s.startsWith('8048') ? 'steamboat springs' : s.startsWith('8050') ? 'longmont' : s.startsWith('8053') ? 'loveland' : seed.zipPrefix[s.slice(0, 3)];
    if (!key) return { err: 'We couldn’t place that ZIP code. Try a nearby city name.' };
    return { ...seed.places[key], label: s + ' (' + seed.places[key].label + ')' };
  }
  const keys = Object.keys(seed.places);
  const key = keys.find(k => k === s) || (s.length >= 3 ? keys.find(k => k.startsWith(s)) : undefined);
  if (!key) return { err: 'We couldn’t find “' + q.trim() + '” in Colorado. Try a ZIP code like 80218 or a city like Boulder.' };
  return seed.places[key];
}

const miles = (a: Place, b: Place) => {
  const r = (x: number) => x * Math.PI / 180, dl = r(b.lat - a.lat), dg = r(b.lng - a.lng);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dg / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.sqrt(h));
};

export function GroupsView() {
  const app = useApp();
  const [query, setQuery] = useState('');
  const [radius, setRadius] = useState('50');
  const [format, setFormat] = useState<Format>('any');
  const [focus, setFocus] = useState('All');
  const [status, setStatus] = useState<Status>('idle');
  const [fieldErr, setFieldErr] = useState('');
  const [center, setCenter] = useState<Place | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [joined, setJoined] = useState<string[]>([]);
  const failOnce = useRef(SIMULATE_ERRORS);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const search = (e?: FormEvent | null, override?: string) => {
    e?.preventDefault();
    const q = override ?? query;
    setQuery(q);
    const g = geocode(q);
    if ('err' in g) return setFieldErr(g.err);
    setFieldErr(''); setStatus('loading');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (failOnce.current) { failOnce.current = false; return setStatus('error'); }
      setCenter(g); setStatus('done');
    }, 900);
  };

  const rad = Number(radius);
  const results = center ? seed.groups.map(g => { const p = g.city ? seed.places[g.city] : null; return { ...g, place: p, dist: p ? miles(center, p) : null }; })
    .filter(g => (format === 'any' || (format === 'inperson' ? g.format !== 'Virtual' : g.format !== 'In person')) && (g.dist == null || g.dist <= rad) && (focus === 'All' || g.focus.includes(focus)))
    .sort((a, b) => (a.dist ?? 9999) - (b.dist ?? 9999)) : [];

  return (
    <div data-screen-label="Support groups" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader kicker="Support groups · Colorado" title="Find people who get it"
        sub="Search in-person, hybrid, and online groups across Colorado. Online groups are open to anyone in the state." />
      <form role="search" onSubmit={search} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-start', border: inkRule, padding: 16 }}>
        <div style={{ flex: '1 1 240px', minWidth: 0 }}>
          <TextField label="ZIP code or city" value={query} onChange={e => { setQuery(e.target.value); setFieldErr(''); }} error={!!fieldErr}
            helperText={fieldErr || 'For example 80218, Boulder, or Colorado Springs'} fullWidth
            InputProps={{ startAdornment: <InputAdornment position="start"><Icon icon="pin" size={18} /></InputAdornment> }} />
        </div>
        <div style={{ flex: '0 0 150px' }}>
          <TextField label="Distance" value={radius} onChange={e => setRadius(e.target.value)} fullWidth select SelectProps={{ native: true }}>
            {RADII.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </TextField>
        </div>
        <Button type="submit" variant="contained" disabled={status === 'loading'} sx={{ height: 56, minWidth: 120 }}><BtnLabel icon="search">Search</BtnLabel></Button>
      </form>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px 24px', alignItems: 'center' }}>
        <ToggleButtonGroup value={format} exclusive onChange={(_, v: Format | null) => v && setFormat(v)} size="small" aria-label="Meeting format">
          <ToggleButton value="any">Any</ToggleButton>
          <ToggleButton value="inperson">In person</ToggleButton>
          <ToggleButton value="virtual">Online</ToggleButton>
        </ToggleButtonGroup>
        <ChipGroup label="Group focus" options={FOCUS} isOn={f => f === focus} onToggle={setFocus} size="small" />
      </div>

      {status === 'idle' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '8px 0' }}>
          <div style={{ fontWeight: 800, fontSize: 18 }}>Try a nearby city</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {QUICK.map(q => <Button key={q} variant="outlined" color="secondary" size="small" onClick={() => search(null, q)}>{q}</Button>)}
          </div>
        </div>
      )}

      {status === 'loading' && (
        <div aria-busy="true" aria-live="polite" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>Searching groups near {query}…</div>
          <LinearProgress aria-label="Searching" />
          {[1, 2, 3].map(k => <Skeleton key={k} variant="rectangular" height={120} />)}
        </div>
      )}

      {status === 'error' && (
        <Alert severity="error" variant="outlined" role="alert">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
            <span><strong>The group directory didn’t respond.</strong> Check your connection and try again.</span>
            <Button size="small" variant="outlined" color="error" onClick={() => search(null)}><BtnLabel icon="retry" size={14} gap={6}>Retry</BtnLabel></Button>
          </div>
        </Alert>
      )}

      {status === 'done' && center && (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div aria-live="polite" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, borderBottom: inkRule, paddingBottom: 8 }}>
            <h2 style={h2Style(22, { letterSpacing: 0, lineHeight: 1.2 })}>{results.length + (results.length === 1 ? ' group' : ' groups') + (rad >= 300 ? ' statewide' : ' within ' + rad + ' miles of ' + center.label)}</h2>
            <span style={{ fontSize: 13, fontWeight: 600, color: muted }}>Sorted by distance</span>
          </div>
          {results.map(g => {
            const isSaved = saved.includes(g.id), isJoined = joined.includes(g.id);
            return (
              <article key={g.id} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: '12px 28px', padding: '20px 0', borderBottom: rule }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    <Tag tone="ink" upper>{g.dist == null || !g.place ? 'Online' : g.dist < 3 ? g.place.label : Math.round(g.dist) + ' mi · ' + g.place.label}</Tag>
                    <Tag upper>{g.format}</Tag>
                  </div>
                  <h3 style={{ margin: 0, fontWeight: 800, fontSize: 19, lineHeight: 1.2 }}>{g.name}</h3>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: muted }}>{g.desc}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{g.focus.map(f => <Tag key={f} tone="outline">{f}</Tag>)}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}><Icon icon="clock" size={16} /><span>{g.schedule}</span></div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}><Icon icon="pin" size={16} /><span>{g.where}</span></div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}><Icon icon="users" size={16} /><span>{g.contact}</span></div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                    <Button variant="contained" size="small" disabled={isJoined}
                      onClick={() => { setJoined(j => [...j, g.id]); app.showToast('Request sent to ' + g.name + '. Facilitators usually reply within two days.'); }}>
                      {isJoined ? 'Request sent' : 'Ask to join'}
                    </Button>
                    <Button variant="outlined" color="secondary" size="small" aria-pressed={isSaved}
                      onClick={() => { setSaved(s => isSaved ? s.filter(x => x !== g.id) : [...s, g.id]); app.showToast(isSaved ? 'Removed from saved groups.' : 'Saved ' + g.name + '.'); }}>
                      <BtnLabel icon="bookmark" size={14} gap={6}>{isSaved ? 'Saved' : 'Save'}</BtnLabel>
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
          {!results.length && (
            <div style={{ padding: '24px 0', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
              <div style={{ fontWeight: 800, fontSize: 18 }}>No groups match those filters nearby.</div>
              <div style={{ fontSize: 14, color: muted }}>Try a wider distance, or include online groups.</div>
              <Button variant="outlined" color="secondary" onClick={() => { setRadius('300'); setFormat('any'); setFocus('All'); }}>Search statewide</Button>
            </div>
          )}
        </div>
      )}
      <p style={{ margin: 0, fontSize: 12, color: muted }}>Listings are sample data for this prototype. Always confirm the time and place with the host before attending.</p>
    </div>
  );
}
