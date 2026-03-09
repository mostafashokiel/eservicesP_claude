# ADR-004: Redis for SDUI Descriptor Caching and Session Storage

**Status:** Accepted
**Date:** 2026-03-07
**Deciders:** Solution Architect, Tech Lead

## Context
The SDUI Engine resolves ComponentDescriptor payloads by reading the full ServiceDefinition graph from PostgreSQL and applying conditional logic and localisation. Under 500+ concurrent users, hitting PostgreSQL for every descriptor request would be unacceptable. Additionally, Keycloak sessions and Spring Session data need a shared store accessible from all replicas of each service.

## Decision
Use **Redis 7+ with Sentinel (3-node)** for:
1. SDUI descriptor caching (TTL 5 minutes, Kafka-driven invalidation)
2. Spring Session shared store (for any stateful session data)
3. API-level rate limiting counters (API Gateway)

## Rationale
- Sub-millisecond read latency for cached SDUI descriptors (target P95 < 100ms)
- Kafka-driven cache invalidation ensures stale descriptors are evicted within 2 seconds of metadata change
- Redis Sentinel provides HA with automatic failover; no Redis Cluster complexity needed at Phase 1 scale
- Spring Data Redis and Spring Session Redis are mature, well-integrated Spring Boot starters
- Single Redis cluster serves multiple use cases, reducing operational overhead

## Consequences
**Positive:**
- SDUI resolution drops from ~200ms (DB query) to ~10ms (Redis hit) in the hot path
- Spring Session in Redis enables stateless application pods (no sticky sessions needed)
- Sentinel failover within 5 seconds; Spring Session auto-reconnects

**Negative:**
- Redis is an additional infrastructure component to operate and monitor
- Cache invalidation bugs (stale descriptors) would show wrong forms to citizens — must be thoroughly tested
- Sentinel is not zero-downtime; there is a brief (< 30s) unavailability window during failover

## Alternatives Considered
- **Caffeine in-process cache:** No cross-pod consistency; invalidation events would need broadcasting; not chosen
- **Redis Cluster:** Stronger scaling but more complex slot management; not needed at Phase 1 scale
- **Memcached:** Simpler but no pub/sub for cache invalidation events; limited data structures
