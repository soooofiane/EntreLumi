import { Injectable, inject } from '@angular/core';
import { SupabaseConnection } from './client';
import { NewReport } from './types';

@Injectable({ providedIn: 'root' })
export class SafetyService {
  private readonly supabase = inject(SupabaseConnection).client;

  reviewsOf(userId: string) {
    return this.supabase
      .from('reviews')
      .select('rating, comment, created_at')
      .eq('subject_id', userId);
  }

  addReview(review: { listing_id: string; subject_id: string; rating: number; comment?: string }) {
    return this.supabase.from('reviews').insert(review);
  }

  blockedUsers() {
    return this.supabase.from('blocks').select('blocked_id');
  }

  block(userId: string) {
    return this.supabase.from('blocks').insert({ blocked_id: userId });
  }

  unblock(userId: string) {
    return this.supabase.from('blocks').delete().eq('blocked_id', userId);
  }

  async uploadScreenshot(userId: string, file: File) {
    const path = `${userId}/${crypto.randomUUID()}`;
    const { error } = await this.supabase.storage.from('report-screenshots').upload(path, file);
    return { path: error ? null : path, error };
  }

  sendReport(report: NewReport) {
    return this.supabase.from('reports').insert(report);
  }

  myReports() {
    return this.supabase
      .from('reports')
      .select('id, target_label, reason, status, created_at')
      .order('created_at', { ascending: false });
  }
}
