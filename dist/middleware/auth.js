import jwt from 'jsonwebtoken';
import { config } from '../config.js';
export function auth(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token)
        return res.status(401).json({ error: 'Unauthorized', message: 'Missing token' });
    try {
        const decoded = jwt.verify(token, config.jwtSecret);
        req.userId = decoded.userId;
        next();
    }
    catch {
        return res.status(401).json({ error: 'Unauthorized', message: 'Invalid token' });
    }
}
