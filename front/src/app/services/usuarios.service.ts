import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Usuario {
  id: number;
  nombre: string;
  cedula: string;
  usuario: string;
  role: 'admin' | 'usuario';
}

export interface UsuarioCrear {
  nombre: string;
  cedula: string;
  usuario: string;
  contrasena: string;
  role: 'admin' | 'usuario';
}

@Injectable({ providedIn: 'root' })
export class UsuariosService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  usuarios = signal<Usuario[]>([]);

  cargarUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.apiUrl}/usuarios`).pipe(
      tap(data => this.usuarios.set(data))
    );
  }

  crearUsuario(u: UsuarioCrear): Observable<Usuario> {
    return this.http.post<Usuario>(`${this.apiUrl}/usuarios`, {
      nombre: u.nombre,
      cedula: u.cedula,
      usuario: u.usuario,
      contrasena: u.contrasena,
      role: u.role,
    }).pipe(tap(() => this.cargarUsuarios().subscribe()));
  }

  actualizarUsuario(id: number, u: Partial<UsuarioCrear>): Observable<Usuario> {
    const body: any = {};
    if (u.nombre !== undefined) body.nombre = u.nombre;
    if (u.cedula !== undefined) body.cedula = u.cedula;
    if (u.usuario !== undefined) body.usuario = u.usuario;
    if (u.contrasena !== undefined) body.contrasena = u.contrasena;
    if (u.role !== undefined) body.role = u.role;
    return this.http.put<Usuario>(`${this.apiUrl}/usuarios/${id}`, body).pipe(
      tap(() => this.cargarUsuarios().subscribe())
    );
  }

  eliminarUsuario(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/usuarios/${id}`).pipe(
      tap(() => this.cargarUsuarios().subscribe())
    );
  }
}
