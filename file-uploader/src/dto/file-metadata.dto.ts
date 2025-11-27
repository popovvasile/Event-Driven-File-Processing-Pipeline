import { FileStatus } from '../entities/file-metadata.entity';

export class FileMetadataDto {
  id: string;
  originalName: string;
  filePath: string;
  mimeType: string | null;
  size: number;
  status: FileStatus;
  statusLabel: string;
  checksum: string | null;
  processingResult: string | null;
  createdAt: Date;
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
  message: string;
  files: FileMetadataDto[];
}

export class HealthCheckDto {
  status: string;
  timestamp: Date;
  service: string;
}

