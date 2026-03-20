import { DataSource } from 'typeorm';
import { User } from '../entities/User';
import { WebhookEvent } from '../entities/WebhookEvent';

const isTest = process.env.NODE_ENV === 'test';
const dbType = (process.env.DB_TYPE as 'mysql' | 'postgres') || 'mysql';

const testDataSource = new DataSource({
    type: 'mysql',
    database: ':memory:',
    synchronize: true,
    logging: false,
    entities: [User, WebhookEvent],
});

const mySqlDataSource = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
    synchronize: process.env.NODE_ENV !== 'production',
    logging: false,
    entities: [User, WebhookEvent],
});

const postgresDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'user_management',
    synchronize: process.env.NODE_ENV !== 'production',
    logging: false,
    entities: [User, WebhookEvent],
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

export const AppDataSource: DataSource = isTest
    ? testDataSource
    : dbType === 'postgres'
        ? postgresDataSource
        : mySqlDataSource;