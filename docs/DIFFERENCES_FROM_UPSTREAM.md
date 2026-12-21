# Differences from upstream BigSet

Weasley Frame is a modified fork of [BigSet](https://github.com/tinyfish-io/bigset-oss)
by TinyFish and the BigSet contributors. This page records where the code came
from, how much of it is upstream code, and what was changed in this repository.
The dated, per-file list of changes is in [MODIFICATIONS.md](../MODIFICATIONS.md).

## Upstream

| | |
|---|---|
| Project | BigSet by TinyFish |
| Repository | <https://github.com/tinyfish-io/bigset-oss> (formerly `tinyfish-io/bigset`; GitHub redirects the old name) |
| License | GNU AGPL v3 (`LICENSE`, added in upstream commit `8ac7b65` on 2026-05-15, the only upstream commit that touches it). Upstream `package.json` files declare no `license` field. |
| Copyright line | None specific to the project. The upstream `LICENSE` holds only the AGPL text, and no upstream source file has a copyright or SPDX header. |
| Import base | `16d5849201a3852b00721a0b8cc493a0c0b14a50`, committed 2026-07-30 15:51 UTC |
| Import into this repository | `adf511c`, 2026-08-01, the first commit here. The upstream git history was not carried over, so git shows potatohoney-p as the author of the imported files. |

This repository is licensed under AGPL-3.0, like upstream. See [LICENSE](../LICENSE)
and [NOTICE](../NOTICE).

## How the import base was identified

For each upstream `main` commit from 2026-06-24 to 2026-08-24, count the paths
whose blob is byte-identical to the same path in `adf511c`:

```bash
git -C weasley-frame ls-tree -r adf511c | awk '{print $3"\t"$4}' | sort > root-blobs.txt
for c in $(git -C bigset-oss log --first-parent origin/main --since=2026-06-24 --until=2026-08-25 --format=%h); do
  echo "$c $(git -C bigset-oss ls-tree -r "$c" | awk '{print $3"\t"$4}' | sort | comm -12 - root-blobs.txt | wc -l)"
done
```

`16d5849` gives 117 identical paths. Every other commit in that range gives
114 to 116 (run on 2026-12-21).

## How the comparison was measured

Script: [`scripts/provenance/compare-upstream.py`](../scripts/provenance/compare-upstream.py).

```bash
git clone https://github.com/tinyfish-io/bigset-oss.git
python -I scripts/provenance/compare-upstream.py bigset-oss 16d5849 . <target-commit> [--detail]
```

Method:

- Each target file is paired with the upstream file at the same path after
  brand normalization (`BigSet`, `honey-frame`, `Weasley Frame` and the logo
  file names map to one token). If no path matches, an upstream file with an
  identical blob is used.
- Text is normalized the same way. The script also removes byte-order marks,
  CRLF line endings and trailing blank lines, and collapses whitespace runs
  (the rebrand re-indented some JSON files). JSON files that parse to the same
  value count as identical.
- For each file, the lines of the target that fall inside
  `difflib.SequenceMatcher` matching blocks against its upstream counterpart
  count as "matching upstream". Files with no upstream counterpart count as
  new.
- Lockfiles (`package-lock.json`, `bun.lock`) and binary files are excluded
  from line counts.

Limits:

- Matching blocks can include trivial lines (blank lines, closing braces), so
  in heavily edited files the upstream share is slightly overstated.
- Brand normalization counts a line that differs only by the project name as
  matching upstream.
- `backend/src/pipeline/concurrency.ts` (26 lines) counts as new, but it is an
  extracted and extended version of upstream `processWithConcurrency` in
  `backend/src/mastra/workflows/update.ts`.

Environment for the results below: Python 3.14.5, git 2.49.0, Windows 11,
upstream clone made on 2026-12-21. `git` reads trees by commit, so the working
tree does not affect the results.

## Results

| Target commit | Non-lockfile text lines | Lines matching upstream | Share matching upstream |
|---|---|---|---|
| `adf511c` (import, 2026-08-01) | 16,641 | 16,627 | 99.92% |
| `0974b63` (main before the license restoration, 2026-10-29) | 22,139 | 15,746 | 71.12% |
| `4194d6b` (license restoration, 2026-12-21) | 22,922 | 16,290 | 71.07% |

At `adf511c`, 145 of 152 non-lockfile text files are identical to upstream
after normalization and the other 7 are near-identical (logo paths and README
edits). No file is new. The only upstream file missing is `LICENSE`.

The `4194d6b` row includes the restored upstream `LICENSE` (543 matching
lines) and the generated `MODIFICATIONS.md` (389 new lines), so `0974b63` is
the better measure of what the owner's commits added.

## Own-authored share (lines not present upstream)

At `0974b63`, 6,393 of 22,139 non-lockfile text lines (28.88%) have no match
in upstream `16d5849`:

| Where | Lines |
|---|---|
| New files: backend tests and fixtures (`backend/tests/`, 23 files) | 3,271 |
| New files: application and launcher source (9 files, including `bin/weasley-frame.mjs` with 154 lines) | 852 |
| New files: `docs/` (10 files) | 543 |
| New files: CI workflows (3 files) | 90 |
| New files: other (root `package.json`, `tests/cli.test.mjs`, NOTICE, CONTRIBUTING, SECURITY, CODE_OF_CONDUCT, `tsconfig.quality.json`) | 122 |
| Changed lines in upstream files: source code | 946 |
| Changed lines in upstream files: README and other Markdown | 324 |
| Changed lines in upstream files: Apache-2.0 `LICENSE` text (since replaced) | 200 |
| Changed lines in upstream files: config and CI | 45 |
| **Total** | **6,393** |

The Apache-2.0 license text is not the owner's writing. Without its 200
unmatched lines, 6,193 of 22,139 lines (27.97%) were added in the owner's
commits and are not present upstream. This is a line-matching measure: it
shows which lines came from the owner's commits rather than from upstream, not
how those lines were written (by hand or with coding tools). The 16-line
`CODE_OF_CONDUCT.md` is adapted from Contributor Covenant 2.1.

Per-file numbers come from `--detail`. The source files with the most changed
lines are `backend/src/mastra/tools/dataset-tools.ts` (173),
`frontend/convex/datasetRows.ts` (159), `frontend/lib/export.ts` (103),
`backend/src/mastra/tools/web-tools.ts` (99),
`frontend/components/SideSheet.tsx` (84) and `backend/src/index.ts` (80).

## Owner's changes after the import

From `git log --reverse adf511c..0974b63` and `git show --numstat -M` per
commit. Dates are author dates.

| Commit | Date | Summary | Files | +/- lines (excl. lockfiles) |
|---|---|---|---|---|
| `53c6a7e` | 2026-08-02 | Launch the Weasley Frame open-source edition | 75 across the tree (full list in MODIFICATIONS.md) | +1048/-838 (lockfiles +9156/-9497; 8 binary) |
| `a506988` | 2026-10-20 | fix: preserve refresh cancellation and committed write outcomes | 8: `.github`, `README.md`, `backend`, `backend/src` (3), `backend/tests`, `package.json` | +258/-34 |
| `773783d` | 2026-10-20 | test: preserve later write failures and verify run outcomes | 4: `README.md`, `backend/src` (2), `backend/tests` | +45/-10 |
| `4ba1f29` | 2026-10-20 | feat: add deterministic offline dataset quality evaluation | 12: `.github`, `README.md`, `backend` (3), `backend/src` (2), `backend/tests` (5) | +700/-2 |
| `9e632e1` | 2026-10-20 | feat: preserve captured evidence across cell updates and refreshes | 26: `.github`, `README.md`, `backend/src` (8), `backend/tests` (8), `docs`, `frontend/app`, `frontend/components` (2), `frontend/convex` (3), `frontend/lib` | +2011/-132 |
| `ad2a2c7` | 2026-10-20 | fix: retain unconfirmed evidence writes across tool retries | 7: `.github`, `backend/src`, `backend/tests` (3), `docs`, `frontend/convex` | +351/-21 |
| `7f5f582` | 2026-10-21 | fix: preserve cancellation ownership across repeated runs | 5: `README.md`, `backend/src` (2), `backend/tests`, `docs` | +264/-13 |
| `a185f51` | 2026-10-21 | fix: isolate ready notification failures from completed runs | 3: `backend/src`, `backend/tests`, `docs` | +194/-24 |
| `d1e17b6` | 2026-10-22 | fix: prepare scheduled refreshes before claiming datasets | 3: `backend/src`, `backend/tests`, `docs` | +236/-4 |
| `780d1bd` | 2026-10-22 | fix: fence scheduled refresh finalization by run ID | 4: `backend/src`, `backend/tests`, `docs`, `frontend/convex` | +315/-2 |
| `7ecbb18` | 2026-10-22 | fix: reject primary-key collisions during row updates | 3: `backend/tests`, `docs`, `frontend/convex` | +277/-14 |
| `21f87ca` | 2026-10-24 | feat: preserve typed cell changes in audit history | 4: `backend/tests`, `docs`, `frontend/convex` (2) | +112/-0 |
| `3af23f7` | 2026-10-25 | fix: preserve stopped populate completion integrity | 4: `README.md`, `backend/src`, `backend/tests`, `docs` | +173/-3 |
| `3fd9931` | 2026-10-25 | fix: count investigate inserts from confirmed write receipts | 5: `backend/src` (3), `backend/tests`, `docs` | +162/-4 |
| `a49b861` | 2026-10-26 | fix: prepare manual runs before claiming datasets | 4: `README.md`, `backend/src`, `backend/tests`, `docs` | +281/-13 |
| `ab22270` | 2026-10-26 | fix: reject unacknowledged orphan stop recovery | 3: `backend/src`, `backend/tests`, `docs` | +148/-0 |
| `a6c1c4f` | 2026-10-29 | Merge pull request #2 from potatohoney-p/codex/refresh-integrity | merge; no conflict resolution | - |
| `d2e456a` | 2026-10-29 | Integrate validated lifecycle fixes and dataset quality evaluation | merge; conflict resolution in `README.md`, `backend/package.json` | - |
| `05a89ee` | 2026-10-29 | Merge pull request #15 from potatohoney-p/integrate/verified-main-20261029 | merge; no conflict resolution | - |
| `74ba053` | 2026-10-29 | docs: require coordinated backend and Convex upgrades | 1: `README.md` | +36/-1 |
| `0974b63` | 2026-10-29 | Merge pull request #16 from potatohoney-p/docs/coordinated-upgrade-20261029 | merge; no conflict resolution | - |

In the Files column, `backend` and `frontend` without a subdirectory mean
files directly in those directories, such as `package.json`. The 16 non-merge
commits from `a506988` to `74ba053` add up to +5,563/-277 lines. The license
and attribution changes from 2026-12-21 are listed in MODIFICATIONS.md.

The owner's commits fall into four areas:

- **Cell-level captured evidence.** Research tools keep a source excerpt, URL
  and capture time for each cell. Evidence is dropped when the value changes
  and survives tool retries. See [cell-evidence.md](cell-evidence.md);
  `backend/src/pipeline/evidence-capture.ts`,
  `frontend/convex/lib/cell-evidence.ts`, `frontend/lib/cell-evidence-view.ts`.
- **Offline dataset-quality gate.** `backend/src/evaluation/` with synthetic
  fixtures and the `dataset-quality.yml` workflow. See the
  [backend README](../backend/README.md#offline-dataset-quality-evaluation).
- **Run-lifecycle fixes.** Cancellation ownership, run-ID fencing of scheduled
  finalization, preparing runs before claiming a dataset, counting from write
  receipts, orphan-stop recovery and primary-key collision checks. Each one
  has a document in `docs/` and an offline test in `backend/tests/`.
- **npm launcher.** `bin/weasley-frame.mjs` (doctor, install, update, start,
  stop, path) with `tests/cli.test.mjs`. It is new code, not taken from the
  upstream launcher package.

## What remains upstream code

Most of the application is still BigSet code, with renamed identifiers. Of the
files at `0974b63`, 101 are identical to upstream after normalization, and 22
more have a similarity ratio of 0.9 or higher. This covers:

- the Next.js UI in `frontend/app/` and `frontend/components/`, apart from
  `BrandMark.tsx` and the evidence view in `SideSheet.tsx`;
- the Fastify API in `backend/src/index.ts` (with owner changes to run
  startup, cancellation and finalization), the Clerk authentication and the
  local keychain bridge in `backend/src/`;
- the Mastra agents, tools and workflows in `backend/src/mastra/`, which the
  owner changed in places for evidence capture and run accounting;
- the schema inference pipeline (`backend/src/pipeline/schema-inference.ts`,
  identical to upstream after normalization) and the populate pipeline;
- the Convex schema and functions in `frontend/convex/`, which the owner
  extended for evidence, row revisions and run fencing;
- Docker Compose, the Makefiles, `db/init.sql` and the release build script.

Upstream files removed here: the BigSet and TinyFish logos, `assets/banner.svg`,
`assets/demo-thumb.jpg`, `assets/logo-dark.png`, `frontend/bun.lock`, the
Next.js starter SVGs and `golden-images.yaml`. `frontend/app/favicon.png` was
replaced.
