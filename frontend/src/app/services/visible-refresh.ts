import { filter, timer } from 'rxjs';

export function refreshWhileVisible(refresh: () => void) {
  return timer(0, 30_000)
    .pipe(filter(() => document.visibilityState === 'visible'))
    .subscribe(refresh);
}