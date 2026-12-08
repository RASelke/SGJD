---
name: domain-modeling
description: Use when designing the SGDJ entities, relationships, states, persistence schema, deadline rules and audit events.
---

# Skill: Domain Modeling

## When to use
Use before database migrations and whenever a workflow creates, links, changes or archives domain records.

## Procedure
1. Read `docs/02_REGRAS_DE_NEGOCIO_E_ESTADOS.md` and `docs/03_MODELO_DE_DADOS.md`.
2. Inspect `referencias/Diagrama_Classes_Rascunho.png` as a draft, not as an approved schema.
3. Preserve referential integrity: every request belongs to a demand, every response to its source request when applicable, and every document has a primary demand association.
4. Model overdue as a derived condition from deadline and status; do not overwrite workflow stage with `ATRASADA`.
5. Keep deadline history append-only; extensions create new records and preserve previous values.
6. Use a single source of truth for response and document metadata; avoid duplicated documents/content.
7. Model proposal eligibility only from explicit manual evaluations of required edital criteria.
8. Use transaction boundaries for important mutations plus history event persistence.
9. Add multiplicities/foreign keys and database constraints that enforce the relationships.
10. Seed only fictional data.

## Model decisions for this prototype
- Rename `Pedido` conceptually to `OrigemDemanda` because its enum values represent intake channels.
- Keep `Pessoa` for contacts and a separate demo `Usuario` for the operator; external participants do not receive accounts.
- Treat `PARECER` as a response/manifestation type with searchable metadata for this prototype.
- Treat cancellation as a state, not as a `TipoResposta`.
- Add `CONCLUIDA` and `ARQUIVADA` demand states because RS05 requires them.
- Represent purchase/licitation process, items, edital requirements, suppliers, proposals and proposal evaluations.

## Output
A typed schema, validated relations, migrations, seed data and tests for key domain invariants.
