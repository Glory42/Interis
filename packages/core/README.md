# @interis/core

Platform-neutral pure rules shared by the API and web app (and future native clients): no DOM, Node, Bun or database APIs.

- `src/share-meta.ts` — link-preview copy builders, recap share text/card stats, and share-card paths.

Keep this package dependency-free (or at most type-only) so Bun, Vite, Metro and Cloudflare Workers can all import it directly.
