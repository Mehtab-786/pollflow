import ApiError from "./APIError.utils.js";

const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Validates that a poll route parameter is a non-empty UUID string and returns it trimmed.
 */
export const validatePollIdParam = (pollId: unknown): string => {
    if (!pollId || typeof pollId !== "string" || pollId.trim() === "") {
        throw new ApiError(400, "Poll ID is required");
    }

    const trimmed = pollId.trim();
    if (!UUID_REGEX.test(trimmed)) {
        throw new ApiError(400, "Invalid poll ID format");
    }

    return trimmed;
};
