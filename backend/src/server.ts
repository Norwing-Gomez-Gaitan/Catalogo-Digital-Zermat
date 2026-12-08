import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { env } from "./config/env.js";
import publicRoutes from "./routes/public.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

// Confiar en proxy inverso (necesario en Render para express-rate-limit)
app.set("trust proxy", 1);

// Seguridad con Helmet
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// CORS
const configuredFrontendUrls = env.FRONTEND_URL.split(",")
  .map((url) => url.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    ...configuredFrontendUrls,
    "https://catalogodigitalzermat.vercel.app",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ])
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Permitir solicitudes sin origin (como apps móviles, Postman o curl)
      if (!origin || allowedOrigins.includes(origin) || env.NODE_ENV === "development") {
        callback(null, true);
      } else {
        callback(new Error("Acceso bloqueado por política de CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Logging
if (env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// Parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Servir archivos estáticos locales de uploads si existen
const uploadsPath = path.resolve(process.cwd(), "public", "uploads");
app.use("/uploads", express.static(uploadsPath));

// Healthcheck
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    app: "Promotora Zermat API",
    time: new Date().toISOString(),
  });
});

// Rutas de la API
app.use("/api/public", publicRoutes);
app.use("/api/admin", adminRoutes);

// Manejador centralizado de errores
app.use(errorHandler);

// Iniciar servidor
const PORT = Number(env.PORT) || 5000;
app.listen(PORT, () => {
  console.log(`✨ Servidor Promotora Zermat corriendo exitosamente en el puerto ${PORT}`);
  console.log(`🌐 API Pública: http://localhost:${PORT}/api/public`);
  console.log(`🔒 API Admin:   http://localhost:${PORT}/api/admin`);
});

export default app;
