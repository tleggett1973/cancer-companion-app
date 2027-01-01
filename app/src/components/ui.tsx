// Small presentational pieces reused across views: kickers, headings, tags, filter chips, stat rows, bar charts, photos.
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Box, Chip } from '@mui/material';
import { Icon, type IconName } from './Icon';

export const muted = 'var(--color-neutral-700)';
export const rule = '2px solid var(--color-divider)';
export const hair = '1px solid var(--color-divider)';
export const inkRule = '2px solid var(--color-text)';

export const kickerStyle: CSSProperties = { fontSize: 12, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: muted };
export const h1Style: CSSProperties = { margin: '6px 0 0', fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: 'clamp(32px,5vw,48px)', lineHeight: 1.04, letterSpacing: '-0.025em' };
export const h2Style = (size: number, extra?: CSSProperties): CSSProperties =>
  ({ margin: 0, fontFamily: 'var(--font-heading)', fontWeight: 800, fontSize: size, lineHeight: 1.1, letterSpacing: '-0.02em', ...extra });

export function Kicker({ icon, children, style }: { icon?: IconName; children: ReactNode; style?: CSSProperties }) {
  return <div style={{ ...kickerStyle, display: 'flex', alignItems: 'center', gap: 8, ...style }}>{icon && <Icon icon={icon} size={16} />}{children}</div>;
}

export function PageHeader({ kicker, title, sub, subWidth = '58ch', action }: { kicker: string; title: ReactNode; sub?: ReactNode; subWidth?: string; action?: ReactNode }) {
  return (
    <header style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
      <div style={{ minWidth: 0 }}>
        <div style={kickerStyle}>{kicker}</div>
        <h1 style={h1Style}>{title}</h1>
        {sub && <p style={{ margin: '10px 0 0', color: muted, fontSize: 16, maxWidth: subWidth, textWrap: 'pretty' } as CSSProperties}>{sub}</p>}
      </div>
      {action}
    </header>
  );
}

type TagTone = 'surface' | 'bg' | 'ink' | 'outline';
export function Tag({ children, tone = 'surface', upper }: { children: ReactNode; tone?: TagTone; upper?: boolean }) {
  const toneStyle: Record<TagTone, CSSProperties> = {
    surface: { background: 'var(--color-surface)' }, bg: { background: 'var(--color-bg)' },
    ink: { background: 'var(--color-text)', color: 'var(--color-bg)' }, outline: { border: hair },
  };
  return (
    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 6px', flex: 'none', ...(upper ? { letterSpacing: '0.06em', textTransform: 'uppercase' } : {}), ...toneStyle[tone] }}>
      {children}
    </span>
  );
}

export function Tags({ tags, tone }: { tags: string[]; tone?: TagTone }) {
  return <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{tags.map(t => <Tag key={t} tone={tone}>{t}</Tag>)}</div>;
}

/** A row of single- or multi-select filter chips; selected chips fill with ink. */
export function ChipGroup({ label, options, isOn, onToggle, size }: { label: string; options: string[]; isOn: (o: string) => boolean; onToggle: (o: string) => void; size?: 'small' }) {
  return (
    <div role="group" aria-label={label} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {options.map(o => {
        const on = isOn(o);
        return <Chip key={o} label={o} size={size} onClick={() => onToggle(o)} variant={on ? 'filled' : 'outlined'} color={on ? 'secondary' : 'default'} aria-pressed={on} />;
      })}
    </div>
  );
}

/** Button label with an icon, flush left. */
export function BtnLabel({ icon, iconAfter, size = 16, gap = 8, children }: { icon?: IconName; iconAfter?: IconName; size?: number; gap?: number; children: ReactNode }) {
  return <span style={{ display: 'flex', alignItems: 'center', gap }}>{icon && <Icon icon={icon} size={size} />}{children}{iconAfter && <Icon icon={iconAfter} size={size} />}</span>;
}

/** Three-up stat strip with vertical rules between cells. */
export function StatRow({ items, top = rule, valueSize = 24 }: { items: { k: string; v: ReactNode; unit?: string }[]; top?: string; valueSize?: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${items.length},1fr)`, borderTop: top, borderBottom: rule }}>
      {items.map((x, i) => (
        <div key={x.k} style={{ padding: i ? '12px 0 12px 12px' : '12px 0', borderLeft: i ? rule : undefined }}>
          <div style={{ fontSize: 12, color: muted, fontWeight: 600 }}>{x.k}</div>
          <div style={{ fontWeight: 800, fontSize: valueSize }}>{x.v}{x.unit && <span style={{ fontSize: 13, fontWeight: 600, color: muted }}> {x.unit}</span>}</div>
        </div>
      ))}
    </div>
  );
}

export function DefList({ rows }: { rows: { k: string; v: string }[] }) {
  const cell: CSSProperties = { borderBottom: hair, fontSize: 14 };
  return (
    <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', borderTop: rule }}>
      {rows.map(r => [
        <dt key={r.k + 'k'} style={{ ...cell, padding: '10px 16px 10px 0', fontWeight: 800 }}>{r.k}</dt>,
        <dd key={r.k + 'v'} style={{ ...cell, margin: 0, padding: '10px 0' }}>{r.v}</dd>,
      ])}
    </dl>
  );
}

export interface BarDay { key: string; label: string; pain: number | null; energy: number | null; title: string; today?: boolean }

/** Paired pain/energy bars per day (pain in accent, energy in ink). */
export function PainEnergyBars({ days, height, gap, label, barWidth, labelSize, highlightToday }: { days: BarDay[]; height: number; gap: number; label: string; barWidth: string; labelSize: number; highlightToday?: boolean }) {
  const h = (n: number | null) => (n == null ? 0 : Math.max(3, n * 8));
  return (
    <>
      <div role="img" aria-label={label} style={{ display: 'grid', gridTemplateColumns: `repeat(${days.length},1fr)`, gap, alignItems: 'end', height, borderBottom: inkRule, paddingTop: highlightToday ? 0 : 8 }}>
        {days.map(d => (
          <div key={d.key} title={d.title} style={{ display: 'flex', gap: highlightToday ? 1 : 2, alignItems: 'flex-end', justifyContent: 'center', height: '100%', background: highlightToday && d.today ? 'var(--color-surface)' : 'transparent' }}>
            <div style={{ width: barWidth, maxWidth: highlightToday ? undefined : 12, height: h(d.pain), background: 'var(--color-accent)' }} />
            <div style={{ width: barWidth, maxWidth: highlightToday ? undefined : 12, height: h(d.energy), background: 'var(--color-text)' }} />
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${days.length},1fr)`, gap, fontSize: labelSize, fontWeight: 700, color: muted }}>
        {days.map(d => <div key={d.key} style={{ textAlign: 'center' }}>{d.label}</div>)}
      </div>
      <div style={{ display: 'flex', gap: 16, fontSize: 12, fontWeight: 600 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, background: 'var(--color-accent)' }} />Pain</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ width: 10, height: 10, background: 'var(--color-text)' }} />Energy</span>
      </div>
    </>
  );
}

/** A 4:3 photo with an attribution chip in the corner and a quiet placeholder if it fails to load. */
export function Photo({ src, alt, credit, creditHref }: { src: string; alt: string; credit?: string; creditHref?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <Box sx={{ position: 'relative', aspectRatio: '4 / 3', width: '100%', overflow: 'hidden', bgcolor: 'var(--color-surface)' }}>
      {src && !failed ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      ) : (
        <div role="img" aria-label={alt + ' (photo unavailable)'} style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, color: muted }}>
          <Icon icon="utensils" size={28} />
          <span style={{ fontSize: 12, fontWeight: 600 }}>Photo unavailable</span>
        </div>
      )}
      {credit && src && !failed && (
        <span style={{ position: 'absolute', left: 6, bottom: 6, maxWidth: 'calc(100% - 12px)', padding: '3px 7px', background: 'rgba(0,0,0,.55)', color: '#fff', font: '10px/1.2 system-ui,sans-serif', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {creditHref ? <a href={creditHref} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} style={{ color: 'inherit', textDecoration: 'none' }}>{credit}</a> : credit}
        </span>
      )}
    </Box>
  );
}
