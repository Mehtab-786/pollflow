import Joi from "joi";
import BaseDTO from "../../common/DTO/base.dto.js";

class CreateResponseDTO extends BaseDTO {
    static schema = Joi.object({
        answers: Joi.array()
            .items(
                Joi.object({
                    questionId: Joi.string().trim().uuid().required().messages({
                        "string.empty": "Question ID is required",
                        "string.guid": "Question ID must be a valid UUID",
                        "any.required": "Question ID is required",
                    }),
                    optionId: Joi.string().trim().uuid().optional().allow(null).messages({
                        "string.base": "Option ID must be a string",
                        "string.guid": "Option ID must be a valid UUID",
                    }),
                })
            )
            .min(1)
            .required()
            .messages({
                "array.base": "Answers must be an array",
                "array.min": "At least one answer is required",
                "any.required": "Answers are required",
            }),
    });
}

export { CreateResponseDTO as SubmitResponseDTO };
