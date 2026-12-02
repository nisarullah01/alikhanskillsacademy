import { useState } from 'react';
import { User } from 'firebase/auth';
import { ArrowRight, Check, ChevronDown, ChevronUp, Copy, Share2 } from 'lucide-react';
import { COURSE_LIST } from '../data/curriculum';
import { CertificateRecord, CourseId } from '../types/academy';
import { CertificateCard } from './CertificateCard';
import { CertificateVerifier } from './CertificateVerifier';
import { EnrollmentForm } from './EnrollmentForm';
import { ResilientImage } from './ResilientImage';

interface AcademyLandingProps {
  user: User | null;
  selectedCourseId: CourseId;
  initialVerifyCertId?: string;
  onSelectCourse: (courseId: CourseId) => void;
  onOpenDashboard: () => void;
}

const PUBLIC_ACADEMY_URL =
  'https://ais-pre-4ognkmfy7ae35mcxngrwzy-896934850563.asia-northeast1.run.app';

const ACADEMY_FAQS = [
  {
    q: 'Who can enroll in the DIT and CCTV courses at Ali Khan Skills Academy?',
    a: 'Students with Matriculation, Intermediate (FSc/FA), DAE diplomas, university graduates, and working technicians can enroll online or in campus labs from anywhere.',
  },
  {
    q: 'How do other students join and access the online learning dashboard?',
    a: 'Any student can open the public Ali Khan Skills Academy link, submit the admission form for DIT or CCTV Engineering, and sign in with their own Google account to unlock their private student dashboard immediately.',
  },
  {
    q: 'What is required to earn an official certificate?',
    a: 'Students must complete all 6 practical curriculum modules in their enrolled course and score 80% or higher on the Final Certification Examination.',
  },
  {
    q: 'How can employers verify Ali Khan Skills Academy certificates?',
    a: 'Every graduate receives a unique Certificate Serial Number (for example, AKSA-DIT-2026-4819) that employers or institutions can verify anytime using the Public Certificate Verification Registry above.',
  },
];

const SPECIMEN_CERTIFICATE: CertificateRecord = {
  id: 'AKSA-CCTV-2026-1042',
  certificateNumber: 'AKSA-CCTV-2026-1042',
  studentUid: 'specimen',
  enrollmentId: 'specimen',
  progressId: 'specimen',
  recipientName: 'Muhammad Tariq Khan',
  courseId: 'cctv-technician',
  courseTitle: 'CCTV & IP Surveillance Engineering',
  grade: 'Distinction',
  scorePercent: 94,
  status: 'valid',
  issuedAt: '2026-10-15T10:00:00Z',
};

export function AcademyLanding({
  user,
  selectedCourseId,
  initialVerifyCertId = '',
  onSelectCourse,
  onOpenDashboard,
}: AcademyLandingProps) {
  const [expandedSyllabus, setExpandedSyllabus] = useState<CourseId | null>('dit-diploma');
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  const getPublicShareUrl = (query = '') => {
    const base =
      typeof window !== 'undefined' && !window.location.hostname.startsWith('ais-dev-')
        ? window.location.origin
        : PUBLIC_ACADEMY_URL;
    return `${base}/${query}`;
  };

  const handleCopyShareLink = async (key: string, query = '') => {
    try {
      await navigator.clipboard.writeText(getPublicShareUrl(query));
      setCopiedLink(key);
      window.setTimeout(() => setCopiedLink(null), 2200);
    } catch {
      setCopiedLink(null);
    }
  };

  const scrollToEnroll = (courseId?: CourseId) => {
    if (courseId) {
      onSelectCourse(courseId);
    }
    const el = document.getElementById('enroll');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="top" className="divide-y divide-slate-200">
      {/* 1. HERO SECTION */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-sm font-medium text-blue-700">
                  Ali Khan Skills Academy · Vocational IT &amp; Security Training
                </p>
                <h1
                  className="font-display font-bold tracking-tight text-slate-900 text-balance leading-[1.08]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
                >
                  Practical IT and CCTV Training Built for Real Careers.
                </h1>
                <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                  Master industry-grade Diploma in Information Technology (DIT) workflows and IP/HD
                  CCTV surveillance installation through guided lab modules, verifiable diplomas,
                  and a dedicated online student portal.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <button
                  type="button"
                  onClick={() => scrollToEnroll()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Enroll in a Program</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#programs"
                  className="text-sm font-medium text-slate-700 hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  Explore Course Curriculum
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              <div className="h-48 lg:h-52 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <ResilientImage
                  src="/assets/aistudio/484917491_647040654595684_6027077531080969326_n_c37736a8.jpg"
                  alt="Ali Khan Institute and Skill Academy campus building exterior"
                  fallbackTitle="Ali Khan Institute & Skill Academy Campus"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="h-48 lg:h-52 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <ResilientImage
                  src="/assets/aistudio/483102467_642774135022336_409616743249879526_n_f920d97c.jpg"
                  alt="Ali Khan Institute and Skill Academy Admission Open wall showcasing DIT and CCTV courses"
                  fallbackTitle="Ali Khan Skills Academy — DIT & CCTV Admissions Open"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column structured metrics strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-10 pt-8 border-t border-slate-200">
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">02</p>
              <p className="text-sm font-medium text-slate-800 mt-1">Core Technical Tracks</p>
              <p className="text-xs text-slate-500 mt-0.5">DIT Diploma &amp; CCTV Engineering</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">12</p>
              <p className="text-sm font-medium text-slate-800 mt-1">Structured Lab Modules</p>
              <p className="text-xs text-slate-500 mt-0.5">Hardware, SQL, Subnetting &amp; PoE</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">100%</p>
              <p className="text-sm font-medium text-slate-800 mt-1">Verifiable Digital Diplomas</p>
              <p className="text-xs text-slate-500 mt-0.5">Public Serial ID Registry</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-bold text-slate-900 tabular-nums">3 Modes</p>
              <p className="text-sm font-medium text-slate-800 mt-1">Flexible Batch Schedules</p>
              <p className="text-xs text-slate-500 mt-0.5">Online Portal, Campus Lab &amp; Hybrid</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CORE PROGRAMS SECTION */}
      <section id="programs" className="bg-slate-50 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-medium text-blue-700">Academic Programs</p>
            <h2 className="font-display text-3xl font-bold text-slate-900 text-balance">
              Two Focused Programs Engineered for Immediate Field Competence
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every module pairs clear written theory with real-world troubleshooting tasks,
              interactive engineering calculators, and an evaluated final certification exam.
            </p>
          </div>

          <div className="space-y-10">
            {COURSE_LIST.map((course, idx) => {
              const isExpanded = expandedSyllabus === course.id;
              return (
                <article
                  key={course.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    <div className="lg:col-span-5 bg-slate-100">
                      <ResilientImage
                        src={course.imagePath}
                        alt={course.imageAlt}
                        fallbackTitle={course.title}
                        className="w-full h-64 lg:h-full object-cover"
                      />
                    </div>

                    <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between space-y-6">
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-blue-700">
                            0{idx + 1}. {course.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{course.durationLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{course.feeLabel}</span>
                        </div>

                        <h3 className="font-display text-2xl font-bold text-slate-900">
                          {course.title}
                        </h3>

                        <p className="text-sm text-slate-600 leading-relaxed">{course.overview}</p>

                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                          {course.outcomes.map((outcome) => (
                            <li
                              key={outcome}
                              className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                            >
                              <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                              <span>{outcome}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSyllabus(isExpanded ? null : course.id)
                          }
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-900"
                        >
                          <span>
                            {isExpanded ? 'Hide 6-Module Syllabus' : 'Inspect 6-Module Syllabus'}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => scrollToEnroll(course.id)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Apply for {course.shortTitle}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-slate-200 bg-slate-50 p-6 md:p-8">
                      <h4 className="font-display text-base font-semibold text-slate-900 mb-4">
                        {course.shortTitle} — Complete 6-Module Curriculum
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {course.modules.map((mod) => (
                          <div
                            key={mod.id}
                            className="bg-white border border-slate-200 rounded-lg p-4 space-y-1.5"
                          >
                            <div className="flex items-center justify-between text-xs text-slate-500">
                              <span className="font-mono font-semibold text-blue-700">
                                Module {mod.number}
                              </span>
                              <span className="tabular-nums">{mod.duration}</span>
                            </div>
                            <h5 className="text-sm font-semibold text-slate-900">{mod.title}</h5>
                            <p className="text-xs text-slate-600 leading-relaxed">{mod.summary}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. DIRECTOR & TRAINING METHODOLOGY */}
      <section className="bg-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="aspect-square max-w-md mx-auto rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <ResilientImage
                  src="/src/assets/images/instructor_ali_khan_1795790963002.jpg"
                  alt="Ali Khan, Director and Lead Technical Instructor at Ali Khan Skills Academy"
                  fallbackTitle="Ali Khan — Academy Director"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-3">
                <p className="text-sm font-medium text-blue-700">Academy Leadership</p>
                <h2 className="font-display text-3xl font-bold text-slate-900 text-balance">
                  Guided by Practical Field Engineering Standards
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Founded by senior IT systems engineer and security architect <strong>Ali Khan</strong>,
                  the academy bridges the gap between textbook theory and daily technician work in
                  corporate offices, ISPs, and commercial surveillance deployments.
                </p>
              </div>

              <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
                <div className="py-4">
                  <h3 className="text-sm font-semibold text-slate-900">
                    01. Hardware &amp; Software Bench Standards
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Learners practice T568B cabling, coaxial BNC crimping, NVR storage math, SQL
                    normalization, and IPv4 subnetting against commercial specifications.
                  </p>
                </div>
                <div className="py-4">
                  <h3 className="text-sm font-semibold text-slate-900">
                    02. Self-Paced &amp; Instructor-Led Continuity
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Every enrolled student receives instant portal access to track module completion,
                    run interactive calculators, and prepare for final evaluation.
                  </p>
                </div>
                <div className="py-4">
                  <h3 className="text-sm font-semibold text-slate-900">
                    03. Graduate Placement &amp; Employer Verification
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Graduates receive an unforgeable Serial ID certificate verifiable online by
                    domestic IT departments and overseas Gulf technical recruiters.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. INSTRUCTOR SECTION */}
      <section id="instructor" className="bg-slate-50 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 lg:order-1 space-y-6">
              <div className="space-y-3">
                <p className="text-sm font-medium text-blue-700">Instructor</p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 text-balance">
                  NISAR ULLAH
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                  <span>BS in Computer Science (AWKUM)</span>
                  <span aria-hidden="true">·</span>
                  <span>Visiting Lecturer at GPGC Timergara, Lower Dir</span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed max-w-2xl pt-1">
                  Bringing formal university computer science training and active college-level
                  teaching experience into practical classroom and lab instruction for students at
                  Ali Khan Skills Academy.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
                  <p className="text-xs font-medium text-blue-700">Academic Qualification</p>
                  <h3 className="text-base font-semibold text-slate-900">
                    BS in Computer Science
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Abdul Wali Khan University Mardan (AWKUM)
                  </p>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
                  <p className="text-xs font-medium text-blue-700">Current Appointment</p>
                  <h3 className="text-base font-semibold text-slate-900">
                    Visiting Lecturer
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    GPGC Timergara, Lower Dir
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 lg:order-2">
              <div className="aspect-square max-w-md mx-auto rounded-xl overflow-hidden border border-slate-200 bg-sky-500">
                <ResilientImage
                  src="/assets/aistudio/IMG_3989_imresizer-removebg-preview_04feb61a.jpg"
                  alt="Nisar Ullah, Instructor at Ali Khan Skills Academy — BS in Computer Science (AWKUM) and Visiting Lecturer at GPGC Timergara, Lower Dir"
                  fallbackTitle="Nisar Ullah — Instructor"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CERTIFICATION & VERIFICATION */}
      <section id="certification" className="bg-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-medium text-blue-700">Official Credentials</p>
            <h2 className="font-display text-3xl font-bold text-slate-900 text-balance">
              Industry-Recognized Certification &amp; Live Verification
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Students who finish all 6 curriculum modules and pass the final technical exam with
              80% or higher receive an official digital diploma registered in our public database.
            </p>
          </div>

          <CertificateCard certificate={SPECIMEN_CERTIFICATE} isPreview />

          <div id="verify" className="pt-4">
            <CertificateVerifier initialCertId={initialVerifyCertId} />
          </div>
        </div>
      </section>

      {/* 6. ADMISSIONS, STUDENT SHARING & ENROLLMENT FORM */}
      <section id="enroll" className="bg-slate-50 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-blue-700">Admissions Open · 2026 Cohort</p>
                <h2 className="font-display text-3xl font-bold text-slate-900 text-balance">
                  Reserve Your Seat in 2 Minutes
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Select either DIT or CCTV Engineering and submit your student details. Your
                  learning portal activates immediately upon submission.
                </p>
              </div>

              <div className="border-t border-slate-200 pt-5 space-y-4 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">Campus &amp; Online Support</p>
                  <p className="text-xs text-slate-600 mt-1">
                    Main Training Center: University Road, Peshawar · Online Portal Worldwide
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Admissions Desk Hours</p>
                  <p className="text-xs text-slate-600 mt-1 tabular-nums">
                    Monday – Saturday · 09:00 AM to 08:00 PM PKT
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Already Enrolled?</p>
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="text-xs font-medium text-blue-700 hover:underline mt-1"
                  >
                    Open Your Secure Student Dashboard →
                  </button>
                </div>
              </div>

              {/* Public Student Access / Share Links */}
              <div className="border border-slate-200 bg-white rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-slate-900">
                  <Share2 className="w-4 h-4 text-blue-700 shrink-0" />
                  <h3 className="text-sm font-semibold">Share With Other Students</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Anyone with the academy link can browse courses, verify diplomas, and enroll
                  with their own Google account.
                </p>
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void handleCopyShareLink('main')}
                    className="w-full inline-flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <span>
                      {copiedLink === 'main' ? 'Academy Portal Link Copied' : 'Copy Public Academy Link'}
                    </span>
                    {copiedLink === 'main' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                    )}
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => void handleCopyShareLink('dit', '?course=dit-diploma')}
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      {copiedLink === 'dit' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      <span>{copiedLink === 'dit' ? 'Copied' : 'DIT Link'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopyShareLink('cctv', '?course=cctv-technician')}
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      {copiedLink === 'cctv' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                      )}
                      <span>{copiedLink === 'cctv' ? 'Copied' : 'CCTV Link'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <EnrollmentForm
                user={user}
                selectedCourseId={selectedCourseId}
                onCourseChange={onSelectCourse}
                onSuccess={onOpenDashboard}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. FREQUENTLY ASKED QUESTIONS (Matches JSON-LD FAQPage) */}
      <section id="faq" className="bg-white py-16">
        <div className="max-w-4xl mx-auto px-6 space-y-8">
          <div className="space-y-2">
            <p className="text-sm font-medium text-blue-700">Student Admissions FAQ</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-slate-900">
              Common Questions About Enrollment &amp; Online Access
            </h2>
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 bg-slate-50 rounded-xl px-6">
            {ACADEMY_FAQS.map((item) => (
              <div key={item.q} className="py-5 space-y-1.5">
                <h3 className="text-sm font-semibold text-slate-900">{item.q}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. QUIET FOOTER */}
      <footer className="bg-slate-900 text-slate-300 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-base font-bold text-white">
              Ali Khan Skills Academy
            </p>
            <p className="text-xs text-slate-400 mt-1">
              © 2026 Ali Khan Skills Academy. All rights reserved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
            <a href="#programs" className="hover:text-white transition-colors">
              DIT &amp; CCTV Programs
            </a>
            <a href="#instructor" className="hover:text-white transition-colors">
              Instructor
            </a>
            <a href="#verify" className="hover:text-white transition-colors">
              Verify Certificate
            </a>
            <a href="#enroll" className="hover:text-white transition-colors">
              Admissions Form
            </a>
            <a href="#faq" className="hover:text-white transition-colors">
              FAQ
            </a>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="hover:text-white transition-colors"
            >
              Student Dashboard
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
