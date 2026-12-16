// MUI v5 theme built from Modernist tokens, plus icon + error-boundary helpers.
(function () {
  const ICONS = {
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    journal: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    guide: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/><line x1="10" x2="8" y1="9" y2="9"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    quote: '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    lifebuoy: '<circle cx="12" cy="12" r="10"/><path d="m4.93 4.93 4.24 4.24"/><path d="m14.83 9.17 4.24-4.24"/><path d="m14.83 14.83 4.24 4.24"/><path d="m9.17 14.83-4.24 4.24"/><circle cx="12" cy="12" r="4"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
    calendar: '<rect width="18" height="18" x="3" y="4"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
    back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    link: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    video: '<path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    lock: '<rect width="18" height="11" x="3" y="11"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="m2 2 20 20"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    retry: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    monitor: '<rect width="20" height="14" x="2" y="3"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
    copy: '<rect width="14" height="14" x="8" y="8"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>'
  };

  // Each theme: light + dark palettes. bg/surface/text/muted/accent/accentText (text-safe accent on bg)/tint (accent wash)/onAccent
  const T = (id, name, desc, light, dark) => ({ id, name, desc, light, dark });
  const P = (bg, surface, text, muted, accent, accentText, tint, onAccent) => ({ bg, surface, text, muted, accent, accentText, tint, onAccent });
  const THEMES = [
    T('modernist', 'Modernist', 'Signal red on paper', P('#f3f2f2', '#eae9e9', '#201e1d', '#605d5d', '#ec3013', '#ae1800', '#fde4de', '#ffffff'), P('#1a1918', '#252322', '#efeeec', '#a8a4a1', '#ff5a3c', '#ff8a73', '#3a1d17', '#160b08')),
    T('harbor', 'Harbor', 'Deep blue, calm', P('#f2f4f6', '#e6eaee', '#15202b', '#52606d', '#1f5fbf', '#1a4f9e', '#dfe8f6', '#ffffff'), P('#0f1620', '#18212d', '#e8edf2', '#9aa8b6', '#6aa3ff', '#8fb9ff', '#1a2a44', '#0b1220')),
    T('sage', 'Sage', 'Soft green', P('#f3f4f0', '#e7e9e2', '#1c221b', '#576054', '#3d7a4a', '#2f633b', '#e0ebe1', '#ffffff'), P('#141813', '#1e231d', '#e9ede6', '#a1ab9d', '#7cc48b', '#9ad4a6', '#1f3323', '#0e1a11')),
    T('lagoon', 'Lagoon', 'Clear teal', P('#f0f5f4', '#e1ebe9', '#13211f', '#4f6461', '#0f7a72', '#0b655e', '#d7ecea', '#ffffff'), P('#0f1918', '#172423', '#e4f0ee', '#94aeaa', '#4fc9bc', '#7ad8ce', '#123532', '#06201d')),
    T('dusk', 'Dusk', 'Quiet indigo', P('#f2f2f7', '#e5e5ef', '#191a2e', '#55576f', '#4a4bc4', '#3d3ea6', '#e2e2f7', '#ffffff'), P('#12131f', '#1b1c2c', '#e9e9f5', '#a2a3c0', '#9395ff', '#aeb0ff', '#25264a', '#0d0e24')),
    T('plum', 'Plum', 'Warm purple', P('#f5f2f5', '#ebe5eb', '#241a24', '#64566a', '#7b3f8f', '#6a3380', '#efe2f2', '#ffffff'), P('#1a141b', '#251d27', '#f0e9f1', '#b3a3b6', '#c38fd6', '#d2a8e1', '#352340', '#1a0f1e')),
    T('rose', 'Rose', 'Muted pink', P('#f7f1f2', '#eee3e5', '#2a171b', '#6d5559', '#c2366a', '#a32a57', '#f8dfe8', '#ffffff'), P('#1c1315', '#281c1f', '#f5e9eb', '#b9a1a6', '#f27aa4', '#f69bbb', '#401b29', '#220a13')),
    T('terracotta', 'Terracotta', 'Earthy clay', P('#f6f1ec', '#ede4db', '#2a1d15', '#6b5a4e', '#b5532c', '#9a4422', '#f5e1d6', '#ffffff'), P('#1c1612', '#28201a', '#f3ebe4', '#b6a597', '#e88a5f', '#f0a483', '#3d2619', '#1c0f08')),
    T('marigold', 'Marigold', 'Sunny amber', P('#f6f3eb', '#ece6d8', '#231d10', '#64594a', '#b07a00', '#8a5f00', '#f4e8c8', '#1c1500'), P('#1a1710', '#252117', '#f2ede0', '#b0a68f', '#f2b632', '#f5c75e', '#3a2f12', '#1a1300')),
    T('contrast', 'High contrast', 'Maximum legibility', P('#ffffff', '#efefef', '#000000', '#3f3f3f', '#0040c1', '#0036a3', '#e0e8fa', '#ffffff'), P('#000000', '#161616', '#ffffff', '#c4c4c4', '#ffd400', '#ffd400', '#2b2600', '#000000'))
  ];
  const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const toHex = a => '#' + a.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((x, i) => x + (B[i] - x) * t)); };
  const rgba = (h, a) => { const [r, g, b] = hex(h); return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; };

  function palette(themeId, mode) {
    const t = THEMES.find(x => x.id === themeId) || THEMES[0];
    const p = t[mode === 'dark' ? 'dark' : 'light'];
    return { ...p, divider: rgba(p.text, mode === 'dark' ? 0.32 : 0.4), inverseMuted: mix(p.bg, p.text, 0.3), muted2: mix(p.muted, p.bg, 0.15),
      input: mode === 'dark' ? mix(p.bg, p.surface, 0.5) : mix(p.bg, '#ffffff', 0.45),
      accentHover: mix(p.accent, mode === 'dark' ? '#ffffff' : '#000000', 0.08), accentPress: mix(p.accent, mode === 'dark' ? '#ffffff' : '#000000', 0.18),
      inkHover: mix(p.text, p.bg, 0.2), mode: mode === 'dark' ? 'dark' : 'light' };
  }
  function cssVars(p) {
    return { '--color-bg': p.bg, '--color-surface': p.surface, '--color-text': p.text, '--color-divider': p.divider,
      '--color-accent': p.accent, '--color-accent-100': p.tint, '--color-accent-400': p.accentHover, '--color-accent-600': p.accentPress, '--color-accent-700': p.accentText,
      '--color-neutral-300': p.inverseMuted, '--color-neutral-600': p.muted2, '--color-neutral-700': p.muted, '--color-on-accent': p.onAccent };
  }

  function boot() {
    const M = window.MaterialUI, R = window.React;
    const font = '"Archivo", system-ui, sans-serif';
    const head = { fontFamily: font, fontWeight: 800, letterSpacing: '-0.015em', lineHeight: 1.12 };
    const cache = {};
    function build(themeId, mode) {
      const k = themeId + ':' + mode; if (cache[k]) return cache[k];
      const p = palette(themeId, mode), ink = p.text, ground = p.bg, div = p.divider, accent = p.accent;
      return (cache[k] = M.createTheme({
        palette: {
          mode: p.mode,
          primary: { main: accent, dark: p.accentPress, light: p.tint, contrastText: p.onAccent },
          secondary: { main: ink, dark: ink, light: p.muted, contrastText: ground },
          error: { main: p.accentText }, warning: { main: p.accentText }, success: { main: ink, contrastText: ground }, info: { main: ink, contrastText: ground },
          background: { default: ground, paper: ground }, text: { primary: ink, secondary: p.muted }, divider: div,
          action: { hover: rgba(accent, 0.07), selected: rgba(accent, 0.12) }
        },
        shape: { borderRadius: 0 },
        typography: { fontFamily: font, h1: head, h2: head, h3: head, h4: head, h5: head, h6: head, button: { textTransform: 'none', fontWeight: 800, letterSpacing: 0 }, overline: { fontWeight: 600, letterSpacing: '0.08em' } },
        components: {
          MuiCssBaseline: { styleOverrides: { body: { backgroundColor: ground, color: ink, transition: 'background-color .2s, color .2s' }, '*:focus-visible': { outline: '2px solid ' + accent, outlineOffset: 2 } } },
          MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: {
            root: { justifyContent: 'flex-start', borderRadius: 0, padding: '9px 16px', fontSize: 14, lineHeight: 1.2 }, sizeSmall: { padding: '6px 10px', fontSize: 13 },
            outlined: { borderWidth: 2, '&:hover': { borderWidth: 2 } }, outlinedSecondary: { borderColor: ink },
            containedPrimary: { '&:hover': { backgroundColor: p.accentHover }, '&:active': { backgroundColor: p.accentPress } } } },
          MuiIconButton: { styleOverrides: { root: { borderRadius: 0 } } },
          MuiChip: { styleOverrides: { root: { borderRadius: 0, fontWeight: 600 }, outlined: { borderWidth: 2, borderColor: div } } },
          MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: 'none' } } },
          MuiCard: { styleOverrides: { root: { backgroundColor: p.surface, borderRadius: 0 } } },
          MuiCardActionArea: { styleOverrides: { root: { borderRadius: 0 } } },
          MuiDivider: { styleOverrides: { root: { borderBottomWidth: 2, borderColor: div } } },
          MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 0, backgroundColor: p.input }, notchedOutline: { borderWidth: 2, borderColor: div } } },
          MuiNativeSelect: { styleOverrides: { select: { backgroundColor: 'transparent' } } },
          MuiToggleButton: { styleOverrides: { root: { borderRadius: 0, textTransform: 'none', fontWeight: 700, color: ink, borderColor: div, '&.Mui-selected': { backgroundColor: ink, color: ground, '&:hover': { backgroundColor: p.inkHover } } } } },
          MuiSlider: { styleOverrides: { thumb: { borderRadius: 0, width: 18, height: 18 }, track: { height: 4, borderRadius: 0 }, rail: { height: 4, borderRadius: 0 }, markLabel: { fontSize: 12, fontWeight: 600 } } },
          MuiAlert: { styleOverrides: { root: { borderRadius: 0, alignItems: 'center' } } },
          MuiDialog: { styleOverrides: { paper: { borderRadius: 0 } } },
          MuiDialogTitle: { styleOverrides: { root: { fontWeight: 800, fontSize: 22, letterSpacing: '-0.015em' } } },
          MuiTabs: { styleOverrides: { root: { borderBottom: '2px solid ' + div, minHeight: 44 }, indicator: { height: 3 } } },
          MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 700, fontSize: 14, minHeight: 44, alignItems: 'flex-start', color: p.muted, '&.Mui-selected': { color: p.accentText } } } },
          MuiLinearProgress: { styleOverrides: { root: { height: 4, borderRadius: 0, backgroundColor: p.tint } } },
          MuiTooltip: { styleOverrides: { tooltip: { borderRadius: 0, backgroundColor: ink, color: ground, fontSize: 12 } } },
          MuiListItemButton: { styleOverrides: { root: { '&.Mui-selected': { backgroundColor: ink, color: ground, '&:hover': { backgroundColor: p.inkHover } } } } },
          MuiBottomNavigation: { styleOverrides: { root: { borderTop: '2px solid ' + div, backgroundColor: ground, height: 64 } } },
          MuiBottomNavigationAction: { styleOverrides: { root: { minWidth: 0, padding: '6px 2px', color: p.muted, '&.Mui-selected': { color: p.accentText } }, label: { fontWeight: 700, fontSize: 11, '&.Mui-selected': { fontSize: 11 } } } },
          MuiAppBar: { defaultProps: { elevation: 0, color: 'inherit' }, styleOverrides: { root: { borderBottom: '2px solid ' + div, backgroundColor: ground, color: ink } } },
          MuiSkeleton: { styleOverrides: { root: { borderRadius: 0 } } },
          MuiTableCell: { styleOverrides: { head: { fontWeight: 800 }, root: { borderBottom: '1px solid ' + div, padding: '10px 12px' } } },
          MuiAccordion: { styleOverrides: { root: { borderRadius: 0, '&:before': { display: 'none' } } } },
          MuiSnackbarContent: { styleOverrides: { root: { borderRadius: 0 } } },
          MuiBadge: { styleOverrides: { badge: { borderRadius: 0, fontWeight: 800 } } },
          MuiCheckbox: { styleOverrides: { root: { borderRadius: 0 } } },
          MuiBackdrop: { styleOverrides: { root: { backgroundColor: rgba(p.mode === 'dark' ? '#000000' : ink, 0.5) } } }
        }
      }));
    }
    window.CC_THEMES = THEMES.map(t => ({ id: t.id, name: t.name, desc: t.desc, light: palette(t.id, 'light'), dark: palette(t.id, 'dark') }));
    window.CCBuildTheme = build;
    window.CCTheme = build('modernist', 'light');

    window.CCIcon = function CCIcon(p) {
      const s = Number(p.size) || 20;
      return R.createElement('svg', {
        width: s, height: s, viewBox: '0 0 24 24', fill: p.fill || 'none', stroke: p.color || 'currentColor',
        strokeWidth: p.stroke || 2, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': 'true', focusable: 'false', style: { display: 'block', flex: 'none' },
        dangerouslySetInnerHTML: { __html: ICONS[p.icon] || '' }
      });
    };

    class CCErrorBoundary extends R.Component {
      constructor(p) { super(p); this.state = { err: null }; }
      static getDerivedStateFromError(err) { return { err }; }
      componentDidCatch(e, info) { console.error('[Cancer Companion] section crashed:', e, info); }
      render() {
        if (!this.state.err) return this.props.children;
        return R.createElement(M.Alert, {
          severity: 'error', role: 'alert',
          action: R.createElement(M.Button, { color: 'inherit', size: 'small', onClick: () => this.setState({ err: null }) }, 'Try again')
        }, R.createElement(M.AlertTitle, null, (this.props.label || 'This section') + ' couldn’t load'), 'Your saved entries and reminders are safe. Try again, or switch to another section.');
      }
    }
    window.CCErrorBoundary = CCErrorBoundary;

    // Applies the MUI theme and mirrors the palette onto :root CSS variables so inline styles and portals follow along.
    window.CCThemeRoot = function CCThemeRoot(p) {
      const id = p.themeId || 'modernist', mode = p.mode === 'dark' ? 'dark' : 'light';
      const theme = R.useMemo(() => build(id, mode), [id, mode]);
      R.useLayoutEffect(() => {
        const vars = cssVars(palette(id, mode)), el = document.documentElement;
        Object.keys(vars).forEach(k => el.style.setProperty(k, vars[k]));
        el.style.colorScheme = mode;
        el.setAttribute('data-cc-theme', id + '-' + mode);
      }, [id, mode]);
      return R.createElement(M.ThemeProvider, { theme }, R.createElement(M.CssBaseline), p.children);
    };
  }

  if (window.MaterialUI) boot();
  else {
    const s = document.createElement('script');
    s.src = 'https://unpkg.com/@mui/material@5.15.20/umd/material-ui.production.min.js';
    s.onload = boot;
    s.onerror = () => console.error('[Cancer Companion] MUI failed to load');
    document.head.appendChild(s);
  }
})();
