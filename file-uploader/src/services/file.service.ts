import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';
import { FileMetadata, FileStatus } from '../entities/file-metadata.entity';
import { ServiceBusService } from './service-bus.service';
import { FileMetadataDto } from '../dto/file-metadata.dto';

@Injectable()
export class FileService {
  private readonly logger = new Logger(FileService.name);
  private readonly uploadDir: string;

  constructor(
    @InjectRepository(FileMetadata)
    private readonly fileRepository: Repository<FileMetadata>,
    private readonly serviceBusService: ServiceBusService,
  ) {
    this.uploadDir = process.env.UPLOAD_DIR || '/app/uploads';
    this.ensureUploadDir();
  }

  private ensureUploadDir(): void {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
      this.logger.log(`Created upload directory: ${this.uploadDir}`);
    }
  }

  async uploadFiles(files: Express.Multer.File[]): Promise<FileMetadataDto[]> {
    const results: FileMetadataDto[] = [];

    for (const file of files) {
      const fileId = uuidv4();
      const fileExtension = path.extname(file.originalname);
      const storedFileName = `${fileId}${fileExtension}`;
      const filePath = path.join(this.uploadDir, storedFileName);

      // Save file to disk
      fs.writeFileSync(filePath, file.buffer);
      this.logger.log(`File saved: ${filePath}`);

      // Create metadata record
      const metadata = this.fileRepository.create({
        id: fileId,
        originalName: file.originalname,
        filePath: filePath,
        mimeType: file.mimetype,
        size: file.size,
        status: FileStatus.UPLOADED,
      });

      const savedMetadata = await this.fileRepository.save(metadata);
      this.logger.log(`Metadata saved for file: ${fileId}`);

      // Publish message to queue
      await this.serviceBusService.publishFileMessage({
        fileId: savedMetadata.id,
        originalName: savedMetadata.originalName,
        filePath: savedMetadata.filePath,
        timestamp: new Date().toISOString(),
      });

      results.push(FileMetadataDto.fromEntity(savedMetadata));
    }

    return results;
  }

  async listFiles(): Promise<FileMetadataDto[]> {
    const files = await this.fileRepository.find({
      order: { createdAt: 'DESC' },
    });
    return files.map((file) => FileMetadataDto.fromEntity(file));
  }

  async getFile(id: string): Promise<FileMetadataDto> {
    const file = await this.fileRepository.findOne({ where: { id } });
    if (!file) {
      throw new NotFoundException(`File with ID ${id} not found`);
    }
    return FileMetadataDto.fromEntity(file);
  }
}

