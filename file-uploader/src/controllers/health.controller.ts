import { Controller, Get } from '@nestjs/common';
import { HealthCheckDto } from '../dto/file-metadata.dto';

@Controller('health')
export class HealthController {
  @Get()
  healthCheck(): HealthCheckDto {
    return {
      status: 'ok',
      timestamp: new Date(),
      service: 'file-uploader',
    };
  }
}

