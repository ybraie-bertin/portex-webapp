import "dotenv/config";
import express from "express";
import http from "http";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import setupSocketIO from "./server/config/socket.js";
import { createRedisClient } from "./server/config/redis.js";
import logger from "./server/utils/logger.utils.js";
import appRoutes from "./server/routes/routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

app.use(express.static(path.join(__dirname, "client")));
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use("/api", appRoutes);

setupSocketIO(server, app, createRedisClient);

app.use((req, _res, next) => {
  console.log(`[TOP] ${req.method} ${req.originalUrl}`);
  next();
});

app.get("/{*splat}", (_req, res) => {
  res.sendFile(path.join(__dirname, "client", "index.html"));
});

const PORT = Number(process.env.PORT || 3099);
server.listen(PORT, () => {
  logger.superLog(`Server running on port ${PORT}`);
});

export { server };
