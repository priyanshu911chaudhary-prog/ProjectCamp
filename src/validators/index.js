import {body} from "express-validator";

const userRegisterValidationRules=()=>{
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email is required")
            .isEmail()
            .withMessage("Invalid email format"),
        body("username")
            .trim()
            .notEmpty()
            .withMessage("Username is required")
            .isLowercase()
            .withMessage("Username must be in lowercase")
            .isLength({min:3, max:30})
            .withMessage("Username must be between 3 and 30 characters"),
        body("password")
            .notEmpty()
            .withMessage("Password is required")
            .isLength({min:6})
            .withMessage("Password must be at least 6 characters long"),
        body("fullName")
            .trim()
            .optional(),
    ]
};

const userLoginValidationRules = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email is required")
            .isEmail()
            .withMessage("Invalid email format"),

        body("password")
            .trim()
            .notEmpty()
            .withMessage("Password is required")
            .isLength({ min: 6 })
            .withMessage("Password must be at least 6 characters long"),
    ];
};

const userChangeCurrentPasswordValidationRules = () => {
    return [
        body("currentPassword")
            .notEmpty()
            .withMessage("Current password is required"),

        body("newPassword")
            .notEmpty()
            .withMessage("New password is required")
            .isLength({ min: 6 })
            .withMessage("New password must be at least 6 characters long"),
    ];
};

const userForgotPasswordValidationRules = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email is required")
            .isEmail()
            .withMessage("Invalid email format"),
    ];
};

const userResetForgotPasswordValidationRules = () => {
    return [
        body("newPassword")
            .notEmpty()
            .withMessage("New password is required")
            .isLength({ min: 6 })
            .withMessage("Password must be at least 6 characters long"),
    ];
};

export {
    userRegisterValidationRules,
    userLoginValidationRules,
    userChangeCurrentPasswordValidationRules,
    userForgotPasswordValidationRules,
    userResetForgotPasswordValidationRules
}