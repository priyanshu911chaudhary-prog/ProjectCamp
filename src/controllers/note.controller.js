import User from '../models/user.model.js';
import ApiResponse from '../utils/api-response.js';
import asyncHandler from '../utils/async-handler.js';
import ApiError from '../utils/api-errors.js';
import mongoose from 'mongoose';
import { Project } from '../models/project.model.js';
import { Note } from '../models/note.model.js';

const getNotes = asyncHandler(async (req, res, next) => {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) return next(new ApiError(404, 'Project not found'));

    const notes = await Note.find({
        project: new mongoose.Types.ObjectId(projectId)
    }).populate('createdBy', 'username fullname email avatar');

    res.status(200).json(new ApiResponse(true, notes, 'Notes fetched successfully'));
});

const getNoteById = asyncHandler(async (req, res, next) => {
    const { projectId, noteId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) return next(new ApiError(404, 'Project not found'));

    const note = await Note.findOne({ _id: noteId, project: projectId })
        .populate('createdBy', 'username fullname email avatar');

    if (!note) return next(new ApiError(404, 'Note not found'));

    res.status(200).json(new ApiResponse(true, note, 'Note fetched successfully'));
});

const createNote = asyncHandler(async (req, res, next) => {
    const { content } = req.body;
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) return next(new ApiError(404, 'Project not found'));

    const note = await Note.create({
        content,
        project: new mongoose.Types.ObjectId(projectId),
        createdBy: new mongoose.Types.ObjectId(req.user._id)
    });

    res.status(201).json(new ApiResponse(true, note, 'Note created successfully'));
});

const updateNote = asyncHandler(async (req, res, next) => {
    const { content } = req.body;
    const { projectId, noteId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) return next(new ApiError(404, 'Project not found'));

    const note = await Note.findOne({ _id: noteId, project: projectId });
    if (!note) return next(new ApiError(404, 'Note not found'));

    note.content = content;
    await note.save();

    res.status(200).json(new ApiResponse(true, note, 'Note updated successfully'));
});

const deleteNote = asyncHandler(async (req, res, next) => {
    const { projectId, noteId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) return next(new ApiError(404, 'Project not found'));

    const note = await Note.findOne({ _id: noteId, project: projectId });
    if (!note) return next(new ApiError(404, 'Note not found'));

    await note.deleteOne();

    res.status(200).json(new ApiResponse(true, null, 'Note deleted successfully'));
});

export {
    getNotes,
    getNoteById,
    createNote,
    updateNote,
    deleteNote
}
