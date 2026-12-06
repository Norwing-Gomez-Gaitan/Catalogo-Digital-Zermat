import { Request, Response, NextFunction } from "express";
import { PromotionService } from "../services/promotion.service.js";
import { promocionSchema, promocionUpdateSchema } from "../validators/schemas.js";

export class PromotionController {
  // Públicas
  static async getPublicPromotions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const promotions = await PromotionService.getPublicPromotions();
      res.status(200).json({
        success: true,
        data: promotions,
      });
    } catch (error) {
      next(error);
    }
  }

  // Administrativas
  static async getAllAdminPromotions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const promotions = await PromotionService.getAllAdminPromotions();
      res.status(200).json({
        success: true,
        data: promotions,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const promotion = await PromotionService.getById(req.params.id);
      res.status(200).json({
        success: true,
        data: promotion,
      });
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = promocionSchema.parse(req.body);
      const created = await PromotionService.create(validatedData as any);

      res.status(201).json({
        success: true,
        message: "Promoción creada exitosamente",
        data: created,
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = promocionUpdateSchema.parse(req.body);
      const updated = await PromotionService.update(req.params.id, validatedData as any);

      res.status(200).json({
        success: true,
        message: "Promoción actualizada correctamente",
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await PromotionService.delete(req.params.id);
      res.status(200).json({
        success: true,
        message: "Promoción eliminada correctamente",
      });
    } catch (error) {
      next(error);
    }
  }
}
