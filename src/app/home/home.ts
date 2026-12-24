import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SupabaseService } from '../supabase';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly supabase = inject(SupabaseService);
  private readonly router = inject(Router);
  readonly busy = signal(false);
  readonly error = signal('');

  async logout() {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const { error } = await this.supabase.signOut();
      if (error) throw error;
      await this.router.navigateByUrl('/');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not log out. Please try again.');
    } finally {
      this.busy.set(false);
    }
  }
}
