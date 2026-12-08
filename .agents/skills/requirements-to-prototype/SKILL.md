---
name: requirements-to-prototype
description: Use when converting the SGDJ academic specification into a demonstrable software prototype, prioritizing requirements and maintaining traceability.
---

# Skill: Requirements to Prototype

## When to use
Use before implementation and whenever a screen, behavior, or data field is being designed from the project documentation.

## Procedure
1. Read `AGENTS.md`, `docs/00_CONTEXTO_DO_PRODUTO.md` and `docs/01_REQUISITOS_COMPLETOS.md`.
2. Treat the revised DOCX in `referencias/` as the original academic reference; use the Markdown requirements file as the searchable transcription.
3. Preserve IDs and meanings of RU, RS, RNF, RD and RI. Do not rewrite source requirements as if approved.
4. Identify which requirements are mandatory, proposed-for-validation, conditional integration or future.
5. Map each implemented feature to at least one RS and related RU/RD/RI when applicable.
6. When a detail is absent, use `docs/09_PREMISSAS_E_PENDENCIAS.md`; mark a temporary decision, do not invent institutional policy.
7. Build flows around user goals, not around database operations alone.
8. At completion, update `docs/IMPLEMENTACAO_RASTREABILIDADE.md` with implementation state and evidence.

## Non-negotiable distinctions
- `RS31` is future; do not implement semantic similarity.
- Integrations with institutional e-mail, SIGAA and signature are conditional; use manual entry in the prototype.
- RNFs marked proposed for validation are not institutional guarantees.
- Procuradoria, Reitoria, sectors and campuses are process participants, not confirmed application users.
- The deliverable is a prototype, not production software.

## Output
A concrete, consistent prototype feature set with no requirement IDs silently dropped, renamed or treated as confirmed when provisional.
