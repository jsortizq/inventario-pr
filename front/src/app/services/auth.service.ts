import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable, of } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { Router } from '@angular/router';

export interface User {
  id: number;
  usuario: string;
  nombre: string;
  role: 'admin' | 'usuario';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = environment.apiUrl;

  isAuthenticated = signal(!!localStorage.getItem('token'));
  user = signal<User | null>(this.obtenerUsuarioGuardado());
  ultimoError = signal('');

  isAdmin = computed(() => this.user()?.role === 'admin');

  private obtenerUsuarioGuardado(): User | null {
    const datos = localStorage.getItem('user');
    return datos ? JSON.parse(datos) : null;
  }

  login(usuario: string, contrasena: string): Observable<boolean> {
    return this.http.post<{ token: string; user: User }>(`${this.apiUrl}/auth/login`, { usuario, contrasena }).pipe(
      tap(res => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        this.user.set(res.user);
        this.isAuthenticated.set(true);
        this.ultimoError.set('');
      }),
      map(() => true),
      catchError((err) => {
        this.isAuthenticated.set(false);
        const msg = err.error?.message || err.error?.error || 'Error al conectar con el servidor';
        this.ultimoError.set(msg);
        return of(false);
      })
    );
  }

  logout() {
    const token = localStorage.getItem('token');
    if (token) {
      this.http.post(`${this.apiUrl}/auth/logout`, {}).subscribe({
        complete: () => this.limpiarSesion(),
        error: () => this.limpiarSesion(),
      });
    } else {
      this.limpiarSesion();
    }
  }

  private limpiarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.isAuthenticated.set(false);
    this.user.set(null);
    this.router.navigate(['/login']);
  }
}
