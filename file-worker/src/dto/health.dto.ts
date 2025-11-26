export class HealthCheckDto {
  status: string;
  timestamp: Date;
  service: string;
  messagesProcessed?: number;
}

