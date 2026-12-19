<!-- src/routes/patients/handover/+page.svelte
     CANONICAL DECLARATION — this file. Added 2026-12-19, `front-end(Viet Hai)` only.

     SHIFT HANDOVER SHEET. `[HARNESS]`: harness-defined, pending design confirmation. The handoff
     names no such screen. One printable page that lists every loaded patient, grouped by risk band
     (most severe first, the S-05 group last but never dropped), so an outgoing clinician can walk
     an incoming one through the unit from paper or from the screen.

     WHAT IT IS NOT. It computes nothing. Every clinical slot is rendered by the component that
     already owns its literal on the board (`RiskChip` (S-01…S-05, S-35), `ReviewChip`
     (S-07…S-09), `InsufficientChip` (S-10), `AbsoluteTime` (U-14)), so the sheet cannot acquire a
     second spelling of any mandated string. The page owns only its own headings, the U-22 and S-38
     slot literals (copied verbatim from `docs/spec/ui-states.md`), and the snapshot warning.

     PAPER GOES STALE, which is the one risk a printed sheet adds. So: the relative age is NOT
     printed beside any timestamp (`showRelative={false}`), because "(13 min ago)" on a sheet read two
     hours later is a false statement. Every timestamp prints its date, and the sheet states when
     it was prepared and that the screen, not the paper, is current. -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { resolve } from '$app/paths';
  import type { PageProps } from './$types';
  import { getAppClock, getReviewLog } from '$lib/state/context';
  import { primaryDriver } from '$lib/domain/derive';
  import { formatAbsolute, toDateTimeAttribute } from '$lib/domain/format';
  import { HANDOVER_BAND_LABEL, summariseHandover, toHandoverSections } from '$lib/domain/handover';
  import RiskChip from '$lib/components/RiskChip.svelte';
  import RiskGlyph from '$lib/components/RiskGlyph.svelte';
  import ReviewChip from '$lib/components/ReviewChip.svelte';
  import InsufficientChip from '$lib/components/InsufficientChip.svelte';
  import AbsoluteTime from '$lib/components/AbsoluteTime.svelte';
  import SourceBanner from '$lib/components/SourceBanner.svelte';
  import Disclaimer from '$lib/components/Disclaimer.svelte';
  import Button from '$lib/components/Button.svelte';

  let { data }: PageProps = $props();

  const clock = getAppClock();
  const reviewLog = getReviewLog();

  // Rule 3: `$derived(data…)`, never a plain const. The component is reused across navigations.
  const sections = $derived(toHandoverSections(data.patients, reviewLog.has));
  const summary = $derived(summariseHandover(sections));

  /**
   * WHEN THE SHEET WAS PREPARED: the app clock at the moment THIS patient list arrived. It tracks
   * `data.patients` and deliberately not the clock, which ticks every 10 s. A "prepared at" that
   * kept moving would claim the list was fresher than it is.
   */
  const preparedAt = $derived.by(() => {
    void data.patients;
    return untrack(() => clock.now);
  });

  const TH = 'px-2 py-1.5 text-left text-micro font-semibold tracking-[0.04em] uppercase';
  const TD = 'px-2 py-2 align-top';
</script>

<svelte:head>
  <title>Shift handover — PulseMind</title>
  <!-- PRINT ONLY, and only while this route is mounted (`svelte:head` content leaves with it).
       Landscape A4 with narrow margins, and the root size stepped down so every rem-based token
       (chip text included) shrinks together. Scaling the root rather than restyling the chips keeps
       `RiskChip` / `ReviewChip` the single owners of their classes. No colour is set here (rule 7). -->
  <style>
    @media print {
      @page {
        size: A4 landscape;
        margin: 10mm;
      }
      html {
        font-size: 75%;
      }
    }
  </style>
</svelte:head>

<!-- `print-color-adjust: exact` is inherited, so one class keeps every chip's fill on paper. Without
     it most browsers drop background colours when printing and a `Critical` chip prints as bare
     text: still labelled (rule 8), but stripped of the channel a clinician scans by. -->
<div
  class="mx-auto flex w-full max-w-[120rem] min-w-0 flex-col gap-6 [print-color-adjust:exact] print:gap-4"
>
  <header class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
    <div class="flex flex-col gap-1">
      <h1 class="text-2xl font-semibold text-fg print:outline-none" tabindex="-1">
        Shift handover
      </h1>
      <p class="text-sm text-fg-secondary">
        Sheet prepared
        <time datetime={toDateTimeAttribute(preparedAt)} class="font-semibold text-fg tabular-nums"
          >{formatAbsolute(preparedAt)}</time
        >
        ({clock.simulated ? 'ward clock, simulated' : 'unit clock'}) ·
        <span class="tabular-nums">{summary.total}</span>
        {summary.total === 1 ? 'patient' : 'patients'} loaded
      </p>
    </div>

    <div class="flex flex-wrap gap-2 print:hidden">
      <Button href={resolve('/patients')}>Back to overview</Button>
      <Button variant="primary" onclick={() => window.print()}>Print handover sheet</Button>
    </div>
  </header>

  <SourceBanner class="w-full md:w-auto md:max-w-xl" />

  <!-- THE SNAPSHOT WARNING. Printed on every sheet, not only on screen: it is the paper that needs it. -->
  <p
    class="rounded-md border border-insufficient-border bg-insufficient-bg px-3 py-2 text-sm text-insufficient-fg"
  >
    This sheet is a snapshot of the list loaded at the time above. Values change only when new
    application data arrives. Check PulseMind for the current assessment before acting.
  </p>

  <!-- SUMMARY. Counts of schema fields, printed verbatim, nothing scaled. -->
  <section aria-labelledby="pm-handover-summary" class="flex flex-col gap-2">
    <h2 id="pm-handover-summary" class="text-sm font-semibold text-fg">Unit summary</h2>
    <ul class="flex flex-wrap gap-x-5 gap-y-2 text-sm text-fg-secondary">
      {#each sections as section (section.band)}
        <li class="flex items-center gap-1.5">
          <RiskGlyph level={section.band === 'unknown' ? null : section.band} />
          <span class="font-semibold text-fg">{HANDOVER_BAND_LABEL[section.band]}</span>
          <span class="tabular-nums">{section.rows.length}</span>
        </li>
      {/each}
      <li>
        <span class="font-semibold text-fg">Pending review</span>
        <span class="tabular-nums">{summary.pendingReview}</span>
      </li>
      {#if summary.reviewStatusUnknown > 0}
        <li>
          <span class="font-semibold text-fg">Review status unavailable</span>
          <span class="tabular-nums">{summary.reviewStatusUnknown}</span>
        </li>
      {/if}
      <li>
        <span class="font-semibold text-fg">Data-limited</span>
        <span class="tabular-nums">{summary.dataLimited}</span>
      </li>
      {#if summary.sufficiencyUnknown > 0}
        <li>
          <span class="font-semibold text-fg">data sufficiency unknown</span>
          <span class="tabular-nums">{summary.sufficiencyUnknown}</span>
        </li>
      {/if}
    </ul>
  </section>

  {#if summary.total === 0}
    <!-- An empty list is stated, never rendered as an empty table a reader could take for
         "nobody at risk" (U-01's reasoning applies to paper too). -->
    <p class="rounded-md border border-dashed border-border bg-surface p-6 text-body text-fg">
      No patients are loaded, so there is nothing to hand over. This is not a statement that no
      patient is at risk.
    </p>
  {:else}
    {#each sections as section (section.band)}
      <section
        aria-labelledby="pm-handover-{section.band}"
        class="flex min-w-0 flex-col gap-2 print:break-inside-auto"
      >
        <h2
          id="pm-handover-{section.band}"
          class="flex items-center gap-2 border-b border-border pb-1.5 text-lg font-semibold text-fg print:break-after-avoid"
        >
          <RiskGlyph level={section.band === 'unknown' ? null : section.band} />
          {HANDOVER_BAND_LABEL[section.band]}
          <span
            class="rounded-pill border border-border-strong px-2 py-0.5 text-micro tabular-nums"
          >
            {section.rows.length}
            {section.rows.length === 1 ? 'patient' : 'patients'}
          </span>
        </h2>

        {#if section.rows.length === 0}
          <p class="text-sm text-fg-secondary">No loaded patient is in this band.</p>
        {:else}
          <div
            class="overflow-x-auto rounded-md border border-border bg-surface print:overflow-visible"
          >
            <table class="w-full min-w-[60rem] border-collapse text-sm print:min-w-0">
              <thead class="bg-fg/10 text-fg-secondary">
                <tr>
                  <th scope="col" class={TH}>Patient</th>
                  <th scope="col" class={TH}>Review</th>
                  <th scope="col" class={TH}>Risk and score</th>
                  <th scope="col" class={TH}>Data</th>
                  <th scope="col" class={TH}>Latest reading</th>
                  <th scope="col" class={TH}>At this level</th>
                  <th scope="col" class={TH}>Primary driver</th>
                  <!-- Paper only: a ruled space to write on during the handover conversation. -->
                  <th scope="col" class="{TH} hidden w-[14%] print:table-cell">Handover notes</th>
                </tr>
              </thead>
              <tbody>
                <!-- Keyed by `patientId`: unique and stable (rule 4). -->
                {#each section.rows as row (row.patient.patientId)}
                  {@const driver = primaryDriver(row.patient.topContributors)}
                  {@const held = row.patient.heldAtLevel}
                  <tr class="border-t border-border break-inside-avoid">
                    <th scope="row" class="{TD} text-left font-semibold text-fg">
                      <a
                        href={resolve('/patients/[patientId]', {
                          patientId: row.patient.patientId,
                        })}
                        class="whitespace-nowrap text-accent-fg underline-offset-2 hover:underline focus-visible:pm-focus print:text-fg print:no-underline"
                        >{row.patient.patientId}</a
                      >
                      {#if row.patient.bedCode !== null || row.patient.careUnit !== null}
                        <span class="block text-micro font-normal text-fg-muted">
                          <span class="sr-only">Bed</span>
                          {[row.patient.bedCode, row.patient.careUnit]
                            .filter((part) => part !== null)
                            .join(' · ')}
                        </span>
                      {/if}
                    </th>
                    <td class={TD}>
                      <ReviewChip status={row.reviewStatus} />
                      {#if row.markedLocally}
                        <!-- Rule 10 / G-08: the `screens.md` section 8 RULE TWO literal, verbatim. -->
                        <span class="mt-1 block text-micro text-fg-secondary" data-clarify="G-08"
                          >Marked locally in this session — not saved to the record</span
                        >
                      {/if}
                    </td>
                    <td class={TD}>
                      <RiskChip level={row.patient.riskLevel} score={row.patient.riskScore} />
                    </td>
                    <td class={TD}>
                      {#if row.patient.sufficientData === 'sufficient'}
                        <span class="text-fg-secondary">Sufficient</span>
                      {:else}
                        <InsufficientChip sufficiency={row.patient.sufficientData} />
                      {/if}
                    </td>
                    <td class={TD}>
                      {#if row.patient.latestChartTime !== null}
                        <AbsoluteTime
                          iso={row.patient.latestChartTime.toISOString()}
                          showRelative={false}
                          alwaysDate
                          class="text-fg"
                        />
                      {:else}
                        <!-- STATE U-22, verbatim, both periods. -->
                        <span class="text-insufficient-fg"
                          >No reading with a usable timestamp. The assessment time is unavailable.</span
                        >
                      {/if}
                    </td>
                    <td class={TD}>
                      <!-- STATE S-38, its three literals and no fourth. -->
                      {#if held.kind === 'unavailable'}
                        <span class="text-insufficient-fg"
                          >Readings held at this level: unavailable. The latest reading has no risk
                          level.</span
                        >
                      {:else if held.truncated}
                        <span
                          ><span class="font-semibold text-fg tabular-nums">≥ {held.count}</span> readings
                          at this level</span
                        >
                      {:else}
                        <span
                          ><span class="font-semibold text-fg tabular-nums">{held.count}</span> readings
                          at this level</span
                        >
                      {/if}
                    </td>
                    <td class="{TD} text-fg-secondary">
                      {#if driver !== null}
                        {driver.name}{driver.tied ? ' (tied)' : ''}
                        <span class="text-fg-muted tabular-nums">({driver.contribution})</span>
                      {:else}
                        <!-- F-4's one canonical string. -->
                        No ranked factors available
                      {/if}
                    </td>
                    <td class="{TD} hidden print:table-cell">
                      <span class="block h-8 border-b border-dotted border-border-strong"></span>
                    </td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {/if}
      </section>
    {/each}
  {/if}

  <Disclaimer />
</div>
