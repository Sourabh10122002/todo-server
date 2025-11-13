import { Router } from 'express';
import { z } from 'zod';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { UserModel } from '../models/User.js';
import { config } from '../config.js';
const router = Router();
const signupSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
});
const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
});
const forgotSchema = z.object({
    email: z.string().email(),
});
const resetSchema = z.object({
    token: z.string().min(10),
    password: z.string().min(6),
});
function signToken(userId) {
    return jwt.sign({ userId }, config.jwtSecret, { expiresIn: '7d' });
}
router.post('/signup', async (req, res, next) => {
    try {
        const parsed = signupSchema.parse(req.body);
        const existing = await UserModel.findOne({ email: parsed.email }).lean();
        if (existing) {
            return res.status(409).json({ error: 'Conflict', message: 'Email already in use' });
        }
        const user = new UserModel(parsed);
        await user.save();
        const token = signToken(user.id);
        res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
    }
    catch (err) {
        next(err);
    }
});
router.post('/login', async (req, res, next) => {
    try {
        const parsed = loginSchema.parse(req.body);
        const user = await UserModel.findOne({ email: parsed.email });
        if (!user)
            return res.status(401).json({ error: 'Unauthorized', message: 'Invalid credentials' });
        const match = await user.comparePassword(parsed.password);
        if (!match)
            return res.status(401).json({ error: 'Unauthorized', message: 'Invalid credentials' });
        const token = signToken(user.id);
        res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
    }
    catch (err) {
        next(err);
    }
});
router.post('/forgot', async (req, res, next) => {
    try {
        const parsed = forgotSchema.parse(req.body);
        const user = await UserModel.findOne({ email: parsed.email });
        if (!user)
            return res.status(200).json({ message: 'If that email exists, a reset was created' });
        const rawToken = crypto.randomBytes(32).toString('hex');
        const hashed = crypto.createHash('sha256').update(rawToken).digest('hex');
        user.resetPasswordToken = hashed;
        user.resetPasswordExpires = new Date(Date.now() + 1000 * 60 * 15);
        await user.save();
        res.json({ resetToken: rawToken, expiresAt: user.resetPasswordExpires });
    }
    catch (err) {
        next(err);
    }
});
router.post('/reset', async (req, res, next) => {
    try {
        const parsed = resetSchema.parse(req.body);
        const hashed = crypto.createHash('sha256').update(parsed.token).digest('hex');
        const user = await UserModel.findOne({
            resetPasswordToken: hashed,
            resetPasswordExpires: { $gt: new Date() },
        });
        if (!user)
            return res.status(400).json({ error: 'Bad Request', message: 'Invalid or expired token' });
        user.password = parsed.password;
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;
        await user.save();
        const token = signToken(user.id);
        res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
    }
    catch (err) {
        next(err);
    }
});
export default router;
