/*
   Dashboard Layout

   Authenticated shell powered by Spartan UI sidebar primitives. Hosts the
   header, scrollable 12-column page grid, and scrolling footer.
*/

// Imports
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { Header } from './header/header';
import { DashboardSidebar } from './sidebar/sidebar';

@Component({
  selector: 'app-dashboard-layout',
  imports: [RouterOutlet, HlmSidebarImports, Header, DashboardSidebar],
  templateUrl: './dashboard-layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardLayout {
  // Vars
  protected readonly year = new Date().getFullYear();
}
