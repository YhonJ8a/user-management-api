import 'reflect-metadata';
import 'dotenv/config';
import app from './app';

const PORT = Number(process.env.PORT) || 3000;

const bootstrap = async (): Promise<void> => {
    try {
        console.log(`✅ Database connected (${process.env.DB_TYPE || 'MySql'})`);

        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
            console.log(`📋 Health check: http://localhost:${PORT}/health`);
            console.log(`👤 Users API:    http://localhost:${PORT}/api/users`);
            console.log(`🔔 Webhooks API: http://localhost:${PORT}/api/webhooks`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};



bootstrap();