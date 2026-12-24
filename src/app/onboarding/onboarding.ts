import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Level, SupabaseService } from '../supabase';

interface Choice {
  id: number;
  name: string;
}

@Component({
  selector: 'app-onboarding',
  standalone: false,
  templateUrl: './onboarding.html',
  styleUrl: './onboarding.css',
})
export class Onboarding implements OnInit {
  private readonly supabase = inject(SupabaseService);
  private readonly router = inject(Router);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly ready = signal(false);
  readonly faculties = signal<Choice[]>([]);
  readonly campuses = signal<Choice[]>([]);
  readonly sports = signal<Choice[]>([]);
  readonly notificationOptions = [
    { key: 'new_messages', label: 'New messages' },
    { key: 'sport_reminder', label: 'Sport reminders' },
    { key: 'faculty_items', label: 'Listings from my faculty' },
    { key: 'weekly_events', label: 'Weekly events' },
  ];
  notifications: Record<string, boolean> = {
    new_messages: true, sport_reminder: true, faculty_items: false, weekly_events: true,
  };
  selectedSports: number[] = [];
  readonly levels: Level[] = ['L1', 'L2', 'L3', 'LP', 'M1', 'M2', 'Doctorat', 'DU'];
  readonly interests = ['Acheter et vendre', 'Donner', 'Entraide pour les cours', 'Faire du sport', 'Sorties', 'Trouver un coloc'];
  firstName = '';
  facultyId: number | null = null;
  campusId: number | null = null;
  level: Level | '' = '';
  selectedInterests: string[] = [];
  consent = false;

  ngOnInit() {
    void this.load();
  }

  async load() {
    this.loading.set(true);
    this.ready.set(false);
    this.error.set('');
    try {
      const user = await this.supabase.getUser();
      if (!user) {
        await this.router.navigateByUrl('/login');
        return;
      }
      const profile = await this.supabase.profile(user);
      if (profile.error) throw profile.error;
      if (profile.data) {
        await this.router.navigateByUrl('/home');
        return;
      }
      const [faculties, campuses, sports] = await Promise.all([
        this.supabase.faculties(), this.supabase.campuses(), this.supabase.sports(),
      ]);
      if (faculties.error) throw faculties.error;
      if (campuses.error) throw campuses.error;
      if (sports.error) throw sports.error;
      if (!faculties.data?.length || !campuses.data?.length) throw new Error('Campus and faculty choices are unavailable. Please try again.');
      this.faculties.set(faculties.data);
      this.campuses.set(campuses.data);
      this.sports.set(sports.data ?? []);
      this.ready.set(true);
    } catch (error) {
      this.error.set(this.errorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  toggleInterest(interest: string, checked: boolean) {
    this.selectedInterests = checked
      ? [...this.selectedInterests, interest]
      : this.selectedInterests.filter(value => value !== interest);
  }

  toggleSport(sportId: number, checked: boolean) {
    this.selectedSports = checked
      ? [...this.selectedSports, sportId]
      : this.selectedSports.filter(value => value !== sportId);
  }

  async save() {
    if (this.saving() || !this.ready()) return;
    this.error.set('');
    if (!this.consent || !this.level || !this.facultyId || !this.campusId || this.firstName.trim().length > 50) {
      this.error.set('Choose your faculty, campus and level, and accept the community rules.');
      return;
    }
    this.saving.set(true);
    try {
      const user = await this.supabase.getUser();
      if (!user) {
        await this.router.navigateByUrl('/login');
        return;
      }
      const existing = await this.supabase.profile(user);
      if (existing.error) throw existing.error;
      if (!existing.data) {
        const { error } = await this.supabase.createProfile(user, {
          first_name: this.firstName.trim() || null,
          faculty_id: this.facultyId,
          campus_id: this.campusId,
          level: this.level,
          interests: this.selectedInterests,
        });
        if (error) throw error;
      }
      const sports = await this.supabase.setMySports(user.id, this.selectedSports);
      if (sports.error) throw sports.error;
      const notifications = await this.supabase.updateNotificationSettings(user.id, this.notifications);
      if (notifications.error) throw notifications.error;
      await this.router.navigateByUrl('/home');
    } catch (error) {
      this.error.set(this.errorMessage(error));
    } finally {
      this.saving.set(false);
    }
  }

  private errorMessage(error: unknown): string {
    return error && typeof error === 'object' && 'message' in error && typeof error.message === 'string'
      ? error.message : 'Something went wrong. Please try again.';
  }
}
