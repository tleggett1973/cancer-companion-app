// Dashboard: check-in status, today's reminders, what's coming up, the last 7 days, stage IV guides and a story.
import type { CSSProperties, ReactNode } from 'react';
import { Button, ButtonBase, Checkbox, LinearProgress, ToggleButton, ToggleButtonGroup } from '@mui/material';
import seed from '../data/seed';
import { addDays, fmtDate, nextOccurrence, occurs, parseDate, relDay, fmtTime } from '../lib/dates';
import { avgOf, moodLine } from '../lib/text';
import { useApp, useNames, type Role } from '../state/AppContext';
import { Icon, type IconName } from '../components/Icon';
import { BtnLabel, Kicker, PainEnergyBars, StatRow, h2Style, hair, kickerStyle, muted, rule, type BarDay } from '../components/ui';

function Cell({ id, icon, kicker, children, ink }: { id: string; icon: IconName; kicker: string; children: ReactNode; ink?: boolean }) {
  const style: CSSProperties = { background: ink ? 'var(--color-text)' : 'var(--color-bg)', color: ink ? 'var(--color-bg)' : undefined, padding: 24, display: 'flex', flexDirection: 'column', gap: ink ? 14 : 12, minWidth: 0 };
  return (
    <section aria-labelledby={id} style={style}>
      <Kicker icon={icon} style={ink ? { color: 'var(--color-neutral-300)' } : undefined}>{kicker}</Kicker>
      {children}
    </section>
  );
}

const foot = (el: ReactNode) => <div style={{ marginTop: 'auto' }}>{el}</div>;

export function buildChart(entries: { date: string; pain: number; energy: number }[], today: string): BarDay[] {
  const byDate = new Map(entries.map(e => [e.date, e]));
  const out: BarDay[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = addDays(today, -i), e = byDate.get(d);
    out.push({ key: d, label: fmtDate(d, { weekday: 'narrow' }), pain: e ? e.pain : null, energy: e ? e.energy : null, today: i === 0,
      title: e ? fmtDate(d) + ': pain ' + e.pain + ', energy ' + e.energy : fmtDate(d) + ': no entry' });
  }
  return out;
}

export function TodayView() {
  const app = useApp();
  const { first, cgFirst, isCaregiver } = useNames();
  const { today, reminders, todayEntry: te, caregiver, entries } = app;

  const todayList = reminders.filter(r => occurs(r, today)).sort((a, b) => a.time.localeCompare(b.time));
  const left = todayList.filter(r => !r.doneDates.includes(today)).length;
  const upcoming = reminders.map(r => ({ r, d: nextOccurrence(r, today, 30) }))
    .filter((x): x is { r: typeof x.r; d: string } => !!x.d && x.r.repeat !== 'daily')
    .sort((a, b) => (a.d + a.r.time).localeCompare(b.d + b.r.time));
  const chart = buildChart(entries, today).slice(7);
  const last7 = entries.filter(e => chart.some(c => c.key === e.date));
  const pain7 = avgOf(last7, e => e.pain), energy7 = avgOf(last7, e => e.energy);
  const hr = new Date().getHours(), hello = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const story = seed.stories[(parseDate(today).getDate() * 7) % seed.stories.length];
  const featured = seed.guides.filter(g => g.featured);

  return (
    <div data-screen-label="Today" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <header style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20 }}>
        <div style={{ minWidth: 0 }}>
          <div style={kickerStyle}>{fmtDate(today, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
          <h1 style={{ margin: '6px 0 0', fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 'clamp(32px,5vw,48px)', lineHeight: 1.04, letterSpacing: '-0.025em' }}>
            {hello + ', ' + (isCaregiver ? (caregiver ? cgFirst : 'there') : first) + '.'}
          </h1>
          <p style={{ margin: '10px 0 0', color: muted, fontSize: 16, maxWidth: '52ch' }}>
            {isCaregiver ? 'You’re caring for ' + first + '. Her reminders, check-ins, and appointments are below.' : 'Here’s what today looks like. Take it one thing at a time.'}
          </p>
        </div>
        <ToggleButtonGroup value={app.role} exclusive onChange={(_, v: Role | null) => v && app.setRole(v)} size="small" aria-label="Who is using the app">
          <ToggleButton value="patient">I’m the patient</ToggleButton>
          <ToggleButton value="caregiver" disabled={!caregiver}>{caregiver ? 'I’m ' + cgFirst : 'I’m a caregiver'}</ToggleButton>
        </ToggleButtonGroup>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))', gap: 2, background: 'var(--color-divider)', border: rule }}>
        <Cell id="ci-h" icon="journal" kicker="Daily check-in">
          {te ? <>
            <h2 id="ci-h" style={h2Style(28)}>{moodLine(te.mood)}</h2>
            <StatRow items={[{ k: 'Pain', v: te.pain, unit: '/10' }, { k: 'Energy', v: te.energy, unit: '/10' }, { k: 'Sleep', v: te.sleepHours, unit: 'h' }]} />
            <div style={{ fontSize: 14, color: muted }}>{te.symptoms.length ? 'Noted: ' + te.symptoms.join(', ') : 'No symptoms noted'}</div>
            {foot(<Button variant="outlined" color="secondary" onClick={app.startCheckin}>Edit check-in</Button>)}
          </> : <>
            <h2 id="ci-h" style={h2Style(28)}>{isCaregiver ? 'How is ' + first + ' doing today?' : 'How are you doing today?'}</h2>
            <p style={{ margin: 0, color: muted, fontSize: 15 }}>Seven quick steps, about two minutes. Each entry adds to a record you can share with the care team.</p>
            {foot(<Button variant="contained" onClick={app.startCheckin}><BtnLabel iconAfter="arrow" size={18} gap={10}>Start check-in</BtnLabel></Button>)}
          </>}
        </Cell>

        <Cell id="rem-h" icon="bell" kicker="Today’s reminders">
          <h2 id="rem-h" style={h2Style(28)}>{todayList.length - left} of {todayList.length} done</h2>
          <LinearProgress variant="determinate" value={todayList.length ? Math.round((todayList.length - left) / todayList.length * 100) : 0} aria-label="Reminders completed today" />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {todayList.slice(0, 5).map(r => {
              const done = r.doneDates.includes(today);
              return (
                <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 6, borderBottom: hair, minHeight: 48 }}>
                  <Checkbox checked={done} onChange={() => app.toggleDone(r)} inputProps={{ 'aria-label': 'Mark ' + r.title + ' at ' + fmtTime(r.time) + ' as done' }} />
                  <div style={{ width: 62, flex: 'none', fontWeight: 800, fontSize: 13 }}>{fmtTime(r.time)}</div>
                  <div style={{ minWidth: 0, flex: 1, fontSize: 14, fontWeight: 600, textDecoration: done ? 'line-through' : 'none', color: done ? 'var(--color-neutral-600)' : 'var(--color-text)' }}>{r.title}</div>
                </div>
              );
            })}
          </div>
          {foot(<Button variant="text" color="secondary" onClick={() => app.go('reminders')}><BtnLabel iconAfter="chevron">All reminders</BtnLabel></Button>)}
        </Cell>

        <Cell id="up-h" icon="calendar" kicker="Coming up">
          <h2 id="up-h" style={h2Style(28)}>{upcoming.length ? upcoming.length + ' in the next 30 days' : 'Nothing scheduled'}</h2>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {upcoming.slice(0, 3).map(({ r, d }) => (
              <div key={r.id} style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '10px 0', borderBottom: hair }}>
                <div style={{ width: 48, flex: 'none', borderLeft: '3px solid var(--color-text)', paddingLeft: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: muted }}>{fmtDate(d, { month: 'short' })}</div>
                  <div style={{ fontWeight: 800, fontSize: 22, lineHeight: 1 }}>{parseDate(d).getDate()}</div>
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, lineHeight: 1.3 }}>{r.title}</div>
                  <div style={{ fontSize: 13, color: muted }}>{relDay(today, d) + ' · ' + fmtTime(r.time)}</div>
                </div>
              </div>
            ))}
          </div>
          {foot(<Button variant="outlined" color="secondary" onClick={() => app.openReminder('appointment')}><BtnLabel icon="plus">Add appointment</BtnLabel></Button>)}
        </Cell>

        <Cell id="wk-h" icon="activity" kicker="Last 7 days">
          <h2 id="wk-h" style={h2Style(28)}>{'Pain ' + pain7 + ' · Energy ' + energy7}</h2>
          <PainEnergyBars days={chart} height={120} gap={6} barWidth="40%" labelSize={11}
            label={'Bar chart of the last 7 days. Average pain ' + pain7 + ' out of 10, average energy ' + energy7 + ' out of 10.'} />
          {foot(<Button variant="text" color="secondary" onClick={() => app.go('journal')}><BtnLabel iconAfter="chevron">Open journal</BtnLabel></Button>)}
        </Cell>

        <Cell id="s4-h" icon="lifebuoy" kicker="Living with stage IV">
          <h2 id="s4-h" style={h2Style(28)}>Start here</h2>
          <div style={{ display: 'flex', flexDirection: 'column', borderTop: rule }}>
            {featured.map(g => (
              <ButtonBase key={g.id} onClick={() => app.openArticle(g.id)} aria-label={'Read guide: ' + g.title}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', textAlign: 'left', width: '100%', padding: '14px 0', borderBottom: rule }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 16, lineHeight: 1.25 }}>{g.title}</div>
                    <div style={{ fontSize: 13, color: muted, marginTop: 4, lineHeight: 1.45 }}>{g.summary}</div>
                  </div>
                  <Icon icon="arrow" size={18} />
                </div>
              </ButtonBase>
            ))}
          </div>
          {foot(<Button variant="text" color="secondary" onClick={() => { app.setGuideTab('stage4'); app.go('guides'); }}><BtnLabel iconAfter="chevron">Stage IV resources</BtnLabel></Button>)}
        </Cell>

        <Cell id="st-h" icon="quote" kicker="From the community" ink>
          <h2 id="st-h" style={h2Style(24, { lineHeight: 1.2, letterSpacing: '-0.015em' })}>“{story.quote}”</h2>
          <div style={{ fontSize: 13, color: 'var(--color-neutral-300)' }}>{story.name} · {story.age + ' · ' + story.place + ' · ' + story.type + (story.stage4 ? ', stage IV' : '')}</div>
          <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <Button variant="contained" onClick={() => app.go('stories')}>Read stories</Button>
            <Button variant="outlined" onClick={() => app.go('groups')}
              sx={{ color: 'var(--color-bg)', borderColor: 'var(--color-bg)', '&:hover': { borderColor: 'var(--color-bg)', backgroundColor: 'rgba(243,242,242,0.08)' } }}>Find a group near you</Button>
          </div>
        </Cell>
      </div>
    </div>
  );
}
