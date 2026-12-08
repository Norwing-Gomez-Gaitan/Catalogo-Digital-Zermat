import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";
import { AppError } from "../middlewares/error.middleware.js";
import { AdminPayload } from "../types/index.js";

export class AuthService {
  static async login(identificador: string, passwordPlain: string) {
    const cleanInput = identificador.trim();
    const normalizeText = (value: string) =>
      value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase();

    let admin = await prisma.admin.findFirst({
      where: {
        OR: [
          { correo: cleanInput.toLowerCase() },
          { nombre: { equals: cleanInput, mode: "insensitive" } },
        ],
      },
    });

    // Respaldo tolerante a tildes/acentos en el nombre (ej. "Xiomara Gaitan" == "Xiomara Gaitán")
    if (!admin) {
      const targetNormalized = normalizeText(cleanInput);
      const admins = await prisma.admin.findMany();
      admin =
        admins.find(
          (a) =>
            normalizeText(a.correo) === targetNormalized ||
            normalizeText(a.nombre) === targetNormalized
        ) || null;
    }

    if (!admin) {
      throw new AppError("Credenciales inválidas", 401);
    }

    if (!admin.activo) {
      throw new AppError("Esta cuenta ha sido desactivada. Contacte al administrador principal.", 403);
    }

    const isMatch = await bcrypt.compare(passwordPlain, admin.passwordHash);
    if (!isMatch) {
      throw new AppError("Credenciales inválidas", 401);
    }

    const payload: AdminPayload = {
      id: admin.id,
      nombre: admin.nombre,
      correo: admin.correo,
      rol: admin.rol,
    };

    const token = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as any,
    });

    return {
      token,
      admin: {
        id: admin.id,
        nombre: admin.nombre,
        correo: admin.correo,
        rol: admin.rol,
      },
    };
  }

  static async getMe(adminId: string) {
    const admin = await prisma.admin.findUnique({
      where: { id: adminId },
      select: {
        id: true,
        nombre: true,
        correo: true,
        rol: true,
        activo: true,
        createdAt: true,
      },
    });

    if (!admin) {
      throw new AppError("Administrador no encontrado", 404);
    }

    return admin;
  }

  static async getAllAdmins() {
    return prisma.admin.findMany({
      select: {
        id: true,
        nombre: true,
        correo: true,
        rol: true,
        activo: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  static async createAdmin(data: {
    nombre: string;
    correo: string;
    password: string;
    rol?: "ADMIN" | "SUPERADMIN";
  }) {
    const existing = await prisma.admin.findUnique({
      where: { correo: data.correo.toLowerCase().trim() },
    });

    if (existing) {
      throw new AppError("Ya existe un administrador con este correo electrónico", 409);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);

    return prisma.admin.create({
      data: {
        nombre: data.nombre.trim(),
        correo: data.correo.toLowerCase().trim(),
        passwordHash,
        rol: data.rol || "ADMIN",
        activo: true,
      },
      select: {
        id: true,
        nombre: true,
        correo: true,
        rol: true,
        activo: true,
        createdAt: true,
      },
    });
  }

  static async updateAdmin(
    id: string,
    data: {
      nombre?: string;
      correo?: string;
      password?: string;
      rol?: "ADMIN" | "SUPERADMIN";
      activo?: boolean;
    }
  ) {
    const admin = await prisma.admin.findUnique({ where: { id } });
    if (!admin) {
      throw new AppError("Administrador no encontrado", 404);
    }

    const updateData: any = {};
    if (data.nombre) updateData.nombre = data.nombre.trim();
    if (data.correo) {
      const emailLower = data.correo.toLowerCase().trim();
      if (emailLower !== admin.correo) {
        const existing = await prisma.admin.findUnique({ where: { correo: emailLower } });
        if (existing) throw new AppError("El correo ya está en uso", 409);
        updateData.correo = emailLower;
      }
    }
    if (data.password) {
      const salt = await bcrypt.genSalt(10);
      updateData.passwordHash = await bcrypt.hash(data.password, salt);
    }
    if (data.rol) updateData.rol = data.rol;
    if (typeof data.activo === "boolean") updateData.activo = data.activo;

    return prisma.admin.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        nombre: true,
        correo: true,
        rol: true,
        activo: true,
        updatedAt: true,
      },
    });
  }

  static async deleteAdmin(id: string, currentAdminId: string) {
    if (id === currentAdminId) {
      throw new AppError("No puedes eliminar tu propia cuenta de administrador", 400);
    }

    const count = await prisma.admin.count();
    if (count <= 1) {
      throw new AppError("No puedes eliminar el único administrador del sistema", 400);
    }

    return prisma.admin.delete({
      where: { id },
    });
  }
}
