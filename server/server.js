// server.js: starts the API after loading its security settings and connecting to MongoDB.
import express from "express";
import cors from "cors";
import "./config/env.js";
import cron from "node-cron";
import helmet from "helmet";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import planningRoutes from "./routes/planningRoutes.js";
import accountRoutes from "./routes/accountRoutes.js";
import recurringRoutes from "./routes/recurringRoutes.js";
import { processDueRecurring } from "./controllers/recurringController.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";


export const app = express();
// Port 5011 avoids older local API processes that may still occupy 5001.
const PORT = process.env.PORT || 5011;
const allowedOrigins = new Set(
  [process.env.CLIENT_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174",
    process.env.RENDER_EXTERNAL_URL || ""]
    .join(",")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
);
const serverFolder = path.dirname(fileURLToPath(import.meta.url));
const clientBuildFolder = path.resolve(serverFolder, "../client/dist");

// Helmet adds common browser security headers to API responses.
app.use(helmet());

// Only the local SpendWise client origins may make credentialed browser requests.
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(new Error("Origin is not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "20kb" }));

if (process.env.NODE_ENV !== "production") {
  app.get("/", (req, res) => res.send("SpendWise API is live"));
}
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "SpendWise server is healthy", time: new Date().toISOString() });
});
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api", planningRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/recurring", recurringRoutes);

// In a hosted demo, the same server sends the built React site and API.
if (process.env.NODE_ENV === "production") {
  app.use(express.static(clientBuildFolder));
  app.use((req, res, next) => {
    if (req.path.startsWith("/api/")) return next();
    return res.sendFile(path.join(clientBuildFolder, "index.html"));
  });
}

app.use(notFound);
app.use(errorHandler);

export async function startServer() {
  await connectDB();
  // Every morning, create any transactions whose recurring date has arrived.
  cron.schedule("0 2 * * *", () => processDueRecurring().catch((error) => console.error("Recurring task failed:", error.message)));
  return app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}

// Supertest imports the app without opening a network port; direct node starts it normally.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  startServer().catch((error) => {
    console.error("Could not start SpendWise because the database connection failed.");
    console.error(error.message);
    process.exit(1);
  });
}
