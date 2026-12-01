import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'My Habits | Habit Tracker',
    loadComponent: () =>
      import('@pages/home/home').then(m => m.Home),
  },
  {
    path: '**',
    redirectTo: '',
  },
];