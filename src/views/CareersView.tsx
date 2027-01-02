import { getTurnstileToken, submitErrorMessage } from '@/lib/turnstile';
import { submitPublicForm } from '@/lib/publicForm';
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useModalDialog } from '../hooks/useModalDialog';
import { useContent } from '../hooks/useContent';
import { motion, AnimatePresence } from 'motion/react';
import { JobPosition } from '../types';
import { ApplicantExtrasFields, useApplicantExtras } from '../components/careers/ApplicantExtrasFields';
import { emailError, nameError, phoneError, textError } from '../lib/formValidation';
import { OPEN_POSITIONS } from '../data/companyData';
import { ENTERPRISES as ENTERPRISE_LIST } from '../data/enterprises';
import { fetchList, peekList } from '../lib/listCache';
import { jobIdFromPath, jobPath, type JobOpening } from '../lib/jobSeo';
import { JobView } from './JobView';
import {
  Briefcase,
  MapPin,
  Search,
  ArrowRight,
  CheckCircle2,
  Building,
  Users,
  Award,
  HeartPulse,
  GraduationCap,
  DollarSign,
  Plane,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Clock,
  UserCheck,
  FileText,
  Send,
  Star,
  Building2,
  ChevronRight,
  ShieldCheck,
  TrendingUp,
  Layers,
  Crown,
  Compass,
  Radio,
  Quote,
  Zap,
  Plus,
  X,
  MessageSquarePlus
} from 'lucide-react';

// Shared placeholder job for the cross-division talent-network application.
const GENERAL_APPLICATION: JobPosition = {
  id: 'general',
  title: 'General Application',
  division: 'All Enterprise Divisions',
  location: 'Multiple Locations',
  type: 'Full-Time / Contract',
  description: 'General talent network application for future openings across all divisions.',
  responsibilities: ['Proactive corporate collaboration', 'Cross-sector project execution'],
  requirements: ['Strong professional background', 'High initiative'],
};

// division = canonical enterprise slug (src/data/enterprises.js); it themes and routes the feedback email.
const EMPTY_FEEDBACK = { name: '', email: '', role: '', division: 'corporate', quote: '', rating: 5 };

const CAREERS_URL = '/api/careers.php';

/** A list column's items as text (api/lib/JobPages.php jobOpening() reads them the same way), or null when it is no list. */
const textList = (items: string[] | undefined): string[] | null => (Array.isArray(items) ? items.map(String) : null);

/** A live opening has a numeric id (and its own page); OPEN_POSITIONS fallbacks do not. */
const isLiveOpening = (job: JobPosition) => /^\d+$/.test(String(job.id));

const toJobPosition = (j: any) => ({
  id: String(j.id),
  title: j.title,
  // Division = the hiring enterprise, so the filter pills match the enterprises.
  division: ENTERPRISE_LIST.find((e) => e.slug === j.enterprise_slug)?.name || 'Alpha Premier Group',
  enterprise_slug: ENTERPRISE_LIST.some((e) => e.slug === j.enterprise_slug) ? j.enterprise_slug : 'corporate',
  require_photo: Number(j.require_photo) || 0,
  ask_portfolio: Number(j.ask_portfolio) || 0,
  salary: typeof j.salary === 'string' ? j.salary.trim() : '',
  location: j.location || 'Ortigas Center, Pasig City',
  type: j.type || 'Full-time',
  experience: j.experience || j.tag || '1-3 Years Experience',
  description: j.description || '',
  responsibilities: textList(j.responsibilities) ?? [
    'Execute strategic deliverables and align with executive objectives.',
    'Collaborate cross-functionally across Alpha Premier enterprises.',
    'Maintain high standards of client advisory and documentation.'
  ],
  requirements: textList(j.requirements) ?? [
    'Demonstrated track record of performance in the domain.',
    'Excellent English written and verbal communication skills.',
    'Strong organizational capabilities and high ethical standards.'
  ],
  perks: Array.isArray(j.perks) ? j.perks : [
    'Comprehensive HMO from Day 1',
    'Performance-based merit bonuses & profit share',
    'Direct executive mentorship & leadership track'
  ],
  postedDate: j.created_at ? new Date(j.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Recent',
  created_at: String(j.created_at ?? ''),
});

export const CareersView: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  // Live openings (kept for the session, src/lib/listCache); OPEN_POSITIONS only when the request
  // fails (an empty list stays empty).
  const [positionsList, setPositionsList] = useState<JobOpening[]>(() => peekList(CAREERS_URL)?.map(toJobPosition) ?? []);
  const [positionsLoaded, setPositionsLoaded] = useState(() => peekList(CAREERS_URL) !== undefined);
  const [selectedJobForForm, setSelectedJobForForm] = useState<JobPosition | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [candidateForm, setCandidateForm] = useState({ fullName: '', email: '', phone: '', coverNote: '' });
  const [resumeFileName, setResumeFileName] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const formStartedAt = React.useRef(Date.now());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('ALL');
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);

  useEffect(() => {
    if (positionsLoaded) return; // already loaded this session (initial state)
    fetchList(CAREERS_URL)
      .then((rows) => setPositionsList(rows.map(toJobPosition)))
      .catch(() => setPositionsList(OPEN_POSITIONS))
      .finally(() => setPositionsLoaded(true));
  }, [positionsLoaded]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const jobId = params.get('job');
    const isApplyPath = location.pathname.includes('/apply');

    if (jobId) {
      const found = positionsList.find(j => j.id === jobId) || OPEN_POSITIONS.find(j => j.id === jobId);
      if (found) {
        setSelectedJobForForm(found);
      } else if (jobId === 'general') {
        setSelectedJobForForm(GENERAL_APPLICATION);
      }
    } else if (isApplyPath && !selectedJobForForm) {
      setSelectedJobForForm(GENERAL_APPLICATION);
    } else if (!isApplyPath) {
      // Back/Forward to /careers must leave the application form.
      setSelectedJobForForm(null);
      setFormSubmitted(false);
    }
  }, [location.pathname, location.search, positionsList]);

  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  // Feedback Modal state
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const feedbackDialogRef = useModalDialog<HTMLDivElement>(isFeedbackModalOpen, () => setIsFeedbackModalOpen(false));
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [feedbackSending, setFeedbackSending] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');
  const feedbackStartedAt = useRef(0);
  useEffect(() => {
    if (isFeedbackModalOpen) feedbackStartedAt.current = Date.now();
  }, [isFeedbackModalOpen]);
  const [newFeedback, setNewFeedback] = useState({ ...EMPTY_FEEDBACK });

  // Admin-editable copy: content page 'careers' (src/data/contentSchema.js); defaults = original copy.
  const { content: copy } = useContent('careers');
  const testimonialsList = (copy.testimonials as { quote?: string; name?: string; role?: string; division?: string; avatar?: string }[])
    .map((t, i) => ({ ...t, id: `test-${i + 1}` }));

  // Feedback goes to the team inbox (api/inquire.php form=feedback); it is not published on the page.
  const handleAddFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = ([
      ['feedback-name', nameError(newFeedback.name)],
      ['feedback-email', emailError(newFeedback.email)],
      ['feedback-role', textError(newFeedback.role, { label: 'Role', required: true, max: 100 })],
      ['feedback-testimonial', textError(newFeedback.quote, { label: 'Feedback', required: true, max: 5000 })],
    ] as const).find(([, error]) => error !== null);
    if (problem) {
      setFeedbackError(problem[1] ?? '');
      document.getElementById(problem[0])?.focus();
      return;
    }
    setFeedbackSending(true);
    setFeedbackError('');
    try {
      await submitPublicForm({
        form: 'feedback',
        enterprise: newFeedback.division,
        name: newFeedback.name.trim(),
        email: newFeedback.email.trim(),
        role: newFeedback.role.trim(),
        division: ENTERPRISE_LIST.find((ent) => ent.slug === newFeedback.division)?.name ?? newFeedback.division,
        rating: `${newFeedback.rating} / 5`,
        message: newFeedback.quote.trim(),
      }, feedbackStartedAt.current);
      setNewFeedback({ ...EMPTY_FEEDBACK });
      setFeedbackSubmitted(true);
      setTimeout(() => {
        setFeedbackSubmitted(false);
        setIsFeedbackModalOpen(false);
      }, 2500);
    } catch (err) {
      setFeedbackError(err instanceof Error ? err.message : 'Submission failed. Please try again.');
    } finally {
      setFeedbackSending(false);
    }
  };

  // One pill per enterprise that currently has openings, in the canonical enterprise order.
  const divisions = ['ALL', ...ENTERPRISE_LIST
    .map((e) => e.name)
    .filter((name) => positionsList.some((job) => job.division === name))];

  const filteredJobs = positionsList.filter((job) => {
    const matchesDiv = selectedDivision === 'ALL' || (job.division || '').toLowerCase() === selectedDivision.toLowerCase();
    const matchesSearch =
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDiv && matchesSearch;
  });

  const toggleExpandJob = (id: string | number) => {
    const strId = String(id);
    setExpandedJobId(expandedJobId === strId ? null : strId);
  };

  const scrollToOpenings = () => {
    const element = document.getElementById('open-positions');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToCulture = () => {
    const element = document.getElementById('why-join-us');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Why Join Us Pillars Data
  const WHY_ICONS = [Building, DollarSign, Award, Users];
  const whyJoinUsPillars = (copy.perks as { title?: string; tagline?: string; description?: string }[])
    .map((item, i) => ({ ...item, id: `why-${i + 1}`, icon: WHY_ICONS[i % WHY_ICONS.length] }));

  // Our Core Operating Pillars Data
  const PILLAR_ICONS = [ShieldCheck, TrendingUp, Layers, Users, Sparkles, Building2];
  const corePillars = (copy.culture_pillars as { title?: string; tagline?: string; description?: string }[])
    .map((item, i) => ({ ...item, id: `pillar-${i + 1}`, icon: PILLAR_ICONS[i % PILLAR_ICONS.length] }));


  const [submitting, setSubmitting] = useState(false);
  const [appTicket, setAppTicket] = useState('');
  const formJob = selectedJobForForm && selectedJobForForm.id !== 'general'
    ? (positionsList.find(j => String(j.id) === String(selectedJobForForm.id)) || selectedJobForForm)
    : null;
  const extras = useApplicantExtras(formJob);

  const candidateFieldError = (field: string, value: string): string | null => {
    if (field === 'fullName') return nameError(value);
    if (field === 'email') return emailError(value);
    if (field === 'phone') return phoneError(value);
    if (field === 'coverNote') return textError(value, { label: 'Cover note', max: 5000 });
    return null;
  };
  const updateCandidate = (field: 'fullName' | 'email' | 'phone' | 'coverNote', value: string) => {
    setCandidateForm((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        const problem = candidateFieldError(field, value);
        if (problem) next[field] = problem;
        else delete next[field];
        return next;
      });
    }
  };

  const handleCandidateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    for (const field of ['fullName', 'email', 'phone', 'coverNote'] as const) {
      const problem = candidateFieldError(field, candidateForm[field]);
      if (problem) errs[field] = problem;
    }
    if (!resumeFileName) errs.resume = 'Please attach your Resume / CV file';
    const extrasProblem = extras.validate();
    if (Object.keys(errs).length > 0 || extrasProblem) {
      setFormErrors(errs);
      const firstField = { fullName: 'career-full-name', email: 'career-email', phone: 'career-phone', resume: 'career-resume-browse', coverNote: 'career-cover-note' }[Object.keys(errs)[0]];
      if (firstField) document.getElementById(firstField)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const isGeneral = selectedJobForForm?.id === 'general';
      const targetJob = isGeneral ? null : (positionsList.find(j => String(j.id) === String(selectedJobForForm?.id)) || OPEN_POSITIONS.find(j => String(j.id) === String(selectedJobForForm?.id)) || selectedJobForForm);

      const formData = new FormData();
      formData.append('fullName', candidateForm.fullName.trim());
      formData.append('email', candidateForm.email.trim());
      formData.append('phone', candidateForm.phone.trim());
      formData.append('coverLetter', candidateForm.coverNote.trim());
      formData.append('jobTitle', targetJob ? targetJob.title : 'General Application');
      // Canonical slug for live openings; fallback/general applications resolve server-side.
      formData.append('enterprise', targetJob ? (targetJob.enterprise_slug || targetJob.division || 'corporate') : 'corporate');
      formData.append('website', '');
      formData.append('form_started_at', String(formStartedAt.current));
      formData.append('turnstile_token', await getTurnstileToken());
      if (targetJob && targetJob.id && targetJob.id !== 'general' && !isNaN(Number(targetJob.id))) {
        formData.append('jobId', String(targetJob.id));
      }

      if (fileInputRef.current?.files?.[0]) {
        formData.append('resume', fileInputRef.current.files[0]);
      }
      extras.append(formData);

      const res = await fetch('/api/applicants.php', {
        method: 'POST',
        body: formData,
      });
      const result = await res.json().catch(() => ({}));
      if (res.ok && result.success !== false) {
        setAppTicket(result.ticket || `APG-APP-${Date.now().toString().slice(-8)}`);
        setFormSubmitted(true);
      } else {
        setFormErrors({ submit: result.error || 'Failed to submit application. Please try again.' });
      }
    } catch (err) {
      setFormErrors({ submit: submitErrorMessage(err, 'Network error. Please check your connection and retry.') });
    } finally {
      setSubmitting(false);
    }
  };

  // An opening's own page, /careers/39-marketing-intern. setPositionsList(OPEN_POSITIONS) marks a failed load.
  const jobId = jobIdFromPath(location.pathname);
  if (jobId) {
    return <JobView jobId={jobId} positions={positionsList} loaded={positionsLoaded} failed={positionsList === OPEN_POSITIONS} />;
  }

  if (selectedJobForForm) {
    const isGeneral = selectedJobForForm.id === 'general';
    const currentJob = isGeneral ? null : (positionsList.find(j => String(j.id) === String(selectedJobForForm.id)) || OPEN_POSITIONS.find(j => String(j.id) === String(selectedJobForForm.id)) || selectedJobForForm);

    return (
      <div className="pt-24 pb-20 min-h-screen bg-[#0A0803] text-neutral-100 font-sans relative overflow-x-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#D4AF37]/5 rounded-full blur-[140px] pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 mb-12 text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] font-mono text-xs tracking-[0.25em] uppercase mb-4 shadow-sm">
            ALPHA PREMIER GROUP CAREERS
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
            Job <span className="text-[#D4AF37]">Application Portal</span>
          </h1>
          <p className="text-neutral-400 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Please select your target position and fill out candidate details to submit your application to our corporate talent acquisition team.
          </p>
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-b from-[#110E07] to-[#0A0803] border border-[#D4AF37]/30 rounded-3xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#D4AF37]/20">
              
              {/* Left Column: Position Selector & Role Summary */}
              <div className="lg:col-span-5 p-5 sm:p-8 lg:p-10 flex flex-col justify-between bg-black/40 space-y-8">
                <div className="space-y-6">
                  <div>
                    <label htmlFor="career-position" className="block text-xs font-black tracking-[0.25em] text-[#D4AF37] uppercase mb-2">
                      APPLYING FOR POSITION:
                    </label>
                    <div className="relative">
                      <select
                        id="career-position"
                        name="jobTitle"
                        value={selectedJobForForm.id}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormSubmitted(false);
                          setFormErrors({});
                          if (val === 'general') {
                            setSelectedJobForForm(GENERAL_APPLICATION);
                          } else {
                            const found = positionsList.find(j => String(j.id) === String(val)) || OPEN_POSITIONS.find(j => String(j.id) === String(val));
                            if (found) setSelectedJobForForm(found);
                          }
                        }}
                        className="w-full bg-[#161208] border-2 border-[#D4AF37]/40 focus:border-[#D4AF37] text-[#D4AF37] font-bold text-sm rounded-2xl px-4 py-3.5 outline-none transition-all cursor-pointer shadow-sm appearance-none pr-10"
                      >
                        <option value="general" className="bg-[#0A0803] text-white">General Application (All Enterprise Divisions)</option>
                        {positionsList.map((j) => (
                          <option key={j.id} value={j.id} className="bg-[#0A0803] text-white">
                            {j.title} — {j.division} ({j.type})
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none w-4 h-4 text-[#D4AF37]" />
                    </div>
                  </div>

                  {currentJob ? (
                    <>
                      <div className="pt-2 border-t border-[#D4AF37]/15">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="whitespace-nowrap text-xs font-bold text-[#D4AF37] uppercase tracking-wider bg-[#D4AF37]/10 px-3 py-1 rounded-full border border-[#D4AF37]/30">
                            {currentJob.division}
                          </span>
                          <span className="text-xs text-neutral-400 font-semibold">
                            📍 {currentJob.location}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">{currentJob.title}</h3>
                        <p className="text-neutral-300 text-sm leading-relaxed">{currentJob.description}</p>
                      </div>

                      {currentJob.responsibilities && currentJob.responsibilities.length > 0 && (
                        <div>
                          <p className="text-xs font-black tracking-[0.25em] text-[#D4AF37]/90 uppercase mb-3">
                            KEY RESPONSIBILITIES:
                          </p>
                          <ul className="space-y-2.5">
                            {currentJob.responsibilities.map((resp, i) => (
                              <li key={i} className="flex items-start gap-2.5 text-xs text-neutral-300">
                                <span className="w-4 h-4 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#D4AF37] flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">✓</span>
                                <span>{resp}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {currentJob.requirements && currentJob.requirements.length > 0 && (
                        <div>
                          <p className="text-xs font-black tracking-[0.25em] text-[#D4AF37]/90 uppercase mb-3">
                            ROLE REQUIREMENTS:
                          </p>
                          <ul className="space-y-2.5">
                            {currentJob.requirements.map((req, i) => (
                              <li key={i} className="flex items-start gap-2.5 text-xs text-neutral-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] shrink-0 mt-1.5" />
                                <span>{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="pt-2 border-t border-[#D4AF37]/15 space-y-3">
                      <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider bg-[#D4AF37]/10 px-3 py-1 rounded-full border border-[#D4AF37]/30">
                        General Talent Pool
                      </span>
                      <h3 className="text-xl font-bold text-white">General Corporate Application</h3>
                      <p className="text-neutral-300 text-sm leading-relaxed">
                        Submit your resume to our corporate talent acquisition pool. We continuously evaluate applicants for leadership and operational roles across all enterprise units.
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-6">
                  <button
                    type="button"
                    onClick={() => { setSelectedJobForForm(null); setFormSubmitted(false); navigate('/careers'); }}
                    className="w-full inline-flex items-center justify-center gap-2 border border-[#D4AF37]/50 text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black font-extrabold text-xs tracking-[0.2em] uppercase rounded-full px-6 py-3.5 transition-all duration-300 cursor-pointer shadow-md"
                  >
                    ← BACK TO CAREERS CATALOG
                  </button>
                </div>
              </div>

              {/* Right Column: Candidate Details Form */}
              <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10">
                {formSubmitted ? (
                  <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center space-y-6">
                    <div className="w-16 h-16 rounded-full bg-[#D4AF37] text-neutral-950 flex items-center justify-center font-bold text-2xl shadow-[0_0_30px_rgba(212,175,55,0.4)]">
                      ✓
                    </div>
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-white uppercase tracking-wide mb-2">Application Received!</h2>
                      <p className="text-neutral-300 text-sm max-w-md mx-auto leading-relaxed">
                        Thank you, <strong className="text-[#D4AF37]">{candidateForm.fullName}</strong>. Your resume for <strong className="text-white">{currentJob ? currentJob.title : 'General Application'}</strong> has been submitted to our corporate recruitment board.
                      </p>
                    </div>
                    <div className="p-3.5 bg-[#161208] border border-[#D4AF37]/30 rounded-xl text-xs font-mono text-[#D4AF37]">
                      APPLICATION REF: <span className="text-white font-bold">{appTicket || `APG-APP-${Date.now().toString().slice(-8)}`}</span>
                    </div>
                    <div className="pt-4 flex flex-wrap gap-3 justify-center">
                      <button
                        onClick={() => { setFormSubmitted(false); setCandidateForm({ fullName: '', email: '', phone: '', coverNote: '' }); setResumeFileName(''); }}
                        className="px-6 py-3 border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black font-extrabold text-xs tracking-wider uppercase rounded-full transition-all cursor-pointer"
                      >
                        Submit Another Application
                      </button>
                      <button
                        onClick={() => { setSelectedJobForForm(null); setFormSubmitted(false); navigate('/careers'); }}
                        className="px-6 py-3 bg-[#D4AF37] text-black font-extrabold text-xs tracking-wider uppercase rounded-full transition-all hover:bg-[#FFF3D1] cursor-pointer"
                      >
                        Back to Careers Catalog
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-extrabold text-white mb-1">Candidate Details</h2>
                      <p className="text-neutral-400 text-xs sm:text-sm">Please fill out your contact information and attach your resume below.</p>
                    </div>

                    <form noValidate onSubmit={handleCandidateSubmit} className="space-y-5">
                      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: 'none' }} />
                      <div>
                        <label htmlFor="career-full-name" className="block text-xs font-black tracking-[0.2em] text-[#D4AF37] uppercase mb-1.5">
                          FULL NAME *
                        </label>
                        <input
                          type="text"
                          id="career-full-name"
                          aria-invalid={!!formErrors.fullName}
                          aria-describedby={formErrors.fullName ? 'career-full-name-error' : undefined}
                          name="fullName"
                          maxLength={150}
                          value={candidateForm.fullName}
                          required
                          autoComplete="name"
                          onChange={(e) => updateCandidate('fullName', e.target.value)}
                          placeholder="Juan dela Cruz"
                          className="w-full bg-[#161208] border border-[#D4AF37]/30 text-white placeholder-neutral-400 text-sm px-4 py-3 rounded-xl focus:outline-none focus:border-[#D4AF37] transition-all"
                        />
                        {formErrors.fullName && <p id="career-full-name-error" className="text-red-400 text-xs mt-1">{formErrors.fullName}</p>}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <label htmlFor="career-email" className="block text-xs font-black tracking-[0.2em] text-[#D4AF37] uppercase mb-1.5">
                            EMAIL ADDRESS *
                          </label>
                          <input
                            type="email"
                            id="career-email"
                          aria-invalid={!!formErrors.email}
                          aria-describedby={formErrors.email ? 'career-email-error' : undefined}
                            name="email"
                            maxLength={254}
                            value={candidateForm.email}
                            required
                            autoComplete="email"
                            onChange={(e) => updateCandidate('email', e.target.value)}
                            placeholder="juan@example.com"
                            className="w-full bg-[#161208] border border-[#D4AF37]/30 text-white placeholder-neutral-400 text-sm px-4 py-3 rounded-xl focus:outline-none focus:border-[#D4AF37] transition-all"
                          />
                          {formErrors.email && <p id="career-email-error" className="text-red-400 text-xs mt-1">{formErrors.email}</p>}
                        </div>

                        <div>
                          <label htmlFor="career-phone" className="block text-xs font-black tracking-[0.2em] text-[#D4AF37] uppercase mb-1.5">
                            MOBILE NUMBER *
                          </label>
                          <input
                            type="tel"
                            id="career-phone"
                          aria-invalid={!!formErrors.phone}
                          aria-describedby={formErrors.phone ? 'career-phone-error' : undefined}
                            name="phone"
                            value={candidateForm.phone}
                            required
                            inputMode="tel"
                            autoComplete="tel"
                            maxLength={30}
                            onChange={(e) => updateCandidate('phone', e.target.value)}
                            placeholder="+63 9XX XXX XXXX"
                            className="w-full bg-[#161208] border border-[#D4AF37]/30 text-white placeholder-neutral-400 text-sm px-4 py-3 rounded-xl focus:outline-none focus:border-[#D4AF37] transition-all"
                          />
                          {formErrors.phone && <p id="career-phone-error" className="text-red-400 text-xs mt-1">{formErrors.phone}</p>}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="career-resume" className="block text-xs font-black tracking-[0.2em] text-[#D4AF37] uppercase mb-1.5">
                          ATTACH RESUME (PDF / DOC) *
                        </label>
                        <input
                          type="file"
                          id="career-resume"
                          name="resume"
                          ref={fileInputRef}
                          accept=".pdf,.doc,.docx"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) setResumeFileName(f.name);
                          }}
                          className="hidden"
                        />
                        <div className="flex items-center gap-3 bg-[#161208] border border-[#D4AF37]/30 rounded-xl p-2.5">
                          <button
                            type="button"
                            id="career-resume-browse"
                            onClick={() => fileInputRef.current?.click()}
                            aria-describedby={formErrors.resume ? 'career-resume-error' : undefined}
                            className="bg-[#D4AF37] hover:bg-[#FFF3D1] text-[#0A0803] font-extrabold text-xs tracking-wider uppercase px-5 py-3 rounded-lg transition-colors cursor-pointer shrink-0"
                          >
                            ⬆ BROWSE
                          </button>
                          <span className="text-xs text-neutral-300 truncate flex-1">
                            {resumeFileName || "No file selected"}
                          </span>
                        </div>
                        {formErrors.resume && <p id="career-resume-error" className="text-red-400 text-xs mt-1">{formErrors.resume}</p>}
                      </div>

                      <ApplicantExtrasFields
                        extras={extras}
                        labelClassName="block text-xs font-black tracking-[0.2em] text-[#D4AF37] uppercase mb-1.5"
                        inputClassName="w-full bg-[#161208] border border-[#D4AF37]/30 text-white placeholder-neutral-400 text-sm px-4 py-3 rounded-xl focus:outline-none focus:border-[#D4AF37] transition-all file:mr-3 file:rounded-lg file:border-0 file:bg-[#D4AF37] file:px-4 file:py-2 file:text-xs file:font-extrabold file:uppercase file:text-[#0A0803]"
                        hintClassName="text-neutral-400 text-xs mt-1"
                        errorClassName="text-red-400 text-xs mt-1"
                      />

                      <div>
                        <label htmlFor="career-cover-note" className="block text-xs font-black tracking-[0.2em] text-[#D4AF37] uppercase mb-1.5">
                          CAREER SUMMARY / COVER NOTE
                        </label>
                        <textarea
                          id="career-cover-note"
                          name="coverLetter"
                          rows={4}
                          maxLength={5000}
                          aria-invalid={!!formErrors.coverNote}
                          aria-describedby={formErrors.coverNote ? 'career-cover-note-error' : undefined}
                          value={candidateForm.coverNote}
                          onChange={(e) => updateCandidate('coverNote', e.target.value)}
                          placeholder="Briefly introduce yourself, your key accomplishments, and your career goals..."
                          className="w-full bg-[#161208] border border-[#D4AF37]/30 text-white placeholder-neutral-400 text-sm px-4 py-3 rounded-xl focus:outline-none focus:border-[#D4AF37] transition-all"
                        />
                        {formErrors.coverNote && <p id="career-cover-note-error" className="text-red-400 text-xs mt-1">{formErrors.coverNote}</p>}
                      </div>

                      {formErrors.submit && (
                        <div role="alert" className="p-3 bg-red-950/60 border border-red-500/50 rounded-xl text-red-300 text-xs font-semibold">
                          {formErrors.submit}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-[#D4AF37] hover:bg-[#FFF3D1] disabled:opacity-50 text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-full py-4 shadow-[0_8px_25px_rgba(212,175,55,0.35)] hover:shadow-[0_12px_30px_rgba(212,175,55,0.5)] transition-all cursor-pointer mt-2"
                      >
                        {submitting ? 'SUBMITTING...' : 'SUBMIT APPLICATION'}
                      </button>
                    </form>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="offscreen-sections bg-transparent text-neutral-100 font-sans min-h-screen pb-24">
      
      {/* 1. HERO BANNER & VALUE PROPOSITION */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 text-center overflow-hidden border-b border-[#D4AF37]/30 bg-[#120E05]/85">
        <div className="max-w-5xl mx-auto space-y-6 relative z-10 flex flex-col items-center">
          
          {/* Radial Gold Backdrop Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(212,175,55,0.22)_0%,_transparent_75%)] pointer-events-none" />

          {/* Rotated Gold Diamond Emblem with Crown */}
          <div className="relative w-12 h-12 rotate-45 bg-[#1C1508] border-2 border-[#D4AF37] shadow-[0_0_25px_rgba(212,175,55,0.4)] flex items-center justify-center z-10">
            <Crown className="w-6 h-6 -rotate-45 text-[#D4AF37] drop-shadow-[0_0_8px_#D4AF37]" />
          </div>

          {/* Filigree Line Dividers with Star Diamond Nodes */}
          <div className="flex items-center justify-center w-full max-w-xl gap-3 z-10">
            <span className="flex-1 h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-[#D4AF37]" />
            <div className="inline-flex items-center gap-2 px-4 py-1 bg-[#1A1408] border border-[#D4AF37] rounded-full text-xs font-mono font-bold tracking-[0.25em] text-[#FFF3D1] uppercase shadow-[0_0_15px_rgba(212,175,55,0.25)]">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>BUILD YOUR LEGACY WITH US</span>
            </div>
            <span className="flex-1 h-[1px] bg-gradient-to-l from-transparent via-[#D4AF37]/70 to-[#D4AF37]" />
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white uppercase leading-tight z-10">
            {copy.hero_title_a as string} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFF3D1] via-[#D4AF37] to-[#AA7C11] drop-shadow-[0_0_25px_rgba(212,175,55,0.4)]">
              {copy.hero_title_b as string}
            </span>
          </h1>

          <p className="text-sm md:text-base text-neutral-300 max-w-3xl mx-auto leading-relaxed font-normal">
            {copy.hero_text as string}
          </p>

          {/* Action CTAs */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={scrollToOpenings}
              className="px-6 py-3.5 bg-[#D4AF37] hover:bg-[#FFF3D1] text-neutral-950 font-extrabold text-xs tracking-widest uppercase flex items-center gap-2.5 transition-all shadow-lg rounded-xl transform hover:-translate-y-0.5 cursor-pointer"
            >
              <Briefcase className="w-4 h-4" />
              <span>EXPLORE OPEN POSITIONS</span>
            </button>

            <button
              onClick={scrollToCulture}
              className="px-6 py-3.5 bg-black/60 hover:bg-black border border-[#D4AF37]/50 text-white font-extrabold text-xs tracking-widest uppercase flex items-center gap-2 transition-all rounded-xl hover:border-[#D4AF37] cursor-pointer"
            >
              <span>WHY JOIN US</span>
              <ChevronRight className="w-4 h-4 text-[#D4AF37]" />
            </button>
          </div>

        </div>
      </section>

      {/* 2. WHY BUILD YOUR CAREER HERE (ANIMATED CENTERED HOVER CARDS) */}
      <section id="why-join-us" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-12">
        
        {/* Section Header 1: Crown Heraldic Diamond Crest & Filigree Wing Bars */}
        <div className="relative flex flex-col items-center text-center space-y-4 max-w-4xl mx-auto py-2">
          {/* Ambient Radial Background Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(212,175,55,0.2)_0%,_transparent_70%)] pointer-events-none" />

          {/* Central Rotated Gold Diamond Emblem with Crown Icon */}
          <div className="relative w-12 h-12 rotate-45 bg-[#1C1508] border-2 border-[#D4AF37] shadow-[0_0_25px_rgba(212,175,55,0.4)] flex items-center justify-center z-10">
            <Crown className="w-6 h-6 -rotate-45 text-[#D4AF37] drop-shadow-[0_0_8px_#D4AF37]" />
          </div>

          {/* Filigree Wing Line Dividers & Star Accents */}
          <div className="flex items-center justify-center w-full max-w-xl gap-3 z-10">
            <span className="flex-1 h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37]/60 to-[#D4AF37]" />
            <span className="text-[#D4AF37] text-xs">✦</span>
            <div className="inline-flex items-center gap-2 px-4 py-1 bg-[#1A1408] border border-[#D4AF37] rounded-full text-xs font-mono font-bold tracking-[0.25em] text-[#FFF3D1] uppercase shadow-[0_0_15px_rgba(212,175,55,0.25)]">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] animate-pulse" />
              <span>01 // CAREER ADVANTAGE</span>
            </div>
            <span className="text-[#D4AF37] text-xs">✦</span>
            <span className="flex-1 h-[1px] bg-gradient-to-l from-transparent via-[#D4AF37]/60 to-[#D4AF37]" />
          </div>

          {/* Main Title */}
          <h2 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-wider leading-tight z-10">
            Why Build Your Career At{' '}
            <span className="bg-gradient-to-r from-[#FFF3D1] via-[#D4AF37] to-[#AA7C11] bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(212,175,55,0.4)]">
              Alpha Premier
            </span>
            ?
          </h2>
        </div>

        {/* 4 Clean Centered Cards: Title/Icon centered, moves up smoothly on hover to reveal text */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {whyJoinUsPillars.map((item) => {
            const IconComp = item.icon;
            const isHovered = hoveredCard === item.id;

            return (
              <motion.div
                key={item.id}
                onMouseEnter={() => setHoveredCard(item.id)}
                onMouseLeave={() => setHoveredCard(null)}
                onClick={() => setHoveredCard(hoveredCard === item.id ? null : item.id)}
                whileHover={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                className={`relative bg-[#120E05]/90 border transition-[border-color,box-shadow] duration-300 p-6 rounded-2xl cursor-pointer overflow-hidden flex flex-col items-center justify-center min-h-[240px] md:min-h-[320px] text-center shadow-xl ${
                  isHovered
                    ? 'border-[#D4AF37] shadow-[0_0_30px_rgba(212,175,55,0.25)] bg-gradient-to-b from-[#1C1508] via-[#120E05] to-[#0A0803]'
                    : 'border-[#D4AF37]/30 hover:border-[#D4AF37]/70'
                }`}
              >
                {/* Gold Sliding Vertical Accent Bar on Left Edge */}
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: isHovered ? 1 : 0 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-[#FFF3D1] via-[#D4AF37] to-[#AA7C11] rounded-l-2xl origin-top shadow-[0_0_15px_#D4AF37]"
                />

                {/* Gold Shimmer Light Sweep Effect */}
                <motion.div
                  initial={{ x: '-120%' }}
                  animate={{ x: isHovered ? '250%' : '-120%' }}
                  transition={{ duration: 0.65, ease: 'easeInOut' }}
                  className="absolute top-0 bottom-0 w-28 bg-gradient-to-r from-transparent via-[#D4AF37]/25 to-transparent -skew-x-12 pointer-events-none"
                />

                {/* Centered Header Block: Icon & Title - pushed up by the revealed text below it */}
                <motion.div
                  layout="position"
                  // Only this card's hover moves it: other cards' hover renders skip the layout measurement.
                  layoutDependency={isHovered}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  className="flex flex-col items-center justify-center space-y-2 z-10 w-full"
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all duration-300 ${
                      isHovered
                        ? 'bg-[#D4AF37] text-neutral-950 border-[#FFF3D1] shadow-lg scale-105'
                        : 'bg-[#D4AF37]/15 border-[#D4AF37]/40 text-[#D4AF37]'
                    }`}
                  >
                    <IconComp className="w-5 h-5" />
                  </div>

                  <h3
                    className={`text-xs sm:text-sm font-extrabold transition-colors duration-200 uppercase tracking-wide px-2 leading-tight ${
                      isHovered ? 'text-[#D4AF37]' : 'text-white'
                    }`}
                  >
                    {item.title}
                  </h3>
                </motion.div>

                {/* Subtitle Tagline & Description - in flow, so it never overlaps the title at any width */}
                <AnimatePresence initial={false}>
                  {isHovered && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.28, ease: 'easeOut' }}
                      className="z-10 w-full overflow-hidden flex flex-col items-center space-y-1.5 pt-3 text-center"
                    >
                      <motion.span
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25, delay: 0.05 }}
                        className="text-xs font-bold text-[#D4AF37] bg-[#D4AF37]/15 border border-[#D4AF37]/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider inline-block"
                      >
                        {item.tagline}
                      </motion.span>

                      <p className="text-sm text-neutral-200 leading-relaxed font-normal px-1">
                        {item.description}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

      </section>

      {/* 3. EMPLOYEE TESTIMONIALS / LIFE AT THE COMPANY */}
      <section className="bg-black/60 border-y border-[#D4AF37]/20 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          
          {/* Section Header 3: Golden Quote Emblem & Dual Star Crown Seal */}
          <div className="relative flex flex-col items-center text-center space-y-4 max-w-4xl mx-auto py-4">
            {/* Ambient Radial Background Glow */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(212,175,55,0.18)_0%,_transparent_70%)] pointer-events-none" />

            {/* Circular Double Ring Seal with Quote Icon */}
            <div className="relative w-12 h-12 rounded-full border-2 border-[#D4AF37] p-1 bg-[#1A1408] shadow-[0_0_25px_rgba(212,175,55,0.35)] flex items-center justify-center z-10">
              <div className="w-full h-full rounded-full border border-[#D4AF37]/50 flex items-center justify-center bg-gradient-to-b from-[#2A1F0D] to-[#120E05]">
                <Quote className="w-5 h-5 text-[#D4AF37] fill-[#D4AF37]/20" />
              </div>
            </div>

            {/* Arched Star Crown Array & Monospace Label */}
            <div className="flex items-center gap-3 z-10">
              <span className="text-xs text-[#D4AF37]">•••</span>
              <div className="inline-flex items-center gap-2 px-4 py-1 bg-[#120E05] border border-[#D4AF37]/80 rounded-full shadow-[0_0_15px_rgba(212,175,55,0.2)]">
                <div className="flex gap-0.5 text-[#D4AF37]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-[#D4AF37]" />
                  ))}
                </div>
                <span className="text-xs font-mono font-bold tracking-[0.25em] text-[#FFF3D1] uppercase">
                  02 // VOICES OF OUR PEOPLE
                </span>
              </div>
              <span className="text-xs text-[#D4AF37]">•••</span>
            </div>

            {/* Main Title */}
            <h2 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-wider leading-tight z-10">
              Life At{' '}
              <span className="bg-gradient-to-r from-[#FFF3D1] via-[#D4AF37] to-[#AA7C11] bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(212,175,55,0.4)]">
                Alpha Premier
              </span>
            </h2>

            {/* Add Feedback Action Button */}
            <div className="pt-2 z-10">
              <button
                onClick={() => setIsFeedbackModalOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-[#D4AF37] via-[#FFF3D1] to-[#AA7C11] text-neutral-950 font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:shadow-[0_0_30px_rgba(212,175,55,0.7)] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-neutral-950 stroke-[3]" />
                <span>Add Feedback / Share Experience</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonialsList.map((t) => {
              const isHovered = hoveredCard === t.id;

              return (
                <motion.div
                  key={t.id}
                  onMouseEnter={() => setHoveredCard(t.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  className={`relative bg-[#120E05]/90 border p-6 rounded-2xl flex flex-col items-center justify-between text-center shadow-xl transition-all duration-300 min-h-[260px] overflow-hidden ${
                    isHovered
                      ? 'border-[#D4AF37] shadow-[0_0_30px_rgba(212,175,55,0.25)] bg-[#1A1408]'
                      : 'border-[#D4AF37]/30 hover:border-[#D4AF37]/60'
                  }`}
                >
                  {/* Gold Vertical Accent Line on Left Edge */}
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#FFF3D1] via-[#D4AF37] to-[#AA7C11] rounded-l-2xl" />

                  {/* Profile Header */}
                  <div className="flex flex-col items-center justify-center space-y-1.5 z-10 w-full">
                    {t.avatar && (
                      <img
                        src={t.avatar}
                        alt={t.name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-[#D4AF37]"
                      />
                    )}
                    <div>
                      <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">{t.name}</h4>
                      <p className="text-xs text-[#D4AF37] font-semibold">{t.role}</p>
                      <p className="text-xs text-neutral-400 font-medium">{t.division}</p>
                    </div>

                    <div className="flex gap-1 text-[#D4AF37] pt-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-[#D4AF37]" />
                      ))}
                    </div>
                  </div>

                  {/* Always Visible Testimonial Quote */}
                  <div className="z-10 mt-4 w-full">
                    <p className="text-sm italic text-neutral-200 leading-relaxed font-normal px-2">
                      "{t.quote}"
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 4. OUR CORE OPERATING PILLARS SHOWCASE */}
      <section className="bg-black/50 border-y border-[#D4AF37]/20 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          
          {/* Section Header 2: Shield Medallion Octagon Frame & Star Nodes */}
          <div className="relative flex flex-col items-center text-center space-y-3 max-w-4xl mx-auto py-4 px-6 border border-[#D4AF37]/30 bg-[#0F0B04]/60 rounded-xl shadow-[0_0_30px_rgba(212,175,55,0.1)]">
            {/* Corner Brackets */}
            <div className="absolute top-1 left-1 w-3 h-3 border-t-2 border-l-2 border-[#D4AF37]" />
            <div className="absolute top-1 right-1 w-3 h-3 border-t-2 border-r-2 border-[#D4AF37]" />
            <div className="absolute bottom-1 left-1 w-3 h-3 border-b-2 border-l-2 border-[#D4AF37]" />
            <div className="absolute bottom-1 right-1 w-3 h-3 border-b-2 border-r-2 border-[#D4AF37]" />

            {/* Octagonal Shield Crest */}
            <div className="w-11 h-11 bg-gradient-to-br from-[#2A1F0D] to-[#120E05] border-2 border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.35)] flex items-center justify-center rounded-lg rotate-45">
              <ShieldCheck className="w-5 h-5 -rotate-45 text-[#D4AF37] drop-shadow-[0_0_8px_#D4AF37]" />
            </div>

            {/* Label with Star Nodes */}
            <div className="flex items-center gap-3">
              <div className="flex gap-1 text-[#D4AF37] text-xs">
                <span>✦</span>
                <span>✦</span>
              </div>
              <span className="text-xs font-mono font-bold tracking-[0.3em] text-[#FFF3D1] uppercase px-3 py-0.5 bg-[#1C1508] border border-[#D4AF37]/60 rounded">
                03 // EXCELLENCE &amp; CULTURE
              </span>
              <div className="flex gap-1 text-[#D4AF37] text-xs">
                <span>✦</span>
                <span>✦</span>
              </div>
            </div>

            {/* Main Title */}
            <h2 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-wider leading-tight">
              Our Core Operating{' '}
              <span className="bg-gradient-to-r from-[#FFF3D1] via-[#D4AF37] to-[#AA7C11] bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(212,175,55,0.4)]">
                Pillars
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {corePillars.map((b) => {
              const IconComp = b.icon;
              const isHovered = hoveredCard === b.id;

              return (
                <motion.div
                  key={b.id}
                  onMouseEnter={() => setHoveredCard(b.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                  onClick={() => setHoveredCard(hoveredCard === b.id ? null : b.id)}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                  className={`relative bg-[#120E05]/90 border rounded-2xl p-6 transition-[border-color,box-shadow,background-color] duration-300 cursor-pointer flex flex-col items-center justify-center min-h-[240px] md:min-h-[300px] text-center overflow-hidden shadow-xl ${
                    isHovered
                      ? 'border-[#D4AF37] shadow-[0_0_25px_rgba(212,175,55,0.25)] bg-[#1A1408]'
                      : 'border-neutral-800 hover:border-[#D4AF37]/60'
                  }`}
                >
                  {/* Gold Sliding Vertical Accent Bar on Left Edge */}
                  <motion.div
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: isHovered ? 1 : 0 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-[#FFF3D1] via-[#D4AF37] to-[#AA7C11] rounded-l-2xl origin-top shadow-[0_0_15px_#D4AF37]"
                  />

                  {/* Gold Shimmer Light Sweep Effect across card */}
                  <motion.div
                    initial={{ x: '-120%' }}
                    animate={{ x: isHovered ? '250%' : '-120%' }}
                    transition={{ duration: 0.65, ease: 'easeInOut' }}
                    className="absolute top-0 bottom-0 w-28 bg-gradient-to-r from-transparent via-[#D4AF37]/25 to-transparent -skew-x-12 pointer-events-none"
                  />

                  {/* Centered Header Block (Icon & Title) - pushed up by the revealed text below it */}
                  <motion.div
                    layout="position"
                    layoutDependency={isHovered}
                    transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                    className="flex flex-col items-center justify-center space-y-2 z-10 w-full"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
                        isHovered ? 'bg-[#D4AF37] text-neutral-950 border-[#FFF3D1] shadow-md' : 'bg-[#D4AF37]/10 border-[#D4AF37]/30 text-[#D4AF37]'
                      }`}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>

                    <h3 className={`text-xs sm:text-sm font-extrabold transition-colors uppercase tracking-wide px-2 leading-tight ${isHovered ? 'text-[#D4AF37]' : 'text-white'}`}>
                      {b.title}
                    </h3>
                  </motion.div>

                  {/* Subtitle Tagline & Description Content - Both Slide from the Right Side to Center */}
                  <AnimatePresence initial={false}>
                    {isHovered && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.28, ease: 'easeOut' }}
                        className="z-10 w-full overflow-hidden flex flex-col items-center space-y-2 pt-3 text-center"
                      >
                        {/* Subtitle Badge sliding from right */}
                        <motion.span
                          initial={{ opacity: 0, x: 40 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.25, delay: 0.05 }}
                          className="text-xs font-bold text-[#D4AF37] bg-[#D4AF37]/15 border border-[#D4AF37]/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider inline-block"
                        >
                          {b.tagline}
                        </motion.span>

                        {/* Subtitle / Description text */}
                        <p className="text-sm text-neutral-200 leading-relaxed font-normal px-1">
                          {b.description}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 6. OPEN POSITIONS SECTION (WITH FILTER & EXPANDABLE DETAILS) */}
      <section id="open-positions" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 space-y-8">
        
        {/* Section Header 4: Cyber Command Console Box Archetype (Focus 2) */}
        <div className="relative bg-[#0D0A04] border border-[#D4AF37]/50 p-6 sm:p-8 rounded-xl max-w-4xl mx-auto shadow-[0_0_30px_rgba(212,175,55,0.12)] space-y-3 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 overflow-hidden">
          {/* Subtle Ambient Background Corner Glow */}
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#D4AF37]/10 blur-3xl pointer-events-none rounded-full" />

          <div className="space-y-2 z-10 max-w-xl">
            {/* Monospace Command Prompt Tag */}
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#D4AF37] uppercase tracking-[0.25em]">
              <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-ping" />
              <span>&gt; SYSTEM.PORTAL // RECRUITMENT_LIVE</span>
            </div>

            {/* Main Title */}
            <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-wide leading-tight">
              Current Open{' '}
              <span className="bg-gradient-to-r from-[#FFF3D1] via-[#D4AF37] to-[#AA7C11] bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(212,175,55,0.4)]">
                Positions
              </span>
            </h2>

            <p className="text-sm text-neutral-300 leading-relaxed font-normal">
              Select or expand a position to inspect key requirements and submit your application directly to our talent acquisition team.
            </p>
          </div>

          {/* Right Live Counter / Quick Filter Shield */}
          <div className="shrink-0 flex sm:flex-col items-center justify-center bg-[#1A1408] border border-[#D4AF37]/60 px-5 py-3 rounded-lg shadow-inner gap-2 z-10">
            <span className="text-2xl font-black text-[#D4AF37] font-mono leading-none">
              {positionsList.length}
            </span>
            <span className="text-xs font-mono font-bold tracking-[0.2em] text-[#FFF3D1] uppercase">
              ACTIVE ROLES
            </span>
          </div>
        </div>

        {/* Filter & Search Control Bar */}
        <div className="bg-[#0B0D12] border border-neutral-800 p-4 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-4 rounded-xl shadow-xl">
          
          {/* Search Input */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
            <input
              type="text"
              id="career-search"
              name="search"
              aria-label="Search roles, skills, and locations"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search roles, skills, locations..."
              className="w-full bg-black border border-neutral-800 focus:border-[#D4AF37] pl-9 pr-3 py-2 text-xs text-white placeholder-neutral-400 outline-none rounded-lg transition-colors"
            />
          </div>

          {/* Division Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            {divisions.map((div) => (
              <button
                key={div}
                type="button"
                onClick={() => setSelectedDivision(div)}
                aria-pressed={selectedDivision === div}
                className={`px-3 py-2.5 md:py-1.5 text-xs font-bold tracking-widest uppercase transition-all rounded-lg cursor-pointer ${
                  selectedDivision === div
                    ? 'bg-[#D4AF37] text-neutral-950 font-extrabold shadow-md'
                    : 'bg-black text-neutral-400 border border-neutral-800 hover:text-white hover:border-[#D4AF37]'
                }`}
              >
                {div}
              </button>
            ))}
          </div>

        </div>

        {/* Job Cards List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredJobs.map((job) => {
            const isExpanded = expandedJobId === job.id;

            return (
              <motion.div
                key={job.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
                className="bg-[#120E05]/90 border border-[#D4AF37]/30 hover:border-[#D4AF37] p-6 space-y-4 flex flex-col justify-between transition-all duration-200 group rounded-xl shadow-xl"
              >
                <div className="space-y-3">
                  
                  {/* Top Bar */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase block mb-0.5">
                        {job.division}
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-[#D4AF37] transition-colors">
                        {isLiveOpening(job) ? (
                          <Link to={jobPath(job)} className="rounded outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[#D4AF37]">
                            {job.title}
                          </Link>
                        ) : job.title}
                      </h3>
                    </div>
                    <span className="bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/40 text-xs font-extrabold px-2.5 py-1 tracking-wider shrink-0 rounded-md">
                      {job.type}
                    </span>
                  </div>

                  {/* Location & Perks Tag */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-400">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{job.location}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-[#D4AF37] font-semibold">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{job.salary || 'HMO Day 1 + Growth Path'}</span>
                    </div>
                  </div>

                  <p className="text-sm text-neutral-300 leading-relaxed">
                    {job.description}
                  </p>

                  {/* Expandable Section: Responsibilities & Requirements */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        className="pt-3 border-t border-neutral-800 space-y-3 text-xs text-neutral-300"
                      >
                        {job.responsibilities && job.responsibilities.length > 0 && (
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider">
                              Key Responsibilities:
                            </h4>
                            <ul className="list-disc list-inside text-xs text-neutral-300 space-y-1">
                              {job.responsibilities.map((resp, i) => (
                                <li key={i}>{resp}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="space-y-1">
                          <h4 className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider">
                            Key Requirements:
                          </h4>
                          <ul className="list-disc list-inside text-xs text-neutral-300 space-y-1">
                            {job.requirements.map((req, i) => (
                              <li key={i}>{req}</li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>

                {/* Card Footer Buttons */}
                <div className="pt-4 border-t border-neutral-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleExpandJob(job.id)}
                    aria-expanded={isExpanded}
                    className="py-2.5 md:py-0 text-xs font-bold text-neutral-400 hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>{isExpanded ? 'Less Details' : 'View Full Details'}</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    onClick={() => { setSelectedJobForForm(job); setFormSubmitted(false); setFormErrors({}); navigate(`/careers/apply?job=${job.id}`); window.scrollTo({ top: 0, behavior: 'instant' }); }}
                    className="px-5 py-2.5 bg-[#D4AF37] hover:bg-[#FFF3D1] text-neutral-950 font-extrabold text-xs tracking-widest uppercase flex items-center gap-2 transition-all shadow-md rounded-lg transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>APPLY NOW</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </motion.div>
            );
          })}
        </div>

        {positionsLoaded && filteredJobs.length === 0 && (
          <div className="text-center py-12 bg-[#0B0D12] border border-neutral-800 rounded-xl">
            <p className="text-xs text-neutral-400">
              {positionsList.length === 0
                ? 'There are no open roles right now. Send a general application and our HR team will reach out when a fitting position opens up.'
                : 'No open roles found matching your search term or division filter.'}
            </p>
          </div>
        )}

      </section>

      {/* 7. GENERAL APPLICATION / TALENT NETWORK BANNER (Focus 3) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="relative bg-[#0D0A04] border-2 border-[#D4AF37]/60 p-6 sm:p-12 text-center space-y-6 rounded-2xl shadow-[0_0_50px_rgba(212,175,55,0.15)] overflow-hidden">
          {/* Filigree Corner Brackets */}
          <div className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-[#D4AF37]" />
          <div className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-[#D4AF37]" />
          <div className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-[#D4AF37]" />
          <div className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-[#D4AF37]" />

          {/* Top Architectural Tag */}
          <div className="inline-flex items-center gap-2 px-5 py-1 bg-[#1A1408] border border-[#D4AF37] text-xs font-mono font-bold tracking-[0.3em] text-[#D4AF37] uppercase">
            <Send className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>EXECUTIVE TALENT ARCHIVE</span>
          </div>

          <h3 className="text-xl sm:text-3xl font-black text-white uppercase tracking-wider leading-tight max-w-3xl mx-auto">
            Don't See A Position That Matches Your{' '}
            <span className="bg-gradient-to-r from-[#FFF3D1] via-[#D4AF37] to-[#AA7C11] bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(212,175,55,0.4)]">
              Expertise
            </span>
            ?
          </h3>

          <p className="text-sm text-neutral-300 max-w-2xl mx-auto leading-relaxed font-normal">
            We are continuously expanding across real estate brokerage, civil construction, creative design, digital marketing, and business process outsourcing. Submit a general resume to our HR talent database.
          </p>

          <div className="pt-2">
            <button
              onClick={() => { setSelectedJobForForm(GENERAL_APPLICATION); setFormSubmitted(false); setFormErrors({}); navigate('/careers/apply?job=general'); window.scrollTo({ top: 0, behavior: 'instant' }); }}
              className="px-8 py-3.5 bg-transparent border-2 border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-neutral-950 font-extrabold text-xs tracking-widest uppercase transition-all rounded-xl shadow-lg transform hover:-translate-y-0.5 cursor-pointer"
            >
              SUBMIT GENERAL RESUME
            </button>
          </div>

        </div>
      </section>

      {/* FEEDBACK MODAL DIALOG — portaled to <body> so it stacks above the fixed navbar (main is its own z-10 stacking context) */}
      {createPortal(<AnimatePresence>
        {isFeedbackModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              ref={feedbackDialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Share your experience"
              tabIndex={-1}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg max-h-[90dvh] overflow-y-auto bg-[#120E05] border border-[#D4AF37]/60 rounded-2xl p-6 sm:p-8 shadow-[0_0_40px_rgba(212,175,55,0.3)] space-y-6 text-left"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsFeedbackModalOpen(false)}
                aria-label="Close"
                className="absolute top-3 right-3 size-10 flex items-center justify-center text-neutral-400 hover:text-white hover:bg-neutral-800/60 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>

              {/* Modal Header */}
              <div className="space-y-1 pr-10">
                <div className="inline-flex items-center gap-2 text-[#D4AF37] text-xs font-mono font-bold tracking-widest uppercase">
                  <Quote className="w-3.5 h-3.5" />
                  <span>Employee & Client Voice</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white uppercase tracking-wide">
                  Add Your Feedback
                </h3>
                <p className="text-xs text-neutral-400">
                  Share your experience at Alpha Premier Group.
                </p>
              </div>

              {feedbackSubmitted ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 bg-[#1A1408] border border-[#D4AF37] rounded-xl text-center space-y-3"
                >
                  <div className="w-12 h-12 mx-auto rounded-full bg-[#D4AF37]/20 border border-[#D4AF37] flex items-center justify-center text-[#D4AF37]">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-white uppercase">Feedback Submitted!</h4>
                  <p className="text-xs text-neutral-300">Thank you for sharing your experience. Our HR team has received it, and a confirmation is on its way to your inbox.</p>
                </motion.div>
              ) : (
                <form noValidate onSubmit={handleAddFeedback} className="space-y-4">
                  <div>
                    <label htmlFor="feedback-name" className="block text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="feedback-name"
                      name="name"
                      required
                      placeholder="e.g. Maria Santos"
                      value={newFeedback.name}
                      onChange={(e) => setNewFeedback({ ...newFeedback, name: e.target.value })}
                      className="w-full px-4 py-2.5 bg-black/70 border border-[#D4AF37]/30 focus:border-[#D4AF37] rounded-xl text-white text-xs outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label htmlFor="feedback-email" className="block text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="feedback-email"
                      name="email"
                      required
                      autoComplete="email"
                      placeholder="maria@example.com"
                      value={newFeedback.email}
                      onChange={(e) => setNewFeedback({ ...newFeedback, email: e.target.value })}
                      className="w-full px-4 py-2.5 bg-black/70 border border-[#D4AF37]/30 focus:border-[#D4AF37] rounded-xl text-white text-xs outline-none transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="feedback-role" className="block text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-1.5">
                        Role / Position *
                      </label>
                      <input
                        type="text"
                        id="feedback-role"
                        name="role"
                        required
                        placeholder="e.g. Property Consultant"
                        value={newFeedback.role}
                        onChange={(e) => setNewFeedback({ ...newFeedback, role: e.target.value })}
                        className="w-full px-4 py-2.5 bg-black/70 border border-[#D4AF37]/30 focus:border-[#D4AF37] rounded-xl text-white text-xs outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="feedback-division" className="block text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-1.5">
                        Division *
                      </label>
                      <select
                        id="feedback-division"
                        name="division"
                        value={newFeedback.division}
                        onChange={(e) => setNewFeedback({ ...newFeedback, division: e.target.value })}
                        className="w-full px-4 py-2.5 bg-black/70 border border-[#D4AF37]/30 focus:border-[#D4AF37] rounded-xl text-white text-xs outline-none transition-colors"
                      >
                        {ENTERPRISE_LIST.map((ent) => (
                          <option key={ent.slug} value={ent.slug}>{ent.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-1.5">
                      Rating
                    </label>
                    <div className="flex gap-2 items-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewFeedback({ ...newFeedback, rating: star })}
                          className="p-2 text-[#D4AF37] hover:scale-125 transition-transform cursor-pointer"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= newFeedback.rating ? 'fill-[#D4AF37]' : 'text-neutral-600'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="feedback-testimonial" className="block text-xs font-bold text-[#D4AF37] uppercase tracking-wider mb-1.5">
                      Feedback / Testimonial *
                    </label>
                    <textarea
                      id="feedback-testimonial"
                      name="quote"
                      required
                      rows={3}
                      placeholder="Share your experience working with or at Alpha Premier Group..."
                      value={newFeedback.quote}
                      onChange={(e) => setNewFeedback({ ...newFeedback, quote: e.target.value })}
                      className="w-full px-4 py-2.5 bg-black/70 border border-[#D4AF37]/30 focus:border-[#D4AF37] rounded-xl text-white text-xs outline-none transition-colors resize-none"
                    />
                  </div>

                  {feedbackError && (
                    <div role="alert" className="p-3 bg-red-950/80 border border-red-500/50 rounded-lg text-red-300 text-xs">
                      {feedbackError}
                    </div>
                  )}

                  <div className="pt-2 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsFeedbackModalOpen(false)}
                      className="px-4 py-2 rounded-xl border border-neutral-700 text-neutral-300 text-xs font-bold uppercase hover:bg-neutral-800 transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={feedbackSending}
                      className="px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#FFF3D1] text-neutral-950 font-extrabold text-xs uppercase tracking-wider shadow-[0_0_15px_rgba(212,175,55,0.4)] transition-all cursor-pointer disabled:opacity-60"
                    >
                      {feedbackSending ? 'Sending…' : 'Submit Feedback'}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>, document.body)}

    </div>
  );
};
