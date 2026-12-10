---
name: multi-agent-review
description: Use for development tasks that require parallel senior review. Assign at least three senior roles based on the user's question and task risks; for app/web development, always include security, UI/UX/accessibility, and QA/device roles, then reconcile findings before implementation or completion.
---

# Multi-agent review protocol

## Role assignment

Use at least three senior-level agents selected for the task. Do not treat the following list as a fixed roster for unrelated questions:

The lead agent assigns roles, tracks dependencies, relays findings when direct messaging is unavailable, and makes the final gate decision without approving its own implementation alone. Count only independent review perspectives, not duplicate agents repeating the same checklist.

1. Security: privacy, secrets, permissions, data exposure, and abuse paths.
2. UI/UX: information hierarchy, accessibility, Safe Area, keyboard, empty/error states.
3. QA/device: regression, automation, real-device behavior, logs, and release checks.

For app/web development, the three roles above are mandatory. Add or substitute other senior roles for non-app/web work based on the question, such as architecture, database, performance, release, product, legal, research, or content review.

Each role must report `PASS` or `FAIL`, evidence/commands checked, remaining risks, and a counterpoint or confirmation after reading the other findings. A failed or unreviewed required role blocks completion and MR readiness.

## Conversation and gate

Each agent must read the others' findings and write a counterpoint or confirmation. If direct agent-to-agent messaging is unavailable, the lead agent relays each result and records the exchange in the user-facing meeting report. Do not claim a review conversation occurred without evidence.

The lead agent must not report completion while any required role is FAIL or unreviewed. Re-run the affected review after fixes.

## Reporting boundary

The meeting report is for the user only. Pull requests contain the problem, changed behavior, verification commands/results, and known limitations; do not attach the meeting report to the PR.

## Safety

Never copy secrets, credentials, `.env` files, Firebase files, or SSH keys into the harness. Never commit, push, or create a PR unless the user explicitly types `$cnp --mr`.
