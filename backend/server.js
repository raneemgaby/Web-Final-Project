import express from "express";

import passengerRoutes from "./routes/passengerRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";

import { errorHandler, notFound } from "./middleware/errorMiddleware.js";
import corsMiddleware from "./middleware/corsMiddleware.js";

import accountRoutes from "./routes/accountRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const app=express(); //create the web framework app
const PORT=3000; //define the server's port
app.use(corsMiddleware);
app.use(express.json()); //JSON middleware to allow express to parse the incoming JSON request bodies

app.use("/api/passengers", passengerRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/auth", authRoutes);

app.get("/",(req,res)=>{ //handling http endpoints
    res.send("Cloud Airlines backend is running!");
});

app.use(notFound);
app.use(errorHandler);

app.listen(PORT,()=>{ //start the http server
    console.log(`Server is running on http://localhost:${PORT}`);
});