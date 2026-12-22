import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateReceipts1766400000000 } from './migrations/1766400000000-create-receipts.js';
import { ReceiptsModule } from './receipts/receipts.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.getOrThrow<string>('DATABASE_URL'),
        autoLoadEntities: true,
        migrations: [CreateReceipts1766400000000],
        migrationsRun: true,
        synchronize: false,
      }),
    }),
    ReceiptsModule,
  ],
})
export class AppModule {}
