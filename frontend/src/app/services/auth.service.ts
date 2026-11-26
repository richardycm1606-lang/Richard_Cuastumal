import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  CredencialesLogin,
  Usuario,
  UsuarioCreate,
} from '../models/usuario.model';

const SESSION_KEY = 'hospital-usuario';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly authUrl = `${environment.apiUrl}/auth`;

  login(credentials: CredencialesLogin): Observable<Usuario> {
    return this.http
      .post<Usuario>(`${this.authUrl}/login`, credentials)
      .pipe(tap((usuario) => this.saveSession(usuario)));
  }

  registro(usuario: UsuarioCreate): Observable<Usuario> {
    return this.http
      .post<Usuario>(`${this.authUrl}/registro`, usuario)
      .pipe(tap((createdUsuario) => this.saveSession(createdUsuario)));
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_KEY);
  }

  isLoggedIn(): boolean {
    return this.getUsuarioActual() !== null;
  }

  getUsuarioActual(): Usuario | null {
    const storedUsuario = sessionStorage.getItem(SESSION_KEY);
    if (storedUsuario === null) {
      return null;
    }

    try {
      const usuario: unknown = JSON.parse(storedUsuario);
      if (this.isUsuario(usuario)) {
        return usuario;
      }
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }
    }

    sessionStorage.removeItem(SESSION_KEY);
    return null;
  }

  private saveSession(usuario: Usuario): void {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(usuario));
  }

  private isUsuario(value: unknown): value is Usuario {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const usuario = value as Partial<Usuario>;
    return (
      typeof usuario.id === 'number' &&
      typeof usuario.identificacion === 'string' &&
      typeof usuario.nombre === 'string' &&
      typeof usuario.apellido === 'string' &&
      typeof usuario.email === 'string' &&
      typeof usuario.nombre_usuario === 'string' &&
      (usuario.cargo === 'Doctor' ||
        usuario.cargo === 'Especialista' ||
        usuario.cargo === 'Administrativo') &&
      (usuario.estado === 'Activado' || usuario.estado === 'Desactivado')
    );
  }
}
