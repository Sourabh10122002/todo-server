import { Router } from 'express';
import { z } from 'zod';
import { auth } from '../middleware/auth.js';
import { TodoModel } from '../models/Todo.js';
const router = Router();
const createSchema = z.object({
    title: z.string().min(1),
    description: z.string().optional(),
});
const updateSchema = z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    completed: z.boolean().optional(),
});
router.use(auth);
router.get('/', async (req, res, next) => {
    try {
        const userId = req.userId;
        const docs = await TodoModel.find({ user: userId }).sort({ createdAt: -1 }).lean();
        const todos = docs.map((t) => ({
            id: String(t._id),
            title: t.title,
            description: t.description,
            completed: t.completed,
            createdAt: t.createdAt,
        }));
        res.json({ todos });
    }
    catch (err) {
        next(err);
    }
});
router.post('/', async (req, res, next) => {
    try {
        const userId = req.userId;
        const parsed = createSchema.parse(req.body);
        const todo = await TodoModel.create({ ...parsed, user: userId });
        res.status(201).json({
            todo: {
                id: todo.id,
                title: todo.title,
                description: todo.description,
                completed: todo.completed,
                createdAt: todo.createdAt,
            },
        });
    }
    catch (err) {
        next(err);
    }
});
router.put('/:id', async (req, res, next) => {
    try {
        const userId = req.userId;
        const parsed = updateSchema.parse(req.body);
        const todo = await TodoModel.findOneAndUpdate({ _id: req.params.id, user: userId }, parsed, { new: true });
        if (!todo)
            return res.status(404).json({ error: 'Not Found', message: 'Todo not found' });
        res.json({
            todo: {
                id: todo.id,
                title: todo.title,
                description: todo.description,
                completed: todo.completed,
                createdAt: todo.createdAt,
            },
        });
    }
    catch (err) {
        next(err);
    }
});
router.patch('/:id/toggle', async (req, res, next) => {
    try {
        const userId = req.userId;
        const todo = await TodoModel.findOne({ _id: req.params.id, user: userId });
        if (!todo)
            return res.status(404).json({ error: 'Not Found', message: 'Todo not found' });
        todo.completed = !todo.completed;
        await todo.save();
        res.json({
            todo: {
                id: todo.id,
                title: todo.title,
                description: todo.description,
                completed: todo.completed,
                createdAt: todo.createdAt,
            },
        });
    }
    catch (err) {
        next(err);
    }
});
router.delete('/:id', async (req, res, next) => {
    try {
        const userId = req.userId;
        const result = await TodoModel.deleteOne({ _id: req.params.id, user: userId });
        if (result.deletedCount === 0)
            return res.status(404).json({ error: 'Not Found', message: 'Todo not found' });
        res.status(204).send();
    }
    catch (err) {
        next(err);
    }
});
export default router;
