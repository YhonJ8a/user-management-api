import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/User.service';
import { CreateUserDto, UpdateUserDto, PaginationDto } from '../validators/User.validator';
import { sendSuccess, sendCreated, sendNoContent } from '../utils/Response';

export class UserController {
    private readonly userService: UserService;

    constructor() {
        this.userService = new UserService();
    }

    getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const pagination = req.query as unknown as PaginationDto;
            const { users, meta } = await this.userService.getAll(pagination);
            sendSuccess(res, users, 'Users retrieved successfully', undefined, meta);
        } catch (err) {
            next(err);
        }
    };

    getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const user = await this.userService.getById(req.params.id);
            sendSuccess(res, user, 'User retrieved successfully');
        } catch (err) {
            next(err);
        }
    };

    create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const dto = req.body as CreateUserDto;
            const user = await this.userService.create(dto);
            sendCreated(res, user, 'User created successfully');
        } catch (err) {
            next(err);
        }
    };

    update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const dto = req.body as UpdateUserDto;
            const user = await this.userService.update(req.params.id, dto);
            sendSuccess(res, user, 'User updated successfully');
        } catch (err) {
            next(err);
        }
    };

    delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            await this.userService.delete(req.params.id);
            sendNoContent(res);
        } catch (err) {
            next(err);
        }
    };
}