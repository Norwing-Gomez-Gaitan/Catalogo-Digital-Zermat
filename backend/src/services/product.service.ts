import { prisma } from "../config/prisma.js";
import { AppError } from "../middlewares/error.middleware.js";
import { generateSlug } from "../utils/slugify.js";
import { Disponibilidad, Prisma } from "@prisma/client";

export interface ProductFilters {
  search?: string;
  categoriaId?: string;
  categoriaSlug?: string;
  destacado?: boolean;
  disponibilidad?: Disponibilidad;
  precioMin?: number;
  precioMax?: number;
  sortBy?: "reciente" | "precio_asc" | "precio_desc" | "nombre_asc";
  page?: number;
  limit?: number;
}

export class ProductService {
  static async getPublicProducts(filters: ProductFilters) {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(filters.limit) || 12));
    const skip = (page - 1) * limit;

    const where: Prisma.ProductoWhereInput = {
      publicado: true,
      categoria: {
        activo: true,
      },
    };

    const andConditions: Prisma.ProductoWhereInput[] = [];

    if (filters.search) {
      const searchTerms = filters.search.trim();
      andConditions.push({
        OR: [
          { nombre: { contains: searchTerms, mode: "insensitive" } },
          { codigo: { contains: searchTerms, mode: "insensitive" } },
          { descripcion: { contains: searchTerms, mode: "insensitive" } },
          {
            variantes: {
              some: {
                OR: [
                  { nombre: { contains: searchTerms, mode: "insensitive" } },
                  { codigo: { contains: searchTerms, mode: "insensitive" } },
                ],
              },
            },
          },
        ],
      });
    }

    if (filters.categoriaId) {
      andConditions.push({
        OR: [
          { categoriaId: filters.categoriaId },
          { segundaCategoriaId: filters.categoriaId },
        ],
      });
    } else if (filters.categoriaSlug) {
      andConditions.push({
        OR: [
          { categoria: { slug: filters.categoriaSlug, activo: true } },
          { segundaCategoria: { slug: filters.categoriaSlug, activo: true } },
        ],
      });
    }

    if (andConditions.length > 0) {
      where.AND = andConditions;
    }

    if (typeof filters.destacado === "boolean") {
      where.destacado = filters.destacado;
    }

    if (filters.disponibilidad) {
      where.disponibilidad = filters.disponibilidad;
    }

    if (filters.precioMin !== undefined || filters.precioMax !== undefined) {
      where.precio = {};
      if (filters.precioMin !== undefined) where.precio.gte = filters.precioMin;
      if (filters.precioMax !== undefined) where.precio.lte = filters.precioMax;
    }

    let orderBy: Prisma.ProductoOrderByWithRelationInput = { createdAt: "desc" };
    if (filters.sortBy === "precio_asc") orderBy = { precio: "asc" };
    if (filters.sortBy === "precio_desc") orderBy = { precio: "desc" };
    if (filters.sortBy === "nombre_asc") orderBy = { nombre: "asc" };

    const [items, total] = await Promise.all([
      prisma.producto.findMany({
        where,
        include: {
          categoria: {
            select: { id: true, nombre: true, slug: true },
          },
          segundaCategoria: {
            select: { id: true, nombre: true, slug: true },
          },
          imagenes: {
            orderBy: [{ imagenPrincipal: "desc" }, { orden: "asc" }],
          },
          variantes: {
            orderBy: { orden: "asc" },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.producto.count({ where }),
    ]);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getPublicFeatured(limit = 8) {
    return prisma.producto.findMany({
      where: {
        publicado: true,
        destacado: true,
        categoria: { activo: true },
      },
      include: {
        categoria: {
          select: { id: true, nombre: true, slug: true },
        },
        segundaCategoria: {
          select: { id: true, nombre: true, slug: true },
        },
        imagenes: {
          orderBy: [{ imagenPrincipal: "desc" }, { orden: "asc" }],
        },
        variantes: {
          orderBy: { orden: "asc" },
        },
      },
      orderBy: { updatedAt: "desc" },
      take: limit,
    });
  }

  static async getPublicBySlug(slug: string) {
    const producto = await prisma.producto.findUnique({
      where: { slug },
      include: {
        categoria: true,
        segundaCategoria: true,
        imagenes: {
          orderBy: [{ imagenPrincipal: "desc" }, { orden: "asc" }],
        },
        variantes: {
          orderBy: { orden: "asc" },
        },
        promociones: {
          where: { activo: true },
        },
      },
    });

    if (!producto || !producto.publicado || !producto.categoria.activo) {
      throw new AppError("Producto no encontrado o no disponible", 404);
    }

    // Buscar hasta 4 productos relacionados de la misma categoría
    const relacionados = await prisma.producto.findMany({
      where: {
        categoriaId: producto.categoriaId,
        id: { not: producto.id },
        publicado: true,
      },
      include: {
        categoria: { select: { id: true, nombre: true, slug: true } },
        segundaCategoria: { select: { id: true, nombre: true, slug: true } },
        imagenes: {
          orderBy: [{ imagenPrincipal: "desc" }, { orden: "asc" }],
        },
        variantes: {
          orderBy: { orden: "asc" },
        },
      },
      take: 4,
      orderBy: { createdAt: "desc" },
    });

    return {
      producto,
      relacionados,
    };
  }

  static async getAdminProducts(params: {
    search?: string;
    categoriaId?: string;
    publicado?: boolean;
    destacado?: boolean;
    disponibilidad?: Disponibilidad;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 15));
    const skip = (page - 1) * limit;

    const where: Prisma.ProductoWhereInput = {};

    if (params.search) {
      const searchTerms = params.search.trim();
      where.OR = [
        { nombre: { contains: searchTerms, mode: "insensitive" } },
        { codigo: { contains: searchTerms, mode: "insensitive" } },
      ];
    }

    if (params.categoriaId) {
      where.OR = [
        ...(where.OR || []),
      ];
      where.AND = [
        {
          OR: [
            { categoriaId: params.categoriaId },
            { segundaCategoriaId: params.categoriaId },
          ],
        },
      ];
    }
    if (typeof params.publicado === "boolean") where.publicado = params.publicado;
    if (typeof params.destacado === "boolean") where.destacado = params.destacado;
    if (params.disponibilidad) where.disponibilidad = params.disponibilidad;

    const [items, total] = await Promise.all([
      prisma.producto.findMany({
        where,
        include: {
          categoria: {
            select: { id: true, nombre: true, slug: true },
          },
          segundaCategoria: {
            select: { id: true, nombre: true, slug: true },
          },
          imagenes: {
            orderBy: [{ imagenPrincipal: "desc" }, { orden: "asc" }],
          },
          variantes: {
            orderBy: { orden: "asc" },
          },
          _count: {
            select: { promociones: true },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.producto.count({ where }),
    ]);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getAdminProductById(id: string) {
    const producto = await prisma.producto.findUnique({
      where: { id },
      include: {
        categoria: true,
        segundaCategoria: true,
        imagenes: {
          orderBy: [{ imagenPrincipal: "desc" }, { orden: "asc" }],
        },
        variantes: {
          orderBy: { orden: "asc" },
        },
        promociones: true,
      },
    });

    if (!producto) {
      throw new AppError("Producto no encontrado", 404);
    }

    return producto;
  }

  static async create(data: {
    categoriaId: string;
    segundaCategoriaId?: string | null;
    nombre: string;
    subnombre?: string | null;
    slug?: string;
    codigo?: string | null;
    descripcion: string;
    precio: number;
    precioOferta?: number | null;
    descuentoSegundaUnidad?: boolean;
    segundoProductoDescuento?: number | null;
    segundoProductoPrecio?: number | null;
    segundoProductoMensaje?: string | null;
    destacado?: boolean;
    publicado?: boolean;
    disponibilidad?: Disponibilidad;
    imagenes?: { url: string; orden?: number; imagenPrincipal?: boolean }[];
    variantes?: {
      nombre: string;
      codigo?: string | null;
      descripcion?: string | null;
      precio?: number | null;
      precioOferta?: number | null;
      disponibilidad?: Disponibilidad;
      imagenUrl?: string | null;
      orden?: number;
    }[];
  }) {
    let codigoFinal = data.codigo?.trim();
    if (codigoFinal) {
      // Validar código único si el usuario lo proporcionó
      const existingCode = await prisma.producto.findUnique({
        where: { codigo: codigoFinal },
      });
      if (existingCode) {
        throw new AppError(`Ya existe un producto con el código: ${codigoFinal}`, 409);
      }
    } else {
      codigoFinal = `ZER-${Date.now().toString().slice(-6)}`;
    }

    let slug = data.slug ? generateSlug(data.slug) : generateSlug(data.nombre);
    const existingSlug = await prisma.producto.findUnique({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    return prisma.producto.create({
      data: {
        categoriaId: data.categoriaId,
        segundaCategoriaId: data.segundaCategoriaId || null,
        nombre: data.nombre.trim(),
        subnombre: data.subnombre?.trim() || null,
        slug,
        codigo: codigoFinal,
        descripcion: data.descripcion.trim(),
        precio: data.precio,
        precioOferta: data.precioOferta || null,
        descuentoSegundaUnidad: data.descuentoSegundaUnidad ?? false,
        segundoProductoDescuento: data.descuentoSegundaUnidad ? (data.segundoProductoDescuento ?? null) : null,
        segundoProductoPrecio: data.descuentoSegundaUnidad ? (data.segundoProductoPrecio ?? null) : null,
        segundoProductoMensaje: data.descuentoSegundaUnidad ? (data.segundoProductoMensaje?.trim() || null) : null,
        destacado: data.destacado ?? false,
        publicado: data.publicado ?? true,
        disponibilidad: data.disponibilidad || "DISPONIBLE",
        imagenes: data.imagenes && data.imagenes.length > 0
          ? {
              create: data.imagenes.map((img, idx) => ({
                url: img.url,
                orden: img.orden ?? idx,
                imagenPrincipal: img.imagenPrincipal ?? (idx === 0),
              })),
            }
          : undefined,
        variantes: data.variantes && data.variantes.length > 0
          ? {
              create: data.variantes.map((v, idx) => ({
                nombre: v.nombre.trim(),
                codigo: v.codigo?.trim() || null,
                descripcion: v.descripcion?.trim() || null,
                precio: v.precio ?? null,
                precioOferta: v.precioOferta ?? null,
                disponibilidad: v.disponibilidad || "DISPONIBLE",
                imagenUrl: v.imagenUrl?.trim() || null,
                orden: v.orden ?? idx,
              })),
            }
          : undefined,
      },
      include: {
        categoria: true,
        segundaCategoria: true,
        imagenes: true,
        variantes: {
          orderBy: { orden: "asc" },
        },
      },
    });
  }

  static async update(
    id: string,
    data: {
      categoriaId?: string;
      segundaCategoriaId?: string | null;
      nombre?: string;
      subnombre?: string | null;
      slug?: string;
      codigo?: string;
      descripcion?: string;
      precio?: number;
      precioOferta?: number | null;
      descuentoSegundaUnidad?: boolean;
      segundoProductoDescuento?: number | null;
      segundoProductoPrecio?: number | null;
      segundoProductoMensaje?: string | null;
      destacado?: boolean;
      publicado?: boolean;
      disponibilidad?: Disponibilidad;
      imagenes?: { id?: string; url: string; orden?: number; imagenPrincipal?: boolean }[];
      variantes?: {
        id?: string;
        nombre: string;
        codigo?: string | null;
        descripcion?: string | null;
        precio?: number | null;
        precioOferta?: number | null;
        disponibilidad?: Disponibilidad;
        imagenUrl?: string | null;
        orden?: number;
      }[];
    }
  ) {
    const producto = await prisma.producto.findUnique({
      where: { id },
      include: { imagenes: true },
    });

    if (!producto) {
      throw new AppError("Producto no encontrado", 404);
    }

    const updateData: any = {};
    if (data.categoriaId) updateData.categoriaId = data.categoriaId;
    if (data.segundaCategoriaId !== undefined) updateData.segundaCategoriaId = data.segundaCategoriaId || null;
    if (data.nombre) updateData.nombre = data.nombre.trim();
    if (data.subnombre !== undefined) updateData.subnombre = data.subnombre?.trim() || null;
    if (data.descripcion) updateData.descripcion = data.descripcion.trim();
    if (data.precio !== undefined) updateData.precio = data.precio;
    if (data.precioOferta !== undefined) updateData.precioOferta = data.precioOferta;
    if (typeof data.descuentoSegundaUnidad === "boolean") {
      updateData.descuentoSegundaUnidad = data.descuentoSegundaUnidad;
      if (!data.descuentoSegundaUnidad) {
        updateData.segundoProductoDescuento = null;
        updateData.segundoProductoPrecio = null;
        updateData.segundoProductoMensaje = null;
      }
    }
    if (data.segundoProductoDescuento !== undefined && updateData.descuentoSegundaUnidad !== false) {
      updateData.segundoProductoDescuento = data.segundoProductoDescuento;
    }
    if (data.segundoProductoPrecio !== undefined && updateData.descuentoSegundaUnidad !== false) {
      updateData.segundoProductoPrecio = data.segundoProductoPrecio;
    }
    if (data.segundoProductoMensaje !== undefined && updateData.descuentoSegundaUnidad !== false) {
      updateData.segundoProductoMensaje = data.segundoProductoMensaje?.trim() || null;
    }
    if (typeof data.destacado === "boolean") updateData.destacado = data.destacado;
    if (typeof data.publicado === "boolean") updateData.publicado = data.publicado;
    if (data.disponibilidad) updateData.disponibilidad = data.disponibilidad;

    if (data.codigo && data.codigo.trim() !== producto.codigo) {
      const codeTrimmed = data.codigo.trim();
      const existingCode = await prisma.producto.findUnique({ where: { codigo: codeTrimmed } });
      if (existingCode) throw new AppError("El código ya está en uso por otro producto", 409);
      updateData.codigo = codeTrimmed;
    }

    if (data.slug || (data.nombre && data.nombre !== producto.nombre)) {
      let newSlug = generateSlug(data.slug || data.nombre!);
      if (newSlug !== producto.slug) {
        const existingSlug = await prisma.producto.findUnique({ where: { slug: newSlug } });
        if (existingSlug) {
          newSlug = `${newSlug}-${Date.now().toString().slice(-4)}`;
        }
        updateData.slug = newSlug;
      }
    }

    // Si se enviaron imágenes para actualizar
    if (data.imagenes) {
      await prisma.productoImagen.deleteMany({ where: { productoId: id } });
      await prisma.productoImagen.createMany({
        data: data.imagenes.map((img, idx) => ({
          productoId: id,
          url: img.url,
          orden: img.orden ?? idx,
          imagenPrincipal: img.imagenPrincipal ?? (idx === 0),
        })),
      });
    }

    // Si se enviaron variantes para actualizar
    if (data.variantes !== undefined) {
      await prisma.productoVariante.deleteMany({ where: { productoId: id } });
      if (data.variantes.length > 0) {
        await prisma.productoVariante.createMany({
          data: data.variantes.map((v, idx) => ({
            productoId: id,
            nombre: v.nombre.trim(),
            codigo: v.codigo?.trim() || null,
            descripcion: v.descripcion?.trim() || null,
            precio: v.precio ?? null,
            precioOferta: v.precioOferta ?? null,
            disponibilidad: v.disponibilidad || "DISPONIBLE",
            imagenUrl: v.imagenUrl?.trim() || null,
            orden: v.orden ?? idx,
          })),
        });
      }
    }

    return prisma.producto.update({
      where: { id },
      data: updateData,
      include: {
        categoria: true,
        segundaCategoria: true,
        imagenes: {
          orderBy: [{ imagenPrincipal: "desc" }, { orden: "asc" }],
        },
        variantes: {
          orderBy: { orden: "asc" },
        },
      },
    });
  }

  static async delete(id: string) {
    const producto = await prisma.producto.findUnique({ where: { id } });
    if (!producto) {
      throw new AppError("Producto no encontrado", 404);
    }

    return prisma.producto.delete({
      where: { id },
    });
  }

  static async togglePublished(id: string) {
    const producto = await prisma.producto.findUnique({ where: { id } });
    if (!producto) throw new AppError("Producto no encontrado", 404);

    return prisma.producto.update({
      where: { id },
      data: { publicado: !producto.publicado },
    });
  }

  static async toggleFeatured(id: string) {
    const producto = await prisma.producto.findUnique({ where: { id } });
    if (!producto) throw new AppError("Producto no encontrado", 404);

    return prisma.producto.update({
      where: { id },
      data: { destacado: !producto.destacado },
    });
  }
}
