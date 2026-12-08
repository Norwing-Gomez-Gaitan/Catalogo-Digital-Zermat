import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

// Asegurar valores por defecto en process.env para que Prisma no falle por variable faltante
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/zermat_db";
}
if (!process.env.DIRECT_URL) {
  process.env.DIRECT_URL = process.env.DATABASE_URL;
}
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "zermat_secret_development_key_12345678";
}

const envSchema = z.object({
  PORT: z.string().default("5000"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  FRONTEND_URL: z.string().default("https://catalogodigitalzermat.vercel.app"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL es requerida"),
  DIRECT_URL: z.string().optional(),
  JWT_SECRET: z.string().min(8, "JWT_SECRET debe tener al menos 8 caracteres"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  SUPABASE_URL: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  SUPABASE_BUCKET: z.string().default("zermat-media"),
});

const parseEnv = () => {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.warn("⚠️ Advertencia en variables de entorno (usando valores de desarrollo):");
    console.warn(parsed.error.format());
    return {
      PORT: process.env.PORT || "5000",
      NODE_ENV: (process.env.NODE_ENV as "development" | "production" | "test") || "development",
      FRONTEND_URL: process.env.FRONTEND_URL || "https://catalogodigitalzermat.vercel.app",
      DATABASE_URL: process.env.DATABASE_URL!,
      DIRECT_URL: process.env.DIRECT_URL,
      JWT_SECRET: process.env.JWT_SECRET!,
      JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
      SUPABASE_URL: process.env.SUPABASE_URL || "",
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
      SUPABASE_BUCKET: process.env.SUPABASE_BUCKET || "zermat-media",
    };
  }
  return parsed.data;
};

export const env = parseEnv();
