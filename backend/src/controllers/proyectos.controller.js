import { pool } from "../config/database.js";

const ESTADOS = ["borrador", "activo", "finalizado", "archivado"];
const CAMPOS_EDITABLES = ["nombre", "descripcion", "estado", "fecha_inicio", "fecha_fin"];

// GET /api/proyectos?estado=activo&q=texto
export const listarProyectos = async (req, res) => {
  const { estado, q } = req.query;
  const where = [];
  const params = [];

  if (estado) {
    where.push("p.estado = ?");
    params.push(estado);
  }
  if (q) {
    where.push("p.nombre LIKE ?");
    params.push(`%${q}%`);
  }

  const [proyectos] = await pool.query(
    `SELECT p.id, p.nombre, p.descripcion, p.estado, p.fecha_inicio, p.fecha_fin,
            p.creado_por, p.fecha_creacion, p.fecha_actualizacion,
            (SELECT COUNT(*) FROM carpetas c WHERE c.proyecto_id = p.id)
          + (SELECT COUNT(*) FROM archivos a
              WHERE a.proyecto_id = p.id AND a.estado = 'activo') AS total_elementos
       FROM proyectos p
       ${where.length ? "WHERE " + where.join(" AND ") : ""}
       ORDER BY p.fecha_actualizacion DESC`,
    params
  );

  if (proyectos.length) {
    const [miembros] = await pool.query(
      `SELECT pe.proyecto_id, u.id, u.nombre
         FROM permisos pe
         JOIN usuarios u ON u.id = pe.usuario_id
        WHERE pe.proyecto_id IN (?) AND pe.puede_ver = 1`,
      [proyectos.map((p) => p.id)]
    );
    for (const p of proyectos) {
      p.miembros = miembros
        .filter((m) => m.proyecto_id === p.id)
        .map(({ id, nombre }) => ({ id, nombre }));
    }
  }

  res.json(proyectos);
};

// GET /api/proyectos/:id
export const obtenerProyecto = async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM proyectos WHERE id = ?", [req.params.id]);
  if (!rows.length) return res.status(404).json({ error: "Proyecto no encontrado" });
  res.json(rows[0]);
};

// POST /api/proyectos
export const crearProyecto = async (req, res) => {
  const {
    nombre,
    descripcion = null,
    estado = "borrador",
    fecha_inicio = null,
    fecha_fin = null,
    creado_por,
  } = req.body ?? {};

  if (!nombre || !creado_por) {
    return res.status(400).json({ error: "nombre y creado_por son obligatorios" });
  }
  if (!ESTADOS.includes(estado)) {
    return res.status(400).json({ error: `estado debe ser: ${ESTADOS.join(", ")}` });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO proyectos (nombre, descripcion, estado, fecha_inicio, fecha_fin, creado_por)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nombre, descripcion, estado, fecha_inicio, fecha_fin, creado_por]
    );
    const [rows] = await pool.query("SELECT * FROM proyectos WHERE id = ?", [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ error: "creado_por no existe en usuarios" });
    }
    throw err;
  }
};

// PUT /api/proyectos/:id
export const actualizarProyecto = async (req, res) => {
  const body = req.body ?? {};
  const campos = CAMPOS_EDITABLES.filter((c) => body[c] !== undefined);

  if (!campos.length) {
    return res.status(400).json({ error: "No enviaste campos para actualizar" });
  }
  if (body.estado !== undefined && !ESTADOS.includes(body.estado)) {
    return res.status(400).json({ error: `estado debe ser: ${ESTADOS.join(", ")}` });
  }

  const [result] = await pool.query(
    `UPDATE proyectos SET ${campos.map((c) => `${c} = ?`).join(", ")} WHERE id = ?`,
    [...campos.map((c) => body[c]), req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ error: "Proyecto no encontrado" });

  const [rows] = await pool.query("SELECT * FROM proyectos WHERE id = ?", [req.params.id]);
  res.json(rows[0]);
};

// DELETE /api/proyectos/:id
export const eliminarProyecto = async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM proyectos WHERE id = ?", [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ error: "Proyecto no encontrado" });
    res.status(204).send();
  } catch (err) {
    if (err.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        error: "El proyecto tiene carpetas, archivos o permisos. Archívalo en lugar de eliminarlo.",
      });
    }
    throw err;
  }
};