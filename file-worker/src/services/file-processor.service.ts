import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import * as crypto from 'crypto';
import { FileMetadata, FileStatus } from '../entities/file-metadata.entity';

export interface FileProcessingMessage {
  fileId: string;
  originalName: string;
  filePath: string;
  timestamp: string;
}

@Injectable()
export class FileProcessorService {
  private readonly logger = new Logger(FileProcessorService.name);
  private processedCount = 0;

  constructor(
    @InjectRepository(FileMetadata)
    private readonly fileRepository: Repository<FileMetadata>,
  ) {}

  getProcessedCount(): number {
    return this.processedCount;
  }

  async processFile(message: FileProcessingMessage): Promise<void> {
    const { fileId, originalName, filePath } = message;
    this.logger.log(`Processing file: ${fileId} (${originalName})`);

    try {
      // Load file metadata from database
      const metadata = await this.fileRepository.findOne({ where: { id: fileId } });

      if (!metadata) {
        this.logger.error(`File metadata not found for ID: ${fileId}`);
        return;
      }

      if (metadata.status === FileStatus.PROCESSED) {
        this.logger.warn(`File ${fileId} already processed, skipping`);
        return;
      }

      // Perform processing: compute checksum
      let checksum: string | null = null;
      if (fs.existsSync(filePath)) {
        const fileBuffer = fs.readFileSync(filePath);
        checksum = crypto.createHash('sha256').update(fileBuffer).digest('hex');
        this.logger.log(`Computed checksum for ${fileId}: ${checksum}`);
      } else {
        this.logger.warn(`File not found at path: ${filePath}`);
      }

      // Simulate some processing time (100-500ms)
      const processingTime = Math.floor(Math.random() * 400) + 100;
      await this.delay(processingTime);

      // Update metadata with processing results
      metadata.status = FileStatus.PROCESSED;
      metadata.checksum = checksum;
      metadata.processingResult = JSON.stringify({
        processedAt: new Date().toISOString(),
        processingTimeMs: processingTime,
        checksumAlgorithm: 'sha256',
      });

      await this.fileRepository.save(metadata);
      this.processedCount++;

      this.logger.log(`File ${fileId} processed successfully in ${processingTime}ms`);
    } catch (error) {
      this.logger.error(`Error processing file ${fileId}:`, error);
      throw error;
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

