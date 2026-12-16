// Applies the MUI theme and mirrors the palette onto :root CSS variables so plain styles and portals follow along.
import { useLayoutEffect, useMemo, type ReactNode } from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { buildTheme } from './muiTheme';
import { cssVars, palette, type Mode } from './themes';

export function ThemeRoot({ themeId, mode, children }: { themeId: string; mode: Mode; children: ReactNode }) {
  const theme = useMemo(() => buildTheme(themeId, mode), [themeId, mode]);
  useLayoutEffect(() => {
    const vars = cssVars(palette(themeId, mode)), el = document.documentElement;
    Object.entries(vars).forEach(([k, v]) => el.style.setProperty(k, v));
    el.style.colorScheme = mode;
    el.setAttribute('data-cc-theme', themeId + '-' + mode);
  }, [themeId, mode]);
  return <ThemeProvider theme={theme}><CssBaseline />{children}</ThemeProvider>;
}
