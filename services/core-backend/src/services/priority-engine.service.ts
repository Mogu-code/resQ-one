import { Severity, DisasterType } from "@prisma/client";

/**
 * Deterministic, explainable priority scoring. This is intentionally NOT an
 * AI/LLM component — priority scoring needs to be auditable to a supervising
 * authority, and a rule table is more appropriate and more trustworthy than
 * a model call for this decision. See architecture doc section on the
 * Priority Engine for the reasoning.
 */

const SEVERITY_WEIGHT: Record<Severity, number> = {
  MINOR: 10,
  MODERATE: 35,
  SEVERE: 65,
  CRITICAL: 90,
};

// Disaster types that typically involve higher likelihood of trapped/injured
// people get a small additional weight. This table is deliberately simple
// and fully editable by an operator/admin in a future iteration.
const DISASTER_TYPE_WEIGHT: Record<DisasterType, number> = {
  BUILDING_COLLAPSE: 10,
  EARTHQUAKE: 10,
  FLOOD: 6,
  FIRE: 8,
  LANDSLIDE: 8,
  CYCLONE: 5,
  OTHER: 0,
};

export function computePriorityScore(params: { severity: Severity; disasterType: DisasterType }): number {
  const base = SEVERITY_WEIGHT[params.severity];
  const disasterBonus = DISASTER_TYPE_WEIGHT[params.disasterType];
  return Math.min(100, base + disasterBonus);
}

// SLA response-time targets per severity tier, in minutes. Real values should
// be configured per-agency/per-jurisdiction; these are sane defaults for a
// pilot deployment and are intentionally centralized here, not scattered.
const SLA_MINUTES: Record<Severity, number> = {
  CRITICAL: 15,
  SEVERE: 30,
  MODERATE: 60,
  MINOR: 180,
};

export function computeSlaDeadline(severity: Severity, from: Date = new Date()): Date {
  const minutes = SLA_MINUTES[severity];
  return new Date(from.getTime() + minutes * 60 * 1000);
}
