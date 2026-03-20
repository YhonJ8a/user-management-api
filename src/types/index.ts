// ─── HTTP Status Codes ───────────────────────────────────────────────────────

export enum HttpStatus {
    OK = 200,
    CREATED = 201,
    NO_CONTENT = 204,
    BAD_REQUEST = 400,
    UNAUTHORIZED = 401,
    FORBIDDEN = 403,
    NOT_FOUND = 404,
    CONFLICT = 409,
    UNPROCESSABLE_ENTITY = 422,
    INTERNAL_SERVER_ERROR = 500,
}

// ─── API Response Shape ───────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
    success: boolean;
    message: string;
    data?: T;
    errors?: ValidationErrorDetail[];
    meta?: PaginationMeta;
}

export interface ValidationErrorDetail {
    field: string;
    message: string;
}

export interface PaginationMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

// ─── Pagination Query ─────────────────────────────────────────────────────────

export interface PaginationQuery {
    page: number;
    limit: number;
}