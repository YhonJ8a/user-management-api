import { Router } from 'express';
import userRoutes from './User.routes';
import WebhookRoutes from './Webhook.routes';

const router = Router();

router.use('/users', userRoutes);
router.use('/webhooks', WebhookRoutes);

export default router;