import { Injectable, inject } from '@angular/core';
import { SupabaseConnection } from './client';
import { AuthChangeEvent, Session, User } from '@supabase/supabase-js';
import { isUniversityEmail, UNIVERSITY_EMAIL_ERROR } from '../auth/university-email';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly supabase = inject(SupabaseConnection).client;

  async signIn(email: string, shouldCreateUser = false) {
    email = email.trim().toLowerCase();
    if (!isUniversityEmail(email)) throw new Error(UNIVERSITY_EMAIL_ERROR);
    return this.supabase.auth.signInWithOtp({ email, options: { shouldCreateUser } });
  }

  async verifyCode(email: string, token: string) {
    email = email.trim().toLowerCase();
    if (!isUniversityEmail(email)) throw new Error(UNIVERSITY_EMAIL_ERROR);
    return this.supabase.auth.verifyOtp({ email, token, type: 'email' });
  }

  signOut() {
    return this.supabase.auth.signOut();
  }

  async getUser(): Promise<User | null> {
    const { data, error } = await this.supabase.auth.getUser();
    return error || !isUniversityEmail(data.user?.email) ? null : data.user;
  }

  authChanges(callback: (event: AuthChangeEvent, session: Session | null) => void) {
    return this.supabase.auth.onAuthStateChange(callback);
  }
}
