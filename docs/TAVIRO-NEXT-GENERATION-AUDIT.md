# TAVIRO — Next-generation product and release audit

Audit date: 2026-12-12  
Baseline: `main` after Reward Center PR #183 (merge commit `8cb461aabdba383d9697623f72f8e193e6d48767`).

This is a repository/source audit. It does not claim that Supabase migrations or Edge Functions are deployed, that a production database has the expected grants, or that physical-device testing has passed.

## Executive decision

TAVIRO has a substantial solo-game foundation, local progression, a large cosmetic catalogue, nine locale dictionaries, PWA/offline support and account/cloud-save foundations. It is not yet a complete live competitive game. The highest-priority gap is not adding more leaderboard UI: it is producing a trustworthy, server-validated result from the actual solo game.

The next release should be treated as a coordinated product refresh, not a cosmetic patch. The entire player-facing experience should move to one coherent TAVIRO design system while preserving the existing game simulation and working progression paths until regression tests prove a change is safe.

## Verified current state

### Playable game and progression
- Browser-first solo survival is the advertised first-release mode; offline/local play is supported.
- The game includes canvas combat, enemy archetypes, bosses/events, scrap/XP, upgrade choices, combos, persistent Scrap Core progression, achievements, daily/weekly missions and local save import/export.
- The launch cosmetic catalogue contains 166 visual-only rewards and eight rarity/mineral classes.
- The Reward Center was added by PR #183. The capsule engine and existing earn paths were reused rather than replaced.
- The galaxy arrival transition is configured for 7.2 seconds in PR #183.
- Vibration settings/copy and Android permission handling have code and automated checks. Automated emulation does not prove physical-device haptics.

### Localization
- Nine supported locales are present: English, Turkish, Brazilian Portuguese, Spanish, Russian, Indonesian, German, French and Japanese.
- There are dedicated locale modules/tests for cosmetics, capsules, vibration, profile, legal/support and other UI.
- Automated dictionary coverage is not the same as a complete visual/native-language review of every page, modal, dynamic message, error, empty state and small-screen layout.

### Accounts, cloud and offline
- Supabase auth/profile/cloud-save foundations, account deletion code/migration, PWA manifest and service worker exist in the repository.
- Repository source does not establish that every production migration/function is deployed or that two-account/two-device isolation, deletion, recovery and conflict handling have passed against the configured live project.
- The site is a PWA/web app; repository build scaffolding is not proof of a signed store-ready Android APK or iOS IPA.

## Critical competitive-integrity findings

### Solo/casual scoreboards
- The browser previously sent client-owned score, level and survival duration to the database.
- The repository now disables that submission path and revokes execution on the legacy score/progression/region/country write RPCs.
- Player, country and region public leaderboard RPC access is also revoked by the checked-in lockdown migrations.
- This is the correct fail-closed state. Historical client-reported rows are not verified competition records and must not be silently promoted.

### Ranked
- Ranked database tables, rating functions, season structures and an `online-match` Edge Function exist in source.
- The checked-in release docs say the Edge Function is a simplified multiplayer simulation and is not the actual solo combat simulation.
- The player-facing Ranked control is hidden. In `js/online-hub.js`, Ranked requests are coerced to the casual/player scope, and the early casual-submissions-disabled guard returns before the Ranked RPC branch. Therefore the current UI cannot display a real Ranked leaderboard through that path.
- The source tests intentionally enforce this hidden/locked state.
- No evidence in the repository proves production deployment/configuration or a complete two-player end-to-end Ranked session.

**Decision:** do not expose a “verified”, “live”, Global, Türkiye or Friends competitive board yet. A server-simulated duel and a server-validated solo-survival leaderboard are different products; the game must explicitly choose which competition it is offering. The intended first competitive leaderboard should rank completed solo runs using the actual TAVIRO ruleset, not the simplified duel simulation.

### Co-op
- Co-op architecture and server code exist, but the current first-release UI labels it coming soon.
- No verified two-device end-to-end Co-op release evidence is recorded. Keep it unavailable until its UI, deployed backend, reconnect policy and two-client tests are complete.

## Front-end audit

- `index.html` currently contains 184 element IDs and combines the main menu, game HUD, Reward Center, skin collection, pause/settings, upgrades, death screen, meta progression, account, online board and intro surfaces in one document.
- `css/ui.css` is approximately 137 KB and contains many accumulated selectors/media rules. `css/style.css` and page-specific styles add further layers.
- The game runtime is modular, but much of the screen composition and styling is accumulated in a large single-page shell. This increases the chance of inconsistent spacing, duplicated rules, overlapping mobile panels and one-screen fixes breaking another screen.
- The current home screen still reads as a compact game menu rather than a complete premium pilot command interface. The online panel is a paused placeholder, not a functional competitive hub.
- The redesign must cover every player-facing state: first launch/onboarding, home/hangar, pre-run loadout/mission selection, in-run HUD, pause, upgrade choice, run-end/death, career/progression, Reward Center, cosmetic collection/equipment, account/profile, online/rankings, settings, intro, empty/loading/error/offline states and legal/support surfaces.
- Do not redesign only the landing panel while leaving secondary screens visually old. All screens must share the same components, tokens, typography, responsive rules, interaction states and localization standards.

## Next-generation product plan

### Phase A — one complete front-end system
1. Establish shared design tokens, typography, spacing, surfaces, borders, elevation, focus states, motion rules and responsive breakpoints.
2. Refresh all player-facing screens and all states using the same visual language. Keep the original TAVIRO logo artwork.
3. Rework navigation and information hierarchy so players can reach Play, Hangar/Rewards, Collection, Career, Rankings, Account and Settings without modal overload.
4. Rebuild the mobile experience first, then desktop; test narrow phones, landscape, tablet and desktop.
5. Keep all nine locales complete, including dynamic copy, errors, loading/empty states, capsule lore, cosmetic names/types/descriptions and accessibility labels.
6. Preserve gameplay rules, reward odds, progression economy, save keys and account semantics unless a separately tested change is approved.
7. Add visual regression/screen coverage and keyboard, reduced-motion, contrast and touch-target checks.

### Phase B — real competitive scores
1. Select and version the exact solo ruleset used for ranked runs.
2. Create a short-lived authenticated run session with a server-issued ID, seed and build/ruleset version.
3. Send bounded player input intents, not client-reported score, level, kills, survival time, drops or reward totals.
4. Simulate or deterministically replay the actual solo game rules on trusted server infrastructure with server time and bounded ticks.
5. Validate movement, firing cadence, enemy spawns, damage, pickups, upgrades, bosses, survival and end conditions.
6. Finalize a result once, atomically and idempotently; bind it to one account/run/ruleset. Add replay protection, rate limits, audit signals and abuse handling.
7. Keep historical client-reported data separate. Add integration tests against a configured Supabase test project.
8. Only then enable Global, Türkiye, Friends and seasonal verified boards. Publish clear rules, tie-breaks, privacy controls and trust labels.

### Phase C — game feel and retention quality
- Polish the existing capsule sequence: immediate logo visibility, clear charge feedback, rarity identity, readable pacing, short reward reveal gap, audio/haptics and reduced-motion fallback.
- Design transparent available/empty/duplicate-compensation states. Never imply a reward was granted when it was not.
- Improve reward collection, equip, discovery and career goals without changing reward odds or economy by accident.
- Validate boss/event fairness, build variety and progression pacing with repeatable seeded and human playtests before balance changes.

### Phase D — release validation
- Wait for main-branch deployment and all post-merge workflows to finish.
- Verify production migration/function versions and grants; test two separate accounts and devices.
- Perform physical Android checks for vibration, PWA install/update/offline launch, audio, performance and long sessions. Test iOS where supported.
- Complete human playtests and a nine-locale visual review. Record evidence against a specific commit.
- Do not call the release finished until the open human/device/backend gates are closed.

## Non-negotiable safeguards

- No fake live player counts, placeholder ranks presented as real, fabricated country totals or “verified” labels without server evidence.
- No client-owned score/rating/winner/reward writes.
- No pay-to-win or paid random rewards.
- No changing the core solo simulation merely to make UI work.
- No mass CSS/DOM replacement without regression coverage.
- Keep the original TAVIRO logo asset and working offline/local play intact.
- Every release claim must distinguish source code, automated test evidence, deployed-backend evidence and physical-device/human evidence.
