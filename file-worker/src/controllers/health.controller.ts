import { Controller, Get } from '@nestjs/common';
import { HealthCheckDto } from '../dto/health.dto';
import { FileProcessorService } from '../services/file-processor.service';
import { ServiceBusConsumerService } from '../services/service-bus-consumer.service';

@Controller('health')
export class HealthController {
  constructor(
    private readonly fileProcessorService: FileProcessorService,
    private readonly serviceBusConsumerService: ServiceBusConsumerService,
  ) {}

  @Get()
  healthCheck(): HealthCheckDto {
    const isConsumerRunning = this.serviceBusConsumerService.isConsumerRunning();
    return {
      status: isConsumerRunning ? 'ok' : 'degraded',
      timestamp: new Date(),
      service: 'file-worker',
      messagesProcessed: this.fileProcessorService.getProcessedCount(),
    };
  }
}

