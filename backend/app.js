import { config } from "dotenv";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import fileUpload from "express-fileupload";

import { connection } from "./database/connection.js";
import { errorMiddleware } from "./middlewares/error.js";

import userRouter from "./router/userRoutes.js";
import auctionItemRouter from "./router/auctionItemRoutes.js";
import bidRouter from "./router/bidRoutes.js";
import commissionRouter from "./router/commissionRouter.js";
import superAdminRouter from "./router/superAdminRoutes.js";

import { endedAuctionCron } from "./automation/endedAuctionCron.js";
import { verifyCommissionCron } from "./automation/verifyCommissionCron.js";

// Load environment variables (works locally; Railway injects env vars directly)
config({ path: "./config/config.env" });

const app = express();

// ─── CORS ────────────────────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:5173",
  "http://localhost:5174",
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (e.g. Postman, curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("CORS blocked for origin: " + origin), false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ─── MIDDLEWARES ──────────────────────────────────────────────────────────────
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload({ useTempFiles: false }));

// ─── HEALTH / ROOT ────────────────────────────────────────────────────────────
app.get("/", (_req, res) => res.send("Auction API is running 🚀"));
app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));

// ─── API ROUTES ───────────────────────────────────────────────────────────────
app.use("/api/v1/user", userRouter);
app.use("/api/v1/auctionitem", auctionItemRouter);
app.use("/api/v1/bid", bidRouter);
app.use("/api/v1/commission", commissionRouter);
app.use("/api/v1/superadmin", superAdminRouter);

// ─── CRON JOBS ────────────────────────────────────────────────────────────────
endedAuctionCron();
verifyCommissionCron();

// ─── DATABASE ─────────────────────────────────────────────────────────────────
connection();

// ─── ERROR HANDLER ────────────────────────────────────────────────────────────
app.use(errorMiddleware);

// ─── 404 CATCH-ALL ────────────────────────────────────────────────────────────
app.all("*", (req, res) => {
  res.status(404).json({ success: false, message: "Not Found - " + req.originalUrl });
});

export default app;
