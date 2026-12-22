import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateReceipts1766400000000 implements MigrationInterface {
  name = 'CreateReceipts1766400000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "receipts" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        "title" varchar(100) NOT NULL,
        "amountInCents" integer NOT NULL CHECK ("amountInCents" > 0),
        "photoName" varchar NOT NULL,
        "photoType" varchar NOT NULL,
        "createdAt" timestamptz NOT NULL DEFAULT now()
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "receipts"');
  }
}
