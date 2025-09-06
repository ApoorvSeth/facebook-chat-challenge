# Implementation Notes

- State: Zustand stores per domain (comments, users, attachments, notifications)
- Optimistic UI: `upsert` + `patch`, then persist via services
- Mentions: `react-mentions` markup + transform to Markdown links for chips
- Emoji: optimistic toggle; persisted via patch
- Validation: `zod` parse before POST/PATCH
- A11y: labels, keyboard shortcuts, aria-live for notif count, escape/outside close for popovers
- Tests: mock services and stores to keep unit tests fast + deterministic
