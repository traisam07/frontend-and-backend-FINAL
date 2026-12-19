// src/lib/domain/handover.ts
// CANONICAL DECLARATION — this file. Added 2026-12-19 for the shift-handover sheet
// (`src/routes/patients/handover/+page.svelte`), in the `front-end(Viet Hai)` workspace only.
//
// `[HARNESS]`: harness-defined, pending design confirmation. The handoff names no handover
// screen. This module RE-GROUPS the board's own projection (`PatientSummary`) and invents nothing:
// no value is computed, rounded, defaulted or inferred here. It is a pure function so it can be
// tested without a component.

import type { PatientSummary, ReviewStatus, RiskLevel } from './types';
import { rankPatients } from './rank';

/**
 * A risk band on the sheet. `unknown` is the S-05 group: a `riskLevel` that is `null` or not one of
 * the four recognised strings. It is a REAL section with its own heading, never folded into `Low`
 * (CLAUDE.md rule 14).
 */
export type HandoverBand = RiskLevel | 'unknown';

/** Most severe first, and the S-05 group LAST but never omitted. */
export const HANDOVER_BAND_ORDER = [
  'Critical',
  'High',
  'Medium',
  'Low',
  'unknown',
] as const satisfies readonly HandoverBand[];

/**
 * The section heading for each band. `Risk level unavailable` is the S-05 literal `RiskChip` already
 * renders, reused verbatim, never respelled.
 */
export const HANDOVER_BAND_LABEL = {
  Critical: 'Critical',
  High: 'High',
  Medium: 'Medium',
  Low: 'Low',
  unknown: 'Risk level unavailable',
} as const satisfies Record<HandoverBand, string>;

export interface HandoverRow {
  patient: PatientSummary;
  /** The status to DISPLAY: the backend's, or `reviewed` when marked locally in this session. */
  reviewStatus: ReviewStatus;
  /**
   * `true` when `reviewStatus` is `reviewed` only because of a local `Mark as reviewed`. The sheet
   * says so beside the chip, because a printed `Reviewed` that was never saved anywhere is exactly
   * the claim CLAUDE.md rule 10 forbids.
   */
  markedLocally: boolean;
}

export interface HandoverSection {
  band: HandoverBand;
  rows: readonly HandoverRow[];
}

export interface HandoverSummary {
  total: number;
  pendingReview: number;
  reviewStatusUnknown: number;
  dataLimited: number;
  sufficiencyUnknown: number;
}

function bandOf(patient: PatientSummary): HandoverBand {
  const level = patient.riskLevel;
  return level === 'Critical' || level === 'High' || level === 'Medium' || level === 'Low'
    ? level
    : 'unknown';
}

/**
 * Groups the patients into the five bands, in `HANDOVER_BAND_ORDER`.
 *
 * Inside a band the order is the BOARD'S order (`rankPatients`: pending review first, then score,
 * then latest charttime, then id), so a patient sits in the same relative position on the sheet as
 * on the screen. Every input patient appears in exactly one section, and every band appears even
 * when it is empty. An empty band is a stated count of 0, not a missing heading.
 *
 * @param isMarkedLocally the review log's `has`; injected so this module stays free of Svelte state.
 */
export function toHandoverSections(
  patients: readonly PatientSummary[],
  isMarkedLocally: (patientId: string) => boolean,
): readonly HandoverSection[] {
  const buckets: Record<HandoverBand, HandoverRow[]> = {
    Critical: [],
    High: [],
    Medium: [],
    Low: [],
    unknown: [],
  };

  for (const patient of rankPatients(patients)) {
    const markedLocally = isMarkedLocally(patient.patientId) && patient.reviewStatus !== 'reviewed';
    buckets[bandOf(patient)].push({
      patient,
      reviewStatus: markedLocally ? 'reviewed' : patient.reviewStatus,
      markedLocally,
    });
  }

  return HANDOVER_BAND_ORDER.map((band) => ({ band, rows: buckets[band] }));
}

/**
 * Counts for the sheet's summary line. Review counts use the DISPLAYED status, so the summary and
 * the rows below it can never disagree. Each count is a count of a schema field and prints verbatim.
 */
export function summariseHandover(sections: readonly HandoverSection[]): HandoverSummary {
  const rows = sections.flatMap((section) => section.rows);
  return {
    total: rows.length,
    pendingReview: rows.filter((row) => row.reviewStatus === 'pending_review').length,
    reviewStatusUnknown: rows.filter((row) => row.reviewStatus === 'unknown').length,
    dataLimited: rows.filter((row) => row.patient.sufficientData === 'insufficient').length,
    sufficiencyUnknown: rows.filter((row) => row.patient.sufficientData === null).length,
  };
}
