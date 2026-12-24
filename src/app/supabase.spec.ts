import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { SupabaseService } from './supabase';
import { SupabaseConnection } from './supabase/client';
import { AuthService } from './supabase/auth.service';
import { ProfileService } from './supabase/profile.service';

describe('SupabaseService', () => {
  const client = {
    auth: { signInWithOtp: vi.fn(), getUser: vi.fn() },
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
    expect(await service.signIn('student@example.com', true)).toBe(response);
    expect(client.auth.signInWithOtp).toHaveBeenLastCalledWith({
      email: 'student@example.com', options: { shouldCreateUser: true },
    });
    await TestBed.inject(AuthService).signIn('student@example.com');
    expect(client.auth.signInWithOtp).toHaveBeenLastCalledWith({
      email: 'student@example.com', options: { shouldCreateUser: false },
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
});
