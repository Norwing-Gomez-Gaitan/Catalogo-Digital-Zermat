import { Request, Response, NextFunction } from "express";
import { CategoryService } from "../services/category.service.js";
import { categoriaSchema, categoriaUpdateSchema } from "../validators/schemas.js";

export class CategoryController {
  // Públicas
  static async getPublicCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categories = await CategoryService.getPublicCategories();
      res.status(200).json({
        success: true,
        data: categories,
      });
    } catch (error) {
      next(error);
    }
  }

  // Administrativas
  static async getAllAdminCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const categories = await CategoryService.getAllAdminCategories();
      res.status(200).json({
        success: true,
        data: categories,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const category = await CategoryService.getById(req.params.id);
      res.status(200).json({
        success: true,
        data: category,
      });
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = categoriaSchema.parse(req.body);
      const created = await CategoryService.create(validatedData);

      res.status(201).json({
        success: true,
        message: "Categoría creada exitosamente",
        data: created,
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = categoriaUpdateSchema.parse(req.body);
      const updated = await CategoryService.update(req.params.id, validatedData);

      res.status(200).json({
        success: true,
        message: "Categoría actualizada correctamente",
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await CategoryService.delete(req.params.id);
      res.status(200).json({
        success: true,
        message: "Categoría eliminada correctamente",
      });
    } catch (error) {
      next(error);
    }
  }
}
