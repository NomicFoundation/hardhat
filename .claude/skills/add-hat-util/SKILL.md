---
name: add-hat-util
description: >-
  Add or modify a "util" in the Hardhat repo — a small, project-independent command exposed both as a built-in Hardhat task (`hardhat tools <ns> <cmd>`) and through the standalone `hat <ns> <cmd>` binary, defined once in the `hat` built-in plugin. Use when adding a new util task or namespace (like `constants zero-address`, `fetch block-number`, `convert pad`), or when a util needs something new such as a flag/option.
---

# Adding a util task

Utils live in the `hat` built-in plugin and are defined **once** as normal Hardhat tasks, then surfaced two ways from the same definitions:

- as built-in tasks under a `tools` prefix: `hardhat tools <ns> <cmd>`
- through the standalone `hat` binary, with **no** prefix: `hat <ns> <cmd>`

All paths below are under `packages/hardhat/`.

## Architecture

- **Prefix toggle.** `tasks/index.ts` exports `generateTasks({ prefixWithTools })`. It computes the id prefix once (`["tools"]` when true, `[]` when false) and passes it to each namespace builder, which it iterates over from a `CATEGORIES` array. The Hardhat plugin (`hat/index.ts`) calls `generateTasks({ prefixWithTools: true })`; the `hat` binary (`cli/hat.ts`) calls `generateTasks({ prefixWithTools: false })`. This is the _only_ difference between the two surfaces.
- **No HRE for `hat`.** Creating a real HRE has a performance impact, so the `hat` binary parses and runs tasks against a **fake HRE** (`makeStrictProxy` in `cli/hat.ts`) fed to `TaskManagerImplementation`. The proxy throws on any property access it wasn't given, so unexpected access fails loudly instead of silently returning `undefined`.
- **Network is the exception.** The fake HRE's `network.create` lazily imports Hardhat to create a real HRE and delegates the call to it. So a util that needs the network pays the HRE cost only when it actually runs, and only network utils require a real Hardhat project.
- **Tools-flavored types (`hat/types.ts`).** Util actions receive a _narrowed_ HRE, `ToolsHardhatRuntimeEnvironment` (currently just `network.create`), via `NewToolsTaskActionFunction`. This is what stops a util from reaching into the full HRE (which the fake one can't provide). `FakeHatHardhatRuntimeEnvironment` is the fake HRE's type — the utils surface **plus** the `config` the task manager needs — and the fake HRE object is checked against it with `satisfies`, so the action surface and the fake HRE can't silently drift apart.

## Adding a command to an existing namespace

1. Add the action file, e.g. `tasks/<ns>/<cmd>.ts`, default-exporting a `NewToolsTaskActionFunction`:
   ```ts
   import type { NewToolsTaskActionFunction } from "../../types.js";
   const action: NewToolsTaskActionFunction = async (taskArguments, hre) => { ... };
   export default action;
   ```
2. In `tasks/<ns>/index.ts`, add the task to the returned array using **`buildToolsTask`**, not the raw builder:
   ```ts
   buildToolsTask(
     task([...prefix, "<ns>", "<cmd>"], "description"),
     async () => await import("./<cmd>.js"),
   );
   ```
   `buildToolsTask` exists because the standard task builder is hardcoded to the wide `NewTaskActionFunction`; it requires the narrow action type and produces a `ToolsTaskDefinition`. Add options/positional args to the `task(...)` builder before passing it in.

## Adding a new namespace

Mirror an existing one (e.g. `tasks/fetch/`): a `<ns>/index.ts` exporting `<ns>(prefix: string[]): ToolsTaskDefinition[]` that builds the empty namespace task (`emptyTask([...prefix, "<ns>"], ...)`) plus its commands, building every id as `[...prefix, ...]`. Then add the builder to the `CATEGORIES` array in `tasks/index.ts` — that's the only wiring needed; the prefix is computed centrally and passed in.

## Conventions worth knowing

- **Avoid new external dependencies.** Prefer the standard library and `@nomicfoundation/hardhat-utils` (adding new helpers to hardhat-utils is fine). If a util genuinely seems to need a new dependency — i.e. writing it from scratch would be a very significant effort, such as a new crypto primitive — don't add it silently: stop and tell the user, and let them decide how to proceed.
- Actions print with `console.log` directly (not a passed-in writer); tests capture `console.log`.
- Network utils just call `hre.network.create()` with no args. The `--network` global option reaches it because `cli/hat.ts` forwards it as an env var (`setGlobalOptionsAsEnvVariables({ network })`) before the real HRE is imported — don't thread `--network` into the task yourself.
- If a util needs more of the HRE than the current `ToolsHardhatRuntimeEnvironment` surface, **seek the user's approval before widening it** — broadening this surface affects every util and what the fake HRE must provide, so it's a deliberate decision, not an automatic one. Once approved, widen that type _and_ the fake HRE in `cli/hat.ts`; the `satisfies FakeHatHardhatRuntimeEnvironment` check will refuse to compile until both match.

## Testing

- **Test util logic as a normal Hardhat task**, not through `hat`. Put it under `test/internal/builtin-plugins/hat/tasks/<ns>/<cmd>.ts` (one file per util, mirroring the source layout): create a real HRE (the plugin is built in) — `createHardhatRuntimeEnvironment({})` — run `hre.tasks.getTask(["tools", "<ns>", "<cmd>"]).run({})`, and capture output with `captureConsole()` from `@nomicfoundation/hardhat-test-utils`.
- **Only add a `hat`-level test when the util exercises something the `hat` path hasn't before** — e.g. a new global flag/option, or the first use of the network. A plain print-only util needs no new `hat` test. Examples of when we did add one:
  - Adding `--network`: a `parseHatGlobalOptions` assertion in `test/internal/cli/hat.ts`.
  - The first network util: an end-to-end smoke test in `test/internal/cli/hat.ts` that runs `hat <ns> <cmd>` and exercises the fake HRE's `network.create`.
- **Network/HRE-creating `hat` tests** need a fixture project (`useFixtureProject`, e.g. `cli/parsing/base-project`) and must call `resetGlobalHardhatRuntimeEnvironment()` afterward. They pass in the test runner (it has TS loading); the binary registers tsx itself before loading the config.
- **Help-snapshot gotcha.** Two exact-match help snapshots list the utils; check and update both: the `hat` global help in `test/internal/cli/hat.ts` (changes for every new util), and the `hardhat --help` output in `test/internal/cli/main.ts` (lists only `tools <ns>`, so it changes for a new namespace or a top-level util like `rpc`). Capture exact output by running the built binaries, e.g. `node dist/src/hat.js`, `node dist/src/hat.js <ns> --help`, `npx hardhat --help`.

## Verify

From the repo root, on the files you touched:

```
pnpm lint:file <paths>      # prettier + eslint (add --fix to apply)
pnpm build                  # tsc --build (run inside packages/hardhat, or via lint:file)
pnpm test:file <test paths>
```

End your report with **suggested manual testing steps** so the dev can sanity-check the
real CLI surface — the concrete command(s) to run the new util with representative
arguments/flags:

```
node packages/hardhat/dist/src/hat.js <ns> <cmd> [args/flags]
```

From a project in this repo (e.g. `packages/example-project`, after `pnpm install`), `npx hat <ns> <cmd>` and `npx hardhat tools <ns> <cmd>` also work.

For network utils, run it from inside a Hardhat project, e.g.
`node packages/hardhat/dist/src/hat.js fetch block-number --network <name>`.
