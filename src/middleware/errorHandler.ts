import { Request, Response, NextFunction } from 'express';
import { ErrorLogModel } from '../models/ErrorLog.js';

export async function errorHandler(err: any, req: Request, res: Response, _next: NextFunction) {
  const status = err.status || 500;
  const userId = req.userId;
  try {
    await ErrorLogModel.create({
      message: err.message || 'Unknown error',
      stack: err.stack,
      method: req.method,
      url: req.originalUrl,
      status,
      userId: userId || null,
    });
  } catch (logErr) {
    console.error('Failed to write error log:', logErr);
  }
  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  }
  res.status(status).json({
    error: status === 500 ? 'Internal Server Error' : err.name || 'Error',
    message: err.publicMessage || 'Something went wrong',
  });
}