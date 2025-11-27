import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  app.enableCors();

  // Swagger/OpenAPI configuration
  const config = new DocumentBuilder()
    .setTitle('File-Uploader API')
    .setDescription(
      'Event-driven file processing pipeline API. Upload files to be processed asynchronously via Azure Service Bus. ' +
        'Files are stored, metadata is saved to PostgreSQL, and processing messages are published to a queue. ' +
        'The File-Worker service consumes messages, computes SHA-256 checksums, and updates file status.',
    )
    .setVersion('1.0.0')
    .addTag('files', 'File upload and retrieval operations')
    .addTag('health', 'Service health check endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'list',
      filter: true,
      showRequestDuration: true,
    },
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  logger.log(`File-Uploader service is running on port ${port}`);
  logger.log(`Swagger UI available at http://localhost:${port}/api`);
}

bootstrap();
