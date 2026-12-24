import { Injectable, inject } from '@angular/core';
import { SupabaseConnection } from './client';

@Injectable({ providedIn: 'root' })
export class EventsService {
  private readonly supabase = inject(SupabaseConnection).client;

  upcomingEvents() {
    return this.supabase
      .from('events')
      .select(
        'id, category, title, place, starts_at, capacity, is_featured, event_participants(count)',
      )
      .gte('starts_at', new Date().toISOString())
      .order('starts_at');
  }

  createEvent(event: {
    category: string;
    title: string;
    place?: string;
    starts_at: string;
    capacity?: number;
  }) {
    return this.supabase.from('events').insert(event).select('id').single();
  }

  joinEvent(eventId: string) {
    return this.supabase.from('event_participants').insert({ event_id: eventId });
  }

  leaveEvent(eventId: string) {
    return this.supabase.from('event_participants').delete().eq('event_id', eventId);
  }
}
