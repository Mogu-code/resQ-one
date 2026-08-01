import { TimelineActorType } from "@prisma/client";
import { prisma } from "../utils/prisma-client";
import { broadcast } from "../websocket/gateway";
import { SocketEvent } from "@disaster-platform/shared-types";
import { toTimelineEventDto } from "../utils/mappers";

interface RecordTimelineEventParams {
  incidentId: string;
  eventType: string;
  payload: Record<string, unknown>;
  actorType: TimelineActorType;
  actorId?: string | null;
}

/**
 * Appends an immutable audit record to an incident's timeline and broadcasts
 * it to connected dashboard clients. This is the single write path for
 * incident history — every status change, human override, and (later) AI
 * agent output must go through here so the audit trail is complete.
 */
export async function recordTimelineEvent(params: RecordTimelineEventParams) {
  const event = await prisma.timelineEvent.create({
    data: {
      incidentId: params.incidentId,
      eventType: params.eventType,
      payload: params.payload,
      actorType: params.actorType,
      actorId: params.actorId ?? null,
    },
  });

  broadcast(SocketEvent.TIMELINE_EVENT, { event: toTimelineEventDto(event) });

  return event;
}
