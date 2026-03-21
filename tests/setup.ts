import 'reflect-metadata';
import { AppDataSource } from '../src/config/database';

export const setupTestDB = async (): Promise<void> => {
    // process.env.NODE_ENV = 'test';
    console.log("NODE_ENV:", process.env.NODE_ENV);
    if (!AppDataSource.isInitialized) {
        await AppDataSource.initialize();
    }
};

export const teardownTestDB = async (): Promise<void> => {
    if (AppDataSource.isInitialized) {
        await AppDataSource.destroy();
    }
};