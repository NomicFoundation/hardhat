import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { hostname } from "node:os";
import path from "node:path";

import { createDebug } from "./debug.js";
import { ensureError, ensureNodeErrnoExceptionError } from "./error.js";
import {
  BaseMultiProcessMutexError,
  IncompatibleHostnameMultiProcessMutexError,
  IncompatiblePlatformMultiProcessMutexError,
  IncompatibleUidMultiProcessMutexError,
  InvalidMultiProcessMutexPathError,
  MultiProcessMutexError,
  MultiProcessMutexTimeoutError,
  StaleMultiProcessMutexError,
} from "./errors/synchronization.js";
import { ensureDir } from "./fs.js";
import { sleep } from "./lang.js";

export {
  IncompatibleHostnameMultiProcessMutexError,
  IncompatibleMultiProcessMutexError,
  IncompatiblePlatformMultiProcessMutexError,
  IncompatibleUidMultiProcessMutexError,
  InvalidMultiProcessMutexPathError,
  MultiProcessMutexError,
  MultiProcessMutexTimeoutError,
  StaleMultiProcessMutexError,
} from "./errors/synchronization.js";

const log = createDebug("hardhat:utils:synchronization");

const PROCESS_SESSION_ID = randomUUID();
const DEFAULT_TIMEOUT_MS = 60_000;
const DEFAULT_INITIAL_POLL_INTERVAL_MS = 5;
const MAX_POLL_INTERVAL_MS = 200;

/**
 * Error codes indicating hard links are definitively unsupported on the
 * target filesystem. These cause immediate failure rather than retries.
 */
const HARD_LINK_UNSUPPORTED_CODES = new Set(["EOPNOTSUPP", "ENOTSUP", "EXDEV"]);

interface LockMetadata {
  pid: number;
  hostname: string;
  createdAt: number;
  uid?: number;
  platform: string;
  sessionId: string;
}

type StalenessResult =
  { isStale: true; metadata: LockMetadata | undefined } | { isStale: false };

type AcquireResult =
  { acquired: true } | { acquired: false; reclaimedStaleLock: boolean };

/**
 * A class that implements an inter-process mutex.
 *
 * This Mutex is implemented using hard-link-based atomic file creation. A
 * temporary file containing JSON metadata (PID, hostname, platform, uid,
 * session ID, and creation timestamp) is written first, then hard-linked to
 * the lock path via `fs.linkSync`. `linkSync` fails atomically with `EEXIST`
 * if the lock already exists, ensuring only one process can hold the lock at
 * a time.
 *
 * Staleness is determined by PID liveness only — timestamps are stored for
 * debugging purposes but are never used to determine staleness. This avoids the
 * clock-skew and long-running-task problems that time-based staleness detection
 * has (where a second process can break into a lock that's still legitimately
 * held).
 *
 * Incompatible locks — those created by a different hostname, platform, or
 * uid — are rejected immediately with specific subclasses of
 * `IncompatibleMultiProcessMutexError`
 * (`IncompatibleHostnameMultiProcessMutexError`,
 * `IncompatiblePlatformMultiProcessMutexError`, or
 * `IncompatibleUidMultiProcessMutexError`) because their PID liveness cannot
 * be verified or their lock file cannot be removed. These must be removed
 * manually.
 *
 * When the lock is held by a live process, the caller polls with exponential
 * backoff (default: 5ms → 10ms → ...  → 160ms → 200ms cap) until the lock is
 * released or a timeout (default: 60s) is reached.
 *
 * If the filesystem does not support hard links (e.g., certain network
 * filesystems), acquisition fails fast with a `MultiProcessMutexError` rather
 * than degrading into timeout-based retries.
 *
 * ## Performance characteristics
 *
 * - **Uncontended acquisition:** One temp file write + one `linkSync` — takes
 *   less than 1ms on most systems.
 * - **Stale lock recovery:** One `readFileSync` to read metadata, one
 *   `process.kill(pid, 0)` liveness check, then an atomic `renameSync` of the
 *   lock path to a reclaim path, a metadata identity check on the reclaimed
 *   file, and an `unlinkSync` of that reclaim path before retrying
 *   acquisition. If the reclaimed file no longer matches the stale metadata
 *   (another process replaced the lock in between), the file is renamed back
 *   to the lock path so a live holder is not stolen from. The retry after a
 *   successful reclaim is immediate (no sleep), so recovery adds
 *   sub-millisecond overhead.
 * - **Contended (live holder):** Polls with exponential backoff starting at
 *   5ms and doubling each iteration until capped at 200ms. Worst-case latency
 *   after the lock is released is up to `MAX_POLL_INTERVAL_MS` (200ms).
 * - **Release:** A single `unlinkSync` call.
 *
 * ## Limitations
 *
 * - **Polling-based:** There is no filesystem notification; callers discover
 *   that the lock is free only on the next poll, so there can be up to 200ms
 *   of wasted wait time after the lock is released.
 * - **Not reentrant:** The same process (or even the same `MultiProcessMutex`
 *   instance) calling `use()` while already holding the lock will deadlock
 *   until the timeout fires.
 * - **Single-host, single-user only:** Encountering a lock from a different
 *   hostname throws `IncompatibleHostnameMultiProcessMutexError`, a different
 *   platform throws `IncompatiblePlatformMultiProcessMutexError`, and a
 *   different uid throws `IncompatibleUidMultiProcessMutexError`. All extend
 *   `IncompatibleMultiProcessMutexError`. This means the lock is not safe to
 *   use on shared/networked filesystems (e.g., NFS) where multiple hosts or
 *   users may access the same path.
 * - **Requires hard-link support:** The underlying filesystem must support
 *   `linkSync`. If hard links are unsupported, acquisition fails immediately
 *   with `MultiProcessMutexError`.
 * - **PID recycling:** If a process dies and the OS reassigns its PID to a new
 *   unrelated process before the stale check runs, the lock is incorrectly
 *   considered live. This is extremely unlikely in practice due to the large
 *   PID space on modern systems.
 * - **No fairness guarantee:** Multiple waiters polling concurrently have no
 *   guaranteed ordering — whichever one succeeds at `linkSync` first after the
 *   lock is released wins.
 */
export class MultiProcessMutex {
  readonly #lockFilePath: string;
  readonly #timeout: number;
  readonly #initialPollInterval: number;

  /**
   * Creates an inter-process mutex given an absolute path.
   *
   * @param absolutePathToLock The absolute path of the mutex.
   * @param timeout The max amount of time to spend trying to acquire the lock
   *  in milliseconds. Defaults to 60000.
   * @param initialPollInterval The initial poll interval in milliseconds.
   *  Defaults to 5.
   */
  constructor(
    absolutePathToLock: string,
    timeout?: number,
    initialPollInterval?: number,
  ) {
    if (!path.isAbsolute(absolutePathToLock)) {
      throw new InvalidMultiProcessMutexPathError(absolutePathToLock);
    }
    this.#lockFilePath = absolutePathToLock;

    this.#timeout = timeout ?? DEFAULT_TIMEOUT_MS;
    this.#initialPollInterval =
      initialPollInterval ?? DEFAULT_INITIAL_POLL_INTERVAL_MS;
  }

  /**
   * Runs the function f while holding the mutex, returning its result.
   *
   * @param f The function to run.
   * @returns The result of the function.
   */
  public async use<T>(f: () => Promise<T>): Promise<T> {
    const release = await this.acquire();

    try {
      return await f();
    } finally {
      await release();
    }
  }

  /**
   * Acquires the mutex, returning an async function to release it.
   * The function MUST be called after using the mutex.
   *
   * If this function throws, no cleanup is necessary — the lock was never
   * acquired.
   *
   * @returns The mutex's release function.
   */
  public async acquire(): Promise<() => Promise<void>> {
    log(`Starting mutex process with lock file '${this.#lockFilePath}'`);

    try {
      await this.#acquireLock();
    } catch (e) {
      ensureError(e);

      if (e instanceof BaseMultiProcessMutexError) {
        throw e;
      }

      throw new MultiProcessMutexError(this.#lockFilePath, e);
    }

    let released = false;

    return async () => {
      if (released) {
        return;
      }

      this.#releaseLock();
      released = true;
    };
  }

  async #acquireLock(): Promise<void> {
    const startTime = Date.now();
    let pollInterval = this.#initialPollInterval;

    await ensureDir(path.dirname(this.#lockFilePath));

    while (true) {
      const result = this.#tryAcquire();

      if (result.acquired) {
        return;
      }

      // Check timeout
      const elapsed = Date.now() - startTime;
      if (elapsed >= this.#timeout) {
        throw new MultiProcessMutexTimeoutError(
          this.#lockFilePath,
          this.#timeout,
        );
      }

      // Skip sleep after reclaiming a stale lock — retry immediately
      if (result.reclaimedStaleLock) {
        continue;
      }

      // Wait with exponential backoff
      log(`Lock at ${this.#lockFilePath} is busy, waiting ${pollInterval}ms`);
      await sleep(pollInterval / 1000);

      // Exponential backoff, capped
      pollInterval = Math.min(pollInterval * 2, MAX_POLL_INTERVAL_MS);
    }
  }

  #releaseLock(): void {
    try {
      fs.unlinkSync(this.#lockFilePath);
      log(`Released lock at ${this.#lockFilePath}`);
    } catch (e) {
      ensureNodeErrnoExceptionError(e);
      if (e.code === "ENOENT") {
        log(`Lock at ${this.#lockFilePath} already removed`);
        return;
      }
      throw new MultiProcessMutexError(this.#lockFilePath, e);
    }
  }

  #tryAcquire(): AcquireResult {
    const lockPath = this.#lockFilePath;

    // Fast path: if the lock file already exists, check staleness directly
    // without creating temp files. This is both an optimization for the
    // common contended case and is required for correct behavior when the
    // parent directory is read-only (stale locks can still be detected via
    // readFileSync even when file creation in the directory is blocked).
    //
    // Note: handleExistingLock() must be called outside the try/catch so
    // that errors like StaleMultiProcessMutexError propagate correctly.
    let lockExists = false;
    try {
      fs.accessSync(lockPath, fs.constants.F_OK);
      lockExists = true;
    } catch {
      // Lock doesn't exist (or can't be checked) — proceed to acquire
    }

    if (lockExists) {
      return this.#handleExistingLock();
    }

    // Lock doesn't appear to exist — try to acquire via temp file + hard link
    const metadata = this.#buildMetadata();
    const contents = JSON.stringify(metadata, null, 2);

    const randomSuffix = Math.random().toString(16).slice(2);
    const tempPath = `${lockPath}.tmp-${process.pid}-${PROCESS_SESSION_ID}-${Date.now()}-${randomSuffix}`;

    let tempFd: number | undefined;
    try {
      // Create temp file with exclusive flag to prevent collisions
      tempFd = fs.openSync(tempPath, "wx");
      fs.writeFileSync(tempFd, contents, "utf8");
      fs.closeSync(tempFd);
      tempFd = undefined;

      // Attempt atomic hard link to the lock path
      fs.linkSync(tempPath, lockPath);

      log(`Acquired lock at ${lockPath}`);

      // Best-effort cleanup of temp files left by dead processes.
      // We hold the lock, so only one process runs this at a time.
      this.#cleanupDeadProcessTempFiles();

      return { acquired: true };
    } catch (e) {
      ensureNodeErrnoExceptionError(e);

      if (e.code === "EEXIST") {
        // Lock was created between our accessSync and linkSync
        return this.#handleExistingLock();
      }

      if (e.code === "ENOENT") {
        // Parent directory doesn't exist. Create it and retry.
        const parentDir = path.dirname(lockPath);
        log(`Parent directory ${parentDir} does not exist, creating it`);
        fs.mkdirSync(parentDir, { recursive: true });
        return { acquired: false, reclaimedStaleLock: false };
      }

      // Hard links definitively unsupported — fail fast
      if (HARD_LINK_UNSUPPORTED_CODES.has(e.code ?? "")) {
        throw new MultiProcessMutexError(lockPath, e);
      }

      // We retry on permission errors, as this is a common transient failure
      // on Windows.
      if (e.code === "EPERM" || e.code === "EACCES") {
        log("Failed to acquire lock, retrying due to permission error");
        return { acquired: false, reclaimedStaleLock: false };
      }

      // Any other error (ENAMETOOLONG, ENOSPC, etc.)
      throw new MultiProcessMutexError(lockPath, e);
    } finally {
      // Close fd if still open (write or close failed)
      if (tempFd !== undefined) {
        try {
          fs.closeSync(tempFd);
        } catch {
          // Best effort
        }
      }

      // Always clean up the temp file
      try {
        fs.unlinkSync(tempPath);
      } catch {
        // Best effort — file may not exist if openSync failed
      }
    }
  }

  #handleExistingLock(): AcquireResult {
    const staleness = this.#checkStaleness();

    if (staleness.isStale) {
      const reclaimed = this.#tryUnlockingStaleLock(staleness.metadata);
      return { acquired: false, reclaimedStaleLock: reclaimed };
    }

    return { acquired: false, reclaimedStaleLock: false };
  }

  #checkStaleness(): StalenessResult {
    const lockPath = this.#lockFilePath;
    const metadata = this.#readMetadata();

    if (metadata === undefined) {
      log(
        `Lock at ${lockPath} has missing/corrupt metadata, treating as stale`,
      );
      return { isStale: true, metadata: undefined };
    }

    // Different hostname — can't verify PID remotely
    if (metadata.hostname !== hostname()) {
      throw new IncompatibleHostnameMultiProcessMutexError(
        lockPath,
        metadata.hostname,
        hostname(),
      );
    }

    // Different platform — can't verify PID across platforms
    if (metadata.platform !== process.platform) {
      throw new IncompatiblePlatformMultiProcessMutexError(
        lockPath,
        metadata.platform,
        process.platform,
      );
    }

    // Different uid — can't remove a lock owned by another user
    const currentUid = process.getuid?.();
    if (
      metadata.uid !== undefined &&
      currentUid !== undefined &&
      metadata.uid !== currentUid
    ) {
      throw new IncompatibleUidMultiProcessMutexError(
        lockPath,
        metadata.uid,
        currentUid,
      );
    }

    // PID liveness check
    if (!this.#isProcessAlive(metadata.pid)) {
      log(`Lock at ${lockPath} owned by dead process PID=${metadata.pid}`);
      return { isStale: true, metadata };
    }

    // Process is alive, lock is not stale
    return { isStale: false };
  }

  #tryUnlockingStaleLock(metadata: LockMetadata | undefined): boolean {
    const lockPath = this.#lockFilePath;
    const reclaimPath = `${lockPath}.reclaim-${process.pid}-${PROCESS_SESSION_ID}-${Date.now()}-${Math.random().toString(16).slice(2)}`;

    // Atomically move the lock aside first. A plain unlink after the
    // staleness check can delete a different process's lock if that process
    // reclaimed and reacquired between the check and the unlink.
    try {
      fs.renameSync(lockPath, reclaimPath);
    } catch (e) {
      ensureNodeErrnoExceptionError(e);

      if (e.code === "ENOENT") {
        // Already removed by another process — safe to retry acquisition
        log(`Stale lock at ${lockPath} already removed by another process`);
        return true;
      }

      if (e.code === "EACCES" || e.code === "EPERM" || e.code === "EBUSY") {
        throw new StaleMultiProcessMutexError(lockPath, metadata?.uid, e);
      }

      throw new MultiProcessMutexError(lockPath, e);
    }

    const reclaimedMetadata = this.#readMetadataFromPath(reclaimPath);

    if (!this.#isSameLockIdentity(reclaimedMetadata, metadata)) {
      // Another process replaced the lock after our staleness check. Put it
      // back so we do not steal a live holder's lock file.
      log(
        `Reclaimed lock at ${lockPath} no longer matches expected stale metadata, restoring`,
      );
      this.#restoreReclaimedLock(reclaimPath, lockPath);
      return false;
    }

    try {
      fs.unlinkSync(reclaimPath);
      log(`Removed stale lock at ${lockPath}`);
    } catch (e) {
      ensureNodeErrnoExceptionError(e);

      if (e.code === "ENOENT") {
        // Already removed — treat as a successful reclaim
        log(`Reclaimed stale lock at ${reclaimPath} already removed`);
      } else {
        this.#restoreReclaimedLock(reclaimPath, lockPath);

        if (e.code === "EACCES" || e.code === "EPERM" || e.code === "EBUSY") {
          throw new StaleMultiProcessMutexError(lockPath, metadata?.uid, e);
        }

        throw new MultiProcessMutexError(lockPath, e);
      }
    }

    // Best-effort cleanup of orphaned temp files from dead processes
    this.#cleanupDeadProcessTempFiles();

    return true;
  }

  /**
   * Returns true when both sides describe the same lock identity. Missing
   * metadata on both sides (corrupt or empty lock) is treated as a match so
   * reclaim of unreadable stale locks still works.
   */
  #isSameLockIdentity(
    actual: LockMetadata | undefined,
    expected: LockMetadata | undefined,
  ): boolean {
    if (actual === undefined && expected === undefined) {
      return true;
    }

    if (actual === undefined || expected === undefined) {
      return false;
    }

    return (
      actual.pid === expected.pid &&
      actual.hostname === expected.hostname &&
      actual.createdAt === expected.createdAt &&
      actual.platform === expected.platform &&
      actual.sessionId === expected.sessionId &&
      actual.uid === expected.uid
    );
  }

  #restoreReclaimedLock(reclaimPath: string, lockPath: string): void {
    try {
      fs.renameSync(reclaimPath, lockPath);
    } catch (e) {
      ensureNodeErrnoExceptionError(e);

      if (e.code === "ENOENT") {
        return;
      }

      if (e.code === "EEXIST") {
        // Someone else already installed a lock at the path. Drop the
        // reclaimed file; the previous holder will see ENOENT on release,
        // which is already handled.
        try {
          fs.unlinkSync(reclaimPath);
        } catch {
          // Best effort
        }
        log(
          `Could not restore reclaimed lock to ${lockPath}; path already occupied`,
        );
        return;
      }

      throw new MultiProcessMutexError(lockPath, e);
    }
  }

  /**
   * Checks if a process with the given PID is alive using signal 0, which is
   * a platform-independent existence check supported on both POSIX and Windows.
   *
   * `ESRCH` means the process doesn't exist. `EPERM` means it exists but
   * belongs to another user — still alive.
   */
  #isProcessAlive(pid: number): boolean {
    try {
      process.kill(pid, 0);
      return true;
    } catch (e) {
      ensureNodeErrnoExceptionError(e);
      if (e.code === "ESRCH") {
        return false; // Process does not exist
      }
      // EPERM means the process exists but we don't have permission to signal it
      return true;
    }
  }

  #buildMetadata(): LockMetadata {
    return {
      pid: process.pid,
      hostname: hostname(),
      createdAt: Date.now(),
      ...(process.getuid !== undefined ? { uid: process.getuid() } : {}),
      platform: process.platform,
      sessionId: PROCESS_SESSION_ID,
    };
  }

  #readMetadata(): LockMetadata | undefined {
    return this.#readMetadataFromPath(this.#lockFilePath);
  }

  #readMetadataFromPath(filePath: string): LockMetadata | undefined {
    try {
      const content = fs.readFileSync(filePath, "utf8");
      const parsed: unknown = JSON.parse(content);

      if (
        typeof parsed !== "object" ||
        parsed === null ||
        !("pid" in parsed) ||
        !("hostname" in parsed) ||
        !("createdAt" in parsed) ||
        !("platform" in parsed) ||
        typeof parsed.pid !== "number" ||
        typeof parsed.hostname !== "string" ||
        typeof parsed.createdAt !== "number" ||
        typeof parsed.platform !== "string" ||
        Number.isSafeInteger(parsed.pid) === false ||
        parsed.pid < 1 ||
        Number.isSafeInteger(parsed.createdAt) === false ||
        parsed.createdAt < 1 ||
        ("uid" in parsed &&
          parsed.uid !== undefined &&
          (typeof parsed.uid !== "number" ||
            Number.isSafeInteger(parsed.uid) === false)) ||
        ("sessionId" in parsed && typeof parsed.sessionId !== "string")
      ) {
        return undefined;
      }

      // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- We just validated it
      return parsed as LockMetadata;
    } catch {
      // Missing file, corrupt JSON, permission error — all treated as "no valid metadata"
      return undefined;
    }
  }

  /**
   * Best-effort cleanup of orphaned temp files left by dead processes.
   *
   * Scans the parent directory for all temp files matching this lock's naming
   * pattern (`{baseName}.tmp-{pid}-...`), parses the PID from each filename,
   * and removes files whose PID is no longer alive. Files with unparseable
   * PIDs are left untouched (conservative — don't delete what we can't verify).
   *
   * This is safe because the class is single-host-only (cross-host usage
   * throws `IncompatibleHostnameMultiProcessMutexError`).
   */
  #cleanupDeadProcessTempFiles(): void {
    const parentDir = path.dirname(this.#lockFilePath);
    const baseName = path.basename(this.#lockFilePath);
    const prefix = `${baseName}.tmp-`;

    try {
      const entries = fs.readdirSync(parentDir);
      for (const entry of entries) {
        if (!entry.startsWith(prefix)) {
          continue;
        }

        // Parse PID from filename: {baseName}.tmp-{pid}-{sessionId}-{ts}-{rand}
        const afterPrefix = entry.slice(prefix.length);
        const pidStr = afterPrefix.split("-")[0];
        const pid = Number(pidStr);

        if (!Number.isSafeInteger(pid) || pid < 1) {
          // Can't verify liveness — leave file alone
          continue;
        }

        if (this.#isProcessAlive(pid)) {
          continue;
        }

        try {
          fs.unlinkSync(path.join(parentDir, entry));
          log(`Cleaned up orphaned temp file: ${entry}`);
        } catch {
          // Best effort
        }
      }
    } catch {
      // Best effort — parent directory may not be readable
    }
  }
}

/**
 * A class that implements an asynchronous mutex (mutual exclusion) lock.
 *
 * The mutex ensures that only one asynchronous operation can be executed at a time,
 * providing exclusive access to a shared resource.
 */
export class AsyncMutex {
  #acquired = false;
  readonly #queue: Array<() => void> = [];

  /**
   * Acquires the mutex, running the provided function exclusively,
   * and releasing it afterwards.
   *
   * @param f The function to run.
   * @returns The result of the function.
   */
  public async exclusiveRun<ReturnT>(
    f: () => ReturnT,
  ): Promise<Awaited<ReturnT>> {
    const release = await this.#acquire();

    try {
      return await f();
    } finally {
      await release();
    }
  }

  /**
   * Acquires the mutex, returning a function that releases it.
   */
  async #acquire(): Promise<() => Promise<void>> {
    if (!this.#acquired) {
      this.#acquired = true;
      return async () => {
        this.#acquired = false;
        const next = this.#queue.shift();
        if (next !== undefined) {
          next();
        }
      };
    }

    return await new Promise<() => Promise<void>>((resolve) => {
      this.#queue.push(() => {
        resolve(this.#acquire());
      });
    });
  }
}

interface SharedPromiseSuccessfulExecutionResult<ValueT> {
  success: true;
  value: ValueT;
}

type SharedPromiseExecutionResult<ValueT> =
  | SharedPromiseSuccessfulExecutionResult<ValueT>
  | { success: false; error: unknown };

type SharedPromiseCachedResult<ValueT> =
  // We wrapped the resolved value so that we can distinguish not-cached from
  // `undefined` cached values, and between Promise and value.
  | SharedPromiseSuccessfulExecutionResult<ValueT>
  | Promise<SharedPromiseExecutionResult<ValueT>>;

/**
 * A class that deduplicates the concurrent computations of an asynchronous
 * operation based on a string key, by sharing the same Promise for all
 * concurrent calls.
 *
 * This class is useful when the operation is expensive, or you need to
 * guarantee that it's only executed once per key.
 *
 * For this cache to work correctly, the operation has to be either idempotent,
 * or virtually idempotent (e.g. reading the same file multiple times in a very
 * short time, in a context where it shouldn't be changed).
 *
 * The results of the first operation run per key are cached during the lifetime
 * of the class, or until the `delete` or `clear` methods are called.
 *
 * Note that you should always use the same function/operation per cache key. If
 * you call `getOrCompute` with the same key but different functions, the
 * first function will be used for all the calls.
 *
 * Notes on async stack traces: This class is designed to preserve as much as
 * possible of the producer async stack trace, including the place where the
 * first `getOrCompute` computation is started and where the producer throws. To
 * achieve this, you should provide an async lambda of the shape
 * `async () => await myFunction()`, instead of directly passing `myFunction`.
 * You should also try to immediately await the calls to `getOrCompute`.
 *
 * Concurrent callers for the same in-flight computation receive the same
 * original thrown value, so their own `getOrCompute` call site won't
 * necessarily be present in the error stack.
 *
 * Notes on concurrency: `getOrCompute` stores the in-flight promise in the
 * cache before invoking the producer function. Subsequent calls with the same
 * key, including synchronous same-key reentrant calls from the producer,
 * observe that promise and await the same computation instead of invoking their
 * own function. A producer must still not await a same-key reentrant call
 * before completing, because it would wait on its own in-flight result.
 *
 * This guarantee only applies while the cache entry remains installed. Calling
 * `delete` or `clear` during an in-flight computation lets later callers start
 * a new computation, and the older in-flight result won't repopulate the cache.
 */
export class SharedPromiseCache<ValueT> {
  readonly #cache = new Map<string, SharedPromiseCachedResult<ValueT>>();

  /**
   * Returns the cached value associated to the key, or computes it if needed,
   * guaranteeing that it's only computed once per key.
   *
   * @param key The cache key associated to the value.
   * @param fn The function that computes the value when it's not cached. Please
   * read the class docs to understand the requirements it should meet.
   * @returns The value.
   * @throws The original value thrown or rejected by the function. Concurrent
   * callers for the same in-flight computation observe the same thrown value, so
   * their stack reflects the original computation, not necessarily each
   * awaiting call site.
   */
  public async getOrCompute(
    key: string,
    fn: () => Promise<ValueT>,
  ): Promise<ValueT> {
    const cached = this.#cache.get(key);
    if (cached !== undefined) {
      if (!(cached instanceof Promise)) {
        return cached.value;
      }

      const cachedResult = await cached;

      this.#updateResolvedPromiseCache(key, cached, cachedResult);

      if (cachedResult.success) {
        return cachedResult.value;
      }

      throw cachedResult.error;
    }

    // Create and cache the in-flight promise before invoking `fn`, because
    // `fn` can synchronously re-enter `getOrCompute` with the same key. The
    // reentrant call must observe this promise instead of a cache miss, or it
    // could start a second computation for the same key.
    //
    // `Promise.withResolvers` lets the first caller still await `fn` directly,
    // preserving the producer async stack.
    const { promise, resolve } =
      Promise.withResolvers<SharedPromiseExecutionResult<ValueT>>();

    this.#cache.set(key, promise);

    let result: SharedPromiseExecutionResult<ValueT>;

    try {
      const value = await fn();
      result = { success: true, value };
    } catch (error) {
      result = { success: false, error };
    }

    resolve(result);

    this.#updateResolvedPromiseCache(key, promise, result);

    if (result.success) {
      return result.value;
    }

    throw result.error;
  }

  /**
   * Returns the cached value associated to the key without invoking any
   * producer. If the entry is in-flight, the value is not yet available and
   * this method returns `undefined` exactly as it would for a missing key.
   *
   * Use this for synchronous fast-path lookups; if the result is `undefined`
   * and you still want to compute the value, fall through to `getOrCompute`.
   *
   * Note that if `ValueT` includes `undefined` as a valid value, you won't be
   * able to distinguish between a cached `undefined` and a missing/in-flight
   * entry, but that's an intentional tradeoff to keep this method simple.
   *
   * @param key The cache key.
   * @returns The cached value, or `undefined` if the key is missing or
   * in-flight.
   */
  public peek(key: string): ValueT | undefined {
    const cached = this.#cache.get(key);
    if (cached === undefined || cached instanceof Promise) {
      return undefined;
    }
    return cached.value;
  }

  /**
   * Iterates over the entries that are successfully resolved, yielding
   * `[key, value]` pairs. In-flight entries are skipped because their value
   * is not yet known, and failed ones are removed from the cache.
   *
   * Producers are never invoked.
   */
  public *resolvedEntries(): IterableIterator<[string, ValueT]> {
    for (const [key, cached] of this.#cache) {
      if (!(cached instanceof Promise)) {
        yield [key, cached.value];
      }
    }
  }

  /**
   * Deletes the cached value associated to the key, if any. Note that this does
   * not cancel any ongoing operation. Callers that already observed the
   * in-flight promise will still wait for the original operation to complete,
   * but callers that start after the deletion may start a new computation.
   *
   * @param key The cache key to delete.
   */
  public delete(key: string): void {
    this.#cache.delete(key);
  }

  /**
   * Clears the cache, removing all the stored values, but without cancelling
   * any ongoing operation.
   */
  public clear(): void {
    this.#cache.clear();
  }

  /**
   * Updates the cache if needed once a promise got resolved.
   *
   * @param key The cache key.
   * @param promise The promise that got resolved.
   * @param result The result of the resolved promise.
   */
  #updateResolvedPromiseCache(
    key: string,
    promise: Promise<SharedPromiseExecutionResult<ValueT>>,
    result: SharedPromiseExecutionResult<ValueT>,
  ): void {
    // We only update the cache if the cached promise is still the one that got
    // resolved, which may not always be the case. The reason is that the
    // resolved promise may have been deleted and/or replaced in the cache.
    if (this.#cache.get(key) === promise) {
      if (result.success) {
        this.#cache.set(key, { success: true, value: result.value });
      } else {
        this.#cache.delete(key);
      }
    }
  }
}
