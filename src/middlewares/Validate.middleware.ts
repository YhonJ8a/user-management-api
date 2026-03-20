import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { sendError } from '../utils/Response';
import { HttpStatus, ValidationErrorDetail } from '../types';

type RequestPart = 'body' | 'query' | 'params';

export const validate =
    (schema: ZodSchema, part: RequestPart = 'body') =>
        (req: Request, res: Response, next: NextFunction): void => {
            const result = schema.safeParse(req[part]);

            if (!result.success) {
                const errors: ValidationErrorDetail[] = (result.error as ZodError).errors.map((e) => ({
                    field: e.path.join('.') || 'unknown',
                    message: e.message,
                }));

                sendError(res, 'Validation failed', HttpStatus.UNPROCESSABLE_ENTITY, errors);
                return;
            }

            req[part] = result.data;
            next();
        };