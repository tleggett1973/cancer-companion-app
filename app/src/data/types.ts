// Content and record types shared across the app.

export type GuideCat = 'living' | 'stage4' | 'nutrition';

export interface GuideSection { h: string; p: string[]; list?: string[] }

export interface Guide {
  id: string; cat: GuideCat; title: string; minutes: number; featured?: boolean;
  summary: string; sections: GuideSection[]; ask: string[];
}

export interface Resource { name: string; cat: string; phone?: string; web: string; desc: string }

export interface Nutrition { cal: number; protein: number; carbs: number; fat: number; fiber: number }

interface RecipeBase {
  id: string; title: string; photo: string; credit: string; creditHref: string;
  tags: string[]; ingredients: string[]; steps: string[];
}

export interface CuratedRecipe extends RecipeBase {
  source?: undefined; minutes: number; serves: number; why: string; nutrition: Nutrition; tip: string;
}

export interface MealDbRecipe extends RecipeBase {
  source: 'mealdb'; mealId: string; category: string; area: string; sourceUrl: string; youtube: string;
}

export type Recipe = CuratedRecipe | MealDbRecipe;

export interface Story {
  id: number; name: string; age: number; place: string; type: string; role: string; stage4: boolean;
  years?: number; quote: string; story: string;
  real?: boolean; outcome?: string; source?: string; sourceUrl?: string;
}

export interface Place { label: string; lat: number; lng: number }

export type GroupFormat = 'In person' | 'Virtual' | 'Hybrid';

export interface SupportGroup {
  id: string; name: string; city: string | null; format: GroupFormat; focus: string[];
  schedule: string; where: string; desc: string; contact: string;
}

export type ReminderType = 'medication' | 'appointment' | 'other';
export type Repeat = 'once' | 'daily' | 'weekly' | '3weeks';

export interface Reminder {
  id: string; type: ReminderType; title: string; detail: string; time: string;
  repeat: Repeat; date: string; doneDates: string[];
}

export interface JournalEntry {
  id: string; date: string; mood: string | null; pain: number; energy: number;
  sleepHours: number; sleepQuality: string | null; symptoms: string[];
  appetite: string | null; meals: string[]; fluids: number; meds: string[];
  by: 'patient' | 'caregiver'; byName?: string;
}

export type CheckinDraft = Omit<JournalEntry, 'id' | 'date' | 'by' | 'byName'>;

export interface SeedData {
  guides: Guide[]; resources: Resource[]; recipes: CuratedRecipe[]; stories: Story[];
  places: Record<string, Place>; zipPrefix: Record<string, string>; groups: SupportGroup[];
  reminders: (today: Date) => Reminder[]; entries: (today: Date) => JournalEntry[]; symptoms: string[];
}
