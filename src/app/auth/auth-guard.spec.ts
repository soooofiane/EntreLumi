import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { SupabaseService } from '../supabase';

import { authGuard } from './auth-guard';

describe('authGuard', () => {
  const service = { getUser: vi.fn(), profile: vi.fn() };
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => authGuard(...guardParameters));

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: SupabaseService, useValue: service }] });
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });

  it('redirects signed-out users to login', async () => {
    service.getUser.mockResolvedValue(null);
    const result = await executeGuard({ data: {} } as ActivatedRouteSnapshot, {} as RouterStateSnapshot);
    expect(result).toEqual(TestBed.inject(Router).parseUrl('/login'));
  });

  it('requires a profile to enter home', async () => {
    service.getUser.mockResolvedValue({ id: 'student-id' });
    service.profile.mockResolvedValue({ data: null, error: null });
    const route = new ActivatedRouteSnapshot();
    route.data = { requireProfile: true };
    const result = await executeGuard(route, {} as RouterStateSnapshot);
    expect(result).toEqual(TestBed.inject(Router).parseUrl('/onboarding'));
  });

  it('allows users with a profile to enter home', async () => {
    service.getUser.mockResolvedValue({ id: 'student-id' });
    service.profile.mockResolvedValue({ data: { id: 'student-id' }, error: null });
    const route = new ActivatedRouteSnapshot();
    route.data = { requireProfile: true };
    expect(await executeGuard(route, {} as RouterStateSnapshot)).toBe(true);
  });

  it('allows authenticated users into onboarding without a profile lookup', async () => {
    service.getUser.mockResolvedValue({ id: 'student-id' });
    expect(await executeGuard({ data: {} } as ActivatedRouteSnapshot, {} as RouterStateSnapshot)).toBe(true);
    expect(service.profile).not.toHaveBeenCalled();
  });
});
