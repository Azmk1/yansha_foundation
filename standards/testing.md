# Testing Standard

## What to test

- Test meaningful behavior, not implementation trivia. If renaming a private helper
  breaks a test, the test was wrong.
- Reproduce bugs with a failing test before fixing, where useful — it proves the fix and
  prevents regression.
- Validate public/package boundaries (exports, types, packed artifacts), not just
  internals. The artifact consumers install is the thing that matters.
- Test failure behavior, not only the happy path.
- Test security-sensitive paths explicitly (authorization, input validation).

## Test shape

- Unit vs integration vs E2E appropriately: push as far down as catches the bug, no
  further.
- Do not mock away the behavior under test. Mock the network, not your own logic.
- Deterministic tests: no real time, no real randomness, no network, no order dependence.
- Brittle tests (snapshot spam, CSS-selector archaeology) are maintenance debt; prefer
  behavioral assertions.

## Honesty

- No fake PASS claims. A skipped test is not a passing test; report skips.
- Run the relevant existing validation before declaring completion — the whole pipeline
  the repository defines, not just the file you touched.

## Where tests live

- Next to the code they verify (`__tests__/` convention in Yansha packages), run by the
  repository's standard runner.
- Package-boundary tests (exact tarball contents, consumer smoke) run in CI on every PR,
  so a broken artifact cannot merge.
