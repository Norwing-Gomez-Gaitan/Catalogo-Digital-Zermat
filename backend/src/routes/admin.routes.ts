import { Router } from "express";
import multer from "multer";
import { AuthController } from "../controllers/auth.controller.js";
import { CategoryController } from "../controllers/category.controller.js";
import { ProductController } from "../controllers/product.controller.js";
import { PromotionController } from "../controllers/promotion.controller.js";
import { ConfigController } from "../controllers/config.controller.js";
import { DashboardController } from "../controllers/dashboard.controller.js";
import { UploadController } from "../controllers/upload.controller.js";
import { authenticateAdmin, requireRole } from "../middlewares/auth.middleware.js";
import { authLimiter } from "../middlewares/rateLimiter.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

// ==========================================
// Rutas de Autenticación
// ==========================================
router.post("/auth/login", authLimiter, AuthController.login);
router.post("/auth/logout", AuthController.logout);
router.get("/auth/me", authenticateAdmin, AuthController.getMe);

// ==========================================
// Todas las rutas siguientes requieren autenticación
// ==========================================
router.use(authenticateAdmin);

// Dashboard
router.get("/dashboard", DashboardController.getMetrics);

// Subida de imágenes (Supabase Storage)
router.post("/upload/single", upload.single("file"), UploadController.uploadSingle);
router.post("/upload/multiple", upload.array("files", 10), UploadController.uploadMultiple);

// Configuración del negocio
router.get("/configuracion", ConfigController.getConfig);
router.put("/configuracion", ConfigController.updateConfig);

// Categorías CRUD
router.get("/categorias", CategoryController.getAllAdminCategories);
router.get("/categorias/:id", CategoryController.getById);
router.post("/categorias", CategoryController.create);
router.put("/categorias/:id", CategoryController.update);
router.delete("/categorias/:id", CategoryController.delete);

// Productos CRUD
router.get("/productos", ProductController.getAdminProducts);
router.get("/productos/:id", ProductController.getAdminProductById);
router.post("/productos", ProductController.create);
router.put("/productos/:id", ProductController.update);
router.delete("/productos/:id", ProductController.delete);
router.patch("/productos/:id/toggle-published", ProductController.togglePublished);
router.patch("/productos/:id/toggle-featured", ProductController.toggleFeatured);

// Promociones CRUD
router.get("/promociones", PromotionController.getAllAdminPromotions);
router.get("/promociones/:id", PromotionController.getById);
router.post("/promociones", PromotionController.create);
router.put("/promociones/:id", PromotionController.update);
router.delete("/promociones/:id", PromotionController.delete);

// Gestión de Administradores (Solo SUPERADMIN)
router.get("/usuarios", requireRole(["SUPERADMIN"]), AuthController.getAllAdmins);
router.post("/usuarios", requireRole(["SUPERADMIN"]), AuthController.createAdmin);
router.put("/usuarios/:id", requireRole(["SUPERADMIN"]), AuthController.updateAdmin);
router.delete("/usuarios/:id", requireRole(["SUPERADMIN"]), AuthController.deleteAdmin);

export default router;
