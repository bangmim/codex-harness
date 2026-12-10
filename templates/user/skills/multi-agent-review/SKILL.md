---
name: multi-agent-review
description: Use for development tasks that require parallel senior review. Always include security, UI/UX/accessibility, and QA/device roles, then reconcile findings before implementation or completion.
---

# Multi-agent review protocol

## Required roles

Use at least three senior-level agents:

1. Security: privacy, secrets, permissions, data exposure, and abuse paths.
2. UI/UX: information hierarchy, accessibility, Safe Area, keyboard, empty/error states.
3. QA/device: regression, automation, real-device behavior, logs, and release checks.

Add architecture, database, performance, or release specialists when the task needs them.

## Conversation and gate

Each agent must read the others' findings and write a counterpoint or confirmation. If direct agent-to-agent messaging is unavailable, the lead agent relays each result and records the exchange in the user-facing meeting report. Do not claim a review conversation occurred without evidence.

The lead agent must not report completion while any required role is FAIL or unreviewed. Re-run the affected review after fixes.

## Reporting boundary

The meeting report is for the user only. Pull requests contain the problem, changed behavior, verification commands/results, and known limitations; do not attach the meeting report to the PR.

## Safety

Never copy secrets, credentials, `.env` files, Firebase files, or SSH keys into the harness. Never commit, push, or create a PR unless the user explicitly types `$cnp --mr`.
