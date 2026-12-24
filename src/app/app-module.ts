import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Landing } from './landing';

import { App } from './app';
import { routes } from './app.routes';
import { Login } from './auth/login/login';
import { Onboarding } from './onboarding/onboarding';
import { Home } from './home/home';

@NgModule({
  declarations: [App, Login, Onboarding, Home, Landing],
  imports: [BrowserModule, FormsModule, RouterModule.forRoot(routes)],
  providers: [provideBrowserGlobalErrorListeners()],
  bootstrap: [App],
})
export class AppModule {}
