/**
 * The most spans, besides the root, that a trace handed to the reporting
 * subprocess can have. It goes as a command-line argument, which is limited in
 * length, so spans beyond it are dropped.
 */
export const MAX_TRACE_SPANS = 50;

/**
 * The longest a trace handed to the reporting subprocess can be, as the
 * quoted command-line argument it becomes. Windows limits a whole command
 * line to 32,767 characters, and this leaves room for the paths of Node.js and
 * the subprocess's script.
 */
export const MAX_TRACE_ARGUMENT_LENGTH: number = 24 * 1024;

/**
 * The attribute set on the root span when spans were dropped to fit the trace
 * on the command line, with how many.
 */
export const DROPPED_SPANS_ATTRIBUTE = "hardhat.spans_dropped";

/**
 * The attribute set on a span that was still open when the trace was
 * reported, and was closed at the root's end.
 */
export const UNFINISHED_SPAN_ATTRIBUTE = "hardhat.span.unfinished";
