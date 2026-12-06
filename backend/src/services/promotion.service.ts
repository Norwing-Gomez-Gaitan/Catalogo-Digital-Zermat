import { prisma } from "../config/prisma.js";
import { AppError } from "../middlewares/error.middleware.js";

export class PromotionService {
  static async getPublicPromotions() {
    const now = new Date();
    return prisma.promocion.findMany({
      where: {
        activo: true,
        OR: [
          {
            fechaInicio: null,
            fechaFin: null,
          },
          {
            fechaInicio: { lte: now },
            fechaFin: { gte: now },
          },
          {
            fechaInicio: { lte: now },
            fechaFin: null,
          },
          {
            fechaInicio: null,
            fechaFin: { gte: now },
          },
        ],
      },
      include: {
        producto: {
          include: {
            imagenes: {
              where: { imagenPrincipal: true },
              take: 1,
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  static async getAllAdminPromotions() {
    return prisma.promocion.findMany({
      include: {
        producto: {
          select: {
            id: true,
            nombre: true,
            codigo: true,
            precio: true,
            precioOferta: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  static async getById(id: string) {
    const promocion = await prisma.promocion.findUnique({
      where: { id },
      include: { producto: true },
    });

    if (!promocion) throw new AppError("Promoción no encontrada", 404);
    return promocion;
  }

  static async create(data: {
    productoId?: string | null;
    titulo: string;
    descripcion?: string | null;
    descuento?: number | null;
    imagenBanner?: string | null;
    fechaInicio?: string | null;
    fechaFin?: string | null;
    activo?: boolean;
  }) {
    return prisma.promocion.create({
      data: {
        productoId: data.productoId || null,
        titulo: data.titulo.trim(),
        descripcion: data.descripcion?.trim() || null,
        descuento: data.descuento || null,
        imagenBanner: data.imagenBanner || null,
        fechaInicio: data.fechaInicio ? new Date(data.fechaInicio) : null,
        fechaFin: data.fechaFin ? new Date(data.fechaFin) : null,
        activo: data.activo ?? true,
      },
      include: {
        producto: true,
      },
    });
  }

  static async update(
    id: string,
    data: {
      productoId?: string | null;
      titulo?: string;
      descripcion?: string | null;
      descuento?: number | null;
      imagenBanner?: string | null;
      fechaInicio?: string | null;
      fechaFin?: string | null;
      activo?: boolean;
    }
  ) {
    const promocion = await prisma.promocion.findUnique({ where: { id } });
    if (!promocion) throw new AppError("Promoción no encontrada", 404);

    const updateData: any = {};
    if (data.productoId !== undefined) updateData.productoId = data.productoId || null;
    if (data.titulo) updateData.titulo = data.titulo.trim();
    if (data.descripcion !== undefined) updateData.descripcion = data.descripcion?.trim() || null;
    if (data.descuento !== undefined) updateData.descuento = data.descuento;
    if (data.imagenBanner !== undefined) updateData.imagenBanner = data.imagenBanner;
    if (data.fechaInicio !== undefined)
      updateData.fechaInicio = data.fechaInicio ? new Date(data.fechaInicio) : null;
    if (data.fechaFin !== undefined)
      updateData.fechaFin = data.fechaFin ? new Date(data.fechaFin) : null;
    if (typeof data.activo === "boolean") updateData.activo = data.activo;

    return prisma.promocion.update({
      where: { id },
      data: updateData,
      include: { producto: true },
    });
  }

  static async delete(id: string) {
    const promocion = await prisma.promocion.findUnique({ where: { id } });
    if (!promocion) throw new AppError("Promoción no encontrada", 404);

    return prisma.promocion.delete({ where: { id } });
  }
}
