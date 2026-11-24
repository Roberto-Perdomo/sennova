import { pool } from "../config/database.js";

const CAMPOS_EDITABLES = ["nombre", "descripcion"];

const MENSAJE_FK =
  "proyecto_id, carpeta_padre_id o creado_por no existen";

// GET /api/carpetas?proyecto_id=1&padre_id=raiz
// GET /api/carpetas?proyecto_id=1&padre_id=5&q=texto
export const listarCarpetas = async (req, res) => {
  const { proyecto_id, padre_id, q } = req.query;
  const where = [];
  const params = [];

  if (proyecto_id) {
    where.push("c.proyecto_id = ?");
    params.push(proyecto_id);
  }
  if (padre_id === "raiz") {
    where.push("c.carpeta_padre_id IS NULL");
  } else if (padre_id) {
    where.push("c.carpeta_padre_id = ?");
    params.push(padre_id);
  }
  if (q) {
    where.push("c.nombre LIKE ?");
    params.push(`%${q}%`);
  }

  const [carpetas] = await pool.query(
    `SELECT c.id, c.nombre, c.descripcion, c.proyecto_id, c.carpeta_padre_id,
            c.creado_por, c.fecha_creacion, c.fecha_actualizacion,
            (SELECT COUNT(*) FROM carpetas h WHERE h.carpeta_padre_id = c.id)
          + (SELECT COUNT(*) FROM archivos a
              WHERE a.carpeta_id = c.id AND a.estado = 'activo') AS total_elementos
       FROM carpetas c
       ${where.length ? "WHERE " + where.join(" AND ") : ""}
       ORDER BY c.nombre`,
    params
  );

  res.json(carpetas);
};

// GET /api/carpetas/:id
export const obtenerCarpeta = async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM carpetas WHERE id = ?", [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: "Carpeta no encontrada" });
  res.json(rows[0]);
};

// POST /api/carpetas
export const crearCarpeta = async (req, res) => {
  const {
    nombre,
    descripcion = null,
    proyecto_id,
    carpeta_padre_id = null,
    creado_por,
  } = req.body ?? {};

  if (!nombre || !proyecto_id || !creado_por) {
    return res
      .status(400)
      .json({ error: "nombre, proyecto_id y creado_por son obligatorios" });
  }

  // La carpeta padre debe pertenecer al mismo proyecto
  if (carpeta_padre_id) {
    const [padre] = await pool.query(
      "SELECT proyecto_id FROM carpetas WHERE id = ?",
      [carpeta_padre_id]
    );
    if (!padre.length) {
      return res.status(400).json({ error: "La carpeta padre no existe" });
    }
    if (padre[0].proyecto_id !== Number(proyecto_id)) {
      return res
        .status(400)
        .json({ error: "La carpeta padre pertenece a otro proyecto" });
    }
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO carpetas (nombre, descripcion, proyecto_id, carpeta_padre_id, creado_por)
       VALUES (?, ?, ?, ?, ?)`,
      [nombre, descripcion, proyecto_id, carpeta_padre_id, creado_por]
    );
    const [rows] = await pool.query("SELECT * FROM carpetas WHERE id = ?", [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ error: MENSAJE_FK });
    }
    throw err;
  }
};

// PUT /api/carpetas/:id  (renombrar / cambiar descripción)
export const actualizarCarpeta = async (req, res) => {
  const body = req.body ?? {};
  const campos = CAMPOS_EDITABLES.filter((c) => body[c] !== undefined);

  if (!campos.length) {
    return res.status(400).json({ error: "No enviaste campos para actualizar" });
  }

  const [result] = await pool.query(
    `UPDATE carpetas SET ${campos.map((c) => `${c} = ?`).join(", ")} WHERE id = ?`,
    [...campos.map((c) => body[c]), req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ error: "Carpeta no encontrada" });

  const [rows] = await pool.query("SELECT * FROM carpetas WHERE id = ?", [req.params.id]);
  res.json(rows[0]);
};

// DELETE /api/carpetas/:id
export const eliminarCarpeta = async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM carpetas WHERE id = ?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: "Carpeta no encontrada" });
    res.status(204).send();
  } catch (err) {
    if (err.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        error: "La carpeta tiene subcarpetas o archivos. Vacíala antes de eliminarla.",
      });
    }
    throw err;
  }
};