import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Entry, EntryType, Language, User } from '../types/index.js';

function getSupabase(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }
  return createClient(url, key);
}

let client: SupabaseClient | undefined;

export function supabase(): SupabaseClient {
  if (!client) client = getSupabase();
  return client;
}

export async function findOrCreateUser(
  telegramId: number,
  username: string | undefined,
  firstName: string | undefined,
  defaultTimezone: string,
): Promise<User> {
  const db = supabase();

  const { data: existing } = await db
    .from('users')
    .select('*')
    .eq('telegram_id', telegramId)
    .maybeSingle();

  if (existing) return existing as User;

  const { data, error } = await db
    .from('users')
    .insert({
      telegram_id: telegramId,
      username: username ?? null,
      first_name: firstName ?? null,
      timezone: defaultTimezone,
    })
    .select()
    .single();

  if (error) throw error;
  return data as User;
}

export async function updateUserLanguage(userId: string, language: Language): Promise<void> {
  const { error } = await supabase().from('users').update({ language }).eq('id', userId);
  if (error) throw error;
}

export async function insertEntry(
  userId: string,
  entryDate: string,
  type: EntryType,
  content: string,
  metadata: Record<string, unknown> = {},
): Promise<Entry> {
  const { data, error } = await supabase()
    .from('entries')
    .insert({
      user_id: userId,
      entry_date: entryDate,
      type,
      content,
      metadata,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Entry;
}

export async function getEntriesInRange(
  userId: string,
  startDate: string,
  endDate: string,
  type?: EntryType,
): Promise<Entry[]> {
  let query = supabase()
    .from('entries')
    .select('*')
    .eq('user_id', userId)
    .gte('entry_date', startDate)
    .lte('entry_date', endDate)
    .order('entry_date', { ascending: false })
    .order('created_at', { ascending: false });

  if (type) query = query.eq('type', type);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Entry[];
}
