export * from "./enums";
export * from "./dto";
export type {
  IncidentCreatedPayload,
  IncidentUpdatedPayload,
  IncidentStatusChangedPayload,
  ResourceUpdatedPayload,
  TimelineEventPayload,
  SocketEventPayloadMap,
} from "./socket-events";

// Re-exported as a plain assignment (rather than `export { SocketEvent } from ...`)
// so bundlers that statically analyze CommonJS output (e.g. Vite/Rollup's
// cjs-module-lexer-based interop) can reliably detect this as a real named
// export, rather than the getter-based re-export pattern TS otherwise emits.
import { SocketEvent as SocketEventValue } from "./socket-events";
export const SocketEvent = SocketEventValue;
