import User from '../models/user.model.js';
import ApiResponse from '../utils/api-response.js';
import asyncHandler from '../utils/async-handler.js';
import ApiError from '../utils/api-errors.js';
import { UserRolesEnum, AvailableUserRoles } from '../utils/constants.js';

import mongoose from 'mongoose';

import { Project } from '../models/project.model.js';
import { Task } from '../models/task.model.js';
import { Subtask } from '../models/subtask.model.js';
import { Note } from '../models/note.model.js';

const getTasks = asyncHandler(async (req, res, next) => {
    const {projectId} = req.params;
    
    const project = await Project.findById(projectId);

    if(!project){
        return next(new ApiError(404,'Project not found'));
    }

    const tasks = await Task.find({
        project: new mongoose.Types.ObjectId(projectId)
    }).populate('assignedTo','avatar username fullname email');

    res.status(200).json(new ApiResponse(true, tasks, 'Tasks fetched successfully'));

});

const getTaskById = asyncHandler(async (req, res, next) => {
    const { projectId, taskId } = req.params;

    const project = await Project.findById(projectId);

    if (!project) {
        return next(new ApiError(404, 'Project not found'));
    }

    const task = await Task.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(taskId),
            },
        },
        {
            $lookup: {
                from: 'users',
                localField: 'assignedTo',
                foreignField: '_id',
                as: 'assignedTo',
                pipeline: [
                    {
                        $project: {        // ← was missing $project
                            _id: 1,
                            username: 1,
                            fullname: 1,
                            email: 1,
                            avatar: 1,
                        },
                    },
                ],
            },
        },
        {
            $lookup: {
                from: 'subtasks',
                localField: '_id',
                foreignField: 'task',
                as: 'subtasks',
                pipeline: [
                    {
                        $lookup: {
                            from: 'users',
                            localField: 'createdBy',
                            foreignField: '_id',
                            as: 'createdBy',
                            pipeline: [
                                {
                                    $project: {
                                        _id: 1,
                                        username: 1,
                                        fullname: 1,
                                        email: 1,
                                        avatar: 1,
                                    },
                                },
                            ],
                        },
                    },
                    {
                        $addFields: {
                            createdBy: {
                                $arrayElemAt: ['$createdBy', 0],
                            },
                        },
                    },
                ],
            },
        },
        {
            $addFields: {
                assignedTo: {
                    $arrayElemAt: ['$assignedTo', 0],
                },
            },
        }
    ]);

    if(!task || task.length === 0){
        return next(new ApiError(404,'Task not found'));
    }
    res.status(200).json(new ApiResponse(true, task, 'Task fetched successfully'));
});

const createTask = asyncHandler(async (req, res, next) => {
    const {title, description, status, assignedTo}=req.body;
    const {projectId}=req.params;

    const project=await Project.findById(projectId);

    if(!project){
        return next(new ApiError(404,'Project not found'));
    }

    const files = req.files || [];

    const attachments = files.map((file) => {
        return{
            url: `${process.env.SERVER_URL}/images/${file.originalname}`,
            mimetype: file.mimetype,
            size: file.size
        }
    });

    const task = await Task.create({
        title,
        description,
        status,
        project:new mongoose.Types.ObjectId(project._id),
        assignedTo: assignedTo ? new mongoose.Types.ObjectId(assignedTo) : undefined,
        assignedBy: new mongoose.Types.ObjectId(req.user._id),
        attachments
    });

    await task.save();

    res.status(201).json(new ApiResponse(true, task,'Task created successfully'));
    
});
const updateTask = asyncHandler(async (req, res, next) => {
    const { title, description, status, assignedTo } = req.body;
    const { projectId, taskId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) return next(new ApiError(404, 'Project not found'));

    const task = await Task.findOne({ _id: taskId, project: projectId });
    if (!task) return next(new ApiError(404, 'Task not found'));

    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;
    if (assignedTo !== undefined) {
        task.assignedTo = assignedTo ? new mongoose.Types.ObjectId(assignedTo) : undefined;
    }

    const files = req.files || [];
    if (files.length > 0) {
        const newAttachments = files.map((file) => ({
            url: `${process.env.SERVER_URL}/images/${file.originalname}`,
            mimetype: file.mimetype,
            size: file.size
        }));
        task.attachments = [...task.attachments, ...newAttachments];
    }

    await task.save();
    res.status(200).json(new ApiResponse(true, task, 'Task updated successfully'));
});
const deleteTask = asyncHandler(async (req, res, next) => {
    const { projectId, taskId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) return next(new ApiError(404, 'Project not found'));

    const task = await Task.findOne({ _id: taskId, project: projectId });
    if (!task) return next(new ApiError(404, 'Task not found'));

    const session = await mongoose.startSession();
    try {
        session.startTransaction();
        await Subtask.deleteMany({ task: taskId }, { session });
        await task.deleteOne({ session });
        await session.commitTransaction();
        res.status(200).json(new ApiResponse(true, null, 'Task deleted successfully'));
    } catch (error) {
        await session.abortTransaction();
        throw error;
    } finally {
        await session.endSession();
    }
});
const createSubtask = asyncHandler(async (req, res, next) => {
    const { title, description } = req.body;
    const { projectId, taskId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) return next(new ApiError(404, 'Project not found'));

    const task = await Task.findOne({ _id: taskId, project: projectId });
    if (!task) return next(new ApiError(404, 'Task not found'));

    const subtask = await Subtask.create({
        title,
        description,
        task: new mongoose.Types.ObjectId(taskId),
        createdBy: new mongoose.Types.ObjectId(req.user._id)
    });

    res.status(201).json(new ApiResponse(true, subtask, 'Subtask created successfully'));
});
const updateSubtask = asyncHandler(async (req, res, next) => {
    const { title, description, isCompleted } = req.body;
    const { projectId, subTaskId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) return next(new ApiError(404, 'Project not found'));

    const subtask = await Subtask.findById(subTaskId).populate('task');
    if (!subtask || subtask.task.project.toString() !== projectId) {
        return next(new ApiError(404, 'Subtask not found'));
    }

    if (title) subtask.title = title;
    if (description) subtask.description = description;
    if (isCompleted !== undefined) subtask.isCompleted = isCompleted;

    await subtask.save();
    res.status(200).json(new ApiResponse(true, subtask, 'Subtask updated successfully'));
});
const deleteSubtask = asyncHandler(async (req, res, next) => {
    const { projectId, subTaskId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) return next(new ApiError(404, 'Project not found'));

    const subtask = await Subtask.findById(subTaskId).populate('task');
    if (!subtask || subtask.task.project.toString() !== projectId) {
        return next(new ApiError(404, 'Subtask not found'));
    }

    await subtask.deleteOne();
    res.status(200).json(new ApiResponse(true, null, 'Subtask deleted successfully'));
});

export {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask,
    createSubtask,
    updateSubtask,
    deleteSubtask
}
