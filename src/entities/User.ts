import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
} from 'typeorm';

export enum UserRole {
    ADMIN = 'admin',
    USER = 'user',
    MODERATOR = 'moderator',
}

export enum UserStatus {
    ACTIVE = 'active',
    INACTIVE = 'inactive',
    BANNED = 'banned',
}

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ length: 100 })
    firstName!: string;

    @Column({ length: 100 })
    lastName!: string;

    @Index({ unique: true })
    @Column({ length: 255, unique: true })
    email!: string;

    @Column({ select: false })
    password!: string;

    @Column({ nullable: true, length: 20 })
    phone?: string;

    @Column({ type: 'simple-enum', enum: UserRole, default: UserRole.USER })
    role!: UserRole;

    @Column({ type: 'simple-enum', enum: UserStatus, default: UserStatus.ACTIVE })
    status!: UserStatus;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    get fullName(): string {
        return `${this.firstName} ${this.lastName}`;
    }
}