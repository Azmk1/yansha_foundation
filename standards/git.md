# Git Standard

Professional Git and PR etiquette for Yansha repositories.

## Workflow

```text
inspect status
→ understand branch
→ preserve unrelated changes
→ update/fetch safely
→ create scoped branch
→ implement
→ validate
→ inspect diff
→ commit
→ push
→ PR
→ checks
→ review
→ authorized merge
→ cleanup
```

## Branches

- Never work directly on `main` for normal feature work.
- Scoped branches from a green baseline; one logical change per branch.
- Sensible prefixes: `feat/`, `fix/`, `refactor/`, `docs/`, `test/`, `chore/`.
- Branch from the correct starting point, not from whatever is currently checked out.

## Local changes

- Inspect `git status` first. Never blindly discard local modifications — they may be
  yours, the user's, or another agent's work.
- Preserve unrelated changes; do not stage or commit them with your own.
- Fetch/switch before starting when the branch may be behind.

## Commits

- Commit messages explain *why* as well as *what*.
- Do not mix unrelated changes in one commit.
- Verify the exact files staged (`git status`, `git diff --cached`) before committing.

## Pull requests

- PR descriptions must be truthful: what changed, why, what was validated, what is
  deliberately excluded.
- Failing required checks must not be bypassed; fix the cause or make an explicit,
  visible decision with the team.
- Do not claim review occurred when it did not.

## Merge authority

- Default merge authority is human unless repository policy explicitly delegates it.
- Never push or merge without authorization.

## Conflicts

- Never resolve semantic merge conflicts with blind `ours`/`theirs`.
- Understand both intents; preserve compatible changes on both sides.
- Stop and ask when conflict intent is uncertain.

## Rollback

- Prefer reverting commits over rewriting shared history.
- `git revert` is the safe default for shipped mistakes; force-push is a coordinated,
  authorized action only.
