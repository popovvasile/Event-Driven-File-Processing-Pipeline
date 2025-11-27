import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FileMetadata } from './entities/file-metadata.entity';
import { FileController } from './controllers/file.controller';
import { HealthController } from './controllers/health.controller';
import { FileService } from './services/file.service';
import { ServiceBusService } from './services/service-bus.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USERNAME', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', 'postgres'),
        database: configService.get<string>('DB_NAME', 'filedb'),
        entities: [FileMetadata],
        synchronize: true, // Auto-create tables (use migrations in production)
        logging: configService.get<string>('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([FileMetadata]),
  ],
  controllers: [FileController, HealthController],
  providers: [FileService, ServiceBusService],
})
export class AppModule {}

