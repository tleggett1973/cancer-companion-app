// TheMealDB client (free test key "1"). Normalizes meals into Cancer Companion's recipe shape.
import type { MealDbRecipe } from '../data/types';
import { load, save } from './storage';

const API = 'https://www.themealdb.com/api/json/v1/' + (import.meta.env.VITE_MEALDB_KEY || '1') + '/';
const SEED = ['soup', 'porridge', 'chicken', 'salmon', 'rice', 'egg', 'pancake', 'oat', 'lentil', 'potato', 'pie', 'fish'];
const EXCLUDE = /chil+i|spicy|jerk|curry|vindaloo|tom yum|hot and sour|fried|deep|sushi|tartare|ceviche|\braw\b|kebab|wings|bbq|barbecue|sriracha|harissa|cajun|pepperoni|tequila|vodka|rum\b|wine/i;
const TTL = 864e5;

type Meal = Record<string, string | null | undefined> & { idMeal: string; strMeal: string };

const has = (re: RegExp, s: string) => re.test(s);

function tagsFor(name: string, cat: string, ingText: string) {
  const all = name + ' ' + ingText, t: string[] = [];
  if (has(/porridge|congee|rice|potato|broth|egg drop|noodle soup|ginger|toast/i, all) && !has(/garlic.*onion.*pepper|cream|bacon|sausage/i, all)) t.push('Nausea');
  if (has(/chicken|salmon|fish|cod|haddock|tuna|\beggs?\b|tofu|lentil|bean|chickpea|turkey|yog(h)?urt|cottage|prawn|beef|lamb|mince/i, all)) t.push('High protein');
  if (has(/soup|porridge|congee|mash|pie|pudding|risotto|omelette|scrambled|custard|stew/i, name) && !has(/lemon|lime|tomato|vinegar|cayenne|orange|chilli|paprika/i, all)) t.push('Mouth sores');
  if (has(/lemon|lime|ginger|basil|coriander|cilantro|dill|mint|parsley|garlic/i, ingText)) t.push('Taste changes');
  if (has(/soup|broth|stew/i, name)) t.push('Hydration');
  if (has(/\boats?\b|oatmeal|lentil|bean|split pea|chickpea|prune|bran|wholemeal|brown rice/i, all)) t.push('Constipation');
  if (cat === 'Breakfast' || cat === 'Dessert' || has(/pancake|porridge|pudding|smoothie|muffin/i, name)) t.push('Low appetite');
  return t.slice(0, 3);
}

function stepsFor(txt: string) {
  const lines = (txt || '').split(/\r?\n+/).map(x => x.replace(/^\s*(step\s*\d+[:.)]?|\d+[.)])\s*/i, '').trim()).filter(x => x.length > 2);
  if (lines.length > 1) return lines;
  const sent = (lines[0] || '').match(/[^.!?]+[.!?]+(\s|$)/g) || [lines[0] || ''];
  const out: string[] = [];
  for (let i = 0; i < sent.length; i += 2) out.push(sent.slice(i, i + 2).join(' ').trim());
  return out.filter(Boolean);
}

export function normalize(m: Meal): MealDbRecipe {
  const ings: string[] = [];
  for (let i = 1; i <= 20; i++) {
    const g = (m['strIngredient' + i] || '').trim(), q = (m['strMeasure' + i] || '').trim();
    if (g) ings.push((q ? q + ' ' : '') + g);
  }
  const ingText = ings.join(' ');
  return {
    id: 'mdb-' + m.idMeal, mealId: m.idMeal, source: 'mealdb', title: m.strMeal.trim(), category: m.strCategory || '', area: m.strArea || '',
    photo: m.strMealThumb ? m.strMealThumb + '/medium' : '', credit: 'TheMealDB', creditHref: 'https://www.themealdb.com/meal/' + m.idMeal,
    tags: tagsFor(m.strMeal, m.strCategory || '', ingText), ingredients: ings, steps: stepsFor(m.strInstructions || ''),
    sourceUrl: m.strSource || '', youtube: m.strYoutube || '',
  };
}

const ok = (m: Meal | null) => !!m && !!m.strMeal && !EXCLUDE.test(m.strMeal + ' ' + (m.strTags || ''));

async function get(path: string, signal?: AbortSignal): Promise<Meal[]> {
  const r = await fetch(API + path, { signal });
  if (!r.ok) throw new Error('TheMealDB responded ' + r.status);
  const j = await r.json();
  return (j && j.meals) || [];
}

/** Loads the starter gallery, served from a 24-hour device cache unless forced. */
export async function seed(opts: { force?: boolean; signal?: AbortSignal } = {}) {
  if (!opts.force) {
    const c = load<{ t: number; meals: MealDbRecipe[] }>('mealdb');
    if (c && Date.now() - c.t < TTL && c.meals.length) return { meals: c.meals, cached: true };
  }
  const res = await Promise.allSettled(SEED.map(q => get('search.php?s=' + encodeURIComponent(q), opts.signal)));
  if (res.every(r => r.status === 'rejected')) throw (res[0] as PromiseRejectedResult).reason;
  const seen: Record<string, 1> = {}, meals: MealDbRecipe[] = [];
  res.forEach(r => r.status === 'fulfilled' && r.value.filter(ok).slice(0, 6).forEach(m => {
    if (!seen[m.idMeal]) { seen[m.idMeal] = 1; meals.push(normalize(m)); }
  }));
  save('mealdb', { t: Date.now(), meals });
  return { meals, cached: false };
}

export async function search(q: string, signal?: AbortSignal) {
  return (await get('search.php?s=' + encodeURIComponent(q), signal)).filter(ok).map(normalize);
}
