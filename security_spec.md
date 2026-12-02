# Security Specification & Payload TDD — Ali Khan Skills Academy

## 1. Data Invariants
1. **Identity Integrity**: Every student profile, enrollment, learning progress record, and certificate must carry a `studentUid` (or `uid`) equal to `request.auth.uid` on creation, and this owner UID is immutable on update.
2. **PII Isolation**: Private contact records (`students/{userId}` and `enrollments/{enrollmentId}`) are readable only by the owning student or a verified academy administrator. Public certificate verification (`certificates/{certificateId}` via `get`) excludes email, phone, and CNIC fields.
3. **Referential & Sequential Integrity**:
   - A `learningProgress` document cannot exist without a valid parent `enrollmentId` belonging to the same `studentUid` and `courseId`.
   - A `certificate` cannot be created unless the referenced `learningProgress` document exists, belongs to `request.auth.uid`, and has `assessmentPassed == true` with `scorePercent >= 70`.
4. **Terminal State Locking**: Once an `enrollment` reaches `status == 'completed'`, non-admin users cannot modify it.
5. **Temporal Integrity**: `createdAt`, `updatedAt`, and `issuedAt` must match `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Email Enrollment Create**: `email_verified: false` attempting `create` on `/enrollments/enr_1`. Expected: `PERMISSION_DENIED`.
2. **Identity Spoofing on Enrollment Create**: Authenticated user `uid_A` submits `/enrollments/enr_1` with `studentUid: "uid_B"`. Expected: `PERMISSION_DENIED`.
3. **Shadow Field Injection on Student Profile**: Authenticated user submits `/students/uid_A` with extra ghost field `isAdmin: true`. Expected: `PERMISSION_DENIED`.
4. **Blanket PII List Scrape**: Authenticated student `uid_A` executes `list` on `/students`. Expected: `PERMISSION_DENIED`.
5. **Unbounded Array Resource Exhaustion**: Student submits `completedModules` with 25 items on `/learningProgress/prog_1`. Expected: `PERMISSION_DENIED`.
6. **Premature Assessment Submission**: Student updates `assessmentPassed: true` when `completedModules.size() < 6`. Expected: `PERMISSION_DENIED`.
7. **Orphaned Progress Creation**: Student creates `/learningProgress/prog_1` referencing a non-existent `enrollmentId: "fake_enr"`. Expected: `PERMISSION_DENIED`.
8. **Forged Certificate Creation**: Student creates `/certificates/AKSA-DIT-2026-9999` while `assessmentPassed` is `false`. Expected: `PERMISSION_DENIED`.
9. **Client Timestamp Tampering**: Student sets `createdAt` to a backdated timestamp instead of `request.time`. Expected: `PERMISSION_DENIED`.
10. **Terminal State Bypass**: Student attempts to revert `status` from `'completed'` back to `'active'` on `/enrollments/enr_1`. Expected: `PERMISSION_DENIED`.
11. **Path ID Poisoning**: Attacker attempts `create` on `/enrollments/bad$id!with/spaces`. Expected: `PERMISSION_DENIED`.
12. **Certificate Enumeration**: Anonymous user attempts `list` on `/certificates` without owning `studentUid`. Expected: `PERMISSION_DENIED`.
