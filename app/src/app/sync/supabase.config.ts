import { InjectionToken } from '@angular/core';

export interface SupabaseConfig {
  /** Project URL, e.g. https://abcd1234.supabase.co. Empty disables login and sync. */
  url: string;
  /**
   * The project's public anon (publishable) key. It is meant to ship in the frontend: what protects
   * the data is Row Level Security (supabase/migrations). Never put the service_role key here.
   */
  anonKey: string;
  /** Whether the database lets each account delete its rows (20270102000000_delete_own_progress.sql). */
  canDelete: boolean;
}

export const SUPABASE_CONFIG = new InjectionToken<SupabaseConfig>('SUPABASE_CONFIG', {
  providedIn: 'root',
  // Shared with the studyplanner app: the free plan allows two active projects. See docs/SUPABASE.md.
  factory: () => ({
    url: 'https://kxddngticjrdjtqwzvkt.supabase.co',
    anonKey: 'sb_publishable_R8yL4_C9GMGSGmCWx1NkDw_tZ4HokIE',
    canDelete: false,
  }),
});
