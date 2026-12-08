import fs from "fs";
import path from "path";
import { getSupabaseClient, SUPABASE_BUCKET } from "../config/supabase.js";
import { AppError } from "../middlewares/error.middleware.js";

export class UploadService {
  private static async ensureBucketExists(supabase: NonNullable<ReturnType<typeof getSupabaseClient>>) {
    const { data: bucket, error: getError } = await supabase.storage.getBucket(SUPABASE_BUCKET);

    if (bucket && !getError) {
      return;
    }

    const { error: createError } = await supabase.storage.createBucket(SUPABASE_BUCKET, {
      public: true,
      fileSizeLimit: 5 * 1024 * 1024,
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif"],
    });

    if (createError && !createError.message.toLowerCase().includes("already exists")) {
      console.error("Error creando bucket en Supabase Storage:", createError);
      throw new AppError(`Error preparando almacenamiento en Supabase: ${createError.message}`, 500);
    }
  }

  static async uploadFile(file: Express.Multer.File, folder = "productos"): Promise<string> {
    if (!file) {
      throw new AppError("No se ha enviado ningún archivo", 400);
    }

    // Validar tipo MIME
    const allowedMimes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedMimes.includes(file.mimetype)) {
      throw new AppError("Tipo de archivo no permitido. Solo se aceptan JPG, PNG, WEBP y GIF.", 400);
    }

    // Validar tamaño (máximo 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new AppError("La imagen excede el límite permitido de 5MB", 400);
    }

    const fileExt = path.extname(file.originalname).toLowerCase();
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 9)}${fileExt}`;

    const supabase = getSupabaseClient();

    if (supabase) {
      await this.ensureBucketExists(supabase);

      // Subir a Supabase Storage
      const { data, error } = await supabase.storage
        .from(SUPABASE_BUCKET)
        .upload(fileName, file.buffer, {
          contentType: file.mimetype,
          upsert: true,
        });

      if (error) {
        console.error("Error subiendo a Supabase Storage:", error);
        throw new AppError(`Error al almacenar imagen en Supabase: ${error.message}`, 500);
      }

      // Obtener URL pública
      const { data: publicUrlData } = supabase.storage
        .from(SUPABASE_BUCKET)
        .getPublicUrl(data.path);

      return publicUrlData.publicUrl;
    } else {
      // Almacenamiento local de respaldo (desarrollo sin credenciales inmediatas de Supabase)
      const uploadsDir = path.resolve(process.cwd(), "public", "uploads", folder);
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }

      const localFileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}${fileExt}`;
      const filePath = path.join(uploadsDir, localFileName);
      fs.writeFileSync(filePath, file.buffer);

      return `/uploads/${folder}/${localFileName}`;
    }
  }

  static async uploadMultiple(files: Express.Multer.File[], folder = "productos"): Promise<string[]> {
    if (!files || files.length === 0) return [];
    const urls: string[] = [];
    for (const file of files) {
      const url = await this.uploadFile(file, folder);
      urls.push(url);
    }
    return urls;
  }
}
