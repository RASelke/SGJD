---
name: fullstack-prototype
description: Use when implementing the SGDJ prototype end to end, including routing, service logic, persistence, local uploads, seed data and developer setup.
---

# Skill: Full-stack Prototype

## When to use
Use after requirements and domain decisions are clear, and throughout implementation.

## Procedure
1. Inspect the existing repository. Preserve its useful structure and stack.
2. If empty, use the recommended stack in `docs/06_ARQUITETURA_E_STACK.md`.
3. Implement a working local persistence layer; do not rely on hard-coded arrays as the final data source.
4. Separate UI, application/business logic and persistence.
5. Implement the flows in `docs/04_FLUXOS_E_CASOS_DE_USO.md`.
6. Persist history events along with significant mutations.
7. Store uploaded file bytes locally and metadata/relationships in the database.
8. Provide an idempotent seed with fictional sample data.
9. Keep external integrations manual and visibly identified as unconfigured.
10. Supply reliable commands for installation, migration, seeding, development and testing.
11. Ensure all visible buttons/forms have real behavior.
12. Do not leave placeholder modules where the prompt expects demonstrable functionality.

## Completion gate
Do not stop at scaffolding. Run migrations, seed, start/build the application and fix errors. If the environment cannot run one of these steps, report the exact blocker and provide a safe manual path.

## Output
A locally runnable prototype with persistent records, real CRUD/workflows, seed data and setup instructions.
