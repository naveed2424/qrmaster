# Security Specification — 2QRCode AI Growth Center

## 1. Data Invariants
1. Only the verified site owner (`request.auth != null && request.auth.token.email_verified == true && request.auth.token.email.lower() == 'afzal460@gmail.com'`) can read, list, update, or delete any document in `growth_*` collections or read/list/delete `traffic_events`.
2. Public visitors may ONLY `create` a strictly validated, schema-checked, non-PII `traffic_events` document with server timestamp `createdAt == request.time`. They cannot read, list, update, or delete any traffic events.
3. No `growth_activity_logs` or `traffic_events` document may be updated after creation (immutable audit trail).
4. All document IDs must pass `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, `<= 128` chars) on single-document operations.
5. Every `create` verifies exact required and allowed keys (`hasAll` + `hasOnly`), preventing shadow field injection.
6. Every `update` passes `isValid[Entity](incoming())`, keeps `ownerId` and `createdAt` immutable, verifies `updatedAt == request.time`, and restricts modified keys via `affectedKeys().hasOnly(...)`.
7. Competitor observations require an existing parent competitor document (`exists(/databases/$(database)/documents/growth_competitors/$(incoming().competitorId))`).
8. No API keys, passwords, QR payload contents, Wi-Fi secrets, vCards, or visitor IPs are stored in Firestore.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `list` on `/traffic_events` -> DENIED
2. Authenticated non-owner (`other@gmail.com`, verified) `read` on `/growth_tasks/{id}` -> DENIED
3. Email spoof attack (`afzal460@gmail.com`, `email_verified: false`) `read` on `/growth_settings/main` -> DENIED
4. Public `create` on `/traffic_events/{id}` with shadow field `{ ..., isAdmin: true }` -> DENIED
5. Public `create` on `/traffic_events/{id}` with fake client timestamp (`createdAt != request.time`) -> DENIED
6. Public `create` on `/traffic_events/{id}` with 5KB `pagePath` string -> DENIED
7. Public `create` on `/traffic_events/{id}` with invalid `eventType: "hack"` -> DENIED
8. Public `update` or `delete` on `/traffic_events/{id}` -> DENIED
9. Owner `create` on `/growth_tasks/{id}` with spoofed `ownerId: "someone-else"` -> DENIED
10. Owner `update` on `/growth_activity_logs/{id}` (immutable audit log) -> DENIED
11. Owner `create` on `/growth_competitor_observations/{id}` referencing non-existent `competitorId` -> DENIED
12. Owner `create` on `/growth_content/{id}` with poisoned document ID containing spaces/slashes or >128 chars -> DENIED
