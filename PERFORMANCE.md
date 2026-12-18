# Performance

Measure from production consumer builds. Compare the same interaction on the same browser, device, refresh rate and build settings. Report setup, sample size, median and p95. Keep screen refresh deadlines separate from animation durations.

| Metric | Initial target |
| --- | --- |
| Simple control JS, minified and gzipped | 3 KiB |
| Panel JS | 10 KiB |
| First visible response to selection | 100 ms at p95 |
| Filtering 1,000 rows | 150 ms at p95 |
| Missed refreshes during motion | 1% or less |

Targets need validation on physical devices. Test with reduced motion and normal motion. Report size, responsiveness and missed frames separately. A fast server response alone tells us little about a slow paint.

## Reproduce the measurements

Run `npm run measure` for one isolated ES module export at a time. The script compiles the library, includes imported dependencies, and excludes React and React DOM as peers. It minifies with esbuild and compresses with gzip. The docs show the independent import cost. The stylesheet is shared by all controls. The sum of separate measurements overcounts shared modules.

Run `npm run consumer` and `npm run bench` from the repository root. The test uses the packed distribution, a production Vite build, Playwright and local headless Chrome. It checks keyboard dismissal, disabled controls, the switch, selection, focus return and reduced motion. It runs axe on two states. These checks do not cover every component.

On 18 December 2026 in headless Chrome 159 at 1280 × 800, 20 clicks after two warmups produced a 32.5 ms p95 from event timestamp to second animation callback. Four drawer entrances had a 16.8 ms p95 callback gap across 73 samples. No gap exceeded 50 ms. Screenshots and accessibility scans run outside that interval. This measures scheduling on one machine, not presentation time, dropped frames, mobile behavior or field INP. Repeat on target devices before making a release decision.

A first experiment bundled React Aria popover code into the drawer and reached 33,625 gzip bytes. Isolating popovers and using the browser dialog for the drawer reduced that measurement to 765 bytes. Check [current numbers](docs/sizes.json) for later revisions.


## Runtime scores for the six pilot controls

After `npm run consumer`, use `node scripts/component-perf.mjs --all` for the full set or pass a component name. Use `npm run review:perf -- .tmp/reviews/<run-id>` to build and attach the measurements to a clean comparison. `node scripts/button-perf.mjs` still measures Button. Chrome clicks the counter in the production consumer and captures its label. The probe checks that the count increases once and that the captured pixels change. It records time from the click event until capture returns, including screenshot overhead. This gives a conservative estimate of browser response. Hardware presentation time and field INP remain unmeasured.

Tabs starts at pointer down and checks the newly selected panel. TextField starts at key down. Checkbox, Switch and Drawer use click events. Each probe requires changed pixels and the expected state. The test collects 20 observations after three warmups for each motion preference. It then measures frame intervals over twelve interactions without screenshots. Estimated missed refreshes count whole intervals beyond the median cadence. See `.tmp/<component>-perf.json` (lowercase name) for the samples and hardware.
