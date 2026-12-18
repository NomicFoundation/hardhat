import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { detectAgentEnvironment, isInteractive } from "../src/environment.js";

// Get the original ENV variables and TTY states so they can be restored
// after each test
const ORIGINAL_ENV_VARS = process.env;
const ORIGINAL_STDIN_IS_TTY = process.stdin.isTTY;
const ORIGINAL_STDOUT_IS_TTY = process.stdout.isTTY;

describe("environment", () => {
  describe("detectAgentEnvironment", () => {
    beforeEach(() => {
      process.env = {};
    });

    afterEach(() => {
      // Restore original ENV variables
      process.env = ORIGINAL_ENV_VARS;
    });

    it("should detect no agent when all the ENV variables are undefined", () => {
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: false,
        agents: [],
      });
    });

    it("should detect claude-code via the ENV variable CLAUDECODE", () => {
      process.env.CLAUDECODE = "1";
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: true,
        agents: ["claude-code"],
      });
    });

    it("should detect claude-code via the ENV variable CLAUDE_CODE_ENTRYPOINT", () => {
      process.env.CLAUDE_CODE_ENTRYPOINT = "cli";
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: true,
        agents: ["claude-code"],
      });
    });

    it("should not duplicate claude-code when both of its ENV variables are set", () => {
      process.env.CLAUDECODE = "1";
      process.env.CLAUDE_CODE_ENTRYPOINT = "cli";
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: true,
        agents: ["claude-code"],
      });
    });

    it("should detect codex via the ENV variable CODEX_THREAD_ID", () => {
      process.env.CODEX_THREAD_ID = "019f2222-5970-7771-bbb8-af0972db9601";
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: true,
        agents: ["codex"],
      });
    });

    it("should detect codex via the ENV variable CODEX_CI", () => {
      process.env.CODEX_CI = "1";
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: true,
        agents: ["codex"],
      });
    });

    it("should detect codex via the ENV variable CODEX_SANDBOX_NETWORK_DISABLED", () => {
      process.env.CODEX_SANDBOX_NETWORK_DISABLED = "1";
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: true,
        agents: ["codex"],
      });
    });

    it("should detect codex via the ENV variable CODEX_SANDBOX", () => {
      process.env.CODEX_SANDBOX = "seatbelt";
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: true,
        agents: ["codex"],
      });
    });

    for (const [variable, value, agent] of [
      ["CURSOR_AGENT", "1", "cursor-cli"],
      ["CURSOR_EXTENSION_HOST_ROLE", "agent-exec", "cursor-cli"],
      ["GEMINI_CLI", "1", "gemini-cli"],
      ["COPILOT_CLI", "1", "copilot-cli"],
      ["COPILOT_AGENT_SESSION_ID", "abc123", "copilot-cli"],
      ["OPENCODE", "1", "opencode"],
      ["OPENCODE_CLIENT", "cli", "opencode"],
      ["AUGMENT_AGENT", "1", "augment-cli"],
      ["ANTIGRAVITY_AGENT", "1", "antigravity"],
    ]) {
      it(`should detect ${agent} via the ENV variable ${variable}`, () => {
        process.env[variable] = value;
        assert.deepEqual(detectAgentEnvironment(), {
          isAgent: true,
          agents: [agent],
        });
      });
    }

    it("should not detect markers that editors and workspaces set for every shell, or unsupported agents", () => {
      process.env.CURSOR_TRACE_ID = "abc123";
      process.env.CURSOR_EXTENSION_HOST_ROLE = "user";
      process.env.REPL_ID = "abc123";
      process.env.COPILOT_MODEL = "gpt-5";
      process.env.AGENT = "amp";
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: false,
        agents: [],
      });
    });

    it("should report the name in the generic ENV variable AI_AGENT when it is the only one set", () => {
      process.env.AI_AGENT = "something-new_1-0-0_agent";
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: true,
        agents: ["something-new"],
      });
    });

    it("should normalize the value of the generic ENV variable AI_AGENT", () => {
      process.env.AI_AGENT = ` Custom-Agent${"x".repeat(100)} 2.0`;
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: true,
        agents: [`custom-agent${"x".repeat(52)}`],
      });
    });

    it("should keep no more than a name from the generic ENV variable AI_AGENT", () => {
      process.env.AI_AGENT = "jane.doe@acme.com";
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: true,
        agents: ["jane"],
      });
    });

    it("should report unknown when nothing is left of the generic ENV variable AI_AGENT once normalized", () => {
      process.env.AI_AGENT = " !! ";
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: true,
        agents: ["unknown"],
      });
    });

    it("should ignore the generic ENV variable AI_AGENT when a known agent was already detected", () => {
      process.env.CLAUDECODE = "1";
      process.env.AI_AGENT = "claude-code_2-1-198_agent";
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: true,
        agents: ["claude-code"],
      });
    });

    it("should detect multiple agents in nested sessions", () => {
      process.env.CLAUDECODE = "1";
      process.env.CODEX_THREAD_ID = "019f2222-5970-7771-bbb8-af0972db9601";
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: true,
        agents: ["claude-code", "codex"],
      });
    });

    it("should not detect an agent in a CI environment without agent ENV variables", () => {
      process.env.CI = "true";
      process.env.GITHUB_ACTIONS = "true";
      assert.deepEqual(detectAgentEnvironment(), {
        isAgent: false,
        agents: [],
      });
    });
  });

  describe("isInteractive", () => {
    beforeEach(() => {
      process.stdin.isTTY = false;
      process.stdout.isTTY = false;
    });

    afterEach(() => {
      // Restore original TTY states
      process.stdin.isTTY = ORIGINAL_STDIN_IS_TTY;
      process.stdout.isTTY = ORIGINAL_STDOUT_IS_TTY;
    });

    it("should be false when neither stdin nor stdout is a TTY", () => {
      assert.equal(isInteractive(), false);
    });

    it("should be true when both stdin and stdout are TTYs", () => {
      process.stdin.isTTY = true;
      process.stdout.isTTY = true;
      assert.equal(isInteractive(), true);
    });

    it("should be false when only stdout is a TTY", () => {
      process.stdout.isTTY = true;
      assert.equal(isInteractive(), false);
    });

    it("should be false when only stdin is a TTY", () => {
      process.stdin.isTTY = true;
      assert.equal(isInteractive(), false);
    });
  });
});
