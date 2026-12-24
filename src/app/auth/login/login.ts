import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SupabaseService } from '../../supabase';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly supabase = inject(SupabaseService);
  private readonly router = inject(Router);
  readonly signup = inject(ActivatedRoute).snapshot.data['signup'] === true;
  readonly busy = signal(false);
  readonly sent = signal(false);
  readonly error = signal('');
  readonly notice = signal('');
  email = '';
  code = '';

  async sendCode() {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.notice.set('');
    this.email = this.email.trim();
    try {
      const { error } = await this.supabase.signIn(this.email, this.signup);
      if (error) throw error;
      this.sent.set(true);
      this.notice.set('Check your inbox for your verification code.');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not send the code. Please try again.');
    } finally {
      this.busy.set(false);
    }
  }

  async verifyCode() {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.notice.set('');
    try {
      const { data, error } = await this.supabase.verifyCode(this.email, this.code.trim());
      if (error) throw error;
      if (!data.session) throw new Error('No session was created. Please request a new code.');
      await this.router.navigateByUrl('/home');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not verify the code. Please try again.');
    } finally {
      this.busy.set(false);
    }
  }

  changeEmail() {
    this.sent.set(false);
    this.code = '';
    this.error.set('');
    this.notice.set('');
  }
}
