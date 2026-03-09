# ADR-001: PostgreSQL as Primary Database

**Status:** Accepted
**Date:** 2026-03-07
**Deciders:** Solution Architect, Tech Lead, DevOps Lead

## Context
The platform requires a relational database for all transactional microservice data (cases, metadata, payments, IAM, workflows). The data has strong consistency requirements, complex relational structures, and must support ACID transactions. The deployment is on-premise, so a managed cloud DB service is not an option.

## Decision
Use **PostgreSQL 15+** as the primary relational database for all microservices. Each service gets its own schema (`schema_{domain}`) within a shared Patroni HA cluster, with logical isolation enforced via separate DB users.

## Rationale
- Best-in-class open-source RDBMS with proven enterprise stability
- Native JSON/JSONB columns for flexible metadata storage (ServiceDefinition payload)
- Full-text search via `tsvector` reduces external search dependency for case search
- Patroni provides automatic leader election and failover for on-premise HA
- Flyway migration support is first-class (official JDBC driver, well-documented)
- Extensive Spring Data JPA / Spring Boot integration
- Schema-per-service provides logical isolation without the operational overhead of separate DB clusters

## Consequences
**Positive:**
- Single HA cluster to manage and monitor
- Cross-schema queries possible for reporting (though discouraged by DDD boundaries)
- Well-known tooling (pgAdmin, pg_stat_statements, EXPLAIN ANALYZE)

**Negative:**
- Schema-level isolation is weaker than separate clusters; a misconfigured DB user could access another schema
- All services share I/O bandwidth on the same cluster under heavy load
- Patroni adds operational complexity compared to a simple primary-replica setup

## Alternatives Considered
- **MySQL/MariaDB:** Less advanced JSON support; weaker window functions; not chosen
- **MongoDB:** Schema-less flexibility not needed; ACID transactions less mature; not chosen
- **CockroachDB:** Distributed SQL with better scalability but heavier on-premise footprint; considered for Phase 2 if horizontal scaling is needed
