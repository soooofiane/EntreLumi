import { Injectable, inject } from '@angular/core';
import { SupabaseConnection } from './client';

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly supabase = inject(SupabaseConnection).client;

  notificationSettings(userId: string) {
    return this.supabase
      .from('notification_settings')
      .select('*')
      .eq('profile_id', userId)
      .single();
  }

  updateNotificationSettings(userId: string, changes: Record<string, boolean>) {
    return this.supabase.from('notification_settings').update(changes).eq('profile_id', userId);
  }
}
