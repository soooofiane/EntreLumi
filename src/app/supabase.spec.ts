import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { SupabaseService } from './supabase';
import { SupabaseConnection } from './supabase/client';
import { AuthService } from './supabase/auth.service';
import { ProfileService } from './supabase/profile.service';

describe('SupabaseService', () => {
  const client = {
    auth: { signInWithOtp: vi.fn(), verifyOtp: vi.fn(), getUser: vi.fn() },
    from: vi.fn(),
  };

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [{ provide: SupabaseConnection, useValue: { client } }],
    });
  });

  it('should be created', () => {
    expect(TestBed.inject(SupabaseService)).toBeTruthy();
  });

  it('preserves signup options through the facade and direct auth service', async () => {
    const response = { data: {}, error: null };
    client.auth.signInWithOtp.mockResolvedValue(response);
    const service = TestBed.inject(SupabaseService);
    expect(await service.signIn(' Student@UNIV-LYON2.FR ', true)).toBe(response);
    expect(client.auth.signInWithOtp).toHaveBeenLastCalledWith({
      email: 'student@univ-lyon2.fr', options: { shouldCreateUser: true },
    });
    await TestBed.inject(AuthService).signIn('student@univ-lyon2.fr');
    expect(client.auth.signInWithOtp).toHaveBeenLastCalledWith({
      email: 'student@univ-lyon2.fr', options: { shouldCreateUser: false },
    });
  });

  it('uses the same client for profile calls through either entry point', async () => {
    const response = { data: [{ id: 1, name: 'Faculty' }], error: null };
    const order = vi.fn().mockResolvedValue(response);
    const select = vi.fn().mockReturnValue({ order });
    client.from.mockReturnValue({ select });
    expect(await TestBed.inject(SupabaseService).faculties()).toBe(response);
    expect(await TestBed.inject(ProfileService).faculties()).toBe(response);
    expect(client.from).toHaveBeenCalledTimes(2);
    expect(client.from).toHaveBeenLastCalledWith('faculties');
    expect(select).toHaveBeenLastCalledWith('id, name');
    expect(order).toHaveBeenLastCalledWith('id');
  });

  it('keeps current-user error handling intact', async () => {
    client.auth.getUser.mockResolvedValue({ data: { user: null }, error: { message: 'Expired' } });
    expect(await TestBed.inject(SupabaseService).getUser()).toBeNull();
  });

  it.each(['student@gmail.com', 'student@univ-lyon2.fr.example.com', 'student@sub.univ-lyon2.fr', 'student@@univ-lyon2.fr', ''])('rejects %s before sending or verifying an OTP', async (email) => {
    const service = TestBed.inject(AuthService);
    await expect(service.signIn(email, true)).rejects.toThrow('@univ-lyon2.fr');
    await expect(service.signIn(email, false)).rejects.toThrow('@univ-lyon2.fr');
    await expect(service.verifyCode(email, '123456')).rejects.toThrow('@univ-lyon2.fr');
    expect(client.auth.signInWithOtp).not.toHaveBeenCalled();
    expect(client.auth.verifyOtp).not.toHaveBeenCalled();
  });

  it('does not expose existing non-university sessions to protected pages', async () => {
    client.auth.getUser.mockResolvedValue({ data: { user: { email: 'student@gmail.com' } }, error: null });
    expect(await TestBed.inject(AuthService).getUser()).toBeNull();
  });

  it('returns university users', async () => {
    const user = { id: 'student-id', email: 'student@univ-lyon2.fr' };
    client.auth.getUser.mockResolvedValue({ data: { user }, error: null });
    expect(await TestBed.inject(AuthService).getUser()).toBe(user);
  });
});
