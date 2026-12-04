# Project audit checklist

Audit evidence: 28 November 2026. Final review: 30 November 2026 (Asia/Kolkata).

- [x] Locate the admin, public website and API repositories; read applicable instructions.
- [x] Record baseline lint, type checking, production builds, dependency audits and tests.
- [x] Inventory every discovered source file, page pattern, API endpoint, entity, migration and exact duplicate group.
- [x] Review every admin module and shared form, table, authentication, media and error-handling component.
- [x] Review public routes, submission handlers, SEO and admin-to-public content integration.
- [x] Review backend authentication, authorization, validation, publication, storage, database relationships, migrations and error handling.
- [x] Implement 37 source fixes, prepare two partial fixes and document ten open issues with evidence and next actions.
- [x] Check 20 admin modules, ten create dialogs and all discovered concrete public pages at seven requested widths; document excluded stateful detail GETs.
- [x] Verify anonymous access restrictions, read-only interactions and real hosting-failure retry behavior.
- [x] Inspect database metadata in a read-only transaction; document the failed strict TLS probe and unapplied migration.
- [x] Pass lint, type checking, builds and automated tests in all changed repositories; refresh dependency audits.
- [x] Record severity counts, source changes, verification limits, operational requirements and readiness in PROJECT_AUDIT_REPORT.md.
- [ ] Configure a trusted database CA, verify TLS and apply the reviewed enquiry-capacity migration after backup.
- [ ] Resolve large-upload hosting and investigate the observed Vercel startup failure using its logs.
- [ ] Complete isolated database-backed CRUD, upload, delivery and deployment checks before production sign-off.

Evidence distinguishes source review, isolated tests, live read checks and database-backed end-to-end verification. No live CRUD success is claimed. Temporary authentication state is deleted after the final browser run.
