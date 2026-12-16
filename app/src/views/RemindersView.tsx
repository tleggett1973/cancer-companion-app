// Reminders: today's list with check-off, the next 30 days, and a type filter. Editing happens in ReminderDialog.
import { useState, type ReactNode } from 'react';
import { Button, Checkbox, IconButton, ToggleButton, ToggleButtonGroup } from '@mui/material';
import type { Reminder, ReminderType } from '../data/types';
import { fmtDate, fmtTime, nextOccurrence, occurs, parseDate, relDay } from '../lib/dates';
import { useApp } from '../state/AppContext';
import { Icon } from '../components/Icon';
import { BtnLabel, PageHeader, Tag, h2Style, hair, inkRule, muted } from '../components/ui';

type Filter = 'all' | ReminderType;
const TYPE_LABEL: Record<ReminderType, string> = { medication: 'Med', appointment: 'Appt', other: 'Other' };

function Section({ id, title, meta, empty, children }: { id: string; title: string; meta: string; empty: string | null; children: ReactNode }) {
  return (
    <section aria-labelledby={id} style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12, borderBottom: inkRule, paddingBottom: 8 }}>
        <h2 id={id} style={h2Style(22, { letterSpacing: 0, lineHeight: 1.2 })}>{title}</h2>
        <span style={{ fontSize: 13, fontWeight: 600, color: muted }}>{meta}</span>
      </div>
      {children}
      {empty && <p style={{ margin: 0, padding: '20px 0', color: muted }}>{empty}</p>}
    </section>
  );
}

function RowActions({ r }: { r: Reminder }) {
  const app = useApp();
  return <>
    <Tag upper>{TYPE_LABEL[r.type]}</Tag>
    <IconButton aria-label={'Edit ' + r.title} onClick={() => app.editReminder(r)}><Icon icon="pencil" size={18} /></IconButton>
    <IconButton aria-label={'Delete ' + r.title} onClick={() => app.deleteReminder(r)}><Icon icon="trash" size={18} /></IconButton>
  </>;
}

export function RemindersView() {
  const app = useApp();
  const { today, reminders } = app;
  const [filter, setFilter] = useState<Filter>('all');
  const fType = (r: Reminder) => filter === 'all' || r.type === filter;

  const todayAll = reminders.filter(r => occurs(r, today)).sort((a, b) => a.time.localeCompare(b.time));
  const left = todayAll.filter(r => !r.doneDates.includes(today)).length;
  const todayList = todayAll.filter(fType);
  const upcoming = reminders.map(r => ({ r, d: nextOccurrence(r, today, 30) }))
    .filter((x): x is { r: Reminder; d: string } => !!x.d && x.r.repeat !== 'daily' && fType(x.r))
    .sort((a, b) => (a.d + a.r.time).localeCompare(b.d + b.r.time));

  return (
    <div data-screen-label="Reminders" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader kicker="Reminders" title="Medicines and appointments" subWidth="56ch"
        sub="Medications you mark as taken here are checked off automatically in your daily check-in."
        action={<Button variant="contained" onClick={() => app.openReminder(filter === 'all' ? 'medication' : filter)}><BtnLabel icon="plus">New reminder</BtnLabel></Button>} />
      <ToggleButtonGroup value={filter} exclusive onChange={(_, v: Filter | null) => v && setFilter(v)} size="small" aria-label="Filter reminders">
        <ToggleButton value="all">All</ToggleButton>
        <ToggleButton value="medication">Medications</ToggleButton>
        <ToggleButton value="appointment">Appointments</ToggleButton>
        <ToggleButton value="other">Other</ToggleButton>
      </ToggleButtonGroup>

      <Section id="rt-h" title="Today" meta={fmtDate(today) + ' · ' + (left ? left + ' left' : 'all done')} empty={todayList.length ? null : 'Nothing in this category today.'}>
        {todayList.map(r => {
          const done = r.doneDates.includes(today);
          return (
            <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: hair, minHeight: 64 }}>
              <Checkbox checked={done} onChange={() => app.toggleDone(r)} inputProps={{ 'aria-label': 'Mark ' + r.title + ' at ' + fmtTime(r.time) + ' as done' }} />
              <div style={{ width: 72, flex: 'none', fontWeight: 800, fontSize: 14 }}>{fmtTime(r.time)}</div>
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                <div style={{ fontWeight: 700, fontSize: 15, textDecoration: done ? 'line-through' : 'none', color: done ? 'var(--color-neutral-600)' : 'var(--color-text)' }}>{r.title}</div>
                <div style={{ fontSize: 13, color: muted }}>{r.detail}</div>
              </div>
              <RowActions r={r} />
            </div>
          );
        })}
      </Section>

      <Section id="ru-h" title="Coming up" meta="Next 30 days" empty={upcoming.length ? null : 'Nothing scheduled in the next 30 days.'}>
        {upcoming.map(({ r, d }) => (
          <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: hair, minHeight: 64 }}>
            <div style={{ width: 52, flex: 'none', borderLeft: '3px solid var(--color-text)', paddingLeft: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: muted }}>{fmtDate(d, { month: 'short' })}</div>
              <div style={{ fontWeight: 800, fontSize: 22, lineHeight: 1 }}>{parseDate(d).getDate()}</div>
            </div>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{r.title}</div>
              <div style={{ fontSize: 13, color: muted }}>{relDay(today, d) + ' · ' + fmtTime(r.time) + ' · ' + r.detail}</div>
            </div>
            <RowActions r={r} />
          </div>
        ))}
      </Section>
    </div>
  );
}
