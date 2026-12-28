/**
 * Convert Ignition id to an escaped version for safe use in Mermaid diagrams.
 */
export function toEscapedId(id: string): string {
  return id
    .replaceAll("(", "__")
    .replaceAll(")", "___")
    .replaceAll("[", "_open_")
    .replaceAll("]", "_close_")
    .replaceAll(",", "____")
    .replaceAll("~", "_____")
    .replaceAll("#", "______")
    .replaceAll(" ", "_______");
}
