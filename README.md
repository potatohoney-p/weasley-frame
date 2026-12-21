<p align="center">
  <img src="assets/weasley-frame-mark.png" alt="Weasley Frame mark" width="112" />
</p>

<h1 align="center">Weasley Frame</h1>

<p align="center">
  Turn a plain-language research question into a sourced, refreshable dataset.
</p>

<p align="center">
  <a href="LICENSE"><img alt="AGPL-3.0 license" src="https://img.shields.io/badge/license-AGPL--3.0-f2ad32" /></a>
  <img alt="Node.js 22+" src="https://img.shields.io/badge/node-%3E%3D22-5fa04e" />
  <img alt="Open source" src="https://img.shields.io/badge/Weasley-open%20source-0b1736" />
</p>

> **Origin.** Weasley Frame is a modified fork of
> [BigSet](https://github.com/tinyfish-io/bigset-oss) by TinyFish and the BigSet
> contributors (AGPL-3.0), imported from upstream commit
> [`16d5849`](https://github.com/tinyfish-io/bigset-oss/commit/16d5849201a3852b00721a0b8cc493a0c0b14a50)
> (2026-07-30). The upstream git history was not carried into this repository.
> The base application is upstream code: the Next.js UI, the Fastify backend and
> Mastra agents and workflows, the Convex schema, schema inference and the
> populate pipeline. This fork adds cell-level captured evidence, an offline
> dataset-quality gate, run-lifecycle fixes with offline regression tests, and
> the `weasley-frame` npm launcher. See
> [docs/DIFFERENCES_FROM_UPSTREAM.md](docs/DIFFERENCES_FROM_UPSTREAM.md) for
> what is upstream code and what changed, and [MODIFICATIONS.md](MODIFICATIONS.md)
> for the dated list of changes.

![Weasley Frame turns live web sources into sourced tables](assets/weasley-frame-hero.png)

Weasley Frame coordinates search, extraction, schema inference, source verification,
deduplication, and scheduled refreshes in one local-first workspace. Describe the
table you need; the agents discover entities, investigate them in parallel, and
produce rows you can inspect or export as CSV/XLSX.

## Why Weasley Frame

- **Prompt to schema:** infer useful columns and primary keys from a sentence.
- **Source-aware research:** retain the URLs used to support collected data.
- **Parallel population:** investigate independent entities concurrently.
- **Refresh schedules:** run manually or every 30 minutes, 6 hours, 12 hours,
  day, or week.
- **Local credentials:** keep provider keys in the operating-system keychain.
- **Portable data:** browse in the UI and export CSV or XLSX.
- **Open development:** AGPL-3.0 source, contribution guide, and reproducible
  local stack.

## Architecture

```text
browser
  │
  ▼
Next.js 16 ─────── Convex functions + data
  │                         │
  └──────── Fastify API ────┘
                 │
            Mastra agents
                 │
       TinyFish + OpenRouter
```

The frontend never owns server-side authentication logic. Browser requests are
proxied to the Fastify backend, while Convex owns the application data and
functions. See `AGENTS.md` for repository-specific development constraints.

## Quick start

Prerequisites:

- Node.js 22 or newer
- Git
- Docker with Docker Compose
- GNU Make

Install the launcher and verify the machine:

```bash
npm install --global weasley-frame
weasley-frame doctor
```

Install the managed source checkout and start the local stack:

```bash
weasley-frame install
weasley-frame start
```

The app opens at [http://localhost:3500](http://localhost:3500). The launcher
stores its checkout under `~/.weasley/frame` by default. Override it with
`WEASLEY_FRAME_HOME`.

For a one-off installation:

```bash
npx weasley-frame doctor
npx weasley-frame install
```

### Launcher commands

| Command | Purpose |
| --- | --- |
| `weasley-frame doctor` | Check Node, Git, Docker, Compose, and Make |
| `weasley-frame install` | Clone a shallow managed checkout |
| `weasley-frame update` | Fast-forward a clean managed checkout |
| `weasley-frame start` | Start or recover the complete local stack |
| `weasley-frame stop` | Stop containers while preserving data |
| `weasley-frame path` | Print the managed checkout path |

The updater refuses to touch a modified checkout, so local work is never silently
overwritten. It does not stop workers or deploy Convex. Before updating an existing
installation, follow the coordinated upgrade procedure below.

### Upgrading an existing stack

Backend and Convex changes must be deployed together. New row-write arguments
(`operationId` and `expectedRevision`) are rejected by old Convex functions, and
scheduled refresh finalization requires matching versions in **both** directions:
old backends omit the required `runId`, while old Convex functions reject it.

1. Before `weasley-frame update`, `git pull`, or any edit to watched source,
   quiesce new manual and scheduled work and let active workers finish against
   their existing Convex version. Coordinate this manually; the launcher has no
   drain command. Then stop the local stack with `weasley-frame stop` (managed
   checkout) or `make down` (source checkout), and ensure no other backend workers
   still use that Convex instance. These stop commands do not remove the Compose
   volumes, but are not graceful-drain guarantees. Do not change versions while
   workers remain active.
2. Update the stopped checkout. The dev backend bind-mounts `backend/src` and runs
   `tsx watch`, so changing source while it is running can load the new backend
   **before** Convex has been upgraded.
3. Only with explicit authorization to deploy the target instance, deploy the
   matching Convex schema/functions, then start the matching backend. For the
   stopped local stack, `weasley-frame start` / `make dev` performs that order.
   `make dev` does **not** stop an already-running backend first. Separately managed
   deployments need the same operator-coordinated order; a source update or PR
   merge alone is not deployment authorization.
4. Before resuming normal work, verify row insert/update and captured evidence,
   manual refresh, and scheduled refresh success/failure finalization on the
   authorized instance. Offline tests do not establish deployed compatibility.

Do not blindly downgrade the Convex schema after new evidence metadata has been
written. Retain compatible schema/functions or arrange a separately reviewed
migration and coordinated rollback; an old backend alone is not compatible with
the new scheduled finalizers. See [cell evidence compatibility](docs/cell-evidence.md#storage-compatibility)
and [scheduled finalization](docs/scheduled-finalization.md#compatibility-and-deployment).

## Develop from source

```bash
git clone https://github.com/potatohoney-p/weasley-frame.git
cd weasley-frame
make dev
```

`make dev` installs frontend and backend dependencies, starts PostgreSQL and
self-hosted Convex, deploys the Convex functions, starts the local keychain
bridge, then starts the frontend, backend, and Mastra Studio.

| Service | Local URL |
| --- | --- |
| Weasley Frame | <http://localhost:3500> |
| Fastify backend | <http://localhost:3501> |
| Convex | <http://localhost:3210> |
| Convex dashboard | <http://localhost:6791> |
| Mastra Studio | <http://localhost:4111> |

Common commands:

```bash
make dev                 # start or repair the stack
make convex-push         # deploy changes under frontend/convex
make seed-public-datasets
make down                # stop without deleting data
npm test                 # launcher regression tests
npm run test:backend     # offline lifecycle, refresh, capture and cell-view regressions
npm run build            # backend + frontend production builds
```

## Offline dataset quality gate

Evaluate a saved snapshot before comparing research runs or accepting a dataset:

```bash
npm ci --prefix backend --ignore-scripts
npm run test:quality --prefix backend
npm run eval:quality --prefix backend -- tests/fixtures/quality/valid.json
```

The command prints a deterministic JSON report for schema validity, cell types,
null and key completeness, duplicate identities, and row-level source-URL
coverage. The synthetic fixtures use reserved `.invalid` domains and require no
provider keys, running services, or network access during evaluation.

URL syntax and coverage do **not** establish source truth, credibility, live
availability, or support for a particular cell. See the [backend evaluation
contract](backend/README.md#offline-dataset-quality-evaluation) for input format,
exit codes, metric definitions, and limitations.

## Provider configuration

The local setup screen stores credentials in your OS keychain.

| Variable | Required | Purpose |
| --- | --- | --- |
| `TINYFISH_API_KEY` | Yes | Web search and page retrieval |
| `OPENROUTER_API_KEY` | Yes | Model routing for schema and research agents |
| `RESEND_API_KEY` | No | Dataset-ready email notifications |
| `NEXT_PUBLIC_POSTHOG_KEY` | No | Opt-in product analytics |

Create keys at [TinyFish](https://agent.tinyfish.ai/api-keys) and
[OpenRouter](https://openrouter.ai/settings/keys). Weasley Frame is a fork of
BigSet maintained by potatohoney-p; it is not an official TinyFish release.
Provider names and marks remain the property of their respective owners.

Do not commit `.env` files or credentials. Local API keys are never written into
the repository.

## Project layout

```text
weasley-frame/
├── bin/                 npm launcher
├── frontend/            Next.js UI + Convex functions
├── backend/             Fastify API + Mastra workflows
├── db/                  local PostgreSQL bootstrap
├── scripts/             release and authorization checks
├── tests/               launcher regression tests
└── docker-compose.dev.yml
```

## Security and privacy

- The local keychain bridge binds to `127.0.0.1` and requires a generated token.
- Production auth remains in the backend; do not add frontend auth API routes.
- Web research should target public information and respect source terms,
  robots policies, privacy, and applicable law.
- Report vulnerabilities privately using the process in `SECURITY.md`.

## Contributing

Issues and pull requests are welcome. Before opening a PR:

```bash
npm test
npm run build
bash scripts/verify-authz.sh  # requires the local stack
```

Please read `CONTRIBUTING.md`, keep credentials out of commits, and update docs
when a command, environment variable, or architecture boundary changes.

## Roadmap

- Extended provenance history and derived-value lineage
- Incremental refreshes
- SQL query support
- Browser automation for interaction-heavy sources
- Deterministic schema and source-quality evaluation: [offline structural and
  source-URL coverage gate](backend/README.md#offline-dataset-quality-evaluation)
  available; semantic evidence support, source credibility and live availability
  evaluation remain future work

### Refresh correctness

Refresh workers stop dispatching queued rows after cancellation and wait for
in-flight work to finish cleanup. The updated-row count comes from successful
`update_row` tool results for that row, rather than the model's final summary.
Rejected writes count as errors; successful retries count the row once. A mixed
run with errors and unchanged rows remains a partial success, while a stopped
run is recorded as an error in run metrics.

Run `npm run test:backend` after installing backend dependencies to verify these
dispatch and outcome decisions offline, without credentials or model calls.
Live workflow and Convex persistence checks require the supported local stack.

Run cleanup is controller-owned, so a completed runner cannot remove the Stop
signal for a newer run while waiting for its final notification or status
response. See [the repeated-run cancellation contract](docs/run-cancellation.md).

Populate also rejects resolved stream errors and records stopped agent attempts
as errors, while retaining observed usage and the existing partial-results
lifecycle. See [populate completion integrity](docs/populate-completion.md).

Manual populate/update requests prepare read-only context and model settings
before claiming a dataset, so a settings outage does not strand it as active.
See [manual startup guarantees and limits](docs/manual-startup.md).

### Captured cell evidence

The cell drawer shows column-specific excerpts captured by the research tools,
with source URL, page/snippet kind and capture time. Changed values invalidate
old evidence; unchanged values can record fresh observations without increasing
the changed-row count. Legacy row links remain separate and do not imply that a
particular cell has captured support.

This records observed source text, not factual correctness. See
[the capture, retry and compatibility contract](docs/cell-evidence.md) for
storage bounds, mutation behavior and offline verification limits. Backend
regressions now require both frontend and backend dependencies because they
exercise the actual Convex handlers and render the cell drawer.

## License

Weasley Frame is licensed under the GNU Affero General Public License v3.0
([LICENSE](LICENSE)), the license of the upstream BigSet project. Package
metadata uses the SPDX identifier `AGPL-3.0-only` because upstream names
version 3 and states no "or later" option. Original work is by TinyFish and the
BigSet contributors; modifications are by potatohoney-p. See [NOTICE](NOTICE)
and [MODIFICATIONS.md](MODIFICATIONS.md). Third-party dependencies retain their
own licenses.

**Network use (AGPL-3.0 section 13).** Weasley Frame is already a modified
version of BigSet. Treat any network deployment of this repository, unchanged
or modified further, as running a modified AGPL program: it must prominently
offer every user who interacts with it remotely the Corresponding Source of the
deployed version. The UI in this repository does not include such an offer
yet. Anyone who deploys it for other users, the maintainer included, must add
one (for example a visible link to this repository at the deployed commit) or
provide the source in another way that meets section 13. If you modify it
further, the offer must point to the source of your version.

The release zip built by `npm run build:release` contains LICENSE, NOTICE,
MODIFICATIONS.md and docs/DIFFERENCES_FROM_UPSTREAM.md, and its `README.txt`
links the source at the commit it was built from. A local build started from a
working tree with uncommitted or untracked changes prints a warning and links
the repository without a commit, because no commit holds its source (checked by
`tests/release-notices.test.mjs`).

**npm package metadata.** The launcher on npm,
[`weasley-frame@1.0.0`](https://www.npmjs.com/package/weasley-frame/v/1.0.0),
was published on 2026-08-02, before the license was restored, and its metadata
still lists Apache-2.0 and the author "Weasley Contributors". A published npm
version cannot be edited, so npm will show AGPL-3.0 only after a new version is
published. `weasley-frame install` clones this repository, so the code it
installs is under AGPL-3.0.
