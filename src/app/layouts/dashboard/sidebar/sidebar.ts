/*
   Dashboard Sidebar

   Navigation panel built with Spartan UI sidebar primitives. Renders the
   ChainETL brand mark, grouped routes from `NAV_GROUPS`, and signed-in footer.
*/

import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideClipboardList,
  lucideFileSearch,
  lucideHardHat,
  lucideLayoutDashboard,
  lucideLogOut,
  lucidePackage,
} from '@ng-icons/lucide';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { AuthService } from '@app/core/auth/auth.service';
import { NAV_GROUPS } from '@app/layouts/dashboard/menu-list';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, NgIcon, HlmSidebarImports],
  providers: [
    provideIcons({
      lucideClipboardList,
      lucideFileSearch,
      lucideHardHat,
      lucideLayoutDashboard,
      lucideLogOut,
      lucidePackage,
    }),
  ],
  templateUrl: './sidebar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: contents;
    }
  `,
})
export class DashboardSidebar {
  // Vars
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly navGroups = NAV_GROUPS;

  // Derived
  readonly userEmail = computed(() => this.authService.userEmail() ?? 'demo@chainetl.local');
  readonly userInitials = computed(() => {
    const email = this.userEmail();
    const localPart = email.split('@')[0] ?? 'CE';
    const parts = localPart.split(/[._-]+/).filter(Boolean);
    return parts.length >= 2
      ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
      : localPart.slice(0, 2).toUpperCase();
  });

  // Handlers
  onLogout(): void {
    this.authService.logout();
    void this.router.navigate(['/auth/login']);
  }
}
