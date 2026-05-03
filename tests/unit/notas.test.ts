import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { getDb, reiniciarDb, cerrarDb } from "../../src/core/db";
import { registrarUsuario } from "../../src/core/auth";
import { crearNota, listarNotas, obtenerNota, editarNota, eliminarNota } from "../../src/core/notas";
import { NotFoundError, ValidationError } from "../../src/shared/errors";

let usuarioId: string;

beforeAll(() => {
  process.env.NODE_ENV = "test";
  getDb();
});

afterAll(() => {
  cerrarDb();
});

beforeEach(() => {
  reiniciarDb();
  const resultado = registrarUsuario("user@correo.com", "M1Pass!segura", "User");
  usuarioId = resultado.id;
});

describe("crearNota", () => {
  it("crea una nota exitosamente", () => {
    const nota = crearNota(usuarioId, { titulo: "Mi nota", contenido: "Contenido" });
    expect(nota.titulo).toBe("Mi nota");
    expect(nota.contenido).toBe("Contenido");
    expect(nota.usuario_id).toBe(usuarioId);
    expect(nota.created_at).toBeTruthy();
  });

  it("lanza error si el título está vacío", () => {
    expect(() => crearNota(usuarioId, { titulo: "" }))
      .toThrow(ValidationError);
  });

  it("lanza error si el título es muy largo", () => {
    expect(() => crearNota(usuarioId, { titulo: "x".repeat(201) }))
      .toThrow(ValidationError);
  });

  it("crea nota con contenido opcional", () => {
    const nota = crearNota(usuarioId, { titulo: "Sin contenido" });
    expect(nota.contenido).toBe("");
  });
});

describe("listarNotas", () => {
  it("retorna lista vacía si no hay notas", () => {
    const notas = listarNotas(usuarioId);
    expect(notas).toHaveLength(0);
  });

  it("retorna todas las notas del usuario", () => {
    crearNota(usuarioId, { titulo: "Nota 1", contenido: "C1" });
    crearNota(usuarioId, { titulo: "Nota 2", contenido: "C2" });
    const notas = listarNotas(usuarioId);
    expect(notas).toHaveLength(2);
  });

  it("retorna notas del usuario", () => {
    crearNota(usuarioId, { titulo: "Nota A" });
    crearNota(usuarioId, { titulo: "Nota B" });
    const notas = listarNotas(usuarioId);
    expect(notas).toHaveLength(2);
    const titulos = notas.map((n) => n.titulo).sort();
    expect(titulos).toEqual(["Nota A", "Nota B"]);
  });
});

describe("obtenerNota", () => {
  it("retorna una nota por ID", () => {
    const creada = crearNota(usuarioId, { titulo: "Mi nota" });
    const nota = obtenerNota(creada.id, usuarioId);
    expect(nota.id).toBe(creada.id);
  });

  it("lanza error si la nota no existe", () => {
    expect(() => obtenerNota("id-inexistente", usuarioId))
      .toThrow(NotFoundError);
  });

  it("lanza error si la nota es de otro usuario", () => {
    const creada = crearNota(usuarioId, { titulo: "Mi nota" });
    expect(() => obtenerNota(creada.id, "otro-usuario-id"))
      .toThrow(NotFoundError);
  });
});

describe("editarNota", () => {
  it("edita título y contenido", () => {
    const creada = crearNota(usuarioId, { titulo: "Original", contenido: "Original" });
    const editada = editarNota(creada.id, usuarioId, { titulo: "Editada", contenido: "Editada" });
    expect(editada.titulo).toBe("Editada");
    expect(editada.contenido).toBe("Editada");
  });

  it("actualiza updated_at", () => {
    const creada = crearNota(usuarioId, { titulo: "Original" });
    const editada = editarNota(creada.id, usuarioId, { titulo: "Editada" });
    expect(new Date(editada.updated_at).getTime())
      .toBeGreaterThanOrEqual(new Date(creada.created_at).getTime());
  });

  it("lanza error si la nota no existe", () => {
    expect(() => editarNota("inexistente", usuarioId, { titulo: "Nuevo" }))
      .toThrow(NotFoundError);
  });
});

describe("eliminarNota", () => {
  it("elimina una nota exitosamente", () => {
    const creada = crearNota(usuarioId, { titulo: "A eliminar" });
    eliminarNota(creada.id, usuarioId);
    expect(() => obtenerNota(creada.id, usuarioId)).toThrow(NotFoundError);
  });

  it("lanza error si la nota no existe", () => {
    expect(() => eliminarNota("inexistente", usuarioId))
      .toThrow(NotFoundError);
  });
});
