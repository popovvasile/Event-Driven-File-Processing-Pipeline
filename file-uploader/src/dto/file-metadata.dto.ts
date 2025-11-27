import { ApiProperty } from '@nestjs/swagger';
import { FileStatus } from '../entities/file-metadata.entity';

export class FileMetadataDto {
  @ApiProperty({
    description: 'Unique identifier for the file',
    example: 'd94efa0d-1968-4528-bbd4-bd6745e81324',
  })
  id: string;

  @ApiProperty({
    description: 'Original filename as uploaded',
    example: 'document.pdf',
  })
  originalName: string;

  @ApiProperty({
    description: 'Server-side file path',
    example: '/app/uploads/d94efa0d-1968-4528-bbd4-bd6745e81324.pdf',
  })
  filePath: string;

  @ApiProperty({
    description: 'MIME type of the file',
    example: 'application/pdf',
    nullable: true,
  })
  mimeType: string | null;

  @ApiProperty({
    description: 'File size in bytes',
    example: 1024,
  })
  size: number;

  @ApiProperty({
    description: 'Processing status (1 = uploaded, 2 = processed)',
    enum: [1, 2],
    example: 1,
  })
  status: FileStatus;

  @ApiProperty({
    description: 'Human-readable status label',
    enum: ['uploaded', 'processed'],
    example: 'uploaded',
  })
  statusLabel: string;

  @ApiProperty({
    description: 'SHA-256 checksum of the file (populated after processing)',
    example: '6a959b23a190aec799500add87157d8b119af94ed211e424b24e0785d7195255',
    nullable: true,
  })
  checksum: string | null;

  @ApiProperty({
    description: 'JSON string containing processing metadata',
    example:
      '{"processedAt":"2025-11-27T13:09:51.807Z","processingTimeMs":422,"checksumAlgorithm":"sha256"}',
    nullable: true,
  })
  processingResult: string | null;

  @ApiProperty({
    description: 'Timestamp when the file was uploaded',
    example: '2025-11-27T13:09:50.973Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Timestamp when the file was last updated',
    example: '2025-11-27T13:09:51.816Z',
  })
  updatedAt: Date;

  static fromEntity(entity: {
    id: string;
    originalName: string;
    filePath: string;
    mimeType: string | null;
    size: number;
    status: FileStatus;
    checksum: string | null;
    processingResult: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): FileMetadataDto {
    const dto = new FileMetadataDto();
    dto.id = entity.id;
    dto.originalName = entity.originalName;
    dto.filePath = entity.filePath;
    dto.mimeType = entity.mimeType;
    dto.size = Number(entity.size);
    dto.status = entity.status;
    dto.statusLabel = entity.status === FileStatus.UPLOADED ? 'uploaded' : 'processed';
    dto.checksum = entity.checksum;
    dto.processingResult = entity.processingResult;
    dto.createdAt = entity.createdAt;
    dto.updatedAt = entity.updatedAt;
    return dto;
  }
}

export class UploadResponseDto {
  @ApiProperty({
    description: 'Success message indicating number of files uploaded',
    example: 'Successfully uploaded 3 file(s)',
  })
  message: string;

  @ApiProperty({
    description: 'Array of uploaded file metadata',
    type: [FileMetadataDto],
  })
  files: FileMetadataDto[];
}

export class HealthCheckDto {
  @ApiProperty({
    description: 'Health status of the service',
    example: 'ok',
  })
  status: string;

  @ApiProperty({
    description: 'Current server timestamp',
    example: '2025-11-27T13:09:47.477Z',
  })
  timestamp: Date;

  @ApiProperty({
    description: 'Name of the service',
    example: 'file-uploader',
  })
  service: string;
}

export class ErrorResponseDto {
  @ApiProperty({
    description: 'HTTP status code',
    example: 400,
  })
  statusCode: number;

  @ApiProperty({
    description: 'Error message',
    example: 'No files provided',
  })
  message: string;

  @ApiProperty({
    description: 'Error type',
    example: 'Bad Request',
  })
  error: string;
}

export class NotFoundResponseDto {
  @ApiProperty({
    description: 'HTTP status code',
    example: 404,
  })
  statusCode: number;

  @ApiProperty({
    description: 'Error message',
    example: 'File with ID d94efa0d-1968-4528-bbd4-bd6745e81324 not found',
  })
  message: string;

  @ApiProperty({
    description: 'Error type',
    example: 'Not Found',
  })
  error: string;
}
