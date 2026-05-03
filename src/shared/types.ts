export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  password_hash: string;
  created_at: string;
}

export interface Nota {
  id: string;
  usuario_id: string;
  titulo: string;
  contenido: string;
  created_at: string;
  updated_at: string;
}

export type UsuarioPublico = Omit<Usuario, "password_hash">;

export interface TokenPayload {
  usuario_id: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  usuario: UsuarioPublico;
}

export interface ApiError {
  error: string;
  code: string;
}

export interface NotaInput {
  titulo: string;
  contenido?: string;
}
