import { Component } from '@angular/core';

@Component({
  selector: 'app-landing',
  standalone: false,
  template: `
    <main class="page">
      <section class="card">
        <p class="brand">EntreLumi</p>
        <h1>A place to connect.</h1>
        <p>Join your community. Create an account or log in with a code sent to your email.</p>
        <div class="actions">
          <a class="button" routerLink="/signup">Sign up</a>
          <a class="button secondary" routerLink="/login">Log in</a>
        </div>
      </section>
    </main>
  `,
})
export class Landing {}
