import Joi from "joi";
import BaseDTO from "../../common/DTO/base.dto.js";

const emailSchema = Joi.string().trim().lowercase().email().required().messages({
    "string.empty": "Email is required",
    "string.email": "Please provide a valid email",
    "any.required": "Email is required",
});

const passwordSchema = Joi.string()
    .min(6)
    .max(99)
    .pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)
    .required()
    .messages({
        "string.empty": "Password is required",
        "string.min": "Password must contain at least 6 characters",
        "string.max": "Password must not exceed 99 characters",
        "string.pattern.base": "Password must contain at least one letter and one number",
        "any.required": "Password is required",
    });

class LoginDTO extends BaseDTO {
    static schema = Joi.object({
        email: emailSchema,
        password: passwordSchema,
    });
}

class RegisterDTO extends BaseDTO {
    static schema = Joi.object({
        username: Joi.string().trim().lowercase().min(3).max(30).required().messages({
            "string.empty": "Username is required",
            "string.min": "Username must contain at least 3 characters",
            "string.max": "Username must not exceed 30 characters",
            "any.required": "Username is required",
        }),
        email: emailSchema,
        password: passwordSchema,
    });
}

export { RegisterDTO, LoginDTO };
