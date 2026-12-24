import { Injectable, inject } from '@angular/core';
import { SupabaseConnection } from './client';
import { User } from '@supabase/supabase-js';
import { Profile } from './types';

const PROFILE_COLUMNS = 'id, first_name, faculty_id, campus_id, level, interests';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly supabase = inject(SupabaseConnection).client;

  profile(user: User) {
    return this.supabase.from('profiles').select(PROFILE_COLUMNS).eq('id', user.id).maybeSingle();
  }

  createProfile(user: User, profile: Profile) {
    return this.supabase
      .from('profiles')
      .insert({ ...profile, id: user.id, rules_accepted_at: new Date().toISOString() });
  }

  updateProfile(user: User, changes: Partial<Profile>) {
    return this.supabase.from('profiles').update(changes).eq('id', user.id);
  }

  faculties() {
    return this.supabase.from('faculties').select('id, name').order('id');
  }

  campuses() {
    return this.supabase.from('campuses').select('id, code, name').order('id');
  }
}
