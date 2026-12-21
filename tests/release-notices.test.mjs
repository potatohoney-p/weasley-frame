import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  RELEASE_NOTICE_FILES,
  SOURCE_REPOSITORY_URL,
  copyReleaseNotices,
  releaseLicenseText,
  resolveSourceRevision,
} from "../scripts/release-notices.mjs";

const repoRoot = process.cwd();
const sha = "0123456789abcdef0123456789abcdef01234567";

async function withTempDir(fn) {
  const dir = await mkdtemp(join(tmpdir(), "weasley-frame-release-"));
  try {
    return await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("release notices are copied byte-for-byte with their relative paths", async () => {
  await withTempDir(async (packageRoot) => {
    await copyReleaseNotices(repoRoot, packageRoot);
    for (const relativePath of RELEASE_NOTICE_FILES) {
      const expected = await readFile(join(repoRoot, relativePath));
      const actual = await readFile(join(packageRoot, relativePath));
      assert.ok(actual.equals(expected), `${relativePath} differs from the repository copy`);
    }
  });
});

test("release notices include the license, NOTICE and every file NOTICE refers to", async () => {
  assert.ok(RELEASE_NOTICE_FILES.includes("LICENSE"));
  assert.ok(RELEASE_NOTICE_FILES.includes("NOTICE"));
  const notice = await readFile(join(repoRoot, "NOTICE"), "utf8");
  for (const referenced of ["MODIFICATIONS.md", "docs/DIFFERENCES_FROM_UPSTREAM.md"]) {
    assert.ok(notice.includes(referenced), `NOTICE no longer mentions ${referenced}`);
    assert.ok(RELEASE_NOTICE_FILES.includes(referenced), `${referenced} is not shipped`);
  }
});

test("a missing notice file fails the release instead of shipping without it", async () => {
  await withTempDir(async (dir) => {
    const fakeRoot = join(dir, "repo");
    const packageRoot = join(dir, "out");
    await copyReleaseNotices(repoRoot, fakeRoot);
    await rm(join(fakeRoot, "NOTICE"));
    await assert.rejects(
      copyReleaseNotices(fakeRoot, packageRoot),
      /Release notice files are missing: NOTICE/,
    );
  });
});

test("release text names the license and links the source at the build commit", () => {
  const text = releaseLicenseText(sha);
  assert.match(text, /GNU Affero General\s+Public License v3\.0/);
  assert.match(text, /BigSet by TinyFish/);
  assert.ok(text.includes(`${SOURCE_REPOSITORY_URL}/tree/${sha}`));
  assert.match(text, /section 13/);
});

test("release text falls back to the repository URL without a valid commit", () => {
  for (const revision of [undefined, "", "main", "0123abc", `${sha}; rm -rf /`]) {
    const text = releaseLicenseText(revision);
    assert.ok(text.includes(`  ${SOURCE_REPOSITORY_URL}\n`), `revision ${revision}`);
    assert.ok(!text.includes("/tree/"), `revision ${revision}`);
  }
});

test("source revision prefers GITHUB_SHA, then the checked-out commit", () => {
  const env = { ...process.env, GITHUB_SHA: "" };
  assert.equal(resolveSourceRevision(repoRoot, { ...env, GITHUB_SHA: sha.toUpperCase() }), sha);

  const head = spawnSync("git", ["rev-parse", "HEAD"], { cwd: repoRoot, encoding: "utf8" });
  assert.equal(head.status, 0, head.stderr);
  assert.equal(resolveSourceRevision(repoRoot, env), head.stdout.trim());
  assert.equal(resolveSourceRevision(repoRoot, { ...env, GITHUB_SHA: "not-a-sha" }), head.stdout.trim());
});

test("source revision is undefined outside a git checkout", async () => {
  await withTempDir(async (notARepo) => {
    // GIT_DIR pointing at a missing directory makes `git rev-parse` fail even
    // when the temp directory sits inside some other repository.
    const env = { ...process.env, GITHUB_SHA: "", GIT_DIR: join(notARepo, "missing.git") };
    assert.equal(resolveSourceRevision(notARepo, env), undefined);
  });
});

test("the release build copies the notices and writes the source section", async () => {
  const script = await readFile(join(repoRoot, "scripts", "build-release.mjs"), "utf8");
  assert.match(script, /await copyReleaseNotices\(repoRoot, packageRoot\);/);
  assert.match(script, /releaseLicenseText\(resolveSourceRevision\(repoRoot\)\)/);
});

test("the npm package ships the notices that NOTICE refers to", async () => {
  const pkg = JSON.parse(await readFile(join(repoRoot, "package.json"), "utf8"));
  for (const relativePath of RELEASE_NOTICE_FILES) {
    assert.ok(pkg.files.includes(relativePath), `package.json files is missing ${relativePath}`);
  }
});
