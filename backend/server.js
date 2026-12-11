import express from "express";
import cors from "cors";
import pool, { connectDatabase } from "./database/connection.js";
import flightsRouter from "./routes/flights.js";
import airportsRouter from "./routes/airports.js";
import bookingsRouter from "./routes/bookings.js";
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(cors({
  origin: process.env.CLIENT_ORIGIN
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Cloud Airlines backend is running"
  });
});

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");

    res.json({
      status: "success",
      database: "connected"
    });

  } catch (error) {
    console.error(error.message);

    res.status(503).json({
      status: "error",
      database: "disconnected"
    });
  }
});

// API routes
app.use("/api/airports", airportsRouter);
app.use("/api/flights", flightsRouter);
app.use("/api/bookings", bookingsRouter);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found"
  });
});

// Centralized error handling
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "Invalid JSON request"
    });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      error: "Request body is too large"
    });
  }

  console.error("Server error:", error.message);

  res.status(500).json({
    error: "Internal server error"
  });
});

async function startServer() {
  try {
    await connectDatabase();

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
}

startServer();