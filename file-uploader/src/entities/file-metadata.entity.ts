import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum FileStatus {
  UPLOADED = 1,
  PROCESSED = 2,
}

@Entity('file_metadata')
export class FileMetadata {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'original_name' })
  originalName: string;

  @Column({ name: 'file_path' })
  filePath: string;

  @Column({ name: 'mime_type', type: 'varchar', length: 255, nullable: true })
  mimeType: string | null;

  @Column({ type: 'bigint' })
  size: number;

  @Column({ type: 'int', default: FileStatus.UPLOADED })
  status: FileStatus;

  @Column({ type: 'varchar', length: 255, nullable: true })
  checksum: string | null;

  @Column({ name: 'processing_result', type: 'text', nullable: true })
  processingResult: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
