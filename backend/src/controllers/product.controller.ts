import { Request, Response, NextFunction } from "express";
import { ProductService } from "../services/product.service.js";
import { productoSchema, productoUpdateSchema } from "../validators/schemas.js";

export class ProductController {
  // Públicas
  static async getPublicProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        search,
        categoriaId,
        categoriaSlug,
        destacado,
        disponibilidad,
        precioMin,
        precioMax,
        sortBy,
        page,
        limit,
      } = req.query;

      const result = await ProductService.getPublicProducts({
        search: search ? String(search) : undefined,
        categoriaId: categoriaId ? String(categoriaId) : undefined,
        categoriaSlug: categoriaSlug ? String(categoriaSlug) : undefined,
        destacado: destacado === "true" ? true : destacado === "false" ? false : undefined,
        disponibilidad: disponibilidad as any,
        precioMin: precioMin ? Number(precioMin) : undefined,
        precioMax: precioMax ? Number(precioMax) : undefined,
        sortBy: sortBy as any,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 12,
      });

      res.status(200).json({
        success: true,
        data: result.items,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getPublicFeatured(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const limit = req.query.limit ? Number(req.query.limit) : 8;
      const products = await ProductService.getPublicFeatured(limit);
      res.status(200).json({
        success: true,
        data: products,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getPublicBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await ProductService.getPublicBySlug(req.params.slug);
      res.status(200).json({
        success: true,
        data: result.producto,
        relacionados: result.relacionados,
      });
    } catch (error) {
      next(error);
    }
  }

  // Administrativas
  static async getAdminProducts(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { search, categoriaId, publicado, destacado, disponibilidad, page, limit } = req.query;

      const result = await ProductService.getAdminProducts({
        search: search ? String(search) : undefined,
        categoriaId: categoriaId ? String(categoriaId) : undefined,
        publicado: publicado === "true" ? true : publicado === "false" ? false : undefined,
        destacado: destacado === "true" ? true : destacado === "false" ? false : undefined,
        disponibilidad: disponibilidad as any,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 15,
      });

      res.status(200).json({
        success: true,
        data: result.items,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAdminProductById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await ProductService.getAdminProductById(req.params.id);
      res.status(200).json({
        success: true,
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = productoSchema.parse(req.body);
      const created = await ProductService.create(validatedData as any);

      res.status(201).json({
        success: true,
        message: "Producto creado exitosamente",
        data: created,
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = productoUpdateSchema.parse(req.body);
      const updated = await ProductService.update(req.params.id, validatedData as any);

      res.status(200).json({
        success: true,
        message: "Producto actualizado correctamente",
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await ProductService.delete(req.params.id);
      res.status(200).json({
        success: true,
        message: "Producto eliminado correctamente",
      });
    } catch (error) {
      next(error);
    }
  }

  static async togglePublished(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await ProductService.togglePublished(req.params.id);
      res.status(200).json({
        success: true,
        message: updated.publicado ? "Producto publicado" : "Producto ocultado",
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  static async toggleFeatured(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await ProductService.toggleFeatured(req.params.id);
      res.status(200).json({
        success: true,
        message: updated.destacado ? "Marcado como destacado" : "Desmarcado de destacados",
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }
}
