import type { SubmitResponsePayload } from "../types/response.types";
import { apiClient } from "./api/axios";


export const submitPollResponse = async (
    pollId: string,
    payload: SubmitResponsePayload,
    responseMode?: string
) => {
    const endpoint =
        responseMode === "AUTHENTICATED"
            ? `/polls/${pollId}/response/auth`
            : `/polls/${pollId}/response`;
    const { data } = await apiClient.post(endpoint, payload);
    return data;
};
