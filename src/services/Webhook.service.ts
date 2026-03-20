import { WebhookEvent, WebhookEventStatus } from '../entities/WebhookEvent';
import { WebhookEventRepository } from '../repositories/Webhookevent.repository';
import { WebhookPayloadDto, PaginationDto } from '../validators/User.validator';
import { NotFoundError } from '../utils/AppError';
import { PaginationMeta } from '../types';

export class WebhookService {
    private readonly webhookRepo: WebhookEventRepository;

    constructor() {
        this.webhookRepo = new WebhookEventRepository();
    }

    async receive(dto: WebhookPayloadDto, sourceIp?: string): Promise<WebhookEvent> {
        // 1. Persist immediately as RECEIVED
        const event = await this.webhookRepo.create({
            eventType: dto.event,
            payload: dto.data,
            sourceIp,
            status: WebhookEventStatus.RECEIVED,
        });

        // 2. Process asynchronously (fire-and-forget pattern)
        //    In production this would be a queue (BullMQ, SQS, etc.)
        this.processEvent(event.id, dto).catch((err) => {
            console.error(`[Webhook] Failed to process event ${event.id}:`, err);
        });

        return event;
    }

    async getAll(pagination: PaginationDto): Promise<{ events: WebhookEvent[]; meta: PaginationMeta }> {
        const { events, total } = await this.webhookRepo.findAll(pagination);
        return {
            events,
            meta: {
                total,
                page: pagination.page,
                limit: pagination.limit,
                totalPages: Math.ceil(total / pagination.limit),
            },
        };
    }

    async getById(id: string): Promise<WebhookEvent> {
        const event = await this.webhookRepo.findById(id);
        if (!event) throw new NotFoundError('WebhookEvent');
        return event;
    }

    // ─── Internal Processing Logic ──────────────────────────────────────────────
    private async processEvent(eventId: string, dto: WebhookPayloadDto): Promise<void> {
        try {
            // Route to specific handler based on event type
            switch (dto.event) {
                case 'user.created':
                case 'user.updated':
                case 'contact.form':
                    // Handlers would call other services (email, CRM, etc.)
                    console.log(`[Webhook] Processing event "${dto.event}" — data:`, dto.data);
                    break;

                default:
                    console.warn(`[Webhook] Unknown event type: "${dto.event}" — stored but not handled`);
            }

            await this.webhookRepo.updateStatus(eventId, WebhookEventStatus.PROCESSED);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Unknown processing error';
            await this.webhookRepo.updateStatus(eventId, WebhookEventStatus.FAILED, message);
        }
    }
}