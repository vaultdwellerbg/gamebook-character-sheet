import { Routes } from '@angular/router';
import { AbilitiesPageComponent } from './features/abilities/abilities-page.component';
import { BackpackPageComponent } from './features/backpack/backpack-page.component';
import { CharacterPageComponent } from './features/character/character-page.component';
import { DashboardPageComponent } from './features/dashboard/dashboard-page.component';
import { EquipmentPageComponent } from './features/equipment/equipment-page.component';
import { HistoryPageComponent } from './features/history/history-page.component';
import { SettingsPageComponent } from './features/settings/settings-page.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: DashboardPageComponent, title: 'Dashboard' },
  { path: 'character', component: CharacterPageComponent, title: 'Character' },
  { path: 'equipment', component: EquipmentPageComponent, title: 'Equipment' },
  { path: 'backpack', component: BackpackPageComponent, title: 'Backpack' },
  { path: 'abilities', component: AbilitiesPageComponent, title: 'Abilities' },
  { path: 'history', component: HistoryPageComponent, title: 'History' },
  { path: 'settings', component: SettingsPageComponent, title: 'Settings' },
  { path: '**', redirectTo: '' }
];
