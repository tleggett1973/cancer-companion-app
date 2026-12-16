// MUI v5 theme built from a Cancer Companion palette: square corners, Archivo, 2px rules, flush-left labels.
import { createTheme, type Theme } from '@mui/material/styles';
import { palette, rgba, type Mode } from './themes';

const font = '"Archivo", system-ui, sans-serif';
const head = { fontFamily: font, fontWeight: 800, letterSpacing: '-0.015em', lineHeight: 1.12 };
const cache: Record<string, Theme> = {};

export function buildTheme(themeId: string, mode: Mode): Theme {
  const k = themeId + ':' + mode;
  return cache[k] || (cache[k] = create(themeId, mode));
}

function create(themeId: string, mode: Mode): Theme {
  const p = palette(themeId, mode), ink = p.text, ground = p.bg, div = p.divider, accent = p.accent;
  return createTheme({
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
  });
}
