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
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
  ApiBody,
  ApiParam,
} from '@nestjs/swagger';
import { FileService } from '../services/file.service';
import {
  FileMetadataDto,
  UploadResponseDto,
  ErrorResponseDto,
  NotFoundResponseDto,
} from '../dto/file-metadata.dto';

@ApiTags('files')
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
  @ApiOperation({
    summary: 'Upload files',
    description:
      'Upload one or more files (up to 10 files, max 50MB each). Files are stored and queued for processing.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Files to upload',
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'Array of files to upload (max 10 files, 50MB each)',
        },
      },
      required: ['files'],
    },
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Files uploaded successfully',
    type: UploadResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'No files provided or invalid request',
    type: ErrorResponseDto,
  })
  async uploadFiles(@UploadedFiles() files: Express.Multer.File[]): Promise<UploadResponseDto> {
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
  @ApiOperation({
    summary: 'List all files',
    description: 'Retrieve a list of all uploaded files with their metadata and processing status.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'List of all files',
    type: [FileMetadataDto],
  })
  async listFiles(): Promise<FileMetadataDto[]> {
    this.logger.log('Listing all files');
    return this.fileService.listFiles();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get file by ID',
    description: 'Retrieve metadata for a specific file by its unique identifier.',
  })
  @ApiParam({
    name: 'id',
    description: 'Unique file identifier (UUID)',
    example: 'd94efa0d-1968-4528-bbd4-bd6745e81324',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'File metadata retrieved successfully',
    type: FileMetadataDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'File not found',
    type: NotFoundResponseDto,
  })
  async getFile(@Param('id') id: string): Promise<FileMetadataDto> {
    this.logger.log(`Getting file with ID: ${id}`);
    return this.fileService.getFile(id);
  }
}
