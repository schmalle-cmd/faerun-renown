# Faerûn Renown · 1492 DR — repository instructions

## Scope and baseline
- Continue the existing `schmalle-cmd/faerun-renown` repository, not a rewrite or a second module. Module ID `faerun-renown`; Foundry VTT 14, D&D5e 6.1.2 / 2024 rules. Last user-confirmed working release: v0.7.1. Inspect actual HEAD, `module.json`, current git status, README (latest sections take precedence), and CI before changing anything. Do not downgrade newer work.
- Product owner communicates in German; use German UI and documentation consistent with existing code, preserve English canonical faction names and classic titles. Code identifiers in English.
- Goal: meaningful, distinctive faction rewards for a Waterdeep West-Marches guild campaign, extensible to Faerûn. Read `docs/FACTION-REWARDS-PLAN.md` before implementing. Rivalries, alliances, relationship graphs and automatic cross-faction Renown are explicitly out of current scope.

## Data compatibility and safety
- Preserve all existing faction IDs, perk IDs, world setting keys, rank thresholds (0/3/10/25/50; classic five factions also have rank at 1), Renown ledger, usage counts, history, quests, rank notification privacy and local overrides. No reset, silent migration, or overwriting of saved GM customizations. New IDs must be stable, unique in context, not derived from translated display text. Inspect actual schema and tests, do not infer schema from this file.
- Preserve the real imported `data/wiki-organizations.json`, starter data, historical overlays and geography. The catalog was 2,532 entries at handoff; avoid fixed catalog-size assertions. Never replace the imported data with an empty seed or regenerate it as part of feature development. Historical status assumptions (Aktiv*) are not canonical evidence; explicit historical evidence and GM overrides take precedence. No new wiki scan needed for this work.
- Reuse the current profile/editor/usage/backup/dashboard/sheet/quest architecture. Relevant starting points: `src/profiles.mjs`, `src/expanded-profiles.mjs`, `src/waterdeep-profiles.mjs`, `src/core.mjs`, `src/editor-data.mjs`, `src/editor.mjs`, `src/usage.mjs`, `src/dashboard.mjs`, `src/sheet.mjs`, `src/backup.mjs`, `src/main.mjs`, `src/quest-app.mjs`, `src/rank-notifications.mjs`. Verify filenames/interfaces in checkout.
- GM authorizes and records all reward redemptions; player-facing views read-only unless explicitly approved later. World settings are not a confidentiality boundary. Preserve current sheet visibility and chat visibility rules. Escape user-controlled strings in HTML/chat. Never auto-grant items, currency, spells, permanent bonuses, proficiency, faction membership or effects in first release. No arbitrary compendium UUID assumptions. Avoid double redemption; do not report success until persistence succeeds. Explicitly document non-transactional multi-GM limitations.
- Crafting: Fabricate / KCTG campaign workflow; recipes acquired through books. Rewards must respect tools, materials, recipes, normal item prices except explicitly defined discount, and GM availability. No automatic crafting unlock or spawning items. No dependency on optional modules unless approved.
- Keep canon and original homebrew separate. Verify factual claims against accessible sources and cite links, do not invent canon or reproduce source prose. Use original reward text. No external API required at runtime.

## Working agreement
- Work in reviewable increments. First inspect and summarize the code/data baseline; run baseline tests and note failures. Then implement only the agreed milestone. Add regression tests for new behavior and existing data, update README with current behavior/limits. Keep changes focused, no broad refactor or new dependency without reason.
- Node.js 22 and Python 3; match `.github/workflows/release.yml`. Run all existing and added tests, e.g. from repo root:
  ```sh
  set -e
  for t in tests/test_*.mjs; do node "$t"; done
  for t in tests/test_*.py; do python3 "$t"; done
  git diff --check
  ```
  Inspect test conventions and CI; add new tests to explicit workflow list if needed. Distinguish real Foundry live tests from mocks. If tests cannot run, report exact limitation, do not claim passed.
- Prefer working branch and review diff. Never push, tag, publish a release or change remote history automatically. Current release workflow publishes on `v*` tags; manifest and download version must match eventual approved tag. Keep stable manifest URL. Leave release decision to user. No credentials, backups, logs, scan caches or personal campaign data in commits.
- At completion report changed files, behavior, migration impact, test results, manual Foundry verification steps, and known limitations. Do not claim completion of future milestones.
