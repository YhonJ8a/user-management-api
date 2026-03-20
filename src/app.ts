import 'reflect-metadata';
import express, { Application, Request, Response } from 'express';
import useRoutes from './routes/Routes';
import {
    errorHandler,
    notFoundHandler,
} from './middlewares/Errorhandler.middleware';

const app: Application = express();

// ─── Core Middlewares ─────────────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (_req: Request, res: Response) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
    });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api', useRoutes);

// ─── Error Handling (order matters — always last) ─────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

export default app;