import { Router } from "express";
import {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    createSubtask,
    updateSubtask,
    deleteSubtask
} from "../controllers/task.controller.js";

import {
    createTaskValidationRules,
    updateTaskValidationRules,
    createSubtaskValidationRules,
    updateSubtaskValidationRules
} from "../validators/index.js";

import { validate } from "../middlewares/validator.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validateProjectPermission } from "../middlewares/validateProjectPermission.middleware.js";
import { AvailableUserRoles, UserRolesEnum } from "../utils/constants.js";
import { upload } from "../middlewares/multer.middleware.js";

const taskRouter = Router();
taskRouter.use(verifyJWT);

taskRouter
    .route("/:projectId")
    .get(validateProjectPermission(AvailableUserRoles), getTasks)
    .post(
        validateProjectPermission([UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN]),
        upload.array("attachments", 5),
        createTaskValidationRules(),
        validate,
        createTask
    );

taskRouter
    .route("/:projectId/t/:taskId")
    .get(validateProjectPermission(AvailableUserRoles), getTaskById)
    .put(
        validateProjectPermission([UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN]),
        upload.array("attachments", 5),
        updateTaskValidationRules(),
        validate,
        updateTask
    )
    .delete(validateProjectPermission([UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN]), deleteTask);

taskRouter
    .route("/:projectId/t/:taskId/subtasks")
    .post(
        validateProjectPermission([UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN]),
        createSubtaskValidationRules(),
        validate,
        createSubtask
    );

taskRouter
    .route("/:projectId/st/:subTaskId")
    .put(
        validateProjectPermission(AvailableUserRoles),
        updateSubtaskValidationRules(),
        validate,
        updateSubtask
    )
    .delete(
        validateProjectPermission([UserRolesEnum.ADMIN, UserRolesEnum.PROJECT_ADMIN]),
        deleteSubtask
    );

export default taskRouter;
