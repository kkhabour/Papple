# How Papple reviews a component

A component needs **10/10 in every region** and **10/10 in every independent review category**. Both requirements apply to each component. A perfect Button cannot compensate for a broken Checkbox. Screen comparisons alone can miss a nonfunctional control.

The [catalog](catalog.json) defines the queue. Run `npm run review:status -- --list` to see every entry. A check in [PLAN.md](PLAN.md) means the example exists. Review and release have separate requirements.

## Required checks before moving on

Keep one component active until the independent HeroUI match gate succeeds. A matching screenshot alone cannot unlock the next item. Use the pinned HeroUI npm release, inspect its published source and verify the rendered CSS against the official example. Record each region’s foreground and background colors for every state. Chrome resolves both to sRGB with alpha so that equivalent CSS color syntaxes compare equally. The exact viewport and region checks still cover shadows, gradients, opacity and antialiasing.

For [Button](https://heroui.com/en/docs/react/components/button), inspect `@heroui/styles/dist/components/button.css` and `themes/default/variables.css`. Version 3.2.9 uses `--accent`, `--accent-hover` and `--accent-foreground`. Preserve these defaults. Report accessibility failures even when the reference has the same problem. Keep the release blocked until those checks pass.

## Run the comparison

Use Node 22.12 or newer, npm and Chrome. A local developer can run the following commands from the repository root. The script builds the library and temporary production pages, serves them on loopback and closes its own server. It leaves the documentation server alone.

```sh
npm ci
npm test
npm run review:status
npm run review -- Button --quick
npm run review -- Button --self
npm run review -- Button
```

## Follow results on localhost

With `npm run dev` running, choose **Getting started → Comparison** in the [local docs](http://localhost:4820/comparison/). Open it from a component to inspect that control directly. The searchable catalog shows all 250 entries. Filter by measured, missing or over budget. The local route is available only in development.

For a standalone server, run `npm run review:live` and open [the dashboard](http://localhost:4821). The server binds to loopback. Follow latest checks for new results every two seconds while the page is visible. The test runner saves a report after each component. It preserves failed measurements, excludes quick checks and self-calibration from the dashboard, and keeps old runs available in the history menu. Select a run to pause automatic updates. Copy the address to bookmark the current state and region.

Use `npm run review:live -- --output .tmp/Papple-comparison.html` to keep a specific HTML file in sync. The service replaces that file after each completed component. While open, the file checks a loopback revision endpoint and reloads on change, preserving the URL fragment. If the service is offline, the last measurements remain readable. `npm run review:report` still makes a self-contained snapshot with no network requests.

The dashboard reads completed tests. Save the independent decision array in the candidate directory as `match.json` to show the review alongside its matching report, commit and performance results. The dashboard displays the recorded decision. Always run the gate to verify the underlying evidence. Run a comparison after an edit. Follow latest retains prior measurements for components absent from the latest run, when reference version and scoring rules agree. The history menu labels old scoring rules and omits deltas across different rules. Always check the source commit before signoff.

Each comparison prints an evidence directory under `.tmp/reviews/`. Generate an offline HTML report with `npm run review:report -- <directory>`. The JSON includes state, geometry, motion and budget data. Open the report even when the command exits with a failure. Red pixels identify differences. The reviewer can move from the worst region to the full control and check the measurements.

- `--quick` runs one desktop configuration. It diagnoses defects only.
- `--self` compares two separate HeroUI pages to detect noise in the test. A full calibration is required for review.
- Without component names, the command checks every registered contract. `npm run review -- --all` blocks when any planned entry lacks a contract. `npm run review:status -- --require-all` checks coverage alone.
- With Playwright's Chromium, run `npx playwright install chromium` once and set `CHANNEL=chromium` for **both** comparisons. Pin the environment within a review. A browser or OS change requires a new baseline run.

## Who does what

| Owner | Work and handoff |
| --- | --- |
| Orchestrator | Select one component. Record the user task, target version, source URL, supported variants, scenarios, browsers and performance budget before implementation. Keep the contract in a separate reviewed change. |
| Implementer | Use the public API, actual library styles and production imports. Implement behavior, document usage and edge cases, add tests and hand over a clean commit. |
| Independent reviewer | Use a fresh checkout of that commit. Verify the reference, rerun both comparisons, inspect diffs, use pointer, keyboard and touch, run the consumer tests and document failures. |
| Orchestrator | Check the reviewer's identity and evidence. Return failures with a reproduction, expected value, observed value and image. Verify the new commit again. Close the item only after the gate succeeds. |

Start with Button to check form factors and motion, then Tabs to check a compound control and keyboard selection. Next cover Checkbox, Switch, TextField and Drawer. Broaden the queue after these six. Recheck dependents after changing tokens, CSS resets, overlay rules or shared components. When a reference changes, review its differences in a separate change.

## Choose a reference

1. For a direct match, use [HeroUI React](https://heroui.com/en/docs/react/components) and its published matching styles. The first six fixtures use version 3.2.9 and the default variant. Both libraries render identical labels and data with Inter in separate pages. Only the reference imports HeroUI and Tailwind. Confirm the state and anatomy against the public docs. Record any example-specific widths, wrapper styles and content changes separately.
2. The documentation site has its own checks. Capture both catalogs and the page containing the component. Compare the header, navigation, titles, gutters, demo area, code expansion, focus paths and mobile layout. Compare Papple's demo against its packaged control to catch hidden styling overrides. Report shell differences separately from library measurements.
3. For an original AI or developer tool without a matching component, agree on an independent design, interaction recording and task cases first. Build the reference from that specification. Record it as an original design review. Never compare Papple to itself and call it HeroUI parity.
4. React Native needs a separate device runner, native references, touch and screen reader evidence. Browser emulation cannot approve native behavior. These and unregistered web targets remain blocked until the corresponding runner and scenarios exist.

## Measurement rules

The initial test matrix uses Chrome at 1440 × 900 with a mouse and keyboard, and 390 × 844 with emulated touch. Both use DPR 1, light and dark themes, and normal and reduced motion. [Contracts](review/contracts.mjs) define applicable states. The current fixtures exercise the default configuration. Add each supported size, variant, loading state, validation state, long text case and relevant RTL case before approving that expanded scope.

| Check | Rule |
| --- | --- |
| Pixels | Count every differing RGBA pixel, including antialiasing. Use [Pixelmatch](https://github.com/mapbox/pixelmatch) for the red overlay. Each score is ten times the fraction of matching pixels. One changed pixel fails the region. The entire viewport must match too. |
| Region | Use matching screen coordinates covering both bounding boxes, no rescaling or image alignment. Include separate critical parts such as a checkbox indicator and selected tab, plus focus padding. Inspect shadows, backdrop, label, clipping and panel content separately. |
| Stability | Capture both pages twice. Each repeat and each independent reference pair must score 10/10. Missing, duplicate, unstable and invalid captures block approval. [Playwright explains environment variation](https://playwright.dev/docs/test-snapshots). |
| Layout | Measured anchors and dimensions must match exactly. Compare measured font family, weight, size and line height. Inspect rendered glyphs and check fallback fonts and contrast. |
| Behavior | Verify the resulting state and content. Include disabled controls, focus transfer and return, reversible actions and keyboard operations. Check the accessible names, announcements and focus order manually. Automated axe checks cover the initial and active states on both sides in normal motion. |
| Motion | Track [browser animations](https://developer.mozilla.org/en-US/docs/Web/API/Element/getAnimations), including pseudo-elements. Compare active properties, keyframes, easing, duration, delay and target geometry for equality. Allow 33.4 ms of input scheduling jitter and 0.1 ms of remaining time drift in a matrix transition interrupted by a tap. For transform matrices only, allow 0.0001 per numeric coefficient for Chrome’s floating-point noise during interrupted taps. Compare reduced-motion effects to HeroUI with the same fidelity checks. Independently block production when a Papple effect exceeds the 1 ms reduced-motion limit, even if both libraries have it. Inspect real-time motion and interruptions. Canvas, timers and direct frame updates need dedicated probes. |
| Cost | Measure a minified gzip import from the built library with peers and shared CSS excluded. The pilot budgets are 3 KiB for simple inputs and 10 KiB for Tabs and Drawer. Run the [consumer and runtime checks](PERFORMANCE.md) separately. Require p95 response within 100 ms from at least 20 measured interactions after warmup. Record hardware, build, action, median, p95, frame timing and measurement method. A scheduling proxy alone cannot establish paint latency. |

These are Papple's initial acceptance thresholds. Calibrate them on known-good and deliberately broken fixtures. Changing a tolerance requires a separate review. Use a clean checkout and a locked dependency tree. Keep reference styles outside the candidate. Do not hide mismatches with masks, oversized backgrounds or hand-aligned screenshots.

## Agent briefs

**Implementation brief**

> Work on the assigned component and public API at the agreed commit. Use the frozen contract, including responsive sizing, keyboard behavior, loading and failure states. Test a real consumer, update usage instructions and give the orchestrator the commit, changed files, tests and known limitations. Return reference defects to the orchestrator without editing the measurements.

**Review brief**

> Independently reproduce the named component from the commit. Verify the reference and inputs before looking at the implementer's score. Run calibration, the full comparison and the packed consumer. Inspect the images and interact with each state. Give separate scores out of ten for visual layout, type and color, motion, behavior and documentation. Use the lowest as the reviewer score. Anchor every deduction in a named state and reproducible observation. Return missing evidence as blocked. Provide evidence for each check or return a repair list. Never change code or approve your own implementation.

## Record the decision

For queue progression use `npm run review:match` with the same arguments below and the reviewer decision `match`. This verifies fidelity only. Compare each contrast finding one-to-one within the same action using the rule, impact, rendered role, text, geometry, colors, font, ratio and required ratio. Different selectors alone do not change the result. Any extra candidate finding, missing audit or other violation fails. The dashboard shows the automated comparison separately from release eligibility. The production command `review:gate` requires the separate decision `approve` and zero candidate violations, including shared ones. It also enforces the reduced-motion limit independently of HeroUI.

For a passing review, the independent reviewer fills an array of records using [the empty template](review/approval.example.json). Use the exact commit SHA, distinct reviewer and implementer IDs, and SHA-256 digests of the candidate and calibration JSON files. Record nonempty local evidence files relative to the reviewer record. The gate rereads and compares the actual image pairs. The orchestrator verifies the identity and opens the evidence. The local file records a decision and cannot authenticate a reviewer.

```sh
shasum -a 256 .tmp/reviews/<candidate>/report.json .tmp/reviews/<calibration>/report.json
npm run review:gate -- Button .tmp/reviews/<candidate>/report.json .tmp/reviews/<calibration>/report.json .tmp/approvals.json
```

The gate rejects an incomplete matrix, a stale commit, quick runs, a dirty tree, self-approval, missing evidence or a failed measurement. Run it for each component. Replace the component with `--all` for a catalog-wide decision using full reports and an entry for each component. The scripts do not merge, publish, change branch protection or start agents by themselves.

## Dashboard scores

Select a component or expand the catalog to compare three scores. Visual uses the lowest crop. Animation counts matching actions across the complete matrix. Each action with animation on either side and its reduced-motion counterpart contribute one check each, regardless of crop count. The existing motion comparator checks timing, keyframes, sampled progress and reduced motion. Empty or incomplete comparisons are unscored.

For a clean full candidate run, use `npm run review:perf -- .tmp/reviews/<run-id>` on the same commit. This runs the packed consumer and writes each component’s runtime evidence beside its report. The live dashboard updates as each file arrives. Historical results without compatible evidence stay pending.

Performance uses the lowest of three scores. Each is 10 within budget or 10 × budget / measured value when over. Use the isolated gzip JS limit, 100 ms p95 input-to-screenshot time and 1% estimated missed refreshes. Use the worse motion mode per metric. The command exits unsuccessfully if any measured score misses its target. The dashboard adds diagnostic information and leaves the independent approval process intact. In particular, accessibility failures still block release even with three perfect scores.
