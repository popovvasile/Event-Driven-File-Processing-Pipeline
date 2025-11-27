import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ServiceBusClient, ServiceBusSender } from '@azure/service-bus';

export interface FileProcessingMessage {
  fileId: string;
  originalName: string;
  filePath: string;
  timestamp: string;
}

@Injectable()
export class ServiceBusService implements OnModuleDestroy {
  private readonly logger = new Logger(ServiceBusService.name);
  private client: ServiceBusClient;
  private sender: ServiceBusSender;
  private readonly queueName: string;

  constructor(private configService: ConfigService) {
    const connectionString = this.configService.get<string>('AZURE_SERVICE_BUS_CONNECTION_STRING');
    this.queueName = this.configService.get<string>('AZURE_SERVICE_BUS_QUEUE_NAME') || 'file-processing';

    if (!connectionString) {
      throw new Error('AZURE_SERVICE_BUS_CONNECTION_STRING is required');
    }

    this.client = new ServiceBusClient(connectionString);
    this.sender = this.client.createSender(this.queueName);
    this.logger.log(`ServiceBus sender initialized for queue: ${this.queueName}`);
  }

  async publishFileMessage(message: FileProcessingMessage): Promise<void> {
    try {
      await this.sender.sendMessages({
        body: message,
        contentType: 'application/json',
        messageId: message.fileId,
      });
      this.logger.log(`Message published for file: ${message.fileId}`);
    } catch (error) {
      this.logger.error(`Failed to publish message for file ${message.fileId}:`, error);
      throw error;
    }
  }

  async onModuleDestroy(): Promise<void> {
    this.logger.log('Closing ServiceBus connections...');
    await this.sender.close();
    await this.client.close();
  }
}

