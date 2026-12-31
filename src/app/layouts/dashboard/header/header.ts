/*
   Header

   Dashboard top bar containing the Spartan sidebar toggle trigger, dynamic
   route breadcrumb label, and signed-in session badge.
*/

import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideUser } from '@ng-icons/lucide';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { AuthService } from '@app/core/auth/auth.service';

// Constants
const ROUTE_LABELS: Readonly<Record<string, string>> = {
  '/ingest': 'Ingest',
  '/discovery': 'Discovery',
  '/construction': 'Construction',
  '/export': 'Export',
  '/audit': 'Audit Log',
};

@Component({
  selector: 'app-header',
  imports: [NgIcon, HlmSeparatorImports, HlmSidebarImports],
  providers: [provideIcons({ lucideUser })],
  templateUrl: './header.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  // Vars
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  // Derived
  readonly userEmail = computed(() => this.authService.userEmail() ?? 'Demo session');

  readonly pageLabel = computed(() => {
    const cleanPath = this.currentUrl().split('?')[0]?.split('#')[0] ?? '';
    return ROUTE_LABELS[cleanPath] ?? '';
  });
}
