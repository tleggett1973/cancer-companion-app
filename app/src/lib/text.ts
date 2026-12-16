// Small formatting helpers shared by several views.
export const firstName = (name: string) => name.split(' ')[0];

export const initialsOf = (name: string) =>
  name.split(' ').filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const painWord = (n: number) => n === 0 ? 'None' : n <= 3 ? 'Mild' : n <= 6 ? 'Moderate' : 'Severe';
export const energyWord = (n: number) => n <= 2 ? 'Exhausted' : n <= 4 ? 'Low' : n <= 6 ? 'Moderate' : n <= 8 ? 'Good' : 'Full';
export const moodLine = (m: string | null) =>
  ({ Rough: 'A rough day', Low: 'Feeling low', Okay: 'Feeling okay', Good: 'Feeling good', Great: 'Feeling great' } as Record<string, string>)[m || ''] || 'Checked in';

export const avgOf = <T,>(arr: T[], pick: (x: T) => number) =>
  arr.length ? (arr.reduce((a, x) => a + pick(x), 0) / arr.length).toFixed(1).replace('.0', '') : '–';

/** Prototype-only password fingerprint (djb2). Not secure: real sign-in belongs on a server. */
export const pwHash = (str: string) => {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return 'h' + (h >>> 0).toString(36);
};
