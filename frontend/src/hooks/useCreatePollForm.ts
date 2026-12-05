import { useForm } from "@tanstack/react-form";
import { pollSchema } from "../schema/poll";
import type { POLL } from "../types/poll.types";

export const defaultPollValues: POLL = {
    title: "",
    responseMode: "AUTHENTICATED",
    type: "POLL",
    expiresAt: "",
    questions: [],
};

export const defaultQuestion = {
    question: "",
    type: "MULTIPLE_CHOICE" as const,
    selectionMode: "SINGLE" as const,
    isRequired: false,
    options: ["", "", "", ""],
};

interface UseCreatePollFormOptions {
    onStepChange: (step: number) => void;
    onSubmitPoll: (value: POLL) => Promise<void>;
}

export const useCreatePollForm = ({
    onStepChange,
    onSubmitPoll,
}: UseCreatePollFormOptions) => {
    return useForm({
        defaultValues: defaultPollValues,
        validators: {
            onSubmit: pollSchema,
        },
        onSubmitInvalid: ({ formApi }) => {
            const result = pollSchema.safeParse(formApi.state.values);
            if (!result.success) {
                const hasStep1Errors = result.error.issues.some((issue) =>
                    ["title", "responseMode", "type"].includes(String(issue.path[0]))
                );

                if (hasStep1Errors) {
                    onStepChange(1);
                    return;
                }
            }
            onStepChange(2);
        },
        onSubmit: async ({ value }) => {
            await onSubmitPoll(value);
        },
    });
};
