# LLD-SDUIEngine-v1: SDUI Engine

> **Document Type:** Low-Level Design
> **Service:** sdui-engine
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **Parent HLD:** [HLD-MetadataEngine-v1.md](../hld/HLD-MetadataEngine-v1.md)
> **Jira Epic:** MESP-174

---

## 1. Class Diagram

```mermaid
classDiagram
    class ComponentDescriptor {
        +String key
        +ComponentType type
        +String labelEn
        +String labelAr
        +String placeholder
        +Boolean required
        +Boolean visible
        +Integer orderIndex
        +String sectionId
        +List~ValidationDescriptor~ validators
        +Map~String,Object~ props
    }

    class ValidationDescriptor {
        +String ruleType
        +Map~String,Object~ params
        +String errorMessageEn
        +String errorMessageAr
    }

    class ConditionDescriptor {
        +String targetKey
        +String effect
        +String triggerKey
        +String operator
        +String triggerValue
    }

    class SduiDescriptorResponse {
        +UUID serviceId
        +String serviceCode
        +String serviceNameEn
        +String serviceNameAr
        +String locale
        +Long version
        +List~ComponentDescriptor~ components
        +List~ConditionDescriptor~ conditions
        +FeeDescriptor fee
    }

    class SduiDescriptorResolver {
        +resolve(UUID serviceId, String locale) SduiDescriptorResponse
        -buildComponentDescriptors(ServiceDefinition, String locale)
        -applyLocalisation(FieldDefinition, String locale)
        -buildConditionDescriptors(List~ConditionRule~)
        -buildValidationDescriptors(List~ValidationRule~, String locale)
    }

    class SduiCacheService {
        +get(UUID serviceId, String locale) Optional~SduiDescriptorResponse~
        +put(UUID serviceId, String locale, SduiDescriptorResponse)
        +evict(UUID serviceId)
        -buildCacheKey(UUID serviceId, String locale) String
    }

    SduiDescriptorResponse *-- ComponentDescriptor
    SduiDescriptorResponse *-- ConditionDescriptor
    ComponentDescriptor *-- ValidationDescriptor
    SduiDescriptorResolver --> SduiCacheService
    SduiDescriptorResolver --> SduiDescriptorResponse
```

---

## 2. Sequence: Full Descriptor Resolution

```mermaid
sequenceDiagram
    participant CTL as SduiController
    participant SVC as SduiDescriptorService
    participant CACHE as SduiCacheService
    participant RD as Redis
    participant MS as MetadataServiceClient
    participant RESOLVER as SduiDescriptorResolver

    CTL->>SVC: getDescriptor(serviceId, locale)
    SVC->>CACHE: get(serviceId, locale)
    CACHE->>RD: GET sdui:{serviceId}:{locale}
    alt Cache Hit
        RD-->>CACHE: cached JSON
        CACHE-->>SVC: SduiDescriptorResponse
    else Cache Miss
        CACHE-->>SVC: empty
        SVC->>MS: GET /api/v1/metadata/services/{serviceId}
        MS-->>SVC: ServiceDefinition
        SVC->>RESOLVER: resolve(ServiceDefinition, locale)
        RESOLVER->>RESOLVER: buildComponentDescriptors()
        RESOLVER->>RESOLVER: applyLocalisation()
        RESOLVER->>RESOLVER: buildConditionDescriptors()
        RESOLVER-->>SVC: SduiDescriptorResponse
        SVC->>CACHE: put(serviceId, locale, response, TTL=300s)
        CACHE->>RD: SET sdui:{serviceId}:{locale} EX 300
    end
    SVC-->>CTL: SduiDescriptorResponse
```

---

## 3. ComponentType Enum

```java
public enum ComponentType {
    TEXT_INPUT,
    TEXTAREA,
    DROPDOWN,
    MULTI_SELECT,
    DATE_PICKER,
    DATE_RANGE_PICKER,
    FILE_UPLOAD,
    CHECKBOX,
    CHECKBOX_GROUP,
    RADIO,
    SIGNATURE,
    STATIC_TEXT,
    SECTION_HEADER,
    PHONE_INPUT,
    EMAIL_INPUT,
    NUMBER_INPUT
}
```

---

## 4. API Endpoints

| Method | Path | Params | Response | Auth |
|--------|------|--------|----------|------|
| `GET` | `/api/v1/sdui/descriptor/{serviceId}` | `?locale=en\|ar` | `SduiDescriptorResponse` | CITIZEN, OFFICER |
| `GET` | `/api/v1/sdui/preview/{serviceId}` | `?locale=en\|ar` | `SduiDescriptorResponse` (draft) | ADMIN |

---

## 5. Cache Key Convention

```
sdui:{serviceId}:{locale}
Examples:
  sdui:550e8400-e29b-41d4-a716-446655440000:en
  sdui:550e8400-e29b-41d4-a716-446655440000:ar
```

Eviction: on `metadata.definition.updated` Kafka event, delete `sdui:{serviceId}:*` (pattern delete via SCAN + DEL).

---

## 6. Configuration Properties

```yaml
sdui-engine:
  cache:
    ttl-seconds: 300
    key-prefix: "sdui"
  metadata-service:
    base-url: ${METADATA_SERVICE_URL}
    timeout-ms: 3000
  kafka:
    bootstrap-servers: ${KAFKA_BOOTSTRAP_SERVERS}
    consumer:
      group-id: sdui-engine-cache-invalidator
      topic: metadata.definition.updated
```

---

## 7. Error Handling

| Scenario | HTTP | Code |
|----------|------|------|
| ServiceDefinition not found | 404 | SDUI_SERVICE_NOT_FOUND |
| Metadata Service unavailable | 503 | SDUI_METADATA_UNAVAILABLE |
| Locale not supported | 400 | SDUI_INVALID_LOCALE |
