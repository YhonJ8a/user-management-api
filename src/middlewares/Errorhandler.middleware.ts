import { Request, Response, NextFunction } from 'express';
import { AppError, ValidationError } from '../utils/AppError';
import { sendError } from '../utils/Response';
import { HttpStatus } from '../types';

export const errorHandler = (
    err: Error,
    _req: Request,
    res: Response,
    _next: NextFunction,
): void => {
    // Known operational errors — safe to expose to client
    if (err instanceof ValidationError) {
        sendError(res, err.message, err.statusCode, err.errors);
        return;
    }

    if (err instanceof AppError) {
        sendError(res, err.message, err.statusCode);
        return;
    }

    // TypeORM duplicate entry (SQLite)
    if ((err as NodeJS.ErrnoException).code === 'SQLITE_CONSTRAINT_UNIQUE' ||
        err.message?.includes('UNIQUE constraint failed')) {
        sendError(res, 'A record with this value already exists', HttpStatus.CONFLICT);
        return;
    }

    // TypeORM duplicate entry (PostgreSQL)
    if ((err as { code?: string }).code === '23505') {
        sendError(res, 'A record with this value already exists', HttpStatus.CONFLICT);
        return;
    }

    // Unhandled / programming errors — do NOT leak internals
    console.error('[Unhandled Error]', {
        name: err.name,
        message: err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });

    sendError(
        res,
        process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : err.message,
        HttpStatus.INTERNAL_SERVER_ERROR,
    );
};

// Catch-all for unmatched routes
export const notFoundHandler = (req: Request, res: Response): void => {
    sendError(res, `Route ${req.method} ${req.originalUrl} not found`, HttpStatus.NOT_FOUND);
};