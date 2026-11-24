import fs from "fs/promises";
import path from "path";
import { pool } from "../config/database.js";
import { UPLOADS_DIR } from "../middlewares/upload.js";

// No exponemos ruta_almacenamiento ni nombre_guardado al cliente
const COLUMNAS = `a.id, a.nombre_original, a.extension, a.tipo_mime, a.tamano,
  a.proyecto_id, a.carpeta_id, a.subido_por, u.nombre AS subido_por_nombre,
  a.estado, a.fecha_subida, a.fecha_actualizacion`;

const quitarFisico = (file) => (file ? fs.unlink(file.path).catch(() => {}) : null);

// POST /api/archivos  (multipart/form-data)
export const subirArchivo = async (req, res) => {
  const file = req.file;
  const { proyecto_id, subido_por } = req.body ?? {};
  const carpeta_id = req.body?.carpeta_id || null;

  if (!file) {
    return res.status(400).json({ error: "Falta el archivo (campo 'archivo')" });
  }
  if (!proyecto_id || !subido_por) {
    await quitarFisico(file);
    return res.status(400).json({ error: "proyecto_id y subido_por son obligatorios" });
  }

  if (carpeta_id) {
    const [carpeta] = await pool.query(
      "SELECT proyecto_id FROM carpetas WHERE id = ?",
      [carpeta_id]
    );
    if (!carpeta.length || carpeta[0].proyecto_id !== Number(proyecto_id)) {
      await quitarFisico(file);
      return res
        .status(400)
        .json({ error: "La carpeta no existe o pertenece a otro proyecto" });
    }
  }

  // multer lee los nombres como latin1; esto arregla tildes y ñ
  const nombreOriginal = Buffer.from(file.originalname, "latin1").toString("utf8");
  const extension =
    path.extname(nombreOriginal).slice(1).toLowerCase().slice(0, 20) || null;

  try {
    const [result] = await pool.query(
      `INSERT INTO archivos
         (nombre_original, nombre_guardado, ruta_almacenamiento, tipo_mime, extension,
          tamano, proyecto_id, carpeta_id, subido_por)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nombreOriginal,
        file.filename,
        `uploads/${file.filename}`,
        file.mimetype,
        extension,
        file.size,
        proyecto_id,
        carpeta_id,
        subido_por,
      ]
    );
    const [rows] = await pool.query(
      `SELECT ${COLUMNAS} FROM archivos a JOIN usuarios u ON u.id = a.subido_por WHERE a.id = ?`,
      [result.insertId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    await quitarFisico(file); // si la BD falla, no dejamos el fichero huérfano
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ error: "proyecto_id o subido_por no existen" });
    }
    throw err;
  }
};

// GET /api/archivos?proyecto_id=3&carpeta_id=raiz&q=informe&estado=activo
export const listarArchivos = async (req, res) => {
  const { proyecto_id, carpeta_id, q, estado = "activo" } = req.query;
  const where = ["a.estado = ?"];
  const params = [estado];

  if (proyecto_id) {
    where.push("a.proyecto_id = ?");
    params.push(proyecto_id);
  }
  if (carpeta_id === "raiz") {
    where.push("a.carpeta_id IS NULL");
  } else if (carpeta_id) {
    where.push("a.carpeta_id = ?");
    params.push(carpeta_id);
  }
  if (q) {
    where.push("a.nombre_original LIKE ?");
    params.push(`%${q}%`);
  }

  const [rows] = await pool.query(
    `SELECT ${COLUMNAS}
       FROM archivos a
       JOIN usuarios u ON u.id = a.subido_por
      WHERE ${where.join(" AND ")}
      ORDER BY a.fecha_subida DESC`,
    params
  );
  res.json(rows);
};

// GET /api/archivos/:id
export const obtenerArchivo = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT ${COLUMNAS} FROM archivos a JOIN usuarios u ON u.id = a.subido_por WHERE a.id = ?`,
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: "Archivo no encontrado" });
  res.json(rows[0]);
};

// GET /api/archivos/:id/descargar
export const descargarArchivo = async (req, res) => {
  const [rows] = await pool.query(
    "SELECT nombre_original, nombre_guardado FROM archivos WHERE id = ? AND estado = 'activo'",
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: "Archivo no encontrado" });

  const ruta = path.join(UPLOADS_DIR, rows[0].nombre_guardado);
  res.download(ruta, rows[0].nombre_original, (err) => {
    if (err && !res.headersSent) {
      res.status(404).json({ error: "El archivo no se encuentra en el servidor" });
    }
  });
};

// PUT /api/archivos/:id  (renombrar)
export const renombrarArchivo = async (req, res) => {
  const nombre = req.body?.nombre_original?.trim();
  if (!nombre) {
    return res.status(400).json({ error: "nombre_original es obligatorio" });
  }

  const [result] = await pool.query(
    "UPDATE archivos SET nombre_original = ? WHERE id = ?",
    [nombre, req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ error: "Archivo no encontrado" });

  const [rows] = await pool.query(
    `SELECT ${COLUMNAS} FROM archivos a JOIN usuarios u ON u.id = a.subido_por WHERE a.id = ?`,
    [req.params.id]
  );
  res.json(rows[0]);
};

// DELETE /api/archivos/:id  (lo manda a la papelera, no lo borra)
export const enviarAPapelera = async (req, res) => {
  const [result] = await pool.query(
    "UPDATE archivos SET estado = 'papelera' WHERE id = ? AND estado = 'activo'",
    [req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ error: "Archivo no encontrado" });
  res.status(204).send();
};

// PATCH /api/archivos/:id/restaurar
export const restaurarArchivo = async (req, res) => {
  const [result] = await pool.query(
    "UPDATE archivos SET estado = 'activo' WHERE id = ? AND estado = 'papelera'",
    [req.params.id]
  );
  if (!result.affectedRows) {
    return res.status(404).json({ error: "Archivo no encontrado en la papelera" });
  }
  res.status(204).send();
};