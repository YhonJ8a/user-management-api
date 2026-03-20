import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
} from 'typeorm';

export enum WebhookEventStatus {
    RECEIVED = 'received',
    PROCESSED = 'processed',
    FAILED = 'failed',
}

@Entity('webhook_events')
export class WebhookEvent {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ length: 100 })
    eventType!: string;

    @Column({ type: 'simple-json' })
    payload!: Record<string, unknown>;

    @Column({ type: 'simple-enum', enum: WebhookEventStatus, default: WebhookEventStatus.RECEIVED })
    status!: WebhookEventStatus;

    @Column({ nullable: true, type: 'text' })
    errorMessage?: string;

    @Column({ nullable: true, length: 45 })
    sourceIp?: string;

    @CreateDateColumn()
    receivedAt!: Date;
}