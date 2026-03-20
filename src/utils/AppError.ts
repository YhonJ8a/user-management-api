import { HttpStatus, ValidationErrorDetail } from '../types';

// ─── Base Application Error ───────────────────────────────────────────────────

export class AppError extends Error {
    public readonly statusCode: HttpStatus;
    public readonly isOperational: boolean;

    constructor(message: string, statusCode: HttpStatus, isOperational = true) {
        super(message);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        Error.captureStackTrace(this, this.constructor);
    }
}

// ─── Specific Error Types ─────────────────────────────────────────────────────

export class NotFoundError extends AppError {
    constructor(resource = 'Resource') {
        super(`${resource} not found`, HttpStatus.NOT_FOUND);
    }
}

export class ConflictError extends AppError {
    constructor(message: string) {
        super(message, HttpStatus.CONFLICT);
    }
}

export class UnauthorizedError extends AppError {
    constructor(message = 'Unauthorized') {
        super(message, HttpStatus.UNAUTHORIZED);
    }
}

export class ForbiddenError extends AppError {
    constructor(message = 'Forbidden') {
        super(message, HttpStatus.FORBIDDEN);
    }
}

export class ValidationError extends AppError {
    public readonly errors: ValidationErrorDetail[];

    constructor(errors: ValidationErrorDetail[]) {
        super('Validation failed', HttpStatus.UNPROCESSABLE_ENTITY);
        this.errors = errors;
    }
}

export class BadRequestError extends AppError {
    constructor(message: string) {
        super(message, HttpStatus.BAD_REQUEST);
    }
}