import { Routes } from '@angular/router';
import { Landing } from './landing';
import { authGuard } from './auth/auth-guard';
import { Login } from './auth/login/login';
import { Home } from './home/home';
import { Onboarding } from './onboarding/onboarding';

export const routes: Routes = [
  { path: '', component: Landing, pathMatch: 'full' },
  { path: 'signup', component: Login, data: { signup: true } },
  { path: 'login', component: Login },
  { path: 'onboarding', component: Onboarding, canActivate: [authGuard] },
  { path: 'home', component: Home, canActivate: [authGuard], data: { requireProfile: true } },
  { path: '**', redirectTo: 'home' },
];
