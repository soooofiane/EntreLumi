import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SupabaseService } from '../supabase';

export const authGuard: CanActivateFn = async (route) => {
  const supabase = inject(SupabaseService);
  const router = inject(Router);
  const user = await supabase.getUser();
  if (!user) return router.parseUrl('/login');
  if (route.data['requireProfile']) {
    try {
      const { data, error } = await supabase.profile(user);
      if (error || !data) return router.parseUrl('/onboarding');
    } catch {
      return router.parseUrl('/onboarding');
    }
  }
  return true;
};
