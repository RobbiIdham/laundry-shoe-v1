import { env } from "../config/env.js";

export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) {
    console.error("Server Error:", err);
  }

  const message =
    statusCode >= 500 && env.nodeEnv === "production"
      ? "Terjadi kesalahan internal pada server"
      : err.message || "Terjadi kesalahan";

  res.status(statusCode).json({ error: message });
}
