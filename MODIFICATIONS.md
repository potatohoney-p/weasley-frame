# Modifications

This file is the modification notice for this repository under section 5(a) of
the GNU Affero General Public License v3.0. It lists, with dates, every change
made to the upstream work.

- Upstream work: [BigSet](https://github.com/tinyfish-io/bigset-oss) by TinyFish
  and the BigSet contributors, licensed under AGPL-3.0.
- Upstream base: commit `16d5849201a3852b00721a0b8cc493a0c0b14a50` (2026-07-30).
- Modified by: potatohoney-p. Modifications are licensed under AGPL-3.0.
- The upstream git history was not carried into this repository. The first
  commit here, `adf511c`, is the imported upstream tree with the changes listed
  below.

How this list was produced:

- Import commit: `git diff --no-index --numstat -M <upstream 16d5849 tree> <adf511c tree>`
  on trees exported with `git archive`.
- Later commits: `git log --reverse adf511c..0974b63` and
  `git show --numstat -M <commit>` for each non-merge commit; merge commits are
  checked with `git show --cc --name-only`.
- Dates are commit author dates. Line counts are added/removed lines as
  reported by git. "Excluding
  lockfiles" means `package-lock.json` and `bun.lock` are counted separately.
- Changes made after `0974b63` are summarized at the end and recorded in the
  git history.

## Import

### 2026-08-01 - `adf511c` chore: rebrand repositories and reset git metadata

Imported the upstream tree at `16d5849` with these changes:

- Renamed the project from BigSet to honey-frame in identifiers, package names,
  text and logo file names.
- Removed the upstream `LICENSE` (AGPL-3.0), and removed the license badge, the
  License section and the links to the upstream repository from `README.md`.
  The upstream `LICENSE` was restored on 2026-12-21 (see below).
- Removed the `license` fields of all third-party package entries in
  `backend/package-lock.json` (656 upstream, 0 after import). The lockfile was
  regenerated in `53c6a7e` and has them again.
- Re-serialized some files (byte-order marks, JSON indentation).

Files that differ from upstream `16d5849` (+/- lines):

- `.github/workflows/build-release-artifacts.yml` +6/-5
- `.gitignore` +3/-3
- `AGENTS.md` +1/-1
- `CLAUDE.md` +4/-3
- `LICENSE` removed, -543
- `README.md` +44/-58
- `backend/CLAUDE.md` +3/-2
- `backend/README.md` +1/-1
- `backend/package-lock.json` +4/-659
- `backend/package.json` +39/-39
- `backend/src/email/templates/dataset-ready.ts` +7/-7
- `backend/src/env.ts` +3/-3
- `backend/src/keychain-server.ts` +4/-3
- `backend/src/local-credentials.ts` +4/-4
- `backend/src/local-keychain-client.ts` +2/-2
- `backend/src/mastra/tools/investigate-tool.ts` +2/-2
- `db/init.sql` +2/-1
- `docker-compose.dev.yml` +10/-9
- `frontend/README.md` +2/-2
- `frontend/app/dashboard/page.tsx` +4/-4
- `frontend/app/dashboard/settings/layout.tsx` +3/-3
- `frontend/app/dataset/[id]/page.tsx` +2/-2
- `frontend/app/dataset/new/page.tsx` +3/-3
- `frontend/app/global-error.tsx` +2/-2
- `frontend/app/layout.tsx` +5/-4
- `frontend/app/page.tsx` +6/-6
- `frontend/app/setup/page.tsx` +10/-9
- `frontend/bun.lock` +3/-2
- `frontend/components/ThemeToggle.tsx` +4/-3
- `frontend/components/settings/LocalCredentialsPanel.tsx` +7/-6
- `frontend/components/table/use-persisted-widths.ts` +3/-2
- `frontend/convex/auth.config.ts` +2/-2
- `frontend/convex/datasetRows.ts` +2/-2
- `frontend/convex/lib/authz.ts` +5/-4
- `frontend/convex/lib/quota.ts` +2/-2
- `frontend/lib/app-auth.tsx` +5/-4
- `frontend/lib/openrouter-oauth.ts` +3/-2
- `frontend/package.json` +41/-41
- `frontend/public/BigSetLogoDarkBG.png => frontend/public/honey-frame-logo-dark-bg.png` (binary, renamed, content unchanged)
- `frontend/public/BigSetLogo.png => frontend/public/honey-frame-logo.png` (binary, renamed, content unchanged)
- `makefiles/Makefile` +7/-6
- `scripts/build-release.mjs` +14/-13
- `scripts/verify-authz.sh` +3/-3

## Post-import changes

### 2026-08-02 - `53c6a7e` Launch the Weasley Frame open-source edition

Renamed the project from honey-frame to Weasley Frame; added the `weasley-frame`
npm launcher (`bin/weasley-frame.mjs`) with `tests/cli.test.mjs`, the root
`package.json` and the npm publish workflow; replaced the upstream README with a
rewritten one; added an Apache-2.0 `LICENSE` and a NOTICE (both replaced on
2026-12-21), CODE_OF_CONDUCT, CONTRIBUTING and SECURITY files; added an XLSX
writer to `frontend/lib/export.ts`; replaced logos and images; removed
`frontend/bun.lock`, `golden-images.yaml` and unused starter assets.

75 files, +1048/-838 lines excluding lockfiles; lockfiles +9156/-9497; 8 binary files.

- `.github/CODEOWNERS` +2/-9
- `.github/workflows/build-release-artifacts.yml` +5/-5
- `.github/workflows/publish.yml` +33/-0
- `.github/workflows/secrets-scanner.yml` +1/-4
- `.gitignore` +3/-3
- `.semgrepignore` +1/-4
- `.tags.json` +2/-2
- `.yamllint` +1/-4
- `AGENTS.md` +4/-4
- `CLAUDE.md` +4/-4
- `CODE_OF_CONDUCT.md` +16/-0
- `CONTRIBUTING.md` +13/-0
- `LICENSE` +201/-0
- `NOTICE` +5/-0
- `README.md` +132/-311
- `SECURITY.md` +12/-0
- `assets/banner.svg` +0/-30
- `assets/demo-thumb.jpg` (binary)
- `assets/logo-dark.png` (binary)
- `assets/weasley-frame-hero.png` (binary)
- `assets/weasley-frame-mark.png` (binary)
- `backend/CLAUDE.md` +2/-2
- `backend/README.md` +1/-1
- `backend/package-lock.json` +9137/-8397
- `backend/package.json` +17/-3
- `backend/src/email/templates/dataset-ready.ts` +7/-7
- `backend/src/env.ts` +6/-3
- `backend/src/keychain-server.ts` +3/-3
- `backend/src/local-credentials.ts` +4/-4
- `backend/src/local-keychain-client.ts` +2/-2
- `backend/src/mastra/tools/investigate-tool.ts` +2/-2
- `bin/weasley-frame.mjs` +154/-0
- `db/init.sql` +1/-1
- `docker-compose.dev.yml` +9/-9
- `frontend/README.md` +7/-7
- `frontend/app/dashboard/page.tsx` +4/-4
- `frontend/app/dashboard/settings/layout.tsx` +3/-3
- `frontend/app/dataset/[id]/page.tsx` +2/-2
- `frontend/app/dataset/new/page.tsx` +3/-3
- `frontend/app/favicon.png` (binary)
- `frontend/app/global-error.tsx` +2/-2
- `frontend/app/layout.tsx` +4/-4
- `frontend/app/page.tsx` +5/-6
- `frontend/app/setup/page.tsx` +12/-21
- `frontend/bun.lock` +0/-1100
- `frontend/components/BrandMark.tsx` +22/-0
- `frontend/components/ThemeToggle.tsx` +3/-3
- `frontend/components/settings/LocalCredentialsPanel.tsx` +9/-18
- `frontend/components/table/use-persisted-widths.ts` +2/-2
- `frontend/convex/auth.config.ts` +2/-2
- `frontend/convex/datasetRows.ts` +2/-2
- `frontend/convex/lib/authz.ts` +4/-4
- `frontend/convex/lib/quota.ts` +2/-2
- `frontend/lib/app-auth.tsx` +4/-4
- `frontend/lib/export.ts` +103/-18
- `frontend/lib/openrouter-oauth.ts` +2/-2
- `frontend/next.config.ts` +6/-0
- `frontend/package.json` +53/-41
- `frontend/public/file.svg` +0/-1
- `frontend/public/globe.svg` +0/-1
- `frontend/public/honey-frame-logo-dark-bg.png` (binary)
- `frontend/public/honey-frame-logo.png` (binary)
- `frontend/public/logos/engines/tinyfish-wordmark-dark.svg` +0/-33
- `frontend/public/next.svg` +0/-1
- `frontend/public/vercel.svg` +0/-1
- `frontend/public/weasley-frame-mark.png` (binary)
- `frontend/public/window.svg` +0/-1
- `golden-images.yaml` +0/-207
- `makefiles/Makefile` +6/-6
- `package-lock.json` +19/-0
- `package.json` +42/-0
- `scripts/build-release.mjs` +38/-15
- `scripts/verify-authz.sh` +3/-3
- `scripts/with-root-env.mjs` +35/-2
- `tests/cli.test.mjs` +25/-0

### 2026-10-20 - `a506988` fix: preserve refresh cancellation and committed write outcomes

8 files, +258/-34 lines excluding lockfiles.

- `.github/workflows/test.yml` +24/-0
- `README.md` +13/-0
- `backend/package.json` +1/-0
- `backend/src/mastra/workflows/update.ts` +19/-34
- `backend/src/pipeline/concurrency.ts` +26/-0
- `backend/src/pipeline/refresh-outcome.ts` +32/-0
- `backend/tests/refresh.test.ts` +142/-0
- `package.json` +1/-0

### 2026-10-20 - `773783d` test: preserve later write failures and verify run outcomes

4 files, +45/-10 lines excluding lockfiles.

- `README.md` +2/-1
- `backend/src/mastra/workflows/update.ts` +2/-7
- `backend/src/pipeline/refresh-outcome.ts` +16/-1
- `backend/tests/refresh.test.ts` +25/-1

### 2026-10-20 - `4ba1f29` feat: add deterministic offline dataset quality evaluation

12 files, +700/-2 lines excluding lockfiles.

- `.github/workflows/dataset-quality.yml` +29/-0
- `README.md` +24/-1
- `backend/README.md` +99/-1
- `backend/package.json` +3/-0
- `backend/src/evaluation/cli.ts` +19/-0
- `backend/src/evaluation/dataset-quality.ts` +208/-0
- `backend/tests/dataset-quality.test.ts` +197/-0
- `backend/tests/fixtures/quality/mixed.expected.json` +34/-0
- `backend/tests/fixtures/quality/mixed.json` +32/-0
- `backend/tests/fixtures/quality/valid.expected.json` +19/-0
- `backend/tests/fixtures/quality/valid.json` +28/-0
- `backend/tsconfig.quality.json` +8/-0

### 2026-10-20 - `9e632e1` feat: preserve captured evidence across cell updates and refreshes

26 files, +2011/-132 lines excluding lockfiles.

- `.github/workflows/test.yml` +4/-1
- `README.md` +16/-2
- `backend/src/mastra/agents/investigate.ts` +8/-3
- `backend/src/mastra/agents/refresh.ts` +10/-5
- `backend/src/mastra/tools/dataset-tools.ts` +107/-30
- `backend/src/mastra/tools/investigate-tool.ts` +2/-1
- `backend/src/mastra/tools/web-tools.ts` +99/-31
- `backend/src/mastra/workflows/update.ts` +19/-2
- `backend/src/pipeline/evidence-capture.ts` +67/-0
- `backend/src/pipeline/refresh-outcome.ts` +20/-1
- `backend/tests/cell-evidence-flow.test.ts` +95/-0
- `backend/tests/cell-evidence-mutations.test.ts` +348/-0
- `backend/tests/cell-evidence-tools.test.ts` +202/-0
- `backend/tests/cell-evidence-view.test.ts` +178/-0
- `backend/tests/evidence-agent-wiring.test.ts` +49/-0
- `backend/tests/evidence-capture.test.ts` +42/-0
- `backend/tests/fixtures/cell-evidence-store.ts` +67/-0
- `backend/tests/refresh.test.ts` +35/-1
- `docs/cell-evidence.md` +110/-0
- `frontend/app/dataset/[id]/page.tsx` +12/-17
- `frontend/components/SideSheet.tsx` +84/-31
- `frontend/components/table/types.ts` +10/-0
- `frontend/convex/datasetRows.ts` +128/-7
- `frontend/convex/lib/cell-evidence.ts` +239/-0
- `frontend/convex/schema.ts` +10/-0
- `frontend/lib/cell-evidence-view.ts` +50/-0

### 2026-10-20 - `ad2a2c7` fix: retain unconfirmed evidence writes across tool retries

7 files, +351/-21 lines excluding lockfiles.

- `.github/workflows/test.yml` +2/-1
- `backend/src/mastra/tools/dataset-tools.ts` +75/-15
- `backend/tests/cell-evidence-mutations.test.ts` +9/-0
- `backend/tests/cell-evidence-tools.test.ts` +245/-1
- `backend/tests/fixtures/cell-evidence-store.ts` +0/-1
- `docs/cell-evidence.md` +18/-2
- `frontend/convex/lib/cell-evidence.ts` +2/-1

### 2026-10-21 - `7f5f582` fix: preserve cancellation ownership across repeated runs

5 files, +264/-13 lines excluding lockfiles.

- `README.md` +5/-1
- `backend/src/abort-registry.ts` +15/-7
- `backend/src/index.ts` +8/-5
- `backend/tests/run-ownership.test.ts` +188/-0
- `docs/run-cancellation.md` +48/-0

### 2026-10-21 - `a185f51` fix: isolate ready notification failures from completed runs

3 files, +194/-24 lines excluding lockfiles.

- `backend/src/index.ts` +36/-24
- `backend/tests/terminal-notification.test.ts` +129/-0
- `docs/run-cancellation.md` +29/-0

### 2026-10-22 - `d1e17b6` fix: prepare scheduled refreshes before claiming datasets

3 files, +236/-4 lines excluding lockfiles.

- `backend/src/index.ts` +10/-4
- `backend/tests/scheduled-startup.test.ts` +186/-0
- `docs/scheduled-startup.md` +40/-0

### 2026-10-22 - `780d1bd` fix: fence scheduled refresh finalization by run ID

4 files, +315/-2 lines excluding lockfiles.

- `backend/src/index.ts` +2/-0
- `backend/tests/scheduled-finalization.test.ts` +240/-0
- `docs/scheduled-finalization.md` +52/-0
- `frontend/convex/datasets.ts` +21/-2

### 2026-10-22 - `7ecbb18` fix: reject primary-key collisions during row updates

3 files, +277/-14 lines excluding lockfiles.

- `backend/tests/row-identity.test.ts` +194/-0
- `docs/row-identity.md` +53/-0
- `frontend/convex/datasetRows.ts` +30/-14

### 2026-10-24 - `21f87ca` feat: preserve typed cell changes in audit history

4 files, +112/-0 lines excluding lockfiles.

- `backend/tests/typed-history.test.ts` +63/-0
- `docs/typed-history.md` +44/-0
- `frontend/convex/datasetRows.ts` +2/-0
- `frontend/convex/schema.ts` +3/-0

### 2026-10-25 - `3af23f7` fix: preserve stopped populate completion integrity

4 files, +173/-3 lines excluding lockfiles.

- `README.md` +4/-0
- `backend/src/mastra/workflows/populate.ts` +13/-3
- `backend/tests/populate-completion.test.ts` +121/-0
- `docs/populate-completion.md` +35/-0

### 2026-10-25 - `3fd9931` fix: count investigate inserts from confirmed write receipts

5 files, +162/-4 lines excluding lockfiles.

- `backend/src/mastra/agents/investigate.ts` +2/-1
- `backend/src/mastra/tools/dataset-tools.ts` +3/-0
- `backend/src/mastra/tools/investigate-tool.ts` +11/-3
- `backend/tests/investigate-accounting.test.ts` +117/-0
- `docs/investigate-accounting.md` +29/-0

### 2026-10-26 - `a49b861` fix: prepare manual runs before claiming datasets

4 files, +281/-13 lines excluding lockfiles.

- `README.md` +4/-0
- `backend/src/index.ts` +45/-13
- `backend/tests/manual-startup.test.ts` +180/-0
- `docs/manual-startup.md` +52/-0

### 2026-10-26 - `ab22270` fix: reject unacknowledged orphan stop recovery

3 files, +148/-0 lines excluding lockfiles.

- `backend/src/index.ts` +3/-0
- `backend/tests/orphan-stop.test.ts` +110/-0
- `docs/orphan-stop.md` +35/-0

### 2026-10-29 - `a6c1c4f` Merge pull request #2 from potatohoney-p/codex/refresh-integrity

Merge commit without conflict resolution; the changes are listed under the merged commits.

### 2026-10-29 - `d2e456a` Integrate validated lifecycle fixes and dataset quality evaluation

Merge commit. Combined diff (conflict resolution) touches: `README.md`, `backend/package.json`.

### 2026-10-29 - `05a89ee` Merge pull request #15 from potatohoney-p/integrate/verified-main-20261029

Merge commit without conflict resolution; the changes are listed under the merged commits.

### 2026-10-29 - `74ba053` docs: require coordinated backend and Convex upgrades

1 file, +36/-1 lines excluding lockfiles.

- `README.md` +36/-1

### 2026-10-29 - `0974b63` Merge pull request #16 from potatohoney-p/docs/coordinated-upgrade-20261029

Merge commit without conflict resolution; the changes are listed under the merged commits.

## 2026-12-21 - license and attribution restoration

Changes on branch `portfolio-upgrade-2026-12` (see the git history for the
commits):

- `LICENSE`: replaced the Apache License 2.0 text added in `53c6a7e` with the
  upstream GNU AGPL v3 text, byte-identical to `16d5849:LICENSE`.
- `package.json`, `backend/package.json`, `frontend/package.json` and the root
  entries of `package-lock.json` and `backend/package-lock.json`: license set
  to `AGPL-3.0-only`; `author` and `contributors` now name TinyFish and the
  BigSet contributors and potatohoney-p instead of "Weasley Contributors".
- `NOTICE`: rewritten to credit BigSet by TinyFish and the import commit.
- `README.md`: origin note, AGPL-3.0 badge and License section with the
  section 13 network-use note; a run-lifecycle paragraph that had ended up
  under "License" moved back to "Refresh correctness".
- `CLAUDE.md`, `CONTRIBUTING.md`: license wording changed from Apache-2.0 to
  AGPL.
- Added this file.
- Added `docs/DIFFERENCES_FROM_UPSTREAM.md` and the comparison script
  `scripts/provenance/compare-upstream.py` used for its line counts.

## 2026-12-21 - review follow-up

Further changes on branch `portfolio-upgrade-2026-12` (see the git history for
the commits):

- `package.json`: the npm `files` list adds `MODIFICATIONS.md` and
  `docs/DIFFERENCES_FROM_UPSTREAM.md`, which NOTICE refers to. The description
  says "sourced" instead of "verifiable". The version is unchanged.
- `scripts/build-release.mjs` and the new `scripts/release-notices.mjs`: the
  release zip now contains `LICENSE`, `NOTICE`, `MODIFICATIONS.md` and
  `docs/DIFFERENCES_FROM_UPSTREAM.md`, and its `README.txt` has a license and
  source section. New test: `tests/release-notices.test.mjs`.
- `frontend/app/page.tsx`, `frontend/app/dashboard/page.tsx`: the label over
  the example datasets is back to the upstream wording "Curated by BigSet".
- `README.md`, `CONTRIBUTING.md`, `backend/src/email/templates/dataset-ready.ts`:
  "verified" and "verifiable" replaced with "sourced". The README section 13
  note now states that a deployment of this repository is itself a modified
  version.
- `backend/package.json`, `frontend/package.json`: indentation of the
  `contributors` arrays.
- `docs/DIFFERENCES_FROM_UPSTREAM.md`: the line-attribution section says the
  lines were added in the owner's commits and describes what the measure does
  not show.

## 2026-12-21 - final review polish

Further changes on branch `portfolio-upgrade-2026-12` (see the git history for
the commits):

- `SECURITY.md`: GitHub private vulnerability reporting was not enabled for
  this repository on 2026-12-21, so the policy now also gives a fallback: an
  issue that asks for a private contact and contains no vulnerability details.
- `README.md`: the License section notes that the npm package
  `weasley-frame@1.0.0` was published before the license restoration and that
  its metadata still lists Apache-2.0. The package version is unchanged.
- `scripts/release-notices.mjs`, `scripts/build-release.mjs`: outside GitHub
  Actions, the release build links a commit as the source only when the
  working tree has no uncommitted or untracked changes; otherwise it prints a
  warning and `README.txt` links the repository and says the exact commit is
  not recorded. The commit is now resolved before the build starts.
  `tests/release-notices.test.mjs` covers clean, modified and untracked
  checkouts and checks that the notices are copied before the zip is created.
  `README.md` describes the behavior.
