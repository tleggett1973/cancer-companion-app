// App shell: sidebar on wide screens; top bar, bottom navigation and a menu drawer on phones.
import type { ReactNode } from 'react';
import { Alert, AppBar, Avatar, Badge, BottomNavigation, BottomNavigationAction, Button, Drawer, IconButton, ListItemButton, Skeleton, Snackbar, Toolbar } from '@mui/material';
import { firstName, initialsOf } from './lib/text';
import { occurs } from './lib/dates';
import { useApp, type View } from './state/AppContext';
import { ThemeRoot } from './theme/ThemeRoot';
import { Icon, type IconName } from './components/Icon';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ReminderDialog } from './components/ReminderDialog';
import { AccountDeletedScreen, SettingsDrawer } from './components/SettingsDrawer';
import { muted, rule } from './components/ui';
import { TodayView } from './views/TodayView';
import { JournalView } from './views/JournalView';
import { RemindersView } from './views/RemindersView';
import { GuidesView } from './views/GuidesView';
import { RecipesView } from './views/RecipesView';
import { StoriesView } from './views/StoriesView';
import { GroupsView } from './views/GroupsView';

const NAV: [View, string, IconName][] = [['today', 'Today', 'home'], ['journal', 'Journal', 'journal'], ['reminders', 'Reminders', 'bell'], ['guides', 'Guides', 'guide'], ['recipes', 'Recipes', 'utensils'], ['stories', 'Stories', 'quote'], ['groups', 'Support groups', 'users']];
const TITLES = Object.fromEntries(NAV.map(([v, l]) => [v, l])) as Record<View, string>;
const VIEW_EL: Record<View, () => ReactNode> = {
  today: () => <TodayView />, journal: () => <JournalView />, reminders: () => <RemindersView />, guides: () => <GuidesView />,
  recipes: () => <RecipesView />, stories: () => <StoriesView />, groups: () => <GroupsView />,
};

function useRemindersLeft() {
  const { reminders, today } = useApp();
  return reminders.filter(r => occurs(r, today) && !r.doneDates.includes(today)).length;
}

function Brand({ padding }: { padding: string }) {
  const { role, profile, caregiver } = useApp();
  const line = role === 'caregiver' ? (caregiver ? firstName(caregiver.name) : 'Caregiver') + ' · caring for ' + firstName(profile.name) : profile.name + ' · Denver, CO';
  return (
    <div style={{ padding, display: 'flex', alignItems: 'flex-start', gap: 12, borderBottom: rule }}>
      <div style={{ width: 14, height: 14, background: 'var(--color-accent)', marginTop: 4, flex: 'none' }} />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 21, lineHeight: 1.02, letterSpacing: '-0.02em' }}>Cancer<br />Companion</div>
        <div style={{ fontSize: 12, color: muted, marginTop: 8 }}>{line}</div>
      </div>
    </div>
  );
}

function NavContent({ brandPadding, urgentTail }: { brandPadding: string; urgentTail: string }) {
  const app = useApp();
  const left = useRemindersLeft();
  return <>
    <Brand padding={brandPadding} />
    <div style={{ padding: '8px 0' }}>
      {NAV.map(([id, label, icon]) => (
        <ListItemButton key={id} selected={app.view === id} onClick={() => app.go(id)} aria-current={app.view === id ? 'page' : undefined}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%', padding: 4 }}>
            <Icon icon={icon} size={20} />
            <span style={{ fontWeight: 700, fontSize: 15, flex: 1 }}>{label}</span>
            {id === 'reminders' && left > 0 && (
              <span aria-label={left + ' reminders left today'} style={{ minWidth: 22, height: 22, padding: '0 6px', background: 'var(--color-accent)', color: 'var(--color-on-accent)', fontSize: 12, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{left}</span>
            )}
          </div>
        </ListItemButton>
      ))}
    </div>
    <div style={{ marginTop: 'auto', borderTop: rule, padding: '8px 0' }}>
      <ListItemButton onClick={() => { app.setDrawer(false); app.setSettingsOpen(true); }} aria-haspopup="dialog">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%', padding: 4 }}>
          <Avatar variant="square" src={app.profile.avatar || undefined} alt="" sx={{ bgcolor: 'var(--color-accent)', color: 'var(--color-on-accent)', fontWeight: 800, fontFamily: 'inherit', width: 28, height: 28, fontSize: 12 }}>{initialsOf(app.profile.name)}</Avatar>
          <span style={{ fontWeight: 700, fontSize: 15, flex: 1 }}>Settings</span>
          <Icon icon="settings" size={18} />
        </div>
      </ListItemButton>
    </div>
    <div style={{ padding: 20, borderTop: rule, fontSize: 13, lineHeight: 1.45 }}>
      <div style={{ fontWeight: 800, marginBottom: 4, color: 'var(--color-accent-700)' }}>Urgent symptoms?</div>
      <div>A fever of 100.4°F or higher, trouble breathing, or new confusion: call your oncology team now{urgentTail}. For emergencies, call 911.</div>
    </div>
  </>;
}

function BottomNav() {
  const app = useApp();
  const left = useRemindersLeft();
  const value = (['today', 'journal', 'reminders', 'guides'] as View[]).includes(app.view) ? app.view : 'more';
  const items: [string, string, IconName][] = [['today', 'Today', 'home'], ['journal', 'Journal', 'journal'], ['reminders', 'Reminders', 'bell'], ['guides', 'Guides', 'guide'], ['more', 'More', 'menu']];
  return (
    <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 1100 }}>
      <BottomNavigation value={value} showLabels component="nav" aria-label="Primary" onChange={(_, v: string) => v === 'more' ? app.setDrawer(true) : app.go(v as View)}>
        {items.map(([v, l, ic]) => (
          <BottomNavigationAction key={v} value={v} label={l}
            icon={v === 'reminders' && left ? <Badge badgeContent={left} color="error"><Icon icon={ic} size={22} /></Badge> : <Icon icon={ic} size={22} />} />
        ))}
      </BottomNavigation>
    </div>
  );
}

function ToastHost() {
  const { toast: t, closeToast, wide } = useApp();
  if (!t) return null;
  return (
    <Snackbar key={t.key} open={t.open} autoHideDuration={t.sev === 'error' ? 8000 : 5000} onClose={(_, reason) => reason !== 'clickaway' && closeToast()}
      anchorOrigin={{ vertical: 'bottom', horizontal: wide ? 'left' : 'center' }} sx={wide ? { left: '280px !important' } : { bottom: '80px !important' }}>
      <Alert onClose={closeToast} severity={t.sev} variant="filled" role={t.sev === 'error' ? 'alert' : 'status'} sx={{ minWidth: 280, maxWidth: 520, fontWeight: 600 }}
        action={t.actionLabel && t.action ? <Button color="inherit" size="small" sx={{ fontWeight: 800, textDecoration: 'underline' }} onClick={() => { closeToast(); t.action!(); }}>{t.actionLabel}</Button> : undefined}>
        {t.msg}
      </Alert>
    </Snackbar>
  );
}

function LoadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading your companion" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Skeleton variant="text" width="30%" height={24} />
      <Skeleton variant="text" width="55%" height={64} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))', gap: 16 }}>
        {[1, 2, 3].map(k => <Skeleton key={k} variant="rectangular" height={220} />)}
      </div>
    </div>
  );
}

export function App() {
  const app = useApp();
  return (
    <ThemeRoot themeId={app.themeId} mode={app.resolvedMode}>
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'stretch', background: 'var(--color-bg)', color: 'var(--color-text)', fontFamily: 'var(--font-body)' }}>
        <a href="#main" className="skip-link" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>

        {app.wide && (
          <nav aria-label="Main" style={{ width: 256, flex: 'none', position: 'sticky', top: 0, height: '100vh', display: 'flex', flexDirection: 'column', borderRight: rule, overflowY: 'auto' }}>
            <NavContent brandPadding="24px 20px 20px" urgentTail=", day or night" />
          </nav>
        )}

        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          {!app.wide && (
            <AppBar position="sticky">
              <Toolbar>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}>
                  <IconButton edge="start" aria-label="Open menu" onClick={() => app.setDrawer(true)}><Icon icon="menu" size={22} /></IconButton>
                  <div style={{ width: 10, height: 10, background: 'var(--color-accent)', flex: 'none' }} />
                  <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 17, letterSpacing: '-0.01em', flex: 1 }}>{TITLES[app.view]}</div>
                  <IconButton edge="end" aria-label="Settings" aria-haspopup="dialog" onClick={() => app.setSettingsOpen(true)}><Icon icon="settings" size={22} /></IconButton>
                </div>
              </Toolbar>
            </AppBar>
          )}

          <main id="main" tabIndex={-1} style={{ flex: 1, width: '100%', maxWidth: 1180, padding: 'clamp(20px,4vw,48px) clamp(16px,4vw,48px) 112px', outline: 'none', boxSizing: 'border-box' }}>
            {!app.ready ? <LoadingSkeleton /> : <ErrorBoundary key={app.view} label={TITLES[app.view]}>{VIEW_EL[app.view]()}</ErrorBoundary>}
          </main>

          {!app.wide && <BottomNav />}
        </div>
      </div>

      <Drawer open={app.drawer} onClose={() => app.setDrawer(false)} anchor="left">
        <nav aria-label="Main" style={{ width: 280, display: 'flex', flexDirection: 'column', minHeight: '100%', background: 'var(--color-bg)' }}>
          <NavContent brandPadding="20px" urgentTail="" />
        </nav>
      </Drawer>

      <ReminderDialog />
      <SettingsDrawer />
      {app.accountDeleted && <AccountDeletedScreen />}
      <ToastHost />
    </ThemeRoot>
  );
}
