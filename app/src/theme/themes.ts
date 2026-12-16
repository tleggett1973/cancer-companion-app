// Ten color themes, each with a light and a dark palette, derived from the Modernist tokens.
export type Mode = 'light' | 'dark';

export interface BasePalette { bg: string; surface: string; text: string; muted: string; accent: string; accentText: string; tint: string; onAccent: string }
export interface ThemeDef { id: string; name: string; desc: string; light: BasePalette; dark: BasePalette }
export interface Palette extends BasePalette {
  divider: string; inverseMuted: string; muted2: string; input: string;
  accentHover: string; accentPress: string; inkHover: string; mode: Mode;
}

const T = (id: string, name: string, desc: string, light: BasePalette, dark: BasePalette): ThemeDef => ({ id, name, desc, light, dark });
const P = (bg: string, surface: string, text: string, muted: string, accent: string, accentText: string, tint: string, onAccent: string): BasePalette =>
  ({ bg, surface, text, muted, accent, accentText, tint, onAccent });

export const THEMES: ThemeDef[] = [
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

const hex = (h: string) => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const toHex = (a: number[]) => '#' + a.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
const mix = (a: string, b: string, t: number) => { const A = hex(a), B = hex(b); return toHex(A.map((x, i) => x + (B[i] - x) * t)); };
export const rgba = (h: string, a: number) => { const [r, g, b] = hex(h); return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; };

export function palette(themeId: string, mode: Mode): Palette {
  const t = THEMES.find(x => x.id === themeId) || THEMES[0];
  const p = t[mode];
  const dark = mode === 'dark';
  return {
    ...p, divider: rgba(p.text, dark ? 0.32 : 0.4), inverseMuted: mix(p.bg, p.text, 0.3), muted2: mix(p.muted, p.bg, 0.15),
    input: dark ? mix(p.bg, p.surface, 0.5) : mix(p.bg, '#ffffff', 0.45),
    accentHover: mix(p.accent, dark ? '#ffffff' : '#000000', 0.08), accentPress: mix(p.accent, dark ? '#ffffff' : '#000000', 0.18),
    inkHover: mix(p.text, p.bg, 0.2), mode,
  };
}

/** The design-system CSS variables, so plain styles and portals follow the active theme. */
export function cssVars(p: Palette): Record<string, string> {
  return {
    '--color-bg': p.bg, '--color-surface': p.surface, '--color-text': p.text, '--color-divider': p.divider,
    '--color-accent': p.accent, '--color-accent-100': p.tint, '--color-accent-400': p.accentHover, '--color-accent-600': p.accentPress, '--color-accent-700': p.accentText,
    '--color-neutral-300': p.inverseMuted, '--color-neutral-600': p.muted2, '--color-neutral-700': p.muted, '--color-on-accent': p.onAccent,
  };
}
