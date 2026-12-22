---
name: commit
description: Commit code changes with conventional commit messages using Interis project scopes. Use when the user says "commit", "commit this", "save changes", or "/commit". ALWAYS use this skill for commits — never add Co-Authored-By lines.
---

# Conventional Commit Skill — Interis

Create git commits following Conventional Commits with project-specific domain scopes.

## Commit Format

```
<type>(<scope>): <description>

<optional body>
```

## Types

| Type | When to use |
|------|-------------|
| `feat` | New feature or capability |
| `fix` | Bug fix |
| `refactor` | Code restructuring without behavior change |
| `style` | CSS, Tailwind, visual changes — no logic change |
| `chore` | Build config, dependencies, tooling, cleanup |
| `perf` | Performance improvement |
| `test` | Adding or fixing tests |
| `docs` | Documentation only |

## Domain Scopes

| Scope | Covers |
|-------|--------|
| `diary` | Watch log CRUD, log dialog — `apps/api/src/modules/diary/`, `apps/web/src/features/diary/` |
| `interactions` | Per-title like / watchlist / rating state — `modules/interactions/`, `modules/media-interactions/`, `features/interactions/` |
| `reviews` | Reviews, comments, likes — `modules/reviews/`, `features/reviews/` |
| `posts` | Short posts with comments/likes — `modules/posts/`, `features/posts/` |
| `feed` | Social feed assembly and display — `modules/social/` (feed services/helpers), `features/feed/` |
| `social` | Follow graph, activity insertion — `modules/social/`, `features/social/` |
| `films` | Film search, detail, archive, film pages — `modules/films/`, `features/films/` |
| `tv` | TV series search, detail, archive, season/episode tracking — `modules/tv/`, `features/tv/` |
| `media` | Code shared by Films and TV (archive, detail layout, TMDB image urls) — `modules/media/`, `features/media/` |
| `search` | Global search — `modules/search/`, `features/search/` |
| `profile` | Public profile pages, tabs, stats, top picks — `modules/users/`, `features/profile/` |
| `users` | Account data, profile settings API — `modules/users/` |
| `settings` | Settings pages — `features/settings/` |
| `theme` | Theme registry, CSS tokens, picker — `features/theme/`, `public/theme-registry.js`, `index.css` theme blocks, `users/constants/theme.constants.ts` |
| `public` | Read-only widget endpoints — `modules/public/`, plus the developer page `features/developer/` |
| `auth` | Authentication, sessions, guards — `modules/auth/`, `commons/auth/`, `commons/middlewares/requireAuth.ts`, `features/auth/`, `lib/router/auth-guards.ts` |
| `people` | Director/actor pages — `modules/people/`, `features/people/` |
| `lists` | User-curated lists — `modules/lists/`, `features/lists/` |
| `notifications` | Notification inbox and unread counts — `modules/notifications/`, `features/notifications/` |
| `moderation` | Blocks and mutes — `modules/moderation/`, `features/moderation/` |
| `reports` | User content reports and the admin review queue — `modules/reports/`, `features/reports/` |
| `admin` | Admin dashboard, audit log, cache/media/community tools — `modules/admin/`, `features/admin/` |
| `data-transfer` | Data import/export — `modules/data-transfer/`, `features/data-transfer/` |
| `viewer-status` | Viewer's per-title status lookups — `modules/viewer-status/`, `features/viewer-status/` |
| `uploads` | Signed R2 upload flow — `modules/uploads/`, `features/uploads/` |
| `landing` | Signed-out landing page — `features/landing/` |
| `rating` | 0.5–10 rocket rating input and display — `components/film/rating/` (`LaunchTrack`, `RocketDisplay`), `lib/rating.ts` |
| `tmdb` | TMDB client and caching — `apps/api/src/infrastructure/tmdb/` |
| `ui` | Shared Radix/shadcn primitives — `apps/web/src/components/ui/` |
| `db` | Drizzle schema, migrations — `apps/api/src/infrastructure/database/`, `apps/api/drizzle/` |
| `api` | Cross-cutting backend changes — `src/index.ts`, middleware, commons, routing |
| `web` | Cross-cutting frontend changes — routing, query client, api-client |
| `docs` | Public API documentation site — `apps/docs/` |
| `legal` | Legal pages, compliance register/inventories, legal skills/tools — `apps/web/src/features/legal/`, `apps/web/src/routes/legal/`, `docs/legal/`, `tools/legal-audit.ts` |
| `config` | Build config, tsconfig, drizzle.config, vite.config |
| `e2e` | Playwright smoke tests — `apps/e2e/` |

If changes span multiple areas, use the primary one. For broad cross-cutting changes, omit the scope.

## Rules

1. **Description**: lowercase, imperative mood, no period. Max 72 chars.
2. **Body**: recommended for non-trivial commits — explain *why*, not what.
3. **No Co-Authored-By**: Never add co-author lines.
4. **Scope from diff**: Always read `git diff --staged` to determine the correct scope.
5. **One concern per commit**: If changes touch unrelated areas, split into separate commits.
6. **Specific files**: Stage with `git add <specific files>`, never `git add .` or `git add -A`.
7. **docs/ check**: If the diff changes a public API route, DB schema, or feed metadata shape, check the relevant file in `apps/docs/src/content/docs/` and update it if it's now out of date. Stage the updated doc alongside the other files.
8. **Migration check**: If a Drizzle entity changed, confirm a migration was generated (`pnpm --filter @interis/api exec drizzle-kit generate`) before committing the schema file.

## Workflow

1. `git status` — see what changed
2. `git diff --staged` (or `git diff` if nothing staged) — understand the change
3. `git log --oneline -5` — match recent commit style
4. Determine type + scope from the diff
5. Stage relevant files: `git add <specific files>`
6. Commit with heredoc:

```bash
git commit -m "$(cat <<'EOF'
type(scope): description

Optional body explaining why.
EOF
)"
```

## Examples

```
feat(diary): add rewatch toggle and like button to log movie modal
fix(feed): guard non-uuid diary_entry entity ids in review context builder
refactor(tv): replace SeasonEpisodeReviewDialog with shared LogMediaDialog
feat(rating): replace ratingOutOfFive with real 0.5-10 scale across all modules
fix(tv): include mediaSource in onConflictDoUpdate target for season reviews
feat(social): emit liked_movie activity when user likes a serial season
style(ui): tighten spacing on FeedActivityCard poster thumbnail
chore(db): add serial_season_interactions migration
docs(public): document season/episode feed activity metadata shape
fix(profile): resolve tv_season and tv_episode review detail by mediaSourceId
feat(public): add serials-progress endpoint to public widget API
refactor(feed): extract toSeasonEpisodeLabel helper in FeedActivityCard
```
