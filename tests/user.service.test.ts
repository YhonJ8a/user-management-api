import 'dotenv/config';
import { setupTestDB, teardownTestDB } from './setup';
import { UserService } from '../src/services/User.service';
import { ConflictError, NotFoundError } from '../src/utils/AppError';
import { UserRole } from '../src/entities/User';

const userService = new UserService();

const mockUser = {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    password: 'StrongPass1',
    phone: '+573001234567',
};

beforeAll(async () => {
    await setupTestDB();
});

afterAll(async () => {
    await teardownTestDB();
});

// ─── Create ───────────────────────────────────────────────────────────────────

describe('UserService.create', () => {
    it('should create a user', async () => {
        const user = await userService.create(mockUser);

        expect(user.id).toBeDefined();
        expect(user.email).toBe(mockUser.email);
        expect(user.firstName).toBe(mockUser.firstName);
    });

    it('should hash the password before saving', async () => {
        const { AppDataSource } = await import('../src/config/database');
        const repo = AppDataSource.getRepository('users' as never);
        const raw = await (repo as { createQueryBuilder: Function })
            .createQueryBuilder('user')
            .addSelect('user.password')
            .where('user.email = :email', { email: mockUser.email })
            .getOne();

        expect(raw.password).not.toBe(mockUser.password);
        expect(raw.password).toMatch(/^\$2[ab]\$/);
    });

    it('should throw ConflictError if email already exists', async () => {
        await expect(userService.create(mockUser)).rejects.toThrow(ConflictError);
    });

    it('should assign default role USER', async () => {
        const user = await userService.create({ ...mockUser, email: 'role@test.com' });
        expect(user.role).toBe(UserRole.USER);
    });
});

// ─── Read ─────────────────────────────────────────────────────────────────────

describe('UserService.getById', () => {
    it('should return the user by id', async () => {
        const created = await userService.create({ ...mockUser, email: 'getbyid@test.com' });
        const found = await userService.getById(created.id);
        expect(found.id).toBe(created.id);
    });

    it('should throw NotFoundError for non-existent id', async () => {
        await expect(userService.getById('00000000-0000-0000-0000-000000000000')).rejects.toThrow(
            NotFoundError,
        );
    });
});

describe('UserService.getAll', () => {
    it('should return paginated users with meta', async () => {
        const { users, meta } = await userService.getAll({ page: 1, limit: 10 });
        expect(Array.isArray(users)).toBe(true);
        expect(meta.page).toBe(1);
        expect(meta.limit).toBe(10);
        expect(typeof meta.total).toBe('number');
        expect(typeof meta.totalPages).toBe('number');
    });
});

// ─── Update ───────────────────────────────────────────────────────────────────

describe('UserService.update', () => {
    it('should update user fields', async () => {
        const created = await userService.create({ ...mockUser, email: 'update@test.com' });
        const updated = await userService.update(created.id, { firstName: 'Jane' });
        expect(updated.firstName).toBe('Jane');
    });

    it('should throw NotFoundError when updating non-existent user', async () => {
        await expect(
            userService.update('00000000-0000-0000-0000-000000000000', { firstName: 'Ghost' }),
        ).rejects.toThrow(NotFoundError);
    });

    it('should throw ConflictError on duplicate email during update', async () => {
        const a = await userService.create({ ...mockUser, email: 'conflict_a@test.com' });
        await userService.create({ ...mockUser, email: 'conflict_b@test.com' });
        await expect(userService.update(a.id, { email: 'conflict_b@test.com' })).rejects.toThrow(
            ConflictError,
        );
    });
});

// ─── Delete ───────────────────────────────────────────────────────────────────

describe('UserService.delete', () => {
    it('should delete an existing user', async () => {
        const user = await userService.create({ ...mockUser, email: 'delete@test.com' });
        await expect(userService.delete(user.id)).resolves.not.toThrow();
        await expect(userService.getById(user.id)).rejects.toThrow(NotFoundError);
    });

    it('should throw NotFoundError when deleting non-existent user', async () => {
        await expect(userService.delete('00000000-0000-0000-0000-000000000000')).rejects.toThrow(
            NotFoundError,
        );
    });
});