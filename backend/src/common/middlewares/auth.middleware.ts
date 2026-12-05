import type { Request, Response, NextFunction } from "express";
import ApiError from "../utils/APIError.utils.js";
import { verifyAccessToken } from "../utils/jwt.utils.js";

const authenticateUser = (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    // 1. Extract access token from cookie (web) or Authorization header (Bearer)
    const token =
        req.cookies?.accessToken ||
        (req.headers.authorization?.startsWith("Bearer ")
            ? req.headers.authorization.split(" ")[1]
            : null);

    if (!token) {
        throw new ApiError(401, "Access token is missing");
    }

    // 2. Strictly verify access token; expired/invalid tokens return 401 so Axios triggers /auth/refresh
    try {
        const decoded = verifyAccessToken(token);
        if (decoded && typeof decoded !== "string" && decoded.id) {
            req.userId = decoded.id;
            return next();
        }
    } catch {
        // Access token expired or invalid -> fall through to 401
    }

    throw new ApiError(401, "Invalid or expired access token");
};

export { authenticateUser };
