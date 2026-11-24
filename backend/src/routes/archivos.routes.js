import { Router } from "express";
import { upload } from "../middlewares/upload.js";
import {
  subirArchivo,
  listarArchivos,
  obtenerArchivo,
  descargarArchivo,
  renombrarArchivo,
  enviarAPapelera,
  restaurarArchivo,
} from "../controllers/archivos.controller.js";

const router = Router();

router.get("/", listarArchivos);
router.post("/", upload.single("archivo"), subirArchivo);
router.get("/:id", obtenerArchivo);
router.get("/:id/descargar", descargarArchivo);
router.put("/:id", renombrarArchivo);
router.patch("/:id/restaurar", restaurarArchivo);
router.delete("/:id", enviarAPapelera);

export default router;
