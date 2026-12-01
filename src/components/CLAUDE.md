# src/components/

All components are React client components (`'use client'`).

## Chat System Components

- `ChatPage.tsx` — Main chat container. Manages conversation state, SSE streaming, message accumulation. Entry point for `/` and `/conversation/[id]`.
- `ChatSidebar.tsx` — Left sidebar with conversation list, navigation links, user profile. Refreshes via `refreshTrigger` prop.
- `ChatMessages.tsx` — Renders message list, streaming content, thinking indicators, tool status, and empty-state suggestions.
- `ChatInput.tsx` — Auto-resizing textarea. Enter to send, Shift+Enter for newline.
- `MessageBubble.tsx` — Single message bubble. User = right-aligned blue, Assistant = left-aligned gray with markdown rendering.
- `chat/ChatComposer.tsx` — Message box with attachments (up to 3, 10MB each, picked, pasted or dropped). Files the registry in `lib/upload-types.ts` doesn't know are refused with a toast before upload; the server's own refusal message (e.g. a damaged workbook) is shown as-is.
- `chat/AttachmentChip.tsx` — Icon, name and size for a non-image attachment, in the composer and (as a link to `/api/upload/[id]`) in the user's message bubble. Images keep their thumbnails.
- `chat/McpServersBanner.tsx` — Dismissible strip under the chat header naming the MCP servers the user has not connected, or whose connection broke, with a link to Settings. A dismissal (in `localStorage`) remembers each server and status it hid, so a newly registered server or a newly broken connection brings it back. Not shown when an admin views someone else's conversation.

## Other Components

- `knowledge/KnowledgeGraph.tsx` — Force-directed knowledge map using react-force-graph-2d. Rendering rules live in `knowledge/graph-view.ts` (pure, unit-tested): single-use topics are folded away behind a toggle, labels appear by zoom level (top 40 topics zoomed out, 3+ pages at mid zoom, everything when zoomed in), pages draw as small dots, and selecting a node highlights its neighbourhood and fades the rest.
- `shared/MarkdownEditor.tsx` — The app's one rich-text field: TipTap + `tiptap-markdown`, so its `value`/`onChange` are plain markdown strings that round-trip through `MarkdownContent` unchanged. Pass `blocks` wherever the stored value is a real document (headings, code, quotes) rather than short free text, and `toolbarExtra` to append caller-specific controls. Used by `FeedbackModal` and the knowledge entry dialog.
- `FeedbackModal.tsx` — Multi-step feedback form (type → title → description → optional screenshot). Posts to `/api/feedback`.
- `LinkClaudeModal.tsx` — Step-by-step modal for linking a Claude account via setup token. OS-aware (macOS terminal flow vs Windows installer download).
- `SettingsPanel.tsx` — User settings panel (Claude account linking, appearance). Admins also get the "Require approval for new accounts" toggle, backed by `/api/admin/settings`.
- `AdminUsersPanel.tsx` — Admin panel for listing users, managing roles, and approving or rejecting accounts. Pending accounts sort first.
- `AdminFlagsPanel.tsx` — Admin panel for reviewing and responding to user flags.
- `AdminFeedbackPanel.tsx` — Admin panel for reviewing feedback posts and updating status (TODO → IN_PROGRESS → DONE).
- `AdminConversationsPanel.tsx` — Admin page listing every conversation across all users (title, owner, message count, last activity), with a search box over titles and people and a dropdown filter by owner. Both filters run over the fetched list, like the flags and feedback panels; rows link to `/chat/[id]`.
- `AdminUserConversationsPanel.tsx` — Admin panel showing a user's conversations with ability to view and send messages.
- `DialogOverlay.tsx` — Reusable modal/dialog overlay wrapper.
- `ThemeProvider.tsx` — Dark/light mode provider.
- `Providers.tsx` — Context providers wrapper (SessionProvider from next-auth, ThemeProvider, ApprovalGate).
- `NoAccessCard.tsx` — The default (`courtroom`) `/no-access` screen for blocked accounts. "Submit an apology" opens a dialog with a pre-written apology (addressed by first name) and a copy button, to paste into the lgd-talks chat.
- `HeerenveenNoAccessCard.tsx` — The `/no-access` screen for `BLOCKED_EMAILS` entries themed `heerenveen`: a fake VAR review, then "offside, head in the clouds", a Heerenveen-vs-Ajax trophy table (historical facts only), an appeal quiz VAR always rejects, and a confession to post in lgd-talks.
- `CopyStatementDialog.tsx` — The copy-this-text-into-lgd-talks dialog both `/no-access` screens use.
- `ApprovalGate.tsx` — Redirects signed-in-but-unapproved accounts to `/pending`. UI-level only; the API guards are what protect the data.

## Patterns

- State lives in `ChatPage` and is passed down as props.
- SSE events from `/api/chat` are parsed in `ChatPage.handleSend()`. Event types: `conversation_created`, `text`, `text_break`, `tool_use`, `files`, `done`, `error`. `files` lists the downloads Claude made with `create_file`; they are put under the answer's last bubble at `done`, where the server links them too.
- `text_break` closes the current assistant bubble and opens the next one. The server emits it before each `tool_use` that interrupts text, and persists the same split: an answer that ran a tool mid-way becomes **several** assistant `Message` rows, one per bubble, with `createdAt` a millisecond apart so the reload order is deterministic.
- Session/auth via `useSession()` from `next-auth/react`.
- Sidebar navigation shows admin links conditionally based on `session.user.role === 'admin'`.
