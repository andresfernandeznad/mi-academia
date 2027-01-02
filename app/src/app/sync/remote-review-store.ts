import { Injectable, inject } from '@angular/core';
import { CardState } from '../review/leitner';
import { ReviewCardRow, fromRow, toRow } from './review-card-row';
import { SupabaseClientProvider } from './supabase-client';

/** Port: the server-side copy of review progress. */
// The factory runs at injection time, after this module (and SupabaseReviewStore below) is evaluated.
@Injectable({ providedIn: 'root', useFactory: () => inject(SupabaseReviewStore) })
export abstract class RemoteReviewStore {
  /** Fails if anything is left. */
  abstract deleteAll(userId: string): Promise<void>;
  abstract fetchAll(userId: string): Promise<CardState[]>;
  abstract upsert(userId: string, cards: CardState[]): Promise<void>;
}

/** Adapter for the review_cards table (supabase/migrations). RLS limits every query to the signed-in user. */
@Injectable({ providedIn: 'root' })
export class SupabaseReviewStore extends RemoteReviewStore {
  private readonly supabase = inject(SupabaseClientProvider);

  async fetchAll(userId: string): Promise<CardState[]> {
    const client = await this.requireClient();
    // RLS alone would return the rows of whoever is signed in now, which another tab may have changed.
    const { data, error } = await client.from('review_cards').select('question_id, box, due, updated_at').eq('user_id', userId);
    if (error) throw error;
    return (data as Omit<ReviewCardRow, 'user_id'>[]).map(fromRow);
  }

  async upsert(userId: string, cards: CardState[]): Promise<void> {
    if (cards.length === 0) return;
    const client = await this.requireClient();
    const rows = cards.map((card) => toRow(userId, card));
    const { error } = await client.from('review_cards').upsert(rows, { onConflict: 'user_id,question_id' });
    if (error) throw error;
  }

  async deleteAll(userId: string): Promise<void> {
    const client = await this.requireClient();
    const { error } = await client.from('review_cards').delete().eq('user_id', userId);
    if (error) throw error;
    // Without a delete policy, RLS hides the rows from the delete and it "succeeds" on none of them.
    if ((await this.fetchAll(userId)).length > 0) throw new Error('review_cards still has rows');
  }

  private async requireClient() {
    const client = await this.supabase.get();
    if (!client) throw new Error('Supabase is not configured');
    return client;
  }
}

