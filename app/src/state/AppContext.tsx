// App-wide state: persisted records (profile, caregiver, journal, reminders, favorites, appearance),
// navigation, the daily check-in flow, the reminder dialog and toasts. Views keep their own filter state.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import seed from '../data/seed';
import type { CheckinDraft, JournalEntry, MealDbRecipe, Recipe, Reminder, ReminderType } from '../data/types';
import { fmtDate, fmtTime, isoDate, occurs } from '../lib/dates';
import * as mealdb from '../lib/mealdb';
import { clearAll, load, save, type StorageKey } from '../lib/storage';
import { firstName } from '../lib/text';
import type { Mode } from '../theme/themes';

export const VIEWS = ['today', 'journal', 'reminders', 'guides', 'recipes', 'stories', 'groups'] as const;
export type View = (typeof VIEWS)[number];
export type Role = 'patient' | 'caregiver';
export type AppearanceMode = Mode | 'system';
export type Severity = 'success' | 'error' | 'info' | 'warning';

export interface Person { name: string; email: string; avatar: string | null }
export interface Security { hash: string; updated: string }
export interface Toast { msg: string; sev: Severity; actionLabel?: string; action?: () => void; key: number; open: boolean }
export interface RemDialogState { open: boolean; editing: Reminder | null; type: ReminderType }
type LoadStatus = 'idle' | 'loading' | 'done' | 'error';

const DEFAULT_PROFILE: Person = { name: 'Stephanie Gregory', email: 'stephanie.gregory@example.com', avatar: null };
const DEFAULT_CAREGIVER: Person = { name: 'Marco Gregory', email: 'marco.gregory@example.com', avatar: null };

const params = new URLSearchParams(window.location.search);
/** `?simulateErrors=1` makes the first check-in save, recipe load and group search fail, to exercise error states. */
export const SIMULATE_ERRORS = params.get('simulateErrors') === '1' || import.meta.env.VITE_SIMULATE_ERRORS === 'true';

const blankDraft = (): CheckinDraft => ({ mood: null, pain: 2, energy: 5, sleepHours: 7, sleepQuality: null, symptoms: [], appetite: null, meals: [], fluids: 6, meds: [] });

function readHash(): { view: View; articleId: string | null } {
  const [v, a] = window.location.hash.replace(/^#\/?/, '').split('/');
  const view = (VIEWS as readonly string[]).includes(v) ? (v as View) : 'today';
  return { view, articleId: view === 'guides' && a ? decodeURIComponent(a) : null };
}

/** useState that writes through to localStorage after the first render. */
function usePersisted<T>(key: StorageKey, init: () => T, onFail: () => void) {
  const [value, setValue] = useState<T>(init);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!save(key, value)) onFail();
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return [value, setValue] as const;
}

function useAppState() {
  // ── toasts
  const [toastState, setToast] = useState<Toast | null>(null);
  const toast = useCallback((msg: string, sev: Severity = 'success', actionLabel?: string, action?: () => void) =>
    setToast({ msg, sev, actionLabel, action, key: Date.now(), open: true }), []);
  const closeToast = useCallback(() => setToast(t => t && { ...t, open: false }), []);
  const storageFail = useCallback(() => toast('Couldn’t save on this device. Storage may be full.', 'error'), [toast]);

  // ── layout and navigation
  const [wide, setWide] = useState(() => window.innerWidth >= 900);
  const [drawer, setDrawer] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [{ view, articleId }, setRoute] = useState(readHash);
  const [guideTab, setGuideTab] = useState<'stage4' | 'living' | 'nutrition'>(() => {
    const a = readHash().articleId, g = a && seed.guides.find(x => x.id === a);
    return g ? g.cat : 'stage4';
  });
  useEffect(() => {
    const onResize = () => { const w = window.innerWidth >= 900; setWide(prev => { if (prev !== w) setDrawer(false); return w; }); };
    const onHash = () => setRoute(readHash());
    window.addEventListener('resize', onResize);
    window.addEventListener('hashchange', onHash);
    return () => { window.removeEventListener('resize', onResize); window.removeEventListener('hashchange', onHash); };
  }, []);
  const navigate = useCallback((v: View, article?: string | null) => {
    const hash = '#/' + v + (article ? '/' + encodeURIComponent(article) : '');
    if (window.location.hash !== hash) window.location.hash = hash;
    setRoute({ view: v, articleId: article || null });
    setDrawer(false);
  }, []);
  const go = useCallback((v: View) => {
    navigate(v);
    window.scrollTo(0, 0);
    setTimeout(() => document.getElementById('main')?.focus({ preventScroll: true }), 30);
  }, [navigate]);
  const openArticle = useCallback((id: string) => {
    const g = seed.guides.find(x => x.id === id);
    if (g) setGuideTab(g.cat);
    navigate('guides', id);
    window.scrollTo(0, 0);
  }, [navigate]);
  const closeArticle = useCallback(() => navigate('guides'), [navigate]);

  // ── appearance
  const [appearance, setAppearanceState] = usePersisted('appearance', () => {
    const a = load<{ themeId?: string; appearance?: AppearanceMode }>('appearance') || {};
    return { themeId: a.themeId || 'modernist', appearance: a.appearance || ('light' as AppearanceMode) };
  }, () => {});
  const [sysDark, setSysDark] = useState(() => !!window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return;
    const on = (e: MediaQueryListEvent) => setSysDark(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const resolvedMode: Mode = appearance.appearance === 'system' ? (sysDark ? 'dark' : 'light') : appearance.appearance;

  // ── account
  const [profile, setProfile] = usePersisted<Person>('profile', () => {
    const p = load<Person>('profile');
    return p && p.name ? p : DEFAULT_PROFILE;
  }, storageFail);
  const [caregiver, setCaregiverRaw] = useState<Person | null>(() => {
    const c = load<Person & { removed?: boolean }>('caregiver');
    return c && c.removed ? null : c && c.name ? c : DEFAULT_CAREGIVER;
  });
  const setCaregiver = useCallback((next: Person | null | ((c: Person | null) => Person | null)) => {
    setCaregiverRaw(prev => {
      const v = typeof next === 'function' ? next(prev) : next;
      if (!save('caregiver', v || { removed: true })) storageFail();
      return v;
    });
  }, [storageFail]);
  const [security, setSecurityRaw] = useState<Security | null>(() => { const s = load<Security>('security'); return s && s.hash ? s : null; });
  const setSecurity = useCallback((s: Security) => { save('security', s); setSecurityRaw(s); }, []);
  const [role, setRole] = useState<Role>('patient');
  useEffect(() => { if (!caregiver) setRole('patient'); }, [caregiver]);
  const [accountDeleted, setAccountDeleted] = useState(false);
  const deleteAccount = useCallback(() => { clearAll(); setSettingsOpen(false); setAccountDeleted(true); }, []);

  // ── journal and reminders
  const [today, setToday] = useState(() => isoDate(new Date()));
  useEffect(() => { // roll over at midnight if the app stays open
    const t = setInterval(() => setToday(isoDate(new Date())), 60_000);
    return () => clearInterval(t);
  }, []);
  const seedBase = useMemo(() => { const b = new Date(); b.setHours(12, 0, 0, 0); return b; }, []);
  const [entries, setEntries] = usePersisted<JournalEntry[]>('entries', () => {
    const e = load<JournalEntry[]>('entries'); return Array.isArray(e) ? e : seed.entries(seedBase);
  }, storageFail);
  const [reminders, setReminders] = usePersisted<Reminder[]>('reminders', () => {
    const r = load<Reminder[]>('reminders'); return Array.isArray(r) ? r : seed.reminders(seedBase);
  }, storageFail);

  const todayEntry = entries.find(e => e.date === today);
  const todayMeds = useMemo(() => {
    const seen: Record<string, boolean> = {};
    return reminders.filter(r => r.type === 'medication' && occurs(r, today)).sort((a, b) => a.time.localeCompare(b.time))
      .filter(r => (seen[r.title] ? false : (seen[r.title] = true)));
  }, [reminders, today]);

  const [checkin, setCheckin] = useState(false);
  const [step, setStep] = useState(0);
  const [draft, setDraftState] = useState<CheckinDraft | null>(null);
  const [stepError, setStepError] = useState('');
  const [saving, setSaving] = useState(false);
  const saveFailOnce = useRef(SIMULATE_ERRORS);

  const startCheckin = useCallback(() => {
    const doneMeds = reminders.filter(r => r.type === 'medication' && r.doneDates.includes(today)).map(r => r.title);
    const ex = entries.find(e => e.date === today);
    setDraftState(ex
      ? { ...ex, symptoms: [...ex.symptoms], meals: [...ex.meals], meds: [...new Set([...ex.meds, ...doneMeds])] }
      : { ...blankDraft(), meds: [...new Set(doneMeds)] });
    setCheckin(true); setStep(0); setStepError('');
    if (view !== 'journal') go('journal');
  }, [reminders, entries, today, view, go]);
  const setDraft = useCallback((p: Partial<CheckinDraft>) => { setDraftState(d => ({ ...(d || blankDraft()), ...p })); setStepError(''); }, []);
  const toggleIn = useCallback((k: 'symptoms' | 'meals' | 'meds', v: string) => setDraftState(d => {
    const base = d || blankDraft(), a = base[k];
    return { ...base, [k]: a.includes(v) ? a.filter(x => x !== v) : [...a, v] };
  }), []);
  const nextStep = useCallback(() => {
    if (step === 0 && !(draft || blankDraft()).mood) return setStepError('Choose one to continue.');
    setStep(s => Math.min(6, s + 1)); setStepError('');
  }, [step, draft]);
  const backStep = useCallback(() => { setStep(s => Math.max(0, s - 1)); setStepError(''); }, []);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const saveCheckin = useCallback(function attempt() {
    setSaving(true);
    setTimeout(() => {
      if (saveFailOnce.current) {
        saveFailOnce.current = false; setSaving(false);
        return toast('Couldn’t save your check-in. Check your connection and try again.', 'error', 'Retry', attempt);
      }
      const e: JournalEntry = { ...(draftRef.current || blankDraft()), id: 'e' + Date.now(), date: today, by: role,
        byName: role === 'caregiver' && caregiver ? firstName(caregiver.name) : undefined };
      setEntries(list => [e, ...list.filter(x => x.date !== today)]);
      setSaving(false); setCheckin(false); setStep(0);
      toast('Check-in saved. Thank you for taking the time.');
    }, 800);
  }, [today, role, caregiver, toast, setEntries]);

  const toggleDone = useCallback((r: Reminder) => {
    const was = r.doneDates.includes(today);
    setReminders(list => list.map(x => x.id === r.id ? { ...x, doneDates: was ? x.doneDates.filter(d => d !== today) : [...x.doneDates, today] } : x));
    if (r.type === 'medication' && !was) setDraftState(d => d && !d.meds.includes(r.title) ? { ...d, meds: [...d.meds, r.title] } : d);
    if (was) return;
    if (r.type === 'medication') {
      const has = !!todayEntry;
      toast(r.title + ' marked as taken.' + (has ? '' : ' It’s pre-checked in today’s check-in.'), 'success', has ? undefined : 'Check in', has ? undefined : startCheckin);
    } else toast('“' + r.title + '” done.');
  }, [today, todayEntry, toast, startCheckin, setReminders]);

  const [remDialog, setRemDialog] = useState<RemDialogState>({ open: false, editing: null, type: 'medication' });
  const openReminder = useCallback((type: ReminderType = 'medication') => setRemDialog({ open: true, editing: null, type }), []);
  const editReminder = useCallback((r: Reminder) => setRemDialog({ open: true, editing: r, type: r.type }), []);
  const closeReminder = useCallback(() => setRemDialog(d => ({ ...d, open: false })), []);
  const saveReminder = useCallback((rec: Reminder) => {
    setReminders(list => list.some(x => x.id === rec.id) ? list.map(x => x.id === rec.id ? rec : x) : [...list, rec]);
    setRemDialog(d => ({ ...d, open: false }));
    const when = rec.repeat === 'once' ? fmtDate(rec.date) + ' at ' + fmtTime(rec.time)
      : { daily: 'every day', weekly: 'every week', '3weeks': 'every 3 weeks' }[rec.repeat] + ' at ' + fmtTime(rec.time);
    toast('Reminder saved: ' + rec.title + ', ' + when + '.');
  }, [toast, setReminders]);
  const deleteReminder = useCallback((r: Reminder) => {
    let idx = -1;
    setReminders(list => { idx = list.findIndex(x => x.id === r.id); return list.filter(x => x.id !== r.id); });
    toast('Deleted “' + r.title + '”.', 'success', 'Undo', () => setReminders(list => { const a = [...list]; a.splice(idx < 0 ? a.length : idx, 0, r); return a; }));
  }, [toast, setReminders]);

  // ── guides
  const [savedGuides, setSavedGuides] = useState<string[]>([]);

  // ── recipes: favorites and TheMealDB
  const [favorites, setFavorites] = usePersisted('favorites', () => {
    const f = load<{ ids: string[]; meals: Record<string, MealDbRecipe> }>('favorites');
    return { ids: (f && f.ids) || [], meals: (f && f.meals) || {} };
  }, () => {});
  const toggleFav = useCallback((r: Recipe) => {
    const on = favorites.ids.includes(r.id);
    setFavorites(f => {
      const ids = on ? f.ids.filter(x => x !== r.id) : [...f.ids, r.id];
      const meals = { ...f.meals };
      if (on) delete meals[r.id]; else if (r.source === 'mealdb') meals[r.id] = r;
      return { ids, meals };
    });
    toast(on ? 'Removed “' + r.title + '” from favorites.' : 'Added “' + r.title + '” to favorites.', 'success',
      on ? 'Undo' : undefined, on ? () => setFavorites(f => ({ ids: [...f.ids, r.id], meals: r.source === 'mealdb' ? { ...f.meals, [r.id]: r } : f.meals })) : undefined);
  }, [favorites, toast, setFavorites]);

  const [mdb, setMdb] = useState<MealDbRecipe[]>([]);
  const [mdbStatus, setMdbStatus] = useState<LoadStatus>('idle');
  const mdbFailOnce = useRef(SIMULATE_ERRORS);
  const loadMealdb = useCallback((force?: boolean) => {
    setMdbStatus('loading');
    if (mdbFailOnce.current) { mdbFailOnce.current = false; setTimeout(() => setMdbStatus('error'), 900); return; }
    mealdb.seed({ force }).then(r => {
      setMdb(prev => { const seen: Record<string, 1> = {}; return [...r.meals, ...prev].filter(m => !seen[m.id] && (seen[m.id] = 1)); });
      setMdbStatus('done');
      if (force) toast('Loaded ' + r.meals.length + ' recipes from TheMealDB.');
    }, () => setMdbStatus('error'));
  }, [toast]);
  const addMdb = useCallback((list: MealDbRecipe[]) => setMdb(prev => {
    const seen = new Set(prev.map(m => m.id)); return [...prev, ...list.filter(m => !seen.has(m.id))];
  }), []);

  // ── boot: a short skeleton so the first paint isn't a flash of empty cards
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 500);
    loadMealdb();
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    ready, wide, drawer, setDrawer, settingsOpen, setSettingsOpen, view, go, articleId, openArticle, closeArticle, guideTab, setGuideTab,
    toast: toastState, showToast: toast, closeToast,
    themeId: appearance.themeId, appearance: appearance.appearance, resolvedMode, setAppearance: setAppearanceState,
    profile, setProfile, caregiver, setCaregiver, security, setSecurity, role, setRole, accountDeleted, deleteAccount,
    today, entries, reminders, todayEntry, todayMeds,
    checkin, step, draft: draft || blankDraft(), stepError, saving, startCheckin, setDraft, toggleIn, nextStep, backStep, saveCheckin,
    toggleDone, remDialog, openReminder, editReminder, closeReminder, saveReminder, deleteReminder,
    savedGuides, setSavedGuides,
    favorites, toggleFav, mdb, mdbStatus, loadMealdb, addMdb,
  };
}

export type AppState = ReturnType<typeof useAppState>;
const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const state = useAppState();
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside <AppProvider>');
  return v;
}

/** Names used throughout the UI, resolved for the current role. */
export function useNames() {
  const { profile, caregiver, role } = useApp();
  const first = firstName(profile.name);
  const cgFirst = caregiver ? firstName(caregiver.name) : 'your caregiver';
  return { fullName: profile.name, first, cgFirst, isCaregiver: role === 'caregiver' };
}
