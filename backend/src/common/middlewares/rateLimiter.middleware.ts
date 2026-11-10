import rateLimit from "express-rate-limit";
import type { Request, Response } from "express";

/**
 * Rate limiter for poll ballot submissions.
 * Allows at most 10 vote submissions per minute per IP address.
 */
export const voteRateLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    limit: 10, // Max 10 requests per windowMs
    standardHeaders: "draft-8", // Returns standard `RateLimit-*` headers
    legacyHeaders: false, // Disables `X-RateLimit-*` headers
    handler: (_req: Request, res: Response) => {
        return res.status(429).json({
            success: false,
            message: "Too many voting attempts from this IP. Please try again after a minute.",
        });
    },
});
