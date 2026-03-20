import { Router } from 'express';
import { WebhookController } from '../controllers/Webhook.controller';
import { validate } from '../middlewares/Validate.middleware';
import { webhookPayloadSchema, paginationSchema } from '../validators/User.validator';

const router = Router();
const controller = new WebhookController();

/**
 * @route   POST /api/webhooks
 * @desc    Receive an incoming webhook event
 * @body    { event: string, data: object, timestamp?: ISO string }
 */
router.post('/', validate(webhookPayloadSchema), controller.receive);

/**
 * @route   GET /api/webhooks
 * @desc    List all stored webhook events with pagination
 */
router.get('/', validate(paginationSchema, 'query'), controller.getAll);

/**
 * @route   GET /api/webhooks/:id
 * @desc    Get a single webhook event by UUID
 */
router.get('/:id', controller.getById);

export default router;