import express from "express";
import passengerRoutes from "./routes/passengerRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import accountRoutes from "./routes/accountRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";
import corsMiddleware from "./middleware/corsMiddleware.js";
import { connectDatabase } from "./database/connection.js";

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(corsMiddleware);
app.use(express.json());

app.use("/api/passengers", passengerRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => { res.send("Cloud Airlines backend is running!"); });

app.use(notFound);
app.use(errorHandler);

async function startServer() {
  try {
    await connectDatabase();
    app.listen(PORT, () => { console.log( `Server is running on http://localhost:${PORT}` ); });
  } catch (error) {
    console.error("Failed to start the server:", error.message);
    process.exit(1);
  }
}

startServer();