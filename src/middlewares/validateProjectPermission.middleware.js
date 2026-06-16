import User from '../models/user.model.js';
import ApiResponse from '../utils/api-response.js';
import asyncHandler from '../utils/async-handler.js';
import ApiError from '../utils/api-errors.js';
import { ProjectMember } from '../models/projectmember.model.js';

export const validateProjectPermission = (roles=[]) => {
    return asyncHandler(async (req,res,next) => {
        const {projectId} = req.params;

        if(!projectId){
            return next(new ApiError(400,'Project ID is required'));
        }

        const membership = await ProjectMember.findOne({
            project:new mongoose.Types.ObjectId(projectId),
            user:new mongoose.Types.ObjectId(req.user._id)
        });

        if(!membership){
            return next(new ApiError(403,'You do not have access to this project'));
        }

        const givenRoles=membership?.roles

        req.user.role=givenRoles

        if(!roles.includes(givenRoles)){
            return next(new ApiError(403,'You do not have the required role to access this resource'));
        }

        next();

    })
}