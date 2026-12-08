---
name: qa-validation
description: Use when testing SGDJ prototype functionality, visual layout, persistence, domain invariants and AV3 demonstration readiness.
---

# Skill: QA Validation

## When to use
Use after each feature group and before reporting the prototype as complete.

## Procedure
1. Read `docs/07_CRITERIOS_DE_ACEITE_E_TESTES.md`.
2. Run lint, typecheck, unit tests and production build where supported.
3. Run UI/browser tests for the major user journeys when a browser tool is available.
4. Verify persistence after refresh/restart.
5. Verify that every important mutation adds a history event.
6. Verify links among demand, request, response and documents.
7. Verify that deadline extension preserves previous deadlines.
8. Verify that non-eligible proposals never appear in the price ranking.
9. Verify that dashboard metrics are calculated from persisted data.
10. Test empty/error states and a narrow mobile viewport.
11. Capture evidence/screenshots when possible, without using real data.
12. Update traceability and limitations; never mark an unexecuted test as passed.

## Release gate
The prototype is ready for class demonstration only when the primary end-to-end flows work and known limitations are documented. Do not describe the prototype as production-safe or institutionally integrated.
