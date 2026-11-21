import Joi from "joi";
import BaseDTO from "../../common/DTO/base.dto.js";

const questionItemSchema = Joi.object({
    question: Joi.string().trim().min(1).max(255).optional(),
    text: Joi.string().trim().min(1).max(255).optional(),

    type: Joi.string()
        .valid("TEXT", "MULTIPLE_CHOICE")
        .default("MULTIPLE_CHOICE"),

    selectionMode: Joi.string()
        .valid("SINGLE", "MULTIPLE")
        .default("SINGLE"),

    isRequired: Joi.boolean().default(false),

    options: Joi.when("type", {
        is: "MULTIPLE_CHOICE",
        then: Joi.array()
            .items(
                Joi.alternatives().try(
                    Joi.string().trim().min(1).max(255).required(),
                    Joi.object({
                        text: Joi.string().trim().min(1).max(255).required(),
                    })
                )
            )
            .length(4)
            .required()
            .messages({
                "array.base": "Options must be an array",
                "array.length": "Multiple choice questions must contain exactly 4 options",
                "any.required": "Options are required for multiple choice questions",
            }),
        otherwise: Joi.array().optional().default([]),
    }),
})
    .xor("question", "text")
    .messages({
        "object.missing": "Each question must contain a prompt text (question or text)",
        "object.xor": "Provide either 'question' or 'text', not both",
    });

class CreatePollDTO extends BaseDTO {
    static schema = Joi.object({
        title: Joi.string().trim().min(5).max(255).required().messages({
            "string.empty": "Title is required",
            "string.min": "Title must contain at least 5 characters",
            "string.max": "Title must not exceed 255 characters",
            "any.required": "Title is required",
        }),
        responseMode: Joi.string()
            .valid("AUTHENTICATED", "ANONYMOUS")
            .default("ANONYMOUS")
            .messages({
                "string.empty": "Response mode is required",
                "any.only": "Response mode must be either AUTHENTICATED or ANONYMOUS",
                "any.required": "Response mode is required",
            }),
        expiresAt: Joi.date()
            .iso()
            .greater("now")
            .allow(null)
            .default(() => new Date(Date.now() + 24 * 60 * 60 * 1000))
            .messages({
                "date.base": "Expiration date must be a valid date",
                "date.format": "Expiration date must be a valid ISO format",
                "date.greater": "Expiration date must be in the future",
            }),
        type: Joi.string()
            .valid("POLL", "QUIZ")
            .default("POLL")
            .messages({
                "string.empty": "Poll type is required",
                "any.only": "Poll type must be either POLL or QUIZ",
                "any.required": "Poll type is required",
            }),
        questions: Joi.array()
            .items(questionItemSchema)
            .min(1)
            .required()
            .messages({
                "array.base": "Questions must be an array",
                "array.min": "At least one question is required",
                "any.required": "Questions are required",
            }),
    });
}

export { CreatePollDTO };
