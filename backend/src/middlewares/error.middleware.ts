import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Error de validación Zod
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: "Error de validación de datos",
      errors: err.errors.map((e) => ({
        campo: e.path.join("."),
        mensaje: e.message,
      })),
    });
    return;
  }

  // Error operacional controlado
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  // Error de conexión a PostgreSQL / Prisma
  if (err.name === "PrismaClientInitializationError" || err.code === "P1001") {
    console.error("⚠️ Error de conexión a PostgreSQL:", err.message);
    res.status(503).json({
      success: false,
      message:
        "No se pudo conectar con la base de datos PostgreSQL. Por favor verifique que la variable DATABASE_URL en backend/.env esté configurada con las credenciales correctas de Supabase o su PostgreSQL local.",
    });
    return;
  }

  // Error de Prisma (Unique constraint violation, etc.)
  if (err.code === "P2002") {
    const target = Array.isArray(err.meta?.target) ? err.meta.target.join(", ") : "campo único";
    res.status(409).json({
      success: false,
      message: `Ya existe un registro con este valor para: ${target}`,
    });
    return;
  }

  if (err.code === "P2025") {
    res.status(404).json({
      success: false,
      message: "El recurso solicitado no fue encontrado",
    });
    return;
  }

  console.error("❌ Error no controlado:", err);
  res.status(500).json({
    success: false,
    message: "Error interno del servidor",
  });
};
