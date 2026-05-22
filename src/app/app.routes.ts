import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/dashboard/dashboard-page.component').then((m) => m.DashboardPageComponent),
    title: 'Dashboard'
  },
  {
    path: 'character',
    loadComponent: () =>
      import('./features/character/character-page.component').then((m) => m.CharacterPageComponent),
    title: 'Character'
  },
  {
    path: 'equipment',
    loadComponent: () =>
      import('./features/equipment/equipment-page.component').then((m) => m.EquipmentPageComponent),
    title: 'Equipment'
  },
  {
    path: 'backpack',
    loadComponent: () =>
      import('./features/backpack/backpack-page.component').then((m) => m.BackpackPageComponent),
    title: 'Backpack'
  },
  {
    path: 'abilities',
    loadComponent: () =>
      import('./features/abilities/abilities-page.component').then((m) => m.AbilitiesPageComponent),
    title: 'Abilities'
  },
  {
    path: 'history',
    loadComponent: () =>
      import('./features/history/history-page.component').then((m) => m.HistoryPageComponent),
    title: 'History'
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./features/settings/settings-page.component').then((m) => m.SettingsPageComponent),
    title: 'Settings'
  },
  { path: '**', redirectTo: '' }
];
