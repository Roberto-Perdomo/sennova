import express from "express";
import cors from "cors";
import multer from "multer";
import routes from "./routes/index.js";

const app = express();

app.use(cors({ origin: "http://localhost:5173" })); // frontend con Vite
app.use(express.json());

app.use("/api", routes);

// Ruta no encontrada
app.use((_req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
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