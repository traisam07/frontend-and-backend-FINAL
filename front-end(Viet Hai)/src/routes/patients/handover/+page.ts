// src/routes/patients/handover/+page.ts
// CANONICAL DECLARATION — this file. Added 2026-12-19 (`front-end(Viet Hai)` only).
//
// The shift-handover sheet reads the SAME board projection as `/patients` through the same source
// selector, so the sheet can never show a patient set the board does not. It is a static route
// segment, so SvelteKit matches it before `[patientId]`; a patient whose id is literally
// `handover` would be shadowed here, which no source in this repository produces.

import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { resolvePatientSource } from '$lib/data/source';

export const load: PageLoad = async ({ fetch, depends }) => {
  depends('pulsemind:board');

  const source = resolvePatientSource(fetch);
  const inFlight = new AbortController();
  const parsed = await source.listPatients(inFlight.signal).finally(() => inFlight.abort());

  if (!parsed.ok) {
    // Same U-21 lead-in as the board, verbatim: a sheet built on an unvalidated list is worse than
    // no sheet, so it fails loudly into the route's error boundary rather than printing a partial.
    error(502, {
      message: `Board could not be validated: ${parsed.problem}`,
      code: 'CONTRACT_VIOLATION',
    });
  }

  return { patients: parsed.value };
};
