import { Request, Response, NextFunction } from "express";
import { ConfigService } from "../services/config.service.js";
import { configuracionUpdateSchema } from "../validators/schemas.js";

export class ConfigController {
  static async getConfig(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const config = await ConfigService.getConfig();
      res.status(200).json({
        success: true,
        data: config,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateConfig(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = configuracionUpdateSchema.parse(req.body);
      const updated = await ConfigService.updateConfig(validatedData);

      res.status(200).json({
        success: true,
        message: "Configuración actualizada correctamente",
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }
}
