import { Controller, Get, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthCheckDto } from '../dto/file-metadata.dto';

@ApiTags('health')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({
    summary: 'Health check',
    description: 'Check if the File-Uploader service is running and healthy.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Service is healthy',
    type: HealthCheckDto,
  })
  healthCheck(): HealthCheckDto {
    return {
      status: 'ok',
      timestamp: new Date(),
      service: 'file-uploader',
    };
  }
}
