import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ServiceBusClient, ServiceBusReceiver, ProcessErrorArgs } from '@azure/service-bus';
import { FileProcessorService, FileProcessingMessage } from './file-processor.service';

@Injectable()
export class ServiceBusConsumerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(ServiceBusConsumerService.name);
  private client: ServiceBusClient;
  private receiver: ServiceBusReceiver;
  private readonly queueName: string;
  private readonly maxConcurrentCalls: number;
  private isRunning = false;

  constructor(
    private configService: ConfigService,
    private fileProcessorService: FileProcessorService,
  ) {
    const connectionString = this.configService.get<string>('AZURE_SERVICE_BUS_CONNECTION_STRING');
    this.queueName = this.configService.get<string>('AZURE_SERVICE_BUS_QUEUE_NAME') || 'file-processing';
    this.maxConcurrentCalls = this.configService.get<number>('WORKER_CONCURRENCY') || 5;

    if (!connectionString) {
      throw new Error('AZURE_SERVICE_BUS_CONNECTION_STRING is required');
    }

    this.client = new ServiceBusClient(connectionString);
    this.receiver = this.client.createReceiver(this.queueName, {
      receiveMode: 'peekLock',
    });
  }

  async onModuleInit(): Promise<void> {
    this.logger.log(`Starting ServiceBus consumer for queue: ${this.queueName}`);
    this.logger.log(`Max concurrent calls: ${this.maxConcurrentCalls}`);
    await this.startReceiving();
  }

  private async startReceiving(): Promise<void> {
    this.isRunning = true;

    this.receiver.subscribe(
      {
        processMessage: async (message) => {
          const body = message.body as FileProcessingMessage;
          this.logger.log(`Received message for file: ${body.fileId}`);

          try {
            await this.fileProcessorService.processFile(body);
            // Message is auto-completed on success when using subscribe
          } catch (error) {
            this.logger.error(`Failed to process message for file ${body.fileId}:`, error);
            // Message will be abandoned and retried
            throw error;
          }
        },
        processError: async (args: ProcessErrorArgs) => {
          this.logger.error(`Error from ServiceBus: ${args.error.message}`);
          this.logger.error(`Error source: ${args.errorSource}`);
        },
      },
      {
        maxConcurrentCalls: this.maxConcurrentCalls,
        autoCompleteMessages: true,
      },
    );

    this.logger.log('ServiceBus consumer started successfully');
  }

  async onModuleDestroy(): Promise<void> {
    this.logger.log('Stopping ServiceBus consumer...');
    this.isRunning = false;
    await this.receiver.close();
    await this.client.close();
    this.logger.log('ServiceBus consumer stopped');
  }

  isConsumerRunning(): boolean {
    return this.isRunning;
  }
}

