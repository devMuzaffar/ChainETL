/*
   Header

   Dashboard top bar containing the Spartan sidebar toggle trigger, workspace
   label, and signed-in session badge with sign-out action.
*/

// Imports
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLogOut, lucideUser } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-header',
  imports: [NgIcon, HlmButtonImports, HlmSeparatorImports, HlmSidebarImports],
  providers: [provideIcons({ lucideUser, lucideLogOut })],
  templateUrl: './header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  // Vars
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly userEmail = computed(() => this.authService.userEmail() ?? 'Demo session');

  // Handlers
  onLogout(): void {
    this.authService.logout();
    void this.router.navigate(['/auth/login']);
  }
}
