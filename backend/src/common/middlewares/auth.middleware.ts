import type { Request, Response, NextFunction } from "express";
import ApiError from "../utils/APIError.utils.js";
import { verifyAccessToken } from "../utils/jwt.utils.js";
import * as authService from "../../modules/auth/auth.service.js";
import { setAuthCookies } from "../utils/cookie.utils.js";

const authenticateUser = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    // 1. Extract token from cookie (web) or Authorization header (Bearer)
    const token =
        req.cookies?.accessToken ||
        (req.headers.authorization?.startsWith("Bearer ")
            ? req.headers.authorization.split(" ")[1]
            : null);

    // 2. If access token is present, attempt verification
    if (token) {
        try {
            const decoded: any = verifyAccessToken(token);
            if (decoded && typeof decoded !== "string" && decoded.id) {
                req.userId = decoded.id;
                return next();
            }
        } catch {
            // Access token expired or invalid -> fall through to refresh token
        }
    }

    // 3. If access token is missing or expired, attempt transparent refresh using refreshToken cookie
    const refreshToken = req.cookies?.refreshToken;
    if (refreshToken) {
        try {
            const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
                await authService.refresh(refreshToken);

            // Set rotated fresh cookies on response
            setAuthCookies(res, newAccessToken, newRefreshToken);

            // Attach authenticated user to request
            const decoded: any = verifyAccessToken(newAccessToken);
            if (decoded && typeof decoded !== "string" && decoded.id) {
                req.userId = decoded.id;
                return next();
            }
        } catch {
            // Refresh token is also invalid or expired
        }
    }

    // 4. Both tokens failed -> reject with 401
    throw new ApiError(401, "Session expired, please log in again");
};

export { authenticateUser };
