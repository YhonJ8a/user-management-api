import 'dotenv/config';
import request from 'supertest';
import { setupTestDB, teardownTestDB } from './setup';
import app from '../src/app';

beforeAll(async () => {
    await setupTestDB();
});

afterAll(async () => {
    await teardownTestDB();
});

const validUser = {
    firstName: 'Ana',
    lastName: 'Garcia',
    email: 'ana.garcia@example.com',
    password: 'ValidPass1',
    phone: '+573009876543',
};

// ─── POST /api/users ──────────────────────────────────────────────────────────

describe('POST /api/users', () => {
    it('201 — creates a user successfully', async () => {
        const res = await request(app).post('/api/users').send(validUser);

        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data.email).toBe(validUser.email);
    });

    it('422 — rejects missing required fields', async () => {
        const res = await request(app).post('/api/users').send({ email: 'nope@test.com' });

        expect(res.status).toBe(422);
        expect(res.body.success).toBe(false);
        expect(res.body.errors).toBeDefined();
    });

    it('422 — rejects weak password', async () => {
        const res = await request(app)
            .post('/api/users')
            .send({ ...validUser, email: 'weak@test.com', password: '1234' });

        expect(res.status).toBe(422);
    });

    it('422 — rejects invalid email format', async () => {
        const res = await request(app)
            .post('/api/users')
            .send({ ...validUser, email: 'not-an-email' });

        expect(res.status).toBe(422);
    });

    it('409 — rejects duplicate email', async () => {
        const res = await request(app).post('/api/users').send(validUser);
        expect(res.status).toBe(409);
    });
});

// ─── GET /api/users ───────────────────────────────────────────────────────────

describe('GET /api/users', () => {
    it('200 — returns paginated user list', async () => {
        const res = await request(app).get('/api/users');

        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
        expect(Array.isArray(res.body.data)).toBe(true);
        expect(res.body.meta).toMatchObject({
            page: 1,
            limit: 10,
        });
    });

    it('200 — respects page and limit query params', async () => {
        const res = await request(app).get('/api/users?page=1&limit=2');

        expect(res.status).toBe(200);
        expect(res.body.data.length).toBeLessThanOrEqual(2);
    });

    it('422 — rejects invalid pagination params', async () => {
        const res = await request(app).get('/api/users?page=0&limit=200');
        expect(res.status).toBe(422);
    });
});

// ─── GET /api/users/:id ───────────────────────────────────────────────────────

describe('GET /api/users/:id', () => {
    let createdId: string;

    beforeAll(async () => {
        const res = await request(app)
            .post('/api/users')
            .send({ ...validUser, email: 'getone@test.com' });
        createdId = res.body.data.id;
    });

    it('200 — returns user by id', async () => {
        const res = await request(app).get(`/api/users/${createdId}`);
        expect(res.status).toBe(200);
        expect(res.body.data.id).toBe(createdId);
    });

    it('404 — returns 404 for non-existent id', async () => {
        const res = await request(app).get('/api/users/00000000-0000-0000-0000-000000000000');
        expect(res.status).toBe(404);
    });
});

// ─── PATCH /api/users/:id ─────────────────────────────────────────────────────

describe('PATCH /api/users/:id', () => {
    let userId: string;

    beforeAll(async () => {
        const res = await request(app)
            .post('/api/users')
            .send({ ...validUser, email: 'patch@test.com' });
        userId = res.body.data.id;
    });

    it('200 — updates user fields', async () => {
        const res = await request(app).patch(`/api/users/${userId}`).send({ firstName: 'Updated' });
        expect(res.status).toBe(200);
        expect(res.body.data.firstName).toBe('Updated');
    });

    it('422 — rejects invalid email in update', async () => {
        const res = await request(app)
            .patch(`/api/users/${userId}`)
            .send({ email: 'invalid-email' });
        expect(res.status).toBe(422);
    });
});

// ─── DELETE /api/users/:id ────────────────────────────────────────────────────

describe('DELETE /api/users/:id', () => {
    it('204 — deletes user', async () => {
        const created = await request(app)
            .post('/api/users')
            .send({ ...validUser, email: 'todelete@test.com' });
        const id = created.body.data.id;

        const del = await request(app).delete(`/api/users/${id}`);
        expect(del.status).toBe(204);

        const find = await request(app).get(`/api/users/${id}`);
        expect(find.status).toBe(404);
    });

    it('404 — returns 404 for non-existent user', async () => {
        const res = await request(app).delete('/api/users/00000000-0000-0000-0000-000000000000');
        expect(res.status).toBe(404);
    });
});

// ─── POST /api/webhooks ───────────────────────────────────────────────────────

describe('POST /api/webhooks', () => {
    it('201 — stores incoming webhook event', async () => {
        const res = await request(app).post('/api/webhooks').send({
            event: 'contact.form',
            data: { name: 'Carlos', email: 'carlos@test.com', message: 'Hello' },
            timestamp: new Date().toISOString(),
        });

        expect(res.status).toBe(201);
        expect(res.body.data.eventType).toBe('contact.form');
        expect(res.body.data.status).toBe('received');
    });

    it('422 — rejects payload without event field', async () => {
        const res = await request(app).post('/api/webhooks').send({ data: {} });
        expect(res.status).toBe(422);
    });

    it('422 — rejects payload without data field', async () => {
        const res = await request(app).post('/api/webhooks').send({ event: 'test.event' });
        expect(res.status).toBe(422);
    });
});

// ─── Health Check ─────────────────────────────────────────────────────────────

describe('GET /health', () => {
    it('200 — returns ok status', async () => {
        const res = await request(app).get('/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
    });
});

describe('404 handler', () => {
    it('404 — returns error for unknown routes', async () => {
        const res = await request(app).get('/api/nonexistent');
        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
    });
});