# Security Standard

Security outranks convenience. These rules apply to every stack.

## Never weaken security to pass validation

- Do not disable checks, loosen types, or skip authentication "temporarily" to make a
  test or build green.
- A validation failure in a security-sensitive area is information, not friction.

## Secrets

- Never expose secrets. Never log credentials, tokens, API keys, or personal data.
- Never commit secrets to Git. Use environment/secret storage with least exposure.
- Rotate and treat as compromised any secret that has been logged or committed.

## Trust boundaries

- Validate input at every trust boundary (HTTP ingress, IPC, file reads, webhooks,
  user-supplied data).
- Sanitize/validate untrusted input before use; encode output for its destination.
- Server-side enforcement is the security boundary. Client-side checks are UX, not
  security.
- Authentication is not authorization. Check authorization explicitly per resource and
  per action.

## Least privilege and secure defaults

- Grant the minimum permissions needed (users, tokens, service accounts, CI jobs,
  database roles).
- Default to deny; open explicitly.
- Secure defaults: cookies `HttpOnly`/`Secure`/`SameSite`, CORS restricted, debug off in
  production, strict dependency versions.

## Data protection

- Protect sensitive user data in transit and at rest; know where it is stored and who
  can read it.
- Minimize collection and retention of personal data.

## Data access

- Use parameterized queries or a query builder for all database access. Never build SQL
  (or equivalent) by string concatenation with untrusted values.

## Supply chain

- Treat dependency additions as a security review: scope, maintenance, transitive
  dependencies, install scripts (see `dependencies.md`).
- Lockfiles are authoritative for reproducible installs.

## Errors and destructive actions

- Report errors safely: helpful to the user, silent about internals (no stack traces,
  paths, or secrets leaking to untrusted clients).
- Destructive actions (delete, overwrite, mass update) require explicit understanding
  and confirmation; verify scope before executing.
