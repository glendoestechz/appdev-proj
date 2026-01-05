console.log("Starting server.js...");
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const inflationRoutes = require("./routes/inflationRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const forecastRoutes = require("./routes/forecastRoutes");

console.log("Dependencies loaded");
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
  res.send("FOODINSIGHTPH Backend is running");
});

// Routes
app.use("/api/inflation", inflationRoutes);

//Upload route
app.use("/api/upload", uploadRoutes);

//Forecast
app.use("/api/forecast", forecastRoutes);

// Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
