/*
   Menu List

   Sidebar navigation model for ChainETL. Holds nav groups, labels, icons, and
   routes. Active state is resolved at render time by `routerLinkActive`.
*/

// Types
// export type NavPermission = PermissionRequirement | 'authenticated';

export interface NavItem {
  icon: string;
  label: string;
  route: string;
  // permission: NavPermission;
  isActive?: boolean;
  badge?: string;
  subItems?: { label: string; route: string; isActive?: boolean }[];
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

// Menu List
export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      {
        icon: 'lucideLayoutDashboard',
        label: 'Ingest',
        route: '/ingest',
        // permission: 'authenticated',
      },
      {
        icon: 'lucideFileSearch',
        label: 'Discovery',
        route: '/discovery',
        // permission: 'authenticated',
      },
      {
        icon: 'lucideHardHat',
        label: 'Construction',
        route: '/construction',
        // permission: 'authenticated',
      },
      {
        icon: 'lucidePackage',
        label: 'Export',
        route: '/export',
        // permission: 'authenticated',
      },
      {
        icon: 'lucideClipboardList',
        label: 'Audit Log',
        route: '/audit',
        // permission: 'authenticated',
      },
    ],
  },
];
