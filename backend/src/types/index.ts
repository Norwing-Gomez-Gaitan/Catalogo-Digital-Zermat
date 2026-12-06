import { Request } from "express";

export interface AdminPayload {
  id: string;
  nombre: string;
  correo: string;
  rol: "ADMIN" | "SUPERADMIN";
}

export interface AuthRequest extends Request {
  admin?: AdminPayload;
}
