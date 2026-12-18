# Papple component reviews

For component delivery, use the [component workflow](REVIEW.md). The project owner asks for an orchestrator, an implementer and a separate reviewer. Work on a single component until the pilot passes. Keep integration, implementation and approval separate.

- The orchestrator selects one item from `npm run review:status -- --list`, names the reference, freezes the fixture, states and budget, and assigns the code change to an implementation agent. Components with no reference stay blocked. Review changes to the measuring tools separately from changes they measure.
- The implementer owns the component source, its usage examples and tests. Leave reference code, fixture inputs, scoring, budgets and baseline images alone. Hand over a clean commit and concrete reproduction steps. Never write the reviewer's approval.
- A different agent reruns calibration and the candidate from the exact commit, reviews images and interactions and records evidence or returns a list of defects. The reviewer must not repair the implementation under review. Use the reviewer brief in REVIEW.md.
- The orchestrator confirms the reviewer is independent, verifies the evidence and runs the gate. Return failures to the implementer and rerun after changes. Keep the item's status open until every crop, full viewport and reviewer category matches at 10/10 and every required check passes. Never convert an example, smoke test or empty result into an approval.
- If a common style or primitive changes, rerun all affected controls. Track the docs shell and native behavior separately. Use npm. Keep generated review evidence in `.tmp/reviews/` and out of the distributed package.
