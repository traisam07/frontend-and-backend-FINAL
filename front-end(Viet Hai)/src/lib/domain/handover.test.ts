import { expect, test } from 'vitest';
import type { PatientSummary } from './types';
import { HANDOVER_BAND_ORDER, summariseHandover, toHandoverSections } from './handover';

function patient(over: Partial<PatientSummary> & { patientId: string }): PatientSummary {
  return {
    bedCode: null,
    careUnit: null,
    promptId: null,
    reviewStatus: 'reviewed',
    riskLevel: 'Low',
    riskScore: 10,
    sufficientData: 'sufficient',
    latestChartTime: new Date('2026-08-16T11:00:00Z'),
    topContributors: [],
    heldAtLevel: { kind: 'unavailable' },
    ...over,
  };
}

const none = () => false;
const idsIn = (sections: ReturnType<typeof toHandoverSections>, band: string) =>
  sections.find((s) => s.band === band)?.rows.map((r) => r.patient.patientId);

test('every band is present, in severity order, even when empty', () => {
  const sections = toHandoverSections([], none);
  expect(sections.map((s) => s.band)).toEqual([...HANDOVER_BAND_ORDER]);
  expect(sections.every((s) => s.rows.length === 0)).toBe(true);
});

test('a null risk level lands in the S-05 section, never in Low', () => {
  const sections = toHandoverSections(
    [patient({ patientId: 'A', riskLevel: null, riskScore: null })],
    none,
  );
  expect(idsIn(sections, 'unknown')).toEqual(['A']);
  expect(idsIn(sections, 'Low')).toEqual([]);
});

test('every patient appears exactly once', () => {
  const input = [
    patient({ patientId: 'A', riskLevel: 'Critical' }),
    patient({ patientId: 'B', riskLevel: 'High' }),
    patient({ patientId: 'C', riskLevel: 'Medium' }),
    patient({ patientId: 'D', riskLevel: 'Low' }),
    patient({ patientId: 'E', riskLevel: null }),
  ];
  const rows = toHandoverSections(input, none).flatMap((s) => s.rows);
  expect(rows.map((r) => r.patient.patientId).toSorted()).toEqual(['A', 'B', 'C', 'D', 'E']);
});

test('inside a band the board order holds: pending review first, then score', () => {
  const sections = toHandoverSections(
    [
      patient({ patientId: 'reviewed-high-score', riskLevel: 'High', riskScore: 80 }),
      patient({
        patientId: 'pending-low-score',
        riskLevel: 'High',
        riskScore: 66,
        reviewStatus: 'pending_review',
      }),
      patient({
        patientId: 'pending-high-score',
        riskLevel: 'High',
        riskScore: 70,
        reviewStatus: 'pending_review',
      }),
    ],
    none,
  );
  expect(idsIn(sections, 'High')).toEqual([
    'pending-high-score',
    'pending-low-score',
    'reviewed-high-score',
  ]);
});

test('a local mark shows as Reviewed and is flagged as local', () => {
  const sections = toHandoverSections(
    [patient({ patientId: 'A', reviewStatus: 'pending_review' })],
    (id) => id === 'A',
  );
  const row = sections.flatMap((s) => s.rows)[0];
  expect(row?.reviewStatus).toBe('reviewed');
  expect(row?.markedLocally).toBe(true);
});

test('a backend Reviewed patient is never flagged as a local mark', () => {
  const sections = toHandoverSections([patient({ patientId: 'A' })], () => true);
  expect(sections.flatMap((s) => s.rows)[0]?.markedLocally).toBe(false);
});

test('no clinical field is changed by grouping', () => {
  const input = patient({ patientId: 'A', riskLevel: 'Critical', riskScore: 0.5430001 });
  const row = toHandoverSections([input], none).flatMap((s) => s.rows)[0];
  expect(row?.patient).toBe(input);
});

test('summary counts use the displayed review status', () => {
  const sections = toHandoverSections(
    [
      patient({ patientId: 'A', reviewStatus: 'pending_review' }),
      patient({ patientId: 'B', reviewStatus: 'pending_review' }),
      patient({ patientId: 'C', reviewStatus: 'unknown', sufficientData: null }),
      patient({ patientId: 'D', sufficientData: 'insufficient' }),
    ],
    (id) => id === 'B',
  );
  expect(summariseHandover(sections)).toEqual({
    total: 4,
    pendingReview: 1,
    reviewStatusUnknown: 1,
    dataLimited: 1,
    sufficiencyUnknown: 1,
  });
});
