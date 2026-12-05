import type { Request, Response } from "express";
import crypto from "node:crypto";
import { sendResponse } from "../../common/utils/APIResponse.utils.js";
import ApiError from "../../common/utils/APIError.utils.js";
import { cookieOptions } from "../../common/constants/contant.js";
import * as responseService from "./response.service.js";

const submitResponse = async (req: Request, res: Response) => {
    const pollId = req.params.pollId;
    const userId = req.userId ?? null;
    const { answers } = req.body;

    if (!pollId || typeof pollId !== "string") {
        throw new ApiError(400, "Poll ID is required");
    }

    if (!answers || !Array.isArray(answers) || answers.length === 0) {
        throw new ApiError(400, "At least one answer is required");
    }

    // Extract or prepare signed voterToken for one-user-one-vote deduplication across all polls
    let voterToken = req.signedCookies?.voter_token as string | undefined;
    const isNewVoterToken = !voterToken;

    if (!voterToken) {
        voterToken = crypto.randomUUID();
    }

    const result = await responseService.submitPollResponse({
        pollId,
        userId,
        voterToken,
        answers,
    });

    if (isNewVoterToken) {
        res.cookie("voter_token", voterToken, {
            ...cookieOptions,
            signed: true,
            maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
        });
    }

    return sendResponse(res, 201, "Response submitted successfully", {
        response: result,
    });
};

export { submitResponse };
