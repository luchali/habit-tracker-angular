import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'My Habits | Habit Tracker',
    loadComponent: () =>
      import('@pages/home/home').then(m => m.Home),
  },
  {
    path: 'about',
    title: 'About Us | Habit Tracker',
    loadComponent: () =>
      import('@pages/about/about').then(m => m.About),
  },
  {
    path: '**',
    redirectTo: '',
  },
];