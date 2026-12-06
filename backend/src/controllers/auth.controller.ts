import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service.js";
import { loginSchema, adminCreateSchema, adminUpdateSchema } from "../validators/schemas.js";
import { AuthRequest } from "../types/index.js";

export class AuthController {
  static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = loginSchema.parse(req.body);
      const result = await AuthService.login(validatedData.correo, validatedData.password);

      res.status(200).json({
        success: true,
        message: "Inicio de sesión exitoso",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async logout(req: Request, res: Response): Promise<void> {
    // Al ser JWT stateless, el logout del lado del cliente descarta el token
    res.status(200).json({
      success: true,
      message: "Sesión cerrada correctamente",
    });
  }

  static async getMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const admin = await AuthService.getMe(req.admin!.id);
      res.status(200).json({
        success: true,
        data: admin,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAllAdmins(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const admins = await AuthService.getAllAdmins();
      res.status(200).json({
        success: true,
        data: admins,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createAdmin(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = adminCreateSchema.parse(req.body);
      const newAdmin = await AuthService.createAdmin(validatedData);

      res.status(201).json({
        success: true,
        message: "Administrador creado exitosamente",
        data: newAdmin,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateAdmin(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = adminUpdateSchema.parse(req.body);
      const updated = await AuthService.updateAdmin(req.params.id, validatedData);

      res.status(200).json({
        success: true,
        message: "Administrador actualizado correctamente",
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteAdmin(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await AuthService.deleteAdmin(req.params.id, req.admin!.id);
      res.status(200).json({
        success: true,
        message: "Administrador eliminado correctamente",
      });
    } catch (error) {
      next(error);
    }
  }
}
