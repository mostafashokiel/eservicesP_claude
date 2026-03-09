# LLD-FileService-v1: File Service

> **Document Type:** Low-Level Design
> **Service:** file-service
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **Parent HLD:** [HLD-Platform-Overview-v1.md](../hld/HLD-Platform-Overview-v1.md)
> **Jira Epic:** MESP-182

---

## 1. Class Diagram

```mermaid
classDiagram
    class StorageAdapter {
        <<interface>>
        +upload(UploadRequest) StorageReference
        +download(String storageKey) InputStream
        +generatePresignedUrl(String storageKey, Duration expiry) URL
        +delete(String storageKey) void
    }

    class MinioStorageAdapter {
        -MinioClient minioClient
        -String bucketName
        +upload(UploadRequest) StorageReference
        +download(String storageKey) InputStream
        +generatePresignedUrl(String storageKey, Duration expiry) URL
        +delete(String storageKey) void
    }

    class FileRecord {
        +UUID id
        +String originalFilename
        +String storageKey
        +String mimeType
        +Long sizeBytes
        +UUID uploadedBy
        +UUID caseId
        +UUID documentDefinitionId
        +VirusScanStatus virusScanStatus
        +OcrStatus ocrStatus
        +Instant uploadedAt
    }

    class VirusScanService {
        +scan(InputStream fileStream) ScanResult
        -connectToClamd() Socket
    }

    class OcrService {
        +extract(UUID fileId) OcrResult
        -fetchFromStorage(UUID fileId) InputStream
    }

    class FileUploadOrchestrator {
        +upload(MultipartFile file, UploadContext ctx) FileRecord
        -validateMimeType(String mime, DocumentDefinition)
        -validateFileSize(Long sizeBytes, DocumentDefinition)
        -scanForViruses(InputStream stream)
        -storeFile(InputStream stream, String key) StorageReference
        -triggerOcr(UUID fileId, Boolean ocrEnabled)
    }

    StorageAdapter <|-- MinioStorageAdapter
    FileUploadOrchestrator --> StorageAdapter
    FileUploadOrchestrator --> VirusScanService
    FileUploadOrchestrator --> FileRecord
    OcrService --> StorageAdapter
```

---

## 2. Database Schema: `schema_file`

```sql
CREATE TABLE file_record (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_filename       VARCHAR(255) NOT NULL,
    storage_key             VARCHAR(500) NOT NULL UNIQUE,
    mime_type               VARCHAR(100) NOT NULL,
    size_bytes              BIGINT NOT NULL,
    uploaded_by             UUID NOT NULL,
    case_id                 UUID,
    document_definition_id  UUID,
    virus_scan_status       VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    ocr_status              VARCHAR(50) NOT NULL DEFAULT 'NOT_REQUIRED',
    ocr_result_json         JSONB,
    uploaded_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_file_case ON file_record(case_id);
CREATE INDEX idx_file_uploader ON file_record(uploaded_by);
CREATE INDEX idx_file_scan_status ON file_record(virus_scan_status);
```

---

## 3. Upload Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant FS as File Service
    participant DOC as DocumentDefinition
    participant AV as ClamAV
    participant MN as MinIO
    participant KF as Kafka

    C->>FS: POST /api/v1/files/upload (multipart)
    FS->>DOC: Validate MIME + size against DocumentDefinition
    alt Validation Fails
        FS-->>C: 400 Bad Request
    else Valid
        FS->>AV: clamd INSTREAM scan
        alt Virus Detected
            FS-->>C: 422 Unprocessable Entity (VIRUS_DETECTED)
        else Clean
            FS->>MN: PUT object (bucket/caseId/filename)
            MN-->>FS: ETag / storageKey
            FS->>FS: INSERT file_record
            alt OCR Enabled
                FS->>KF: Publish file.document.ocr_requested
            end
            FS-->>C: 201 Created {fileId, storageKey}
        end
    end
```

---

## 4. Storage Key Convention

```
{caseId}/{documentDefinitionId}/{uuid}-{sanitized-filename}
Example:
  550e8400-e29b-41d4-a716/doc-001/a1b2c3d4-passport_scan.pdf
```

---

## 5. API Endpoints

| Method | Path | Request | Response | Auth |
|--------|------|---------|----------|------|
| `POST` | `/api/v1/files/upload` | multipart form-data | `FileUploadResponse` | CITIZEN, OFFICER |
| `GET` | `/api/v1/files/{id}` | — | File metadata | CITIZEN(own), OFFICER |
| `GET` | `/api/v1/files/{id}/download` | — | Presigned redirect | CITIZEN(own), OFFICER |
| `DELETE` | `/api/v1/files/{id}` | — | 204 | OFFICER, ADMIN |

---

## 6. Kafka Events Published

```json
// file.document.ocr_requested
{
  "eventId": "uuid",
  "eventType": "DocumentOcrRequestedEvent",
  "fileId": "uuid",
  "caseId": "uuid",
  "storageKey": "string",
  "documentDefinitionId": "uuid",
  "occurredAt": "ISO-8601"
}

// file.document.ocr_completed
{
  "eventId": "uuid",
  "eventType": "DocumentOcrCompletedEvent",
  "fileId": "uuid",
  "caseId": "uuid",
  "ocrStatus": "SUCCESS | FAILED | MISMATCH",
  "occurredAt": "ISO-8601"
}
```

---

## 7. Configuration Properties

```yaml
file-service:
  minio:
    endpoint: ${MINIO_ENDPOINT}
    access-key: ${MINIO_ACCESS_KEY}
    secret-key: ${MINIO_SECRET_KEY}
    bucket-name: eservices-documents
  clamav:
    host: ${CLAMAV_HOST}
    port: 3310
    timeout-ms: 30000
  upload:
    max-size-bytes: 52428800  # 50MB
    allowed-mime-types: [application/pdf, image/jpeg, image/png, image/tiff]
  presigned-url:
    expiry-minutes: 30
  kafka:
    bootstrap-servers: ${KAFKA_BOOTSTRAP_SERVERS}
```
