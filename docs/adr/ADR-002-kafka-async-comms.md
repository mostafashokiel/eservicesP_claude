# ADR-002: Apache Kafka for Asynchronous Inter-Service Communication

**Status:** Accepted
**Date:** 2026-03-07
**Deciders:** Solution Architect, Tech Lead

## Context
The platform has 12 microservices that need to communicate state changes to each other (e.g., case submission triggers workflow, payment completion triggers case transition, any mutation triggers audit). Using direct synchronous REST calls between services would create tight coupling, cascading failure risks, and make it impossible to add new consumers without modifying producers.

## Decision
Use **Apache Kafka 3.x** as the message broker for all asynchronous inter-service communication. Topics follow the naming convention `{domain}.{entity}.{event}` (e.g., `case.application.status_changed`). Messages are JSON-serialised with schemas defined in `shared/event-contracts/`.

## Rationale
- Pub/sub model: producers publish once; multiple consumers subscribe independently
- Event log is the audit trail source of truth for the Audit Service
- Kafka's persistence enables the Audit Service to replay events if Elasticsearch is unavailable
- 3-node cluster with replication factor 3 and ISR=2 provides strong durability on-premise
- Spring Kafka (Spring Boot integration) is mature and well-supported
- Consumer groups allow independent scaling of each consumer service

## Consequences
**Positive:**
- Complete decoupling between services — no direct service-to-service calls for state propagation
- New consumers (e.g., analytics, future reporting service) can be added without touching producers
- Event replay capability for rebuilding CQRS read models
- DLQ pattern for failed notification deliveries built-in

**Negative:**
- Eventual consistency: downstream services (Notification, Audit) lag behind by milliseconds to seconds
- Operational complexity: 3-node Kafka + ZooKeeper/KRaft cluster requires monitoring and tuning
- Message ordering only guaranteed within a partition — must use caseId as partition key for case events
- Schema evolution must be managed carefully to avoid breaking consumers

## Alternatives Considered
- **RabbitMQ:** Good for work queues but lacks Kafka's event log / replay capabilities; not chosen
- **REST synchronous calls:** Tight coupling, cascading failures, no audit replay; not chosen
- **Redis Streams:** Simpler but lower durability guarantees; suitable for cache invalidation only
