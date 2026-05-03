import { Given, When, Then, BeforeAll, AfterAll } from "@cucumber/cucumber";
import assert from "node:assert";
import request from "supertest";
import app from "../../../src/index";
import { reiniciarDb } from "../../../src/core/db";

// ============================================================================
// Notas World Extensions
// ============================================================================

// Usamos las variables globales del world (declaradas en autenticacion.steps)
// El estado se comparte porque Cucumber usa el mismo World instance por scenario

declare module "@cucumber/cucumber" {
  interface World {
    // Estos vienen de autenticacion.steps.ts
    token?: string;
    refreshToken?: string;
    usuarioEmail?: string;
    lastResponse?: request.Response;
    registeredUsers: Map<string, { email: string; password: string }>;
    notasCreadas: Array<{
      id: string;
      titulo: string;
      contenido: string;
      created_at: string;
      updated_at: string;
    }>;
    otrosNotas: Map<string, Array<{ id: string; titulo: string; contenido: string }>>;
  }
}

// ============================================================================
// Helpers
// ============================================================================

async function loginComo(this: any, email: string, password: string) {
  const res = await request(app)
    .post("/api/v1/auth/login")
    .send({ email, password });
  this.token = res.body.token;
}

async function crearNotaComoUsuario(this: any, titulo: string, contenido: string) {
  if (!this.token) throw new Error("No hay token — hacer login primero");
  const res = await request(app)
    .post("/api/v1/notas")
    .set("Authorization", `Bearer ${this.token}`)
    .send({ titulo, contenido });
  return res;
}

// ============================================================================
// Given
// ============================================================================

Given("el sistema de notas está listo", function () {
  reiniciarDb();
  this.notasCreadas = [];
  this.otrosNotas = new Map();
  this.lastNotaId = undefined;

  // Re-registrar usuario y emitir token
  const { registrarUsuario } = require("../../../src/core/auth");
  const resultado = registrarUsuario("user@correo.com", "M1Pass!segura", "Test User");
  this.token = resultado.token;
  this.refreshToken = resultado.refreshToken;
  this.registeredUsers.set("user@correo.com", { email: "user@correo.com", password: "M1Pass!segura" });
});

Given("crea una nota con un título de 201 caracteres", async function () {
  const tituloLargo = "A".repeat(201);
  this.lastResponse = await request(app)
    .post("/api/v1/notas")
    .set("Authorization", `Bearer ${this.token}`)
    .send({ titulo: tituloLargo, contenido: "test" });
});

Given("existen {int} notas creadas por el usuario", async function (cantidad: number) {
  this.notasCreadas = [];
  for (let i = 0; i < cantidad; i++) {
    const res = await crearNotaComoUsuario.call(this, `Nota ${i + 1}`, `Contenido de nota ${i + 1}`);
    if (res.status === 201) {
      this.notasCreadas.push(res.body);
    }
  }
  assert.strictEqual(this.notasCreadas.length, cantidad);
});

Given("el usuario no tiene notas creadas", async function () {
  // Eliminar notas del usuario en la DB
  const { getDb } = require("../../../src/core/db");
  const db = getDb();
  const usuario = db.prepare("SELECT id FROM usuarios WHERE email = ?").get("user@correo.com") as { id: string } | undefined;
  if (usuario) {
    db.prepare("DELETE FROM notas WHERE usuario_id = ?").run(usuario.id);
  }
  this.notasCreadas = [];
});

Given("existe otro usuario registrado con email {string}", async function (email: string) {
  try {
    await request(app)
      .post("/api/v1/auth/registro")
      .send({ email, password: "Otr0Pass!", nombre: "Otro Usuario" });
  } catch {
    // Ya existe — ok
  }
  this.registeredUsers.set(email, { email, password: "Otr0Pass!" });
});

Given("existe una nota con título {string} creada por el usuario", async function (titulo: string) {
  const res = await crearNotaComoUsuario.call(this, titulo, "Contenido de prueba");
  assert.strictEqual(res.status, 201);
  this.notasCreadas.push(res.body);
});

Given("existe una nota con título {string} y contenido {string} creada por el usuario", async function (titulo: string, contenido: string) {
  const res = await crearNotaComoUsuario.call(this, titulo, contenido);
  assert.strictEqual(res.status, 201);
  this.notasCreadas.push(res.body);
});

Given("existe una nota con título {string} creada por otro usuario", async function (titulo: string) {
  const otroEmail = "otro@correo.com";

  // Registrar otro usuario si no existe
  if (!this.registeredUsers.has(otroEmail)) {
    await request(app)
      .post("/api/v1/auth/registro")
      .send({ email: otroEmail, password: "Otr0Pass!", nombre: "Otro" });
    this.registeredUsers.set(otroEmail, { email: otroEmail, password: "Otr0Pass!" });
  }

  // Login como otro usuario y crear nota
  const loginRes = await request(app)
    .post("/api/v1/auth/login")
    .send({ email: otroEmail, password: "Otr0Pass!" });

  const res = await request(app)
    .post("/api/v1/notas")
    .set("Authorization", `Bearer ${loginRes.body.token}`)
    .send({ titulo, contenido: "Ajena" });

  this.lastNotaId = res.body.id;
});

// ============================================================================
// When
// ============================================================================

When("crea una nota con título {string} y contenido {string}", async function (titulo: string, contenido: string) {
  this.lastResponse = await crearNotaComoUsuario.call(this, titulo, contenido);
});

When("solicita la lista de sus notas", async function () {
  this.lastResponse = await request(app)
    .get("/api/v1/notas")
    .set("Authorization", `Bearer ${this.token}`);
});

When("solicita la lista de notas como {string}", async function (email: string) {
  const user = this.registeredUsers.get(email);
  if (!user) throw new Error(`Usuario ${email} no registrado`);

  await loginComo.call(this, email, user.password);
  this.lastResponse = await request(app)
    .get("/api/v1/notas")
    .set("Authorization", `Bearer ${this.token}`);
});

When("solicita esa nota por su ID", async function () {
  const notaId = this.lastNotaId || this.notasCreadas[this.notasCreadas.length - 1]?.id;
  if (!notaId) throw new Error("No hay notas creadas");

  this.lastResponse = await request(app)
    .get(`/api/v1/notas/${notaId}`)
    .set("Authorization", `Bearer ${this.token}`);
});

When("solicita una nota con ID {string}", async function (id: string) {
  this.lastResponse = await request(app)
    .get(`/api/v1/notas/${id}`)
    .set("Authorization", `Bearer ${this.token}`);
});

When("edita esa nota cambiando el título a {string} y contenido a {string}", async function (titulo: string, contenido: string) {
  const notaId = this.lastNotaId || this.notasCreadas[this.notasCreadas.length - 1]?.id;
  if (!notaId) throw new Error("No hay notas creadas");

  this.lastResponse = await request(app)
    .put(`/api/v1/notas/${notaId}`)
    .set("Authorization", `Bearer ${this.token}`)
    .send({ titulo, contenido });
});

When("edita esa nota cambiando el título a {string}", async function (titulo: string) {
  const notaId = this.lastNotaId || this.notasCreadas[this.notasCreadas.length - 1]?.id;
  if (!notaId) throw new Error("No hay notas creadas");

  this.lastResponse = await request(app)
    .put(`/api/v1/notas/${notaId}`)
    .set("Authorization", `Bearer ${this.token}`)
    .send({ titulo });
});

When("elimina esa nota", async function () {
  const notaId = this.lastNotaId || this.notasCreadas[this.notasCreadas.length - 1]?.id;
  if (!notaId) throw new Error("No hay notas creadas");

  this.lastResponse = await request(app)
    .delete(`/api/v1/notas/${notaId}`)
    .set("Authorization", `Bearer ${this.token}`);
});

// ============================================================================
// Then
// ============================================================================

Then("la nota es creada exitosamente", function () {
  assert.strictEqual(this.lastResponse?.status, 201);
  assert.ok(this.lastResponse?.body.id);
});

Then("la nota tiene el título {string}", function (titulo: string) {
  assert.strictEqual(this.lastResponse?.body.titulo, titulo);
});

Then("la nota tiene el contenido {string}", function (contenido: string) {
  assert.strictEqual(this.lastResponse?.body.contenido, contenido);
});

Then("la nota pertenece al usuario autenticado", function () {
  assert.ok(this.lastResponse?.body.usuario_id);
});

Then("recibe un error de validación", function () {
  assert.strictEqual(this.lastResponse?.status, 400);
});

Then("recibe una lista con {int} notas", function (cantidad: number) {
  assert.strictEqual(this.lastResponse?.status, 200);
  assert.strictEqual(this.lastResponse?.body.notas?.length, cantidad);
});

Then("recibe una lista vacía", function () {
  assert.strictEqual(this.lastResponse?.status, 200);
  assert.strictEqual(this.lastResponse?.body.notas?.length, 0);
});

Then("cada nota tiene título, contenido y fecha de creación", function () {
  const notas = this.lastResponse?.body.notas;
  assert.ok(notas?.length > 0);
  for (const n of notas) {
    assert.ok(n.titulo);
    assert.ok(n.contenido !== undefined);
    assert.ok(n.created_at);
  }
});

Then("recibe la nota con título {string}", function (titulo: string) {
  assert.strictEqual(this.lastResponse?.status, 200);
  assert.strictEqual(this.lastResponse?.body.titulo, titulo);
});

Then("recibe un error indicando que la nota no fue encontrada", function () {
  assert.strictEqual(this.lastResponse?.status, 404);
  assert.ok(this.lastResponse?.body.error?.includes("No encontrada") || this.lastResponse?.body.error?.includes("no encontrada"));
});

Then("la fecha de actualización es posterior a la fecha de creación", function () {
  const nota = this.lastResponse?.body;
  assert.ok(nota);
  assert.ok(new Date(nota.updated_at) > new Date(nota.created_at));
});

Then("la nota es eliminada exitosamente", function () {
  assert.strictEqual(this.lastResponse?.status, 200);
  assert.strictEqual(this.lastResponse?.body.ok, true);
});

Then("al solicitar esa nota recibe un error de no encontrada", async function () {
  const nota = this.notasCreadas[this.notasCreadas.length - 1];
  if (!nota) throw new Error("No hay notas creadas");

  const res = await request(app)
    .get(`/api/v1/notas/${nota.id}`)
    .set("Authorization", `Bearer ${this.token}`);

  assert.strictEqual(res.status, 404);
});
