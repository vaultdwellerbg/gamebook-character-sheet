import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'character'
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
    path: 'stash',
    loadComponent: () =>
      import('./features/stash/stash-page.component').then((m) => m.StashPageComponent),
    title: 'Stash'
  },
  {
    path: 'abilities',
    loadComponent: () =>
      import('./features/abilities/abilities-page.component').then((m) => m.AbilitiesPageComponent),
    title: 'Abilities'
  },
  {
    path: 'combat',
    loadComponent: () =>
      import('./features/combat/combat-page.component').then((m) => m.CombatPageComponent),
    title: 'Combat'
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
  { path: '**', redirectTo: 'character' }
];
