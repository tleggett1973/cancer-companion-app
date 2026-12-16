// Recipe detail: color photo, tags, stats, ingredients and steps; nutrition for Companion picks, source links for TheMealDB.
import { Alert, Button, Dialog, DialogContent, DialogTitle, IconButton, Table, TableBody, TableCell, TableRow } from '@mui/material';
import type { Recipe } from '../data/types';
import { useApp } from '../state/AppContext';
import { Icon } from './Icon';
import { BtnLabel, Photo, Tags, hair, inkRule, muted, rule } from './ui';

export function RecipeDialog({ recipe: r, onClose }: { recipe: Recipe | null; onClose: () => void }) {
  const app = useApp();
  if (!r) return <Dialog open={false} onClose={onClose} />;
  const isMdb = r.source === 'mealdb';
  const fav = app.favorites.ids.includes(r.id);
  const stats = isMdb
    ? [{ k: 'Category', v: r.category || '–' }, { k: 'Cuisine', v: r.area || '–' }, { k: 'Ingredients', v: r.ingredients.length }, { k: 'Steps', v: r.steps.length }]
    : [{ k: 'Time', v: r.minutes + ' min' }, { k: 'Serves', v: r.serves }, { k: 'Calories', v: r.nutrition.cal }, { k: 'Protein', v: r.nutrition.protein + 'g' }];
  const link = (href: string, icon: 'link' | 'video', label: string, variant: 'outlined' | 'text') =>
    <Button variant={variant} color="secondary" size="small" href={href} target="_blank" rel="noopener noreferrer"><BtnLabel icon={icon} size={14} gap={6}>{label}</BtnLabel></Button>;

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md" fullScreen={!app.wide} aria-labelledby="rcp-title" scroll="paper">
      <DialogTitle id="rcp-title" component="div">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <h2 style={{ flex: 1, margin: 0, font: 'inherit' }}>{r.title}</h2>
          <Button variant="outlined" color="secondary" size="small" onClick={() => app.toggleFav(r)} aria-pressed={fav}>
            <BtnLabel gap={6}><Icon icon="heart" fill={fav ? 'currentColor' : 'none'} size={16} />{fav ? 'Favorited' : 'Favorite'}</BtnLabel>
          </Button>
          <IconButton aria-label="Close recipe" onClick={onClose}><Icon icon="x" size={20} /></IconButton>
        </div>
      </DialogTitle>
      <DialogContent dividers>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,280px),1fr))', gap: 20, alignItems: 'start' }}>
            <Photo src={r.photo} alt={r.title} credit={r.credit} creditHref={r.creditHref} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Tags tags={r.tags} />
              {isMdb
                ? <Alert severity="info" variant="outlined">From TheMealDB, a general recipe collection. Tags are suggested from the ingredients and this recipe hasn’t been reviewed for treatment side effects, so check with your dietitian if you’re unsure. Cook meat, fish, and eggs thoroughly when your counts are low.</Alert>
                : <p style={{ margin: 0, fontSize: 16, lineHeight: 1.55 }}>{r.why}</p>}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', borderTop: inkRule, borderBottom: rule }}>
                {stats.map(x => (
                  <div key={x.k} style={{ padding: '10px 8px 10px 0' }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: muted }}>{x.k}</div>
                    <div style={{ fontWeight: 800, fontSize: 18 }}>{x.v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: 28, alignItems: 'start' }}>
            <section>
              <h3 style={{ margin: '0 0 8px', fontWeight: 800, fontSize: 18 }}>Ingredients</h3>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                {r.ingredients.map((i, n) => <li key={n} style={{ padding: '8px 0', borderBottom: hair, fontSize: 15 }}>{i}</li>)}
              </ul>
            </section>
            <section>
              <h3 style={{ margin: '0 0 8px', fontWeight: 800, fontSize: 18 }}>Steps</h3>
              <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column' }}>
                {r.steps.map((t, i) => (
                  <li key={i} style={{ display: 'grid', gridTemplateColumns: '28px 1fr', gap: 8, padding: '10px 0', borderBottom: hair, fontSize: 15, lineHeight: 1.5 }}>
                    <span style={{ fontWeight: 800, color: 'var(--color-accent-700)' }}>{String(i + 1).padStart(2, '0')}</span><span>{t}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
          {isMdb ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {link(r.creditHref, 'link', 'View on TheMealDB', 'outlined')}
              {r.sourceUrl && link(r.sourceUrl, 'link', 'Original recipe', 'text')}
              {r.youtube && link(r.youtube, 'video', 'Watch video', 'text')}
            </div>
          ) : <>
            <section>
              <h3 style={{ margin: '0 0 8px', fontWeight: 800, fontSize: 18 }}>Nutrition per serving (approximate)</h3>
              <Table size="small" aria-label="Nutrition per serving">
                <TableBody>
                  {([['Calories', r.nutrition.cal + ' kcal'], ['Protein', r.nutrition.protein + ' g'], ['Carbohydrate', r.nutrition.carbs + ' g'], ['Fat', r.nutrition.fat + ' g'], ['Fiber', r.nutrition.fiber + ' g']] as const).map(([k, v]) => (
                    <TableRow key={k}><TableCell component="th" scope="row">{k}</TableCell><TableCell align="right">{v}</TableCell></TableRow>
                  ))}
                </TableBody>
              </Table>
            </section>
            <div style={{ background: 'var(--color-surface)', padding: '14px 16px', fontSize: 14 }}><strong>Tip:</strong> {r.tip}</div>
          </>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
