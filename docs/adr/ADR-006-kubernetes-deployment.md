# ADR-006: Kubernetes with Helm for Container Orchestration

**Status:** Accepted
**Date:** 2026-03-07
**Deciders:** Solution Architect, DevOps Lead

## Context
The platform consists of 12+ microservices, multiple data stores, a message broker, observability stack, and security infrastructure. All of this must run on-premise with high availability, automated rollouts, health-based restarts, and environment-consistent deployments across dev, staging, and prod. (See also: Spike MESP-199 — RKE2 vs kubeadm evaluation)

## Decision
Deploy all workloads on **Kubernetes 1.28+** using **Helm charts** for packaging and deployment. Each microservice has its own Helm chart inheriting from a shared base chart template. Three namespaces (`eservices-dev`, `eservices-staging`, `eservices-prod`) provide environment isolation with RBAC.

Distribution selection (RKE2 vs kubeadm) to be finalised in Spike ADR-006-addendum after MESP-199.

## Rationale
- Kubernetes provides pod restart policies, HPA, rolling deployments, liveness/readiness probes — all required for production HA
- Helm charts enable repeatable, diff-able deployments across environments; values.yaml per environment
- `helm upgrade --install --atomic` ensures rollback on failed deployments
- Kubernetes-native secrets management integrates with HashiCorp Vault via the Vault Agent Injector sidecar
- NetworkPolicy supports zone-level traffic isolation (app zone → data zone only)
- RBAC + namespaces enforce least-privilege for service accounts

## Consequences
**Positive:**
- Uniform deployment model for all 12+ services
- HPA scales pods based on CPU/memory/custom metrics (Kafka consumer lag via KEDA)
- Rolling deployments and automatic rollback on health check failure
- Kubernetes-native observability integration (Prometheus scraping via ServiceMonitor CRDs)

**Negative:**
- Kubernetes adds operational complexity vs plain Docker; requires skilled DevOps engineers
- etcd must be backed up regularly; cluster failure is catastrophic without backup
- Small teams may find the learning curve steep for networking (CNI, NetworkPolicy, Ingress)

## Alternatives Considered
- **Docker Compose:** Simple but no HA, no autoscaling, no rolling deployments; not production-grade; rejected
- **Nomad:** Lighter than Kubernetes but smaller ecosystem and less tooling for Spring Boot workloads
- **OpenShift:** Enterprise Kubernetes but heavier licensing and vendor lock-in on-premise; considered for future
