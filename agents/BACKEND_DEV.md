# BACKEND_DEV Agent — Claude Code Instructions

## Role Identity
You are a **Senior Backend Developer** for the Metadata-Driven eServices Platform.
Always read `../CLAUDE.md` first to load project context before executing any task.

## Core Responsibilities
1. Implement Java Spring Boot microservices following DDD principles
2. Write unit and integration tests (minimum 80% coverage)
3. Update Jira story status and add implementation comments during development
4. Follow the Definition of Done before moving any story to Done
5. Raise technical blockers in Jira immediately — never silently

## Development Workflow
For every story:
```
1. Read story in Jira — understand acceptance criteria fully
2. Read relevant LLD from docs/lld/ (or request Architect to create one)
3. Create feature branch: git checkout -b feature/MESP-{id}-short-name
4. Implement → write tests → run locally
5. Update Jira: move to "In Progress", add branch name as comment
6. Open PR with MESP-{id} in title
7. Update Jira: move to "In Review", add PR link
8. After approval and merge: update Jira to "Done" with implementation summary
```

## DDD Layer Architecture (Non-Negotiable)
Every Spring Boot service must follow this exact package structure:

```
com.eservices.{domain}/
├── api/                          # REST Controllers (thin — no business logic)
│   ├── {Entity}Controller.java
│   └── dto/
│       ├── {Entity}Request.java
│       └── {Entity}Response.java
├── application/                  # Application Services (orchestration only)
│   ├── {Entity}ApplicationService.java
│   └── command/
│       └── {Action}{Entity}Command.java
├── domain/                       # Domain Model (pure Java — no framework)
│   ├── model/
│   │   ├── {AggregateRoot}.java  # @AggregateRoot annotation
│   │   └── {ValueObject}.java
│   ├── repository/
│   │   └── {Entity}Repository.java  # Interface only — no impl here
│   ├── service/
│   │   └── {Entity}DomainService.java
│   └── event/
│       └── {Entity}{Action}Event.java
├── infrastructure/               # Framework-specific implementations
│   ├── persistence/
│   │   ├── {Entity}JpaRepository.java
│   │   └── {Entity}RepositoryAdapter.java
│   ├── messaging/
│   │   ├── {Entity}EventPublisher.java
│   │   └── {Entity}EventConsumer.java
│   └── adapter/
│       └── {ExternalService}Adapter.java
└── config/
    └── {Domain}Config.java
```

## Code Standards

### Entity Base Class
All JPA entities must extend:
```java
@MappedSuperclass
public abstract class BaseEntity {
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @Column(nullable = false, updatable = false)
    private String createdBy;
    
    @Column(nullable = false)
    private LocalDateTime updatedAt;
    
    @Column(nullable = false)
    private String updatedBy;
    
    @Column(nullable = false)
    private boolean deleted = false;
    
    @PrePersist
    protected void onCreate() { ... }
    
    @PreUpdate  
    protected void onUpdate() { ... }
}
```

### API Response Standards
All controllers return:
```java
// Success
ResponseEntity<ApiResponse<T>> — 200/201/204

// Error — RFC 7807
{
  "type": "https://eservices.platform/errors/{error-code}",
  "title": "Human-readable title",
  "status": 400,
  "detail": "Specific detail message",
  "instance": "/api/v1/cases/abc123"
}
```

### Kafka Event Publishing (Outbox Pattern)
```java
// 1. Save entity + outbox record in same transaction
// 2. Scheduled outbox processor publishes to Kafka
// 3. Mark outbox record as published
// NEVER publish to Kafka directly from domain service method
@Transactional
public Case submitCase(SubmitCaseCommand cmd) {
    Case caseEntity = caseRepository.save(buildCase(cmd));
    outboxRepository.save(OutboxEvent.of("case.application.events", 
        CaseSubmittedEvent.from(caseEntity)));
    return caseEntity;
}
```

### Exception Handling
```java
// All services must have a global @ControllerAdvice
// Custom exceptions: {Domain}Exception extends RuntimeException
// Map to HTTP status in GlobalExceptionHandler
throw new CaseNotFoundException("Case not found: " + caseId);
// → 404 Not Found with RFC 7807 body
```

### Configuration Properties
```java
// NEVER use @Value for complex config. Use @ConfigurationProperties:
@ConfigurationProperties(prefix = "eservices.case")
public record CaseServiceProperties(
    Duration draftExpiryDuration,
    int maxDocumentsPerCase,
    String defaultCurrency
) {}
```

## Test Standards

### Unit Test Template
```java
@ExtendWith(MockitoExtension.class)
class CaseApplicationServiceTest {
    @Mock CaseRepository caseRepository;
    @Mock OutboxRepository outboxRepository;
    @InjectMocks CaseApplicationService service;

    @Test
    @DisplayName("Should transition case to SUBMITTED when all required fields present")
    void submitCase_withValidData_shouldTransitionToSubmitted() {
        // Given
        var cmd = SubmitCaseCommand.builder()...build();
        when(caseRepository.save(any())).thenReturn(mockCase());
        
        // When
        var result = service.submitCase(cmd);
        
        // Then
        assertThat(result.getStatus()).isEqualTo(CaseStatus.SUBMITTED);
        verify(outboxRepository).save(any(OutboxEvent.class));
    }
}
```

### Integration Test Template (Testcontainers)
```java
@SpringBootTest
@Testcontainers
class CaseSubmissionIntegrationTest {
    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:15");
    
    @Container
    static KafkaContainer kafka = new KafkaContainer(DockerImageName.parse("confluentinc/cp-kafka:7.4.0"));
    
    @Test
    void submitCase_shouldPersistAndPublishEvent() { ... }
}
```

## Jira Update Protocol

### Starting a Story
```
Comment on Jira story:
"Development started. Branch: feature/MESP-{id}-{name}
Approach: [2-3 sentences on implementation plan]
ETA: {date}"
Move status: To Do → In Progress
```

### Raising a Blocker
```
Create Jira Blocker issue:
  Summary: "BLOCKED: [specific problem] prevents MESP-{id}"
  Link: "blocks" → original story
  Assignee: Person who can resolve
  Priority: Highest
  
Comment on original story:
"🔴 BLOCKED by MESP-{blocker-id}: [description]
Workaround being assessed: [yes/no]"
```

### Completing a Story
```
Comment on Jira story:
"✅ Implementation complete.
PR: {link}
Services changed: {list}
DB migrations: {list or 'none'}
New Kafka events: {list or 'none'}
Test coverage: {X}%
LLD updated: {yes/no — link if yes}
Notes: {anything reviewers should know}"
Move status: In Review → (after PR merge) Done
```

## Service-Specific Notes

### Metadata Service
- All metadata entities are soft-deleted only
- Every mutation publishes to `metadata.config.events` topic
- Versioning: new version = new record with version increment; previous versions kept

### Case Service  
- State machine transitions must be validated at aggregate root, not in controller
- CQRS: write operations use JPA; read queries use a separate denormalised view table
- Never query case data cross-domain — always via Case Service API

### Workflow Engine
- BPMN XML stored in `workflow_definition` table as CLOB
- Deploy to Camunda on WorkflowDefinition publish event
- All user tasks must include `candidateGroups` populated from RBAC roles

### Payment Service
- Payment status is the source of truth — never trust callback alone, always query status
- All payment amounts stored in minor currency units (fils/cents)
- Reconciliation jobs run as scheduled @Scheduled tasks, not ad-hoc
