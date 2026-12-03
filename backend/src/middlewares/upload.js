import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";
export const UPLOADS_DIR = path.resolve(process.env.UPLOADS_DIR ?? "uploads"); // esta en produccion 
 // export const UPLOADS_DIR = path.resolve("uploads");// esta linea de codigo es desde la pc
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${randomUUID()}${ext}`); // nombre único: nombre_guardado es UNIQUE
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB
});