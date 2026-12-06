import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { AuthRequest, AdminPayload } from "../types/index.js";

export const authenticateAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "No autorizado: Token de autenticación no proporcionado",
      });
      return;
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, env.JWT_SECRET) as AdminPayload;

    // Verificar en base de datos si el administrador sigue activo
    const admin = await prisma.admin.findUnique({
      where: { id: decoded.id },
      select: { id: true, nombre: true, correo: true, rol: true, activo: true },
    });

    if (!admin || !admin.activo) {
      res.status(403).json({
        success: false,
        message: "Acceso denegado: Usuario no existe o está desactivado",
      });
      return;
    }

    req.admin = {
      id: admin.id,
      nombre: admin.nombre,
      correo: admin.correo,
      rol: admin.rol,
    };

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Token inválido o expirado",
    });
  }
};

export const requireRole = (allowedRoles: ("ADMIN" | "SUPERADMIN")[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.admin || !allowedRoles.includes(req.admin.rol)) {
      res.status(403).json({
        success: false,
        message: "Permisos insuficientes para realizar esta acción",
      });
      return;
    }
    next();
  };
};
