/**
 * The result of detecting whether the current process is running inside an
 * AI coding agent environment.
 */
export interface AgentEnvironment {
  /**
   * True if at least one agent environment was detected.
   */
  isAgent: boolean;

  /**
   * The identifiers of every detected agent, deduplicated.
   *
   * More than one agent can be reported at the same time, as agent sessions
   * can be nested.
   */
  agents: string[];
}

/**
 * The agents detected by name, each with the environment variables it sets in
 * the commands it runs. Variables that an editor or workspace sets for every
 * shell, including the ones a person types in, are left out, so that a person
 * isn't reported as an agent.
 */
const KNOWN_AGENTS: Array<{
  name: string;
  isDetected: (env: NodeJS.ProcessEnv) => boolean;
}> = [
  {
    name: "claude-code",
    isDetected: (env) =>
      env.CLAUDECODE !== undefined || env.CLAUDE_CODE_ENTRYPOINT !== undefined,
  },
  {
    name: "codex",
    isDetected: (env) =>
      env.CODEX_THREAD_ID !== undefined ||
      env.CODEX_CI !== undefined ||
      env.CODEX_SANDBOX !== undefined ||
      env.CODEX_SANDBOX_NETWORK_DISABLED !== undefined,
  },
  {
    name: "cursor-cli",
    isDetected: (env) =>
      env.CURSOR_AGENT !== undefined ||
      env.CURSOR_EXTENSION_HOST_ROLE === "agent-exec",
  },
  {
    name: "gemini-cli",
    isDetected: (env) => env.GEMINI_CLI !== undefined,
  },
  {
    name: "copilot-cli",
    isDetected: (env) =>
      env.COPILOT_CLI !== undefined ||
      env.COPILOT_AGENT_SESSION_ID !== undefined,
  },
  {
    name: "opencode",
    isDetected: (env) =>
      env.OPENCODE !== undefined || env.OPENCODE_CLIENT !== undefined,
  },
  {
    name: "augment-cli",
    isDetected: (env) => env.AUGMENT_AGENT !== undefined,
  },
  {
    name: "antigravity",
    isDetected: (env) => env.ANTIGRAVITY_AGENT !== undefined,
  },
];

/**
 * The longest agent name taken from the generic `AI_AGENT` variable.
 */
const MAX_AI_AGENT_NAME_LENGTH = 64;

/**
 * Detects whether the current process is running inside an AI coding agent
 * environment, based on the environment variables that those tools set in
 * the shells they spawn.
 *
 * Currently supported: Claude Code, Codex, Cursor CLI, Gemini CLI, Copilot
 * CLI, OpenCode, Augment CLI and Antigravity. Other agents that advertise
 * themselves via the generic `AI_AGENT` variable are reported by its value,
 * or as "unknown" if nothing is left of it once normalized.
 *
 * @returns The detected agent environment.
 */
export function detectAgentEnvironment(): AgentEnvironment {
  const env = process.env;

  const detectedAgents = KNOWN_AGENTS.filter((agent) =>
    agent.isDetected(env),
  ).map((agent) => agent.name);

  // Generic marker set by some agents alongside their own variables (e.g.
  // Claude Code sets `AI_AGENT=claude-code_<version>_agent`). It is only
  // reported when no known agent matched, to avoid double counting
  if (detectedAgents.length === 0 && env.AI_AGENT !== undefined) {
    detectedAgents.push(normalizeAiAgentName(env.AI_AGENT));
  }

  return {
    isAgent: detectedAgents.length > 0,
    agents: detectedAgents,
  };
}

/**
 * Turns the value of `AI_AGENT`, which any tool can set to anything, into a
 * short name: the lowercase letters, digits and `-` it starts with. Everything
 * from the first other character on, such as a version or the rest of an email
 * address, is dropped.
 */
function normalizeAiAgentName(value: string): string {
  const name = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-].*/s, "")
    .slice(0, MAX_AI_AGENT_NAME_LENGTH);

  return name === "" ? "unknown" : name;
}

/**
 * Checks whether the current process is running interactively, meaning both
 * stdin and stdout are TTYs.
 *
 * This is orthogonal to agent detection, but can be a useful hint of whether
 * the process is running in an automated environment.
 *
 * @returns True if the current process is running interactively.
 */
export function isInteractive(): boolean {
  return process.stdin.isTTY === true && process.stdout.isTTY === true;
}
