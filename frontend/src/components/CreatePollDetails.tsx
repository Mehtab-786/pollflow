import { useState } from "react";
import { Calendar, Clock, Sparkles } from "lucide-react";
import "../styles/createPoll.styles.css";
import type { CreatePollDetailsProps } from "../types/poll.types";

const pad2 = (value: number) => String(value).padStart(2, "0");

const toLocalDateStr = (date: Date) =>
    `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

const toLocalTimeStr = (date: Date) =>
    `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;

const toLocalDateTimeStr = (date: Date) =>
    `${toLocalDateStr(date)}T${toLocalTimeStr(date)}`;

const formatExpiryPreview = (value: string) => {
    if (!value) return "Defaults to 24 hours after creation if left blank";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return "Invalid date or time";
    return `Closes ${parsed.toLocaleString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    })}`;
};

const getErrorText = (error: unknown) => {
    if (typeof error === "string") return error;
    if (error && typeof error === "object" && "message" in error) {
        const msg = (error as { message?: unknown }).message;
        return typeof msg === "string" ? msg : "";
    }
    return "";
};

const EXPIRY_PRESETS = [
    { id: "1h", label: "+1 hour", offsetMs: 60 * 60 * 1000 },
    { id: "24h", label: "+24 hours", offsetMs: 24 * 60 * 60 * 1000 },
    { id: "3d", label: "+3 days", offsetMs: 3 * 24 * 60 * 60 * 1000 },
    { id: "7d", label: "+7 days", offsetMs: 7 * 24 * 60 * 60 * 1000 },
] as const;

export default function CreatePollDetails({
    form,
    onNext,
}: CreatePollDetailsProps) {
    const [minDate] = useState(() => toLocalDateStr(new Date()));
    const [selectedPreset, setSelectedPreset] = useState<string | null>(null);

    const handleNext = () => {
        const title = form.getFieldValue("title");
        const expiresAt = form.getFieldValue("expiresAt");
        let hasErrors = false;

        if (!title || title.trim().length < 5) {
            form.setFieldMeta("title", (meta) => ({
                ...meta,
                isTouched: true,
                errors: ["Title must be at least 5 characters"],
            }));
            hasErrors = true;
        } else {
            form.setFieldMeta("title", (meta) => ({
                ...meta,
                errors: [],
            }));
        }

        if (expiresAt && expiresAt.trim() !== "") {
            const expiryTime = new Date(expiresAt).getTime();
            if (Number.isNaN(expiryTime) || expiryTime <= Date.now()) {
                form.setFieldMeta("expiresAt", (meta) => ({
                    ...meta,
                    isTouched: true,
                    errors: ["Expiration time must be in the future"],
                }));
                hasErrors = true;
            } else {
                form.setFieldMeta("expiresAt", (meta) => ({
                    ...meta,
                    errors: [],
                }));
            }
        }

        if (hasErrors) return;
        onNext();
    };

    return (
        <div className="create-poll-container">
            <div className="create-poll-header">
                <span className="create-poll-step">Step 1 of 2</span>
                <h2 className="create-poll-title">Poll Details</h2>
                <p className="create-poll-subtitle">Configure basic details and access settings for your poll.</p>
            </div>

            <form className="create-poll-form" onSubmit={(e) => { e.preventDefault(); form.handleSubmit(); }}>
                {/* Title */}
                <form.Field
                    name="title"
                    validators={{
                        onChange: ({ value }) =>
                            !value || value.trim().length < 5
                                ? "Title must be at least 5 characters"
                                : undefined,
                    }}
                    children={(field) => (
                        <div className="create-poll-field">
                            <label className="create-poll-label" htmlFor={field.name}>Title</label>

                            <input
                                className="create-poll-input"
                                id={field.name}
                                name={field.name}
                                type="text"
                                placeholder="Enter poll title..."
                                value={field.state.value}
                                onChange={(e) => field.handleChange(e.target.value)}
                            />
                            {field.state.meta.errors.map((error, i) => {
                                const message = getErrorText(error);
                                return message ? (
                                    <div key={i} className="error">
                                        {message}
                                    </div>
                                ) : null;
                            })}
                        </div>
                    )}
                />

                <div className="create-poll-grid">
                    {/* Response Mode */}
                    <form.Field
                        name="responseMode"
                        children={(field) => (
                            <div className="create-poll-field">
                                <label className="create-poll-label" htmlFor={field.name}>Response Mode</label>

                                <select
                                    className="create-poll-select"
                                    id={field.name}
                                    name={field.name}
                                    value={field.state.value}
                                    onChange={(e) =>
                                        field.handleChange(
                                            e.target.value as "ANONYMOUS" | "AUTHENTICATED"
                                        )
                                    }
                                >
                                    <option value="AUTHENTICATED">Authenticated</option>
                                    <option value="ANONYMOUS">Anonymous</option>
                                </select>
                            </div>
                        )}
                    />

                    {/* Type */}
                    <form.Field
                        name="type"
                        children={(field) => (
                            <div className="create-poll-field">
                                <label className="create-poll-label" htmlFor={field.name}>Type</label>

                                <select
                                    className="create-poll-select"
                                    id={field.name}
                                    name={field.name}
                                    value={field.state.value}
                                    onChange={(e) =>
                                        field.handleChange(e.target.value as "POLL" | "QUIZ")
                                    }
                                >
                                    <option value="POLL">Poll</option>
                                    <option disabled value="QUIZ">Quiz</option>
                                </select>
                            </div>
                        )}
                    />
                </div>

                {/* Expires At */}
                <form.Field
                    name="expiresAt"
                    validators={{
                        onChange: ({ value }) => {
                            if (!value || value.trim() === "") return undefined;
                            const parsedTime = new Date(value).getTime();
                            if (Number.isNaN(parsedTime) || parsedTime <= Date.now()) {
                                return "Expiration time must be in the future";
                            }
                            return undefined;
                        },
                    }}
                    children={(field) => {
                        const rawValue = field.state.value ?? "";
                        const [datePart, timePart] = rawValue.includes("T")
                            ? rawValue.split("T")
                            : ["", ""];
                        const hasExpiry = rawValue.trim() !== "";

                        const handleDateChange = (nextDate: string) => {
                            setSelectedPreset(null);
                            if (!nextDate) {
                                field.handleChange("");
                                return;
                            }
                            field.handleChange(`${nextDate}T${timePart || "23:59"}`);
                        };

                        const handleTimeChange = (nextTime: string) => {
                            setSelectedPreset(null);
                            if (!nextTime && !datePart) {
                                field.handleChange("");
                                return;
                            }
                            const resolvedDate = datePart || toLocalDateStr(new Date());
                            field.handleChange(`${resolvedDate}T${nextTime || "23:59"}`);
                        };

                        const handlePresetClick = (presetId: string, offsetMs: number) => {
                            setSelectedPreset(presetId);
                            field.handleChange(toLocalDateTimeStr(new Date(Date.now() + offsetMs)));
                        };

                        return (
                            <div className="create-poll-field">
                                <label className="create-poll-label" htmlFor={`${field.name}-date`}>
                                    <span>Expires At</span>
                                </label>

                                <div className="expiry-picker-card">
                                    <div className="expiry-presets" role="group" aria-label="Quick expiration presets">
                                        {EXPIRY_PRESETS.map((preset) => (
                                            <button
                                                key={preset.id}
                                                type="button"
                                                className={`expiry-preset-chip ${selectedPreset === preset.id ? "is-active" : ""}`}
                                                onClick={() => handlePresetClick(preset.id, preset.offsetMs)}
                                            >
                                                <Sparkles size={12} strokeWidth={2.2} aria-hidden="true" />
                                                <span>{preset.label}</span>
                                            </button>
                                        ))}
                                    </div>

                                    <div className="expiry-datetime-row">
                                        <div className="expiry-input-group">
                                            <label className="expiry-sub-label" htmlFor={`${field.name}-date`}>
                                                Date
                                            </label>
                                            <div className="expiry-input-wrap">
                                                <Calendar size={16} strokeWidth={2} className="expiry-input-icon" aria-hidden="true" />
                                                <input
                                                    id={`${field.name}-date`}
                                                    name={`${field.name}-date`}
                                                    type="date"
                                                    min={minDate}
                                                    className="create-poll-input expiry-native-input"
                                                    value={datePart}
                                                    onChange={(e) => handleDateChange(e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        <div className="expiry-input-group">
                                            <label className="expiry-sub-label" htmlFor={`${field.name}-time`}>
                                                Time
                                            </label>
                                            <div className="expiry-input-wrap">
                                                <Clock size={16} strokeWidth={2} className="expiry-input-icon" aria-hidden="true" />
                                                <input
                                                    id={`${field.name}-time`}
                                                    name={`${field.name}-time`}
                                                    type="time"
                                                    className="create-poll-input expiry-native-input"
                                                    value={timePart}
                                                    onChange={(e) => handleTimeChange(e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <p className={`expiry-preview-text ${hasExpiry ? "is-set" : ""}`}>
                                        {formatExpiryPreview(rawValue)}
                                    </p>
                                </div>

                                {field.state.meta.errors.map((error, i) => {
                                    const message = getErrorText(error);
                                    return message ? (
                                        <div key={i} className="error">
                                            {message}
                                        </div>
                                    ) : null;
                                })}
                            </div>
                        );
                    }}
                />

                {/* Navigation */}
                <div className="create-poll-actions create-poll-actions--end">
                    <button type="button" className="btn-primary" onClick={handleNext}>
                        Next
                    </button>
                </div>
            </form>
        </div>
    );
}
