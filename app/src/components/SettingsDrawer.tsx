// Settings panel: profile, caregiver, password, appearance (mode + 10 themes) and account deletion.
import { Fragment, useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Avatar, Button, ButtonBase, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Drawer, IconButton, LinearProgress, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { MAX_PHOTO_BYTES, cropToSquare } from '../lib/image';
import { EMAIL_RE, firstName, initialsOf, pwHash } from '../lib/text';
import { useApp, type AppearanceMode, type Person } from '../state/AppContext';
import { THEMES, palette } from '../theme/themes';
import { Icon } from './Icon';
import { BtnLabel, inkRule, kickerStyle, muted, rule } from './ui';

const avatarSx = { bgcolor: 'var(--color-accent)', color: 'var(--color-on-accent)', fontWeight: 800, fontFamily: 'inherit' };
const h3 = { margin: 0, fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 20, letterSpacing: '-0.015em' } as const;

function Section({ id, title, intro, children, border = inkRule }: { id: string; title: string; intro?: ReactNode; children: ReactNode; border?: string }) {
  return (
    <section aria-labelledby={id} style={{ padding: '20px 24px 24px', display: 'flex', flexDirection: 'column', gap: 16, borderBottom: border }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <h3 id={id} style={h3}>{title}</h3>
        {intro && <div style={{ fontSize: 13, color: muted }}>{intro}</div>}
      </div>
      {children}
    </section>
  );
}

function BusyLabel({ busy, label, busyLabel = 'Saving…' }: { busy: boolean; label: string; busyLabel?: string }) {
  return <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>{busy && <CircularProgress size={16} color="inherit" />}{busy ? busyLabel : label}</span>;
}

/** Hidden file input plus the validation/crop pipeline shared by both avatars. */
function usePhotoPicker(onPhoto: (url: string) => void) {
  const { showToast } = useApp();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (!/^image\//.test(f.type)) return showToast('That file isn’t an image. Choose a JPG or PNG.', 'error');
    if (f.size > MAX_PHOTO_BYTES) return showToast('That photo is over 8 MB. Choose a smaller one.', 'error');
    setBusy(true);
    cropToSquare(f).then(url => setTimeout(() => { setBusy(false); onPhoto(url); }, 400),
      () => { setBusy(false); showToast('Couldn’t read that photo. Try a different file.', 'error'); });
  };
  const input = <input type="file" accept="image/*" ref={ref} onChange={onFile} tabIndex={-1} aria-hidden="true" style={{ display: 'none' }} />;
  return { busy, pick: () => ref.current?.click(), input };
}

function validatePerson(name: string, email: string, who: 'you' | 'caregiver', ownEmail?: string) {
  const err: { name?: string; email?: string } = {};
  if (!name) err.name = who === 'you' ? 'Enter your name.' : 'Enter your caregiver’s name.';
  else if (name.length > 60) err.name = 'Keep it under 60 characters.';
  if (!email) err.email = 'Enter an email address.';
  else if (!EMAIL_RE.test(email)) err.email = 'Enter a valid email, like name@example.com.';
  else if (ownEmail && email.toLowerCase() === ownEmail.toLowerCase()) err.email = 'Use a different email from your own account.';
  return err;
}

function ProfileSection() {
  const { profile, setProfile, showToast } = useApp();
  const [form, setForm] = useState({ name: profile.name, email: profile.email });
  const [err, setErr] = useState<{ name?: string; email?: string }>({});
  const [saving, setSaving] = useState(false);
  const photo = usePhotoPicker(url => { setProfile(p => ({ ...p, avatar: url })); showToast('Profile photo updated.'); });
  const dirty = form.name.trim() !== profile.name || form.email.trim() !== profile.email;

  const save = (e: FormEvent) => {
    e.preventDefault();
    const name = form.name.trim().replace(/\s+/g, ' '), email = form.email.trim(), v = validatePerson(name, email, 'you');
    if (Object.keys(v).length) return setErr(v);
    setSaving(true);
    setTimeout(() => {
      const changed = email !== profile.email;
      setSaving(false); setProfile(p => ({ ...p, name, email })); setForm({ name, email });
      showToast(changed ? 'Profile saved. We sent a confirmation link to ' + email + '.' : 'Profile saved.');
    }, 700);
  };
  const removePhoto = () => {
    const old = profile.avatar;
    setProfile(p => ({ ...p, avatar: null }));
    showToast('Photo removed.', 'success', 'Undo', () => setProfile(p => ({ ...p, avatar: old })));
  };

  return (
    <Section id="prof-h" title="Profile">
      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
        <Avatar variant="square" src={profile.avatar || undefined} alt={'Profile photo of ' + profile.name} sx={{ ...avatarSx, width: 80, height: 80, fontSize: 28 }}>{initialsOf(profile.name)}</Avatar>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: 17, lineHeight: 1.2 }}>{profile.name}</div>
          <div style={{ fontSize: 13, color: muted, overflowWrap: 'anywhere' }}>{profile.email}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
            <Button size="small" variant="outlined" color="secondary" onClick={photo.pick} disabled={photo.busy}>
              <BtnLabel icon="upload" size={14} gap={6}>{photo.busy ? 'Processing…' : profile.avatar ? 'Change photo' : 'Upload photo'}</BtnLabel>
            </Button>
            {profile.avatar && <Button size="small" variant="text" color="secondary" onClick={removePhoto}>Remove</Button>}
          </div>
          {photo.input}
        </div>
      </div>
      {photo.busy && <LinearProgress aria-label="Processing photo" />}
      <div style={{ fontSize: 12, color: muted }}>JPG, PNG, or HEIC up to 8 MB. Cropped to a square.</div>
      <form onSubmit={save} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <TextField label="Name" value={form.name} onChange={e => { setForm({ ...form, name: e.target.value }); setErr({ ...err, name: undefined }); }}
          error={!!err.name} helperText={err.name} required fullWidth autoComplete="name" />
        <TextField label="Email address" type="email" value={form.email} onChange={e => { setForm({ ...form, email: e.target.value }); setErr({ ...err, email: undefined }); }}
          error={!!err.email} helperText={err.email || 'Used for sign-in and appointment emails.'} required fullWidth autoComplete="email" />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button type="submit" variant="contained" disabled={!dirty || saving} aria-busy={saving}><BusyLabel busy={saving} label="Save changes" /></Button>
          {dirty && <Button variant="text" color="secondary" onClick={() => { setForm({ name: profile.name, email: profile.email }); setErr({}); }}>Cancel</Button>}
        </div>
      </form>
    </Section>
  );
}

function CaregiverSection() {
  const { caregiver: c, setCaregiver, profile, showToast } = useApp();
  const [form, setForm] = useState({ name: c?.name || '', email: c?.email || '' });
  const [err, setErr] = useState<{ name?: string; email?: string }>({});
  const [saving, setSaving] = useState(false);
  const [adding, setAdding] = useState(false);
  const photo = usePhotoPicker(url => { setCaregiver(x => x && { ...x, avatar: url }); if (c) showToast(firstName(c.name) + '’s photo updated.'); });
  const dirty = c ? form.name.trim() !== c.name || form.email.trim() !== c.email : !!(form.name.trim() || form.email.trim());
  const showForm = !!c || adding;

  const save = (e: FormEvent) => {
    e.preventDefault();
    const name = form.name.trim().replace(/\s+/g, ' '), email = form.email.trim(), v = validatePerson(name, email, 'caregiver', profile.email);
    if (Object.keys(v).length) return setErr(v);
    setSaving(true);
    setTimeout(() => {
      const isNew = !c, prevEmail = c?.email;
      setCaregiver(x => ({ avatar: null, ...x, name, email }));
      setSaving(false); setAdding(false); setForm({ name, email });
      showToast(isNew ? name + ' added as your caregiver. We sent them an invite at ' + email + '.' : email !== prevEmail ? 'Caregiver saved. We sent an invite to ' + email + '.' : 'Caregiver saved.');
    }, 700);
  };
  const remove = () => {
    if (!c) return;
    const old: Person = c;
    setCaregiver(null); setForm({ name: '', email: '' }); setErr({}); setAdding(false);
    showToast(old.name + ' removed as caregiver.', 'success', 'Undo', () => { setCaregiver(old); setForm({ name: old.name, email: old.email }); });
  };
  const removePhoto = () => {
    const old = c?.avatar || null;
    setCaregiver(x => x && { ...x, avatar: null });
    showToast('Photo removed.', 'success', 'Undo', () => setCaregiver(x => x && { ...x, avatar: old }));
  };

  return (
    <Section id="cg-h" title="Caregiver" intro="The person who helps you day to day. Their name appears when you switch to “I’m a caregiver” and on check-ins they log.">
      {c ? <>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <Avatar variant="square" src={c.avatar || undefined} alt={'Photo of ' + c.name} sx={{ ...avatarSx, bgcolor: 'var(--color-text)', color: 'var(--color-bg)', width: 64, height: 64, fontSize: 22 }}>{initialsOf(c.name)}</Avatar>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 17, lineHeight: 1.2 }}>{c.name}</div>
            <div style={{ fontSize: 13, color: muted, overflowWrap: 'anywhere' }}>{c.email}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 2 }}>
              <Button size="small" variant="outlined" color="secondary" onClick={photo.pick} disabled={photo.busy}>
                <BtnLabel icon="upload" size={14} gap={6}>{photo.busy ? 'Processing…' : c.avatar ? 'Change photo' : 'Upload photo'}</BtnLabel>
              </Button>
              {c.avatar && <Button size="small" variant="text" color="secondary" onClick={removePhoto}>Remove photo</Button>}
            </div>
          </div>
        </div>
        {photo.busy && <LinearProgress aria-label="Processing caregiver photo" />}
      </> : <div style={{ background: 'var(--color-surface)', padding: '14px 16px', fontSize: 14 }}>No caregiver added. Add one so their name shows in caregiver view.</div>}
      {photo.input}
      {showForm && (
        <form onSubmit={save} noValidate aria-label="Caregiver details" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <TextField label="Caregiver name" value={form.name} onChange={e => { setForm({ ...form, name: e.target.value }); setErr({ ...err, name: undefined }); }} error={!!err.name} helperText={err.name} required fullWidth />
          <TextField label="Caregiver email" type="email" value={form.email} onChange={e => { setForm({ ...form, email: e.target.value }); setErr({ ...err, email: undefined }); }}
            error={!!err.email} helperText={err.email || 'We’ll send an invite so they can help manage reminders and check-ins.'} required fullWidth />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button type="submit" variant="contained" disabled={!dirty || saving} aria-busy={saving}><BusyLabel busy={saving} label={c ? 'Save caregiver' : 'Add caregiver'} /></Button>
            {(c ? dirty : true) && <Button variant="text" color="secondary" onClick={() => { setForm({ name: c?.name || '', email: c?.email || '' }); setErr({}); setAdding(false); }}>Cancel</Button>}
          </div>
        </form>
      )}
      {c && <div><Button variant="text" color="error" size="small" onClick={remove}>Remove caregiver</Button></div>}
      {!c && !showForm && <div><Button variant="outlined" onClick={() => { setAdding(true); setForm({ name: '', email: '' }); setErr({}); }}>Add caregiver</Button></div>}
    </Section>
  );
}

function PasswordSection() {
  const { security: sec, setSecurity, profile, showToast } = useApp();
  const empty = { current: '', next: '', confirm: '' };
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [err, setErr] = useState<Partial<typeof empty>>({});
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const reset = () => { setOpen(false); setForm(empty); setErr({}); setShow(false); };
  const on = (k: keyof typeof empty) => (e: ChangeEvent<HTMLInputElement>) => { setForm({ ...form, [k]: e.target.value }); setErr({ ...err, [k]: undefined }); };

  const save = (e: FormEvent) => {
    e.preventDefault();
    const v: Partial<typeof empty> = {};
    if (sec && !form.current) v.current = 'Enter your current password.';
    else if (sec && pwHash(form.current) !== sec.hash) v.current = 'That doesn’t match your current password.';
    if (form.next.length < 8) v.next = 'Use at least 8 characters.';
    else if (!/[0-9\W_]/.test(form.next)) v.next = 'Add at least one number or symbol.';
    else if (sec && pwHash(form.next) === sec.hash) v.next = 'Choose a password different from your current one.';
    if (!v.next && form.confirm !== form.next) v.confirm = 'Passwords don’t match.';
    if (Object.keys(v).length) return setErr(v);
    setSaving(true);
    setTimeout(() => {
      setSecurity({ hash: pwHash(form.next), updated: new Date().toISOString() });
      setSaving(false); reset();
      showToast(sec ? 'Password changed.' : 'Password set. Use it with ' + profile.email + ' to sign in.');
    }, 700);
  };

  const status = sec ? 'Password set · last changed ' + new Date(sec.updated).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No password yet. Set one to sign in on other devices.';
  const type = show ? 'text' : 'password';
  return (
    <Section id="pw-h" title="Password" intro={<span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Icon icon="lock" size={14} />{status}</span>}>
      {!open ? <div><Button variant="outlined" onClick={() => { setOpen(true); setErr({}); }}>{sec ? 'Change password' : 'Set password'}</Button></div> : (
        <form onSubmit={save} noValidate aria-label="Set password" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {sec && <TextField label="Current password" type={type} value={form.current} onChange={on('current')} error={!!err.current} helperText={err.current} required fullWidth autoComplete="current-password" />}
          <TextField label="New password" type={type} value={form.next} onChange={on('next')} error={!!err.next} helperText={err.next || 'At least 8 characters, including a number or symbol.'} required fullWidth autoComplete="new-password" />
          <TextField label="Confirm new password" type={type} value={form.confirm} onChange={on('confirm')} error={!!err.confirm} helperText={err.confirm} required fullWidth autoComplete="new-password" />
          <div><Button size="small" variant="text" color="secondary" onClick={() => setShow(!show)} aria-pressed={show}><BtnLabel icon={show ? 'eyeOff' : 'eye'} size={14} gap={6}>{show ? 'Hide passwords' : 'Show passwords'}</BtnLabel></Button></div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button type="submit" variant="contained" disabled={saving} aria-busy={saving}><BusyLabel busy={saving} label={sec ? 'Change password' : 'Set password'} /></Button>
            <Button variant="text" color="secondary" onClick={reset}>Cancel</Button>
          </div>
        </form>
      )}
    </Section>
  );
}

function AppearanceSection() {
  const { themeId, appearance, resolvedMode, setAppearance, showToast } = useApp();
  const cur = THEMES.find(t => t.id === themeId) || THEMES[0];
  return <>
    <section aria-labelledby="mode-l" style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 10, borderBottom: rule }}>
      <h3 style={{ ...h3, margin: '0 0 4px' }}>Appearance</h3>
      <div id="mode-l" style={{ fontWeight: 800, fontSize: 16 }}>Mode</div>
      <ToggleButtonGroup value={appearance} exclusive fullWidth aria-labelledby="mode-l" onChange={(_, v: AppearanceMode | null) => v && setAppearance(a => ({ ...a, appearance: v }))}>
        <ToggleButton value="light"><BtnLabel icon="sun">Light</BtnLabel></ToggleButton>
        <ToggleButton value="dark"><BtnLabel icon="moon">Dark</BtnLabel></ToggleButton>
        <ToggleButton value="system"><BtnLabel icon="monitor">Device</BtnLabel></ToggleButton>
      </ToggleButtonGroup>
      <div style={{ fontSize: 13, color: muted }}>{appearance === 'system' ? 'Following your device: currently ' + resolvedMode + '.' : 'Dark mode can be easier on the eyes at night and during light sensitivity.'}</div>
    </section>
    <section aria-labelledby="ct-l" style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
        <div id="ct-l" style={{ fontWeight: 800, fontSize: 16 }}>Color theme</div>
        <div aria-live="polite" style={{ fontSize: 13, fontWeight: 600, color: muted }}>{cur.name + ' · ' + (resolvedMode === 'dark' ? 'Dark' : 'Light')}</div>
      </div>
      <div role="group" aria-labelledby="ct-l" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 10 }}>
        {THEMES.map(t => {
          const on = t.id === themeId, l = palette(t.id, 'light'), d = palette(t.id, 'dark');
          const swatch = (p: typeof l) => (
            <div style={{ background: p.bg, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 6, border: '1px solid ' + p.divider }}>
              <span style={{ fontWeight: 800, fontSize: 15, lineHeight: 1, color: p.text }}>Aa</span>
              <span style={{ display: 'flex', gap: 3 }}><span style={{ width: 18, height: 6, background: p.accent }} /><span style={{ width: 10, height: 6, background: p.text }} /></span>
            </div>
          );
          return (
            <ButtonBase key={t.id} onClick={() => setAppearance(a => ({ ...a, themeId: t.id }))} aria-pressed={on} aria-label={t.name + ' theme, ' + t.desc + (on ? ', selected' : '')}
              sx={{ display: 'block', width: '100%', border: on ? '2px solid var(--color-text)' : '2px solid var(--color-divider)', backgroundColor: on ? 'var(--color-surface)' : 'transparent', '&:hover': { borderColor: 'var(--color-text)' } }}>
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'left', padding: 8 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', height: 56 }}>{swatch(l)}{swatch(d)}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                  <div style={{ minWidth: 0 }}><div style={{ fontWeight: 800, fontSize: 14 }}>{t.name}</div><div style={{ fontSize: 12, color: muted }}>{t.desc}</div></div>
                  {on && <span style={{ width: 20, height: 20, flex: 'none', background: 'var(--color-accent)', color: 'var(--color-on-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon icon="check" size={14} stroke={3} /></span>}
                </div>
              </div>
            </ButtonBase>
          );
        })}
      </div>
    </section>
    <div style={{ padding: '16px 24px', borderTop: rule, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
      <span style={{ fontSize: 13, color: muted }}>Saved on this device.</span>
      <Button variant="text" color="secondary" onClick={() => { setAppearance({ themeId: 'modernist', appearance: 'light' }); showToast('Appearance reset to Modernist, light mode.'); }}>
        <BtnLabel icon="retry">Reset to default</BtnLabel>
      </Button>
    </div>
  </>;
}

function DeleteAccountDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile, caregiver, security, deleteAccount } = useApp();
  const [text, setText] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState<{ text?: string; pw?: string }>({});
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) { setText(''); setPw(''); setErr({}); } }, [open]);
  const confirmed = text.trim().toUpperCase() === 'DELETE';

  const confirm = () => {
    const v: typeof err = {};
    if (security && pwHash(pw) !== security.hash) v.pw = pw ? 'That password isn’t right.' : 'Enter your password.';
    if (!confirmed) v.text = 'Type DELETE to confirm.';
    if (Object.keys(v).length) return setErr(v);
    setBusy(true);
    setTimeout(() => { setBusy(false); onClose(); deleteAccount(); }, 900);
  };

  return (
    <Dialog open={open} onClose={() => !busy && onClose()} fullWidth maxWidth="xs" aria-labelledby="del-title" aria-describedby="del-desc">
      <DialogTitle id="del-title"><span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ color: 'var(--color-accent)' }}><Icon icon="alert" size={22} /></span>Delete your account?</span></DialogTitle>
      <DialogContent dividers>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div id="del-desc" style={{ fontSize: 15, lineHeight: 1.5 }}>This permanently deletes everything for {profile.name}:</div>
          <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.6 }}>
            <li>Your profile and photo</li>
            <li>{caregiver ? caregiver.name + ' as your caregiver' : 'Caregiver details'}</li>
            <li>All check-ins and journal history</li>
            <li>Reminders and saved recipes</li>
          </ul>
          <div style={{ fontSize: 14, lineHeight: 1.5 }}>If you want a copy for your care team, copy your journal summary first.</div>
          {security && <TextField label="Your password" type="password" value={pw} onChange={e => { setPw(e.target.value); setErr({ ...err, pw: undefined }); }} error={!!err.pw} helperText={err.pw} fullWidth autoComplete="current-password" />}
          <TextField label="Type DELETE to confirm" value={text} onChange={e => { setText(e.target.value); setErr({ ...err, text: undefined }); }}
            error={!!err.text} helperText={err.text || 'This step makes sure it’s intentional.'} fullWidth autoComplete="off" />
        </div>
      </DialogContent>
      <DialogActions>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, width: '100%', padding: '4px 8px', flexWrap: 'wrap' }}>
          <Button variant="text" color="secondary" onClick={onClose} disabled={busy}>Keep account</Button>
          <Button variant="contained" color="error" onClick={confirm} disabled={busy || !confirmed} aria-busy={busy}><BusyLabel busy={busy} label="Delete permanently" busyLabel="Deleting…" /></Button>
        </div>
      </DialogActions>
    </Dialog>
  );
}

export function SettingsDrawer() {
  const { settingsOpen, setSettingsOpen } = useApp();
  const [delOpen, setDelOpen] = useState(false);
  const [gen, setGen] = useState(0);
  useEffect(() => { if (settingsOpen) setGen(g => g + 1); }, [settingsOpen]);
  const close = () => setSettingsOpen(false);
  return <>
    <Drawer open={settingsOpen} onClose={close} anchor="right">
      <div role="dialog" aria-modal="true" aria-labelledby="set-title" style={{ width: 'min(100vw,440px)', minHeight: '100%', display: 'flex', flexDirection: 'column', background: 'var(--color-bg)', color: 'var(--color-text)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '16px 16px 16px 24px', borderBottom: rule }}>
          <div>
            <div style={kickerStyle}>Account</div>
            <h2 id="set-title" style={{ margin: '4px 0 0', fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 26, letterSpacing: '-0.02em' }}>Settings</h2>
          </div>
          <IconButton aria-label="Close settings" onClick={close}><Icon icon="x" size={20} /></IconButton>
        </div>
        {/* Forms remount each time the panel opens, so they start from the saved values. */}
        <Fragment key={gen}>
          <ProfileSection />
          <CaregiverSection />
          <PasswordSection />
          <AppearanceSection />
        </Fragment>
        <section aria-labelledby="del-h" style={{ marginTop: 'auto', padding: '20px 24px 28px', display: 'flex', flexDirection: 'column', gap: 12, borderTop: inkRule }}>
          <h3 id="del-h" style={h3}>Delete account</h3>
          <div style={{ fontSize: 13, color: muted }}>Permanently removes your profile, caregiver, check-ins, reminders, and saved recipes. This can’t be undone.</div>
          <div><Button variant="outlined" color="error" onClick={() => setDelOpen(true)}><BtnLabel icon="trash">Delete account</BtnLabel></Button></div>
        </section>
      </div>
    </Drawer>
    <DeleteAccountDialog open={delOpen} onClose={() => setDelOpen(false)} />
  </>;
}

export function AccountDeletedScreen() {
  const startOver = () => { window.location.hash = ''; window.location.reload(); };
  return (
    <div role="alertdialog" aria-labelledby="gone-h" style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'var(--color-bg)', color: 'var(--color-text)', display: 'flex', alignItems: 'center', padding: 24 }}>
      <div style={{ maxWidth: 440, display: 'flex', flexDirection: 'column', gap: 16, borderTop: inkRule, paddingTop: 20 }}>
        <h2 id="gone-h" style={{ margin: 0, fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 32, letterSpacing: '-0.02em', lineHeight: 1.1 }}>Your account has been deleted.</h2>
        <div style={{ fontSize: 15, lineHeight: 1.5, color: muted }}>Your information has been removed from this device. We’re thinking of you and the people who care for you.</div>
        <div><Button variant="contained" onClick={startOver} autoFocus>Start over</Button></div>
      </div>
    </div>
  );
}
