# Plan and handoff

Use this template for changes that cross app boundaries, affect business invariants, or need a staged rollout.

1. **Outcome** — what should work, for whom, and how to observe it.
2. **Scope** — entry points, affected components and paths, allowed writes and external dependencies.
3. **Invariants** — current contracts, data created by older versions, expected authorization and retry behavior.
4. **Checkpoints** — order the work by dependency. Give parallel agents disjoint scopes. Assign separate review when the session allows it.
5. **Verification** — select checks from [TESTING](TESTING.md) by risk. Identify expected outputs and any approved demo data writes.
6. **Recovery** — define when to stop, how to roll back, and how to validate the recovery.

Each handoff includes the changed paths, intended behavior, assumptions, known risks, checks and results. Share a short summary with pointers instead of a full transcript. If the checkout has no Git metadata, pass an explicit file list and baseline evidence.
