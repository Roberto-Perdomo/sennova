import { Router } from "express";
import healthRoutes from "./health.routes.js";
import proyectosRoutes from "./proyectos.routes.js";
import carpetasRoutes from "./carpetas.routes.js";
import archivosRoutes from "./archivos.routes.js";  
import explorerRoutes from "./explorer.routes.js";


const router = Router();

router.use("/health", healthRoutes);
router.use("/proyectos", proyectosRoutes);
router.use("/carpetas", carpetasRoutes);
router.use("/archivos", archivosRoutes);
router.use("/explorer", explorerRoutes);



export default router;