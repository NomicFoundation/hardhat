import type { HardhatRuntimeEnvironment } from "../../../types/hre.js";
import type { NetworkManager } from "../../../types/network.js";
import type {
  BaseTaskDefinition,
  EmptyTaskDefinition,
  LazyActionObject,
  TaskArguments,
} from "../../../types/tasks.js";

/**
 * The subset of the HRE that tools tasks are allowed to use.
 *
 * It is narrowed to what the hat binary can provide without always creating
 * a real HRE.
 */
export interface ToolsHardhatRuntimeEnvironment {
  network: Pick<NetworkManager, "create">;
}

/**
 * The fake HRE that the hat binary builds so it can parse and run utils without
 * creating a real one. It's the surface utils actions use
 * ({@link ToolsHardhatRuntimeEnvironment}) plus the `config` that
 * `TaskManagerImplementation` needs to build the task map.
 */
export interface FakeHatHardhatRuntimeEnvironment extends ToolsHardhatRuntimeEnvironment {
  config: Pick<HardhatRuntimeEnvironment["config"], "tasks" | "plugins">;
}

/**
 * The type of a tools task's action function.
 *
 * It mirrors `NewTaskActionFunction`, but the HRE passed as the second argument
 * is narrowed to `ToolsHardhatRuntimeEnvironment` so that tools tasks only
 * depend on the small surface that both the Hardhat CLI and the hat binary can
 * provide.
 */
export type NewToolsTaskActionFunction<
  TaskArgumentsT extends TaskArguments = TaskArguments,
> = (taskArguments: TaskArgumentsT, hre: ToolsHardhatRuntimeEnvironment) => any;

/**
 * The definition of a tools task.
 *
 * It mirrors `NewTaskDefinition`, but narrows that action to a
 * `NewToolsTaskActionFunction`.
 */
export type NewToolsTaskDefinition = BaseTaskDefinition & {
  action: LazyActionObject<NewToolsTaskActionFunction>;
};

/**
 * The subset of `TaskDefinition` that tools tasks produce: either an empty task
 * (a namespace placeholder) or a tools task. Override tasks are not supported.
 */
export type ToolsTaskDefinition = EmptyTaskDefinition | NewToolsTaskDefinition;
