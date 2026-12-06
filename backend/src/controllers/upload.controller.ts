import { Request, Response, NextFunction } from "express";
import { UploadService } from "../services/upload.service.js";
import { AppError } from "../middlewares/error.middleware.js";

export class UploadController {
  static async uploadSingle(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.file) {
        throw new AppError("No se proporcionó ningún archivo de imagen", 400);
      }

      const folder = (req.body.folder as string) || "general";
      const url = await UploadService.uploadFile(req.file, folder);

      res.status(200).json({
        success: true,
        message: "Imagen subida exitosamente",
        data: { url },
      });
    } catch (error) {
      next(error);
    }
  }

  static async uploadMultiple(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        throw new AppError("No se proporcionaron archivos de imagen", 400);
      }

      const folder = (req.body.folder as string) || "productos";
      const urls = await UploadService.uploadMultiple(files, folder);

      res.status(200).json({
        success: true,
        message: `${urls.length} imágenes subidas exitosamente`,
        data: { urls },
      });
    } catch (error) {
      next(error);
    }
  }
}
