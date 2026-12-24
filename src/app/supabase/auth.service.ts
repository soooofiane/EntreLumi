import { Injectable, inject } from '@angular/core';
import { SupabaseConnection } from './client';
import { AuthChangeEvent, Session, User } from '@supabase/supabase-js';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly supabase = inject(SupabaseConnection).client;

  signIn(email: string, shouldCreateUser = false) {
    return this.supabase.auth.signInWithOtp({ email, options: { shouldCreateUser } });
  }

  verifyCode(email: string, token: string) {
    return this.supabase.auth.verifyOtp({ email, token, type: 'email' });
  }

  signOut() {
    return this.supabase.auth.signOut();
  }

  async getUser(): Promise<User | null> {
    const { data, error } = await this.supabase.auth.getUser();
    return error ? null : data.user;
  }

  authChanges(callback: (event: AuthChangeEvent, session: Session | null) => void) {
    return this.supabase.auth.onAuthStateChange(callback);
  }
}
