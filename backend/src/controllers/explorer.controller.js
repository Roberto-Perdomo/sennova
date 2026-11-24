import { pool } from "../config/database.js";

const TIPOS = ["todos", "carpeta", "board", "documento"];

const SELECT_BOARD = `
  SELECT 'board' AS tipo, p.id, p.nombre, p.id AS proyecto_id, NULL AS padre_id,
         (SELECT COUNT(*) FROM carpetas c2 WHERE c2.proyecto_id = p.id)
       + (SELECT COUNT(*) FROM archivos a2
           WHERE a2.proyecto_id = p.id AND a2.estado = 'activo') AS total_elementos,
         NULL AS tamano, NULL AS extension, p.fecha_actualizacion AS fecha
    FROM proyectos p`;

const SELECT_CARPETA = `
  SELECT 'carpeta' AS tipo, c.id, c.nombre, c.proyecto_id, c.carpeta_padre_id AS padre_id,
         (SELECT COUNT(*) FROM carpetas h WHERE h.carpeta_padre_id = c.id)
       + (SELECT COUNT(*) FROM archivos a3
           WHERE a3.carpeta_id = c.id AND a3.estado = 'activo') AS total_elementos,
         NULL AS tamano, NULL AS extension, c.fecha_actualizacion AS fecha
    FROM carpetas c`;

const SELECT_DOCUMENTO = `
  SELECT 'documento' AS tipo, a.id, a.nombre_original AS nombre, a.proyecto_id,
         a.carpeta_id AS padre_id, NULL AS total_elementos,
         a.tamano, a.extension, a.fecha_actualizacion AS fecha
    FROM archivos a`;

const construirFiltros = ({ proyecto_id, nivel, q }) => {
  const boards = { where: [], params: [] };
  const carpetas = { where: [], params: [] };
  const documentos = { where: ["a.estado = 'activo'"], params: [] };

  if (proyecto_id) {
    carpetas.where.push("c.proyecto_id = ?");
    carpetas.params.push(proyecto_id);
    documentos.where.push("a.proyecto_id = ?");
    documentos.params.push(proyecto_id);
  }

  if (nivel === "raiz") {
    carpetas.where.push("c.carpeta_padre_id IS NULL");
    documentos.where.push("a.carpeta_id IS NULL");
  } else if (nivel) {
    carpetas.where.push("c.carpeta_padre_id = ?");
    carpetas.params.push(nivel);
    documentos.where.push("a.carpeta_id = ?");
    documentos.params.push(nivel);
  }

  if (q) {
    boards.where.push("p.nombre LIKE ?");
    boards.params.push(`%${q}%`);
    carpetas.where.push("c.nombre LIKE ?");
    carpetas.params.push(`%${q}%`);
    documentos.where.push("a.nombre_original LIKE ?");
    documentos.params.push(`%${q}%`);
  }

  return { boards, carpetas, documentos };
};

const donde = (f) => (f.where.length ? `WHERE ${f.where.join(" AND ")}` : "");

// GET /api/explorer?proyecto_id=3&carpeta_id=raiz&tipo=todos&q=texto&limit=50&offset=0
export const explorar = async (req, res) => {
  const { proyecto_id, carpeta_id, q } = req.query;
  const tipo = req.query.tipo ?? "todos";
  const limit = Math.min(Number(req.query.limit) || 50, 100);
  const offset = Number(req.query.offset) || 0;

  if (!TIPOS.includes(tipo)) {
    return res.status(400).json({ error: `tipo debe ser: ${TIPOS.join(", ")}` });
  }

  const nivel = carpeta_id ?? (proyecto_id ? "raiz" : null);
  const incluyeBoards = !proyecto_id && !carpeta_id;
  const f = construirFiltros({ proyecto_id, nivel, q });

  // Conteos de las pestañas (no dependen del tipo seleccionado)
  const contar = async (from, filtro) => {
    const [[{ n }]] = await pool.query(
      `SELECT COUNT(*) AS n ${from} ${donde(filtro)}`,
      filtro.params
    );
    return n;
  };

  const [nBoard, nCarpeta, nDocumento] = await Promise.all([
    incluyeBoards ? contar("FROM proyectos p", f.boards) : 0,
    contar("FROM carpetas c", f.carpetas),
    contar("FROM archivos a", f.documentos),
  ]);

  const conteos = {
    todos: nBoard + nCarpeta + nDocumento,
    carpeta: nCarpeta,
    board: nBoard,
    documento: nDocumento,
  };

  // Lista unificada según la pestaña activa
  const partes = [];
  const params = [];
  if (incluyeBoards && (tipo === "todos" || tipo === "board")) {
    partes.push(`(${SELECT_BOARD} ${donde(f.boards)})`);
    params.push(...f.boards.params);
  }
  if (tipo === "todos" || tipo === "carpeta") {
    partes.push(`(${SELECT_CARPETA} ${donde(f.carpetas)})`);
    params.push(...f.carpetas.params);
  }
  if (tipo === "todos" || tipo === "documento") {
    partes.push(`(${SELECT_DOCUMENTO} ${donde(f.documentos)})`);
    params.push(...f.documentos.params);
  }

  let items = [];
  if (partes.length) {
    [items] = await pool.query(
      `${partes.join(" UNION ALL ")} ORDER BY fecha DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
  }

  // Miembros (iniciales de las tarjetas) según el proyecto de cada elemento
  const proyectoIds = [...new Set(items.map((i) => i.proyecto_id))];
  if (proyectoIds.length) {
    const [miembros] = await pool.query(
      `SELECT pe.proyecto_id, u.id, u.nombre
         FROM permisos pe
         JOIN usuarios u ON u.id = pe.usuario_id
        WHERE pe.proyecto_id IN (?) AND pe.puede_ver = 1`,
      [proyectoIds]
    );
    for (const item of items) {
      item.miembros = miembros
        .filter((m) => m.proyecto_id === item.proyecto_id)
        .map(({ id, nombre }) => ({ id, nombre }));
    }
  }

  res.json({ items, conteos, paginacion: { limit, offset } });
};