# ADR-003: Camunda 7 (Embedded) for BPMN Workflow Execution

**Status:** Accepted
**Date:** 2026-03-07
**Deciders:** Solution Architect, Tech Lead

## Context
The platform requires a BPMN 2.0 workflow engine to automate case processing steps. Workflow definitions are metadata-driven, meaning they are stored in the Metadata Service and deployed programmatically. The engine must run on-premise, support SLA timer boundary events, parallel gateways, and user task routing via role queues. (See also: Spike MESP-241 — Camunda 7 vs Camunda 8 evaluation)

## Decision
Use **Camunda 7.x (embedded)** running inside the `workflow-engine` Spring Boot service. The BPMN engine is embedded in the JVM process — no separate Camunda application server. Camunda tables are stored in `schema_workflow` PostgreSQL schema.

## Rationale
- Camunda 7 embedded mode is the simplest on-premise deployment pattern — no external infrastructure
- Full BPMN 2.0 compliance including Timer Boundary Events, Parallel Gateways, Signal Events
- Spring Boot starter (`camunda-bpm-spring-boot-starter`) provides seamless integration
- Camunda 7 is free / open-source (Apache 2.0) for the features we need; Camunda 8 (Zeebe) requires separate infrastructure (Zeebe brokers + exporters)
- Java delegate and external task patterns align well with our Kafka-based Service Task dispatch
- Mature ecosystem: Cockpit UI, REST API, Java API all available

## Consequences
**Positive:**
- No additional Kubernetes deployments for Camunda infrastructure
- Direct Java API access to engine internals for custom delegates
- Well-documented migration path to Camunda 8 if scale requires it

**Negative:**
- Embedded engine means the workflow-engine pod is stateful (Camunda DB dependency)
- Camunda 7 is entering community-support-only phase; Camunda 8 is the strategic direction
- Horizontal scaling of the workflow-engine pod requires careful Camunda job executor clustering
- Cockpit UI is bundled but requires a separate deployment if web UI access is needed

## Alternatives Considered
- **Camunda 8 (Zeebe):** Cloud-native but requires Zeebe broker + exporter infrastructure; over-engineered for on-premise Phase 1
- **Flowable:** Similar to Camunda 7 but smaller community and less Spring Boot tooling
- **Custom state machine:** Insufficient for complex parallel and timer-based workflows; rejected
