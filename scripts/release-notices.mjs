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

function runGit(repoRoot, env, args) {
  return spawnSync("git", args, {
    cwd: repoRoot,
    env,
    encoding: "utf8",
    shell: false,
  });
}

// GitHub Actions sets GITHUB_SHA to the commit of its clean checkout. Local
// builds fall back to the checked-out commit, but only when the working tree
// has no uncommitted or untracked changes: otherwise that commit is not the
// source of the build, so this returns undefined and README.txt links the
// repository without a commit. Anything that is not a full commit SHA is
// ignored.
export function resolveSourceRevision(repoRoot, env = process.env, warn = console.warn) {
  const fromEnv = env.GITHUB_SHA?.trim().toLowerCase();
  if (fromEnv && COMMIT_SHA.test(fromEnv)) return fromEnv;
  const head = runGit(repoRoot, env, ["rev-parse", "HEAD"]);
  const fromGit = head.status === 0 ? head.stdout.trim().toLowerCase() : "";
  if (!COMMIT_SHA.test(fromGit)) return undefined;

  const status = runGit(repoRoot, env, [
    "--no-optional-locks",
    "status",
    "--porcelain",
    "--untracked-files=normal",
  ]);
  if (status.status !== 0) {
    warn("Warning: git status failed, so README.txt links the repository without a commit.");
    return undefined;
  }
  const changed = status.stdout.split("\n").filter((line) => line.trim() !== "");
  if (changed.length > 0) {
    warn(
      `Warning: ${changed.length} uncommitted or untracked path(s) in the working tree, ` +
        `so commit ${fromGit.slice(0, 12)} is not the source of this build and README.txt ` +
        "links the repository without a commit. Commit the changes and rebuild to link the " +
        "exact source. If you distribute this build or run it for other users, provide its " +
        "Corresponding Source yourself.",
    );
    return undefined;
  }
  return fromGit;
}

export function releaseLicenseText(revision) {
  const source = revision && COMMIT_SHA.test(revision)
    ? `Corresponding Source for this build:
  ${SOURCE_REPOSITORY_URL}/tree/${revision}

If you let other people use this build over a network, section 13 of the
license requires you to offer them the Corresponding Source, for example with
the link above.`
    : `Source repository:
  ${SOURCE_REPOSITORY_URL}

This build does not record the exact commit it was built from, so the
repository above may not match it. If you let other people use this build
over a network, section 13 of the license requires you to offer them the
Corresponding Source of this build.`;
  return `License and source

Weasley Frame is a modified version of BigSet by TinyFish
(${UPSTREAM_REPOSITORY_URL}). It is licensed under
the GNU Affero General Public License v3.0; see LICENSE. NOTICE and
MODIFICATIONS.md in this directory describe the origin and the
changes.

${source}
`;
}
