export type Cargo = 'Doctor' | 'Especialista' | 'Administrativo';
export type Estado = 'Activado' | 'Desactivado';

export interface Usuario {
  id: number;
  identificacion: string;
  nombre: string;
  apellido: string;
  email: string;
  cargo: Cargo;
  telefono: string;
  nombre_usuario: string;
  contrasena?: string;
  estado: Estado;
}

export type UsuarioCreate = Omit<Usuario, 'id' | 'contrasena' | 'estado'> & {
  contrasena: string;
  estado?: Estado;
};

export type UsuarioUpdate = Partial<Omit<Usuario, 'id'>>;

export type CredencialesLogin = Pick<Usuario, 'identificacion'> & {
  contrasena: string;
};
