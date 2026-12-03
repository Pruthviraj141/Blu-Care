---
name: blucare-delivery
description: Use for BluCare+ security review, dependency and CI changes, GitHub checks, Docker validation, or EC2 deployment planning.
---

# BluCare+ delivery

1. Read root `AGENTS.md`, `DEPLOYMENT.md`, the checked-in workflow and relevant Docker or systemd instructions. Verify the latest remote `cloud-development` revision and preserve local edits.
2. Reuse the GitHub connector for repository and check metadata. Verify branch triggers, runner versions, dependency resolution, and staging or release checks separately. Use the existing `security-and-hardening` and `code-review-and-quality` skills for focused review.
3. Keep PR checks free of production secrets. Use branch-scoped targets for PRs and an approved deployment path. Verify dependency provenance and review third-party actions and skill instructions before enabling them.
4. Treat readiness, health and deployment provenance as separate checks. Preserve Antigravity and the documented Nginx/TLS and application service boundaries.

See [GitHub Actions security hardening](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions) and [Codex agent skills](https://learn.chatgpt.com/docs/build-skills).
