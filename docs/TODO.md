# **Hytel Elixir MVP \- TODO.md**

This document outlines the high-level tasks required to build the Hytel Elixir MVP, derived from the Technical Design Document.

## **Epic: Core Platform & Scaffolding (Sprint 0-1)**

* [x] Initialize PNPM monorepo with Turborepo.  
* [x] Set up apps/web (React/Vite) and functions/ (Firebase/tRPC).  
* [x] Configure shared packages: shared (Zod schemas), ui-core.  
* [ ] ~~Implement base CI/CD pipeline in GitHub Actions, including lint, test, and build steps.~~ *(Skipped for now)*
* [x] Set up Firebase project with Auth, Firestore, and Storage emulators.  
* [ ] ~~Implement core authentication flow (sign-up, login, password reset) using Firebase Auth.~~ *(Done in prototyping)*
* [ ] ~~Create basic data models and tRPC routers for User and Project entities.~~ *(Done in prototyping)*

## **Epic: Project Definition Wizard (Sprint 1-2)**

* [ ] Build UI components for each wizard step based on designs.1  
* [ ] Implement WizardState data model and wizard.saveStep tRPC endpoint to save/resume progress.  
* [ ] Develop UI for template selection with interactive previews.1  
* [ ] Develop UI for AI feature selection (chatbot, RAG, agent).1  
* [ ] **Sub-Epic: Agent Policy Builder**  
  * [ ] Design and build the UI for defining agent action rules (e.g., allow/deny resources, rate limits).  
  * [ ] Implement frontend logic to generate Rego policy code from the UI selections.  
  * [ ] Create agentPolicy.update tRPC endpoint to save the generated policy to Firestore.  
* [ ] Implement design inspiration asset upload to Firebase Storage.  
* [ ] Build the final wizard review step, summarizing all user inputs.

## **Epic: AI Agent Runtime & Workflow Editor (Sprint 3-4)**

* [ ] **Sub-Epic: Agent Sandbox Service**  
  * [ ] Create a Docker image containing Python, Jupyter, and other required data science libraries.  
  * [ ] Develop a FastAPI server to manage the Jupyter kernel lifecycle (/session/start, /session/execute, /session/end).  
  * [ ] Deploy the sandbox service to Google Kubernetes Engine (GKE) with a Horizontal Pod Autoscaler.  
  * [ ] Secure the GKE service endpoint to only accept authenticated requests from the Elixir backend (e.g., using IAP or service-to-service auth).  
* [ ] **Sub-Epic: Policy Enforcement**  
  * [ ] Deploy Open Policy Agent (OPA) as a service accessible by the backend Cloud Functions.  
  * [ ] Implement the logic in the agent.executeAction tRPC procedure to construct a JSON input and query OPA before dispatching a request to the sandbox service.  
  * [ ] Add a CI step to validate (opa validate) and bundle Rego policies from the /policy directory for deployment.  
* [ ] Build a placeholder UI for the Workflow Editor canvas.1  
* [ ] Implement the agent.executeAction tRPC procedure to make the final call to the sandboxed agent runtime service.

## **Epic: Compliance & Governance Module (Sprint 4-5)**

* [ ] Implement the AuditLog data model in Firestore with strict, immutable security rules.  
* [ ] Instrument all critical backend actions (agent execution, policy changes, project status updates) to write a structured log to the AuditLog collection.  
* [ ] Build the UI for the Governance Dashboard.1  
  * [ ] Create data visualizations for AI costs (tokens and estimated $$).  
  * [ ] Create a table view to display database calls per application, queried from the audit logs.  
  * [ ] Implement a searchable and filterable interface for browsing the AuditLog collection.  
* [ ] Implement technical controls for GDPR, including a user.requestDeletion endpoint for the Right to be Forgotten.  
* [ ] Document SOC 2 technical controls (logging, access control, encryption) in the system's compliance documentation.

## **Epic: Project Delivery Dashboard & Integrations (Sprint 5-6)**

* [ ] Build the main UI for the Project Dashboard, showing a list of projects and their current status.1  
* [ ] Implement a Kanban board UI for displaying and managing user stories within a project.1  
* [ ] **Sub-Epic: Jira & GitHub Two-Way Sync**  
  * [ ] Create a Firebase Cloud Function to act as a webhook listener for GitHub events (issue, pull\_request, commit\_comment).  
  * [ ] Create a Firebase Cloud Function to act as a webhook listener for Jira events (issue\_updated, comment\_created).  
  * [ ] Implement API clients for both the Jira and GitHub REST APIs using appropriate authentication.  
  * [ ] Develop the core mapping logic to synchronize status, comments, labels, and assignees between platforms.  
* [ ] Implement the UI for clients to approve or reject completed sprints/stories, which updates the UserStory status.1

## **Epic: Cost Estimation Module (Sprint 6-7)**

* [ ] Design a Firestore data model to store and cache pricing information for third-party services.  
* [ ] **Sub-Epic: Programmatic Cost Calculation**  
  * [ ] Implement a scheduled Cloud Function to periodically fetch and cache pricing data from the Google Cloud Billing API.26  
  * [ ] Integrate a token counting library like tokencost 17 to calculate the cost of LLM calls to OpenAI 28 and Anthropic 29 based on prompt and completion tokens.  
  * [ ] Create a centralized service or utility function that combines these data sources to calculate an estimated cost for a given workload.  
* [ ] Build the UI for the cost estimation module, presenting P-50 and P-80 cost bands to the user.1  
* [ ] Integrate the cost estimation calculation into the final step of the Project Definition Wizard.