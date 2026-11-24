import { Router } from "express";
import {
  listarProyectos,
  obtenerProyecto,
  crearProyecto,
  actualizarProyecto,
  eliminarProyecto,
} from "../controllers/proyectos.controller.js";

const router = Router();

router.get("/", listarProyectos);
router.get("/:id", obtenerProyecto);
router.post("/", crearProyecto);
router.put("/:id", actualizarProyecto);
router.delete("/:id", eliminarProyecto);

export default router;