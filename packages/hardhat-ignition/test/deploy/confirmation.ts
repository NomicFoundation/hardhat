import type { UserInterruptionHooks } from "hardhat/types/hooks";

import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { HardhatError } from "@nomicfoundation/hardhat-errors";
import {
  assertRejectsWithHardhatError,
  createTestEnvManager,
} from "@nomicfoundation/hardhat-test-utils";

import { useEphemeralIgnitionProject } from "../test-helpers/use-ignition-project.js";

const DEPLOY_QUESTION = "Confirm deploy to network default (1337)?";

describe("deploy confirmation", function () {
  // The fixture's default network uses the chain id 1337, so deploying to it
  // asks for confirmation
  const project = useEphemeralIgnitionProject("default-with-new-chain-id");

  const envChanges = createTestEnvManager();

  let questions: Array<{ interruptor: string; inputDescription: string }>;

  beforeEach(function () {
    envChanges.unsetEnvVar("HARDHAT_IGNITION_CONFIRM_DEPLOYMENT");
    envChanges.unsetEnvVar("HARDHAT_IGNITION_CONFIRM_RESET");
    questions = [];
  });

  afterEach(function () {
    process.exitCode = undefined;
  });

  function answerWith(answer: () => string): void {
    const handlers: Partial<UserInterruptionHooks> = {
      requestInput: async (_context, interruptor, inputDescription) => {
        questions.push({ interruptor, inputDescription });
        return answer();
      },
    };

    project.hre.hooks.registerHandlers("userInterruptions", handlers);
  }

  async function deploy() {
    return await project.hre.tasks.getTask(["ignition", "deploy"]).run({
      modulePath: "./ignition/modules/LockModule.js",
    });
  }

  it("should deploy when the confirmation is answered with yes", async function () {
    answerWith(() => "y");

    const result = await deploy();

    assert.notEqual(result, null);
    assert.deepEqual(questions, [
      {
        interruptor: "hardhat-ignition",
        inputDescription: `${DEPLOY_QUESTION} (y/N)`,
      },
    ]);
  });

  it("should cancel the deployment when the confirmation is answered with no", async function () {
    answerWith(() => "n");

    const result = await deploy();

    assert.equal(result, null);
    assert.equal(process.exitCode, 1);
  });

  it("should cancel the deployment when the confirmation gets an empty answer", async function () {
    answerWith(() => "");

    const result = await deploy();

    assert.equal(result, null);
    assert.equal(process.exitCode, 1);
  });

  it("should fail with an error naming the env var when the confirmation is closed without an answer", async function () {
    answerWith(() => {
      throw new HardhatError(
        HardhatError.ERRORS.CORE.GENERAL.PROMPT_CLOSED_BEFORE_ANSWER,
        { interruptor: "hardhat-ignition" },
      );
    });

    await assertRejectsWithHardhatError(
      deploy(),
      HardhatError.ERRORS.IGNITION.DEPLOY.CONFIRMATION_NOT_ANSWERED,
      {
        question: DEPLOY_QUESTION,
        envVarName: "HARDHAT_IGNITION_CONFIRM_DEPLOYMENT",
      },
    );
  });

  it("should not ask for confirmation when HARDHAT_IGNITION_CONFIRM_DEPLOYMENT is set", async function () {
    envChanges.setEnvVar("HARDHAT_IGNITION_CONFIRM_DEPLOYMENT", "true");
    answerWith(() => "n");

    const result = await deploy();

    assert.notEqual(result, null);
    assert.deepEqual(questions, []);
  });
});
