import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { SupabaseService } from '../supabase';

import { Onboarding } from './onboarding';

describe('Onboarding', () => {
  let component: Onboarding;
  let fixture: ComponentFixture<Onboarding>;
  const service = {
    getUser: vi.fn(), profile: vi.fn(), faculties: vi.fn(), campuses: vi.fn(), createProfile: vi.fn(),
    sports: vi.fn(), setMySports: vi.fn(), updateNotificationSettings: vi.fn(),
  };
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    vi.resetAllMocks();
    service.getUser.mockResolvedValue({ id: 'student-id' });
    service.profile.mockResolvedValue({ data: null, error: null });
    service.faculties.mockResolvedValue({ data: [{ id: 1, name: 'Faculty' }], error: null });
    service.campuses.mockResolvedValue({ data: [{ id: 2, name: 'Campus' }], error: null });
    service.createProfile.mockResolvedValue({ error: null });
    service.sports.mockResolvedValue({ data: [{ id: 1, name: 'Football' }], error: null });
    service.setMySports.mockResolvedValue({ error: null });
    service.updateNotificationSettings.mockResolvedValue({ error: null });
    await TestBed.configureTestingModule({
      declarations: [Onboarding],
      imports: [FormsModule, RouterLink],
      providers: [provideRouter([]), { provide: SupabaseService, useValue: service }],
    }).compileComponents();
    navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    fixture = TestBed.createComponent(Onboarding);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.ready()).toBe(true);
  });

  it('does not save without consent', async () => {
    component.facultyId = 1;
    component.campusId = 2;
    component.level = 'L1';
    await component.save();
    expect(service.createProfile).not.toHaveBeenCalled();
  });

  it('saves the profile and then opens home', async () => {
    component.facultyId = 1;
    component.campusId = 2;
    component.level = 'L1';
    component.consent = true;
    component.selectedInterests = ['Donner'];
    await component.save();
    expect(service.createProfile).toHaveBeenCalledWith({ id: 'student-id' }, {
      first_name: null, faculty_id: 1, campus_id: 2, level: 'L1', interests: ['Donner'],
    });
    expect(navigate).toHaveBeenCalledWith('/home');
    expect(service.setMySports).toHaveBeenCalledWith('student-id', []);
    expect(service.updateNotificationSettings).toHaveBeenCalledWith('student-id', component.notifications);
  });

  it('shows database errors without navigating', async () => {
    component.facultyId = 1;
    component.campusId = 2;
    component.level = 'L1';
    component.consent = true;
    service.createProfile.mockResolvedValue({ error: { message: 'Save failed' } });
    await component.save();
    expect(component.error()).toBe('Save failed');
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does not treat a failed profile lookup as a missing profile', async () => {
    service.profile.mockResolvedValue({ data: null, error: { message: 'Lookup failed' } });
    await component.load();
    expect(component.ready()).toBe(false);
    expect(component.error()).toBe('Lookup failed');
  });

  it('redirects existing profiles to home', async () => {
    service.profile.mockResolvedValue({ data: { id: 'student-id' }, error: null });
    await component.load();
    expect(navigate).toHaveBeenCalledWith('/home');
    expect(service.createProfile).not.toHaveBeenCalled();
  });
});
