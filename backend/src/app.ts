import express from "express";
import type { Request, Response, Application } from "express";
import { errorHandler } from "./common/middlewares/error.middleware.js";
import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import authRouter from "./modules/auth/auth.routes.js";
import pollRouter from "./modules/poll/poll.routes.js";
import responseRouter from "./modules/response/response.routes.js";


const app: Application = express();

let CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(helmet());
app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(compression());


// Express inbuilt middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(process.env.COOKIE_SECRET || "askello-secret-key"));


app.use("/api/v1/auth", authRouter);
app.use("/api/v1/polls", pollRouter);
app.use("/api/v1/polls", responseRouter);


// Health check route
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    message: "Server is healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

app.use(errorHandler);

export default app;

