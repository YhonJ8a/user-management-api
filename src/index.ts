import 'reflect-metadata';
import 'dotenv/config';
import { AppDataSource } from './config/database';
import app from './app';

const PORT = Number(process.env.PORT) || 3000;

const bootstrap = async (): Promise<void> => {
    try {
        await AppDataSource.initialize();
        console.log(`Database connected (${process.env.DB_TYPE || 'mySql'})`);

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('SIGTERM received — shutting down gracefully');
    await AppDataSource.destroy();
    process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('SIGINT received — shutting down gracefully');
    await AppDataSource.destroy();
    process.exit(0);
});

bootstrap();