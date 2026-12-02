export type CourseId = 'dit-diploma' | 'cctv-technician';

export type StudyMode = 'Online Portal' | 'On-Campus Lab' | 'Hybrid';

export type BatchTiming =
  | 'Morning (09:00 AM)'
  | 'Afternoon (02:00 PM)'
  | 'Evening (06:00 PM)'
  | 'Self-Paced Online';

export type EnrollmentStatus = 'active' | 'completed';

export type CertificateGrade = 'Distinction' | 'Merit' | 'Pass';

export interface StudentProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  educationLevel: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EnrollmentRecord {
  id: string;
  studentUid: string;
  studentName: string;
  studentEmail: string;
  phone: string;
  cnicOrId: string;
  courseId: CourseId;
  courseTitle: string;
  studyMode: StudyMode;
  batchTiming: BatchTiming;
  educationBackground: string;
  notes: string;
  status: EnrollmentStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LearningProgressRecord {
  id: string;
  enrollmentId: string;
  studentUid: string;
  courseId: CourseId;
  completedModules: string[];
  assessmentScore: number;
  assessmentPassed: boolean;
  certificateId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CertificateRecord {
  id: string;
  certificateNumber: string;
  studentUid: string;
  enrollmentId: string;
  progressId: string;
  recipientName: string;
  courseId: CourseId;
  courseTitle: string;
  grade: CertificateGrade;
  scorePercent: number;
  status: 'valid' | 'revoked';
  issuedAt?: unknown;
}

export const FIELD_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  certPattern: /^[A-Z0-9-]+$/,
  fullName: { min: 2, max: 120 },
  email: { min: 5, max: 160 },
  phone: { min: 5, max: 30 },
  cnicOrId: { min: 5, max: 30 },
  city: { min: 2, max: 80 },
  education: { min: 2, max: 120 },
  notes: { min: 0, max: 500 },
} as const;
