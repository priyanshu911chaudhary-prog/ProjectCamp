import User from '../models/user.model.js';
import ApiResponse from '../utils/api-response.js';
import asyncHandler from '../utils/async-handler.js';
import ApiError from '../utils/api-errors.js';
import { UserRolesEnum, AvailableUserRoles } from '../utils/constants.js';

import mongoose from 'mongoose';

import { Project } from '../models/project.model.js';
import { ProjectMember } from '../models/projectmember.model.js';
import { Task } from '../models/task.model.js';
import { Subtask } from '../models/subtask.model.js';
import { Note } from '../models/note.model.js';

const getProjects = asyncHandler(async (req, res) => {
    const projects = await ProjectMember.aggregate([
        {
            $match: {
                user: new mongoose.Types.ObjectId(req.user._id),
            },
        },
        {
            $lookup: {
                from: 'projects',
                localField: 'project',
                foreignField: '_id',
                as: 'projectInfo',
                pipeline: [
                    {
                        $lookup: {
                            from: 'projectmembers',
                            localField: '_id',
                            foreignField: 'project',
                            as: 'projectMembersInfo',
                        },
                    },
                    {
                        $addFields: {
                            members: {
                                $size: '$projectMembersInfo',
                            },
                        },
                    },
                ],
            },
        },
        {
            $unwind: '$projectInfo',
        },
        {
            $project: {
                _id: 0,
                role: 1,
                project: {
                    _id: '$projectInfo._id',
                    name: '$projectInfo.name',
                    description: '$projectInfo.description',
                    members: '$projectInfo.members',
                    createdAt: '$projectInfo.createdAt',
                    createdBy: '$projectInfo.createdBy',
                },
            },
        },
    ]);

    return res.status(200).json(
        new ApiResponse(200, projects, 'Projects fetched successfully')
    );
});

const getProjectById = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    const project = await Project.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(projectId),
            },
        },
        {
            $lookup: {
                from: 'projectmembers',
                localField: '_id',
                foreignField: 'project',
                as: 'members',
            },
        },
        {
            $addFields: {
                totalMembers: {
                    $size: '$members',
                },
            },
        },
        {
            $project: {
                name: 1,
                description: 1,
                createdBy: 1,
                createdAt: 1,
                updatedAt: 1,
                totalMembers: 1,
            },
        },
    ]);

    if (!project.length) {
        throw new ApiError(404, 'Project not found');
    }

    return res.status(200).json(
        new ApiResponse(200, project[0], 'Project fetched successfully')
    );
});

const createProject = asyncHandler(async (req, res) => {
    const { name, description } = req.body;

    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        const [project] = await Project.create(
            [
                {
                    name,
                    description,
                    createdBy: req.user._id,
                },
            ],
            { session }
        );

        await ProjectMember.create(
            [
                {
                    project: project._id,
                    user: req.user._id,
                    role: UserRolesEnum.ADMIN,
                },
            ],
            { session }
        );

        await session.commitTransaction();

        return res.status(201).json(
            new ApiResponse(201, project, 'Project created successfully')
        );
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        await session.endSession();
    }
});

const updateProject = asyncHandler(async (req, res) => {
    const { name, description } = req.body;
    const { projectId } = req.params;

    const updateFields = {};

    if (name !== undefined) {
        updateFields.name = name;
    }

    if (description !== undefined) {
        updateFields.description = description;
    }

    const project = await Project.findByIdAndUpdate(
        projectId,
        updateFields,
        {
            new: true,
            runValidators: true,
        }
    );

    if (!project) {
        throw new ApiError(404, 'Project not found');
    }

    return res.status(200).json(
        new ApiResponse(200, project, 'Project updated successfully')
    );
});

const deleteProject = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        const project = await Project.findById(projectId).session(session);

        if (!project) {
            throw new ApiError(404, 'Project not found');
        }

        const tasks = await Task.find(
            { project: projectId },
            { _id: 1 }
        ).session(session);

        const taskIds = tasks.map((task) => task._id);

        if (taskIds.length > 0) {
            await Subtask.deleteMany(
                { task: { $in: taskIds } },
                { session }
            );
        }

        await Task.deleteMany({ project: projectId }, { session });

        await Note.deleteMany({ project: projectId }, { session });

        await ProjectMember.deleteMany({ project: projectId }, { session });

        await project.deleteOne({ session });

        await session.commitTransaction();

        return res.status(200).json(
            new ApiResponse(
                200,
                null,
                'Project and all related data deleted successfully'
            )
        );
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        await session.endSession();
    }
});

const addProjectMember = asyncHandler(async (req, res) => {
    const { email, role } = req.body;
    const { projectId } = req.params;

    const user = await User.findOne({ email });

    if (!user) {
        throw new ApiError(404, 'User not found');
    }

    const existingMember = await ProjectMember.findOne({
        project: projectId,
        user: user._id,
    });

    if (existingMember) {
        throw new ApiError(409, 'User is already a member of this project');
    }

    const member = await ProjectMember.create({
        project: projectId,
        user: user._id,
        role: role || UserRolesEnum.MEMBER,
    });

    return res.status(201).json(
        new ApiResponse(201, member, 'Project member added successfully')
    );
});

const getProjectMember = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    const members = await ProjectMember.aggregate([
        {
            $match: {
                project: new mongoose.Types.ObjectId(projectId),
            },
        },
        {
            $lookup: {
                from: 'users',
                localField: 'user',
                foreignField: '_id',
                as: 'userInfo',
                pipeline: [
                    {
                        $project: {
                            _id: 1,
                            username: 1,
                            email: 1,
                            fullName: 1,
                            avatar: 1,
                        },
                    },
                ],
            },
        },
        {
            $unwind: '$userInfo',
        },
        {
            $project: {
                _id: 1,
                role: 1,
                joinedAt: '$createdAt',
                user: '$userInfo',
            },
        },
        {
            $sort: {
                joinedAt: -1,
            },
        },
    ]);

    return res.status(200).json(
        new ApiResponse(200, members, 'Project members fetched successfully')
    );
});

const updateProjectMemberRole = asyncHandler(async (req, res) => {
    const { projectId, memberId } = req.params;
    const { role } = req.body;

    if (!AvailableUserRoles.includes(role)) {
        throw new ApiError(400, 'Invalid role');
    }

    const memberToUpdate = await ProjectMember.findOne({
        _id: memberId,
        project: projectId,
    });

    if (!memberToUpdate) {
        throw new ApiError(404, 'Project member not found');
    }

    memberToUpdate.role = role;

    await memberToUpdate.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            memberToUpdate,
            'Project member role updated successfully'
        )
    );
});

const removeProjectMember = asyncHandler(async (req, res) => {
    const { projectId, memberId } = req.params;

    const memberToRemove = await ProjectMember.findOne({
        _id: memberId,
        project: projectId,
    });

    if (!memberToRemove) {
        throw new ApiError(404, 'Project member not found');
    }

    await memberToRemove.deleteOne();

    return res.status(200).json(
        new ApiResponse(200, null, 'Project member removed successfully')
    );
});

export {
    getProjects,
    getProjectById,
    createProject,
    updateProject,
    deleteProject,
    addProjectMember,
    getProjectMember,
    updateProjectMemberRole,
    removeProjectMember,
};