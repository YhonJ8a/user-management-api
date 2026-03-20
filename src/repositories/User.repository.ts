import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { User } from '../entities/User';
import { PaginationQuery } from '../types';

export class UserRepository {
    private get repo(): Repository<User> {
        return AppDataSource.getRepository(User);
    }

    async findAll(pagination: PaginationQuery): Promise<{ users: User[]; total: number }> {
        const { page, limit } = pagination;
        const [users, total] = await this.repo.findAndCount({
            skip: (page - 1) * limit,
            take: limit,
            order: { createdAt: 'DESC' },
        });
        return { users, total };
    }

    async findById(id: string): Promise<User | null> {
        return this.repo.findOneBy({ id });
    }

    async findByEmail(email: string, includePassword = false): Promise<User | null> {
        const qb = this.repo.createQueryBuilder('user').where('user.email = :email', { email });
        if (includePassword) qb.addSelect('user.password');
        return qb.getOne();
    }

    async create(data: Partial<User>): Promise<User> {
        const user = this.repo.create(data);
        return this.repo.save(user);
    }

    async update(id: string, data: Partial<User>): Promise<User | null> {
        await this.repo.update(id, data);
        return this.findById(id);
    }

    async delete(id: string): Promise<boolean> {
        const result = await this.repo.delete(id);
        return (result.affected ?? 0) > 0;
    }

    async existsByEmail(email: string, excludeId?: string): Promise<boolean> {
        const qb = this.repo.createQueryBuilder('user').where('user.email = :email', { email });
        if (excludeId) qb.andWhere('user.id != :id', { id: excludeId });
        return (await qb.getCount()) > 0;
    }
}