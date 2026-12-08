# Security policy

## Reporting a vulnerability

Please **do not open a public issue** for security problems. Instead:

- email **support@fulloop.ai** with the subject `SECURITY: <short summary>`, or
- use GitHub's [private vulnerability reporting](https://github.com/CoderCouple/fulloop-ai-agent/security/advisories/new).

Please include affected versions or commits, reproduction steps, impact, and any proof-of-concept. We aim to acknowledge reports within **3 business days** and to share a remediation plan within **10 business days**. Please give us a reasonable window to fix the issue before disclosing it publicly. We're happy to credit reporters.

## Scope

In scope:

- The backend API (`backend/app`): authentication, authorization, per-user data isolation, SSE endpoints.
- **User API keys (BYOK)**: storage, encryption, any path that could expose or misuse a stored key.
- The **code sandbox** (`backend/sandbox_service`): escaping its limits, reaching the network or other services, affecting other runs.
- Prompt-injection paths through resume, job description or answer text that leak hidden plans, other users' data or secrets.
- The frontend: XSS via rendered Markdown or diagrams, token handling, CSP.
- Deployment configuration in this repository (Dockerfiles, nginx, Railway and Supabase config).

Out of scope: denial of service through traffic volume, social engineering, issues in third-party services (Supabase, Railway, model providers) that aren't caused by our configuration, and findings that require a compromised developer machine.

## How sensitive data is handled

- **LLM and sandbox secrets** live only in the backend's environment and are never sent to the browser.
- **User API keys** are encrypted with AES-256-GCM, using a key derived from `KEY_ENCRYPTION_SECRET`. The ciphertext is bound to the user and provider. Keys are validated with a read-only call, never returned by the API (only a masked hint), never logged, and only decrypted to make that user's model calls.
- **Data isolation:** Supabase JWTs are verified on every request; every query is scoped to the user; all tables have row-level security enabled with no policies, so only the backend can read them.
- **Code execution** happens in a separate sandbox service with per-run CPU, memory, process, file-size and time limits. With Docker Compose it also runs on an internal-only network, with a read-only filesystem and all capabilities dropped.
- Production refuses `AUTH_MODE=none` and `SANDBOX_MODE=local`.

## Supported versions

Security fixes are applied to the `main` branch.
