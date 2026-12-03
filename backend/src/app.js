import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import routes from "./routes/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, "../../frontend/dist");

const app = express();

app.use(cors({ origin: "http://localhost:5173" })); // solo para desarrollo
app.use(express.json());

// API
app.use("/api", routes);
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

// Frontend ya compilado (producción)
app.use(express.static(DIST));
app.get("/*splat", (_req, res) => {
  res.sendFile(path.join(DIST, "index.html"));
});

// Manejo de errores (siempre al final)
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "El archivo supera los 25 MB" });
    }
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor" });
});

export default app;