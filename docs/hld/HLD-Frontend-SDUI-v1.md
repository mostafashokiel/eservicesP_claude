# HLD-Frontend-SDUI-v1: Frontend Angular Workspace & SDUI Client

> **Document Type:** High-Level Design
> **Domain:** Frontend Angular Workspace
> **Version:** 1.0
> **Status:** Draft
> **Author:** Solution Architect
> **Date:** 2026-03-07
> **SAD Reference:** Solution Architecture Document v1.0 — Section 13
> **BRD References:** FE-001 through FE-009
> **Related LLDs:** [LLD-CitizenPortal-v1.md](../lld/LLD-CitizenPortal-v1.md)
> **Jira Epic:** MESP-185

---

## 1. Context & Goals

### 1.1 Purpose
The frontend is an NX Angular monorepo hosting three applications (citizen-portal, admin-studio, officer-dashboard) and a set of shared libraries. The SDUI renderer library is the cornerstone: it accepts a `ComponentDescriptor[]` array from the SDUI Engine and dynamically constructs the form UI at runtime using Angular's `ComponentFactory`. This means the frontend never has service-specific form logic — it is a generic rendering engine driven entirely by server data.

### 1.2 Design Goals
- Generic SDUI renderer: zero service-specific form code in the frontend
- Full RTL/BiDi support with runtime EN ↔ AR switch (no page reload)
- WCAG 2.1 Level AA accessibility across all components
- Responsive design: desktop (1280px), tablet (768px), mobile (375px)
- Keycloak OIDC with silent token refresh — no explicit login redirects mid-session
- NgRx for state management in all three apps; strict TypeScript throughout

### 1.3 Non-Goals
- Mobile native apps (React Native / Flutter) — web-responsive only in Phase 1
- Offline/PWA support (Phase 2)

---

## 2. Architecture Overview

### 2.1 NX Workspace Structure

```mermaid
graph TB
    subgraph "Apps"
        CP[citizen-portal]
        AS[admin-studio]
        OD[officer-dashboard]
    end

    subgraph "Libs"
        SDUI[@eservices/sdui<br/>SDUI Renderer + Components]
        CORE[@eservices/core<br/>Auth + API Client + NgRx]
        UI[@eservices/ui-components<br/>Angular Material + RTL]
        I18N[@eservices/i18n<br/>EN + AR translations]
        FC[@eservices/feature-case<br/>Case NgRx + components]
        FP[@eservices/feature-payments<br/>Payment NgRx + components]
    end

    CP & AS & OD --> SDUI & CORE & UI & I18N
    CP --> FC & FP
    OD --> FC
```

### 2.2 SDUI Rendering Flow

```mermaid
graph LR
    API[SDUI Engine API] -->|ComponentDescriptor[]| RENDERER[SDUI Renderer<br/>@eservices/sdui]
    RENDERER --> FACTORY[Angular<br/>ComponentFactory]
    FACTORY --> TI[TextInputComponent]
    FACTORY --> DD[DropdownComponent]
    FACTORY --> DP[DatePickerComponent]
    FACTORY --> FU[FileUploadComponent]
    FACTORY --> CB[CheckboxComponent]
    FACTORY --> SG[SignatureComponent]
```

---

## 3. Component Interactions

### 3.1 SDUI Form Load

```mermaid
sequenceDiagram
    participant C as Citizen Browser
    participant APP as citizen-portal
    participant CORE as @eservices/core
    participant SDUI as SDUI Engine API
    participant KC as Keycloak

    C->>APP: Navigate to /apply/{serviceCode}
    APP->>CORE: Check auth state
    CORE->>KC: Silent token refresh (if needed)
    KC-->>CORE: access_token
    CORE->>SDUI: GET /api/v1/sdui/descriptor/{serviceId}?locale=ar
    SDUI-->>CORE: ComponentDescriptor[]
    CORE->>APP: Dispatch LoadDescriptorSuccess action
    APP->>APP: SduiRendererComponent renders form dynamically
```

### 3.2 Language Switch (Runtime)

```mermaid
sequenceDiagram
    participant U as User
    participant APP as Angular App
    participant I18N as @eservices/i18n
    participant SDUI as SDUI Engine API

    U->>APP: Click language toggle (AR)
    APP->>I18N: loadTranslations('ar')
    APP->>APP: document.dir = 'rtl'
    APP->>APP: Apply BiDi CSS logical properties
    APP->>SDUI: Refetch descriptors with locale=ar
    SDUI-->>APP: AR ComponentDescriptor[]
    APP->>APP: Re-render SDUI form with AR labels
```

---

## 4. Library Responsibilities

| Library | Responsibility | Key Exports |
|---------|---------------|------------|
| `@eservices/sdui` | ComponentDescriptor renderer, all SDUI components | `SduiRendererComponent`, `SduiModule` |
| `@eservices/core` | Keycloak auth, HTTP interceptor, NgRx root, API client | `AuthService`, `ApiClient`, `CoreModule` |
| `@eservices/ui-components` | Angular Material RTL-aware components | Buttons, Tables, Dialogs, Forms, DataGrid |
| `@eservices/i18n` | EN/AR translation bundles, runtime switcher | `TranslationService`, `LanguageSwitcherComponent` |
| `@eservices/feature-case` | Case NgRx store, case list/detail components | `CaseModule`, `CaseFacade` |
| `@eservices/feature-payments` | Payment NgRx store, payment screens | `PaymentsModule`, `PaymentFacade` |

---

## 5. SDUI Component Types

| ComponentDescriptor type | Angular Component | Notes |
|--------------------------|-------------------|-------|
| `TEXT_INPUT` | `TextInputComponent` | Single/multi-line, character limit |
| `DROPDOWN` | `DropdownComponent` | Single/multi-select |
| `DATE_PICKER` | `DatePickerComponent` | Hijri calendar support Phase 2 |
| `DATE_RANGE_PICKER` | `DateRangePickerComponent` | Start/end date pair |
| `FILE_UPLOAD` | `FileUploadComponent` | Drag/drop + progress bar |
| `CHECKBOX` | `CheckboxComponent` | Single checkbox / checkbox group |
| `RADIO` | `RadioComponent` | Radio button group |
| `SIGNATURE` | `SignatureComponent` | Canvas-based e-signature |
| `STATIC_TEXT` | `StaticTextComponent` | Read-only informational text |
| `SECTION_HEADER` | `SectionHeaderComponent` | Visual grouping with collapsible support |

---

## 6. NFR Mapping

| NFR | Target | How Achieved |
|-----|--------|-------------|
| First Contentful Paint | < 1.5s | Lazy-loaded routes; HTTP/2; pre-cached SDUI descriptors |
| LCP (Largest Contentful Paint) | < 2.5s | Angular Universal SSR for citizen portal (Phase 2) |
| Accessibility | WCAG 2.1 AA | aria-* attributes on all SDUI components; axe-core in CI |
| RTL Support | 100% of components | CSS logical properties; Angular CDK BiDi |
| Bundle Size | < 500KB initial | NX build optimisation; tree-shaking; lazy modules |

---

## 7. Dependencies

### 7.1 Upstream (APIs consumed)
| Service | Data |
|---------|------|
| SDUI Engine | ComponentDescriptor arrays |
| Case Service | Case submission, status, history |
| Payment Service | Payment initiation, history |
| IAM Service / Keycloak | Auth tokens, user roles |
| Notification Service | Notification preferences |
| File Service | Document upload endpoints |

---

## 8. Security Considerations

- **XSS Prevention:** Angular's built-in DOM sanitizer; no `innerHTML` with user data
- **CSRF:** SameSite=Strict on all cookies; Angular HttpClient does not send cookies by default
- **Token Storage:** Access tokens in memory only; refresh tokens in HttpOnly cookies
- **Content Security Policy:** Strict CSP header configured at API Gateway / HAProxy level

---

## 9. Change History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-03-07 | Solution Architect | Initial draft |
