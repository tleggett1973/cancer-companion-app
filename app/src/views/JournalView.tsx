// Daily journal: a 7-step check-in (mood, pain/energy, sleep, symptoms, appetite, meds, review), a 14-day chart and history.
import { useState, type ReactNode } from 'react';
import { Alert, Button, Checkbox, Chip, CircularProgress, LinearProgress, Slider, ToggleButton, ToggleButtonGroup } from '@mui/material';
import seed from '../data/seed';
import type { CheckinDraft } from '../data/types';
import { fmtDate, fmtTime } from '../lib/dates';
import { avgOf, energyWord, moodLine, painWord } from '../lib/text';
import { useApp, useNames } from '../state/AppContext';
import { BtnLabel, DefList, Kicker, PageHeader, PainEnergyBars, StatRow, h2Style, hair, inkRule, kickerStyle, muted, rule } from '../components/ui';
import { buildChart } from './TodayView';

const MOODS = ['Rough', 'Low', 'Okay', 'Good', 'Great'];
const SLEEP_Q = ['Restless', 'Broken', 'Okay', 'Restful'];
const APPETITE: [string, string][] = [['None', 'None'], ['Little', 'A little'], ['Some', 'Some'], ['Normal', 'Normal']];
const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];
const marks10 = [0, 5, 10].map(x => ({ value: x, label: String(x) }));
const marks12 = [0, 4, 8, 12].map(x => ({ value: x, label: x + 'h' }));

function Field({ id, label, value, children, hint }: { id: string; label: string; value?: ReactNode; children: ReactNode; hint?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: value != null ? 6 : 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <label id={id} style={{ fontWeight: 800, fontSize: 16 }}>{label}</label>
        {value != null && <span style={{ fontWeight: 800, fontSize: 16 }}>{value}</span>}
      </div>
      {children}
      {hint && <div style={{ fontSize: 13, color: muted }}>{hint}</div>}
    </div>
  );
}

function ChipToggles({ label, options, selected, onToggle }: { label: string; options: string[]; selected: string[]; onToggle: (v: string) => void }) {
  return (
    <div role="group" aria-label={label} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {options.map(n => {
        const on = selected.includes(n);
        return <Chip key={n} label={n} onClick={() => onToggle(n)} variant={on ? 'filled' : 'outlined'} color={on ? 'secondary' : 'default'} aria-pressed={on} />;
      })}
    </div>
  );
}

export function JournalView() {
  const app = useApp();
  const { first, fullName, isCaregiver } = useNames();
  const { today, entries, todayEntry: te, draft: dr, step, caregiver } = app;
  const [histAll, setHistAll] = useState(false);

  const medsN = app.todayMeds.length;
  const rowsFor = (d: CheckinDraft) => [
    { k: 'Mood', v: d.mood || 'Not chosen' }, { k: 'Pain', v: d.pain + '/10 · ' + painWord(d.pain) }, { k: 'Energy', v: d.energy + '/10 · ' + energyWord(d.energy) },
    { k: 'Sleep', v: d.sleepHours + ' hours · ' + (d.sleepQuality || 'not rated') }, { k: 'Symptoms', v: d.symptoms.length ? d.symptoms.join(', ') : 'None' },
    { k: 'Appetite', v: d.appetite || 'Not rated' }, { k: 'Meals', v: d.meals.length ? d.meals.join(', ') : 'None logged' }, { k: 'Fluids', v: d.fluids + ' cups' },
    { k: 'Medications', v: d.meds.length + ' of ' + Math.max(medsN, d.meds.length) + ' taken' },
  ];
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date));
  const chart = buildChart(entries, today);
  const inChart = (days: typeof chart) => entries.filter(e => days.some(c => c.key === e.date));
  const last14 = inChart(chart), last7 = inChart(chart.slice(7));
  const showForm = app.checkin || !te;
  const todayShort = fmtDate(today);
  const stepTitles = [isCaregiver ? 'How is ' + first + ' feeling?' : 'How are you feeling?', 'Pain and energy', 'Sleep last night', 'Symptoms', 'Appetite and meals', 'Medications', 'Review and save'];
  const history = sorted.filter(e => e.date !== today || !app.checkin).slice(0, histAll ? 60 : 6);
  const cgFirst = caregiver ? caregiver.name.split(' ')[0] : 'caregiver';

  const shareSummary = () => {
    const lines = sorted.slice(0, 7).map(e => fmtDate(e.date) + ': mood ' + e.mood + ', pain ' + e.pain + '/10, energy ' + e.energy + '/10, sleep ' + e.sleepHours + 'h' + (e.symptoms.length ? ', ' + e.symptoms.join(', ') : ''));
    const text = 'Symptom summary for ' + fullName + ' (last 7 entries)\nAverage pain ' + avgOf(last7, e => e.pain) + '/10, energy ' + avgOf(last7, e => e.energy) + '/10\n\n' + lines.join('\n');
    const fail = () => app.showToast('Couldn’t copy to the clipboard. Your browser may have blocked it.', 'error');
    try { navigator.clipboard ? navigator.clipboard.writeText(text).then(() => app.showToast('Summary copied. Paste it into a patient portal message.'), fail) : fail(); } catch { fail(); }
  };

  return (
    <div data-screen-label="Journal" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <PageHeader kicker="Daily journal" title="How today went" subWidth="56ch"
        sub={isCaregiver ? 'Log how ' + first + ' is doing. Entries you add are marked as logged by you, so her team knows who observed what.' : 'A daily record of how you feel. Bring it to appointments or copy a summary into a message to your care team.'}
        action={<Button variant="outlined" color="secondary" onClick={shareSummary}><BtnLabel icon="copy">Copy 7-day summary</BtnLabel></Button>} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,400px),1fr))', gap: 32, alignItems: 'start' }}>
        <section aria-labelledby="step-h" style={{ border: inkRule, minWidth: 0 }}>
          {showForm ? <>
            <div style={{ padding: '20px 20px 16px', borderBottom: rule, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ ...kickerStyle, display: 'flex', justifyContent: 'space-between', gap: 12 }}><span>Step {step + 1} of 7</span><span>{todayShort}</span></div>
              <h2 id="step-h" style={h2Style(26)}>{stepTitles[step]}</h2>
              <LinearProgress variant="determinate" value={Math.round((step + 1) / 7 * 100)} aria-label="Check-in progress" />
            </div>
            <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 20, minHeight: 280 }}>
              {step === 0 && <>
                <p style={{ margin: 0, fontSize: 15, color: muted }}>{isCaregiver ? 'Your best sense of ' + first + '’s overall mood today.' : 'Overall, how is today going? There’s no wrong answer.'}</p>
                <ToggleButtonGroup value={dr.mood} exclusive onChange={(_, v: string | null) => v && app.setDraft({ mood: v })} fullWidth aria-label="Mood">
                  {MOODS.map(m => <ToggleButton key={m} value={m}>{m}</ToggleButton>)}
                </ToggleButtonGroup>
                {app.stepError && <div role="alert" style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-accent-700)' }}>{app.stepError}</div>}
                {(dr.mood === 'Rough' || dr.mood === 'Low') && <Alert severity="info" variant="outlined">Hard days are part of this. If low mood lasts more than two weeks, mention it to your team. Counseling and medication both help, and the CancerCare helpline (1-800-813-4673) is free.</Alert>}
              </>}

              {step === 1 && <>
                <Field id="pain-l" label="Pain" value={dr.pain + '/10 · ' + painWord(dr.pain)}>
                  <Slider value={dr.pain} onChange={(_, v) => app.setDraft({ pain: v as number })} min={0} max={10} step={1} marks={marks10} aria-labelledby="pain-l" getAriaValueText={v => v + ' out of 10, ' + painWord(v)} />
                </Field>
                <Field id="energy-l" label="Energy" value={dr.energy + '/10 · ' + energyWord(dr.energy)} hint="0 means exhausted, 10 means your usual energy before cancer.">
                  <Slider value={dr.energy} onChange={(_, v) => app.setDraft({ energy: v as number })} min={0} max={10} step={1} marks={marks10} color="secondary" aria-labelledby="energy-l" />
                </Field>
                {dr.pain >= 7 && <Alert severity="warning" variant="outlined">Pain at 7 or higher is worth a call to your care team today. Pain plans can almost always be adjusted.</Alert>}
              </>}

              {step === 2 && <>
                <Field id="sleep-l" label="Hours of sleep" value={dr.sleepHours + ' h'}>
                  <Slider value={dr.sleepHours} onChange={(_, v) => app.setDraft({ sleepHours: v as number })} min={0} max={12} step={0.5} marks={marks12} color="secondary" aria-labelledby="sleep-l" />
                </Field>
                <Field id="sq-l" label="How did it feel?">
                  <ToggleButtonGroup value={dr.sleepQuality} exclusive onChange={(_, v: string | null) => v && app.setDraft({ sleepQuality: v })} fullWidth aria-labelledby="sq-l">
                    {SLEEP_Q.map(q => <ToggleButton key={q} value={q}>{q}</ToggleButton>)}
                  </ToggleButtonGroup>
                </Field>
              </>}

              {step === 3 && <>
                <p style={{ margin: 0, fontSize: 15, color: muted }}>Select anything you noticed today. Skip this step if nothing applies.</p>
                <ChipToggles label="Symptoms" options={seed.symptoms} selected={dr.symptoms} onToggle={v => app.toggleIn('symptoms', v)} />
                {dr.symptoms.includes('Fever') && <Alert severity="error" variant="filled" role="alert">A fever of 100.4°F (38°C) or higher during treatment can be an emergency. Call your oncology team now, even after hours.</Alert>}
              </>}

              {step === 4 && <>
                <Field id="ap-l" label="Appetite">
                  <ToggleButtonGroup value={dr.appetite} exclusive onChange={(_, v: string | null) => v && app.setDraft({ appetite: v })} fullWidth aria-labelledby="ap-l">
                    {APPETITE.map(([v, l]) => <ToggleButton key={v} value={v}>{l}</ToggleButton>)}
                  </ToggleButtonGroup>
                </Field>
                <Field id="meals-l" label="Meals eaten">
                  <ChipToggles label="Meals eaten" options={MEALS} selected={dr.meals} onToggle={v => app.toggleIn('meals', v)} />
                </Field>
                <Field id="fl-l" label="Fluids" value={dr.fluids + ' cups'} hint="Soups, smoothies, and popsicles count. Many adults need 8–12 cups a day.">
                  <Slider value={dr.fluids} onChange={(_, v) => app.setDraft({ fluids: v as number })} min={0} max={14} step={1} color="secondary" aria-labelledby="fl-l" />
                </Field>
              </>}

              {step === 5 && <>
                <p style={{ margin: 0, fontSize: 15, color: muted }}>Pulled from today’s medication reminders. Anything you’ve already marked as taken is checked.</p>
                <div role="group" aria-label="Medications taken today" style={{ display: 'flex', flexDirection: 'column', borderTop: rule }}>
                  {app.todayMeds.map(r => (
                    <label key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', borderBottom: hair, cursor: 'pointer' }}>
                      <Checkbox checked={dr.meds.includes(r.title)} onChange={() => app.toggleIn('meds', r.title)} />
                      <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                        <span style={{ fontWeight: 700, fontSize: 15 }}>{r.title}</span>
                        <span style={{ fontSize: 13, color: muted }}>{fmtTime(r.time) + ' · ' + r.detail}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {!app.todayMeds.length && <p style={{ margin: 0, fontSize: 14 }}>No medication reminders today. Add them in Reminders and they’ll show up here.</p>}
              </>}

              {step === 6 && <>
                <DefList rows={rowsFor(dr)} />
                <div style={{ fontSize: 13, color: muted }}>
                  {isCaregiver ? 'Will be saved as logged by ' + (caregiver ? caregiver.name : 'your caregiver') + ' (caregiver).' : 'Will be saved as logged by ' + first + '.'}
                </div>
              </>}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '16px 20px', borderTop: rule }}>
              <Button variant="text" color="secondary" onClick={app.backStep} disabled={step === 0}><BtnLabel icon="back">Back</BtnLabel></Button>
              {step < 6
                ? <Button variant="contained" onClick={app.nextStep}><BtnLabel iconAfter="arrow" gap={10}>{step === 3 && !dr.symptoms.length ? 'Nothing today' : 'Next'}</BtnLabel></Button>
                : <Button variant="contained" onClick={app.saveCheckin} disabled={app.saving} aria-busy={app.saving}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>{app.saving && <CircularProgress size={16} color="inherit" />}{app.saving ? 'Saving…' : 'Save check-in'}</span>
                  </Button>}
            </div>
          </> : te && (
            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Kicker icon="check">Checked in · {todayShort}</Kicker>
              <h2 id="step-h" style={h2Style(28)}>{moodLine(te.mood)}</h2>
              <DefList rows={rowsFor(te)} />
              <div><Button variant="outlined" color="secondary" onClick={app.startCheckin}><BtnLabel icon="pencil">Edit today</BtnLabel></Button></div>
            </div>
          )}
        </section>

        <section aria-labelledby="hist-h" style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h2 id="hist-h" style={h2Style(24, { letterSpacing: '-0.015em' })}>Two weeks at a glance</h2>
            <StatRow top={inkRule} valueSize={26} items={[
              { k: 'Avg pain', v: avgOf(last14, e => e.pain) }, { k: 'Avg energy', v: avgOf(last14, e => e.energy) }, { k: 'Avg sleep', v: avgOf(last14, e => e.sleepHours) + ' h' },
            ]} />
            <PainEnergyBars days={chart} height={110} gap={4} barWidth="45%" labelSize={10} highlightToday
              label={'14-day bar chart. Average pain ' + avgOf(last14, e => e.pain) + ', average energy ' + avgOf(last14, e => e.energy) + ', out of 10.'} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ margin: '0 0 8px', fontWeight: 800, fontSize: 18 }}>Past entries</h3>
            {history.map(e => (
              <article key={e.id} style={{ display: 'grid', gridTemplateColumns: '96px 1fr', gap: 12, padding: '14px 0', borderTop: rule }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 14 }}>{e.date === today ? 'Today' : fmtDate(e.date)}</div>
                  <div style={{ fontSize: 12, color: muted }}>{e.by === 'caregiver' ? 'Logged by ' + (e.byName || cgFirst) : ''}</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 14px', fontSize: 14 }}>
                    <span style={{ fontWeight: 800 }}>{e.mood}</span><span>Pain {e.pain}</span><span>Energy {e.energy}</span><span>Sleep {e.sleepHours} h</span><span>Appetite: {e.appetite}</span>
                  </div>
                  <div style={{ fontSize: 13, color: muted }}>{e.symptoms.length ? e.symptoms.join(', ') : 'No symptoms noted'}</div>
                </div>
              </article>
            ))}
            <div style={{ borderTop: rule, paddingTop: 8 }}>
              <Button variant="text" color="secondary" onClick={() => setHistAll(!histAll)}>{histAll ? 'Show fewer' : 'Show all ' + entries.length + ' entries'}</Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
