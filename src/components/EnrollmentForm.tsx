import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { CheckCircle2, ArrowRight, AlertCircle } from 'lucide-react';
import { COURSE_LIST, COURSES } from '../data/curriculum';
import { signInWithGoogle, submitCourseEnrollment } from '../firebase';
import { BatchTiming, CourseId, FIELD_LIMITS, StudyMode } from '../types/academy';

interface EnrollmentFormProps {
  user: User | null;
  selectedCourseId: CourseId;
  onCourseChange: (courseId: CourseId) => void;
  onSuccess: () => void;
}

export function EnrollmentForm({
  user,
  selectedCourseId,
  onCourseChange,
  onSuccess,
}: EnrollmentFormProps) {
  const [studentName, setStudentName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [cnicOrId, setCnicOrId] = useState('');
  const [city, setCity] = useState('');
  const [educationBackground, setEducationBackground] = useState('Intermediate / FSc / FA');
  const [studyMode, setStudyMode] = useState<StudyMode>('Online Portal');
  const [batchTiming, setBatchTiming] = useState<BatchTiming>('Self-Paced Online');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    if (user?.displayName && !studentName) {
      setStudentName(user.displayName);
    }
  }, [user, studentName]);

  const validate = (): string | null => {
    const nameLen = studentName.trim().length;
    if (nameLen < FIELD_LIMITS.fullName.min || nameLen > FIELD_LIMITS.fullName.max) {
      return 'Please enter your full name (2 to 120 characters).';
    }
    if (phone.trim().length < FIELD_LIMITS.phone.min || phone.trim().length > FIELD_LIMITS.phone.max) {
      return 'Please enter a valid contact phone number (5 to 30 characters).';
    }
    if (cnicOrId.trim().length < FIELD_LIMITS.cnicOrId.min || cnicOrId.trim().length > FIELD_LIMITS.cnicOrId.max) {
      return 'Please enter a valid CNIC or National ID number (5 to 30 characters).';
    }
    if (city.trim().length < FIELD_LIMITS.city.min || city.trim().length > FIELD_LIMITS.city.max) {
      return 'Please enter your city or district (2 to 80 characters).';
    }
    if (notes.trim().length > FIELD_LIMITS.notes.max) {
      return 'Additional notes must be under 500 characters.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const validationError = validate();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const activeUser = user || (await signInWithGoogle());
      const course = COURSES[selectedCourseId];
      await submitCourseEnrollment(activeUser, {
        studentName: studentName.trim(),
        phone: phone.trim(),
        cnicOrId: cnicOrId.trim(),
        city: city.trim(),
        courseId: selectedCourseId,
        courseTitle: course.title,
        studyMode,
        batchTiming,
        educationBackground: educationBackground.trim(),
        notes: notes.trim(),
      });
      setSubmittedSuccess(true);
      window.setTimeout(() => {
        onSuccess();
      }, 900);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete enrollment.';
      if (msg.includes('popup-closed-by-user')) {
        setErrorMsg('Google sign-in was cancelled. Please sign in to save your enrollment to your student account.');
      } else {
        setErrorMsg('Enrollment submission failed. Please verify your fields and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-6"
      noValidate
    >
      <div className="border-b border-slate-200 pb-5">
        <h3 className="font-display text-2xl font-bold text-slate-900">
          Student Admission &amp; Enrollment Form
        </h3>
        <p className="text-sm text-slate-600 mt-1">
          Complete your application below. Upon submission, your course workspace and online lab
          curriculum activate immediately in the Secure Student Dashboard.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800"
        >
          <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {submittedSuccess && (
        <div
          role="status"
          className="flex items-start gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-900"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          <span>
            Enrollment confirmed! Redirecting you to your Secure Student Dashboard...
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="enroll-name" className="block text-sm font-medium text-slate-800 mb-1.5">
            Full Name *
          </label>
          <input
            id="enroll-name"
            type="text"
            required
            maxLength={FIELD_LIMITS.fullName.max}
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="e.g., Bilal Ahmad"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
        </div>

        <div>
          <label htmlFor="enroll-phone" className="block text-sm font-medium text-slate-800 mb-1.5">
            Mobile / WhatsApp Number *
          </label>
          <input
            id="enroll-phone"
            type="tel"
            required
            maxLength={FIELD_LIMITS.phone.max}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g., +92 300 5550192"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
        </div>

        <div>
          <label htmlFor="enroll-cnic" className="block text-sm font-medium text-slate-800 mb-1.5">
            CNIC / Student ID Number *
          </label>
          <input
            id="enroll-cnic"
            type="text"
            required
            maxLength={FIELD_LIMITS.cnicOrId.max}
            value={cnicOrId}
            onChange={(e) => setCnicOrId(e.target.value)}
            placeholder="e.g., 17301-1234567-1"
            className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
        </div>

        <div>
          <label htmlFor="enroll-city" className="block text-sm font-medium text-slate-800 mb-1.5">
            City / District *
          </label>
          <input
            id="enroll-city"
            type="text"
            required
            maxLength={FIELD_LIMITS.city.max}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g., Peshawar"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
        </div>

        <div>
          <label htmlFor="enroll-course" className="block text-sm font-medium text-slate-800 mb-1.5">
            Select Certification Program *
          </label>
          <select
            id="enroll-course"
            value={selectedCourseId}
            onChange={(e) => onCourseChange(e.target.value as CourseId)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
          >
            {COURSE_LIST.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="enroll-education" className="block text-sm font-medium text-slate-800 mb-1.5">
            Highest Education *
          </label>
          <select
            id="enroll-education"
            value={educationBackground}
            onChange={(e) => setEducationBackground(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
          >
            <option value="Matriculation / O-Level">Matriculation / O-Level</option>
            <option value="Intermediate / FSc / FA">Intermediate / FSc / FA</option>
            <option value="DAE / Technical Diploma">DAE / Technical Diploma</option>
            <option value="Bachelor Degree (BS / BA / BSc)">Bachelor Degree (BS / BA / BSc)</option>
            <option value="Working Technician / Professional">Working Technician / Professional</option>
          </select>
        </div>

        <div>
          <label htmlFor="enroll-mode" className="block text-sm font-medium text-slate-800 mb-1.5">
            Study Format *
          </label>
          <select
            id="enroll-mode"
            value={studyMode}
            onChange={(e) => setStudyMode(e.target.value as StudyMode)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
          >
            <option value="Online Portal">Online Portal</option>
            <option value="On-Campus Lab">On-Campus Lab</option>
            <option value="Hybrid">Hybrid (Online + Weekend Lab)</option>
          </select>
        </div>

        <div>
          <label htmlFor="enroll-batch" className="block text-sm font-medium text-slate-800 mb-1.5">
            Preferred Batch Timing *
          </label>
          <select
            id="enroll-batch"
            value={batchTiming}
            onChange={(e) => setBatchTiming(e.target.value as BatchTiming)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
          >
            <option value="Self-Paced Online">Self-Paced Online</option>
            <option value="Morning (09:00 AM)">Morning (09:00 AM)</option>
            <option value="Afternoon (02:00 PM)">Afternoon (02:00 PM)</option>
            <option value="Evening (06:00 PM)">Evening (06:00 PM)</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="enroll-notes" className="block text-sm font-medium text-slate-800 mb-1.5">
          Career Goal or Prior Experience (Optional)
        </label>
        <textarea
          id="enroll-notes"
          rows={3}
          maxLength={FIELD_LIMITS.notes.max}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Tell us if you are preparing for office IT roles, overseas technician work, or starting a CCTV installation business."
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-200">
        <p className="text-xs text-slate-500">
          {user
            ? `Signed in as ${user.email}. Record saves directly to your verified student profile.`
            : 'Requires verified Google account sign-in to create your secure student dashboard.'}
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
        >
          <span>
            {submitting
              ? 'Submitting Enrollment...'
              : user
              ? 'Submit Enrollment & Open Portal'
              : 'Sign In & Submit Enrollment'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}
