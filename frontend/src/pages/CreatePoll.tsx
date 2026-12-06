import type { AxiosError } from 'axios';
import type { POLL } from '../types/poll.types';
import CreatePollDetails from '../components/CreatePollDetails';
import { useState } from 'react';
import CreateQuestions from '../components/CreateQuestions';
import { createPoll } from '../services/poll.service';
import { useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useCreatePollForm } from '../hooks/useCreatePollForm';


export default function CreatePoll() {

    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const form = useCreatePollForm({
        onStepChange: setStep,
        onSubmitPoll: async (value) => {
            const finalExpiresAt =
                value.expiresAt && value.expiresAt.trim() !== ""
                    ? new Date(value.expiresAt).toISOString()
                    : undefined;

            const payload: POLL = {
                ...value,
                expiresAt: finalExpiresAt,
            };

            setIsLoading(true);
            setServerError(null);

            try {
                const response = await createPoll(payload);
                if (response?.success) {
                    queryClient.invalidateQueries({ queryKey: ["my-polls"] });
                    navigate({ to: "/dashboard" });
                } else {
                    setServerError(response?.message || "Failed to create poll");
                }
            } catch (error) {
                console.error("Failed to create poll:", error);
                const axiosErr = error as AxiosError<{ message?: string }>;
                const message =
                    axiosErr?.response?.data?.message ||
                    axiosErr?.message ||
                    "Failed to create poll. Please try again.";
                setServerError(message);
            } finally {
                setIsLoading(false);
            }
        },
    });

    return (
        <div>
            {serverError && (
                <div className="create-poll-server-error" role="alert">
                    {serverError}
                </div>
            )}

            {isLoading && (
                <div className="create-poll-loading-overlay" role="status" aria-live="polite">
                    <div className="create-poll-loading-spinner" />
                    <span>Creating your poll...</span>
                </div>
            )}

            {step === 1 && (
                <CreatePollDetails
                    form={form}
                    onNext={() => setStep(2)}
                />
            )}

            {step === 2 && (
                <CreateQuestions
                    form={form}
                    onBack={() => setStep(1)}
                />
            )}
        </div>
    );
}

