// Add or edit a reminder. Labels adapt to the type; validation errors show inline.
import { useEffect, useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import type { Reminder, ReminderType, Repeat } from '../data/types';
import { useApp } from '../state/AppContext';

type Form = Pick<Reminder, 'type' | 'title' | 'detail' | 'date' | 'time' | 'repeat'>;
type Errors = Partial<Record<'title' | 'date' | 'time', string>>;

const REPEATS: [Repeat, string][] = [['once', 'One time'], ['daily', 'Every day'], ['weekly', 'Every week'], ['3weeks', 'Every 3 weeks']];

export function ReminderDialog() {
  const { remDialog, closeReminder, saveReminder, today, wide } = useApp();
  const { open, editing, type } = remDialog;
  const [form, setForm] = useState<Form>({ type: 'medication', title: '', detail: '', date: '', time: '09:00', repeat: 'daily' });
  const [err, setErr] = useState<Errors>({});

  useEffect(() => {
    if (!open) return;
    setErr({});
    setForm(editing
      ? { type: editing.type, title: editing.title, detail: editing.detail, date: editing.date, time: editing.time, repeat: editing.repeat }
      : { type, title: '', detail: '', date: today, time: type === 'appointment' ? '10:00' : '09:00', repeat: type === 'medication' ? 'daily' : 'once' });
  }, [open, editing, type, today]);

  const set = (k: keyof Form) => (e: { target: { value: string } }) => { const v = e.target.value; setForm(f => ({ ...f, [k]: v })); setErr(x => ({ ...x, [k]: undefined })); };

  const save = () => {
    const e: Errors = {};
    if (!form.title.trim()) e.title = form.type === 'medication' ? 'Enter the medication name.' : 'Give this reminder a name.';
    else if (form.title.length > 60) e.title = 'Keep it under 60 characters.';
    if (!form.time) e.time = 'Choose a time.';
    if (!form.date) e.date = 'Choose a date.';
    else if (form.repeat === 'once' && form.date < today) e.date = 'Choose today or a later date.';
    if (Object.keys(e).length) return setErr(e);
    saveReminder({ ...form, id: editing ? editing.id : 'r' + Date.now(), title: form.title.trim(), detail: form.detail.trim(), doneDates: editing ? editing.doneDates : [] });
  };

  const labels = form.type === 'medication'
    ? { title: 'Medication name', detail: 'Dose and instructions', detailHelp: 'For example: 2 tablets with food', date: 'Start date' }
    : form.type === 'appointment'
      ? { title: 'Appointment', detail: 'Location and notes', detailHelp: 'For example: bring insurance card', date: 'Date' }
      : { title: 'Reminder', detail: 'Notes', detailHelp: 'Optional', date: form.repeat === 'once' ? 'Date' : 'Start date' };

  return (
    <Dialog open={open} onClose={closeReminder} fullWidth maxWidth="sm" fullScreen={!wide} aria-labelledby="remd-title">
      <DialogTitle id="remd-title">{editing ? 'Edit reminder' : 'New reminder'}</DialogTitle>
      <DialogContent dividers>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingTop: 4 }}>
          <ToggleButtonGroup value={form.type} exclusive fullWidth aria-label="Reminder type"
            onChange={(_, v: ReminderType | null) => v && setForm(f => ({ ...f, type: v, repeat: editing ? f.repeat : v === 'medication' ? 'daily' : 'once' }))}>
            <ToggleButton value="medication">Medication</ToggleButton>
            <ToggleButton value="appointment">Appointment</ToggleButton>
            <ToggleButton value="other">Other</ToggleButton>
          </ToggleButtonGroup>
          <TextField label={labels.title} value={form.title} onChange={set('title')} error={!!err.title} helperText={err.title} required fullWidth autoFocus />
          <TextField label={labels.detail} value={form.detail} onChange={set('detail')} helperText={labels.detailHelp} fullWidth />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 16 }}>
            <TextField label={labels.date} type="date" value={form.date} onChange={set('date')} error={!!err.date} helperText={err.date} required fullWidth InputLabelProps={{ shrink: true }} />
            <TextField label="Time" type="time" value={form.time} onChange={set('time')} error={!!err.time} helperText={err.time} required fullWidth InputLabelProps={{ shrink: true }} />
            <TextField label="Repeats" value={form.repeat} onChange={set('repeat')} fullWidth select SelectProps={{ native: true }}>
              {REPEATS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </TextField>
          </div>
        </div>
      </DialogContent>
      <DialogActions>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, width: '100%', padding: '4px 8px' }}>
          <Button variant="text" color="secondary" onClick={closeReminder}>Cancel</Button>
          <Button variant="contained" onClick={save}>Save reminder</Button>
        </div>
      </DialogActions>
    </Dialog>
  );
}
