import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb, reiniciarDb, cerrarDb } from "../../src/core/db";
import { registrarUsuario, loginUsuario, verificarToken } from "../../src/core/auth";
import { ConflictError, UnauthorizedError, ValidationError } from "../../src/shared/errors";

beforeAll(() => {
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = "test-secret-vitest";
  getDb();
});

afterAll(() => {
  cerrarDb();
});

describe("registrarUsuario", () => {
  beforeEach(() => reiniciarDb());

  it("registra un usuario exitosamente", () => {
    const resultado = registrarUsuario("test@correo.com", "M1Pass!segura", "Test");
    expect(resultado.usuario?.email).toBe("test@correo.com");
    expect(resultado.usuario?.nombre).toBe("Test");
    expect(resultado.token).toBeTruthy();
    expect(resultado.refreshToken).toBeTruthy();
  });

  it("lanza error si el email ya existe", () => {
    registrarUsuario("dup@correo.com", "M1Pass!segura", "Uno");
    expect(() => registrarUsuario("dup@correo.com", "M1Pass!segura", "Dos"))
      .toThrow(ConflictError);
  });

  it("lanza error si el password es muy corto", () => {
    expect(() => registrarUsuario("test@correo.com", "123", "Test"))
      .toThrow(ValidationError);
  });

  it("lanza error si el email es inválido", () => {
    expect(() => registrarUsuario("no-es-email", "M1Pass!segura", "Test"))
      .toThrow(ValidationError);
  });
});

describe("loginUsuario", () => {
  beforeEach(() => {
    reiniciarDb();
    registrarUsuario("user@correo.com", "M1Pass!segura", "User");
  });

  it("loguea exitosamente con credenciales válidas", () => {
    const resultado = loginUsuario("user@correo.com", "M1Pass!segura");
    expect(resultado.token).toBeTruthy();
    expect(resultado.refreshToken).toBeTruthy();
    expect(resultado.usuario.email).toBe("user@correo.com");
  });

  it("lanza error con password incorrecto", () => {
    expect(() => loginUsuario("user@correo.com", "WrongPass1"))
      .toThrow(UnauthorizedError);
  });

  it("lanza error con usuario inexistente", () => {
    expect(() => loginUsuario("noexiste@correo.com", "M1Pass!segura"))
      .toThrow(UnauthorizedError);
  });
});

describe("verificarToken", () => {
  beforeEach(() => reiniciarDb());

  it("verifica un token válido", () => {
    const resultado = registrarUsuario("test@correo.com", "M1Pass!segura", "Test");
    const payload = verificarToken(resultado.token);
    expect(payload.email).toBe("test@correo.com");
    expect(payload.usuario_id).toBeTruthy();
  });

  it("lanza error con token inválido", () => {
    expect(() => verificarToken("token-falso"))
      .toThrow(UnauthorizedError);
  });
});
