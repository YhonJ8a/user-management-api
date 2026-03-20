import { DataSource } from 'typeorm';
import { User } from '../entities/User';

const isTest = process.env.NODE_ENV === 'test';
const dbType = (process.env.DB_TYPE as 'mysql' | 'postgres') || 'mysql';

const testDataSource = new DataSource({
    type: 'mysql',
    database: ':memory:',
    synchronize: true,
    logging: false,
    entities: [User],
});

const mySqlDataSource = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
    synchronize: true,
    logging: process.env.NODE_ENV === 'development',
    entities: [User],
});

const postgresDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'user_management',
    synchronize: process.env.NODE_ENV !== 'production',
    logging: process.env.NODE_ENV === 'development',
    entities: [User],
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

export const AppDataSource: DataSource = isTest
    ? testDataSource
    : dbType === 'postgres'
        ? postgresDataSource
        : mySqlDataSource;