import { z } from "zod";

// Autenticación
export const loginSchema = z.object({
  correo: z.string().min(2, "Ingresa tu correo electrónico o usuario"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

// Admin
export const adminCreateSchema = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  correo: z.string().email("Correo electrónico inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  rol: z.enum(["ADMIN", "SUPERADMIN"]).default("ADMIN"),
  activo: z.boolean().default(true),
});

export const adminUpdateSchema = z.object({
  nombre: z.string().min(2).optional(),
  correo: z.string().email().optional(),
  password: z.string().min(6).optional(),
  rol: z.enum(["ADMIN", "SUPERADMIN"]).optional(),
  activo: z.boolean().optional(),
});

// Categorías
export const categoriaSchema = z.object({
  nombre: z.string().min(2, "El nombre de la categoría es obligatorio"),
  slug: z.string().optional(),
  descripcion: z.string().optional().nullable(),
  imagen: z.string().optional().nullable(),
  orden: z.number().int().optional().default(0),
  activo: z.boolean().optional().default(true),
});

export const categoriaUpdateSchema = categoriaSchema.partial();

// Productos
export const varianteSchema = z.object({
  id: z.string().optional(),
  nombre: z.string().min(1, "El nombre de la variante es obligatorio"),
  codigo: z.string().trim().optional().nullable(),
  descripcion: z.string().trim().optional().nullable(),
  precio: z.coerce.number().positive("El precio de la variante debe ser positivo").optional().nullable(),
  precioOferta: z.coerce.number().positive("El precio de oferta debe ser positivo").optional().nullable(),
  disponibilidad: z.enum(["DISPONIBLE", "AGOTADO", "SOBRE_PEDIDO"]).optional().default("DISPONIBLE"),
  imagenUrl: z.string().trim().optional().nullable(),
  orden: z.number().int().optional().default(0),
});

export const productoSchema = z.object({
  categoriaId: z.string().uuid("ID de categoría inválido"),
  segundaCategoriaId: z.string().uuid("ID de segunda categoría inválido").optional().nullable(),
  nombre: z.string().min(2, "El nombre del producto es obligatorio"),
  subnombre: z.string().trim().optional().nullable(),
  slug: z.string().optional(),
  codigo: z.string().trim().optional().nullable(),
  descripcion: z.string().min(5, "La descripción debe tener al menos 5 caracteres"),
  precio: z.coerce.number().positive("El precio debe ser un número positivo"),
  precioOferta: z.coerce.number().positive("El precio de oferta debe ser positivo").optional().nullable(),
  descuentoSegundaUnidad: z.boolean().optional().default(false),
  segundoProductoDescuento: z.coerce.number().min(0).max(100).optional().nullable(),
  segundoProductoPrecio: z.coerce.number().positive().optional().nullable(),
  segundoProductoMensaje: z.string().trim().optional().nullable(),
  destacado: z.boolean().optional().default(false),
  publicado: z.boolean().optional().default(true),
  disponibilidad: z.enum(["DISPONIBLE", "AGOTADO", "SOBRE_PEDIDO"]).default("DISPONIBLE"),
  imagenes: z.array(
    z.object({
      url: z.string().min(1, "URL de imagen inválida"),
      orden: z.number().int().default(0),
      imagenPrincipal: z.boolean().default(false),
    })
  ).optional(),
  variantes: z.array(varianteSchema).optional(),
});

export const productoUpdateSchema = productoSchema.partial();

// Promociones
export const promocionSchema = z.object({
  productoId: z.string().uuid().optional().nullable(),
  titulo: z.string().min(2, "El título de la promoción es obligatorio"),
  descripcion: z.string().optional().nullable(),
  descuento: z.coerce.number().min(0).max(100).optional().nullable(),
  imagenBanner: z.string().optional().nullable(),
  fechaInicio: z.string().datetime().optional().nullable(),
  fechaFin: z.string().datetime().optional().nullable(),
  activo: z.boolean().optional().default(true),
});

export const promocionUpdateSchema = promocionSchema.partial();

// Configuración del negocio
export const configuracionSchema = z.object({
  nombreNegocio: z.string().min(2),
  logoUrl: z.string().optional().nullable(),
  whatsapp: z.string().min(8, "Número de WhatsApp requerido"),
  mensajeWhatsApp: z.string().min(10, "Mensaje predeterminado de WhatsApp requerido"),
  bannerUrl: z.string().optional().nullable(),
  bannerTitulo: z.string().optional().nullable(),
  bannerSubtitulo: z.string().optional().nullable(),
  descripcion: z.string().optional().nullable(),
  redesSociales: z.any().optional().nullable(),
  email: z.string().email().optional().nullable(),
  telefono: z.string().optional().nullable(),
  horarioAtencion: z.string().optional().nullable(),
});

export const configuracionUpdateSchema = configuracionSchema.partial();
