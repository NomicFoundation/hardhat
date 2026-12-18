// A named import of `registerHooks` would fail to load on Node.js versions
// that don't have it, so the whole module is imported to check for it.
import module from "node:module";

/**
 * The URL of a module to preload with `node --import <url>` in a child
 * process, which makes it fail as soon as anything resolves `tsx`.
 *
 * The child process must run built JavaScript, as it can't load TypeScript
 * without `tsx`.
 *
 * Check `IS_NO_TSX_HOOK_SUPPORTED` before using it.
 */
export const NO_TSX_HOOK_URL: string = import.meta.resolve("./no-tsx-hook.js");

/**
 * Whether the current Node.js version can preload `NO_TSX_HOOK_URL`, as it
 * uses `module.registerHooks`, which was added in Node.js 22.15.0.
 */
export const IS_NO_TSX_HOOK_SUPPORTED: boolean = "registerHooks" in module;
