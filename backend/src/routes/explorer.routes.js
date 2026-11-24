import { Router } from "express";
import { explorar } from "../controllers/explorer.controller.js";

const router = Router();

router.get("/", explorar);

export default router;