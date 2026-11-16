import type { SentryTransactionEvent } from "../types.js";

/**
 * Replaces every string attribute value in the event with the result of
 * `anonymize`, in place. Attribute values are the only free-form data in a
 * trace, so they're the only place a path or a secret could be.
 */
export function anonymizeTransactionAttributes(
  event: SentryTransactionEvent,
  anonymize: (value: string) => string,
): void {
  for (const data of [
    event.contexts.trace.data,
    ...event.spans.map((s) => s.data),
  ]) {
    for (const [key, value] of Object.entries(data)) {
      if (typeof value === "string") {
        data[key] = anonymize(value);
      }
    }
  }
}
