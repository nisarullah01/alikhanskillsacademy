import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  CertificateGrade,
  CertificateRecord,
  CourseId,
  EnrollmentRecord,
  FIELD_LIMITS,
  LearningProgressRecord,
  StudentProfile,
} from './types/academy';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ADMIN_EMAIL = 'nisarullah49644@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function logoutStudent(): Promise<void> {
  await signOut(auth);
}

function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function isValidDocumentId(id: string): boolean {
  return id.length >= 1 && id.length <= 128 && FIELD_LIMITS.idPattern.test(id);
}

export async function upsertStudentProfile(
  uid: string,
  profile: Omit<StudentProfile, 'uid' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = `students/${uid}`;
  if (!isValidDocumentId(uid)) {
    throw new Error('Invalid student UID format.');
  }
  const ref = doc(db, 'students', uid);
  try {
    const existingSnap = await getDoc(ref);
    const payload = {
      uid,
      fullName: clampString(profile.fullName, FIELD_LIMITS.fullName.max),
      email: clampString(profile.email, FIELD_LIMITS.email.max),
      phone: clampString(profile.phone, FIELD_LIMITS.phone.max),
      city: clampString(profile.city, FIELD_LIMITS.city.max),
      educationLevel: clampString(profile.educationLevel, FIELD_LIMITS.education.max),
    };
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        fullName: payload.fullName,
        phone: payload.phone,
        city: payload.city,
        educationLevel: payload.educationLevel,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitCourseEnrollment(
  user: User,
  input: {
    studentName: string;
    phone: string;
    cnicOrId: string;
    city: string;
    courseId: CourseId;
    courseTitle: string;
    studyMode: EnrollmentRecord['studyMode'];
    batchTiming: EnrollmentRecord['batchTiming'];
    educationBackground: string;
    notes: string;
  }
): Promise<{ enrollmentId: string; progressId: string }> {
  const uid = user.uid;
  const email = user.email || '';
  if (!isValidDocumentId(uid)) {
    throw new Error('Invalid user ID.');
  }

  await upsertStudentProfile(uid, {
    fullName: input.studentName,
    email,
    phone: input.phone,
    city: input.city,
    educationLevel: input.educationBackground,
  });

  const progressId = `${uid}_${input.courseId}`;
  const existingProgressRef = doc(db, 'learningProgress', progressId);
  let existingProgressSnap;
  try {
    existingProgressSnap = await getDoc(existingProgressRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `learningProgress/${progressId}`);
  }

  if (existingProgressSnap.exists()) {
    const data = existingProgressSnap.data() as LearningProgressRecord;
    return { enrollmentId: data.enrollmentId, progressId };
  }

  const enrollmentId = `enr_${uid}_${input.courseId}_${Date.now()}`;
  const enrollmentRef = doc(db, 'enrollments', enrollmentId);

  const enrollmentPayload: Omit<EnrollmentRecord, 'createdAt' | 'updatedAt'> & {
    createdAt: ReturnType<typeof serverTimestamp>;
    updatedAt: ReturnType<typeof serverTimestamp>;
  } = {
    id: enrollmentId,
    studentUid: uid,
    studentName: clampString(input.studentName, FIELD_LIMITS.fullName.max),
    studentEmail: clampString(email, FIELD_LIMITS.email.max),
    phone: clampString(input.phone, FIELD_LIMITS.phone.max),
    cnicOrId: clampString(input.cnicOrId, FIELD_LIMITS.cnicOrId.max),
    courseId: input.courseId,
    courseTitle: clampString(input.courseTitle, 120),
    studyMode: input.studyMode,
    batchTiming: input.batchTiming,
    educationBackground: clampString(input.educationBackground, FIELD_LIMITS.education.max),
    notes: clampString(input.notes, FIELD_LIMITS.notes.max),
    status: 'active',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(enrollmentRef, enrollmentPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `enrollments/${enrollmentId}`);
  }

  const progressPayload = {
    id: progressId,
    enrollmentId,
    studentUid: uid,
    courseId: input.courseId,
    completedModules: [] as string[],
    assessmentScore: 0,
    assessmentPassed: false,
    certificateId: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(existingProgressRef, progressPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `learningProgress/${progressId}`);
  }

  return { enrollmentId, progressId };
}

export async function toggleModuleCompletion(
  progressId: string,
  currentModules: string[],
  moduleId: string
): Promise<string[]> {
  const path = `learningProgress/${progressId}`;
  const exists = currentModules.includes(moduleId);
  const nextModules = exists
    ? currentModules.filter((id) => id !== moduleId)
    : [...currentModules, moduleId].slice(0, 12);

  try {
    await updateDoc(doc(db, 'learningProgress', progressId), {
      completedModules: nextModules,
      updatedAt: serverTimestamp(),
    });
    return nextModules;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitFinalAssessment(
  progressId: string,
  scorePercent: number,
  passed: boolean
): Promise<void> {
  const path = `learningProgress/${progressId}`;
  const boundedScore = Math.max(0, Math.min(100, Math.round(scorePercent)));
  try {
    await updateDoc(doc(db, 'learningProgress', progressId), {
      assessmentScore: boundedScore,
      assessmentPassed: passed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function issueOfficialCertificate(params: {
  studentUid: string;
  enrollmentId: string;
  progressId: string;
  recipientName: string;
  courseId: CourseId;
  courseTitle: string;
  scorePercent: number;
}): Promise<CertificateRecord> {
  const prefix = params.courseId === 'dit-diploma' ? 'AKSA-DIT-2026' : 'AKSA-CCTV-2026';
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const certNumber = `${prefix}-${suffix}`;
  const grade: CertificateGrade =
    params.scorePercent >= 90 ? 'Distinction' : params.scorePercent >= 80 ? 'Merit' : 'Pass';

  const certRef = doc(db, 'certificates', certNumber);
  const progressRef = doc(db, 'learningProgress', params.progressId);
  const enrollmentRef = doc(db, 'enrollments', params.enrollmentId);

  const certData: Omit<CertificateRecord, 'issuedAt'> & {
    issuedAt: ReturnType<typeof serverTimestamp>;
  } = {
    id: certNumber,
    certificateNumber: certNumber,
    studentUid: params.studentUid,
    enrollmentId: params.enrollmentId,
    progressId: params.progressId,
    recipientName: clampString(params.recipientName, FIELD_LIMITS.fullName.max),
    courseId: params.courseId,
    courseTitle: clampString(params.courseTitle, 120),
    grade,
    scorePercent: Math.max(70, Math.min(100, Math.round(params.scorePercent))),
    status: 'valid',
    issuedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(certRef, certData);
    batch.update(progressRef, {
      certificateId: certNumber,
      updatedAt: serverTimestamp(),
    });
    batch.update(enrollmentRef, {
      status: 'completed',
      updatedAt: serverTimestamp(),
    });
    await batch.commit();

    return {
      ...certData,
      issuedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `certificates/${certNumber}`);
  }
}

export async function verifyCertificateById(certIdInput: string): Promise<CertificateRecord | null> {
  const normalized = certIdInput.trim().toUpperCase();
  if (!normalized || normalized.length < 6 || normalized.length > 40 || !FIELD_LIMITS.certPattern.test(normalized)) {
    return null;
  }
  const path = `certificates/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'certificates', normalized));
    if (!snap.exists()) {
      return null;
    }
    return snap.data() as CertificateRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeStudentProfile(
  uid: string,
  onData: (profile: StudentProfile | null) => void
): Unsubscribe {
  const path = `students/${uid}`;
  return onSnapshot(
    doc(db, 'students', uid),
    (snap) => {
      onData(snap.exists() ? (snap.data() as StudentProfile) : null);
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

function toEpochMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'object' && ts !== null && 'toMillis' in ts) {
    return (ts as { toMillis: () => number }).toMillis();
  }
  if (typeof ts === 'string') {
    const parsed = Date.parse(ts);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export function subscribeStudentEnrollments(
  uid: string,
  onData: (items: EnrollmentRecord[]) => void
): Unsubscribe {
  const path = 'enrollments';
  const q = query(collection(db, 'enrollments'), where('studentUid', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as EnrollmentRecord);
      items.sort((a, b) => toEpochMillis(b.createdAt) - toEpochMillis(a.createdAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeStudentProgress(
  uid: string,
  onData: (items: LearningProgressRecord[]) => void
): Unsubscribe {
  const path = 'learningProgress';
  const q = query(collection(db, 'learningProgress'), where('studentUid', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as LearningProgressRecord));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeStudentCertificates(
  uid: string,
  onData: (items: CertificateRecord[]) => void
): Unsubscribe {
  const path = 'certificates';
  const q = query(collection(db, 'certificates'), where('studentUid', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as CertificateRecord);
      items.sort((a, b) => toEpochMillis(b.issuedAt) - toEpochMillis(a.issuedAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function fetchAllEnrollmentsForAdmin(): Promise<EnrollmentRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'enrollments'), orderBy('createdAt', 'desc')));
    return snap.docs.map((d) => d.data() as EnrollmentRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enrollments');
  }
}

export async function fetchAllCertificatesForAdmin(): Promise<CertificateRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'certificates'), orderBy('issuedAt', 'desc')));
    return snap.docs.map((d) => d.data() as CertificateRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'certificates');
  }
}

export async function updateEnrollmentSchedule(
  enrollmentId: string,
  updates: {
    studyMode: EnrollmentRecord['studyMode'];
    batchTiming: EnrollmentRecord['batchTiming'];
    phone: string;
    notes: string;
  }
): Promise<void> {
  const path = `enrollments/${enrollmentId}`;
  try {
    await updateDoc(doc(db, 'enrollments', enrollmentId), {
      studyMode: updates.studyMode,
      batchTiming: updates.batchTiming,
      phone: clampString(updates.phone, FIELD_LIMITS.phone.max),
      notes: clampString(updates.notes, FIELD_LIMITS.notes.max),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
