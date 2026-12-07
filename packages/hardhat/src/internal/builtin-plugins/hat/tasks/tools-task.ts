import type {
  LazyActionObject,
  NewTaskDefinitionBuilder,
  TaskArguments,
} from "../../../../types/tasks.js";
import type {
  NewToolsTaskActionFunction,
  NewToolsTaskDefinition,
} from "../types.js";

/**
 * Builds a tools task from a configured task builder and a lazily-loaded action.
 *
 * The standard builder's `setAction`/`build` are hardcoded to
 * `NewTaskActionFunction`, so it can't produce a `NewToolsTaskDefinition` on its
 * own. This helper requires the action to be a `NewToolsTaskActionFunction`
 * (rejecting wider actions at the call site), which is what makes re-narrowing
 * the built definition sound.
 */
export function buildToolsTask<TaskArgumentsT extends TaskArguments>(
  builder: NewTaskDefinitionBuilder<TaskArgumentsT>,
  action: LazyActionObject<NewToolsTaskActionFunction<TaskArgumentsT>>,
): NewToolsTaskDefinition {
  // The narrower action is assignable to the builder's `NewTaskActionFunction`,
  // and since `action` is statically a `NewToolsTaskActionFunction`, re-narrowing
  // the result is safe.
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- see above
  return builder.setAction(action).build() as NewToolsTaskDefinition;
}
