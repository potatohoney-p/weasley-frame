// License notices and the source pointer that ship with the release zip.
//
// Weasley Frame is a modified version of BigSet (AGPL-3.0). Object code built
// by scripts/build-release.mjs must carry the license text, the attribution
// and modification notices, and a pointer to the Corresponding Source.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { cp, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";

export const SOURCE_REPOSITORY_URL = "https://github.com/potatohoney-p/weasley-frame";
export const UPSTREAM_REPOSITORY_URL = "https://github.com/tinyfish-io/bigset-oss";

// Paths relative to the repository root. They keep the same relative path in
// the release directory, so the references in NOTICE still resolve there.
export const RELEASE_NOTICE_FILES = Object.freeze([
  "LICENSE",
  "NOTICE",
  "MODIFICATIONS.md",
  "docs/DIFFERENCES_FROM_UPSTREAM.md",
]);

const COMMIT_SHA = /^[0-9a-f]{40}$/;

export async function copyReleaseNotices(repoRoot, packageRoot) {
  const missing = RELEASE_NOTICE_FILES.filter(
    (relativePath) => !existsSync(join(repoRoot, relativePath)),
  );
  if (missing.length > 0) {
    throw new Error(`Release notice files are missing: ${missing.join(", ")}`);
  }
  for (const relativePath of RELEASE_NOTICE_FILES) {
    const target = join(packageRoot, relativePath);
    await mkdir(dirname(target), { recursive: true });
    await cp(join(repoRoot, relativePath), target);
  }
}

// GitHub Actions sets GITHUB_SHA; local builds fall back to the checked-out
// commit. Anything that is not a full commit SHA is ignored.
export function resolveSourceRevision(repoRoot, env = process.env) {
  const fromEnv = env.GITHUB_SHA?.trim().toLowerCase();
  if (fromEnv && COMMIT_SHA.test(fromEnv)) return fromEnv;
  const result = spawnSync("git", ["rev-parse", "HEAD"], {
    cwd: repoRoot,
    env,
    encoding: "utf8",
    shell: false,
  });
  const fromGit = result.status === 0 ? result.stdout.trim().toLowerCase() : "";
  return COMMIT_SHA.test(fromGit) ? fromGit : undefined;
}

export function releaseLicenseText(revision) {
  const source = revision && COMMIT_SHA.test(revision)
    ? `${SOURCE_REPOSITORY_URL}/tree/${revision}`
    : SOURCE_REPOSITORY_URL;
  return `License and source

Weasley Frame is a modified version of BigSet by TinyFish
(${UPSTREAM_REPOSITORY_URL}). It is licensed under the GNU Affero General
Public License v3.0; see LICENSE. NOTICE and MODIFICATIONS.md in this
directory describe the origin and the changes.

Corresponding Source for this build:
  ${source}

If you let other people use this build over a network, section 13 of the
license requires you to offer them the Corresponding Source, for example with
the link above.
`;
}
