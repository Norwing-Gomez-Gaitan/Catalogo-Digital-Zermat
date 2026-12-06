import { prisma } from "../config/prisma.js";

export class DashboardService {
  static async getMetrics() {
    const [
      totalProductos,
      productosPublicados,
      productosOcultos,
      totalCategorias,
      productosDestacados,
      productosAgotados,
      totalPromocionesActivas,
      ultimosProductos,
    ] = await Promise.all([
      prisma.producto.count(),
      prisma.producto.count({ where: { publicado: true } }),
      prisma.producto.count({ where: { publicado: false } }),
      prisma.categoria.count({ where: { activo: true } }),
      prisma.producto.count({ where: { destacado: true, publicado: true } }),
      prisma.producto.count({ where: { disponibilidad: "AGOTADO" } }),
      prisma.promocion.count({ where: { activo: true } }),
      prisma.producto.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          categoria: { select: { nombre: true } },
          imagenes: { where: { imagenPrincipal: true }, take: 1 },
        },
      }),
    ]);

    return {
      totalProductos,
      productosPublicados,
      productosOcultos,
      totalCategorias,
      productosDestacados,
      productosAgotados,
      totalPromocionesActivas,
      ultimosProductos,
    };
  }
}
