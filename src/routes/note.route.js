import { Router } from "express";
import {
    getNotes,
    getNoteById,
    createNote,
    updateNote,
    deleteNote
} from "../controllers/note.controller.js";

import {
    createNoteValidationRules,
    updateNoteValidationRules
} from "../validators/index.js";

import { validate } from "../middlewares/validator.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validateProjectPermission } from "../middlewares/validateProjectPermission.middleware.js";
import { AvailableUserRoles, UserRolesEnum } from "../utils/constants.js";

const noteRouter = Router();
noteRouter.use(verifyJWT);

noteRouter
    .route("/:projectId")
    .get(validateProjectPermission(AvailableUserRoles), getNotes)
    .post(
        validateProjectPermission([UserRolesEnum.ADMIN]),
        createNoteValidationRules(),
        validate,
        createNote
    );

noteRouter
    .route("/:projectId/n/:noteId")
    .get(validateProjectPermission(AvailableUserRoles), getNoteById)
    .put(
        validateProjectPermission([UserRolesEnum.ADMIN]),
        updateNoteValidationRules(),
        validate,
        updateNote
    )
    .delete(validateProjectPermission([UserRolesEnum.ADMIN]), deleteNote);

export default noteRouter;
