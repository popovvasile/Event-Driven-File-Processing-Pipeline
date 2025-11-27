import {
  Controller,
  Get,
  Post,
  Param,
  UseInterceptors,
  UploadedFiles,
  HttpStatus,
  HttpCode,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { FileService } from '../services/file.service';
import { FileMetadataDto, UploadResponseDto } from '../dto/file-metadata.dto';

@Controller('files')
export class FileController {
  private readonly logger = new Logger(FileController.name);

  constructor(private readonly fileService: FileService) {}

  @Post('upload')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      limits: {
        fileSize: 50 * 1024 * 1024, // 50MB max per file
      },
    }),
  )
  async uploadFiles(
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<UploadResponseDto> {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    this.logger.log(`Received ${files.length} file(s) for upload`);
    const uploadedFiles = await this.fileService.uploadFiles(files);

    return {
      message: `Successfully uploaded ${uploadedFiles.length} file(s)`,
      files: uploadedFiles,
    };
  }

  @Get()
  async listFiles(): Promise<FileMetadataDto[]> {
    this.logger.log('Listing all files');
    return this.fileService.listFiles();
  }

  @Get(':id')
  async getFile(@Param('id') id: string): Promise<FileMetadataDto> {
    this.logger.log(`Getting file with ID: ${id}`);
    return this.fileService.getFile(id);
  }
}

