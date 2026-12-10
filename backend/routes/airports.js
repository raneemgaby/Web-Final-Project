import express from "express";
import pool from "../database/connection.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        code,
        city,
        country,
        timezone
      FROM airports
      ORDER BY country, city, code
    `);

    res.json({
      total: result.rows.length,
      airports: result.rows
    });

  } catch (error) {
    console.error("Airports API error:", error.message);

    res.status(500).json({
      error: "Failed to retrieve airports"
    });
  }
});

export default router;