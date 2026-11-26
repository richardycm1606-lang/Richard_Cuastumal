import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  Estado,
  Usuario,
  UsuarioCreate,
  UsuarioUpdate,
} from '../models/usuario.model';

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly usuariosUrl = `${environment.apiUrl}/usuarios`;

  listar(buscar?: string): Observable<Usuario[]> {
    let params = new HttpParams();
    if (buscar) {
      params = params.set('buscar', buscar);
    }

    return this.http.get<Usuario[]>(this.usuariosUrl, { params });
  }

  obtener(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.usuariosUrl}/${id}`);
  }

  crear(usuario: UsuarioCreate): Observable<Usuario> {
    return this.http.post<Usuario>(this.usuariosUrl, usuario);
  }

  actualizar(id: number, usuario: UsuarioUpdate): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.usuariosUrl}/${id}`, usuario);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.usuariosUrl}/${id}`);
  }

  cambiarEstado(id: number, estado?: Estado): Observable<Usuario> {
    const body = estado === undefined ? {} : { estado };
    return this.http.patch<Usuario>(`${this.usuariosUrl}/${id}/estado`, body);
  }
}
