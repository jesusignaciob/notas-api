import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuid } from "uuid";
import { getDb } from "./db";
import { AppError, ConflictError, UnauthorizedError, ValidationError } from "../shared/errors";
import type { Usuario, UsuarioPublico, TokenPayload, AuthResponse } from "../shared/types";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-no-usar-en-produccion";
const TOKEN_EXPIRES = "15m";
const REFRESH_EXPIRES_DAYS = 7;
const REFRESH_EXPIRES_MS = REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000;
const BCRYPT_ROUNDS = 12;

// ============================================================================
// Validación
// ============================================================================

function validarEmail(email: string): void {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new ValidationError("El email no es válido");
  }
}

function validarPassword(password: string): void {
  if (password.length < 6) {
    throw new ValidationError("El password debe tener al menos 6 caracteres");
  }
}

function validarNombre(nombre: string): void {
  if (!nombre || nombre.trim().length === 0) {
    throw new ValidationError("El nombre es requerido");
  }
}

// ============================================================================
// Servicios
// ============================================================================

export function registrarUsuario(email: string, password: string, nombre: string): UsuarioPublico & { token: string; refreshToken: string } {
  validarEmail(email);
  validarPassword(password);
  validarNombre(nombre);

  const db = getDb();

  const existente = db.prepare("SELECT id FROM usuarios WHERE email = ?").get(email);
  if (existente) {
    throw new ConflictError("El email ya está en uso");
  }

  const id = uuid();
  const passwordHash = bcrypt.hashSync(password, BCRYPT_ROUNDS);
  const now = new Date().toISOString();

  db.prepare(
    "INSERT INTO usuarios (id, email, nombre, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
  ).run(id, email, nombre, passwordHash, now);

  const usuario: UsuarioPublico = { id, email, nombre, created_at: now };
  const payload: TokenPayload = { usuario_id: id, email };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRES });
  const refreshToken = uuid();
  const refreshExpires = new Date(Date.now() + REFRESH_EXPIRES_MS).toISOString();

  db.prepare(
    "INSERT INTO refresh_tokens (id, usuario_id, token, expires_at) VALUES (?, ?, ?, ?)",
  ).run(uuid(), id, refreshToken, refreshExpires);

  return { ...usuario, token, refreshToken };
}

export function loginUsuario(email: string, password: string): AuthResponse {
  validarEmail(email);

  const db = getDb();
  const usuario = db.prepare("SELECT * FROM usuarios WHERE email = ?").get(email) as Usuario | undefined;

  if (!usuario) {
    throw new UnauthorizedError("Credenciales inválidas");
  }

  const passwordValido = bcrypt.compareSync(password, usuario.password_hash);
  if (!passwordValido) {
    throw new UnauthorizedError("Credenciales inválidas");
  }

  const payload: TokenPayload = { usuario_id: usuario.id, email: usuario.email };
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRES });
  const refreshToken = uuid();
  const refreshExpires = new Date(Date.now() + REFRESH_EXPIRES_MS).toISOString();

  db.prepare(
    "INSERT INTO refresh_tokens (id, usuario_id, token, expires_at) VALUES (?, ?, ?, ?)",
  ).run(uuid(), usuario.id, refreshToken, refreshExpires);

  return {
    token,
    refreshToken,
    usuario: { id: usuario.id, email: usuario.email, nombre: usuario.nombre, created_at: usuario.created_at },
  };
}

export function refrescarToken(refreshToken: string): AuthResponse {
  const db = getDb();

  const tokenDb = db.prepare(
    "SELECT * FROM refresh_tokens WHERE token = ? AND expires_at > datetime('now')",
  ).get(refreshToken) as { id: string; usuario_id: string } | undefined;

  if (!tokenDb) {
    throw new UnauthorizedError("Refresh token inválido o expirado");
  }

  // Eliminar refresh token usado (rotación)
  db.prepare("DELETE FROM refresh_tokens WHERE id = ?").run(tokenDb.id);

  const usuario = db.prepare("SELECT * FROM usuarios WHERE id = ?").get(tokenDb.usuario_id) as Usuario | undefined;
  if (!usuario) {
    throw new UnauthorizedError("Usuario no encontrado");
  }

  const payload: TokenPayload = { usuario_id: usuario.id, email: usuario.email };
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRES });
  const nuevoRefresh = uuid();
  const refreshExpires = new Date(Date.now() + REFRESH_EXPIRES_MS).toISOString();

  db.prepare(
    "INSERT INTO refresh_tokens (id, usuario_id, token, expires_at) VALUES (?, ?, ?, ?)",
  ).run(uuid(), usuario.id, nuevoRefresh, refreshExpires);

  return {
    token,
    refreshToken: nuevoRefresh,
    usuario: { id: usuario.id, email: usuario.email, nombre: usuario.nombre, created_at: usuario.created_at },
  };
}

export function verificarToken(token: string): TokenPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    throw new UnauthorizedError("Token inválido o expirado");
  }
}

// Para tests: obtener el secret
export function getJwtSecret(): string {
  return JWT_SECRET;
}
