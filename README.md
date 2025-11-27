# Event-Driven File Processing Pipeline

A production-ready event-driven file processing system built with NestJS, Azure Service Bus, and PostgreSQL.

## Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  File-Uploader  │────▶│ Azure Service Bus│────▶│   File-Worker   │
│   (NestJS API)  │     │     (Queue)      │     │   (Consumer)    │
└────────┬────────┘     └──────────────────┘     └────────┬────────┘
         │                                                │
         │              ┌──────────────────┐              │
         └─────────────▶│    PostgreSQL    │◀─────────────┘
                        │    (Metadata)    │
                        └──────────────────┘
                                 │
                        ┌──────────────────┐
                        │  Docker Volume   │
                        │  (File Storage)  │
                        └──────────────────┘
```

## Services

### File-Uploader (Port 3000)
- Accepts batch file uploads via multipart/form-data
- Stores files to a Docker volume
- Saves metadata to PostgreSQL with status=1 (uploaded)
- Publishes processing messages to Azure Service Bus queue

### File-Worker (Port 3001)
- Subscribes to the Azure Service Bus queue
- Processes files concurrently (configurable concurrency)
- Computes SHA-256 checksum for each file
- Updates metadata status=2 (processed)

## Prerequisites

- Docker and Docker Compose
- (Optional) Node.js 20+ for local development

## Quick Start

### 1. Clone and Configure

```bash
# Copy environment file
cp .env.example .env

# Edit .env if needed (defaults work for local development)
```

### 2. Start the Stack

```bash
# Build and start all services
docker-compose up --build

# Or run in detached mode
docker-compose up --build -d
```

### 3. Verify Services

```bash
# Check File-Uploader health
curl http://localhost:3000/health

# Check File-Worker health
curl http://localhost:3001/health
```

## API Endpoints

### File-Uploader (http://localhost:3000)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/files/upload` | Upload batch of files |
| GET | `/files` | List all files with metadata |
| GET | `/files/:id` | Get single file metadata |
| GET | `/health` | Health check |

### File-Worker (http://localhost:3001)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check with processed count |

## Example API Requests

### Upload Files

```bash
# Upload single file
curl -X POST http://localhost:3000/files/upload \
  -F "files=@/path/to/file.txt"

# Upload multiple files
curl -X POST http://localhost:3000/files/upload \
  -F "files=@/path/to/file1.txt" \
  -F "files=@/path/to/file2.pdf" \
  -F "files=@/path/to/image.png"
```

**Response:**
```json
{
  "message": "Successfully uploaded 2 file(s)",
  "files": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "originalName": "file1.txt",
      "filePath": "/app/uploads/550e8400-e29b-41d4-a716-446655440000.txt",
      "mimeType": "text/plain",
      "size": 1024,
      "status": 1,
      "statusLabel": "uploaded",
      "checksum": null,
      "processingResult": null,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

### List All Files

```bash
curl http://localhost:3000/files
```

### Get Single File

```bash
curl http://localhost:3000/files/550e8400-e29b-41d4-a716-446655440000
```

### Health Checks

```bash
# File-Uploader
curl http://localhost:3000/health
# Response: {"status":"ok","timestamp":"2024-01-15T10:30:00.000Z","service":"file-uploader"}

# File-Worker
curl http://localhost:3001/health
# Response: {"status":"ok","timestamp":"2024-01-15T10:30:00.000Z","service":"file-worker","messagesProcessed":5}
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_HOST` | postgres | PostgreSQL host |
| `DB_PORT` | 5432 | PostgreSQL port |
| `DB_USERNAME` | postgres | Database username |
| `DB_PASSWORD` | postgres | Database password |
| `DB_NAME` | filedb | Database name |
| `AZURE_SERVICE_BUS_CONNECTION_STRING` | (emulator) | Service Bus connection string |
| `AZURE_SERVICE_BUS_QUEUE_NAME` | file-processing | Queue name |
| `WORKER_CONCURRENCY` | 5 | Max concurrent message processing |
| `MSSQL_SA_PASSWORD` | YourStrong@Passw0rd | SQL Server password for emulator |

## Using Azure Service Bus (Production)

For production, replace the emulator with a real Azure Service Bus:

1. Create an Azure Service Bus namespace
2. Create a queue named `file-processing`
3. Get the connection string from Azure Portal
4. Update `.env`:

```bash
AZURE_SERVICE_BUS_CONNECTION_STRING=Endpoint=sb://your-namespace.servicebus.windows.net/;SharedAccessKeyName=RootManageSharedAccessKey;SharedAccessKey=your-key
```

## Development

### Local Development (without Docker)

```bash
# Install dependencies
cd file-uploader && npm install
cd ../file-worker && npm install

# Start PostgreSQL and Service Bus emulator
docker-compose up postgres servicebus-emulator -d

# Run services in development mode
cd file-uploader && npm run start:dev
cd ../file-worker && npm run start:dev
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f file-uploader
docker-compose logs -f file-worker
```

### Stop Services

```bash
docker-compose down

# Remove volumes (clears data)
docker-compose down -v
```

## File Processing Workflow

1. **Upload**: Client uploads files to File-Uploader
2. **Store**: Files saved to Docker volume, metadata to PostgreSQL (status=1)
3. **Publish**: Message published to Azure Service Bus queue
4. **Consume**: File-Worker receives message from queue
5. **Process**: Worker computes checksum, simulates processing
6. **Update**: Metadata updated in PostgreSQL (status=2)

## Notes

- The Azure Service Bus Emulator requires accepting the EULA (`ACCEPT_EULA=Y`)
- Files are stored in a shared Docker volume accessible by both services
- The worker processes messages concurrently (default: 5 concurrent)
- Failed messages are automatically retried (max 10 attempts)
- TypeORM `synchronize: true` auto-creates tables (use migrations in production)

