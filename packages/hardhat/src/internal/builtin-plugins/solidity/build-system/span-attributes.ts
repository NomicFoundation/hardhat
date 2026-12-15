import type { CompilationJob } from "../../../../types/solidity/compilation-job.js";
import type { SpanAttributes } from "../../../performance/types.js";

/**
 * Returns the performance span attributes describing a compilation job.
 */
export function getCompilationJobSpanAttributes(
  job: CompilationJob,
): SpanAttributes {
  let fileCount = 0;
  for (const _ of job.dependencyGraph.getAllFiles()) {
    fileCount++;
  }

  return {
    "solc.version": job.solcConfig.version,
    "solc.via_ir": job.solcConfig.settings?.viaIR === true,
    "solidity.root_files": job.dependencyGraph.getRoots().size,
    "solidity.files": fileCount,
  };
}
