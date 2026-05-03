import { Router } from "express";
import { authMiddleware } from "./middleware";
import * as authService from "../core/auth";
import * as notasService from "../core/notas";
import { AppError } from "../shared/errors";
import type { NotaInput } from "../shared/types";

const router = Router();

// ============================================================================
// Auth routes
// ============================================================================

router.post("/auth/registro", (req, res, next) => {
  try {
    const { email, password, nombre } = req.body;

    if (!email || !password || !nombre) {
      throw new AppError("Email, password y nombre son requeridos", "VALIDATION_ERROR", 400);
    }

    const resultado = authService.registrarUsuario(email, password, nombre);
    res.status(201).json(resultado);
  } catch (err) {
    next(err);
  }
});

router.post("/auth/login", (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError("Email y password son requeridos", "VALIDATION_ERROR", 400);
    }

    const resultado = authService.loginUsuario(email, password);
    res.json(resultado);
  } catch (err) {
    next(err);
  }
});

router.post("/auth/refresh", (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new AppError("Refresh token es requerido", "VALIDATION_ERROR", 400);
    }

    const resultado = authService.refrescarToken(refreshToken);
    res.json(resultado);
  } catch (err) {
    next(err);
  }
});

// ============================================================================
// Notas routes (protegidas)
// ============================================================================

router.get("/notas", authMiddleware, (req, res, next) => {
  try {
    const notas = notasService.listarNotas(req.usuario!.usuario_id);
    res.json({ notas });
  } catch (err) {
    next(err);
  }
});

router.get("/notas/:id", authMiddleware, (req, res, next) => {
  try {
    const nota = notasService.obtenerNota(req.params.id!, req.usuario!.usuario_id);
    res.json(nota);
  } catch (err) {
    next(err);
  }
});

router.post("/notas", authMiddleware, (req, res, next) => {
  try {
    const { titulo, contenido } = req.body;

    if (!titulo) {
      throw new AppError("Título es requerido", "VALIDATION_ERROR", 400);
    }

    const input: NotaInput = { titulo, contenido };
    const nota = notasService.crearNota(req.usuario!.usuario_id, input);
    res.status(201).json(nota);
  } catch (err) {
    next(err);
  }
});

router.put("/notas/:id", authMiddleware, (req, res, next) => {
  try {
    const { titulo, contenido } = req.body;
    const input: Partial<NotaInput> = {};

    if (titulo !== undefined) input.titulo = titulo;
    if (contenido !== undefined) input.contenido = contenido;

    const nota = notasService.editarNota(req.params.id!, req.usuario!.usuario_id, input);
    res.json(nota);
  } catch (err) {
    next(err);
  }
});

router.delete("/notas/:id", authMiddleware, (req, res, next) => {
  try {
    notasService.eliminarNota(req.params.id!, req.usuario!.usuario_id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
