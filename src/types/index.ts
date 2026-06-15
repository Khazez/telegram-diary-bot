export type Language = 'ru' | 'kk';

export type EntryType = 'expense' | 'activity' | 'workout' | 'note';

export interface User {
  id: string;
  telegram_id: number;
  username: string | null;
  first_name: string | null;
  language: Language;
  timezone: string;
  created_at: string;
}

export interface Entry {
  id: string;
  user_id: string;
  entry_date: string;
  type: EntryType;
  content: string | null;
  metadata: EntryMetadata;
  created_at: string;
}

export interface EntryMetadata {
  amount?: number;
  category?: string;
  duration_min?: number;
  distance_km?: number;
  [key: string]: unknown;
}

export interface ParsedEntry {
  type: EntryType;
  content: string;
  metadata: EntryMetadata;
}

export interface DateRange {
  start: Date;
  end: Date;
  label: string;
}

export interface ExpenseSummary {
  total: number;
  byCategory: Record<string, number>;
}

export interface WorkoutSummary {
  count: number;
  totalDurationMin: number;
  totalDistanceKm: number;
  items: Entry[];
}
