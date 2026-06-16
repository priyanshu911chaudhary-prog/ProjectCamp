import {body} from "express-validator";
import {AvailableUserRoles, AvailableTaskStatus} from "../utils/constants.js";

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

const createProjectValidationRules = () => {
    return [
        body("name")
            .trim()
            .notEmpty()
            .withMessage("Project name is required")
            .isLength({ min: 3, max: 100 })
            .withMessage("Project name must be between 3 and 100 characters"),
        body("description")
            .trim()
            .optional(),
    ];
}

const addMemberToProjectValidationRules = () => {
    return [
        body("email")
            .trim()
            .notEmpty()
            .withMessage("Email is required")
            .isEmail()
            .withMessage("Invalid email format"),
        body("roles")
            .notEmpty()
            .withMessage("At least one role is required")
            .isIn(AvailableUserRoles)
            .withMessage(`Role must be one of the following: ${AvailableUserRoles.join(", ")}`)
    ];
}

const createTaskValidationRules = () => {
    return [
        body("title")
            .trim()
            .notEmpty()
            .withMessage("Task title is required")
            .isLength({ min: 3, max: 150 })
            .withMessage("Task title must be between 3 and 150 characters"),
        body("description")
            .trim()
            .notEmpty()
            .withMessage("Task description is required"),
        body("status")
            .optional()
            .isIn(AvailableTaskStatus)
            .withMessage(`Status must be one of the following: ${AvailableTaskStatus.join(", ")}`),
        body("assignedTo")
            .optional()
            .isMongoId()
            .withMessage("assignedTo must be a valid MongoID"),
    ];
};

const updateTaskValidationRules = () => {
    return [
        body("title")
            .optional()
            .trim()
            .notEmpty()
            .withMessage("Task title cannot be empty if provided")
            .isLength({ min: 3, max: 150 })
            .withMessage("Task title must be between 3 and 150 characters"),
        body("description")
            .optional()
            .trim()
            .notEmpty()
            .withMessage("Task description cannot be empty if provided"),
        body("status")
            .optional()
            .isIn(AvailableTaskStatus)
            .withMessage(`Status must be one of the following: ${AvailableTaskStatus.join(", ")}`),
        body("assignedTo")
            .optional()
            .isMongoId()
            .withMessage("assignedTo must be a valid MongoID"),
    ];
};

const createSubtaskValidationRules = () => {
    return [
        body("title")
            .trim()
            .notEmpty()
            .withMessage("Subtask title is required")
            .isLength({ min: 3, max: 150 })
            .withMessage("Subtask title must be between 3 and 150 characters"),
        body("description")
            .trim()
            .notEmpty()
            .withMessage("Subtask description is required"),
    ];
};

const updateSubtaskValidationRules = () => {
    return [
        body("title")
            .optional()
            .trim()
            .notEmpty()
            .withMessage("Subtask title cannot be empty if provided")
            .isLength({ min: 3, max: 150 })
            .withMessage("Subtask title must be between 3 and 150 characters"),
        body("description")
            .optional()
            .trim()
            .notEmpty()
            .withMessage("Subtask description cannot be empty if provided"),
        body("isCompleted")
            .optional()
            .isBoolean()
            .withMessage("isCompleted must be a boolean value"),
    ];
};

const createNoteValidationRules = () => {
    return [
        body("content")
            .trim()
            .notEmpty()
            .withMessage("Note content is required"),
    ];
};

const updateNoteValidationRules = () => {
    return [
        body("content")
            .trim()
            .notEmpty()
            .withMessage("Note content is required"),
    ];
};

export {
    userRegisterValidationRules,
    userLoginValidationRules,
    createProjectValidationRules,
    addMemberToProjectValidationRules,
    userChangeCurrentPasswordValidationRules,
    userForgotPasswordValidationRules,
    userResetForgotPasswordValidationRules,
    createTaskValidationRules,
    updateTaskValidationRules,
    createSubtaskValidationRules,
    updateSubtaskValidationRules,
    createNoteValidationRules,
    updateNoteValidationRules
}