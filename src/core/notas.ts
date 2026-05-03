import { v4 as uuid } from "uuid";
import { getDb } from "./db";
import { NotFoundError, ValidationError } from "../shared/errors";
import type { Nota, NotaInput } from "../shared/types";

// ============================================================================
// Validación
// ============================================================================

function validarTitulo(titulo: string): void {
  if (!titulo || titulo.trim().length === 0) {
    throw new ValidationError("El título es requerido");
  }
  if (titulo.length > 200) {
    throw new ValidationError("El título no puede tener más de 200 caracteres");
  }
}

// ============================================================================
// Servicios
// ============================================================================

export function crearNota(usuarioId: string, input: NotaInput): Nota {
  validarTitulo(input.titulo);

  const db = getDb();
  const id = uuid();
  const now = new Date().toISOString();

  db.prepare(
    "INSERT INTO notas (id, usuario_id, titulo, contenido, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(id, usuarioId, input.titulo.trim(), (input.contenido || "").trim(), now, now);

  return { id, usuario_id: usuarioId, titulo: input.titulo.trim(), contenido: (input.contenido || "").trim(), created_at: now, updated_at: now };
}

export function listarNotas(usuarioId: string): Nota[] {
  const db = getDb();
  return db.prepare(
    "SELECT * FROM notas WHERE usuario_id = ? ORDER BY created_at DESC, id DESC",
  ).all(usuarioId) as Nota[];
}

export function obtenerNota(notaId: string, usuarioId: string): Nota {
  const db = getDb();
  const nota = db.prepare("SELECT * FROM notas WHERE id = ? AND usuario_id = ?").get(notaId, usuarioId) as Nota | undefined;

  if (!nota) {
    throw new NotFoundError("Nota no encontrada");
  }

  return nota;
}

export function editarNota(notaId: string, usuarioId: string, input: Partial<NotaInput>): Nota {
  const db = getDb();
  const nota = db.prepare("SELECT * FROM notas WHERE id = ? AND usuario_id = ?").get(notaId, usuarioId) as Nota | undefined;

  if (!nota) {
    throw new NotFoundError("Nota no encontrada");
  }

  const titulo = input.titulo !== undefined ? input.titulo.trim() : nota.titulo;
  const contenido = input.contenido !== undefined ? input.contenido.trim() : nota.contenido;

  if (input.titulo !== undefined) validarTitulo(titulo);

  const now = new Date().toISOString();
  db.prepare(
    "UPDATE notas SET titulo = ?, contenido = ?, updated_at = ? WHERE id = ?",
  ).run(titulo, contenido, now, notaId);

  return {
    ...nota,
    titulo,
    contenido,
    updated_at: now,
  };
}

export function eliminarNota(notaId: string, usuarioId: string): void {
  const db = getDb();
  const nota = db.prepare("SELECT * FROM notas WHERE id = ? AND usuario_id = ?").get(notaId, usuarioId);

  if (!nota) {
    throw new NotFoundError("Nota no encontrada");
  }

  db.prepare("DELETE FROM notas WHERE id = ?").run(notaId);
}
