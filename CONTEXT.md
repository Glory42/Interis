# Interis

Interis is a social film journal app. Users log watches, write reviews, follow each other, browse a catalog of Films and TV, curate lists, and maintain public profiles.

## Language

### Identity

**User**:
An Interis account — the identity record used for login, authorship, and following. Stored in the `user` table (name, email, username).
_Avoid_: account, member

**Profile**:
The mutable, user-facing side of a User: bio, location, avatar, favorite genres, theme, and admin/suspension status. One-to-one with User.
_Avoid_: account settings

**Onboarding**:
The short, skippable first-run flow a new User goes through once after sign-up: mark titles they've watched (the taste grid, saved as Interactions, which records no Activity), then follow suggested people, then land on the Following Feed. Finishing or skipping sets the Profile's `onboardingCompletedAt`; accounts that predate it were backfilled as completed.
_Avoid_: tutorial, setup wizard

**Profile Tab**:
One section of a Profile read by username — Diary, Reviews, Likes, Watchlist, Liked Reviews, Liked Lists, Lists, Top 4, Recent, Currently Watching. The in-app Profile and the widget API read them through one module (`ProfileTabsService`) with one set of paging rules.
_Avoid_: profile list, profile endpoint

### Media catalog

**Media**:
The umbrella term for "Film or Series" — used where logic, UI, or storage is genuinely shared between the two (e.g. Interaction, rating, archive browsing, detail-page layout, TMDB image urls). Lives in `modules/media`, `modules/media-interactions` and `features/media`; anything Films and TV both use goes there, not into one side.
_Avoid_: content, title (both too generic)

**Film**:
A film, TMDB-sourced and cached locally (title, release year, director, runtime, genres) the first time any user references it — never bulk-imported. The UI section is **Films**; code is `modules/films`, `features/films` and `Film*` names (ADR 0003). The wire keeps the older name: `/movies/:tmdbId` pages, `/api/movies`, the `movie` table, `movie_id` columns and `mediaType: "movie"`.
_Avoid_: movie (in new code and copy), cinema, title (title is ambiguous with the string field)

**Series**:
One TV show, TMDB-sourced and cached locally like Film (title, season/episode counts, network, status). The UI section is **TV**; code is `modules/tv` and `features/tv`, with `Series*` for one show and `Tv*` for the section or module (ADR 0003). The wire keeps the older name: `/serials/:tmdbId` pages, `/api/serials`, the `tv_series` table, `serial_*` columns and `mediaType: "tv"`.
_Avoid_: serial (in new code and copy), show in code names

**Watch Providers**:
Where a Film or Series can be streamed, rented or bought in one region, from TMDB's JustWatch data (credited in the UI). Read straight from TMDB through a 12h in-memory cache of the all-regions response, never stored in the DB; owned by `modules/media` (`WatchProvidersService`) and shown by `WhereToWatch` on the detail page.
_Avoid_: streaming services, availability

**Person**:
A cast or crew member, TMDB-sourced and cached locally (name, known-for department, popularity). Content metadata, never an Interis account — distinct from User.
_Avoid_: actor, cast member (too narrow — Person covers crew too)

### Watching & reviewing

**Diary Entry**:
A record that a user watched a Film or Series on a given date — a watch log. Stored per media type (`diary_entry` for Films, `serial_diary_entry` for Series). May optionally have a Review attached (`Review.diaryEntryId` for Film logs, `Review.serialDiaryEntryId` for Series logs). Deleting the log keeps the Review, unattached.
_Avoid_: watch, log

**Private Note**:
An optional text (up to 1000 characters) on a Diary Entry that only its owner ever sees: never in feeds, Activity metadata, public or widget reads, Reviews or admin listings. Owner reads select it explicitly; every other read leaves the column out.
_Avoid_: comment, memo

**Diary Tag**:
A short public label on a Diary Entry ("cinema", "with mom"), up to 10 per entry: trimmed, lowercased, spaces collapsed, at most 30 letters, digits, spaces, `-`, `_` or `'`. One `diary_tag` row per entry and tag, for Films and Series alike; the profile Diary filters by one and lists a user's tags with counts.
_Avoid_: label, category, hashtag

**Review**:
A write-up about a Film or Series. May be attached to the Diary Entry it was written for, or stand alone with no Diary Entry at all.
_Avoid_: rating (a separate Interaction, not a Review)

**Comment**:
A reply to a Review or a Post — a distinct model per parent, not a shared one.
_Avoid_: reply

**Interaction**:
A user's standing relationship to one Film or Series — liked, watchlisted, watched, and rating — held as one row per user+media pair and updated in place, never a history of events (`movie_interaction` for Films, `serial_interaction` for Series). Season- and episode-level variants exist for Series. A Series is watched when its watch status is completed. Liking or watchlisting adds an Activity when it newly sets the flag; explicitly undoing it removes that Activity, but an implied clear (watching takes a title off the Watchlist) does not. Writes are owned by `modules/media-interactions` (`MediaInteractionService`).
_Avoid_: reaction, status

**Up Next**:
For each Series the viewer is watching, the episode after the furthest regular-season episode they've watched, once it has aired; specials (season 0) never count. A Series whose next episode hasn't aired yet is caught up and only shows in Airing Soon. Read-only, from candidate + locale overlay queries plus cached TMDB lookups (`TvUpNextService`, `/serials/up-next`).
_Avoid_: continue watching (a section title on the page, not the concept), next episode

**Airing Soon**:
Episodes of Series the viewer is watching or has watchlisted that air in the next 14 days, by the viewer's local day. Shown with Up Next.

**Your Rating**:
A user's current rating of a Film or Series, on the 0.5–10 rocket scale: the Interaction rating, else their latest rated Diary Entry. Logging or editing their latest rated Diary Entry sets the Interaction rating to match. When the latest rated Diary Entry changes otherwise (backdated, cleared or deleted), an Interaction rating that still matched it moves to the new latest rated one; it is never cleared. Owned by `modules/media-interactions` (`YourRatingService`).

**Community Rating**:
The average of every user's Your Rating for a Film or Series, one rating per user however many Diary Entries they have. The detail page and archive listings use the same rule.
_Avoid_: average log rating

**Watch Goal**:
A user's target for one calendar year: a number of Films, a number of Series, or both, with at least one set (`watch_goal`, one row per user and year, so past years stay as history). The UI labels the Series target "TV". Progress counts distinct titles with a Diary Entry dated in that year (rewatches count once); a Series counts once it has a Series Diary Entry that year. Pace compares progress with a steady share of the target by the viewer's local day. Public on the Profile, read as a Profile Tab.
_Avoid_: challenge, reading-challenge style names

### Lists

**List**:
A user-curated, orderable collection of Films and/or Series, optionally ranked and optionally public.
_Avoid_: watchlist (Watchlist is a boolean Interaction flag, not a List)

**List Entry**:
One Film or Series' membership in a List, carrying its position, an optional note, and who added it.
_Avoid_: list item

**List Collaborator**:
A User the List's owner has invited to edit it with them (up to 10 per List). An invitee becomes a collaborator by accepting, or declines; a collaborator can leave and the owner can remove them. Collaborators add, remove and reorder List Entries and edit their notes; they and pending invitees see the List even while it is private; only the owner renames it, changes its visibility or ranking, deletes it, or manages collaborators. The one rule set lives in `modules/lists` (`list-access.policy`, `ListAccessService`). A shared List also shows on the collaborator's Lists Profile Tab.
_Avoid_: co-owner, member, editor

### Social & activity

**Follow**:
A one-directional relationship where one user (the follower) subscribes to another (the followee). Not required to be reciprocal.
_Avoid_: friend, connection

**Activity**:
A record of one discrete user action — logging a Diary Entry, writing a Review, liking or watchlisting a Film/Series, following a user, creating a List, liking a Review, commenting, or posting. Stored as a row in the `activity` table (`type` enum) and is the raw material the Following Feed is built from.
_Avoid_: event, log entry (ambiguous with Diary Entry)

**Post**:
A short, Twitter-style standalone update a user writes, optionally attached to one Film or Series.
_Avoid_: status, tweet

**Following Feed**:
The personalized, authenticated activity stream showing Activities from the users the viewer follows (plus their own), scoped via the Follow relationship. Shown as Feed Rows split into the viewer's days. Backs `GET /api/social/feed/grouped`.
_Avoid_: feed (too ambiguous alone — always qualify as "Following Feed" or "Trending Now")

**Follow Suggestion**:
A user the viewer might want to follow, ranked by taste overlap (titles both watched or rated, closer ratings weighing more), falling back to the most followed and most active users. Never someone already followed, blocked either way, muted, suspended or inactive. Backs `GET /api/social/suggestions`, used by Onboarding and the empty Following Feed.
_Avoid_: recommended users, friend suggestions

**From People You Follow**:
What the users the viewer follows make of one Film or Series, shown on its detail page to signed-in viewers: how many watched it, the average of their Your Rating, and each one's rating, like, watch date or Series watch status and latest Review. Muted, blocked and suspended users are left out. Also a "Following" sort on the title's Reviews. Owned by `modules/media` (`MediaFollowingService`).
_Avoid_: friends' ratings, social proof

**Feed Row**:
One row the viewer sees in the Following Feed or a profile overview: a title card (one person's Activities on one Film/Series, season or episode on one day), a plain Activity, or a folded run of one person's same-day likes, watchlist adds, follows, list creations, or one show's seasons and episodes. Days are the viewer's local days (their IANA time zone, UTC if unknown); the API folds and pages rows, the web only renders them.
_Avoid_: entry, item (an item is one Activity before grouping)

**Trending Now**:
TMDB's industry-wide popularity ranking for Films and Series, fetched on demand and cached locally like any other TMDB data — carries no Interis user activity and is not personalized or Follow-scoped. Shown as two separate rankings, one for Films and one for TV, never blended into a single list.
_Avoid_: Trending on Interis (a superseded, Interis-engagement-based ranking that existed alongside this rail; removed — see [ADR 0001](docs/adr/0001-global-trending-on-interis.md))

### Moderation & trust

**Block**:
A relationship one user places on another that removes any Follow between them and hides each one's activity from the other's Following Feed.
_Avoid_: ban (a platform-wide restriction is Suspension, not Block)

**Mute**:
A one-directional relationship, distinct from Block, that hides another user's activity from the viewer's Following Feed without touching Follows or affecting the muted user.
_Avoid_: block (Mute and Block are separate relationships)

**Report**:
A user's flag of a Review, Post, comment, or List for moderator review, snapshotting the content at submit time so it stays reviewable even if the original is later edited or deleted.
_Avoid_: flag

**Moderator Action**:
An admin's removal of a Review, Post, Comment or List, from the admin panels or the report queue alike: removes the content, resolves every pending Report on it and writes an audit entry, as one operation (`ModeratorActionService`).
_Avoid_: takedown, admin delete

**Suspension**:
An admin-applied, platform-wide restriction on a Profile (`isSuspended`) — distinct from Block/Mute, which are relationships between two ordinary users.
_Avoid_: ban, block

### Sharing

**Link Preview**:
The title, description and image a chat app or social network shows for a shared Interis link. Served to link-preview bots by the web app's Pages Function from the API's `/api/public/meta/*`; browsers get the same text from each route's `head()`. Only public content has one.
_Avoid_: embed, unfurl (both name what the other app does with it)

**Share Card**:
The generated 1200×630 JPEG a Link Preview shows for a Review, List, Profile, Film, Series or Year in Review, rendered on the API (`infrastructure/share-cards`, one renderer per card type) and kept well under 300 KB so every chat app unfurls it. Served at `/api/public/og/<kind>/<id>.jpg`; the older `.png` URLs redirect there.
_Avoid_: og image, thumbnail

**Year in Review**:
A public recap of one user's calendar year (UTC dates), read from their Diary Entries: Films and Series watched, hours, months, the longest streak of consecutive days with a Diary Entry, first and last watch, top genres, directors and decades, highest-rated and most rewatched titles, their average rating against the Community Rating of the same titles, Reviews written, public Lists created, new Follows, and the year's Watch Goal. The current year reads as "so far"; an empty or thin year gets a short version. Hours are Film runtime per Diary Entry (rewatches count again) plus each Series episode ticked as watched that year (by when it was ticked) times the Series' episode runtime. Hidden while a Suspension is in effect. Viewer-independent and cached in-process; owned by `modules/year-review` and shown at `/profile/:username/year/:year` with its own Share Card.
_Avoid_: wrapped (another product's name). "Recap" is fine as its short name (the `recap` card kind, `Recap*` components).

### Notifications

**Notification**:
A record that another user's action (follow, like, comment, a List Collaborator invite or its acceptance) or a moderator's removal of their content is relevant to a user and awaits their attention, with its own read/unread state. Distinct from Activity, which is the public record of the action itself regardless of who it's relevant to.
_Avoid_: alert

**Push Subscription**:
One browser or installed app a user turned push on for (`push_subscription`, at most 10 per user). Every new Notification is also sent to each of the recipient's Push Subscriptions as a Web Push, unless the recipient turned that category off in their push preferences (follows, likes, comments, moderation). The bell itself is unaffected by those preferences.
_Avoid_: device token, registration
