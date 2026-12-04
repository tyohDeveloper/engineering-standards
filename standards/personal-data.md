# Personal Data

Status: Normative from release 1.6.0.0 (decision D-9, #83). Engineering minimums for applications that hold personal data. They make no claim of legal compliance; the GDPR rights of access (article 15), erasure (article 17) and data portability (article 20) are non-normative background.

## Scope

These rules apply to an application whose profile declares `identity = authenticated`, and to any other application that holds personal data of people other than its single owner. An application in scope says so in its adoption record (`"personalData": true`); a record with `identity = authenticated` is always in scope. Personal data is data that identifies a person or relates to an identifiable person: names, contact details, identifiers linked to a person, content a person created, and their activity.

Authentication and authorization for every request below come from the hosting environment where it supplies them (profiles §3.6, `Identity`). The rules add to the core rules and never weaken one; departures are recorded under C-27.

## Rules

**PD-1 Personal data is inventoried.** The architecture document lists each class of personal data the application holds, its purpose, and every place it is held: `Store`, `Blobs`, KV and caches, logs, backups, and providers that receive it (LM-10). A class not in the list is not collected. Check: review of the inventory against the schema, the ports and the provider list.

**PD-2 A user can export their data.** A user can export the personal data the application holds about them as JSON with a published JSON Schema (portability PT-2), covering every user-owned row (profiles §3.3, `user_id`) and every blob those rows reference. The request is authorized for that user only. Long exports run through `Jobs`. Check: a test exports a fixture user and finds every user-owned table and referenced blob present, and no other user's data.

**PD-3 A user can have their data deleted.** A user's personal data is deleted, or anonymized where a record must be kept (with the reason in the PD-1 inventory), across `Store`, `Blobs`, KV and derived caches, through `Jobs`. Providers that received it are asked to delete it where their terms allow, as recorded under LM-10. Backups are not rewritten: they age out within the PD-4 period, and a restore re-applies deletions recorded since the backup was taken. Check: a test deletes a fixture user and finds no row or blob with that `user_id`, and other users unchanged; a restore test re-applies a recorded deletion.

**PD-4 Every class has a retention period.** Each class in the PD-1 inventory, including logs and backups, has a stated retention period. A scheduled job in `Jobs` removes data past its period. Check: a test of the job with fixture data on both sides of the period; review of the stated periods.

**PD-5 Logs hold no personal data.** Log records carry request identifiers and opaque user identifiers only, never names, contact details, content, credentials or tokens. Redaction happens where log records are written, not afterwards. Logging uses the hosting environment's facility where one exists. Check: a redaction test that logs a fixture containing personal data and finds none of it in the output.
