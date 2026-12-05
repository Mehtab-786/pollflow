import { Router } from "express";
import { submitResponse } from "./response.controller.js";
import validate from "../../common/middlewares/validate.middlewares.js";
import { SubmitResponseDTO } from "./response.dto.js";
import { authenticateUser } from "../../common/middlewares/auth.middleware.js";
import { voteRateLimiter } from "../../common/middlewares/rateLimiter.middleware.js";

const router = Router();

// Submit response to an ANONYMOUS poll (Public: guests & logged-in users)
router.post(
    "/:pollId/response",
    voteRateLimiter,
    validate(SubmitResponseDTO),
    submitResponse
);

// Submit response to an AUTHENTICATED poll (Protected: logged-in users only)
router.post(
    "/:pollId/response/auth",
    voteRateLimiter,
    authenticateUser,
    validate(SubmitResponseDTO),
    submitResponse
);

export default router;
