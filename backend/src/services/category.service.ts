import { prisma } from "../config/prisma.js";
import { AppError } from "../middlewares/error.middleware.js";
import { generateSlug } from "../utils/slugify.js";

export class CategoryService {
  static async getPublicCategories() {
    return prisma.categoria.findMany({
      where: { activo: true },
      include: {
        _count: {
          select: {
            productos: {
              where: { publicado: true },
            },
          },
        },
      },
      orderBy: [{ orden: "asc" }, { nombre: "asc" }],
    });
  }

  static async getAllAdminCategories() {
    return prisma.categoria.findMany({
      include: {
        _count: {
          select: {
            productos: true,
          },
        },
      },
      orderBy: [{ orden: "asc" }, { nombre: "asc" }],
    });
  }

  static async getById(id: string) {
    const categoria = await prisma.categoria.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            productos: true,
          },
        },
      },
    });

    if (!categoria) {
      throw new AppError("Categoría no encontrada", 404);
    }

    return categoria;
  }

  static async create(data: {
    nombre: string;
    slug?: string;
    descripcion?: string | null;
    imagen?: string | null;
    orden?: number;
    activo?: boolean;
  }) {
    let slug = data.slug ? generateSlug(data.slug) : generateSlug(data.nombre);

    // Check slug uniqueness
    const existing = await prisma.categoria.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    return prisma.categoria.create({
      data: {
        nombre: data.nombre.trim(),
        slug,
        descripcion: data.descripcion?.trim() || null,
        imagen: data.imagen || null,
        orden: data.orden ?? 0,
        activo: data.activo ?? true,
      },
    });
  }

  static async update(
    id: string,
    data: {
      nombre?: string;
      slug?: string;
      descripcion?: string | null;
      imagen?: string | null;
      orden?: number;
      activo?: boolean;
    }
  ) {
    const categoria = await prisma.categoria.findUnique({ where: { id } });
    if (!categoria) {
      throw new AppError("Categoría no encontrada", 404);
    }

    const updateData: any = {};
    if (data.nombre) updateData.nombre = data.nombre.trim();
    if (data.descripcion !== undefined) updateData.descripcion = data.descripcion?.trim() || null;
    if (data.imagen !== undefined) updateData.imagen = data.imagen;
    if (data.orden !== undefined) updateData.orden = data.orden;
    if (data.activo !== undefined) updateData.activo = data.activo;

    if (data.slug || (data.nombre && data.nombre !== categoria.nombre)) {
      let newSlug = generateSlug(data.slug || data.nombre!);
      if (newSlug !== categoria.slug) {
        const existing = await prisma.categoria.findUnique({ where: { slug: newSlug } });
        if (existing) {
          newSlug = `${newSlug}-${Date.now().toString().slice(-4)}`;
        }
        updateData.slug = newSlug;
      }
    }

    return prisma.categoria.update({
      where: { id },
      data: updateData,
    });
  }

  static async delete(id: string) {
    const categoria = await prisma.categoria.findUnique({
      where: { id },
      include: {
        _count: {
          select: { productos: true, productosSecundarios: true },
        },
      },
    });

    if (!categoria) {
      throw new AppError("Categoría no encontrada", 404);
    }

    const totalAsociados = categoria._count.productos + categoria._count.productosSecundarios;
    if (totalAsociados > 0) {
      throw new AppError(
        `No es posible eliminar la categoría "${categoria.nombre}" porque contiene ${totalAsociados} producto(s) asociado(s). Reasigne o elimine primero los productos.`,
        400
      );
    }

    return prisma.categoria.delete({
      where: { id },
    });
  }
}
