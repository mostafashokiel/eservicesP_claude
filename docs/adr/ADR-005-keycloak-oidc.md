# ADR-005: Keycloak as Identity Provider (OIDC/OAuth2)

**Status:** Accepted
**Date:** 2026-03-07
**Deciders:** Solution Architect, Security Architect, Tech Lead

## Context
The platform requires authentication for three user populations (Citizens, Officers, Admins) across three Angular applications, with MFA enforcement for staff roles. The solution must run entirely on-premise, support standard OIDC/OAuth2 flows, and integrate with Spring Boot backend services for JWT validation.

## Decision
Deploy **Keycloak 24+** on-premise as the sole identity provider. All three Angular apps authenticate via Keycloak OIDC Authorization Code flow. The API Gateway validates JWTs against Keycloak's JWKS endpoint and injects `X-User-*` headers for downstream services. No custom auth code is written.

## Rationale
- Industry-standard OIDC/OAuth2 implementation; eliminates custom auth risk
- Built-in MFA (TOTP) configurable per role at the authentication flow level
- User federation, social login, and external IdP support available for Phase 2 (Emirates ID)
- Keycloak Admin REST API used by IAM Service for user provisioning
- Spring Boot integration via `spring-boot-starter-oauth2-resource-server` (JWT validation)
- Angular Keycloak adapter (`keycloak-angular`) handles silent token refresh automatically
- On-premise deployment with PostgreSQL storage (dedicated Keycloak schema)
- Active community; Red Hat supported; well-documented

## Consequences
**Positive:**
- Zero custom authentication code — all auth logic in Keycloak configuration
- JWT tokens are stateless; API Gateway validates locally via cached JWKS (< 5ms)
- Easy role-based claim injection into JWT; services receive user context in headers
- Realm-level session policy (idle timeout, max sessions) without application changes

**Negative:**
- Keycloak is a heavyweight service (512MB+ JVM); requires dedicated resources
- Keycloak upgrades must be managed carefully (DB migrations, deprecated features)
- If Keycloak is unavailable, no new auth sessions can be established (token refresh still works until expiry)

## Alternatives Considered
- **Custom JWT auth service:** High risk, high maintenance, not compliant with OAuth2 standards; rejected
- **Auth0 / Okta:** SaaS-only; not viable for on-premise requirement; rejected
- **Spring Authorization Server:** Good for machine-to-machine; lacks citizen-facing UX features (registration, MFA flows); not chosen
