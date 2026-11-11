import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const hayToken = auth.isAuthenticated() || !!localStorage.getItem('token');
  if (hayToken) {
    if (!auth.isAuthenticated()) {
      auth.isAuthenticated.set(true);
    }
    return true;
  }

  return router.parseUrl('/login');
};
