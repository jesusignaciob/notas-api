import type { Request, Response, NextFunction } from "express";
import { AppError } from "../shared/errors";
import { verificarToken } from "../core/auth";
import type { TokenPayload } from "../shared/types";

// Extiende Request para incluir el usuario autenticado
declare global {
  namespace Express {
    interface Request {
      usuario?: TokenPayload;
    }
  }
}

// ============================================================================
// Auth Middleware
// ============================================================================

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    next(new AppError("Token no proporcionado", "UNAUTHORIZED", 401));
    return;
  }

  const token = header.slice(7);
  try {
    const payload = verificarToken(token);
    req.usuario = payload;
    next();
  } catch {
    next(new AppError("Token inválido o expirado", "UNAUTHORIZED", 401));
  }
}

// ============================================================================
// Error Handler
// ============================================================================

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message, code: err.code });
    return;
  }

  console.error("Error no manejado:", err);
  res.status(500).json({ error: "Error interno del servidor", code: "INTERNAL_ERROR" });
}
