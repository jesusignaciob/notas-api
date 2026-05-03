import { Given, When, Then, BeforeAll, AfterAll, setWorldConstructor } from "@cucumber/cucumber";
import assert from "node:assert";
import request from "supertest";
import app from "../../../src/index";
import { getDb, reiniciarDb, cerrarDb } from "../../../src/core/db";
import { getJwtSecret } from "../../../src/core/auth";
import jwt from "jsonwebtoken";

// ============================================================================
// World — estado compartido entre steps
// ============================================================================

interface NotaCache {
  id: string;
  titulo: string;
  contenido: string;
  created_at: string;
  updated_at: string;
}

class NotasWorld {
  // Auth
  token?: string;
  refreshToken?: string;
  usuarioEmail?: string;

  // Respuestas
  lastResponse?: request.Response;

  // Users registrados en background
  registeredUsers: Map<string, { email: string; password: string }> = new Map();

  // Notas
  notasCreadas: NotaCache[] = [];
  otrosNotas: Map<string, NotaCache[]> = new Map();
}

setWorldConstructor(NotasWorld);
declare module "@cucumber/cucumber" {
  interface World extends NotasWorld {}
}

// ============================================================================
// Hooks
// ============================================================================

BeforeAll(() => {
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = "test-secret-para-cucumber";
  getDb(); // Inicializar DB
});

AfterAll(() => {
  cerrarDb();
});

// ============================================================================
// Given
// ============================================================================

Given("el sistema de autenticación está listo", function () {
  reiniciarDb();
  this.registeredUsers.clear();
  this.notasCreadas = [];
  this.otrosNotas = new Map();
  this.lastNotaId = undefined;
  this.token = undefined;
  this.refreshToken = undefined;
});

Given("existe un usuario registrado con email {string} y password {string}", async function (email: string, password: string) {
  try {
    const res = await request(app)
      .post("/api/v1/auth/registro")
      .send({ email, password, nombre: "Test User" });

    if (res.status === 201) {
      this.registeredUsers.set(email, { email, password });
      this.token = res.body.token;
      this.refreshToken = res.body.refreshToken;
    }
    // Si ya existe (error 409), igual lo registramos en el map
    this.registeredUsers.set(email, { email, password });
  } catch {
    this.registeredUsers.set(email, { email, password });
  }
});

Given("el usuario tiene un token de acceso válido", async function () {
  const user = this.registeredUsers.get("user@correo.com");
  if (!user) throw new Error("Usuario no registrado");

  const res = await request(app)
    .post("/api/v1/auth/login")
    .send({ email: user.email, password: user.password });

  this.token = res.body.token;
  this.refreshToken = res.body.refreshToken;
  this.usuarioEmail = user.email;
});

Given("el usuario tiene un refresh token válido", async function () {
  // Si no tenemos refresh token, hacer login para obtenerlo
  if (!this.refreshToken) {
    const user = this.registeredUsers.get("user@correo.com");
    if (user) {
      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({ email: user.email, password: user.password });
      this.token = res.body.token;
      this.refreshToken = res.body.refreshToken;
    }
  }
  assert.ok(this.refreshToken, "Debería tener un refresh token");
});

Given("el usuario tiene un token de acceso expirado", function () {
  // Firmar un token vencido manualmente
  const secret = getJwtSecret();
  this.token = jwt.sign(
    { usuario_id: "test", email: "user@correo.com" },
    secret,
    { expiresIn: "0s" },
  );
  // Esperar un tick para asegurar expiración
});

// ============================================================================
// When
// ============================================================================

When("se registra un nuevo usuario con email {string}, password {string} y nombre {string}", async function (email: string, password: string, nombre: string) {
  this.lastResponse = await request(app)
    .post("/api/v1/auth/registro")
    .send({ email, password, nombre });
});

When("solicita un token de acceso con email {string} y password {string}", async function (email: string, password: string) {
  this.lastResponse = await request(app)
    .post("/api/v1/auth/login")
    .send({ email, password });
});

When("solicita renovar su token usando el refresh token {string}", async function (refreshToken: string) {
  this.lastResponse = await request(app)
    .post("/api/v1/auth/refresh")
    .send({ refreshToken });
});

When("solicita renovar su token usando el refresh token", async function () {
  this.lastResponse = await request(app)
    .post("/api/v1/auth/refresh")
    .send({ refreshToken: this.refreshToken });
});

When("solicita acceder a un recurso protegido con ese token", async function () {
  this.lastResponse = await request(app)
    .get("/api/v1/notas")
    .set("Authorization", `Bearer ${this.token}`);
});

When("solicita acceder a un recurso protegido sin token", async function () {
  this.lastResponse = await request(app)
    .get("/api/v1/notas");
});

When("solicita acceder a un recurso protegido con token expirado", async function () {
  this.lastResponse = await request(app)
    .get("/api/v1/notas")
    .set("Authorization", `Bearer ${this.token}`);
});

// ============================================================================
// Then
// ============================================================================

Then("la cuenta es creada exitosamente", function () {
  assert.strictEqual(this.lastResponse?.status, 201);
  assert.ok(this.lastResponse?.body.email, "Debería devolver el email del usuario");
  assert.ok(this.lastResponse?.body.token, "Debería devolver un token");
});

Then("el usuario puede iniciar sesión con esas credenciales", async function () {
  const email = this.lastResponse?.body?.email;
  assert.ok(email, "Debería tener email del usuario creado");

  const res = await request(app)
    .post("/api/v1/auth/login")
    .send({ email, password: "M1Pass!segura" });

  assert.strictEqual(res.status, 200);
  assert.ok(res.body.token);
});

Then("recibe un error indicando que el email ya está en uso", function () {
  assert.strictEqual(this.lastResponse?.status, 409);
  assert.ok(this.lastResponse?.body.error?.includes("uso"));
});

Then("recibe un error de validación indicando que el password es muy débil", function () {
  assert.strictEqual(this.lastResponse?.status, 400);
  assert.ok(this.lastResponse?.body.error?.includes("6 caracteres"));
});

Then("recibe un error de validación indicando que el email no es válido", function () {
  assert.strictEqual(this.lastResponse?.status, 400);
  assert.ok(this.lastResponse?.body.error?.includes("email"));
});

Then("recibe un token de acceso válido", function () {
  assert.strictEqual(this.lastResponse?.status, 200);
  assert.ok(this.lastResponse?.body.token, "Debería tener token");
  assert.strictEqual(typeof this.lastResponse?.body.token, "string");
});

Then("recibe un refresh token", function () {
  assert.ok(this.lastResponse?.body.refreshToken, "Debería tener refresh token");
});

Then("recibe un error de autenticación", function () {
  assert.strictEqual(this.lastResponse?.status, 401);
});

Then("no recibe ningún token", function () {
  assert.strictEqual(this.lastResponse?.body?.token, undefined);
});

Then("recibe un nuevo token de acceso válido", function () {
  assert.strictEqual(this.lastResponse?.status, 200);
  assert.ok(this.lastResponse?.body.token);
});

Then("recibe un nuevo refresh token", function () {
  assert.ok(this.lastResponse?.body.refreshToken);
});

Then("el acceso es concedido", function () {
  assert.strictEqual(this.lastResponse?.status, 200);
});
