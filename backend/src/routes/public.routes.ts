import { Router } from "express";
import { ConfigController } from "../controllers/config.controller.js";
import { CategoryController } from "../controllers/category.controller.js";
import { ProductController } from "../controllers/product.controller.js";
import { PromotionController } from "../controllers/promotion.controller.js";

const router = Router();

// Configuración pública (WhatsApp, logotipo, nombre, banners, redes)
router.get("/configuracion", ConfigController.getConfig);

// Categorías activas
router.get("/categorias", CategoryController.getPublicCategories);

// Catálogo de productos (con filtros, búsqueda y paginación)
router.get("/productos", ProductController.getPublicProducts);

// Productos destacados
router.get("/destacados", ProductController.getPublicFeatured);

// Detalle individual por slug (incluye relacionados y promociones)
router.get("/productos/:slug", ProductController.getPublicBySlug);

// Promociones vigentes
router.get("/promociones", PromotionController.getPublicPromotions);

export default router;
