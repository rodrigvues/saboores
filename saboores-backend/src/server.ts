import dns from "node:dns";

dns.setDefaultResultOrder("ipv4first");

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { env } from "./config/env.js";
import { routes } from "./routes/index.js";
import { startJobs } from "./jobs/index.js";

const app = express();

// Atrás de um proxy/CDN: confia em 1 hop para o cookie Secure e o req.ip real
// (o rate limit depende do req.ip para não punir todos pelo IP do proxy).
app.set("trust proxy", 1);

app.use(helmet());
app.use(
  cors(
    env.corsOrigin.length > 0
      ? { origin: env.corsOrigin, credentials: true }
      : {},
  ),
);
app.use(express.json());
app.use(cookieParser());

app.get("/health", (req, res) => {
  return res.status(200).json({
    status: "ok",
    message: "API running",
  });
});

app.use(routes);

app.listen(env.port, () => {
  console.log(`🚀 Server running on port ${env.port}`);
  startJobs();
});
