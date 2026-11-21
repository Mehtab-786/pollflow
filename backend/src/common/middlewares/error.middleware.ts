import type { Request, Response, NextFunction } from "express";
import ApiError from "../utils/APIError.utils.js";
import { Prisma } from "../../generated/prisma/client.js";

export function errorHandler(
    err: unknown,
    req: Request,
    res: Response,
    next: NextFunction
) {
    if (res.headersSent) {
        return next(err);
    }

    // 1. Handled Operational Application Errors (ApiError)
    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
    }

    // 2. Prisma Database Errors
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
        switch (err.code) {
            // P2002: Unique constraint violation
            case "P2002": {
                const target = err.meta?.target;
                let message = "A record with this field already exists";

                if (Array.isArray(target)) {
                    if (target.includes("email")) {
                        message = "A user with this email already exists";
                    } else if (
                        target.includes("pollId") &&
                        (target.includes("voterToken") || target.includes("respondentId"))
                    ) {
                        message = "You have already voted on this poll";
                    } else {
                        message = `A record with this ${target.join(", ")} already exists`;
                    }
                } else if (typeof target === "string") {
                    if (target.includes("email")) {
                        message = "A user with this email already exists";
                    } else if (target.includes("pollId")) {
                        message = "You have already voted on this poll";
                    } else {
                        message = `A record with this ${target} already exists`;
                    }
                }

                return res.status(409).json({
                    success: false,
                    message,
                });
            }

            // P2025: Record not found
            case "P2025": {
                const cause =
                    typeof err.meta?.cause === "string"
                        ? err.meta.cause
                        : "Requested record not found";
                return res.status(404).json({
                    success: false,
                    message: cause,
                });
            }

            // P2003: Foreign key constraint failure
            case "P2003": {
                return res.status(400).json({
                    success: false,
                    message: "Invalid reference: related record does not exist",
                });
            }

            // P2014: Relation violation
            case "P2014": {
                return res.status(400).json({
                    success: false,
                    message: "The requested change violates a required relation",
                });
            }

            default: {
                console.error(`[Prisma Database Error ${err.code}]:`, err.message);
                return res.status(400).json({
                    success: false,
                    message: "Database request error",
                });
            }
        }
    }

    // 3. Prisma Query Validation Error
    if (err instanceof Prisma.PrismaClientValidationError) {
        console.error("[Prisma Validation Error]:", err.message);
        return res.status(400).json({
            success: false,
            message: "Invalid data format provided for database operation",
        });
    }

    // 4. Prisma Connection / Initialization Error
    if (err instanceof Prisma.PrismaClientInitializationError) {
        console.error("[Prisma Initialization Error]:", err.message);
        return res.status(503).json({
            success: false,
            message: "Database service is temporarily unavailable",
        });
    }

    // 5. Unhandled / Unexpected Errors
    console.error("[Unhandled Error]:", err);

    return res.status(500).json({
        success: false,
        message: "Internal server error",
    });
}
