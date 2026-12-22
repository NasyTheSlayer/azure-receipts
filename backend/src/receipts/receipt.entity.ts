import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('receipts')
export class Receipt {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  title: string;

  @Column({ type: 'integer' })
  amountInCents: number;

  @Column({ type: 'varchar' })
  photoName: string;

  @Column({ type: 'varchar' })
  photoType: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
