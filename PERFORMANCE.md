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
