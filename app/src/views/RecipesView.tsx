// Recipes: Companion picks plus live TheMealDB results, with source, favorites, search and side-effect filters.
import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Card, CardActionArea, IconButton, InputAdornment, LinearProgress, Skeleton, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';
import seed from '../data/seed';
import type { MealDbRecipe, Recipe } from '../data/types';
import * as mealdb from '../lib/mealdb';
import { useApp } from '../state/AppContext';
import { Icon } from '../components/Icon';
import { RecipeDialog } from '../components/RecipeDialog';
import { BtnLabel, ChipGroup, PageHeader, Photo, Tag, muted } from '../components/ui';

type Source = 'all' | 'curated' | 'mealdb';
const TAGS = ['All', 'Nausea', 'Low appetite', 'Mouth sores', 'Taste changes', 'High protein', 'Hydration', 'Constipation'];

export function FavButton({ recipe }: { recipe: Recipe }) {
  const app = useApp();
  const on = app.favorites.ids.includes(recipe.id);
  return (
    <IconButton onClick={() => app.toggleFav(recipe)} aria-label={(on ? 'Remove ' : 'Add ') + recipe.title + (on ? ' from favorites' : ' to favorites')} aria-pressed={on}
      sx={{ bgcolor: 'var(--color-bg)', color: on ? 'var(--color-accent)' : 'var(--color-text)', border: '2px solid var(--color-divider)', '&:hover': { bgcolor: 'var(--color-surface)' } }}>
      <Icon icon="heart" fill={on ? 'currentColor' : 'none'} size={20} />
    </IconButton>
  );
}

export function RecipesView() {
  const app = useApp();
  const [source, setSource] = useState<Source>('all');
  const [favOnly, setFavOnly] = useState(false);
  const [tag, setTag] = useState('All');
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const abort = useRef<AbortController>();
  useEffect(() => () => { clearTimeout(timer.current); abort.current?.abort(); }, []);

  const onQuery = (q: string) => {
    setQuery(q);
    clearTimeout(timer.current); abort.current?.abort();
    if (q.trim().length < 3) return setSearching(false);
    timer.current = setTimeout(() => {
      const ac = abort.current = new AbortController();
      setSearching(true);
      mealdb.search(q.trim(), ac.signal).then(list => {
        if (ac.signal.aborted) return;
        setSearching(false); app.addMdb(list);
      }, (err: Error) => {
        if (err && err.name === 'AbortError') return;
        setSearching(false); app.showToast('TheMealDB search didn’t respond. Showing saved results only.', 'error');
      });
    }, 450);
  };

  const favMeals = Object.values(app.favorites.meals).filter(m => !app.mdb.some(x => x.id === m.id));
  const mdbAll: MealDbRecipe[] = [...app.mdb, ...favMeals];
  const isFav = (r: Recipe) => app.favorites.ids.includes(r.id);
  const favCount = [...seed.recipes, ...mdbAll].filter(isFav).length;
  const pool: Recipe[] = [...(source === 'mealdb' ? [] : seed.recipes), ...(source === 'curated' ? [] : mdbAll)];
  const rq = query.trim().toLowerCase();
  const recipes = pool.filter(r => (!favOnly || isFav(r)) && (tag === 'All' || r.tags.includes(tag)) &&
    (!rq || (r.title + ' ' + r.ingredients.join(' ') + ' ' + r.tags.join(' ') + ' ' + (r.source === 'mealdb' ? r.category + ' ' + r.area : '')).toLowerCase().includes(rq)));
  const wantsMdb = source !== 'curated';
  const loading = wantsMdb && app.mdbStatus === 'loading';
  const busy = loading || (wantsMdb && searching);
  const open = openId ? [...seed.recipes, ...mdbAll].find(r => r.id === openId) || null : null;
  const clear = () => { setTag('All'); setQuery(''); setSource('all'); setFavOnly(false); };

  return (
    <div data-screen-label="Recipes" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader kicker="Recipes" title="Food for hard days"
        sub="Companion picks are chosen for common treatment side effects. More recipes load live from TheMealDB. Filter by what you’re dealing with today. Nutrition guides are under Guides." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <ToggleButtonGroup value={source} exclusive onChange={(_, v: Source | null) => v && setSource(v)} size="small" aria-label="Recipe source">
            <ToggleButton value="all">All</ToggleButton>
            <ToggleButton value="curated">Companion picks</ToggleButton>
            <ToggleButton value="mealdb">TheMealDB</ToggleButton>
          </ToggleButtonGroup>
          <ToggleButton value="favorites" selected={favOnly} onChange={() => setFavOnly(!favOnly)} size="small" aria-label={'Show favorites only, ' + favCount + ' saved'}>
            <BtnLabel><Icon icon="heart" fill={favOnly ? 'currentColor' : 'none'} size={16} />Favorites · {favCount}</BtnLabel>
          </ToggleButton>
        </div>
        <div style={{ maxWidth: 420 }}>
          <TextField label="Search recipes" value={query} onChange={e => onQuery(e.target.value)} fullWidth size="small" type="search"
            InputProps={{ startAdornment: <InputAdornment position="start"><Icon icon="search" size={18} /></InputAdornment> }} />
        </div>
        <ChipGroup label="Filter by side effect" options={TAGS} isOn={c => c === tag} onToggle={setTag} />
        <div aria-live="polite" style={{ fontSize: 13, fontWeight: 600, color: muted }}>
          {recipes.length + (recipes.length === 1 ? ' recipe' : ' recipes') + (wantsMdb && app.mdbStatus === 'done' ? ' · ' + recipes.filter(r => r.source === 'mealdb').length + ' from TheMealDB' : '')}
        </div>
        {busy && (
          <div aria-busy="true" style={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 420 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{searching ? 'Searching TheMealDB for “' + query.trim() + '”…' : 'Loading recipes from TheMealDB…'}</div>
            <LinearProgress aria-label="Loading recipes" />
          </div>
        )}
        {wantsMdb && app.mdbStatus === 'error' && (
          <Alert severity="error" variant="outlined" role="alert">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
              <span><strong>Couldn’t load recipes from TheMealDB.</strong> Companion picks are still available.</span>
              <Button size="small" variant="outlined" color="error" onClick={() => app.loadMealdb(true)}><BtnLabel icon="retry" size={14} gap={6}>Retry</BtnLabel></Button>
            </div>
          </Alert>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,250px),1fr))', gap: 20 }}>
        {recipes.map(r => {
          const isMdb = r.source === 'mealdb';
          return (
            <Card key={r.id} sx={{ position: 'relative' }}>
              <Photo src={r.photo} alt={r.title} credit={r.credit} creditHref={r.creditHref} grayscale />
              <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 2 }}><FavButton recipe={r} /></div>
              <CardActionArea onClick={() => setOpenId(r.id)} aria-label={'Open recipe: ' + r.title + (isMdb ? ', from TheMealDB' : '')}>
                <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: isMdb ? muted : 'var(--color-accent-700)' }}>{isMdb ? 'TheMealDB' : 'Companion pick'}</div>
                  <div style={{ fontWeight: 800, fontSize: 17, lineHeight: 1.25 }}>{r.title}</div>
                  <div style={{ fontSize: 13, color: muted, fontWeight: 600 }}>
                    {isMdb ? [r.category, r.area].filter(Boolean).join(' · ') + ' · ' + r.ingredients.length + ' ingredients' : r.minutes + ' min · serves ' + r.serves + ' · ' + r.nutrition.protein + 'g protein'}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{r.tags.map(t => <Tag key={t} tone="bg">{t}</Tag>)}</div>
                </div>
              </CardActionArea>
            </Card>
          );
        })}
        {loading && [1, 2, 3, 4, 5, 6].map(k => (
          <div key={k} aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', gap: 12, background: 'var(--color-surface)', paddingBottom: 16 }}>
            <Skeleton variant="rectangular" sx={{ width: '100%', height: 'auto', aspectRatio: '4 / 3' }} />
            <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 6 }}><Skeleton variant="text" width="80%" /><Skeleton variant="text" width="50%" /></div>
          </div>
        ))}
      </div>
      {!recipes.length && !busy && (
        <div style={{ padding: '28px 0', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
          <div style={{ fontWeight: 800, fontSize: 18 }}>{favOnly && !favCount ? 'No favorites yet. Tap the heart on any recipe to save it here.' : 'No recipes match that search.'}</div>
          <Button variant="outlined" color="secondary" onClick={clear}>Clear filters</Button>
        </div>
      )}
      <RecipeDialog recipe={open} onClose={() => setOpenId(null)} />
    </div>
  );
}
