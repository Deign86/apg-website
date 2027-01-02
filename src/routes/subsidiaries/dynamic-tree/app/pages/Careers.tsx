import { getTurnstileToken, submitErrorMessage } from "@/lib/turnstile";
import React, { useRef, useState } from "react";
import SakuraBurst from "../components/SakuraBurst";
import { MapPin, Clock, Briefcase, ArrowRight, Heart, Users, Zap, Target } from "lucide-react";
import { useCareers } from "@/hooks/useCareers";
import { useContent } from "@/hooks/useContent";
import { resumeFileError } from "@/lib/resumeFile";
import { emailError, nameError, phoneError, textError } from "@/lib/formValidation";
import type { ExtrasJob } from "@/lib/applicantExtras";
import { ApplicantExtrasFields, useApplicantExtras } from "@/components/careers/ApplicantExtrasFields";

// Same public URLs as the home page's registry photos, so a visitor downloads each once.
const model4 = "/imports/model4.jpg";
const model6 = "/imports/model6.jpg";
const model8 = "/imports/model8.jpg";

;

const FALLBACK_POSITIONS = [
  { id: "creative-director", title: "Creative Director", tag: "Creative", type: "Full Time", location: "Manila, Philippines", description: "Lead our creative vision and oversee multimedia campaigns from concept to execution. Guide a team of designers, photographers, and videographers." },
  { id: "talent-scout-manager", title: "Talent Scout & Manager", tag: "Talent", type: "Full Time", location: "Manila, Philippines", description: "Discover and nurture emerging talent while managing relationships with models, influencers, and brand ambassadors." },
  { id: "senior-photographer", title: "Senior Photographer", tag: "Production", type: "Freelance", location: "Manila, Philippines", description: "Capture stunning editorial and commercial imagery for fashion brands, product launches, and advertising campaigns." },
  { id: "campaign-strategist", title: "Campaign Strategist", tag: "Strategy", type: "Full Time", location: "Manila, Philippines", description: "Develop integrated marketing strategies that drive brand awareness and engagement across multiple channels." },
  { id: "video-producer-editor", title: "Video Producer & Editor", tag: "Production", type: "Full Time", location: "Manila, Philippines", description: "Produce and edit compelling video content for digital platforms, TV commercials, and social media campaigns." },
  { id: "social-media-manager", title: "Social Media Manager", tag: "Digital", type: "Full Time", location: "Manila, Philippines", description: "Manage social strategies and content creation for clients while staying ahead of platform trends and algorithm changes." },
];

// Benefit text is admin-editable (registry 'dynamic-tree' > benefits); icons by position.
const BENEFIT_ICONS = [Heart, Users, Zap, Target];
type Benefit = { title: string; description: string };

/** An opening as this page renders it; live openings also carry the extras flags. */
type DtJob = ExtrasJob & {
  id?: string;
  title: string;
  department: string;
  type: string;
  location: string;
  description: string;
};

type CandidateField = "fullName" | "email" | "phone" | "coverNote";
const CANDIDATE_FIELDS: CandidateField[] = ["fullName", "email", "phone", "coverNote"];
const FIELD_IDS = {
  fullName: "dt-apply-name",
  email: "dt-apply-email",
  phone: "dt-apply-phone",
  resume: "dt-apply-resume-browse",
  coverNote: "dt-apply-notes",
} satisfies Record<CandidateField | "resume", string>;

function candidateFieldError(field: CandidateField, value: string): string | null {
  if (field === "fullName") return nameError(value);
  if (field === "email") return emailError(value);
  if (field === "phone") return phoneError(value);
  return textError(value, { label: "Cover note", max: 5000 });
}

// The extras fields take classes only, so the page's inline Outfit font becomes an arbitrary property there.
const EXTRAS_LABEL_CLS = "block text-xs font-medium uppercase tracking-wider text-[#C84A72] mb-1 [font-family:Outfit,sans-serif]";
const EXTRAS_INPUT_CLS = "w-full bg-[#FAF4F7] border border-[#E8C8D4] text-[#1C1814] text-sm px-4 py-3 rounded-xl outline-none focus:border-[#C84A72] [font-family:Outfit,sans-serif] file:mr-3 file:rounded-lg file:border-0 file:bg-[#C84A72] file:px-4 file:py-2 file:text-xs file:font-semibold file:uppercase file:text-white";
const ERROR_CLS = "text-red-500 text-xs mt-1";

export default function Careers({ onNavigate }: { onNavigate?: (page: string) => void }) {
  // Openings are authored in the admin portal and scoped by enterprise_slug.
  const { jobs: rawPositions } = useCareers("dynamic-tree", FALLBACK_POSITIONS);
  const BENEFITS = (useContent("dynamic-tree").content.benefits as Benefit[])
    .map((b, i) => ({ ...b, icon: BENEFIT_ICONS[i % BENEFIT_ICONS.length] }));
  const OPEN_POSITIONS: DtJob[] = rawPositions.map((job: any) => ({
    id: String(job.id),
    title: job.title,
    department: job.tag || "General",
    type: job.type,
    location: job.location,
    description: job.description || "",
    require_photo: Number(job.require_photo) || 0,
    ask_portfolio: Number(job.ask_portfolio) || 0,
  }));

  const [selectedJobForForm, setSelectedJobForForm] = useState<DtJob | null>(null);
  const extras = useApplicantExtras(selectedJobForForm);
  const formStartedAt = useRef(Date.now());
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [candidateForm, setCandidateForm] = useState({ fullName: '', email: '', phone: '', coverNote: '' });
  const [resumeFileName, setResumeFileName] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const updateCandidate = (field: CandidateField, value: string) => {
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

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    for (const field of CANDIDATE_FIELDS) {
      const problem = candidateFieldError(field, candidateForm[field]);
      if (problem) errs[field] = problem;
    }
    if (!resumeFileName) errs.resume = formErrors.resume || 'Please attach your CV / Portfolio file';
    const extrasProblem = extras.validate();
    if (Object.keys(errs).length > 0 || extrasProblem) {
      setFormErrors(errs);
      const firstField = (["fullName", "email", "phone", "resume", "coverNote"] as const).find((field) => errs[field]);
      if (firstField) document.getElementById(FIELD_IDS[firstField])?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('fullName', candidateForm.fullName.trim());
      formData.append('email', candidateForm.email.trim());
      formData.append('phone', candidateForm.phone.trim());
      formData.append('coverLetter', candidateForm.coverNote.trim());
      formData.append('jobTitle', selectedJobForForm?.title || 'Open Creative Role');
      formData.append('enterprise', 'dynamic-tree');
      if (selectedJobForForm?.id && /^\d+$/.test(selectedJobForForm.id)) {
        formData.append('jobId', selectedJobForForm.id);
      }

      if (fileInputRef.current?.files?.[0]) {
        formData.append('resume', fileInputRef.current.files[0]);
      }
      extras.append(formData);

      formData.append('form_started_at', String(formStartedAt.current));
      formData.append('turnstile_token', await getTurnstileToken());
      const res = await fetch('/api/applicants.php', {
        method: 'POST',
        body: formData,
      });
      const result = await res.json().catch(() => ({}));
      if (res.ok && result.success !== false) {
        setTicket(result.ticket || `APG-APP-${Date.now().toString().slice(-8)}`);
        setFormSubmitted(true);
      } else {
        setFormErrors({ submit: result.error || 'Submission failed. Please try again.' });
      }
    } catch (err) {
      setFormErrors({ submit: submitErrorMessage(err, 'Network error. Please try again.') });
    } finally {
      setSubmitting(false);
    }
  };

  if (selectedJobForForm) {
    return (
      <div className="py-24 min-h-screen bg-[#FAF4F7] text-[#1C1814]">
        <div className="max-w-6xl mx-auto px-6 mb-10 text-center">
          <span className="text-xs tracking-[0.25em] uppercase text-[#C84A72] font-semibold mb-3 inline-block" style={{ fontFamily: "Outfit, sans-serif" }}>
            DYNAMIC TREE CAREERS
          </span>
          <h1 className="text-4xl lg:text-5xl font-semibold text-[#1C1814]" style={{ fontFamily: "'Playfair Display', serif" }}>
            Creative <span style={{ fontStyle: "italic", color: "#C84A72" }}>Application Portal</span>
          </h1>
        </div>

        <div className="max-w-6xl mx-auto px-6">
          <div className="bg-white rounded-3xl border border-[#E8C8D4]/60 shadow-xl overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E8C8D4]/40">
              
              <div className="lg:col-span-5 p-8 bg-[#FAF4F7]/60 flex flex-col justify-between space-y-6">
                <div className="space-y-6">
                  <div>
                    <label htmlFor="dt-apply-position" className="block text-xs font-semibold uppercase tracking-wider text-[#C84A72] mb-2" style={{ fontFamily: "Outfit, sans-serif" }}>
                      APPLYING FOR POSITION:
                    </label>
                    <select
                      id="dt-apply-position"
                      value={selectedJobForForm.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        const found = OPEN_POSITIONS.find(j => j.title === val);
                        if (found) setSelectedJobForForm(found);
                        else setSelectedJobForForm({ title: val, department: 'Creative', type: 'Full Time', location: 'Manila, Philippines', description: 'General portfolio application for Dynamic Tree Multimedia.' });
                        setFormSubmitted(false);
                        setFormErrors({});
                      }}
                      className="w-full bg-white border-2 border-[#E8C8D4] focus:border-[#C84A72] text-[#C84A72] font-medium text-sm rounded-2xl px-4 py-3 outline-none cursor-pointer"
                      style={{ fontFamily: "Outfit, sans-serif" }}
                    >
                      <option value="General Creative Portfolio Application">General Creative Portfolio Application</option>
                      {OPEN_POSITIONS.map((j, idx) => (
                        <option key={idx} value={j.title}>{j.title} ({j.type})</option>
                      ))}
                    </select>
                  </div>

                  <div className="pt-4 border-t border-[#E8C8D4]/40">
                    <span className="text-xs font-medium uppercase text-[#C84A72] bg-[#F5E0EC] px-3 py-1 rounded-full inline-block mb-3" style={{ fontFamily: "Outfit, sans-serif" }}>
                      {selectedJobForForm.department || 'Creative'} • {selectedJobForForm.type || 'Full Time'}
                    </span>
                    <h3 className="text-2xl font-semibold text-[#1C1814] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                      {selectedJobForForm.title}
                    </h3>
                    <p className="text-sm text-[#6B5D65] leading-relaxed" style={{ fontFamily: "Outfit, sans-serif", fontWeight: 300 }}>
                      {selectedJobForForm.description}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#C84A72]" style={{ fontFamily: "Outfit, sans-serif" }}>
                      WHAT WE LOOK FOR:
                    </p>
                    <ul className="space-y-2 text-sm text-[#6B5D65]" style={{ fontFamily: "Outfit, sans-serif", fontWeight: 300 }}>
                      <li className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-[#F5E0EC] text-[#C84A72] flex items-center justify-center text-xs font-bold">✓</span>
                        Bold visual storytelling & portfolio proof
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-[#F5E0EC] text-[#C84A72] flex items-center justify-center text-xs font-bold">✓</span>
                        Collaborative mindset & creative agency experience
                      </li>
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => { setSelectedJobForForm(null); setFormSubmitted(false); }}
                  className="w-full bg-[#C84A72] text-white font-medium text-xs tracking-wider uppercase rounded-full py-3.5 hover:bg-[#A0305A] transition-all cursor-pointer"
                  style={{ fontFamily: "Outfit, sans-serif" }}
                >
                  ← BACK TO OPEN POSITIONS
                </button>
              </div>

              <div className="lg:col-span-7 p-8">
                {formSubmitted ? (
                  <div className="flex flex-col items-center justify-center min-h-[360px] text-center space-y-5">
                    <div className="w-16 h-16 rounded-full bg-[#C84A72] text-white flex items-center justify-center text-2xl font-bold">✓</div>
                    <h2 className="text-3xl font-semibold text-[#1C1814]" style={{ fontFamily: "'Playfair Display', serif" }}>Application Submitted!</h2>
                    <p className="text-sm text-[#6B5D65] max-w-md" style={{ fontFamily: "Outfit, sans-serif" }}>
                      Thank you <strong className="text-[#C84A72]">{candidateForm.fullName}</strong>. Our creative recruitment director will review your application for <strong className="text-[#1C1814]">{selectedJobForForm.title}</strong>.
                    </p>
                    <div className="p-3 bg-[#FAF4F7] border border-[#E8C8D4] rounded-xl text-xs font-mono text-[#C84A72]">
                      APPLICATION REF: <span className="text-[#1C1814] font-bold">{ticket || `APG-APP-${Date.now().toString().slice(-8)}`}</span>
                    </div>
                    <button
                      onClick={() => { setSelectedJobForForm(null); setFormSubmitted(false); }}
                      className="px-6 py-3 bg-[#C84A72] text-white text-xs font-semibold tracking-wider uppercase rounded-full hover:bg-[#A0305A]"
                      style={{ fontFamily: "Outfit, sans-serif" }}
                    >
                      Back to Careers Page
                    </button>
                  </div>
                ) : (
                  <form noValidate onSubmit={handleFormSubmit} className="space-y-5">
                    <div>
                      <h2 className="text-2xl font-semibold text-[#1C1814] mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>Candidate Information</h2>
                      <p className="text-xs text-[#8A7078]" style={{ fontFamily: "Outfit, sans-serif" }}>Provide your contact info and link/attach your creative portfolio.</p>
                    </div>

                    <div>
                      <label htmlFor="dt-apply-name" className="block text-xs font-medium uppercase tracking-wider text-[#C84A72] mb-1" style={{ fontFamily: "Outfit, sans-serif" }}>FULL NAME *</label>
                      <input
                        id="dt-apply-name"
                        name="fullName"
                        autoComplete="name"
                        required
                        maxLength={100}
                        aria-invalid={!!formErrors.fullName}
                        aria-describedby={formErrors.fullName ? "dt-apply-name-error" : undefined}
                        type="text"
                        value={candidateForm.fullName}
                        onChange={(e) => updateCandidate("fullName", e.target.value)}
                        placeholder="Maria Santos"
                        className="w-full bg-[#FAF4F7] border border-[#E8C8D4] text-[#1C1814] text-sm px-4 py-3 rounded-xl outline-none focus:border-[#C84A72]"
                        style={{ fontFamily: "Outfit, sans-serif" }}
                      />
                      {formErrors.fullName && <p id="dt-apply-name-error" className="text-red-500 text-xs mt-1">{formErrors.fullName}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="dt-apply-email" className="block text-xs font-medium uppercase tracking-wider text-[#C84A72] mb-1" style={{ fontFamily: "Outfit, sans-serif" }}>EMAIL ADDRESS *</label>
                        <input
                          id="dt-apply-email"
                          name="email"
                          autoComplete="email"
                          required
                          maxLength={254}
                          aria-invalid={!!formErrors.email}
                          aria-describedby={formErrors.email ? "dt-apply-email-error" : undefined}
                          type="email"
                          value={candidateForm.email}
                          onChange={(e) => updateCandidate("email", e.target.value)}
                          placeholder="maria@example.com"
                          className="w-full bg-[#FAF4F7] border border-[#E8C8D4] text-[#1C1814] text-sm px-4 py-3 rounded-xl outline-none focus:border-[#C84A72]"
                          style={{ fontFamily: "Outfit, sans-serif" }}
                        />
                        {formErrors.email && <p id="dt-apply-email-error" className="text-red-500 text-xs mt-1">{formErrors.email}</p>}
                      </div>
                      <div>
                        <label htmlFor="dt-apply-phone" className="block text-xs font-medium uppercase tracking-wider text-[#C84A72] mb-1" style={{ fontFamily: "Outfit, sans-serif" }}>MOBILE NUMBER *</label>
                        <input
                          id="dt-apply-phone"
                          name="phone"
                          autoComplete="tel"
                          inputMode="tel"
                          required
                          maxLength={30}
                          aria-invalid={!!formErrors.phone}
                          aria-describedby={formErrors.phone ? "dt-apply-phone-error" : undefined}
                          type="tel"
                          value={candidateForm.phone}
                          onChange={(e) => updateCandidate("phone", e.target.value)}
                          placeholder="+63 9XX XXX XXXX"
                          className="w-full bg-[#FAF4F7] border border-[#E8C8D4] text-[#1C1814] text-sm px-4 py-3 rounded-xl outline-none focus:border-[#C84A72]"
                          style={{ fontFamily: "Outfit, sans-serif" }}
                        />
                        {formErrors.phone && <p id="dt-apply-phone-error" className="text-red-500 text-xs mt-1">{formErrors.phone}</p>}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="dt-apply-resume" className="block text-xs font-medium uppercase tracking-wider text-[#C84A72] mb-1" style={{ fontFamily: "Outfit, sans-serif" }}>ATTACH RESUME / PORTFOLIO (PDF/DOC) *</label>
                      <input
                        id="dt-apply-resume"
                        type="file"
                        ref={fileInputRef}
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const problem = resumeFileError(f);
                          if (problem) {
                            e.target.value = '';
                            setResumeFileName('');
                            setFormErrors((prev) => ({ ...prev, resume: problem }));
                            return;
                          }
                          setResumeFileName(f.name);
                          setFormErrors(({ resume: _cleared, ...rest }) => rest);
                        }}
                        className="hidden"
                      />
                      <div className="flex items-center gap-3 bg-[#FAF4F7] border border-[#E8C8D4] rounded-xl p-2.5">
                        <button
                          type="button"
                          id="dt-apply-resume-browse"
                          onClick={() => fileInputRef.current?.click()}
                          aria-label="Browse for your resume or portfolio (PDF, DOC or DOCX, max 15MB)"
                          aria-describedby={formErrors.resume ? "dt-apply-resume-name dt-apply-resume-error" : "dt-apply-resume-name"}
                          className="bg-[#C84A72] text-[#ffffff] text-xs font-semibold uppercase px-4 py-2 rounded-lg cursor-pointer"
                          style={{ fontFamily: "Outfit, sans-serif" }}
                        >
                          ⬆ BROWSE
                        </button>
                        <span id="dt-apply-resume-name" className="text-xs text-[#6B5D65] truncate">{resumeFileName || "No file selected"}</span>
                      </div>
                      {formErrors.resume && <p id="dt-apply-resume-error" role="alert" className={ERROR_CLS}>{formErrors.resume}</p>}
                    </div>

                    <ApplicantExtrasFields
                      extras={extras}
                      labelClassName={EXTRAS_LABEL_CLS}
                      inputClassName={EXTRAS_INPUT_CLS}
                      hintClassName="text-xs text-[#8A7078] mt-1 [font-family:Outfit,sans-serif]"
                      errorClassName={ERROR_CLS}
                    />

                    <div>
                      <label htmlFor="dt-apply-notes" className="block text-xs font-medium uppercase tracking-wider text-[#C84A72] mb-1" style={{ fontFamily: "Outfit, sans-serif" }}>COVER NOTE / PORTFOLIO LINK</label>
                      <textarea
                        id="dt-apply-notes"
                        name="coverLetter"
                        rows={3}
                        maxLength={5000}
                        aria-invalid={!!formErrors.coverNote}
                        aria-describedby={formErrors.coverNote ? "dt-apply-notes-error" : undefined}
                        value={candidateForm.coverNote}
                        onChange={(e) => updateCandidate("coverNote", e.target.value)}
                        placeholder="Link to Behance, Drive, or personal portfolio site..."
                        className="w-full bg-[#FAF4F7] border border-[#E8C8D4] text-[#1C1814] text-sm px-4 py-3 rounded-xl outline-none focus:border-[#C84A72]"
                        style={{ fontFamily: "Outfit, sans-serif" }}
                      />
                      {formErrors.coverNote && <p id="dt-apply-notes-error" className={ERROR_CLS}>{formErrors.coverNote}</p>}
                    </div>

                    {formErrors.submit && (
                      <div className="p-3 bg-red-100 border border-red-300 rounded-xl text-red-700 text-xs font-semibold">
                        {formErrors.submit}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#C84A72] hover:bg-[#A0305A] disabled:opacity-50 text-white font-semibold text-xs tracking-wider uppercase rounded-full py-4 transition-all cursor-pointer mt-2"
                      style={{ fontFamily: "Outfit, sans-serif" }}
                    >
                      {submitting ? 'SUBMITTING APPLICATION...' : 'SUBMIT APPLICATION'}
                    </button>
                  </form>
                )}
              </div>

            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <SakuraBurst />
      {/* Hero */}
      <section
        className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden"
        style={{ background: "linear-gradient(180deg, #FAF0F5 0%, #FAF6F8 100%)" }}
      >
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute top-0 left-1/3 w-[500px] h-[500px] opacity-30"
            style={{
              background: "radial-gradient(circle, #F5ABBE 0%, transparent 70%)",
              filter: "blur(90px)",
            }}
          />
          <div
            className="absolute top-32 right-1/3 w-[400px] h-[400px] opacity-25"
            style={{
              background: "radial-gradient(circle, #EDE0F5 0%, transparent 65%)",
              filter: "blur(80px)",
            }}
          />
        </div>

        <div className="relative max-w-5xl mx-auto px-6 lg:px-12 text-center">
          <span
            className="text-xs tracking-[0.28em] uppercase text-[#C84A72] font-semibold mb-5 inline-block"
            style={{ fontFamily: "Outfit, sans-serif" }}
          >
            Join Our Team
          </span>
          <h1
            className="text-5xl lg:text-6xl font-semibold text-[#1C1814] mb-6 leading-tight"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Build Your Career in{" "}
            <span style={{ fontStyle: "italic" }}>Creative Excellence</span>
          </h1>
          <p
            className="text-base lg:text-lg text-[#6B5D65] max-w-2xl mx-auto leading-relaxed"
            style={{ fontFamily: "Outfit, sans-serif", fontWeight: 300 }}
          >
            Be part of a team that brings ideas to life through multimedia
            storytelling, innovative campaigns, and award-winning creative work.
          </p>
        </div>
      </section>

      {/* Culture Section */}
      <section className="py-16 lg:py-24 bg-[#FAF4F7]">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center mb-20">
            <div>
              <span
                className="text-xs tracking-[0.25em] uppercase text-[#C84A72] font-medium mb-4 inline-block"
                style={{ fontFamily: "Outfit, sans-serif" }}
              >
                Our Culture
              </span>
              <h2
                className="text-4xl lg:text-5xl font-semibold text-[#1C1814] mb-6 leading-tight"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Where Creativity{" "}
                <span style={{ fontStyle: "italic" }}>Thrives</span>
              </h2>
              <p
                className="text-base text-[#6B5D65] leading-relaxed mb-6"
                style={{ fontFamily: "Outfit, sans-serif", fontWeight: 300 }}
              >
                At Dynamic Tree, we believe great work comes from passionate people
                who are empowered to take risks, experiment, and push creative
                boundaries. Our collaborative environment celebrates diverse
                perspectives and rewards bold thinking.
              </p>
              <p
                className="text-base text-[#6B5D65] leading-relaxed"
                style={{ fontFamily: "Outfit, sans-serif", fontWeight: 300 }}
              >
                From runway shows to digital campaigns, we work with leading brands
                and cultural institutions to create moments that matter. Join us and
                make your mark on the industry.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl overflow-hidden bg-[#F0D8E8]" style={{ aspectRatio: "3/4" }}>
                <img
                  src={model8}
                  alt="Dynamic Tree team collaboration"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-4 pt-8">
                <div className="rounded-2xl overflow-hidden bg-[#F0D8E8]" style={{ aspectRatio: "1/1" }}>
                  <img
                    src={model6}
                    alt="Creative team at work"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden bg-[#F0D8E8]" style={{ aspectRatio: "1/1" }}>
                  <img
                    src={model4}
                    alt="Behind the scenes production"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Benefits */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {BENEFITS.map((benefit, i) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={i}
                  className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 border border-[#E8C8D4]/40 hover:border-[#C84A72]/30 transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#F5E0EC] flex items-center justify-center mb-4">
                    <Icon size={20} className="text-[#C84A72]" />
                  </div>
                  <h3
                    className="text-lg font-semibold text-[#1C1814] mb-2"
                    style={{ fontFamily: "Outfit, sans-serif" }}
                  >
                    {benefit.title}
                  </h3>
                  <p
                    className="text-sm text-[#8A7078] leading-relaxed"
                    style={{ fontFamily: "Outfit, sans-serif", fontWeight: 300 }}
                  >
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Open Positions */}
      <section
        className="py-20 lg:py-28 relative overflow-hidden"
        style={{ background: "linear-gradient(180deg, #FAF4F7 0%, #F5EDF3 100%)" }}
      >
        <div className="max-w-5xl mx-auto px-6 lg:px-12">
          <div className="text-center mb-14">
            <span
              className="text-xs tracking-[0.25em] uppercase text-[#C84A72] font-medium mb-4 inline-block"
              style={{ fontFamily: "Outfit, sans-serif" }}
            >
              Open Positions
            </span>
            <h2
              className="text-4xl lg:text-5xl font-semibold text-[#1C1814] mb-4 leading-tight"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Current{" "}
              <span style={{ fontStyle: "italic" }}>Opportunities</span>
            </h2>
            <p
              className="text-base text-[#6B5D65] max-w-xl mx-auto leading-relaxed"
              style={{ fontFamily: "Outfit, sans-serif", fontWeight: 300 }}
            >
              Explore our open roles and find where your talents can make an impact.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {OPEN_POSITIONS.length === 0 && (
              <p className="text-center text-gray-500">There are no open roles right now. Send us your application anyway and we&apos;ll reach out when a fitting role opens.</p>
            )}
            {OPEN_POSITIONS.map((job, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-6 lg:p-8 border border-[#E8C8D4]/40 hover:border-[#C84A72]/40 hover:shadow-lg transition-all group"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <h3
                      className="text-xl lg:text-2xl font-semibold text-[#1C1814] mb-2 group-hover:text-[#C84A72] transition-colors"
                      style={{ fontFamily: "'Playfair Display', serif" }}
                    >
                      {job.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-[#8A7078]">
                      <span
                        className="flex items-center gap-1.5"
                        style={{ fontFamily: "Outfit, sans-serif" }}
                      >
                        <Briefcase size={14} />
                        {job.department}
                      </span>
                      <span
                        className="flex items-center gap-1.5"
                        style={{ fontFamily: "Outfit, sans-serif" }}
                      >
                        <Clock size={14} />
                        {job.type}
                      </span>
                      <span
                        className="flex items-center gap-1.5"
                        style={{ fontFamily: "Outfit, sans-serif" }}
                      >
                        <MapPin size={14} />
                        {job.location}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedJobForForm(job);
                      setFormSubmitted(false);
                      setFormErrors({});
                      window.scrollTo({ top: 0, behavior: "instant" });
                    }}
                    className="group/btn flex items-center gap-2 bg-[#C84A72] text-white text-sm font-medium px-6 py-2.5 rounded-full hover:bg-[#A0305A] transition-all self-start cursor-pointer"
                    style={{ fontFamily: "Outfit, sans-serif" }}
                  >
                    Apply Now
                    <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
                <p
                  className="text-sm text-[#6B5D65] leading-relaxed"
                  style={{ fontFamily: "Outfit, sans-serif", fontWeight: 300 }}
                >
                  {job.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 lg:py-28 bg-[#1C1814] relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div
            className="absolute top-0 left-0 w-full h-full"
            style={{
              backgroundImage: "radial-gradient(circle, #C84A72 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
        </div>
        <div className="relative max-w-4xl mx-auto px-6 lg:px-12 text-center">
          <h2
            className="text-4xl lg:text-5xl font-semibold text-white mb-6 leading-tight"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Don't See Your{" "}
            <span style={{ fontStyle: "italic" }}>Perfect Role?</span>
          </h2>
          <p
            className="text-base text-white/70 max-w-xl mx-auto mb-8 leading-relaxed"
            style={{ fontFamily: "Outfit, sans-serif", fontWeight: 300 }}
          >
            We're always looking for talented individuals. Send us your portfolio
            and let's explore how you can contribute to Dynamic Tree.
          </p>
          <button
            onClick={() => {
              if (onNavigate) onNavigate('inquire');
              else if (window.enterpriseNavigate) window.enterpriseNavigate('inquire');
            }}
            className="inline-flex items-center gap-2 bg-[#C84A72] text-white text-sm font-semibold px-8 py-3.5 rounded-full hover:bg-[#A0305A] transition-all duration-300 shadow-lg hover:shadow-xl cursor-pointer"
            style={{ fontFamily: "Outfit, sans-serif" }}
          >
            Submit Your Portfolio
            <ArrowRight size={15} />
          </button>
        </div>
      </section>
    </>
  );
}