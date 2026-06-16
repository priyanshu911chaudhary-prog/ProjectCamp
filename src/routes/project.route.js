import { Router } from "express";
import {
   getProjects,
   getProjectById,
   createProject,
   updateProject,
   deleteProject,
   addProjectMember,
   getProjectMember,
   updateProjectMemberRole,
   removeProjectMember,
} from "../controllers/project.controller.js";

import {
   createProjectValidationRules,
   addMemberToProjectValidationRules,
} from "../validators/index.js";

import { validate } from "../middlewares/validator.middleware.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { validateProjectPermission } from "../middlewares/validateProjectPermission.middleware.js";
import { AvailableUserRoles,UserRolesEnum } from "../utils/constants.js";

const ProjectRouter = Router();
ProjectRouter.use(verifyJWT);

ProjectRouter
    .route("/")
    .get(getProjects)
    .post(createProjectValidationRules(), validate, createProject);

ProjectRouter
    .route("/:projectId")
    .get(validateProjectPermission(AvailableUserRoles), getProjectById)
    .put(validateProjectPermission([UserRolesEnum.ADMIN]),createProjectValidationRules(), validate, updateProject)
    .delete(validateProjectPermission([UserRolesEnum.ADMIN]), deleteProject);

ProjectRouter
    .route("/:projectId/members")
    .get(getProjectMember)
    .post(validateProjectPermission([UserRolesEnum.ADMIN]), addMemberToProjectValidationRules(), validate, addProjectMember);

ProjectRouter
    .route("/:projectId/members/:memberId")
    .put(validateProjectPermission([UserRolesEnum.ADMIN]), updateProjectMemberRole)
    .delete(validateProjectPermission([UserRolesEnum.ADMIN]), removeProjectMember);
export default ProjectRouter;
