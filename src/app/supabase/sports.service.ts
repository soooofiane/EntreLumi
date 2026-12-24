import { Injectable, inject } from '@angular/core';
import { SupabaseConnection } from './client';

@Injectable({ providedIn: 'root' })
export class SportsService {
  private readonly supabase = inject(SupabaseConnection).client;

  sports() {
    return this.supabase.from('sports').select('id, name').order('id');
  }

  mySports(userId: string) {
    return this.supabase.from('profile_sports').select('sport_id').eq('profile_id', userId);
  }

  async setMySports(userId: string, sportIds: number[]) {
    const removed = await this.supabase.from('profile_sports').delete().eq('profile_id', userId);
    if (removed.error || sportIds.length === 0) return removed;
    return this.supabase
      .from('profile_sports')
      .insert(sportIds.map((sport_id) => ({ profile_id: userId, sport_id })));
  }

  sportSlots() {
    return this.supabase
      .from('sport_slots')
      .select(
        'id, room, weekdays, starts_at, ends_at, status, note, sports(name), campuses(code, name)',
      )
      .order('id');
  }

  closures() {
    return this.supabase.from('closures').select('starts_on, ends_on, reason').order('starts_on');
  }

  attendance(slotId: number, day: string) {
    return this.supabase
      .from('slot_attendance')
      .select('profile_id', { count: 'exact' })
      .eq('slot_id', slotId)
      .eq('day', day);
  }

  attend(slotId: number, day: string) {
    return this.supabase.from('slot_attendance').insert({ slot_id: slotId, day });
  }

  cancelAttendance(slotId: number, day: string) {
    return this.supabase.from('slot_attendance').delete().eq('slot_id', slotId).eq('day', day);
  }

  upcomingSessions() {
    return this.supabase
      .from('sessions')
      .select(
        'id, host_id, place, starts_at, max_people, sports(name), host:profiles!host_id(first_name), session_participants(count)',
      )
      .gte('starts_at', new Date().toISOString())
      .order('starts_at');
  }

  createSession(session: {
    sport_id: number | null;
    place: string;
    starts_at: string;
    max_people: number;
  }) {
    return this.supabase.from('sessions').insert(session).select('id').single();
  }

  joinSession(sessionId: string) {
    return this.supabase.from('session_participants').insert({ session_id: sessionId });
  }

  leaveSession(sessionId: string) {
    return this.supabase.from('session_participants').delete().eq('session_id', sessionId);
  }

  cancelSession(sessionId: string) {
    return this.supabase.from('sessions').delete().eq('id', sessionId);
  }
}
