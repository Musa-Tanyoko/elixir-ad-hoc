# **Technical Design Document: Hytel Elixir**

*Last updated: 2025-08-12*

---

### **MY BENEFIT**

**One‑sentence pitch:** Hytel Elixir is an AI-native product and project management platform that provides a guided, secure, and transparent environment for clients to define, build, and govern software projects in collaboration with Hytel's development teams.

---

## **1. OVERVIEW**

### **Goal**

* Systematically improve project outcomes for both Hytel's clients and internal delivery teams
* Reduce time-to-MVP by at least 40% through structured, guided project definition
* Establish a unified, transparent workspace for project status, cost tracking, and governance
* Enable safe and controlled incorporation of AI capabilities through secure sandboxing and policy enforcement

### **Key features**

* **Project Definition Wizard:** Multi-step guided interface for project basics, goals, metrics, and brand assets
* **AI Feature Pack & Agent Policy Builder:** Pre-packaged AI capabilities with granular policy controls
* **Mixed Human/AI Workflow Editor:** Visual canvas for modeling complex business processes
* **Compliance & Governance Module:** System for managing compliance frameworks and audit logging
* **Design Inspiration & Mood Board:** ML-powered design token extraction and Figma file generation
* **Auto-Generated Product Design Document:** Comprehensive PDD with personas, stories, and compliance matrix
* **Hybrid Cost Estimation Module:** P-50 and P-80 cost estimates using historical and third-party data
* **Project Delivery Dashboard:** Real-time visibility into development progress

### **Target users & success criteria**

* **Users:**
  * **Startup Founder "Jordan":** Aims for rapid MVP deployment and budget control
  * **Enterprise PM "Rina":** Focuses on governance, stakeholders, and compliance
  * **Hytel Delivery Lead:** Seeks to maximize team throughput and reduce friction
  * **AI/ML Engineer:** Needs secure agent deployment and policy enforcement

* **Success Criteria:**
  * Time-to-MVP: ≤ 21 calendar days from wizard completion to first staging build
  * Requirements Quality: ≥ 90% of user stories accepted without rework
  * Client Satisfaction: Net Promoter Score (NPS) ≥ 65
  * AI Adoption: ≥ 70% of projects activating at least one AI feature

---

## **2. TECH STACK (GOLDEN PATH)**

Runtime:                Node (Firebase Gen 2 Cloud Functions)
Language:               TypeScript (strict)
Front‑end:              React + Vite
UI kit:                 shadcn/ui (Radix + Tailwind source‑copy model)
Styling:                Tailwind CSS (design‑token file)
State / data fetching:  TanStack Query
Forms & validation:     React Hook Form + Zod resolver
Shared validation:      Zod (client & server)
API layer:              tRPC (typed RPC)
Backend services:       Firebase Auth · Firestore · Storage · Functions
Package manager / mono: PNPM workspaces
Build orchestration:    Turborepo (remote caching)
Component workshop:     Storybook (UI in isolation)
Unit / component tests: Vitest + Testing Library
Visual / interaction:   Storybook + @storybook/testing‑library
End‑to‑end tests:       Playwright
Linting:                ESLint (typescript‑eslint) + eslint‑plugin‑perfectionist
Formatting:             Prettier
Type‑safe env vars:     T3 Env (Zod‑validated)
Versioning / publishing: Changesets (monorepo changelogs & releases)
CI / CD:                GitHub Actions (Turbo‑aware pipeline)

---

## **3. MONOREPO LAYOUT (PNPM)**

```
.
├── apps/
│   └── web/            # React front-end application and Storybook configuration
├── functions/          # Firebase Cloud Functions, containing all tRPC routers and backend logic
├── packages/
│   ├── shared/         # Shared Zod schemas, utility functions, and common TypeScript types
│   ├── seeding/        # Scripts for seeding the Firestore emulator using the Admin SDK
│   └── ui-core/        # Core UI components built with shadcn/ui, for reuse across the platform
├── policy/             # Open Policy Agent (OPA) Rego policy files, managed as code
├── docs/               # Project documentation, including this TDD, ADRs, and API notes
└──.github/            # GitHub Actions CI/CD workflows
```

---

## **4. ARCHITECTURE**

### **4.1 Core System Architecture**

The core of the platform follows a modern serverless web application pattern, leveraging the Firebase ecosystem for backend services and a type-safe API layer for communication.

* **Client (React + TanStack Query):** The user interface is a single-page application built with React. All client-side state management, particularly asynchronous server state, is handled by TanStack Query. This provides robust caching, request deduplication, and background data synchronization, which is essential for a responsive and resilient user experience.

* **API Layer (tRPC):** Communication between the client and backend is managed by tRPC. This is not a traditional REST or GraphQL API; instead, it allows the frontend to call backend functions directly with full, end-to-end type safety. Zod schemas defined in the packages/shared monorepo package are used to validate request inputs on both the client and server, eliminating an entire class of data-related errors.

* **Backend (Firebase Cloud Functions):** The tRPC API is hosted on Firebase Gen 2 Cloud Functions. Each tRPC router corresponds to a set of related backend logic (e.g., projectRouter, userStoryRouter). These functions are the primary orchestrators, interacting with other Firebase services.

* **Firebase Services:**
  * **Firebase Authentication:** Handles all user identity management, including sign-up, login, and session management. JWTs issued by Firebase Auth are passed with every tRPC request and validated by a tRPC middleware to secure the API endpoints.
  * **Firestore:** The primary NoSQL database for storing all application data, including projects, user stories, and audit logs. Its real-time capabilities will be used to power the live updates on the Project Delivery Dashboard.
  * **Cloud Storage:** Used for storing all user-uploaded binary assets, such as logos, fonts, and images for the design mood board.

### **4.2 AI Agent Runtime Architecture**

A critical and security-sensitive component of Hytel Elixir is its ability to execute untrusted, AI-generated code on behalf of users. The architecture is heavily influenced by established patterns for secure code execution environments.

The proposed architecture balances security, scalability, and functionality:

* **Orchestration:** When an agent action is triggered, the Elixir Backend (a Cloud Function) first performs a policy check. If allowed, it makes an authenticated HTTP request to the **Agent Runtime Manager**.

* **Agent Runtime Manager (FastAPI on GKE):** This is a dedicated service, built with FastAPI and deployed on Google Kubernetes Engine (GKE) for scalability and isolation. It exposes a simple REST API for managing execution sessions. Its primary responsibility is to orchestrate the lifecycle of sandboxed environments.

* **Sandboxed Environment (Docker Container):** Upon receiving a start_session request, the Runtime Manager uses the Docker API to spin up a new, isolated Docker container for the specific tenant and project. This container is configured with strict resource limits (CPU, memory, execution time) and a restrictive network policy to prevent abuse and unauthorized network access.

* **Execution Engine (Jupyter Kernel):** Inside the container, a Jupyter kernel is started. The Runtime Manager communicates with this kernel programmatically to execute the AI-generated Python code. This approach provides a mature mechanism for capturing standard output, errors, and rich media outputs, managing state within a session, and handling timeouts and crashes gracefully.

### **4.3 Policy Enforcement Architecture**

The platform's promise of "enforceable guardrails" for AI agents requires a robust, flexible, and auditable policy engine using Open Policy Agent (OPA).

The workflow for an agent action is as follows:

1. **Policy Definition:** Users define rules through the Agent Policy Builder UI.
2. **Policy Generation:** The frontend translates rules into Rego, OPA's declarative policy language.
3. **Policy Decision Request:** The backend constructs a JSON object describing intended actions.
4. **OPA Query:** The backend sends this JSON object to the OPA service.
5. **Policy Evaluation:** OPA evaluates against loaded policies.
6. **Decision Response:** OPA returns a decision document.
7. **Enforcement and Audit:** The backend either proceeds with the action or rejects it, logging everything to the AuditLog collection.

### **4.4 API Definition:** The Agent Runtime Manager will expose endpoints such as:
  * POST /session/start: Creates a new sandboxed container and returns a session ID.
  * POST /session/{session_id}/execute: Accepts a code snippet, executes it within the corresponding session's Jupyter kernel, and streams back the results (stdout, stderr, rich outputs).
  * POST /session/{session_id}/end: Terminates the kernel and destroys the container, cleaning up all resources.

This architecture effectively decouples the core application from the high-risk task of code execution, providing multiple layers of security and control, a pattern validated by several open-source and commercial sandboxing tools.

---

## **5. DATA MODEL**

| Entity | Key Fields | Notes |
|--------|------------|-------|
| User | uid, email, displayName, role, organizationId | Auth via Firebase |
| Project | projectId, name, description, status, ownerUid, organizationId | Central entity |
| WizardState | projectId, step, formData | Wizard progress |
| UserStory | storyId, projectId, title, description, priority, status | MoSCoW prioritized |
| AgentPolicy | policyId, projectId, agentName, rules, rawRego | Agent governance |
| CompliancePack | packId, framework, controls | Compliance templates |
| ProjectAsset | assetId, projectId, type, storagePath | Project files |
| AuditLog | logId, timestamp, actor, action, details | Immutable audit trail |

### **Enhanced Security Rules**
```typescript
match /users/{userId} {
  allow read: if request.auth.uid == userId;
  allow write: if request.auth.uid == userId;
}

match /projects/{projectId} {
  allow read, write: if request.auth.token.organizationId == resource.data.organizationId;
}

match /auditLogs/{logId} {
  allow create: if isServiceAccount();
  allow read: if isAuthorizedUser();
  allow update, delete: if false;
}
```

### **Audit Logging Strategy**
```typescript
// Audit log structure for tracking sensitive operations
interface AuditLog {
  id: string;
  timestamp: Timestamp;
  userId: string;
  action: 'view' | 'modify' | 'share' | 'delete';
  resourceType: 'health_data' | 'workout_plan' | 'personal_info';
  resourceId: string;
  changes?: Record<string, any>;
  accessType: 'self' | 'trainer' | 'system';
}
```

### **Index Strategy**
* Composite indexes on userStories: [projectId, status]
* Composite indexes on auditLogs: [actor, timestamp]
* Composite indexes on projects: [organizationId, status]

---

## **6. API DESIGN (tRPC)**

| Router | Procedure | Input (Zod schema) | Output |
|--------|-----------|-------------------|---------|
| user | getProfile | z.string() | UserProfile |
| project | create | ProjectCreateSchema | Project |
| project | update | ProjectUpdateSchema | Project |
| userStory | create | UserStoryCreateSchema | UserStory |
| agent | executeAction | AgentActionSchema | ActionResult |

### **Error-handling conventions**

tRPC provides a structured way to handle and communicate errors. The following conventions will be adopted:

* **Authentication Errors (UNAUTHORIZED):** The auth middleware will throw this error if a valid Firebase Auth token is not provided.
* **Validation Errors (BAD_REQUEST):** tRPC, in conjunction with Zod, automatically handles input validation. If a request does not match the Zod schema, it will be rejected with this code and a detailed error message indicating the validation failures.
* **Permission Errors (FORBIDDEN):** This error will be thrown when an action is denied by the OPA policy engine. The error message will include the reason provided by OPA.
* **Not Found Errors (NOT_FOUND):** Thrown when a requested resource (e.g., a project with a given ID) does not exist.
* **Server Errors (INTERNAL_SERVER_ERROR):** For any unexpected exceptions caught in the backend logic. These will be logged to Google Cloud Logging for debugging.

---

## **7. TESTING STRATEGY**

| Level / focus | Toolset | Scope |
|---------------|---------|--------|
| Unit | Vitest | Services, utilities |
| Component | Vitest + Testing Library | UI components |
| Integration | Vitest | API endpoints |
| E2E | Playwright | Critical flows |

* Coverage target: 85% statement coverage
* Fixtures: `pnpm seed` populates test data

---

## **8. CI/CD PIPELINE (GITHUB ACTIONS)**

The CI/CD pipeline, implemented with GitHub Actions, will be fully automated and optimized for the monorepo structure using Turborepo. The following workflow will run on every pull request and on merge to the main branch:

1. **Setup & Cache:** Install PNPM and restore the Turborepo remote cache to avoid re-running tasks on unchanged packages.
2. **Lint & Type Check:** Run `pnpm exec turbo run lint typecheck`. This command executes ESLint and the TypeScript compiler (tsc --noEmit) across all packages and applications in parallel.
3. **Validate Policy Code:** Run `opa validate ./policy/`. This new, critical step ensures that all Rego policy files are syntactically correct before proceeding.
4. **Unit & Component Tests:** Run `pnpm exec turbo run test -- --coverage`. This executes the Vitest suite for all affected packages. The --coverage flag enables coverage reporting, and the job will fail if the 85% threshold is not met.
5. **Build:** Run `pnpm exec turbo run build`. This builds all applications and packages, ensuring that the entire codebase compiles and bundles correctly.
6. **End-to-End Tests:** Run `pnpm exec turbo run e2e`. This launches the Playwright test suite in headless mode against a local environment where the Firebase emulators have been started and seeded with data.
7. **Deploy Preview:** On pull requests, the web application is automatically deployed to a unique preview channel on Firebase Hosting. The URL is posted as a comment on the PR, allowing for easy review of frontend changes.
8. **Release & Deploy (on merge to main):**
   * The Changesets action runs, determines the correct semantic version bump based on commit messages, creates a new GitHub release, and publishes updated packages if necessary.
   * The production deployment workflow is triggered, deploying the latest versions of Firebase Functions, Hosting configuration, and Firestore security rules to the production environment.

---

## **9. ENVIRONMENTS & SECRETS**

| Env | URL | Notes |
|-----|-----|-------|
| local | localhost:5173 | Firebase emulators |
| staging | staging.elixir.hytel.com | Feature testing |
| prod | app.elixir.hytel.com | Production |

---

## **10. PERFORMANCE & SCALABILITY**

* **Firestore Denormalization:** To minimize expensive reads and complex queries, data will be strategically denormalized. For example, when displaying the list of user stories on the Kanban board, the projectOwnerName and projectOwnerAvatarUrl will be stored directly on each UserStory document. This avoids the need for a separate lookup to the User collection for every story being rendered, significantly improving dashboard load times.

* **Agent Runtime Scaling:** The AI Agent Runtime, being a potentially high-traffic component, is designed for scalability. Deploying it on GKE allows the use of a Horizontal Pod Autoscaler (HPA). The HPA can be configured to automatically increase the number of Agent Runtime Manager pods based on CPU utilization or the number of incoming requests, ensuring that agent execution remains responsive even under heavy load.

* **Real-time UI Updates:** The Product Design Document mentions an event-sourced model with Kafka for real-time UI updates. For the MVP, this will be implemented using Firestore's native real-time listeners (onSnapshot). This provides a low-overhead way to power the live project dashboard. An architectural decision record (ADR) will be created to note that if the platform scales to a point where Firestore's concurrent listener limits become a bottleneck, a transition to a more robust message queue system like Google Cloud Pub/Sub (a closer analog to Kafka in the GCP ecosystem) will be considered.

* **Frontend Performance:** The frontend will leverage code-splitting via Vite's dynamic import() syntax. This ensures that code for specific routes or heavy components (like the Workflow Editor) is only loaded when needed, reducing the initial bundle size and improving the application's initial load time. TanStack Query's caching mechanisms (staleTime, cacheTime) will also be carefully tuned to minimize unnecessary data fetching.

---

## **11. MONITORING & LOGGING**

| Concern | Tool | Notes |
|---------|------|-------|
| Runtime errors | Sentry | Error tracking |
| Server logs | Google Cloud Logging | Structured JSON logs |
| Analytics | PostHog | User behavior |

### **Structured Audit Logging**

All critical operations will be logged in a standardized JSON format:

```json
{
  "severity": "INFO",
  "message": "Agent action executed",
  "timestamp": "2024-03-21T10:00:00.000Z",
  "traceId": "trace-123-xyz",
  "logDetails": {
    "actor": {
      "type": "agent",
      "id": "agent-rag-search-prj-456"
    },
    "action": {
      "type": "github_api_call",
      "endpoint": "/repos/hytel/elixir/issues"
    },
    "projectId": "prj-456",
    "policyDecision": {
      "allowed": true,
      "policyName": "github-rate-limit-policy"
    }
  }
}
```

---

## **12. ACCESSIBILITY & I18N**

* WCAG 2.1 AA compliance
* Multi-language support (EN, ES, FR)
* High contrast mode
* Screen reader optimization

---

## **13. CODE QUALITY**

* Strict TypeScript configuration
* Automated formatting
* Pull request templates
* Code review checklist

---

## **14. OPEN QUESTIONS / RISKS**

| Item | Owner | Resolution Date |
|------|--------|----------------|
| Wearable Integration Strategy | Tech Lead | Sprint 1 |
| AI Model Selection | AI Team | Sprint 0 |
| Data Privacy Compliance | Legal | Pre-launch |

---

## **15. APPENDICES**

### **Appendix A: AI Agent Sandboxing Deep Dive**

| Criterion | Docker + Jupyter Kernel | WebAssembly (Wasm) | gVisor (with Docker) |
|-----------|------------------------|-------------------|---------------------|
| Security Isolation | Good. OS-level process and filesystem isolation. | Excellent. Capability-based security model. | Very Good. Intercepts syscalls in user-space kernel. |
| Performance | Good. Near-native execution speed. | Excellent. Near-native speed. | Fair. Overhead from syscall interception. |
| Ecosystem & Maturity | Mature. De facto standard. | Growing. Emerging ecosystem. | Niche. Less widely adopted. |

### **Appendix B: Policy Enforcement with Open Policy Agent (OPA)**

Example Rego policies for common scenarios:

```rego
package agent.authz

default allow = true

# Deny if the action is a firestore operation on a restricted collection
allow = false {
    input.action.type == "firestore_read"
    input.action.resource.collection == "users"
}

// ... more policy examples ...
```

### **Appendix C: Jira & GitHub Integration Strategy**

The integration between Hytel Elixir and external developer platforms uses an event-driven architecture with webhooks for efficiency and real-time updates.

**Architectural Flow:**
1. Event occurs in GitHub/Jira
2. Webhook payload sent to HTTPS endpoint
3. Cloud Function receives and validates payload
4. Business logic maps between systems
5. Updates reflected in Firestore and dashboards

### **Appendix D: Compliance Control Mapping**

| Control ID | Framework | Implementation |
|------------|-----------|----------------|
| Data Deletion | GDPR Art. 17 | Dedicated API endpoint triggers systematic data removal |
| Access Control | SOC 2 (CC6.1) | Multi-layer access control with Firebase Auth, Security Rules, and IAM |
| Audit Logging | SOC 2 (CC7.2) | Structured JSON logs in immutable AuditLog collection |
| Data Encryption | GDPR/SOC 2 | TLS 1.3 in transit, automatic encryption at rest |

