import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { WebhookEvent } from '../entities/WebhookEvent';
import { PaginationQuery } from '../types';

export class WebhookEventRepository {
    private get repo(): Repository<WebhookEvent> {
        return AppDataSource.getRepository(WebhookEvent);
    }

    async findAll(pagination: PaginationQuery): Promise<{ events: WebhookEvent[]; total: number }> {
        const { page, limit } = pagination;
        const [events, total] = await this.repo.findAndCount({
            skip: (page - 1) * limit,
            take: limit,
            order: { receivedAt: 'DESC' },
        });
        return { events, total };
    }

    async findById(id: string): Promise<WebhookEvent | null> {
        return this.repo.findOneBy({ id });
    }

    async create(data: Partial<WebhookEvent>): Promise<WebhookEvent> {
        const event = this.repo.create(data);
        return this.repo.save(event);
    }

    async updateStatus(
        id: string,
        status: WebhookEvent['status'],
        errorMessage?: string,
    ): Promise<void> {
        await this.repo.update(id, { status, errorMessage });
    }
}