<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture Decisions

- **Static Local Data Source (`src/data/lost-phone-data.json` + `src/data/serbData.ts`):** Load all phone content exclusively from local JSON with empty-state defaults and no backend, auth, analytics, or external CDNs.
- **Live weather (owner request, Dec 2026):** The Weather app is the one exception to local-only data: it reads Open-Meteo (`src/lib/liveWeather.ts`, free, no key, called from the browser, cached 10 minutes) and falls back to the sample values in `phoneContent.ts` when it cannot reach it, saying so on screen.
- **iPhone Experience Shell (`src/components/iphone/` + `src/components/apps/`):** Keep the hardware frame, wallpaper, lock/home screens, and 5 app modules (WhatsApp, Discord, Notes, Photos, Files) separate from data so each simulated app stays modular.
- **Framed phone on every screen:** Always draw the iPhone in its frame (owner request, Dec 2026), scaled uniformly to the stage measured by `src/lib/stageInsets.ts` (visible viewport minus bars pinned over the page, plus device safe areas as stage padding). The side button turns the screen off and on; the volume buttons step the Music media volume with an iOS-style pill.
- **Phone appearance tokens:** Keep wallpaper, hardware, glass, widget, and illustrated app-icon colors in the global semantic theme (`src/styles.css`), so the simulated screens stay visually consistent.
- **Shared phone routing:** The pathless `_phone` layout route mounts the one PhoneExperience shell for the index and Discord destination routes, so deep links keep phone framing and moving between them keeps phone state. Do not mount the shell per route.
- **Story (`src/lib/story.ts`, `src/components/story/`):** The cohort 9 experience Saud approved (version 14, January 2027). One `step` runs the path: code, call, choice, photos, week, line, card, done. It is kept in localStorage under `serb.story9`, so a reload resumes at the last finished step. The code is Saud's scan time plus three hours; the scan time differs per phone (`variant`) and Noura's chat fills `{scan}` from it, so change them together. The attendance facts live on `EndCard.tsx`; change one only when Saud confirms it.
- **System-shell presentation:** Keep decorative icons separate from the five functional app modules, derive unread badges from parsed chat messages, and retain the home underneath app-motion layers for reversible icon-origin transitions.
- **Lama's call (`src/lib/whatsappSession.ts`):** It rings when the file opens (step `call`), not on a timer after unlock. It counts only once it ends, is declined or is not answered, so a reload during it rings again. Read chats stay in the same browser-hydrated store; storage failures fall back to memory.
- **Message-time display:** Format JSON message and notification times through one browser-safe helper, preserving non-time labels and keeping the live lock clock separate.

- **Discord navigation:** Parse categories, channel kinds and unread flags into the browser-safe Discord data model; keep list/chat presentation state local while channel selection updates the existing phone route. Voice selections never navigate.
- **WhatsApp profiles and ordering:** Reuse the profile view for contacts and groups, expose only parsed member roles and media flags, and sort a copy of chats by pinned status and data date/time so live call messages move without mutating story data.

- **Files display:** Parse ordered folder/file metadata separately from the locked-file session so presentation changes never alter passcode or reveal rules.
- **Notes body presentation:** Split the body at its first newline for title styling while the full detail container retains byte-for-byte body text; original JSON titles remain lookup keys.
- **Photo presentation:** Filter missing image URLs before indexing/counting, keep the grid mounted beneath the viewer, and derive close motion from its selected cell so notification indices and swipe navigation share one display order.
- **Phone motion:** Use shared fade/zoom keyframes and version-guarded app animations; retain dismissed banners briefly for exit motion without changing session timers or navigation rules.
- **Icon artwork:** Render home, dock and notification glyphs through shared inline SVG artwork with isolated artwork tokens; keep bounds, labels, badges and interactions in the existing callers.
- **System apps (`src/components/apps/system/`):** Every home, dock and Spotlight icon opens a real app built on the shared `kit.tsx` primitives. Their content lives in `src/data/phoneContent.ts`; story apps keep reading `lost-phone-data.json`. Cross-app links go through `PhoneLaunchTarget.focus`.
- **Session stores (`src/lib/phoneStore.ts`):** Visitor changes (settings, sent messages, new notes, mail flags, alarms, events, camera shots) live in small external stores, persisted to sessionStorage where safe. They never write to story data, so the call and the locked file behave exactly as before. Answers to typed messages (`src/lib/whatsappDrafts.ts`) add to the unread badges only when their chat is closed.
- **Reminders and back:** `useStoryNudge` points to the next step after a pause, twice at most per step, never during the call or over typing. The browser's back button closes one screen through `phoneBack.ts` and never leaves the phone; a new screen that covers another registers with `usePhoneBack`.
- **Names and secrets:** Only the approved characters appear (see `EVERYONE` in `full-functionality.test.tsx`); the cohort 8 characters stay in their own story. Write «شهد» without a family name. Never add the academy logo, real chat messages, what happens on Tuesday, or Serb meeting times. Tests cover the names and the old content.
- **«هولبيرتونيات» (`src/data/holbertonyat.ts`, `src/components/apps/yat/`):** Three trial apps of one idea, until the owner picks one: `yat-tear`, `yat-zine`, `yat-scene`. Content, paper art (`paper.ts`) and the opened sheets (`shared.tsx`) are shared; an app file holds only its layout and movement, so fix content or a sheet once. `index.ts` says how to drop one. They open from the home screen only after the story and stay out of Spotlight. Attendance rules stay in «الزبدة». Never present an invented anecdote as real. «الصومعة» is a study area with joined tables: never draw religious symbols, towers or books for it. «بير» appears only inside «بير تو بير». `isTrialLink` in `PhoneExperience.tsx` skips the story on branch previews and `?try=1`; remove it before merging to `main`.
- **WhatsApp look:** Visuals follow the lostphonesa.com reference (true-black iOS WhatsApp): colors live in the `--whatsapp-*` tokens and `.wa-*` classes in `src/styles.css`. Content still comes only from `lost-phone-data.json`; restyles never touch it.
