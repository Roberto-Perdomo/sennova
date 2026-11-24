import { pool } from "../config/database.js";

export const checkHealth = async (_req, res, next) => {
  try {
    const [[{ db }]] = await pool.query("SELECT DATABASE() AS db");
    const [tablas] = await pool.query("SHOW TABLES");
    res.json({ ok: true, db, tablas: tablas.length });
  } catch (err) {
    next(err);
  }
};