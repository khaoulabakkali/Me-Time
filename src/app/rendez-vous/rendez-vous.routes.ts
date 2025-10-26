import { Routes } from '@angular/router';

export const rendezVousRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./rendez-vous-list.page').then(m => m.RendezVousListPage)
  },
  {
    path: 'add',
    loadComponent: () => import('./rendez-vous-form.page').then(m => m.RendezVousFormPage)
  },
  {
    path: 'edit/:id',
    loadComponent: () => import('./rendez-vous-form.page').then(m => m.RendezVousFormPage)
  }
];
