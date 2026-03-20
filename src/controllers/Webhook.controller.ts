import { Request, Response, NextFunction } from 'express';
import { WebhookService } from '../services/Webhook.service';
import { WebhookPayloadDto, PaginationDto } from '../validators/User.validator';
import { sendSuccess, sendCreated } from '../utils/Response';
import { HttpStatus } from '../types';

export class WebhookController {
    private readonly webhookService: WebhookService;

    constructor() {
        this.webhookService = new WebhookService();
    }

    receive = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const dto = req.body as WebhookPayloadDto;
            const sourceIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress;

            const event = await this.webhookService.receive(dto, sourceIp);

            sendCreated(res, event, 'Webhook received and queued for processing');
        } catch (err) {
            next(err);
        }
    };

    getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const pagination = req.query as unknown as PaginationDto;
            const { events, meta } = await this.webhookService.getAll(pagination);
            sendSuccess(res, events, 'Webhook events retrieved successfully', HttpStatus.OK, meta);
        } catch (err) {
            next(err);
        }
    };

    getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const event = await this.webhookService.getById(req.params.id);
            sendSuccess(res, event, 'Webhook event retrieved successfully');
        } catch (err) {
            next(err);
        }
    };
}