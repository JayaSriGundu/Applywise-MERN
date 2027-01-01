import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import applicationsRouter from "./routes/applications.js";

const app = express();
const port = Number(process.env.PORT) || 5000;
const mongoUri =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  "mongodb://127.0.0.1:27017/job-application-tracker";

app.use(express.json({ limit: "20kb" }));

app.get("/api/health", (_request, response) => {
  response.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.use("/api/applications", (_request, response, next) => {
  if (mongoose.connection.readyState !== 1) {
    return response.status(503).json({
      error: "Database unavailable. Check MONGODB_URI or MONGO_URI and restart the API.",
    });
  }
  next();
});

app.use("/api/applications", applicationsRouter);

app.use((error, _request, response, _next) => {
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return response.status(400).json({ error: error.message });
  }
  if (error instanceof SyntaxError && "body" in error) {
    return response.status(400).json({ error: "Request body must be valid JSON." });
  }
  console.error(error);
  response.status(error.status || 500).json({
    error: error.status ? error.message : "An unexpected server error occurred.",
  });
});

app.listen(port, () => {
  console.log(`API server listening on http://localhost:${port}`);
  mongoose.connect(mongoUri).catch((error) => {
    console.error("Unable to connect to the configured MongoDB database:", error.message);
  });
});
