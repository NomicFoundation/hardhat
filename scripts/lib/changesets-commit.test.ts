import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { it } from "node:test";

import { readAllNewChangsets } from "./changesets.ts";

const git = (...args: string[]) =>
  execFileSync("git", args, { encoding: "utf-8" }).trim();

it("reports the commit that added each of two similar changesets", async (t) => {
  const previousCwd = process.cwd();
  const dir = await mkdtemp(path.join(tmpdir(), "changesets-"));
  t.after(async () => {
    process.chdir(previousCwd);
    await rm(dir, { recursive: true, force: true });
  });
  process.chdir(dir);

  git("init", "-q");
  git("config", "user.name", "test");
  git("config", "user.email", "test@example.com");
  git("config", "commit.gpgsign", "false");
  await mkdir(".changeset");

  const expected: Record<string, string> = {};
  for (const name of ["first", "second"]) {
    const file = path.join(".changeset", `${name}.md`);
    await writeFile(file, '---\n"hardhat": patch\n---\n\nBump EDR\n');
    git("add", file);
    git("commit", "-qm", name);
    expected[file] = git("log", "-1", "--format=%h");
  }

  const changesets = await readAllNewChangsets();

  assert.deepEqual(
    Object.fromEntries(changesets.map((c) => [c.path, c.commitHash])),
    expected,
  );
});
