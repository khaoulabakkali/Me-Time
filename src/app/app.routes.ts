import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard.page').then(m => m.DashboardPage)
  },
  {
    path: 'home',
    loadComponent: () => import('./tab1/tab1.page').then(m => m.HomePage)
  },
  {
    path: 'personnel',
    loadComponent: () => import('./personnel/personnel-list.page').then(m => m.PersonnelListPage)
  },
  {
    path: 'personnel/add',
    loadComponent: () => import('./personnel/personnel-form.page').then(m => m.PersonnelFormPage)
  },
  {
    path: 'personnel/edit/:id',
    loadComponent: () => import('./personnel/personnel-form.page').then(m => m.PersonnelFormPage)
  },
  {
    path: 'settings',
    loadComponent: () => import('./settings/settings.page').then(m => m.SettingsPage)
  },
  {
    path: 'settings/types-service',
    loadComponent: () => import('./settings/types-service/types-service-list.page').then(m => m.TypesServiceListPage)
  },
  {
    path: 'settings/types-service/add',
    loadComponent: () => import('./settings/types-service/types-service-form.page').then(m => m.TypesServiceFormPage)
  },
  {
    path: 'settings/types-service/edit/:id',
    loadComponent: () => import('./settings/types-service/types-service-form.page').then(m => m.TypesServiceFormPage)
  },
  {
    path: 'settings/societe',
    loadComponent: () => import('./settings/societe/societe.page').then(m => m.SocietePage)
  },
  {
    path: 'contact',
    loadComponent: () => import('./contact/contact.page').then(m => m.ContactPage)
  },
  {
    path: 'rendez-vous',
    loadComponent: () => import('./rendez-vous/rendez-vous-list.page').then(m => m.RendezVousListPage)
  },
  {
    path: 'rendez-vous/add',
    loadComponent: () => import('./rendez-vous/rendez-vous-form.page').then(m => m.RendezVousFormPage)
  },
  {
    path: 'rendez-vous/edit/:id',
    loadComponent: () => import('./rendez-vous/rendez-vous-form.page').then(m => m.RendezVousFormPage)
  },
  {
    path: 'clients/add',
    loadComponent: () => import('./clients/client-form.page').then(m => m.ClientFormPage)
  },
  {
    path: 'clients/edit/:id',
    loadComponent: () => import('./clients/client-form.page').then(m => m.ClientFormPage)
  },
  {
    path: 'clients/view/:id',
    loadComponent: () => import('./clients/client-detail.page').then(m => m.ClientDetailPage)
  },
  {
    path: 'clients',
    loadComponent: () => import('./clients/clients-list.page').then(m => m.ClientsListPage)
  },
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
];
