import { Router } from "express";
import {
  listarCarpetas,
  obtenerCarpeta,
  crearCarpeta,
  actualizarCarpeta,
  eliminarCarpeta,
} from "../controllers/carpetas.controller.js";

const router = Router();

router.get("/", listarCarpetas);
router.get("/:id", obtenerCarpeta);
router.post("/", crearCarpeta);
router.put("/:id", actualizarCarpeta);
router.delete("/:id", eliminarCarpeta);

export default router;