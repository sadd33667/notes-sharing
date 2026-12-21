import type { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: 'auth/callback', loadComponent: () => import('./auth-callback/auth-callback.page').then((m) => m.AuthCallbackPage) },
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./login/login.page').then((m) => m.LoginPage) },
  {
    path: 'tabs',
    canActivate: [authGuard],
    loadComponent: () => import('./tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      { path: 'dashboard', loadComponent: () => import('./dashboard/dashboard.page').then((m) => m.DashboardPage) },
      { path: 'notes', loadComponent: () => import('./notes/notes.page').then((m) => m.NotesPage) },
      { path: 'calendar', loadComponent: () => import('./calendar/calendar.page').then((m) => m.CalendarPage) },
      { path: 'friends', loadComponent: () => import('./friends/friends.page').then((m) => m.FriendsPage) },
      { path: 'profile', loadComponent: () => import('./profile/profile.page').then((m) => m.ProfilePage) },
      { path: 'notifications', loadComponent: () => import('./notifications/notifications.page').then((m) => m.NotificationsPage) },
      { path: 'shared', loadComponent: () => import('./shared/shared.page').then((m) => m.SharedPage) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  { path: 'home', redirectTo: 'tabs/dashboard', pathMatch: 'full' },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
];
