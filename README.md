# Facebook-style Chat Challenge

A React 18 + TypeScript app that implements a Facebook-style comment system with **threaded replies**, **file attachments**, **@mentions**, **emoji reactions**, **Markdown rendering**, **JSON persistence**, and **tests**. Built with **Vite**, **Zustand**, and **styled-components**.

> **Status:** Core features complete; ready for submission.

---

## Features

- **Comments**
  - Create new comments with character limit + live counter
  - Markdown (GFM) rendering: bold/italic, links, lists, tables, code
  - Keyboard submit: **Cmd/Ctrl + Enter**
- **Threaded Replies**
  - Reply to any comment
  - Nested visualization with **collapse/expand**
  - “**Show more replies**” pagination in each thread
- **Attachments**
  - Drag & drop file upload (images, docs, videos)
  - Multiple files with preview (for images), size/type validation
- **@Mentions**
  - Typeahead with `@` trigger
  - Stored as user IDs, rendered as highlighted “chips”
  - **Notifications** for mentioned users (JSON-backed, bell with unread count)
- **Emoji Reactions**
  - Emoji picker; toggle react/unreact
  - Per-emoji counters + tooltip with reactor names
- **Persistence**
  - Simple JSON “backend” (Node/Express) with optimistic UI updates
- **Validation**
  - **zod** schemas on the client (optional server guards)
- **Accessibility**
  - ARIA labels, `aria-live` updates, Escape/outside-click to close popovers
- **Tests**
  - Vitest + Testing Library (unit + light integration)
  - Coverage via `@vitest/coverage-v8`

---

## Setup & Installation

### Prerequisites

- Node **20.19.0** (use `.nvmrc`) and npm **10+**

```bash
# (optional) if you use nvm
nvm use 20.19.0
```

### Install

```bash
npm i
```

### Run (two terminals)

```bash
# Terminal 1 – start the API server
npm run server   # http://localhost:4000

# Terminal 2 – start the Vite dev server
npm run dev      # http://localhost:5173
```

### Helpful scripts

```bash
npm run reset:data   # wipe JSON + uploads
npm run seed:data    # seed sample users/comments
npm run test         # unit/integration tests (Vitest)
npm run test:watch   # watch mode
npm run test:coverage
npm run build        # production build
npm run preview      # preview built app
```

**Default URLs**

- App: http://localhost:5173
- API: http://localhost:4000

---

## Technology Choices & Reasoning

- **Vite + React 18 + TS** — Fast HMR, modern ESM, type-safe DX.
- **Zustand (state)** — Tiny, ergonomic store with selector-based subscriptions to minimize re-renders; simpler than Redux Toolkit for this scope.
- **styled-components v6** — Co-located styles, themeable, and **transient props** (e.g., `$active`) to prevent DOM prop leakage; helps achieve a “Facebook-like” polish.
- **react-mentions** — Mature `@mention` input with a robust markup model, async suggestions, and good IME handling.
- **react-markdown + remark-gfm** — Safe markdown (no raw HTML) with GitHub-style features; great TS support.
- **emoji-picker-react** — Lightweight picker with lazy-loaded emoji sheets.
- **react-dropzone** — Solid DnD with max files/size/type constraints.
- **zod** — Runtime validation for comments before persisting; resilient when schemas evolve.
- **Vitest + RTL** — Fast, jsdom-based tests with familiar APIs; reliable coverage via v8.

---

## Architecture Decisions

- **Domain stores**: `useComments`, `useUsers`, `useAttachments`, `useNotifications` — each exposes `load`, `upsert/patch`, and selectors so components remain lean.
- **Normalized data**: Comments stored as a dictionary `{ [id]: Comment }` with `replies: string[]`. This scales better than deeply nested trees and simplifies patch operations.
- **Optimistic updates**: UI updates immediately (`upsert`/`patch`), then persisting via services; errors surface via toasts.
- **Persistence boundary**: All network/file I/O lives in `services/*` (e.g., `commentService`, `fileService`) to keep components pure.
- **Validation**: `zod` enforces the `Comment` shape client-side before POST/PATCH (server has lightweight guards; can be tightened later).
- **Rendering pipeline**: content → inject mention links → `react-markdown` → custom renderer maps `/user/:id` links to “mention chips.”
- **Styling**: All `styled.*` declarations at module scope (no dynamic creation at render) for performance; transient props (`$active`, `$count`, `$variant`) avoid DOM warnings.
- **Accessibility**: Labels on inputs and buttons, `aria-live="polite"` for notification count, Escape/outside-click for popovers, keyboard submit (**Cmd/Ctrl+Enter**).

---

## Folder Structure

```
facebook-chat-challenge/
├── src/
│   ├── components/
│   │   ├── Chat/
│   │   │   ├── ChatContainer.tsx
│   │   │   ├── CommentList.tsx
│   │   │   ├── Comment.tsx
│   │   │   ├── CommentForm.tsx
│   │   │   ├── ReplyThread.tsx
│   │   │   ├── FileUpload.tsx
│   │   │   ├── EmojiPicker.tsx
│   │   │   └── index.ts
│   │   └── UI/
│   │       ├── Avatar.tsx
│   │       ├── Button.tsx
│   │       ├── Modal.tsx
│   │       └── Tooltip.tsx
│   ├── hooks/         // Zustand stores + hooks
│   ├── services/      // API/fetch helpers
│   ├── types/         // TS types + zod schemas
│   ├── utils/         // date/file/text helpers, currentUser
│   └── styles/        // global styles (if any)
├── server/            // Express JSON backend
├── data/              // JSON “DB” + uploads
│   ├── comments.json
│   ├── users.json
│   ├── attachments.json
│   ├── notifications.json
│   └── uploads/
│       ├── images/
│       ├── documents/
│       └── thumbnails/
├── tests/             // Vitest + RTL tests, setup.ts
├── scripts/           // reset-data.js, seed-data.js
├── docs/              // SETUP.md, FEATURES.md, API.md, assets/
├── vite.config.ts
├── vitest.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

---

## Known Limitations & Future Improvements

**Limitations**

- No auth/session; uses a fixed `CURRENT_USER_ID`.
- JSON files as a “DB” for the challenge only.
- `/user/:id` links are placeholders (no router mounted).

## Tests & Coverage

```bash
npm run test          # run once (headless)
npm run test:watch    # watch mode
npm run test:coverage # text + HTML report at coverage/
```

- **Environment**: jsdom
- **Matchers**: @testing-library/jest-dom
- **Examples**:
  - `tests/CommentForm.test.tsx`: enables/disables Post; submits on Cmd/Ctrl+Enter
  - `tests/Reactions.test.tsx`: renders reaction pills

---

### Screenshots

**Threaded replies** 
![Threaded replies](docs/assets/threaded-replies.png)
**Markdown formattinig** 
![Markdown formattinig](docs/assets/markdown-formatting.png)
**Emoji picker** 
![Emoji picker](docs/assets/emoji-picker.png)
**Attachments** 
![Attachments](docs/assets/attachments.png)
**Threaded-expanded** 
![Thread expanded](docs/assets/thread-expanded.png)
**Threaded-collapsed** 
![Thread collapsed](docs/assets/thread-collapsed.png)
**Nested thread collapsed** 
![Nested thread](docs/assets/nested-thread-collapsed.png)

---

## Demo

<video src="docs/assets/demo.mov" controls width="100%" muted></video>

---

## Dev API (for reference)

Base: `http://localhost:4000`

- `GET /api/users`
- `GET /api/comments`
- `POST /api/comments` — body: full comment (validated by zod client-side)
- `PATCH /api/comments/:id` — body: partial fields to update
- `GET /api/attachments`
- `POST /api/upload` — multipart (`files[]`, `userId`)
- `GET /api/notifications`
- `POST /api/notifications` — `{ notifications: Notification[] }`
- Static files: `GET /static/*` → data/uploads

---

## 📄 License

MIT (for the purpose of the coding challenge)
