import { Response } from 'express';
import { ApiResponse, HttpStatus, PaginationMeta, ValidationErrorDetail } from '../types';

export const sendSuccess = <T>(
    res: Response,
    data: T,
    message = 'Success',
    status: HttpStatus = HttpStatus.OK,
    meta?: PaginationMeta,
): Response => {
    const response: ApiResponse<T> = { success: true, message, data };
    if (meta) response.meta = meta;
    return res.status(status).json(response);
};

export const sendCreated = <T>(res: Response, data: T, message = 'Created successfully'): Response =>
    sendSuccess(res, data, message, HttpStatus.CREATED);

export const sendNoContent = (res: Response): Response =>
    res.status(HttpStatus.NO_CONTENT).send();

export const sendError = (
    res: Response,
    message: string,
    status: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    errors?: ValidationErrorDetail[],
): Response => {
    const response: ApiResponse = { success: false, message };
    if (errors) response.errors = errors;
    return res.status(status).json(response);
};