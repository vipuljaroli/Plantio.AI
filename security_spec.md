# Plantio.ai Security Specification (Phase 0)

## 1. Data Invariants & Relationship Mapping
- **Master Source of Truth**: Every persisted document lives under `/users/{userId}/...`, where `{userId}` MUST equal `request.auth.uid` and `request.auth.token.email_verified == true`.
- **PII Isolation (Split Collection)**:
  - `/users/{userId}/public/profile` stores only non-PII (`displayName`, `photoURL`, timestamps).
  - `/users/{userId}/private/info` isolates `email` and is readable/writable strictly by the owning verified user (`isOwner(userId)`).
- **Preferences**: `/users/{userId}/settings/preferences` enforces strict enum allowlists for `radarFreq`, `voiceDialect`, `tempUnit`, `moistureUnit`, `yieldUnit`, `theme`, `language`, numeric bounds for moisture thresholds (`minOptimal`, `maxOptimal`, `criticalWilting`, `waterloggingLimit`), validated `activeParcelId`, boolean `voiceEngineOnline`, and server timestamps.
- **Alert Acknowledgments**: `/users/{userId}/alertAcks/{alertId}` enforces `alertId == {alertId}` matching `^[a-zA-Z0-9_\-]+$`, boolean `acknowledged`, and owner scoping on `list`.
- **Broadcast Log (Immutable)**: `/users/{userId}/broadcasts/{broadcastId}` is append-only (`update` always denied) with `message` capped at 500 characters and `dialect` restricted to allowed enums.
- **Operational Action Events (Immutable)**: `/users/{userId}/events/{eventId}` is append-only (`update` always denied) recording `drip_pulse`, `warning_dispatch`, `storm_alert`, and `advisory_broadcast` with `summary` capped at 320 characters.
- **Default Deny**: All unmatched paths (including `/test/connection`) return `allow read, write: if false;`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write**: Creating `/users/u1/settings/preferences` without `request.auth`. -> `PERMISSION_DENIED`
2. **Unverified Email Write**: Authenticated user with `email_verified: false` creating `/users/u1/private/info`. -> `PERMISSION_DENIED`
3. **Cross-Tenant Read (PII Theft)**: Verified user `u2` reading `/users/u1/private/info`. -> `PERMISSION_DENIED`
4. **Identity Spoofing on Create**: Verified user `u1` creating `/users/u1/broadcasts/b1` with `ownerId: "u2"`. -> `PERMISSION_DENIED`
5. **Shadow / Ghost Field Injection**: Creating `/users/u1/public/profile` with extra field `isAdmin: true`. -> `PERMISSION_DENIED`
6. **Self-Assigned Role Escalation**: Updating `/users/u1/public/profile` to add `role: "admin"`. -> `PERMISSION_DENIED`
7. **Immutable Timestamp Tampering**: Updating `/users/u1/public/profile` with a modified `createdAt` or client-supplied `updatedAt != request.time`. -> `PERMISSION_DENIED`
8. **Invalid Enum / Value Poisoning**: Writing `radarFreq: "99.99 GHz"` to `/users/u1/settings/preferences`. -> `PERMISSION_DENIED`
9. **Oversized String DoW Attack**: Writing a 2,000-char `message` to `/users/u1/broadcasts/b2`. -> `PERMISSION_DENIED`
10. **Path ID Poisoning**: Creating `/users/u1/alertAcks/bad.id with spaces!!` or >128-char ID. -> `PERMISSION_DENIED`
11. **Immutable Broadcast Mutation**: Attempting `update` on `/users/u1/broadcasts/b1` after creation. -> `PERMISSION_DENIED`
12. **Cross-Tenant List Scraping**: Verified user `u2` listing `/users/u1/alertAcks` or `/users/u1/broadcasts`. -> `PERMISSION_DENIED`

## 3. Test Runner
See `firestore.rules.test.ts` for the structured Dirty Dozen assertion matrix aligned with these invariants and ready for execution against the Firestore Emulator.
