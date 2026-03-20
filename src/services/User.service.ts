import bcrypt from 'bcryptjs';
import { User } from '../entities/User';
import { UserRepository } from '../repositories/User.repository';
import { CreateUserDto, UpdateUserDto, PaginationDto } from '../validators/User.validator';
import { ConflictError, NotFoundError } from '../utils/AppError';
import { PaginationMeta } from '../types';

export class UserService {
    private readonly userRepo: UserRepository;
    private readonly BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS) || 10;

    constructor() {
        this.userRepo = new UserRepository();
    }

    async getAll(pagination: PaginationDto): Promise<{ users: User[]; meta: PaginationMeta }> {
        const { users, total } = await this.userRepo.findAll(pagination);
        return {
            users,
            meta: {
                total,
                page: pagination.page,
                limit: pagination.limit,
                totalPages: Math.ceil(total / pagination.limit),
            },
        };
    }

    async getById(id: string): Promise<User> {
        const user = await this.userRepo.findById(id);
        if (!user) throw new NotFoundError('User');
        return user;
    }

    async create(dto: CreateUserDto): Promise<User> {
        const emailTaken = await this.userRepo.existsByEmail(dto.email);
        if (emailTaken) throw new ConflictError('Email is already registered');

        const hashedPassword = await bcrypt.hash(dto.password, this.BCRYPT_ROUNDS);

        return this.userRepo.create({
            ...dto,
            password: hashedPassword,
        });
    }

    async update(id: string, dto: UpdateUserDto): Promise<User> {
        // Ensure the user exists first
        await this.getById(id);

        if (dto.email) {
            const emailTaken = await this.userRepo.existsByEmail(dto.email, id);
            if (emailTaken) throw new ConflictError('Email is already in use by another account');
        }

        const updated = await this.userRepo.update(id, dto);
        if (!updated) throw new NotFoundError('User');
        return updated;
    }

    async delete(id: string): Promise<void> {
        const deleted = await this.userRepo.delete(id);
        if (!deleted) throw new NotFoundError('User');
    }
}