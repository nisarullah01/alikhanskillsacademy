/**
 * Security Rules Verification Suite (Dirty Dozen Payloads)
 * Documents expected PERMISSION_DENIED outcomes for adversarial operations.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; emailVerified: boolean; email: string } | null;
  payload: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unverified Email Enrollment Create',
    collection: 'enrollments/enr_1',
    operation: 'create',
    auth: { uid: 'student_1', emailVerified: false, email: 's1@example.com' },
    payload: { id: 'enr_1', studentUid: 'student_1', courseId: 'dit-diploma', status: 'active' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Identity Spoofing on Enrollment Create',
    collection: 'enrollments/enr_2',
    operation: 'create',
    auth: { uid: 'attacker_1', emailVerified: true, email: 'a1@example.com' },
    payload: { id: 'enr_2', studentUid: 'victim_2', courseId: 'dit-diploma', status: 'active' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Field Injection on Student Profile',
    collection: 'students/student_1',
    operation: 'create',
    auth: { uid: 'student_1', emailVerified: true, email: 's1@example.com' },
    payload: { uid: 'student_1', fullName: 'Test', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Blanket PII List Scrape',
    collection: 'students',
    operation: 'list',
    auth: { uid: 'student_1', emailVerified: true, email: 's1@example.com' },
    payload: {},
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unbounded Array Resource Exhaustion',
    collection: 'learningProgress/student_1_dit-diploma',
    operation: 'update',
    auth: { uid: 'student_1', emailVerified: true, email: 's1@example.com' },
    payload: { completedModules: Array.from({ length: 25 }, (_, i) => `mod_${i}`) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Premature Assessment Submission',
    collection: 'learningProgress/student_1_dit-diploma',
    operation: 'update',
    auth: { uid: 'student_1', emailVerified: true, email: 's1@example.com' },
    payload: { completedModules: ['m1'], assessmentScore: 95, assessmentPassed: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Orphaned Progress Creation',
    collection: 'learningProgress/student_1_dit-diploma',
    operation: 'create',
    auth: { uid: 'student_1', emailVerified: true, email: 's1@example.com' },
    payload: { id: 'student_1_dit-diploma', enrollmentId: 'non_existent', studentUid: 'student_1', courseId: 'dit-diploma' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Forged Certificate Creation',
    collection: 'certificates/AKSA-DIT-2026-9999',
    operation: 'create',
    auth: { uid: 'student_1', emailVerified: true, email: 's1@example.com' },
    payload: { id: 'AKSA-DIT-2026-9999', certificateNumber: 'AKSA-DIT-2026-9999', studentUid: 'student_1', scorePercent: 100 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client Timestamp Tampering',
    collection: 'enrollments/enr_3',
    operation: 'create',
    auth: { uid: 'student_1', emailVerified: true, email: 's1@example.com' },
    payload: { id: 'enr_3', studentUid: 'student_1', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Terminal State Bypass',
    collection: 'enrollments/enr_completed',
    operation: 'update',
    auth: { uid: 'student_1', emailVerified: true, email: 's1@example.com' },
    payload: { status: 'active' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Path ID Poisoning',
    collection: 'enrollments/bad$id!invalid',
    operation: 'create',
    auth: { uid: 'student_1', emailVerified: true, email: 's1@example.com' },
    payload: { id: 'bad$id!invalid', studentUid: 'student_1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Certificate Enumeration by Unauthenticated User',
    collection: 'certificates',
    operation: 'list',
    auth: null,
    payload: {},
    expected: 'PERMISSION_DENIED',
  },
];
