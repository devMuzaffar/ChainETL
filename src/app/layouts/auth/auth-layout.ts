/*
   Auth Layout

   Full-viewport unauthenticated shell wrapped in a theme-tinted DarkVeil
   shader background, pairing a brief workflow overview with the routed form.
*/

// Imports
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgxDarkVeilComponent } from '@omnedia/ngx-dark-veil';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, NgxDarkVeilComponent],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayout {
  // Vars
  protected readonly year = new Date().getFullYear();
}
