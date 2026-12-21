import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

const TOKEN_KEY = 'notes_token';

/** True when a JWT is stored and its `exp` time has not passed yet. */
export function hasValidToken(): boolean {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    const valid = typeof payload.exp !== 'number' || payload.exp * 1000 > Date.now();
    if (!valid) localStorage.removeItem(TOKEN_KEY); // expired: clean it up
    return valid;
  } catch {
    localStorage.removeItem(TOKEN_KEY); // malformed token
    return false;
  }
}

/** Pages that need a signed-in user. */
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return hasValidToken() ? true : router.parseUrl('/login');
};

/** Login page: a user who is already signed in goes to the dashboard instead. */
export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);
  return hasValidToken() ? router.parseUrl('/tabs/dashboard') : true;
};
