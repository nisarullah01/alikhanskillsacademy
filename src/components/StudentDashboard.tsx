import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  Lock,
  LogOut,
  Shield,
  UserCheck,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import { COURSES, COURSE_LIST } from '../data/curriculum';
import {
  ADMIN_EMAIL,
  fetchAllCertificatesForAdmin,
  fetchAllEnrollmentsForAdmin,
  issueOfficialCertificate,
  logoutStudent,
  signInWithGoogle,
  submitFinalAssessment,
  subscribeStudentCertificates,
  subscribeStudentEnrollments,
  subscribeStudentProfile,
  subscribeStudentProgress,
  toggleModuleCompletion,
  updateEnrollmentSchedule,
  upsertStudentProfile,
} from '../firebase';
import {
  BatchTiming,
  CertificateRecord,
  CourseId,
  EnrollmentRecord,
  FIELD_LIMITS,
  LearningProgressRecord,
  StudentProfile,
  StudyMode,
} from '../types/academy';
import { CertificateCard } from './CertificateCard';
import { CctvStorageCalculator, DitSubnetCalculator } from './InteractiveLabTools';

type DashboardTab =
  | 'overview'
  | 'classroom'
  | 'assessment'
  | 'certificates'
  | 'enrollments'
  | 'profile'
  | 'admin';

interface StudentDashboardProps {
  user: User | null;
  onGoToEnroll: (courseId?: CourseId) => void;
}

export function StudentDashboard({ user, onGoToEnroll }: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [enrollments, setEnrollments] = useState<EnrollmentRecord[]>([]);
  const [progressList, setProgressList] = useState<LearningProgressRecord[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCourseId, setSelectedCourseId] = useState<CourseId>('dit-diploma');
  const [activeModuleIndex, setActiveModuleIndex] = useState(0);
  const [savingModule, setSavingModule] = useState(false);

  // Assessment state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittingExam, setSubmittingExam] = useState(false);
  const [issuingCert, setIssuingCert] = useState(false);
  const [examFeedback, setExamFeedback] = useState<string | null>(null);

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    city: '',
    educationLevel: 'Intermediate / FSc / FA',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);

  // Schedule edit state
  const [editingEnrollmentId, setEditingEnrollmentId] = useState<string | null>(null);
  const [editStudyMode, setEditStudyMode] = useState<StudyMode>('Online Portal');
  const [editBatchTiming, setEditBatchTiming] = useState<BatchTiming>('Self-Paced Online');
  const [editPhone, setEditPhone] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [savingSchedule, setSavingSchedule] = useState(false);

  // Admin state
  const isAdmin = Boolean(user?.email === ADMIN_EMAIL && user?.emailVerified);
  const [adminEnrollments, setAdminEnrollments] = useState<EnrollmentRecord[]>([]);
  const [adminCertificates, setAdminCertificates] = useState<CertificateRecord[]>([]);
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubProfile = subscribeStudentProfile(user.uid, (p) => {
      setProfile(p);
      if (p) {
        setProfileForm({
          fullName: p.fullName,
          phone: p.phone,
          city: p.city,
          educationLevel: p.educationLevel,
        });
      } else {
        setProfileForm((prev) => ({
          ...prev,
          fullName: user.displayName || prev.fullName,
        }));
      }
    });

    const unsubEnrollments = subscribeStudentEnrollments(user.uid, (items) => {
      setEnrollments(items);
      if (items.length > 0) {
        setSelectedCourseId((curr) =>
          items.some((e) => e.courseId === curr) ? curr : items[0].courseId
        );
      }
      setLoading(false);
    });

    const unsubProgress = subscribeStudentProgress(user.uid, (items) => {
      setProgressList(items);
    });

    const unsubCertificates = subscribeStudentCertificates(user.uid, (items) => {
      setCertificates(items);
    });

    return () => {
      unsubProfile();
      unsubEnrollments();
      unsubProgress();
      unsubCertificates();
    };
  }, [user]);

  useEffect(() => {
    if (activeTab === 'admin' && isAdmin) {
      setLoadingAdmin(true);
      Promise.all([fetchAllEnrollmentsForAdmin(), fetchAllCertificatesForAdmin()])
        .then(([enrs, certs]) => {
          setAdminEnrollments(enrs);
          setAdminCertificates(certs);
        })
        .finally(() => setLoadingAdmin(false));
    }
  }, [activeTab, isAdmin]);

  if (!user) {
    return (
      <section className="max-w-3xl mx-auto px-6 py-20">
        <div className="bg-white border border-slate-200 rounded-xl p-8 md:p-10 text-center space-y-5">
          <div className="w-12 h-12 mx-auto rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-blue-700">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Secure Student Learning Portal
          </h1>
          <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
            Sign in with your verified Google account to access your enrolled DIT and CCTV online
            modules, interactive technical labs, certification exams, and digital diplomas.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
            >
              Sign In with Google
            </button>
            <button
              type="button"
              onClick={() => onGoToEnroll()}
              className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              New Student? Enroll Now
            </button>
          </div>
        </div>
      </section>
    );
  }

  const activeEnrollment = enrollments.find((e) => e.courseId === selectedCourseId) || enrollments[0];
  const activeCourse = activeEnrollment ? COURSES[activeEnrollment.courseId] : COURSES[selectedCourseId];
  const activeProgress = progressList.find((p) => p.courseId === activeCourse.id);
  const completedSet = new Set(activeProgress?.completedModules || []);
  const totalModules = activeCourse.modules.length;
  const completedCount = activeCourse.modules.filter((m) => completedSet.has(m.id)).length;
  const progressPercent = Math.round((completedCount / totalModules) * 100);
  const currentModule = activeCourse.modules[activeModuleIndex] || activeCourse.modules[0];
  const allModulesDone = completedCount >= totalModules;

  const handleToggleModule = async (moduleId: string) => {
    if (!activeProgress) return;
    setSavingModule(true);
    try {
      await toggleModuleCompletion(
        activeProgress.id,
        activeProgress.completedModules,
        moduleId
      );
    } finally {
      setSavingModule(false);
    }
  };

  const handleExamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProgress || !allModulesDone) return;
    setExamFeedback(null);

    const questions = activeCourse.assessment;
    const unanswered = questions.some((q) => answers[q.id] === undefined);
    if (unanswered) {
      setExamFeedback('Please answer all 5 questions before submitting your assessment.');
      return;
    }

    let correctCount = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correctIndex) {
        correctCount += 1;
      }
    }
    const scorePercent = Math.round((correctCount / questions.length) * 100);
    const passed = scorePercent >= 80;

    setSubmittingExam(true);
    try {
      await submitFinalAssessment(activeProgress.id, scorePercent, passed);
      if (passed) {
        setExamFeedback(
          `Congratulations! You scored ${scorePercent}% (${correctCount}/${questions.length}) and passed the certification exam.`
        );
      } else {
        setExamFeedback(
          `You scored ${scorePercent}% (${correctCount}/${questions.length}). Minimum passing score is 80% (4/5). Review the explanations below and retake the exam.`
        );
      }
    } finally {
      setSubmittingExam(false);
    }
  };

  const handleIssueCertificate = async () => {
    if (!activeProgress || !activeEnrollment || !activeProgress.assessmentPassed) return;
    if (activeProgress.certificateId) return;

    setIssuingCert(true);
    try {
      const recipientName =
        profile?.fullName || activeEnrollment.studentName || user.displayName || 'Academy Graduate';
      await issueOfficialCertificate({
        studentUid: user.uid,
        enrollmentId: activeEnrollment.id,
        progressId: activeProgress.id,
        recipientName,
        courseId: activeCourse.id,
        courseTitle: activeCourse.title,
        scorePercent: activeProgress.assessmentScore,
      });
      setActiveTab('certificates');
    } finally {
      setIssuingCert(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (profileForm.fullName.trim().length < 2 || profileForm.phone.trim().length < 5) {
      setProfileSavedMsg('Please enter a valid full name and phone number.');
      return;
    }
    setSavingProfile(true);
    setProfileSavedMsg(null);
    try {
      await upsertStudentProfile(user.uid, {
        fullName: profileForm.fullName.trim(),
        email: user.email || '',
        phone: profileForm.phone.trim(),
        city: profileForm.city.trim() || 'Peshawar',
        educationLevel: profileForm.educationLevel,
      });
      setProfileSavedMsg('Student profile updated.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveSchedule = async (enrollmentId: string) => {
    setSavingSchedule(true);
    try {
      await updateEnrollmentSchedule(enrollmentId, {
        studyMode: editStudyMode,
        batchTiming: editBatchTiming,
        phone: editPhone,
        notes: editNotes,
      });
      setEditingEnrollmentId(null);
    } finally {
      setSavingSchedule(false);
    }
  };

  const navItems: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'My Courses', icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
    { id: 'classroom', label: 'Online Classroom', icon: <BookOpen className="w-4 h-4 shrink-0" /> },
    { id: 'assessment', label: 'Final Exam', icon: <ClipboardList className="w-4 h-4 shrink-0" /> },
    { id: 'certificates', label: 'Certificates', icon: <Award className="w-4 h-4 shrink-0" /> },
    { id: 'enrollments', label: 'Enrollments', icon: <GraduationCap className="w-4 h-4 shrink-0" /> },
    { id: 'profile', label: 'Profile', icon: <UserCheck className="w-4 h-4 shrink-0" /> },
  ];

  if (isAdmin) {
    navItems.push({
      id: 'admin',
      label: 'Academy Admin',
      icon: <Shield className="w-4 h-4 shrink-0" />,
    });
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Sidebar Navigation (260px) */}
        <aside className="no-print w-full lg:w-64 shrink-0 bg-white border border-slate-200 rounded-xl p-4 space-y-5">
          <div className="px-2 pb-4 border-b border-slate-200">
            <p className="text-xs text-slate-500">Signed in student</p>
            <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
              {profile?.fullName || user.displayName || 'Student'}
            </p>
            <p className="text-xs text-slate-500 truncate">{user.email}</p>
          </div>

          <nav aria-label="Student portal navigation" className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === item.id
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => void logoutStudent()}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Workspace Content */}
        <main className="flex-1 min-w-0 w-full space-y-6">
          {/* Top Breadcrumb Strip */}
          <div className="no-print bg-white border border-slate-200 rounded-xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <span>Student Portal</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
              <span className="font-semibold text-slate-900">
                {navItems.find((n) => n.id === activeTab)?.label}
              </span>
            </div>

            {enrollments.length > 0 && (
              <div className="flex items-center gap-3">
                <label htmlFor="portal-course-switch" className="text-xs text-slate-500">
                  Active Course:
                </label>
                <select
                  id="portal-course-switch"
                  value={activeCourse.id}
                  onChange={(e) => {
                    setSelectedCourseId(e.target.value as CourseId);
                    setActiveModuleIndex(0);
                    setAnswers({});
                    setExamFeedback(null);
                  }}
                  className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  {enrollments.map((enr) => (
                    <option key={enr.id} value={enr.courseId}>
                      {COURSES[enr.courseId].shortTitle}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {loading ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-4">
              <div className="h-6 w-48 bg-slate-200 rounded animate-pulse" />
              <div className="h-4 w-full bg-slate-100 rounded animate-pulse" />
              <div className="h-24 w-full bg-slate-100 rounded animate-pulse" />
            </div>
          ) : enrollments.length === 0 && activeTab !== 'profile' && activeTab !== 'admin' ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 md:p-10 space-y-5">
              <h2 className="font-display text-2xl font-bold text-slate-900">
                No Active Course Enrollments Yet
              </h2>
              <p className="text-sm text-slate-600 max-w-xl leading-relaxed">
                Enroll in our Diploma in Information Technology (DIT) or CCTV &amp; IP Surveillance
                Engineering program to unlock all 6 online lab modules, practical calculators, and
                official certification exams.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                {COURSE_LIST.map((course) => (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => onGoToEnroll(course.id)}
                    className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
                  >
                    Enroll in {course.shortTitle}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* TAB 1: OVERVIEW */}
              {activeTab === 'overview' && activeEnrollment && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="bg-white border border-slate-200 rounded-xl p-6">
                      <p className="text-xs text-slate-500">Enrolled Program</p>
                      <p className="font-display text-lg font-bold text-slate-900 mt-1">
                        {activeCourse.shortTitle}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">
                        {activeEnrollment.studyMode} · {activeEnrollment.batchTiming}
                      </p>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-6">
                      <p className="text-xs text-slate-500">Curriculum Completion</p>
                      <p className="font-mono text-2xl font-bold text-blue-700 tabular-nums mt-1">
                        {completedCount} / {totalModules} Modules ({progressPercent}%)
                      </p>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-3">
                        <div
                          className="h-full bg-blue-700 transition-all"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-6">
                      <p className="text-xs text-slate-500">Certification Standing</p>
                      <p className="font-display text-lg font-bold text-slate-900 mt-1">
                        {activeProgress?.certificateId
                          ? 'Certificate Issued'
                          : activeProgress?.assessmentPassed
                          ? 'Exam Passed — Ready to Claim'
                          : allModulesDone
                          ? 'Eligible for Final Exam'
                          : 'In Training'}
                      </p>
                      <p className="font-mono text-xs text-slate-600 tabular-nums mt-1">
                        {activeProgress?.certificateId
                          ? activeProgress.certificateId
                          : `Exam Score: ${activeProgress?.assessmentScore || 0}%`}
                      </p>
                    </div>
                  </div>

                  {/* Module Roadmap */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
                      <div>
                        <h2 className="font-display text-xl font-bold text-slate-900">
                          {activeCourse.title} — Study Roadmap
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Complete all 6 practical modules to unlock the Final Certification Exam.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('classroom')}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap"
                      >
                        Open Online Classroom
                      </button>
                    </div>

                    <div className="divide-y divide-slate-200">
                      {activeCourse.modules.map((mod, idx) => {
                        const done = completedSet.has(mod.id);
                        return (
                          <div
                            key={mod.id}
                            className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2.5">
                                <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                                  {mod.number}
                                </span>
                                <h3 className="text-sm font-semibold text-slate-900">
                                  {mod.title}
                                </h3>
                              </div>
                              <p className="text-xs text-slate-600">
                                {mod.duration} · {mod.summary}
                              </p>
                            </div>
                            <div className="flex items-center gap-3 shrink-0">
                              <span
                                className={`text-xs font-medium ${
                                  done ? 'text-emerald-700' : 'text-slate-500'
                                }`}
                              >
                                {done ? 'Completed' : 'Pending'}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveModuleIndex(idx);
                                  setActiveTab('classroom');
                                }}
                                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap"
                              >
                                {done ? 'Review Lesson' : 'Start Module'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Option to enroll in additional track */}
                  {enrollments.length < COURSE_LIST.length && (
                    <div className="bg-slate-900 text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h3 className="font-display text-lg font-semibold">
                          Add the Second Technical Track
                        </h3>
                        <p className="text-xs text-slate-300 mt-1">
                          Students frequently pair DIT with CCTV Surveillance Engineering for full
                          IT &amp; Security infrastructure mastery.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const other = COURSE_LIST.find(
                            (c) => !enrollments.some((e) => e.courseId === c.id)
                          );
                          onGoToEnroll(other?.id);
                        }}
                        className="px-4 py-2 text-sm font-medium text-slate-900 bg-white rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                      >
                        Enroll in Second Course
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: ONLINE CLASSROOM */}
              {activeTab === 'classroom' && activeEnrollment && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  {/* Module List */}
                  <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                    <div className="px-2 pb-3 border-b border-slate-200">
                      <p className="text-xs text-slate-500">{activeCourse.code}</p>
                      <h2 className="font-display text-base font-bold text-slate-900 mt-0.5">
                        {activeCourse.shortTitle} Modules
                      </h2>
                    </div>
                    {activeCourse.modules.map((mod, idx) => {
                      const isCurrent = idx === activeModuleIndex;
                      const isDone = completedSet.has(mod.id);
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => setActiveModuleIndex(idx)}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${
                            isCurrent
                              ? 'bg-blue-50 border-blue-200 text-slate-900'
                              : 'bg-white border-transparent hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs text-slate-500 tabular-nums">
                              Module {mod.number}
                            </span>
                            <span
                              className={`text-xs font-medium ${
                                isDone ? 'text-emerald-700' : 'text-slate-400'
                              }`}
                            >
                              {isDone ? 'Done' : 'Open'}
                            </span>
                          </div>
                          <p className="text-sm font-medium mt-1 leading-snug">{mod.title}</p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Lesson Content Stage */}
                  <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
                    <div className="border-b border-slate-200 pb-5">
                      <p className="text-xs font-medium text-blue-700 tabular-nums">
                        Module {currentModule.number} · {currentModule.duration}
                      </p>
                      <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
                        {currentModule.title}
                      </h2>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {currentModule.summary}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-sm font-semibold text-slate-900">Learning Objectives</h3>
                      <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                        {currentModule.objectives.map((obj) => (
                          <li key={obj}>{obj}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-5">
                      {currentModule.lessonSections.map((sec) => (
                        <div key={sec.heading} className="space-y-2">
                          <h3 className="font-display text-lg font-semibold text-slate-900">
                            {sec.heading}
                          </h3>
                          <p className="text-sm text-slate-700 leading-relaxed">{sec.body}</p>
                          {sec.codeOrSpec && (
                            <pre className="p-4 bg-slate-900 text-slate-100 rounded-lg font-mono text-xs overflow-x-auto leading-relaxed">
                              {sec.codeOrSpec}
                            </pre>
                          )}
                        </div>
                      ))}
                    </div>

                    {currentModule.interactiveTool === 'cctv-calculator' && (
                      <CctvStorageCalculator />
                    )}
                    {currentModule.interactiveTool === 'dit-subnet' && <DitSubnetCalculator />}

                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-5">
                      <h3 className="text-sm font-semibold text-slate-900">
                        Practical Lab Assignment
                      </h3>
                      <p className="text-sm text-slate-700 mt-1 leading-relaxed">
                        {currentModule.labTask}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
                      <button
                        type="button"
                        disabled={savingModule || !activeProgress}
                        onClick={() => void handleToggleModule(currentModule.id)}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                          completedSet.has(currentModule.id)
                            ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                            : 'bg-blue-700 text-white hover:bg-blue-800'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {savingModule
                          ? 'Saving Progress...'
                          : completedSet.has(currentModule.id)
                          ? 'Module Completed (Click to Undo)'
                          : 'Mark Module Completed'}
                      </button>

                      <div className="flex items-center gap-3">
                        {activeModuleIndex < activeCourse.modules.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => setActiveModuleIndex((i) => i + 1)}
                            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                          >
                            Next Module
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActiveTab('assessment')}
                            className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800"
                          >
                            Proceed to Final Exam
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: FINAL ASSESSMENT */}
              {activeTab === 'assessment' && activeEnrollment && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6">
                  <div className="border-b border-slate-200 pb-5">
                    <h2 className="font-display text-2xl font-bold text-slate-900">
                      {activeCourse.shortTitle} — Final Certification Examination
                    </h2>
                    <p className="text-sm text-slate-600 mt-1">
                      Passing score: 80% (4 out of 5 questions). Completing all 6 modules is
                      required before submitting.
                    </p>
                  </div>

                  {!allModulesDone ? (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-5 space-y-3">
                      <div className="flex items-center gap-2.5 text-amber-900 font-semibold text-sm">
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>
                          Exam Locked ({completedCount} of {totalModules} modules completed)
                        </span>
                      </div>
                      <p className="text-sm text-amber-800">
                        Please finish and mark all 6 course modules as completed in the Online
                        Classroom to unlock the certification exam.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('classroom')}
                        className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800"
                      >
                        Return to Online Classroom
                      </button>
                    </div>
                  ) : activeProgress?.certificateId ? (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6 space-y-3">
                      <div className="flex items-center gap-2.5 text-emerald-900 font-semibold text-sm">
                        <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                        <span>
                          Assessment Passed ({activeProgress.assessmentScore}%) &amp; Certificate
                          Issued ({activeProgress.certificateId})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('certificates')}
                        className="px-4 py-2 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800"
                      >
                        View Official Certificate
                      </button>
                    </div>
                  ) : (
                    <>
                      {activeProgress?.assessmentPassed && !activeProgress.certificateId && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div>
                            <h3 className="text-sm font-semibold text-emerald-900">
                              Exam Passed with {activeProgress.assessmentScore}%!
                            </h3>
                            <p className="text-sm text-emerald-800 mt-1">
                              Your result qualifies for official certification from Ali Khan Skills
                              Academy.
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={issuingCert}
                            onClick={() => void handleIssueCertificate()}
                            className="px-5 py-2.5 text-sm font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 disabled:opacity-60 whitespace-nowrap shrink-0"
                          >
                            {issuingCert ? 'Issuing Certificate...' : 'Issue Official Certificate'}
                          </button>
                        </div>
                      )}

                      {examFeedback && (
                        <div
                          role="status"
                          className={`flex items-start gap-3 p-4 rounded-lg border text-sm ${
                            activeProgress?.assessmentPassed
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              : 'bg-amber-50 border-amber-200 text-amber-900'
                          }`}
                        >
                          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                          <span>{examFeedback}</span>
                        </div>
                      )}

                      <form onSubmit={handleExamSubmit} className="space-y-6">
                        {activeCourse.assessment.map((q, qIdx) => (
                          <fieldset
                            key={q.id}
                            className="border border-slate-200 rounded-lg p-5 space-y-3"
                          >
                            <legend className="text-sm font-semibold text-slate-900 px-1">
                              {qIdx + 1}. {q.question}
                            </legend>
                            <div className="space-y-2">
                              {q.options.map((opt, oIdx) => (
                                <label
                                  key={opt}
                                  className="flex items-center gap-3 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer text-sm text-slate-800"
                                >
                                  <input
                                    type="radio"
                                    name={q.id}
                                    checked={answers[q.id] === oIdx}
                                    onChange={() =>
                                      setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                                    }
                                    className="accent-blue-700"
                                  />
                                  <span>{opt}</span>
                                </label>
                              ))}
                            </div>
                          </fieldset>
                        ))}

                        <button
                          type="submit"
                          disabled={submittingExam}
                          className="px-6 py-3 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors"
                        >
                          {submittingExam ? 'Grading Exam...' : 'Submit Certification Exam'}
                        </button>
                      </form>
                    </>
                  )}
                </div>
              )}

              {/* TAB 4: CERTIFICATES */}
              {activeTab === 'certificates' && (
                <div className="space-y-6">
                  {certificates.length === 0 ? (
                    <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-3">
                      <h2 className="font-display text-xl font-bold text-slate-900">
                        No Certificates Issued Yet
                      </h2>
                      <p className="text-sm text-slate-600">
                        Complete all 6 modules of your enrolled program and pass the Final
                        Certification Exam (80%+) to generate your verified digital certificate.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('classroom')}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
                      >
                        Go to Online Classroom
                      </button>
                    </div>
                  ) : (
                    certificates.map((cert) => (
                      <CertificateCard key={cert.id} certificate={cert} allowPrint />
                    ))
                  )}
                </div>
              )}

              {/* TAB 5: ENROLLMENT RECORDS */}
              {activeTab === 'enrollments' && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                  <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      My Enrollment Records
                    </h2>
                    <button
                      type="button"
                      onClick={() => onGoToEnroll()}
                      className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
                    >
                      Enroll in Another Track
                    </button>
                  </div>

                  <div className="space-y-4">
                    {enrollments.map((enr) => {
                      const isEditing = editingEnrollmentId === enr.id;
                      return (
                        <div
                          key={enr.id}
                          className="border border-slate-200 rounded-lg p-5 space-y-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                              <h3 className="font-display text-lg font-semibold text-slate-900">
                                {enr.courseTitle}
                              </h3>
                              <p className="text-xs text-slate-600 mt-1">
                                {enr.studyMode} · {enr.batchTiming} · CNIC/ID:{' '}
                                <span className="font-mono">{enr.cnicOrId}</span>
                              </p>
                            </div>
                            <span
                              className={`text-xs font-semibold ${
                                enr.status === 'completed' ? 'text-emerald-700' : 'text-blue-700'
                              }`}
                            >
                              {enr.status === 'completed' ? 'Completed & Certified' : 'Active Learner'}
                            </span>
                          </div>

                          {isEditing ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-200">
                              <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">
                                  Study Format
                                </label>
                                <select
                                  value={editStudyMode}
                                  onChange={(e) => setEditStudyMode(e.target.value as StudyMode)}
                                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                                >
                                  <option value="Online Portal">Online Portal</option>
                                  <option value="On-Campus Lab">On-Campus Lab</option>
                                  <option value="Hybrid">Hybrid</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">
                                  Batch Timing
                                </label>
                                <select
                                  value={editBatchTiming}
                                  onChange={(e) => setEditBatchTiming(e.target.value as BatchTiming)}
                                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                                >
                                  <option value="Self-Paced Online">Self-Paced Online</option>
                                  <option value="Morning (09:00 AM)">Morning (09:00 AM)</option>
                                  <option value="Afternoon (02:00 PM)">Afternoon (02:00 PM)</option>
                                  <option value="Evening (06:00 PM)">Evening (06:00 PM)</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">
                                  Phone
                                </label>
                                <input
                                  type="text"
                                  maxLength={FIELD_LIMITS.phone.max}
                                  value={editPhone}
                                  onChange={(e) => setEditPhone(e.target.value)}
                                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-slate-700 mb-1">
                                  Notes
                                </label>
                                <input
                                  type="text"
                                  maxLength={FIELD_LIMITS.notes.max}
                                  value={editNotes}
                                  onChange={(e) => setEditNotes(e.target.value)}
                                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                                />
                              </div>
                              <div className="md:col-span-2 flex items-center gap-3">
                                <button
                                  type="button"
                                  disabled={savingSchedule}
                                  onClick={() => void handleSaveSchedule(enr.id)}
                                  className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
                                >
                                  {savingSchedule ? 'Saving...' : 'Save Changes'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingEnrollmentId(null)}
                                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            enr.status !== 'completed' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingEnrollmentId(enr.id);
                                  setEditStudyMode(enr.studyMode);
                                  setEditBatchTiming(enr.batchTiming);
                                  setEditPhone(enr.phone);
                                  setEditNotes(enr.notes);
                                }}
                                className="text-xs font-medium text-blue-700 hover:underline"
                              >
                                Update Batch Timing or Study Mode
                              </button>
                            )
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 6: STUDENT PROFILE */}
              {activeTab === 'profile' && (
                <form
                  onSubmit={handleSaveProfile}
                  className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-5"
                >
                  <div className="border-b border-slate-200 pb-4">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Student Profile &amp; Certificate Name
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Your Full Name below is printed directly onto official Ali Khan Skills Academy
                      certificates.
                    </p>
                  </div>

                  {profileSavedMsg && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-900">
                      {profileSavedMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1.5">
                        Full Legal Name
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.fullName.max}
                        value={profileForm.fullName}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, fullName: e.target.value }))
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1.5">
                        Verified Email
                      </label>
                      <input
                        type="email"
                        disabled
                        value={user.email || ''}
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-100 border border-slate-200 rounded-lg text-slate-600"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.phone.max}
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-800 mb-1.5">
                        City
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.city.max}
                        value={profileForm.city}
                        onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60"
                  >
                    {savingProfile ? 'Saving Profile...' : 'Save Student Profile'}
                  </button>
                </form>
              )}

              {/* TAB 7: ACADEMY ADMIN */}
              {activeTab === 'admin' && isAdmin && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                  <div className="border-b border-slate-200 pb-4">
                    <h2 className="font-display text-xl font-bold text-slate-900">
                      Academy Registrar &amp; Enrollments Overview
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Live student enrollments and issued credentials across Ali Khan Skills Academy.
                    </p>
                  </div>

                  {loadingAdmin ? (
                    <p className="text-sm text-slate-600">Loading academy records...</p>
                  ) : (
                    <>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 mb-3">
                          All Student Enrollments ({adminEnrollments.length})
                        </h3>
                        <div className="overflow-x-auto border border-slate-200 rounded-lg">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                              <tr>
                                <th className="py-2.5 px-3 font-medium">Student</th>
                                <th className="py-2.5 px-3 font-medium">Course</th>
                                <th className="py-2.5 px-3 font-medium">Mode / Batch</th>
                                <th className="py-2.5 px-3 font-medium">Phone</th>
                                <th className="py-2.5 px-3 font-medium text-right">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                              {adminEnrollments.map((enr) => (
                                <tr key={enr.id} className="hover:bg-slate-50">
                                  <td className="py-2.5 px-3 font-medium text-slate-900">
                                    {enr.studentName}
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-700">{enr.courseTitle}</td>
                                  <td className="py-2.5 px-3 text-slate-600">
                                    {enr.studyMode} · {enr.batchTiming}
                                  </td>
                                  <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700">
                                    {enr.phone}
                                  </td>
                                  <td className="py-2.5 px-3 text-right font-medium text-slate-800">
                                    {enr.status}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 mb-3">
                          Issued Certificates ({adminCertificates.length})
                        </h3>
                        <div className="overflow-x-auto border border-slate-200 rounded-lg">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                              <tr>
                                <th className="py-2.5 px-3 font-medium">Certificate ID</th>
                                <th className="py-2.5 px-3 font-medium">Graduate</th>
                                <th className="py-2.5 px-3 font-medium">Program</th>
                                <th className="py-2.5 px-3 font-medium text-right">Score</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                              {adminCertificates.map((cert) => (
                                <tr key={cert.id} className="hover:bg-slate-50">
                                  <td className="py-2.5 px-3 font-mono font-medium text-blue-700">
                                    {cert.certificateNumber}
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-900">
                                    {cert.recipientName}
                                  </td>
                                  <td className="py-2.5 px-3 text-slate-700">{cert.courseTitle}</td>
                                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-900">
                                    {cert.scorePercent}% ({cert.grade})
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
