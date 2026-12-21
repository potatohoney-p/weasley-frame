import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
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

// An environment that cannot point git at another repository (for example
// when the tests run from a git hook) and has no GITHUB_SHA.
function isolatedGitEnv() {
  const env = { ...process.env, GITHUB_SHA: "" };
  for (const key of [
    "GIT_DIR",
    "GIT_WORK_TREE",
    "GIT_INDEX_FILE",
    "GIT_OBJECT_DIRECTORY",
    "GIT_ALTERNATE_OBJECT_DIRECTORIES",
    "GIT_COMMON_DIR",
    "GIT_NAMESPACE",
  ]) {
    delete env[key];
  }
  return env;
}

function git(cwd, env, args) {
  const result = spawnSync("git", args, { cwd, env, encoding: "utf8" });
  assert.equal(result.status, 0, `git ${args.join(" ")} failed: ${result.stderr}`);
  return result.stdout.trim();
}

// A one-commit repository with a clean working tree. dist/ is ignored, as in
// this repository, so ignored build output can be told apart from changes.
async function withCleanRepo(fn) {
  await withTempDir(async (dir) => {
    const env = isolatedGitEnv();
    git(dir, env, ["-c", "init.defaultBranch=main", "init", "-q"]);
    await writeFile(join(dir, "tracked.txt"), "one\n");
    await writeFile(join(dir, ".gitignore"), "dist/\n");
    git(dir, env, ["add", "tracked.txt", ".gitignore"]);
    git(dir, env, [
      "-c", "user.name=test",
      "-c", "user.email=test@example.invalid",
      "-c", "commit.gpgsign=false",
      "commit", "-q", "--no-verify", "-m", "init",
    ]);
    const head = git(dir, env, ["rev-parse", "HEAD"]);
    await fn({ dir, env, head });
  });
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
  assert.match(text, /Corresponding Source for this build:/);
  assert.ok(text.includes(`${SOURCE_REPOSITORY_URL}/tree/${sha}`));
  assert.match(text, /section 13/);
});

test("release text falls back to the repository URL without a valid commit", () => {
  for (const revision of [undefined, "", "main", "0123abc", `${sha}; rm -rf /`]) {
    const text = releaseLicenseText(revision);
    assert.ok(text.includes(`  ${SOURCE_REPOSITORY_URL}\n`), `revision ${revision}`);
    assert.ok(!text.includes("/tree/"), `revision ${revision}`);
    assert.ok(!text.includes("Corresponding Source for this build:"), `revision ${revision}`);
    assert.match(text, /does not record the exact commit/, `revision ${revision}`);
    assert.match(text, /section 13/, `revision ${revision}`);
  }
});

test("source revision prefers GITHUB_SHA, then the commit of a clean checkout", async () => {
  await withCleanRepo(async ({ dir, env, head }) => {
    const warnings = [];
    const warn = (message) => warnings.push(message);
    assert.equal(resolveSourceRevision(dir, { ...env, GITHUB_SHA: sha.toUpperCase() }, warn), sha);
    assert.equal(resolveSourceRevision(dir, env, warn), head);
    assert.equal(resolveSourceRevision(dir, { ...env, GITHUB_SHA: "not-a-sha" }, warn), head);

    // Ignored build output does not make the checkout dirty.
    await mkdir(join(dir, "dist"));
    await writeFile(join(dir, "dist", "weasley-frame-build.zip"), "zip");
    assert.equal(resolveSourceRevision(dir, env, warn), head);
    assert.deepEqual(warnings, []);
  });
});

test("a local build with uncommitted changes does not claim a commit as its source", async () => {
  await withCleanRepo(async ({ dir, env, head }) => {
    const warnings = [];
    const warn = (message) => warnings.push(message);
    await writeFile(join(dir, "tracked.txt"), "two\n");
    assert.equal(resolveSourceRevision(dir, env, warn), undefined);
    assert.equal(warnings.length, 1);
    assert.match(warnings[0], /1 uncommitted or untracked path\(s\)/);
    assert.ok(warnings[0].includes(head.slice(0, 12)), warnings[0]);
    assert.ok(!releaseLicenseText(resolveSourceRevision(dir, env, warn)).includes("/tree/"));

    // CI checkouts are clean, so GITHUB_SHA is used without a status check.
    assert.equal(resolveSourceRevision(dir, { ...env, GITHUB_SHA: sha }, warn), sha);
  });
});

test("an untracked file also makes the checked-out commit unusable as the source", async () => {
  await withCleanRepo(async ({ dir, env }) => {
    const warnings = [];
    await writeFile(join(dir, "new-source.ts"), "export {};\n");
    assert.equal(resolveSourceRevision(dir, env, (message) => warnings.push(message)), undefined);
    assert.equal(warnings.length, 1);
  });
});

test("source revision is undefined outside a git checkout", async () => {
  await withTempDir(async (notARepo) => {
    // GIT_DIR pointing at a missing directory makes `git rev-parse` fail even
    // when the temp directory sits inside some other repository.
    const env = { ...process.env, GITHUB_SHA: "", GIT_DIR: join(notARepo, "missing.git") };
    assert.equal(resolveSourceRevision(notARepo, env), undefined);
  });
});

// A source-order check: the real build needs the frontend and backend
// dependencies and takes minutes, so it is not run by these unit tests.
test("the release build resolves the source first and adds the notices before zipping", async () => {
  const script = await readFile(join(repoRoot, "scripts", "build-release.mjs"), "utf8");
  assert.match(script, /releaseLicenseText\(sourceRevision\)/);
  const main = script.slice(script.indexOf("async function main() {"));
  const position = (snippet) => {
    const index = main.indexOf(snippet);
    assert.ok(index >= 0, `main() no longer contains ${snippet}`);
    return index;
  };
  const resolve = position("const sourceRevision = resolveSourceRevision(repoRoot);");
  const build = position('runNpm(["run", "build"]');
  const readme = position("await writeReadme(sourceRevision);");
  const notices = position("await copyReleaseNotices(repoRoot, packageRoot);");
  const zip = position("createZipArtifact();");
  assert.ok(resolve < build, "the source revision must be resolved before the build writes files");
  assert.ok(readme < zip, "README.txt must be written before the zip is created");
  assert.ok(notices < zip, "the notices must be copied before the zip is created");
});

test("the npm package ships the notices that NOTICE refers to", async () => {
  const pkg = JSON.parse(await readFile(join(repoRoot, "package.json"), "utf8"));
  for (const relativePath of RELEASE_NOTICE_FILES) {
    assert.ok(pkg.files.includes(relativePath), `package.json files is missing ${relativePath}`);
  }
});
