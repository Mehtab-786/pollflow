import type { Response } from "express";
import {
    cookieOptions,
    ACCESS_TOKEN_MAX_AGE,
    REFRESH_TOKEN_MAX_AGE,
} from "../constants/constants.js";

const REFRESH_COOKIE_PATH = "/api/v1/auth";

export const setAuthCookies = (
    res: Response,
    accessToken: string,
    refreshToken: string
): void => {
    res.cookie("accessToken", accessToken, {
        ...cookieOptions,
        maxAge: ACCESS_TOKEN_MAX_AGE,
    });
    res.cookie("refreshToken", refreshToken, {
        ...cookieOptions,
        path: REFRESH_COOKIE_PATH,
        maxAge: REFRESH_TOKEN_MAX_AGE,
    });
};

export const clearAuthCookies = (res: Response): void => {
    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", {
        ...cookieOptions,
        path: REFRESH_COOKIE_PATH,
    });
    // Also clear any legacy root-scoped refreshToken cookie
    res.clearCookie("refreshToken", cookieOptions);
};
