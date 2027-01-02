import { getTurnstileToken, submitErrorMessage } from "@/lib/turnstile";
import { useState, useRef, useEffect } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams } from "react-router-dom";
import { Shield, Bug, Sparkles, Home, HardHat, Layers, Wind, PackageOpen, Grid3X3, ChevronRight, Upload, CheckCircle, X, Menu, Phone, Mail, MapPin, Send } from "lucide-react";
import { useServices } from "@/hooks/useServices";
import { useCareers } from "@/hooks/useCareers";
import { useContent } from "@/hooks/useContent";

// Home/careers copy is admin-editable: registry page 'swiftclear' (api/data/content-schema.json).
type TitledText = { title: string; desc: string };
import { useSiteSettings, companyContact, phoneParts, telHref, addressOneLine, mapEmbedSrc } from "@/hooks/useSiteSettings";
import { BlogBody } from "@/components/BlogBody";
import { useBlogPostParam } from "@/hooks/useBlogPostParam";
import { resumeFileError } from "@/lib/resumeFile";
import { ApplicantExtrasFields, useApplicantExtras } from "@/components/careers/ApplicantExtrasFields";
import { useFieldErrors } from "@/hooks/useFieldErrors";
import { emailError, nameError, phoneError, textError } from "@/lib/formValidation";
import { loadBlogList, useBlogBody } from "../../blogApi";
import { Helmet } from "react-helmet-async";
import { blogArticleUrl } from "@/lib/blogSeo";

// Asset imports
import logoNameImg from "../imports/SwiftClearBlogs/03bb49ece6b6df1464abea0f50bf17b4547eab39.png";
// Same artwork as the footer logo (18 KB webp, cached once) instead of a 171 KB PNG copy.
const logoSymbol = "/images/swiftclear-logo.webp";
// 800px webp of the 1536px pattern photo; it is drawn at 7% opacity.
const bgPattern = "/images/swiftclear-bg-pattern.webp";

// ─── Blog data (blog_posts via /api/blogs.php) ──────────────────────────────
// Articles used to be a hardcoded `blogs` array here. They now live in the
// database, tagged enterprise_slug='swiftclear'.

export type BlogRecord = {
  id: string;
  title: string;
  image: string;
  excerpt: string;
  content: string;
  readTime: string;
  date: string;
};

const BLOG_FALLBACK_IMAGE = "/imports/swiftclear-blog-1.webp";

const BLOGS_FALLBACK: BlogRecord[] = [
  {
    id: "why-disinfection-matters",
    title: "Why Regular Disinfection Matters More Than You Think",
    image: "/imports/swiftclear-blog-1.webp",
    excerpt: "Visible cleaning isn't enough: high-touch surfaces harbor active pathogens for up to 72 hours. Here is why hospital-grade EPA disinfection protects your family and workspace.",
    content: `Most people associate cleaning with what they can see — visible dust, grime, and clutter. But the real threats are invisible: bacteria, viruses, and fungi that colonize surfaces within hours of cleaning.

Studies by the CDC and WHO confirm that high-touch surfaces such as door handles, light switches, keyboards, and elevator buttons can harbor active pathogens for 24 to 72 hours. In offices and shared spaces, this creates a silent chain of transmission that conventional mopping and wiping simply cannot break.

Professional disinfection uses EPA-registered formulations at the correct dwell time — the duration the solution must remain wet on a surface to achieve the stated kill rate. Most consumer products are rinsed off too quickly or applied too sparsely to be effective. Our electrostatic spraying technology wraps coverage around objects from every angle, ensuring no surface is missed.

For households with children, the elderly, or immunocompromised individuals, scheduled disinfection isn't a luxury — it's a layer of protection that reduces sick days, medical costs, and anxiety. Businesses, meanwhile, demonstrate duty of care to employees and customers, reducing liability and boosting confidence.

The takeaway: regular disinfection, done correctly with professional-grade products, is the single highest-impact service you can invest in for the health of your space. Swift Clear recommends quarterly disinfection for homes and monthly for commercial properties with high foot traffic.`,
    readTime: "5 min read",
    date: "August 2026",
  },
  {
    id: "pest-control-guide",
    title: "The Complete Guide to Pest Prevention in Philippine Homes",
    image: "/imports/swiftclear-blog-2.webp",
    excerpt: "The Philippine tropical climate fosters year-round breeding of termites, rodents, and cockroaches. Discover how integrated pest management protects your property before infestation strikes.",
    content: `The tropical climate of the Philippines creates ideal breeding conditions for cockroaches, termites, rodents, and mosquitoes year-round. Understanding their behavior is the first step to keeping them out.

Cockroaches thrive in warm, moist environments and are primarily nocturnal. Seeing one during the day is a strong indicator of a heavy infestation, as daytime sightings mean the colony has grown large enough to push individuals out of hiding. They contaminate food, trigger asthma, and carry E. coli and Salmonella.

Termites, often called silent destroyers, can hollow out structural wood for years before detection. Subterranean termites build mud tubes along walls and foundations; drywood termites leave behind frass (powdery droppings). Annual inspections are essential in wooden or mixed-construction homes.

Rodents — primarily the Philippine brown rat and roof rat — enter through gaps as small as 20mm. They gnaw electrical wiring (a leading cause of house fires), contaminate pantries, and carry leptospirosis.

Mosquitoes breed in as little as a tablespoon of standing water. Eliminating breeding sites — flower pot saucers, unused containers, clogged gutters — is as important as chemical treatment.

Our integrated pest management approach combines inspection, targeted treatment, and prevention planning. We don't just eliminate current infestations — we identify and seal entry points, recommend environmental modifications, and schedule follow-up visits to ensure lasting results.`,
    readTime: "5 min read",
    date: "August 2026",
  },
  {
    id: "deep-cleaning-fabrics",
    title: "What Lives Inside Your Sofa, Mattress, and Carpets",
    image: "/imports/swiftclear-blog-3.webp",
    excerpt: "Mattresses and carpets harbor over 10 million dust mites, pet dander, and allergen proteins. Learn how steam extraction restores indoor air purity and eliminates microscopic threats.",
    content: `Your upholstered furniture and carpets are home to millions of dust mites, dead skin cells, pet dander, and potentially mold spores. Here's what professional deep cleaning removes — and why it matters.

Dust mites are microscopic arachnids that feed on shed human skin cells. A single mattress can harbor up to 10 million dust mites. Their feces contain a protein that is one of the most common indoor allergens, triggering rhinitis, eczema, and asthma attacks. Vacuuming alone doesn't remove them; you need the heat and extraction pressure of professional steam cleaning.

Carpets and rugs act as filters for indoor air, trapping particulates as air circulates. Over time, they become saturated and begin releasing those particles back into the breathing zone.

Pet dander — tiny, lightweight flecks of skin from cats and dogs — is buoyant and clings to upholstery fibers electrostatically. Standard washing won't remove it; enzymatic pre-treatments are required to break down protein bonds.

Mold can grow inside mattress padding and sofa cushions when moisture from sweat, spills, or humidity is trapped. Mold exposure is linked to respiratory illness, headaches, and fatigue.

Our deep cleaning process begins with a thorough pre-inspection and dry vacuuming, followed by targeted pre-treatment of stains and contamination zones. Hot-water extraction kills dust mites and bacteria on contact. We finish with a deodorizing treatment and, optionally, a fabric protector that repels future spills. Most fabrics are dry within 2–4 hours.`,
    readTime: "5 min read",
    date: "August 2026",
  },
  {
    id: "aircon-maintenance",
    title: "How Often Should You Clean Your Air Conditioner — And Why It Matters",
    image: "/imports/swiftclear-blog-4.webp",
    excerpt: "Dirty air conditioner coils increase electricity bills by 15% and circulate hidden mold spores. Learn the recommended professional cleaning schedule for optimal air purity and unit longevity.",
    content: `An air conditioner with dirty filters works harder, uses more electricity, cools less effectively, and blows contaminated air into your space. The solution is simpler than you think.

Air conditioners don't just cool air — they filter it, removing dust, pollen, and particulates as air passes through the evaporator coils. Over time, that debris accumulates and restricts airflow. A unit with a dirty filter uses 5–15% more electricity for the same output. In the Philippines, where air conditioners run for 8–16 hours daily, that adds meaningfully to monthly electricity bills.

Dirty coils are the leading cause of air conditioner failure. Accumulated grime acts as an insulating layer that prevents proper heat exchange, causing the compressor to work at elevated temperatures and pressure. Compressors are the most expensive component to replace — often costing 60–80% of a new unit.

Mold and bacteria that grow on wet evaporator coils get blown directly into the room with every cycle. This explains why air-conditioned rooms often smell musty and why people in heavily air-conditioned offices suffer disproportionately from respiratory infections.

Our recommended schedule:
- **Filter cleaning**: every 2–4 weeks (you can do this yourself between professional visits)
- **Full professional cleaning** (coils, drain pan, blower fan): every 3 months for daily-use units
- **Annual refrigerant check and electrical inspection**: once per year

Our technicians clean and disinfect every internal component, check refrigerant charge and electrical connections, test performance, and advise on any parts approaching end of life. A properly maintained air conditioner runs 20–30% more efficiently and lasts 5–8 years longer.`,
    readTime: "5 min read",
    date: "August 2026",
  },
];

let blogCache: BlogRecord[] | null = null;
let blogRequest: Promise<BlogRecord[]> | null = null;

function loadBlogs(): Promise<BlogRecord[]> {
  if (blogCache) return Promise.resolve(blogCache);
  if (!blogRequest) {
    blogRequest = loadBlogList("swiftclear")
      .then((rows) => {
        return rows.map((p): BlogRecord => ({
          id: String(p.slug || p.id),
          title: p.title,
          image: p.cover_image_url || BLOG_FALLBACK_IMAGE,
          excerpt: p.excerpt || "",
          content: p.content || p.excerpt || "",
          readTime: p.read_time || "5 min read",
          date: p.published_at
            ? new Date(String(p.published_at).replace(" ", "T")).toLocaleDateString("en-US", { month: "long", year: "numeric" })
            : "",
        }));
      })
      .then((rows) => {
        blogCache = rows;
        return rows;
      })
      .catch(() => {
        blogRequest = null;
        return [];
      });
  }
  return blogRequest;
}

/** `loaded`: the API has answered, so a deep-linked post that isn't in `blogs` really doesn't exist. */
function useBlogs(): { blogs: BlogRecord[]; loaded: boolean } {
  const [blogs, setBlogs] = useState<BlogRecord[]>(blogCache && blogCache.length > 0 ? blogCache : BLOGS_FALLBACK);
  const [loaded, setLoaded] = useState(blogCache !== null);
  useEffect(() => {
    let mounted = true;
    loadBlogs().then((rows) => {
      if (!mounted) return;
      if (rows.length > 0) setBlogs(rows);
      setLoaded(true);
    });
    return () => {
      mounted = false;
    };
  }, []);
  return { blogs, loaded };
}

// ─── Careers & services (authored in the admin portal) ──────────────────────

// Presentation-only icons, keyed by service title.
const SERVICE_ICONS = {
  "Disinfection & Sanitation": Shield,
  "Pest Control Service": Bug,
  "Basic Cleaning": Sparkles,
  "General Cleaning": Home,
  "Post-Construction Cleaning": HardHat,
  "Deep Cleaning": Layers,
  "Aircon Cleaning, Repair & Installation": Wind,
  "Decluttering Service": PackageOpen,
  "Floor Scrubbing, Polishing & Waxing": Grid3X3,
};

/** Presentation icon for a service title, with a neutral fallback. */
function serviceIcon(title: string): typeof Shield {
  return Object.entries(SERVICE_ICONS).find(([key]) => key === title)?.[1] ?? Sparkles;
}

function toServiceView(item: any) {
  return {
    id: String(item.id),
    title: item.title,
    icon: serviceIcon(item.title),
    // `long` is the detail body, `short` the card teaser.
    long: item.description || item.summary || "",
    short: item.summary || item.description || "",
  };
}

function toPositionView(job: any) {
  return {
    id: String(job.id),
    title: job.title,
    type: job.type,
    desc: job.description || "",
    require_photo: Number(job.require_photo) || 0,
    ask_portfolio: Number(job.ask_portfolio) || 0,
  };
}

const SERVICES_FALLBACK = [
  { id: "disinfection", title: "Disinfection & Sanitation", summary: "Professional-grade disinfection that eliminates 99.9% of bacteria, viruses, and pathogens from all surfaces.", description: "Our disinfection and sanitation service uses hospital-grade EPA-approved solutions combined with electrostatic spraying technology to ensure complete coverage. We treat every surface — high-touch points, floors, ceilings, and HVAC vents — giving you a space that is not just clean but truly safe. Ideal for offices, healthcare facilities, schools, food establishments, and residential homes." },
  { id: "pest-control", title: "Pest Control Service", summary: "Targeted elimination of cockroaches, rodents, termites, mosquitoes, bedbugs, and all common pests.", description: "Swift Clear's integrated pest management begins with a thorough inspection to identify species, entry points, and infestation severity. We then apply targeted treatments and provide a prevention plan to stop re-infestation. All chemicals used are child- and pet-safe when dry." },
  { id: "basic-cleaning", title: "Basic Cleaning", summary: "Routine surface cleaning, dusting, mopping, and sanitizing for a consistently tidy space.", description: "Our basic cleaning covers all the essentials: dusting surfaces and furniture, wiping down countertops and appliances, vacuuming or sweeping floors, mopping, cleaning bathrooms, emptying bins, and tidying common areas. Perfect as a regular weekly or bi-weekly maintenance schedule to keep your home or office consistently presentable." },
  { id: "general-cleaning", title: "General Cleaning", summary: "A thorough top-to-bottom clean covering every room, surface, and corner of your property.", description: "Going beyond the basics, our general cleaning service addresses every room and surface in your property. Cleaners scrub tiles, clean inside appliances, wipe cabinet interiors, wash windows from inside, detail baseboards, and remove grime build-up in hard-to-reach areas. Recommended for monthly upkeep or before/after hosting events." },
  { id: "post-construction", title: "Post-Construction Cleaning", summary: "Specialized removal of construction dust, debris, paint splatters, and residue after renovation or building work.", description: "Construction leaves behind fine dust that infiltrates every crack, along with paint splatters, adhesive residue, and debris. Our post-construction team uses industrial-grade equipment — HEPA vacuums, grout cleaners, and solvents — to restore the space to move-in condition. We handle residential renovations, commercial fit-outs, and new builds." },
  { id: "deep-cleaning", title: "Deep Cleaning", summary: "Intensive fabric cleaning for carpets, rugs, couches, chairs, curtains, mattresses, and upholstery.", description: "Our deep cleaning service targets embedded dirt, allergens, dust mites, pet dander, and stains inside fabrics and upholstery. Using hot-water extraction (steam cleaning) and professional dry-cleaning agents, we restore carpets, rugs, sofas, armchairs, curtains, and mattresses to near-original condition. Service includes pre-treatment of stubborn stains and a deodorizing finish." },
  { id: "aircon", title: "Aircon Cleaning, Repair & Installation", summary: "Full aircon service: cleaning, maintenance, troubleshooting, repair, and new unit installation.", description: "A dirty or malfunctioning air conditioner wastes energy and circulates contaminants. Swift Clear's certified technicians clean filters, coils, drain pans, and blower fans; recharge refrigerant; diagnose electrical and mechanical issues; and perform full system installations for split-type, window-type, and cassette units. We service all major brands." },
  { id: "decluttering", title: "Decluttering Service", summary: "Organized removal and proper disposal of unwanted items, junk, and clutter from any space.", description: "Our decluttering team works with you to sort, categorize, and decide what stays, what gets donated, and what gets disposed of — responsibly. We haul away junk, arrange items logically, and can coordinate with recycling or donation centers. This service pairs perfectly with a deep clean or move-out clean to fully reset a space." },
  { id: "floor", title: "Floor Scrubbing, Polishing & Waxing", summary: "Professional restoration and protection of all hard floor types: tiles, marble, wood, vinyl, and concrete.", description: "Floors take the most abuse in any property. Our floor care service begins with heavy-duty scrubbing to strip old wax, stains, and embedded grime, followed by machine polishing to restore sheen, then a protective wax or sealant coat that repels dirt and makes future maintenance easier. We work on ceramic tile, marble, granite, hardwood, vinyl, and polished concrete." },
];

const POSITIONS_FALLBACK = [
  { id: "cleaning-technician", title: "Cleaning Technician", type: "Full-time", description: "Perform residential and commercial cleaning services including basic, general, deep, and post-construction cleaning. Must be physically fit, detail-oriented, and comfortable using professional equipment." },
  { id: "pest-control-specialist", title: "Pest Control Specialist", type: "Full-time", description: "Conduct pest inspections, apply treatments, and advise clients on prevention strategies. TESDA certification in pest management is an advantage. Training provided for the right candidate." },
  { id: "aircon-technician", title: "Aircon Service Technician", type: "Full-time", description: "Install, repair, and maintain air conditioning units of all types. Must be TESDA-certified or have verifiable field experience. Refrigerant handling certification is required." },
];

// ─── Data ───────────────────────────────────────────────────────────────────

;

;

;

// ─── Shared Components ───────────────────────────────────────────────────────

function SanitationParticles() {
  // Only mount the particles while the backdrop is on screen, halve them on phones, and
  // skip them entirely under reduced motion. They animate `transform`/`opacity` strings,
  // which motion hands to the Web Animations API (compositor); separate x/y/scale values
  // would run a JS loop that restyles the page every frame.
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduceMotion = useReducedMotion();
  const [count] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches ? 7 : 14,
  );
  const particles = inView && !reduceMotion ? Array.from({ length: count }) : [];
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden z-0">
      {particles.map((_, i) => {
        const size = 16 + (i % 5) * 14;
        const left = (i * 7.5 + 5) % 90;
        const duration = 12 + (i % 4) * 5;
        const delay = (i % 6) * 1.5;
        const drift = i % 2 === 0 ? 40 : -40;
        // Linear rise -1000px and drift ±40px, sampled at the 4 scale/opacity keyframes.
        const at = (t: number, scale: number) => `translate(${drift * t}px, ${-1000 * t}px) scale(${scale})`;
        return (
          <motion.div
            key={i}
            className="absolute rounded-full border border-sky-300/40 bg-gradient-to-tr from-sky-200/30 via-[#0F4CBF]/10 to-white/60 shadow-[0_0_15px_rgba(15,76,191,0.15)]"
            style={{
              width: size,
              height: size,
              left: `${left}%`,
              bottom: `-60px`,
            }}
            animate={{
              transform: [at(0, 0.8), at(1 / 3, 1.2), at(2 / 3, 0.9), at(1, 0.6)],
              opacity: [0, 0.7, 0.8, 0],
            }}
            transition={{
              duration,
              repeat: Infinity,
              delay,
              ease: "linear",
            }}
          />
        );
      })}
    </div>
  );
}

function BgDecor() {
  return (
    <>
      <SanitationParticles />
      <img
        src={bgPattern}
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.07]"
      />
      <div className="pointer-events-none absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-b from-[#0F4CBF]/30 to-white/0" />
      <div className="pointer-events-none absolute top-1/3 -left-32 w-[500px] h-[500px] rounded-full bg-gradient-to-b from-[#0F4CBF]/20 to-white/0" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full bg-gradient-to-b from-[#02289C]/15 to-white/0" />
    </>
  );
}

function Navbar({ active, setPage }: { active: "home" | "services" | "blogs" | "careers"; setPage?: (p: any) => void }) {
  if (setPage) return null;
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { label: "Home", to: "/home", key: "home" },
    { label: "Services", to: "/services", key: "services" },
    { label: "Blogs", to: "/blogs", key: "blogs" },
    { label: "Careers", to: "/careers", key: "careers" },
  ];
  return (
    <nav className="w-full flex items-center justify-between px-6 py-4 relative z-50">
      <Link to="/" className="flex items-center gap-3 bg-[#0F4CBF]/20 rounded-full px-4 py-2 backdrop-blur-sm border border-white/10">
        <div className="w-8 h-8 rounded-full bg-[#0F4CBF] flex items-center justify-center overflow-hidden">
          <img src={logoSymbol} alt="Swift Clear" className="w-6 h-4 object-contain" />
        </div>
        <img src={logoNameImg} alt="Swift Clear" className="h-7 object-contain" />
      </Link>
      {/* Desktop nav */}
      <div className="hidden md:flex items-center gap-8 bg-[#02289C]/30 rounded-full px-8 py-3 backdrop-blur-sm border border-white/10">
        {links.map((l) => (
          <Link
            key={l.key}
            to={l.to}
            className={`font-['Roboto',sans-serif] font-extrabold text-sm tracking-wide transition-colors ${
              active === l.key ? "text-white" : "text-white/60 hover:text-white"
            }`}
          >
            {l.label}
          </Link>
        ))}
      </div>
      {/* Mobile hamburger */}
      <button
        className="md:hidden text-white bg-[#02289C]/40 rounded-full p-2"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle menu"
      >
        {menuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>
      {menuOpen && (
        <div className="absolute top-full right-4 mt-2 bg-[#001450] rounded-2xl p-4 flex flex-col gap-3 shadow-xl border border-white/10 min-w-[160px]">
          {links.map((l) => (
            <Link
              key={l.key}
              to={l.to}
              onClick={() => setMenuOpen(false)}
              className={`font-['Roboto',sans-serif] font-extrabold text-sm tracking-wide py-1 transition-colors ${
                active === l.key ? "text-white" : "text-white/60 hover:text-white"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}

// ─── Pages ───────────────────────────────────────────────────────────────────

const circles = [
  { size: "140vw", color: "#0A2160" },
  { size: "120vw", color: "#0F4CBF" },
  { size: "100vw", color: "#1D5CD4" },
  { size: "82vw",  color: "#3B76EC" },
  { size: "66vw",  color: "#7DA6FD" },
  { size: "50vw",  color: "#D4E2FF" },
];

function FrontPage({ onEnter, setPage }: { onEnter?: () => void; setPage?: (p: string) => void }) {
  const navigate = useNavigate();

  const handleEnter = () => {
    if (onEnter) {
      onEnter();
    } else if (setPage) {
      setPage("home");
    } else {
      navigate("/home");
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center bg-[#000E37]">
      {/* Concentric circles — pop in one by one from outermost to innermost */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {circles.map((c, i) => (
          <motion.div
            key={c.color}
            className="absolute rounded-full"
            style={{ width: c.size, height: c.size, backgroundColor: c.color }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              delay: i * 0.13,
              duration: 0.45,
              ease: [0.34, 1.56, 0.64, 1],
            }}
          />
        ))}
      </div>

      {/* Nav overlay */}
      {!setPage && (
        <motion.div
          className="absolute top-0 left-0 right-0 flex items-center justify-between px-6 py-4 z-10"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: circles.length * 0.13 + 0.1, duration: 0.4 }}
        >
          <div className="bg-white/10 rounded-full px-4 py-2 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#0F4CBF] flex items-center justify-center overflow-hidden">
              <img src={logoSymbol} alt="" className="w-6 h-4 object-contain" />
            </div>
            <img src={logoNameImg} alt="Swift Clear" className="h-7 object-contain" />
          </div>
          <div className="hidden md:flex items-center gap-8 bg-white/10 rounded-full px-8 py-3">
            {["Home", "Services", "Blogs", "Careers"].map((t) => (
              <Link key={t} to={t === "Home" ? "/home" : `/${t.toLowerCase()}`} className="font-['Roboto',sans-serif] font-extrabold text-[#96B0FF] text-sm hover:text-white transition-colors">
                {t}
              </Link>
            ))}
          </div>
        </motion.div>
      )}

      {/* Hero card */}
      <motion.div
        className="relative z-10 flex flex-col items-center text-center px-4"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: circles.length * 0.13 + 0.25, duration: 0.5, ease: "easeOut" }}
      >
        <div className="bg-[#0F4CBF] rounded-2xl p-6 mb-8 shadow-2xl">
          <img src={logoSymbol} alt="Swift Clear logo" className="w-40 h-28 object-contain" />
        </div>
        <h1 className="font-['Source_Code_Pro',monospace] font-extrabold text-white text-5xl md:text-7xl drop-shadow-lg mb-4">
          It Matters.
        </h1>
        <p className="font-['Source_Code_Pro',monospace] font-semibold text-white/90 text-base md:text-lg max-w-xl mb-10 drop-shadow">
          {"It's not only disinfection; It's about safety, protection & saving lives. Leave it to the expert!"}
        </p>
        <button
          onClick={handleEnter}
          className="bg-white/10 border border-[#4876FF]/60 rounded-full px-12 py-4 font-['Source_Code_Pro',monospace] font-extrabold text-[#4876FF] text-2xl hover:bg-[#4876FF]/20 transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-[0_0_30px_rgba(72,118,255,0.4)]"
        >
          ENTER
        </button>
      </motion.div>
    </div>
  );
}

function HomePage({ setPage }: { setPage?: (p: string) => void }) {
  const { services: rawServices } = useServices("swiftclear", SERVICES_FALLBACK);
  const services = rawServices.map(toServiceView);
  const { content } = useContent("swiftclear");
  const handleScrollDown = () => {
    const el = document.getElementById("swiftclear-main-content");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="relative min-h-screen bg-white overflow-hidden">
      {/* 1. HERO VIEW WITH CONCENTRIC CIRCLE POP-IN ANIMATION */}
      <section className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center bg-[#000E37] text-center px-4">
        {/* Concentric circles — pop in one by one from outermost to innermost */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {circles.map((c, i) => (
            <motion.div
              key={c.color}
              className="absolute rounded-full"
              style={{ width: c.size, height: c.size, backgroundColor: c.color }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                delay: i * 0.13,
                duration: 0.45,
                ease: [0.34, 1.56, 0.64, 1],
              }}
            />
          ))}
        </div>

        {/* Hero card */}
        <motion.div
          className="relative z-10 flex flex-col items-center text-center px-4 max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: circles.length * 0.13 + 0.25, duration: 0.5, ease: "easeOut" }}
        >
          <div className="bg-white/70 border border-white/90 rounded-2xl p-2.5 mb-8 shadow-[0_15px_35px_rgba(15,76,191,0.14)] backdrop-blur-xl hover:scale-105 transition-transform duration-300">
            <img src={logoSymbol} alt="Swift Clear logo" className="w-56 sm:w-64 md:w-72 h-36 sm:h-40 md:h-44 object-contain" />
          </div>

          <h1 className="bg-gradient-to-r from-[#000F98] via-[#0F4CBF] to-[#02289C] bg-clip-text text-transparent font-sans font-black text-6xl sm:text-7xl md:text-8xl tracking-tight mb-6 drop-shadow-sm">
            <span className="sr-only">SwiftClear facility cleaning, disinfection and pest control services. </span>
            {content.hero_title as string}
          </h1>

          <div className="bg-white/70 border border-white/90 backdrop-blur-xl rounded-2xl px-8 py-5 mb-10 max-w-2xl shadow-[0_10px_25px_rgba(15,76,191,0.08)]">
            <p className="font-sans font-semibold text-[#001450] text-base sm:text-lg md:text-xl leading-relaxed tracking-wide">
              {content.hero_text as string}
            </p>
          </div>

          <button
            onClick={handleScrollDown}
            className="bg-[#0F4CBF] hover:bg-[#02289C] text-white font-sans font-bold text-xs sm:text-sm tracking-[0.25em] uppercase rounded-full px-9 py-4 shadow-[0_10px_25px_rgba(15,76,191,0.35)] hover:shadow-[0_15px_35px_rgba(15,76,191,0.5)] hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2.5 cursor-pointer group"
          >
            <span>EXPLORE SERVICES</span>
            <ChevronRight className="rotate-90 text-white group-hover:translate-y-0.5 transition-transform" size={18} />
          </button>
        </motion.div>
      </section>

      {/* 2. MAIN CONTENT SECTION - LIGHT CLEAN THEME */}
      <div id="swiftclear-main-content" className="relative z-10 min-h-screen bg-gradient-to-b from-[#EEF4FF] via-[#F6F9FF] to-white text-slate-800 px-6 py-20">
        <BgDecor />
        <Navbar active="home" setPage={setPage} />
        
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16 max-w-3xl mx-auto"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#0F4CBF]/10 border border-[#0F4CBF]/30 text-[#0F4CBF] font-sans font-semibold text-xs tracking-[0.25em] uppercase mb-4 shadow-sm">
              {content.intro_badge as string}
            </span>
            {/* h2: the hero's "It Matters." is the page's one h1 */}
            <h2 className="font-sans font-extrabold text-4xl sm:text-6xl md:text-7xl text-[#000F98] tracking-tight mb-4 drop-shadow-sm">
              Swift<span className="text-[#0F4CBF]">Clear</span>
            </h2>
            <p className="font-sans font-semibold text-[#0F4CBF] text-lg md:text-xl mb-6 tracking-wide">
              {content.intro_tagline as string}
            </p>
            <p className="font-sans text-slate-600 text-base md:text-lg leading-relaxed">
              {content.intro_text as string}
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <button
                onClick={() => setPage ? setPage("services") : null}
                className="px-8 py-3.5 bg-[#0F4CBF] hover:bg-[#02289C] text-white font-sans font-bold text-xs sm:text-sm tracking-[0.25em] uppercase rounded-full shadow-[0_8px_25px_rgba(15,76,191,0.3)] hover:shadow-[0_12px_30px_rgba(15,76,191,0.45)] hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2.5 cursor-pointer group"
              >
                <span>OUR SERVICES</span>
                <ChevronRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => setPage ? setPage("blogs") : null}
                className="px-8 py-3.5 bg-white border border-[#0F4CBF]/40 hover:border-[#0F4CBF] text-[#0F4CBF] hover:bg-[#0F4CBF]/5 font-sans font-semibold text-xs sm:text-sm tracking-[0.25em] uppercase rounded-full shadow-sm hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
              >
                READ OUR BLOG
              </button>
            </div>
          </motion.div>

          {/* Key Trust Stats Banner */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-20"
          >
            {(content.stats as { stat: string; label: string }[]).map((st, i) => (
              <div key={i} className="bg-gradient-to-b from-white/95 to-white/85 rounded-3xl p-6 text-center shadow-[0_10px_35px_rgba(15,76,191,0.06)] hover:shadow-[0_20px_45px_rgba(15,76,191,0.16)] hover:-translate-y-1.5 transition-all duration-300">
                <div className="font-sans font-black text-3xl sm:text-4xl text-[#000F98] mb-1">{st.stat}</div>
                <div className="font-sans font-semibold text-slate-600 text-xs sm:text-sm uppercase tracking-wider">{st.label}</div>
              </div>
            ))}
          </motion.div>

          {/* Service cards preview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
            {services.slice(0, 6).map((s, idx) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 35, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ delay: idx * 0.08, duration: 0.45 }}
                  onClick={() => setPage ? setPage("services") : null}
                  className="bg-gradient-to-b from-white/95 to-white/85 rounded-3xl p-7 shadow-[0_12px_35px_rgba(15,76,191,0.06)] hover:shadow-[0_22px_50px_rgba(15,76,191,0.16)] hover:-translate-y-2 transition-all duration-500 group cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="w-14 h-14 bg-gradient-to-br from-[#0F4CBF] to-[#02289C] rounded-2xl flex items-center justify-center mb-5 text-white shadow-md group-hover:scale-110 transition-transform">
                      <Icon className="text-white" size={28} />
                    </div>
                    <h3 className="font-sans font-bold text-[#000F98] text-xl mb-3 tracking-wide group-hover:text-[#0F4CBF] transition-colors">{s.title}</h3>
                    <p className="font-sans text-slate-600 text-sm leading-relaxed mb-6">{s.short}</p>
                  </div>
                  <div className="flex items-center gap-2 text-[#0F4CBF] font-sans font-semibold text-xs tracking-wider uppercase group-hover:translate-x-1 transition-transform">
                    <span>Learn More</span>
                    <ChevronRight size={16} />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Why choose us */}
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-gradient-to-r from-[#000F98] via-[#0F4CBF] to-[#02289C] rounded-3xl p-10 md:p-12 text-center text-white shadow-[0_20px_45px_rgba(15,76,191,0.2)]"
          >
            <span className="inline-block px-3.5 py-1 rounded-full bg-white/15 text-white font-sans font-semibold text-xs tracking-[0.2em] uppercase mb-3">
              GUARANTEED EXCELLENCE
            </span>
            <h2 className="font-sans font-extrabold text-3xl md:text-4xl text-white tracking-tight mb-4">Why Choose SwiftClear?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
              {(content.why_items as TitledText[]).map((item, i) => (
                <div key={i} className="bg-white/10 rounded-2xl p-7 text-left hover:bg-white/15 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white mb-4 font-bold text-sm">✓</div>
                  <h4 className="font-sans font-bold text-white text-lg mb-2">{item.title}</h4>
                  <p className="font-sans text-white/90 text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function ServicesPage({ setPage }: { setPage?: (p: string) => void }) {
  const { services: rawServices } = useServices("swiftclear", SERVICES_FALLBACK);
  const services = rawServices.map(toServiceView);
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#EEF4FF] via-[#F6F9FF] to-white text-slate-800 overflow-hidden">
      <BgDecor />
      <Navbar active="services" setPage={setPage} />
      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-32 md:pt-40 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16 max-w-3xl mx-auto"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#0F4CBF]/10 text-[#0F4CBF] font-sans font-semibold text-xs tracking-[0.25em] uppercase mb-4 shadow-sm">
            Full Service Portfolio
          </span>
          <h1 className="font-sans font-extrabold text-4xl sm:text-6xl md:text-7xl text-[#000F98] tracking-tight mb-4 drop-shadow-sm">
            Our <span className="text-[#0F4CBF]">Services</span>
          </h1>
          <p className="font-sans font-medium text-slate-600 text-lg md:text-xl leading-relaxed">
            Everything your residential, commercial, or industrial space needs — executed with hospital-grade precision.
          </p>
        </motion.div>
        <div className="space-y-8">
          {services.map((s, i) => {
            const Icon = s.icon;
            const isEven = i % 2 === 0;
            return (
              <motion.div
                id={s.id}
                key={s.id}
                initial={{ opacity: 0, y: 35, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: i * 0.08, duration: 0.45 }}
                className={`flex flex-col ${isEven ? "md:flex-row" : "md:flex-row-reverse"} items-center gap-8 bg-gradient-to-b from-white/95 to-white/85 rounded-3xl p-8 md:p-10 shadow-[0_12px_35px_rgba(15,76,191,0.06)] hover:shadow-[0_22px_50px_rgba(15,76,191,0.16)] hover:-translate-y-1.5 transition-all duration-500`}
              >
                <div className="flex-shrink-0">
                  <div className="w-24 h-24 md:w-28 md:h-28 bg-gradient-to-br from-[#0F4CBF] to-[#02289C] rounded-2xl flex items-center justify-center text-white shadow-lg">
                    <Icon className="text-white" size={48} />
                  </div>
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h2 className="font-sans font-extrabold text-2xl md:text-3xl text-[#000F98] mb-3 tracking-wide">{s.title}</h2>
                  <p className="font-sans text-slate-600 text-base md:text-lg leading-relaxed mb-6">{s.long}</p>
                  <button
                    onClick={() => setPage ? setPage("inquire") : null}
                    className="inline-flex items-center gap-2 bg-[#0F4CBF] hover:bg-[#02289C] text-white font-sans font-bold text-xs tracking-[0.2em] uppercase rounded-full px-7 py-3.5 shadow-[0_8px_20px_rgba(15,76,191,0.3)] hover:shadow-[0_12px_28px_rgba(15,76,191,0.45)] transition-all cursor-pointer"
                  >
                    <span>BOOK SERVICE</span> <ChevronRight size={16} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function BlogsPage({ setPage }: { setPage?: (p: string) => void }) {
  // The open article lives in the URL (?post=<slug>): shareable, survives refresh, Back/Esc close it.
  const { postSlug, openPost, closePost, postLink } = useBlogPostParam();
  const { blogs, loaded } = useBlogs();

  if (postSlug) {
    if (!loaded) return <div className="min-h-screen bg-[#EEF4FF]" role="status" aria-label="Loading article" />;
    return <BlogDetailPage blog={blogs.find((b) => b.id === postSlug)} onSelectBlog={openPost} onBack={closePost} setPage={setPage} />;
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#EEF4FF] via-[#F6F9FF] to-white text-slate-800 overflow-hidden">
      <BgDecor />
      <Navbar active="blogs" setPage={setPage} />
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-32 md:pt-40 pb-20 w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16 max-w-4xl mx-auto"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#0F4CBF]/10 text-[#0F4CBF] font-sans font-semibold text-xs tracking-[0.25em] uppercase mb-4 shadow-sm">
            Knowledge &amp; Insights
          </span>
          <h1 className="font-sans font-extrabold text-4xl sm:text-6xl md:text-7xl text-[#000F98] tracking-tight mb-4 drop-shadow-sm">
            Swift<span className="text-[#0F4CBF]">Clear</span> Insights
          </h1>
          <p className="font-sans font-medium text-slate-600 text-lg md:text-xl leading-relaxed">
            Expert guidance on medical-grade disinfection, pest management, indoor air purity, and safety protocols.
          </p>
        </motion.div>

        {/* Responsive Full-Width Blog Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {blogs.map((blog, idx) => (
            <motion.div
              key={blog.id}
              initial={{ opacity: 0, y: 35, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: idx * 0.1, duration: 0.45 }}
              className="bg-gradient-to-b from-white/95 to-white/85 rounded-3xl overflow-hidden shadow-[0_12px_35px_rgba(15,76,191,0.06)] hover:shadow-[0_22px_50px_rgba(15,76,191,0.16)] hover:-translate-y-2 transition-all duration-500 group flex flex-col justify-between"
            >
              {/* Image Container */}
              <div className="relative h-60 w-full overflow-hidden bg-[#EEF4FF]">
                <img src={blog.image} alt={blog.title} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-4 left-4">
                  <span className="inline-block px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[#0F4CBF] font-sans font-extrabold text-xs tracking-[0.15em] uppercase shadow-sm">
                    EXPERT GUIDE
                  </span>
                </div>
              </div>

              {/* Content Body */}
              <div className="p-7 md:p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-slate-400 font-sans text-xs mb-3 font-semibold">
                    <span>5 min read</span> • <span>Updated August 2026</span>
                  </div>
                  <h2 className="font-sans font-extrabold text-xl md:text-2xl text-[#000F98] mb-3 leading-snug group-hover:text-[#0F4CBF] transition-colors">
                    {blog.title}
                  </h2>
                  <p className="font-sans text-slate-600 text-sm leading-relaxed line-clamp-3 mb-6">
                    {blog.excerpt}
                  </p>
                </div>
                <div>
                  <a
                    {...postLink(blog.id)}
                    className="w-full inline-flex items-center justify-center gap-2 bg-[#0F4CBF] hover:bg-[#02289C] text-white font-sans font-bold text-xs tracking-[0.2em] uppercase rounded-full py-3.5 shadow-[0_8px_20px_rgba(15,76,191,0.25)] hover:shadow-[0_12px_28px_rgba(15,76,191,0.4)] transition-all cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4CBF]"
                  >
                    <span>READ ARTICLE</span><span className="sr-only">: {blog.title}</span> <ChevronRight size={16} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BlogDetailPage({ blog, onSelectBlog, onBack, setPage }: { blog?: BlogRecord; onSelectBlog?: (id: string) => void; onBack?: () => void; setPage?: (p: string) => void }) {
  const { slug } = useParams<{ slug: string }>();
  const { blogs } = useBlogs();
  const activeBlog = blog ?? (slug ? blogs.find((b) => b.id === slug) : undefined);
  const navigate = useNavigate();
  // The list has no bodies; the article text is fetched when the post is opened (id = slug).
  const body = useBlogBody(activeBlog?.id, activeBlog?.content ?? "");

  if (!activeBlog) {
    return (
      <div className="relative min-h-screen bg-gradient-to-b from-[#EEF4FF] via-[#F6F9FF] to-white text-slate-800 overflow-hidden">
        <BgDecor />
        <Navbar active="blogs" setPage={setPage} />
        <div className="relative z-10 max-w-3xl mx-auto px-6 pt-40 pb-24 text-center">
          <h1 className="font-sans font-extrabold text-3xl text-[#000F98] mb-4">Article not found</h1>
          <p className="font-sans text-slate-600 mb-8">This article is no longer available.</p>
          <button
            onClick={() => (onBack ? onBack() : navigate("/blogs"))}
            className="inline-block px-6 py-3 rounded-full bg-[#0F4CBF] text-white font-sans font-semibold"
          >
            Back to all articles
          </button>
        </div>
      </div>
    );
  }

  const otherBlogs = blogs.filter((b) => b.id !== activeBlog.id);

  const handleSelectRelatedBlog = (targetId: string) => {
    if (onSelectBlog) {
      onSelectBlog(targetId);
    } else {
      navigate(`/blogs/${targetId}`);
    }
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#EEF4FF] via-[#F6F9FF] to-white text-slate-800 overflow-hidden">
      {/* Every company's articles have their own page on the apex; this copy defers to it. */}
      <Helmet><link rel="canonical" href={blogArticleUrl(activeBlog.id)} /></Helmet>
      <BgDecor />
      <Navbar active="blogs" setPage={setPage} />
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 pt-32 md:pt-40 pb-20 w-full">
        
        {/* Full-Width 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px] gap-10 lg:gap-12 items-start">
          
          {/* LEFT COLUMN: Main Editorial Content */}
          <div className="space-y-8">
            
            {/* CLEAN ELEGANT ARTICLE HEADER CARD (No Text Overlay on Picture) */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-gradient-to-b from-white/95 to-white/85 rounded-3xl p-6 sm:p-10 shadow-[0_15px_45px_rgba(15,76,191,0.08)] border border-sky-100"
            >
              {/* Category & Metadata Pills */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="inline-block px-3.5 py-1.5 rounded-full bg-[#0F4CBF]/10 text-[#0F4CBF] font-sans font-extrabold text-xs tracking-[0.2em] uppercase">
                  EXPERT SANITATION GUIDE
                </span>
                <span className="text-slate-500 font-sans text-xs font-semibold">5 min read • Published August 2026</span>
              </div>

              {/* High-Contrast Bold Article Title */}
              <h1 className="font-sans font-extrabold text-3xl sm:text-4xl md:text-5xl text-[#000F98] leading-tight mb-6 tracking-tight">
                {activeBlog.title}
              </h1>

              {/* Author Info Bar */}
              <div className="flex items-center justify-between flex-wrap gap-4 pt-4 border-t border-sky-100">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#0F4CBF] text-white flex items-center justify-center font-extrabold text-sm shadow-md">
                    SC
                  </div>
                  <div>
                    <div className="font-sans font-bold text-[#000F98] text-sm sm:text-base">SwiftClear Medical &amp; Sanitation Advisory Board</div>
                    <div className="font-sans text-slate-500 text-xs">Reviewed by Certified Epidemiologists &amp; TESDA Instructors</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (setPage) setPage("inquire");
                    else navigate("/inquire");
                  }}
                  className="bg-[#0F4CBF] hover:bg-[#02289C] text-white font-sans font-bold text-xs tracking-[0.18em] uppercase rounded-full px-6 py-2.5 shadow-sm transition-all cursor-pointer"
                >
                  ASK A SPECIALIST
                </button>
              </div>
            </motion.div>

            {/* SEPARATE CRISP FEATURED COVER IMAGE BOX */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="rounded-3xl overflow-hidden shadow-[0_15px_45px_rgba(15,76,191,0.1)] border border-sky-100 h-72 sm:h-96 md:h-[440px] w-full"
            >
              <img src={activeBlog.image} alt={activeBlog.title} className="w-full h-full object-cover" />
            </motion.div>

            {/* Main Article Body */}
            <motion.div
              initial={{ opacity: 0, y: 35 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="bg-gradient-to-b from-white/95 to-white/85 rounded-3xl p-6 sm:p-8 md:p-14 shadow-[0_15px_45px_rgba(15,76,191,0.06)]"
            >
              {/* Key Takeaways Callout Box */}
              <div className="bg-gradient-to-r from-[#0F4CBF]/10 via-[#000F98]/5 to-sky-100/50 border-l-4 border-[#0F4CBF] rounded-2xl p-6 md:p-8 mb-10 shadow-sm">
                <div className="flex items-center gap-2 text-[#0F4CBF] font-sans font-extrabold text-xs tracking-[0.2em] uppercase mb-3">
                  <Sparkles size={16} /> <span>ARTICLE AT A GLANCE</span>
                </div>
                <p className="font-sans font-semibold text-[#000F98] text-base md:text-lg leading-relaxed">
                  {activeBlog.excerpt}
                </p>
              </div>

              {/* Formatted Article Body (shared renderer; the excerpt above isn't repeated) */}
              <div className="space-y-6 font-sans text-slate-700 text-base md:text-lg leading-relaxed">
                <BlogBody
                  content={(body ?? "").split("\n\n").filter((p) => p.trim() !== activeBlog.excerpt.trim()).join("\n\n")}
                  paragraphClassName="font-sans text-slate-700 text-base md:text-lg leading-relaxed"
                  headingClassName="font-sans font-extrabold text-2xl md:text-3xl text-[#000F98] pt-2"
                  strongClassName="text-[#000F98] font-bold"
                  listClassName="my-6 bg-sky-50/70 border border-sky-100 rounded-2xl p-6 pl-11 shadow-sm list-disc marker:text-[#0F4CBF] space-y-2"
                  listItemClassName="text-slate-700 text-base font-medium"
                />
              </div>

              {/* Service Booking CTA Box inside Article */}
              <div className="mt-14 bg-gradient-to-r from-[#000F98] via-[#0F4CBF] to-[#02289C] rounded-3xl p-8 md:p-10 text-white text-center shadow-[0_15px_40px_rgba(15,76,191,0.25)]">
                <span className="inline-block px-3.5 py-1 rounded-full bg-white/20 text-white font-sans font-bold text-xs tracking-[0.2em] uppercase mb-3">
                  PROTECT YOUR SPACE
                </span>
                <h3 className="font-sans font-extrabold text-2xl md:text-3xl text-white mb-3">
                  Need Professional Sanitation for Your Property?
                </h3>
                <p className="font-sans text-white/90 text-sm md:text-base max-w-xl mx-auto mb-6 leading-relaxed">
                  Book our TESDA-certified disinfection technicians today for hospital-grade treatment with guaranteed 99.9% germ elimination.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (setPage) setPage("inquire");
                    else navigate("/inquire");
                  }}
                  className="bg-white hover:bg-sky-50 text-[#000F98] font-sans font-extrabold text-xs tracking-[0.2em] uppercase rounded-full px-9 py-4 shadow-lg hover:shadow-xl hover:scale-105 transition-all cursor-pointer"
                >
                  SCHEDULE CONSULTATION NOW
                </button>
              </div>
            </motion.div>
          </div>

          {/* RIGHT COLUMN: Sticky Author & Quick Sanitation Sidebar */}
          <div className="space-y-8 lg:sticky lg:top-32">
            {/* Author Card */}
            <div className="bg-gradient-to-b from-white/95 to-white/85 rounded-3xl p-7 shadow-[0_12px_35px_rgba(15,76,191,0.06)]">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-[#0F4CBF] flex items-center justify-center text-white font-extrabold text-lg shadow-md">
                  SC
                </div>
                <div>
                  <h4 className="font-sans font-extrabold text-[#000F98] text-base">Medical Advisory Board</h4>
                  <p className="font-sans text-slate-500 text-xs font-semibold">SwiftClear Sanitation Division</p>
                </div>
              </div>
              <p className="font-sans text-slate-600 text-sm leading-relaxed mb-5">
                Our guides are authored and reviewed by certified epidemiologists, industrial hygiene specialists, and TESDA master instructors.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (setPage) setPage("inquire");
                  else navigate("/inquire");
                }}
                className="w-full bg-[#0F4CBF] hover:bg-[#02289C] text-white font-sans font-bold text-xs tracking-[0.18em] uppercase rounded-full py-3 shadow-md transition-all cursor-pointer"
              >
                ASK A SPECIALIST
              </button>
            </div>

            {/* Quick Sanitation Booking Widget */}
            <div className="bg-gradient-to-b from-white/95 to-white/85 rounded-3xl p-7 shadow-[0_12px_35px_rgba(15,76,191,0.06)]">
              <div className="text-xs font-bold tracking-[0.2em] uppercase text-[#0F4CBF] mb-1">
                FAST QUOTE REQUEST
              </div>
              <h4 className="font-sans font-extrabold text-[#000F98] text-xl mb-4">Book Disinfection</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-slate-700 font-semibold"><CheckCircle size={15} className="text-[#0F4CBF]" /> <span>Same-Day Emergency Service</span></div>
                <div className="flex items-center gap-2 text-xs text-slate-700 font-semibold"><CheckCircle size={15} className="text-[#0F4CBF]" /> <span>EPA Hospital-Grade Formulas</span></div>
                <div className="flex items-center gap-2 text-xs text-slate-700 font-semibold"><CheckCircle size={15} className="text-[#0F4CBF]" /> <span>100% TESDA Certified Techs</span></div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (setPage) setPage("inquire");
                  else navigate("/inquire");
                }}
                className="w-full mt-6 bg-[#000F98] hover:bg-[#0F4CBF] text-white font-sans font-bold text-xs tracking-[0.2em] uppercase rounded-full py-3.5 shadow-md transition-all cursor-pointer"
              >
                GET FREE ESTIMATE
              </button>
            </div>

            {/* Functional & Clickable Related Guides Stack */}
            <div className="bg-gradient-to-b from-white/95 to-white/85 rounded-3xl p-7 shadow-[0_12px_35px_rgba(15,76,191,0.06)]">
              <h4 className="font-sans font-extrabold text-[#000F98] text-lg mb-4">Related Guides</h4>
              <div className="space-y-4">
                {otherBlogs.map((b) => (
                  <div
                    key={b.id}
                    onClick={() => handleSelectRelatedBlog(b.id)}
                    className="flex items-center gap-3 group cursor-pointer p-2.5 rounded-2xl hover:bg-sky-50 transition-all border border-transparent hover:border-sky-100"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-sky-100 shadow-sm">
                      <img src={b.image} alt={b.title} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    </div>
                    <div>
                      <h5 className="font-sans font-bold text-[#000F98] text-xs leading-snug group-hover:text-[#0F4CBF] transition-colors line-clamp-2">{b.title}</h5>
                      <span className="text-slate-400 font-sans text-xs uppercase font-semibold">Read Article →</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Functional & Clickable Related Articles Grid at Bottom */}
        <div className="mt-16">
          <h3 className="font-sans font-extrabold text-2xl md:text-3xl text-[#000F98] mb-8 text-center">
            More Sanitation Guides
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherBlogs.map((b) => (
              <div
                key={b.id}
                onClick={() => handleSelectRelatedBlog(b.id)}
                className="bg-gradient-to-b from-white/95 to-white/85 rounded-3xl p-6 shadow-[0_10px_30px_rgba(15,76,191,0.06)] hover:shadow-[0_20px_45px_rgba(15,76,191,0.15)] hover:-translate-y-1.5 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="h-40 rounded-2xl overflow-hidden mb-4 bg-sky-100 shadow-sm">
                    <img src={b.image} alt={b.title} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <h4 className="font-sans font-bold text-[#000F98] text-base mb-2 group-hover:text-[#0F4CBF] transition-colors line-clamp-2">{b.title}</h4>
                  <p className="font-sans text-slate-600 text-sm line-clamp-3 leading-relaxed mb-4">{b.excerpt}</p>
                </div>
                <div className="flex items-center gap-1.5 text-[#0F4CBF] font-sans font-bold text-xs uppercase tracking-wider group-hover:translate-x-1 transition-transform">
                  <span>Read Article</span> <ChevronRight size={14} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={() => {
              if (onBack) onBack();
              else navigate("/blogs");
              if (typeof window !== 'undefined') window.scrollTo(0, 0);
            }}
            className="inline-flex items-center gap-2 bg-white border border-[#0F4CBF]/40 text-[#0F4CBF] hover:bg-[#0F4CBF]/10 font-sans font-semibold text-xs tracking-[0.25em] uppercase rounded-full px-9 py-4 shadow-sm hover:shadow transition-all cursor-pointer"
          >
            ← BACK TO ALL BLOGS
          </button>
        </div>
      </div>
    </div>
  );
}

function CareersPage({ setPage }: { setPage?: (p: string) => void }) {
  const contact = companyContact(useSiteSettings(), "swiftclear");
  const { content } = useContent("swiftclear");
  const { jobs: rawPositions } = useCareers("swiftclear", POSITIONS_FALLBACK);
  const positions = rawPositions.map(toPositionView);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  const activePosition = positions.find((p) => p.id === selectedJobId);

  if (activePosition) {
    return <CareersFormPage position={activePosition} onBack={() => setSelectedJobId(null)} setPage={setPage} />;
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#EEF4FF] via-[#F6F9FF] to-white text-slate-800 overflow-hidden">
      <BgDecor />
      <Navbar active="careers" setPage={setPage} />
      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-32 md:pt-40 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16 max-w-3xl mx-auto"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#0F4CBF]/10 text-[#0F4CBF] font-sans font-semibold text-xs tracking-[0.25em] uppercase mb-4 shadow-sm">
            Join Our Sanitation Team
          </span>
          <h1 className="font-sans font-extrabold text-4xl sm:text-6xl md:text-7xl text-[#000F98] tracking-tight mb-4 drop-shadow-sm">
            Career <span className="text-[#0F4CBF]">Opportunities</span>
          </h1>
          <p className="font-sans font-medium text-slate-600 text-lg md:text-xl leading-relaxed">
            {content.careers_intro as string}
          </p>
        </motion.div>

        {/* Culture & Benefits Section — Dynamic Tree Inspired */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {(content.careers_perks as TitledText[]).map((b, i) => (
            <div key={i} className="bg-gradient-to-b from-white/95 to-white/85 rounded-3xl p-6 shadow-[0_10px_30px_rgba(15,76,191,0.06)] hover:shadow-[0_18px_40px_rgba(15,76,191,0.14)] hover:-translate-y-1 transition-all duration-300">
              <div className="w-10 h-10 rounded-2xl bg-[#0F4CBF]/10 text-[#0F4CBF] flex items-center justify-center mb-4 font-bold">✓</div>
              <h4 className="font-sans font-bold text-[#000F98] text-lg mb-2">{b.title}</h4>
              <p className="font-sans text-slate-600 text-sm leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          {positions.length === 0 && (
            <p className="text-center font-sans text-slate-600 text-base">There are no open positions right now. Send a general application below and we&apos;ll reach out when a role opens.</p>
          )}
          {positions.map((pos, idx) => (
            <motion.div
              key={pos.id}
              initial={{ opacity: 0, y: 35, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: idx * 0.08, duration: 0.45 }}
              className="bg-gradient-to-b from-white/95 to-white/85 rounded-3xl p-7 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_12px_35px_rgba(15,76,191,0.06)] hover:shadow-[0_22px_50px_rgba(15,76,191,0.16)] hover:-translate-y-1.5 transition-all duration-500"
            >
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                  <h3 className="font-sans font-bold text-[#000F98] text-2xl tracking-wide">{pos.title}</h3>
                  <span className="px-3 py-1 rounded-full bg-[#0F4CBF]/10 text-[#0F4CBF] font-sans font-semibold text-xs tracking-wider uppercase">
                    {pos.type}
                  </span>
                </div>
                <p className="font-sans text-slate-600 text-sm md:text-base leading-relaxed">{pos.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedJobId(pos.id);
                  if (typeof window !== 'undefined') window.scrollTo(0, 0);
                }}
                className="flex-shrink-0 bg-[#0F4CBF] hover:bg-[#02289C] text-white font-sans font-bold text-xs tracking-[0.2em] uppercase rounded-full px-8 py-3.5 shadow-[0_8px_20px_rgba(15,76,191,0.3)] hover:shadow-[0_12px_28px_rgba(15,76,191,0.45)] transition-all cursor-pointer"
              >
                APPLY NOW
              </button>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 bg-gradient-to-b from-white/95 to-white/85 rounded-3xl p-8 md:p-12 text-center shadow-[0_12px_35px_rgba(15,76,191,0.06)]">
          <h3 className="font-sans font-extrabold text-2xl md:text-3xl text-[#000F98] mb-3">Don&apos;t See Your Perfect Role?</h3>
          <p className="font-sans text-slate-600 text-base md:text-lg leading-relaxed max-w-xl mx-auto mb-6">
            We are always expanding our team of certified professionals. Send your resume directly to our HR board:
          </p>
          <a href={`mailto:${contact.email}`} className="inline-block bg-[#0F4CBF] hover:bg-[#02289C] text-white font-sans font-bold text-xs tracking-[0.2em] uppercase rounded-full px-9 py-4 shadow-md transition-all">
            SUBMIT GENERAL APPLICATION
          </a>
        </div>
      </div>
    </div>
  );
}

function CareersFormPage({ position: propPosition, onBack, setPage }: { position?: any; onBack?: () => void; setPage?: (p: string) => void }) {
  const { jobs: rawPositions } = useCareers("swiftclear", POSITIONS_FALLBACK);
  const positions = rawPositions.map(toPositionView);
  const { positionId } = useParams<{ positionId: string }>();
  const initialPosition = propPosition ?? positions.find((p) => p.id === positionId) ?? positions[0] ?? { id: "general", title: "General Application", type: "Full-time", desc: "" };
  const formStartedAt = useRef(Date.now());
  const [activePosId, setActivePosId] = useState(initialPosition.id);
  const position = positions.find((p) => p.id === activePosId) ?? initialPosition;

  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({ name: "", email: "", contact: "", exp: "", notes: "" });
  const [fileName, setFileName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const extras = useApplicantExtras(position);

  type ApplyField = "name" | "email" | "contact" | "notes";
  const fieldError = (field: ApplyField, value: string): string | null =>
    field === "name" ? nameError(value)
      : field === "email" ? emailError(value)
        : field === "contact" ? phoneError(value)
          : textError(value, { label: "Cover note", max: 5000 });
  const update = (field: ApplyField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        const problem = fieldError(field, value);
        if (problem) next[field] = problem;
        else delete next[field];
        return next;
      });
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const problem = resumeFileError(f);
    if (problem) {
      e.target.value = "";
      setFileName("");
      setErrors((prev) => ({ ...prev, resume: problem }));
      return;
    }
    setFileName(f.name);
    setErrors(({ resume: _cleared, ...rest }) => rest);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    for (const field of ["name", "email", "contact", "notes"] as const) {
      const problem = fieldError(field, form[field]);
      if (problem) e[field] = problem;
    }
    if (!fileName) e.resume = "Please upload your resume";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    const extrasProblem = extras.validate();
    if (Object.keys(errs).length > 0 || extrasProblem) {
      setErrors(errs);
      const first = Object.keys(errs)[0];
      if (first) document.getElementById(first === "resume" ? "sc-apply-resume-browse" : `sc-apply-${first}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("fullName", form.name.trim());
      payload.append("email", form.email.trim());
      payload.append("phone", form.contact.trim());
      payload.append("coverLetter", form.notes.trim());
      payload.append("jobTitle", position.title);
      if (/^\d+$/.test(position.id)) payload.append("jobId", position.id);
      payload.append("enterprise", "swiftclear");
      const file = fileRef.current?.files?.[0];
      if (file) payload.append("resume", file);
      extras.append(payload);

      payload.append("form_started_at", String(formStartedAt.current));
      payload.append("turnstile_token", await getTurnstileToken());
      const res = await fetch("/api/applicants.php", { method: "POST", body: payload });
      const result = await res.json().catch(() => ({}));
      if (res.ok && result.success !== false) {
        setSubmitted(true);
      } else {
        setErrors({ submit: result.error || "Submission failed. Please try again." });
      }
    } catch (err) {
      setErrors({ submit: submitErrorMessage(err, "Network error. Please retry.") });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="relative min-h-screen bg-gradient-to-b from-[#EEF4FF] via-[#F6F9FF] to-white text-slate-800 overflow-hidden flex flex-col">
        <BgDecor />
        <Navbar active="careers" setPage={setPage} />
        <div className="relative z-10 flex-1 flex items-center justify-center px-6 pt-32 md:pt-40 pb-20">
          <div className="bg-gradient-to-b from-white/95 to-white/85 rounded-3xl p-10 max-w-lg w-full text-center shadow-[0_15px_45px_rgba(15,76,191,0.12)]">
            <CheckCircle className="text-[#0F4CBF] mx-auto mb-6" size={70} />
            <h2 className="font-sans font-bold text-3xl text-[#000F98] mb-4">Application Submitted!</h2>
            <p className="font-sans text-slate-600 mb-8 text-base leading-relaxed">Thank you, <strong className="text-slate-900">{form.name}</strong>. We&apos;ll review your application for <strong className="text-[#0F4CBF]">{position.title}</strong> and reach out within 3–5 business days.</p>
            <button
              type="button"
              onClick={() => {
                if (onBack) onBack();
                else navigate("/careers");
                if (typeof window !== 'undefined') window.scrollTo(0, 0);
              }}
              className="bg-[#0F4CBF] hover:bg-[#02289C] text-white font-sans font-bold text-xs tracking-[0.2em] uppercase rounded-full px-8 py-3.5 shadow-[0_8px_20px_rgba(15,76,191,0.3)] transition-all cursor-pointer"
            >
              BACK TO CAREERS
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#EEF4FF] via-[#F6F9FF] to-white text-slate-800 overflow-hidden">
      <BgDecor />
      <Navbar active="careers" setPage={setPage} />
      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-32 md:pt-40 pb-20">
        <div className="text-center mb-12 max-w-3xl mx-auto">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#0F4CBF]/10 text-[#0F4CBF] font-sans font-bold text-xs tracking-[0.25em] uppercase mb-3">
            JOB APPLICATION
          </span>
          <h1 className="font-sans font-extrabold text-3xl md:text-5xl text-[#000F98] tracking-tight mb-2">{position.title}</h1>
          <p className="font-sans text-slate-600 text-base md:text-lg">Please fill out the details below to submit your application to our recruitment board.</p>
        </div>

        {/* Two-Column Dedicated Application Layout */}
        <div className="bg-gradient-to-b from-white/95 to-white/85 rounded-3xl overflow-hidden shadow-[0_15px_45px_rgba(15,76,191,0.08)] grid grid-cols-1 lg:grid-cols-[38%_62%]">
          {/* Left Column: Job Details, Role Switcher & Perks Sidebar */}
          <div className="p-8 md:p-10 bg-gradient-to-b from-[#EEF4FF]/70 to-[#F6F9FF] border-b lg:border-b-0 lg:border-r border-sky-100 flex flex-col justify-between gap-8">
            <div>
              {/* Interactive Role Switcher */}
              <div className="mb-6">
                <label className="block text-xs font-bold tracking-[0.2em] uppercase text-[#0F4CBF] mb-2">
                  APPLYING FOR POSITION:
                </label>
                <div className="relative">
                  <select
                    value={activePosId}
                    onChange={(e) => setActivePosId(e.target.value)}
                    className="w-full bg-white border-2 border-[#0F4CBF]/30 focus:border-[#0F4CBF] text-[#000F98] font-sans font-extrabold text-sm rounded-2xl px-4 py-3 outline-none transition-all cursor-pointer shadow-sm appearance-none pr-10"
                  >
                    {positions.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.type})
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#0F4CBF]">
                    <ChevronRight className="rotate-90" size={18} />
                  </div>
                </div>
              </div>

              <span className="text-xs font-bold tracking-[0.25em] uppercase text-[#0F4CBF] block mb-1">
                ROLE SUMMARY
              </span>
              <h2 className="text-2xl font-extrabold text-[#000F98] mb-3">{position.title}</h2>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">{position.desc}</p>

              <div className="space-y-3 mb-8">
                <div className="text-xs font-bold tracking-[0.2em] uppercase text-[#000F98] mb-2">POSITION HIGHLIGHTS</div>
                <div className="flex items-center gap-2.5 text-xs text-slate-700 font-semibold"><CheckCircle size={15} className="text-[#0F4CBF]" /> <span>TESDA Certification Support</span></div>
                <div className="flex items-center gap-2.5 text-xs text-slate-700 font-semibold"><CheckCircle size={15} className="text-[#0F4CBF]" /> <span>Full SSS, PhilHealth, Pag-IBIG, HMO</span></div>
                <div className="flex items-center gap-2.5 text-xs text-slate-700 font-semibold"><CheckCircle size={15} className="text-[#0F4CBF]" /> <span>Overtime &amp; Emergency Hazard Allowance</span></div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (onBack) onBack();
                else navigate("/careers");
                if (typeof window !== 'undefined') window.scrollTo(0, 0);
              }}
              className="inline-flex items-center justify-center gap-2 border border-[#0F4CBF]/40 text-[#0F4CBF] hover:bg-[#0F4CBF]/10 font-sans font-bold text-xs tracking-[0.2em] uppercase rounded-full px-6 py-3.5 transition-colors cursor-pointer"
            >
              ← BACK TO ALL POSITIONS
            </button>
          </div>

          {/* Right Column: Application Form */}
          <div className="p-8 md:p-12">
            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
              <div className="mb-2">
                <h3 className="text-2xl font-bold text-[#000F98] mb-1">Candidate Details</h3>
                <p className="text-slate-600 text-sm">Submit your information and resume file below.</p>
              </div>

              <div>
                <label htmlFor="sc-apply-name" className="block text-xs font-bold tracking-[0.18em] uppercase text-[#0F4CBF] mb-1.5">FULL NAME *</label>
                <input
                  id="sc-apply-name"
                  type="text"
                  required
                  autoComplete="name"
                  maxLength={100}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "sc-apply-name-error" : undefined}
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  className="w-full bg-slate-50/80 border border-slate-200 focus:border-[#0F4CBF] focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none transition-all"
                  placeholder="Juan dela Cruz"
                />
                {errors.name && <p id="sc-apply-name-error" className="text-red-500 text-xs mt-1.5">{errors.name}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sc-apply-email" className="block text-xs font-bold tracking-[0.18em] uppercase text-[#0F4CBF] mb-1.5">EMAIL ADDRESS *</label>
                  <input
                    id="sc-apply-email"
                    type="email"
                    required
                    autoComplete="email"
                    maxLength={254}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "sc-apply-email-error" : undefined}
                    value={form.email}
                    onChange={(e) => update("email", e.target.value)}
                    className="w-full bg-slate-50/80 border border-slate-200 focus:border-[#0F4CBF] focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none transition-all"
                    placeholder="juan@email.com"
                  />
                  {errors.email && <p id="sc-apply-email-error" className="text-red-500 text-xs mt-1.5">{errors.email}</p>}
                </div>
                <div>
                  <label htmlFor="sc-apply-contact" className="block text-xs font-bold tracking-[0.18em] uppercase text-[#0F4CBF] mb-1.5">CONTACT NUMBER *</label>
                  <input
                    id="sc-apply-contact"
                    type="tel"
                    required
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={30}
                    aria-invalid={!!errors.contact}
                    aria-describedby={errors.contact ? "sc-apply-contact-error" : undefined}
                    value={form.contact}
                    onChange={(e) => update("contact", e.target.value)}
                    className="w-full bg-slate-50/80 border border-slate-200 focus:border-[#0F4CBF] focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none transition-all"
                    placeholder="+63 9XX XXX XXXX"
                  />
                  {errors.contact && <p id="sc-apply-contact-error" className="text-red-500 text-xs mt-1.5">{errors.contact}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold tracking-[0.18em] uppercase text-[#0F4CBF] mb-1.5">ATTACH RESUME (PDF/DOC) *</label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    id="sc-apply-resume-browse"
                    onClick={() => fileRef.current?.click()}
                    aria-label="Browse for your resume (PDF, DOC or DOCX, max 15MB)"
                    aria-describedby={errors.resume ? "sc-apply-resume-name sc-apply-resume-error" : "sc-apply-resume-name"}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-sans font-bold text-xs tracking-wider uppercase px-5 py-3.5 rounded-xl border border-slate-300 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Upload size={16} /> <span>BROWSE</span>
                  </button>
                  <div className="flex-1 bg-slate-50/80 border border-slate-200 rounded-xl px-4 py-3 truncate">
                    <span id="sc-apply-resume-name" className="font-sans text-slate-600 text-sm truncate block">
                      {fileName || "No file selected"}
                    </span>
                  </div>
                  <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleFile} />
                </div>
                {errors.resume && <p id="sc-apply-resume-error" role="alert" className="text-red-500 text-xs mt-1.5">{errors.resume}</p>}
              </div>

              <ApplicantExtrasFields
                extras={extras}
                labelClassName="block text-xs font-bold tracking-[0.18em] uppercase text-[#0F4CBF] mb-1.5"
                inputClassName="w-full bg-slate-50/80 border border-slate-200 focus:border-[#0F4CBF] focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none transition-all file:mr-3 file:rounded-lg file:border-0 file:bg-slate-200 file:px-4 file:py-2 file:text-xs file:font-bold file:uppercase file:text-slate-700"
                hintClassName="text-slate-500 text-xs mt-1.5"
                errorClassName="text-red-500 text-xs mt-1.5"
              />

              <div>
                <label htmlFor="sc-apply-notes" className="block text-xs font-bold tracking-[0.18em] uppercase text-[#0F4CBF] mb-1.5">COVER NOTE / ADDITIONAL SUMMARY</label>
                <textarea
                  id="sc-apply-notes"
                  rows={3}
                  maxLength={5000}
                  aria-invalid={!!errors.notes}
                  aria-describedby={errors.notes ? "sc-apply-notes-error" : undefined}
                  value={form.notes}
                  onChange={(e) => update("notes", e.target.value)}
                  placeholder="Share a brief overview of your background or relevant experience..."
                  className="w-full bg-slate-50/80 border border-slate-200 focus:border-[#0F4CBF] focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none transition-all resize-none"
                />
                {errors.notes && <p id="sc-apply-notes-error" className="text-red-500 text-xs mt-1.5">{errors.notes}</p>}
              </div>

              <div className="pt-2">
                {errors.submit && (
                  <p className="text-red-500 text-xs mb-3 text-center" role="alert">{errors.submit}</p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#0F4CBF] hover:bg-[#02289C] text-white font-sans font-bold text-xs tracking-[0.25em] uppercase rounded-full py-4 shadow-[0_8px_25px_rgba(15,76,191,0.35)] hover:shadow-[0_12px_30px_rgba(15,76,191,0.5)] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting ? "SUBMITTING..." : "SUBMIT APPLICATION"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Inquire Page ────────────────────────────────────────────────────────────

const MAP_EMBED_DEFAULT = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3861.3821!2d121.0562!3d14.5871!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397c8f50a4f7b1d%3A0x6b2a6c5e3a4b8c9d!2sPhilippine%20Stock%20Exchange%20Centre%2C%20Exchange%20Rd%2C%20Ortigas%20Center%2C%20Pasig%2C%20Metro%20Manila!5e0!3m2!1sen!2sph!4v1720000000000!5m2!1sen!2sph";

function InquirePage({ setPage }: { setPage?: (p: string) => void }) {
  const settings = useSiteSettings();
  const contact = companyContact(settings, "swiftclear");
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    facilityType: "Commercial Office",
    service: "Medical-Grade Disinfection",
    scope: "",
    date: "",
    contact: "",
    notes: "",
  });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const formStartedAt = useRef(Date.now());
  const fields = useFieldErrors({
    name: nameError,
    email: emailError,
    facilityType: (v) => textError(v, { label: "Facility type", required: true }),
    service: (v) => textError(v, { label: "Service", required: true }),
    date: (v) => textError(v, { label: "Preferred date", max: 100 }),
    contact: (v) => phoneError(v),
    notes: (v) => textError(v, { label: "Project details", min: 10, max: 5000 }),
  });

  // Previously this only flipped to the success screen and never sent the inquiry.
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!fields.validate(form)) return;
    setSending(true);
    try {
      const res = await fetch("/api/inquire.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form_started_at: formStartedAt.current,
          turnstile_token: await getTurnstileToken(),
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.contact.trim() || undefined,
          enterprise: "SwiftClear Sanitation",
          source: "SwiftClear Sanitation",
          service: form.service,
          facility: form.facilityType,
          timeline: form.date.trim() || undefined,
          subject: `[SwiftClear] Sanitation Request: ${form.service}`,
          message: form.notes.trim() || `${form.service} for ${form.facilityType}`,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error((typeof data.error === "string" && data.error) || "We could not send your request. Please try again or call us directly.");
      }
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "We could not send your request. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#EEF4FF] via-[#F6F9FF] to-white text-slate-800 overflow-hidden">
      <BgDecor />
      <Navbar active="home" setPage={setPage} />
      
      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-32 md:pt-40 pb-20">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12 max-w-3xl mx-auto"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#0F4CBF]/10 text-[#0F4CBF] font-sans font-semibold text-xs tracking-[0.25em] uppercase mb-4 shadow-sm">
            Let&apos;s Work Together
          </span>
          <h1 className="font-sans font-extrabold text-4xl sm:text-6xl text-[#000F98] tracking-tight mb-4 drop-shadow-sm">
            Schedule <span className="text-[#0F4CBF]">Sanitation</span> &amp; Service
          </h1>
          <p className="font-sans font-medium text-slate-600 text-lg md:text-xl leading-relaxed">
            Reach out to our sanitation specialists to book a consultation, request a custom quotation, or inquire about commercial maintenance plans.
          </p>
        </motion.div>

        {/* Two-Column Card Container */}
        <motion.div
          initial={{ opacity: 0, y: 35, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="bg-gradient-to-b from-white/95 to-white/85 rounded-3xl overflow-hidden shadow-[0_15px_45px_rgba(15,76,191,0.08)] grid grid-cols-1 lg:grid-cols-[38%_62%]"
        >
          {/* Left Column: Contact Sidebar */}
          <div className="p-8 md:p-10 bg-gradient-to-b from-[#EEF4FF]/70 to-[#F6F9FF] border-b lg:border-b-0 lg:border-r border-sky-100 flex flex-col justify-between gap-8">
            <div>
              <span className="text-xs font-bold tracking-[0.25em] uppercase text-[#0F4CBF] block mb-2">
                DIRECT CONTACT
              </span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-[#000F98] mb-4">
                Get In Touch
              </h2>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                Our emergency response team and sanitation advisory board are ready to assist you 24/7.
              </p>

              <div className="space-y-4">
                {[
                  { icon: Phone, label: "PHONE / VIBER", val: contact.phone, href: telHref(phoneParts(contact.phone)[0]) },
                  { icon: Mail, label: "EMAIL ADDRESS", val: contact.email, href: `mailto:${contact.email}` },
                  { icon: MapPin, label: "HEADQUARTERS", val: addressOneLine(contact.address), href: "#map" },
                ].map((c) => {
                  const CIcon = c.icon;
                  return (
                    <a key={c.label} href={c.href} className="flex items-start gap-4 p-3.5 rounded-2xl bg-white/80 hover:bg-white shadow-sm hover:shadow-md transition-all group">
                      <div className="w-10 h-10 rounded-xl bg-[#0F4CBF]/10 text-[#0F4CBF] flex items-center justify-center flex-shrink-0 group-hover:bg-[#0F4CBF] group-hover:text-white transition-colors">
                        <CIcon size={18} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold tracking-wider text-[#0F4CBF] uppercase mb-0.5">{c.label}</div>
                        <div className="text-xs sm:text-sm font-semibold text-slate-800 leading-snug wrap-anywhere">{c.val}</div>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Why SwiftClear Guarantee Strip */}
            <div className="bg-white/90 rounded-2xl p-6 shadow-sm space-y-3">
              <div className="text-xs font-bold tracking-[0.2em] uppercase text-[#000F98] mb-1">
                SWIFTCLEAR GUARANTEE
              </div>
              {[
                "100% TESDA Certified Technicians",
                "Hospital-Grade EPA Approved Formulas",
                "24/7 Rapid Emergency Response",
              ].map((g) => (
                <div key={g} className="flex items-center gap-2.5">
                  <CheckCircle size={15} className="text-[#0F4CBF] flex-shrink-0" />
                  <span className="text-xs font-semibold text-slate-700">{g}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Inquiry Form */}
          <div className="p-8 md:p-12">
            {submitted ? (
              <div className="text-center py-16 px-6">
                <CheckCircle className="text-[#0F4CBF] mx-auto mb-6" size={64} />
                <h3 className="font-sans font-bold text-3xl text-[#000F98] mb-3">Sanitation Request Received!</h3>
                <p className="text-slate-600 max-w-md mx-auto mb-8 text-base leading-relaxed">
                  Thank you, <strong className="text-slate-900">{form.name}</strong>. Our team will review your requirements and reach out within 2 hours.
                </p>
                <button
                  type="button"
                  onClick={() => { formStartedAt.current = Date.now(); setSubmitted(false); }}
                  className="bg-[#0F4CBF] hover:bg-[#02289C] text-white font-sans font-bold text-xs tracking-[0.2em] uppercase rounded-full px-8 py-3.5 shadow-md transition-all cursor-pointer"
                >
                  SUBMIT ANOTHER INQUIRY
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                <div className="mb-2">
                  <h3 className="text-2xl font-bold text-[#000F98] mb-1">Tell Us About Your Space</h3>
                  <p className="text-slate-600 text-sm">Fill out the form below to receive a custom sanitation plan.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="sc-inq-name" className="block text-xs font-bold tracking-[0.18em] uppercase text-[#0F4CBF] mb-1.5">FULL NAME *</label>
                    <input
                      {...fields.field('name')} id="sc-inq-name" autoComplete="name" maxLength={100} type="text" required
                      value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); fields.recheck('name', e.target.value); }}
                      placeholder="Juan dela Cruz"
                      className="w-full bg-slate-50/80 border border-slate-200 focus:border-[#0F4CBF] focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none transition-all"
                    />
                    {fields.errors.name && <p id={fields.errorId('name')} className="mt-1.5 text-xs font-semibold text-red-700">{fields.errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="sc-inq-email" className="block text-xs font-bold tracking-[0.18em] uppercase text-[#0F4CBF] mb-1.5">EMAIL ADDRESS *</label>
                    <input
                      {...fields.field('email')} id="sc-inq-email" inputMode="email" autoComplete="email" maxLength={254} type="email" required
                      value={form.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); fields.recheck('email', e.target.value); }}
                      placeholder="juan@email.com"
                      className="w-full bg-slate-50/80 border border-slate-200 focus:border-[#0F4CBF] focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none transition-all"
                    />
                    {fields.errors.email && <p id={fields.errorId('email')} className="mt-1.5 text-xs font-semibold text-red-700">{fields.errors.email}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="sc-inq-facility" className="block text-xs font-bold tracking-[0.18em] uppercase text-[#0F4CBF] mb-1.5">FACILITY / SPACE TYPE</label>
                    <select {...fields.field('facilityType')} id="sc-inq-facility" required
                      value={form.facilityType} onChange={(e) => { setForm({ ...form, facilityType: e.target.value }); fields.recheck('facilityType', e.target.value); }}
                      className="w-full bg-slate-50/80 border border-slate-200 focus:border-[#0F4CBF] focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none transition-all cursor-pointer"
                    >
                      {["Residential Home", "Commercial Office", "Medical / Dental Clinic", "Restaurant & F&B", "Industrial Warehouse", "Hotel & Hospitality"].map((ft) => (
                        <option key={ft}>{ft}</option>
                      ))}
                    </select>
                    {fields.errors.facilityType && <p id={fields.errorId('facilityType')} className="mt-1.5 text-xs font-semibold text-red-700">{fields.errors.facilityType}</p>}
                  </div>
                  <div>
                    <label htmlFor="sc-inq-service" className="block text-xs font-bold tracking-[0.18em] uppercase text-[#0F4CBF] mb-1.5">SERVICE REQUIRED</label>
                    <select {...fields.field('service')} id="sc-inq-service" required
                      value={form.service} onChange={(e) => { setForm({ ...form, service: e.target.value }); fields.recheck('service', e.target.value); }}
                      className="w-full bg-slate-50/80 border border-slate-200 focus:border-[#0F4CBF] focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none transition-all cursor-pointer"
                    >
                      {["Medical-Grade Disinfection", "Deep Facility Cleaning", "Pest Extermination & Control", "Aircon Maintenance & Repair", "Post-Construction Cleaning", "Multiple / Full Maintenance Package"].map((srv) => (
                        <option key={srv}>{srv}</option>
                      ))}
                    </select>
                    {fields.errors.service && <p id={fields.errorId('service')} className="mt-1.5 text-xs font-semibold text-red-700">{fields.errors.service}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="sc-inq-date" className="block text-xs font-bold tracking-[0.18em] uppercase text-[#0F4CBF] mb-1.5">PREFERRED SERVICE DATE</label>
                    <input {...fields.field('date')} id="sc-inq-date" maxLength={100}
                      type="text"
                      value={form.date} onChange={(e) => { setForm({ ...form, date: e.target.value }); fields.recheck('date', e.target.value); }}
                      placeholder="e.g. Tomorrow or As Soon As Possible"
                      className="w-full bg-slate-50/80 border border-slate-200 focus:border-[#0F4CBF] focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none transition-all"
                    />
                    {fields.errors.date && <p id={fields.errorId('date')} className="mt-1.5 text-xs font-semibold text-red-700">{fields.errors.date}</p>}
                  </div>
                  <div>
                    <label htmlFor="sc-inq-contact" className="block text-xs font-bold tracking-[0.18em] uppercase text-[#0F4CBF] mb-1.5">VIBER / CONTACT NUMBER *</label>
                    <input
                      {...fields.field('contact')} id="sc-inq-contact" inputMode="tel" autoComplete="tel" maxLength={30} type="tel" required
                      value={form.contact} onChange={(e) => { setForm({ ...form, contact: e.target.value }); fields.recheck('contact', e.target.value); }}
                      placeholder="+63 9XX XXX XXXX"
                      className="w-full bg-slate-50/80 border border-slate-200 focus:border-[#0F4CBF] focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none transition-all"
                    />
                    {fields.errors.contact && <p id={fields.errorId('contact')} className="mt-1.5 text-xs font-semibold text-red-700">{fields.errors.contact}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="sc-inq-notes" className="block text-xs font-bold tracking-[0.18em] uppercase text-[#0F4CBF] mb-1.5">PROJECT DETAILS / SPECIAL NOTES</label>
                  <textarea {...fields.field('notes')} id="sc-inq-notes" maxLength={5000}
                    rows={4}
                    value={form.notes} onChange={(e) => { setForm({ ...form, notes: e.target.value }); fields.recheck('notes', e.target.value); }}
                    placeholder="Tell us about the space size (sqm), specific areas of focus, or urgent sanitation needs..."
                    className="w-full bg-slate-50/80 border border-slate-200 focus:border-[#0F4CBF] focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-800 outline-none transition-all resize-none"
                  />
                  {fields.errors.notes && <p id={fields.errorId('notes')} className="mt-1.5 text-xs font-semibold text-red-700">{fields.errors.notes}</p>}
                </div>

                {error && (
                  <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                    {error}
                  </p>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full disabled:opacity-60 bg-[#0F4CBF] hover:bg-[#02289C] text-white font-sans font-bold text-xs tracking-[0.2em] uppercase rounded-full py-4 shadow-[0_8px_20px_rgba(15,76,191,0.3)] hover:shadow-[0_12px_28px_rgba(15,76,191,0.45)] transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Send size={15} aria-hidden="true" /> <span>{sending ? "SENDING…" : "SUBMIT SANITATION REQUEST"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </motion.div>

        {/* Visit Our Office / Google Maps Embed */}
        <div id="map" className="mt-16 text-center">
          <span className="inline-block px-4 py-1.5 rounded-full bg-[#0F4CBF]/10 text-[#0F4CBF] font-sans font-semibold text-xs tracking-[0.25em] uppercase mb-3">
            FIND OUR HEADQUARTERS
          </span>
          <h2 className="font-sans font-extrabold text-3xl md:text-4xl text-[#000F98] mb-8">Visit Our Office</h2>
          
          <div className="rounded-3xl overflow-hidden shadow-[0_15px_40px_rgba(15,76,191,0.1)] h-[400px]">
            <iframe
              title="SwiftClear Office Location"
              src={mapEmbedSrc(settings, MAP_EMBED_DEFAULT)}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────

export default function App({ page = 'home', setPage }: { page?: string; setPage?: (p: string) => void }) {
  if (setPage) {
    return (
      <div className="swiftclear-app-container relative bg-white text-gray-900 selection:bg-[#00B4D8] selection:text-white">
        {page === 'home' && <HomePage setPage={setPage} />}
        {page === 'inquire' && <InquirePage setPage={setPage} />}
        {page === 'services' && <ServicesPage setPage={setPage} />}
        {page === 'blogs' && <BlogsPage setPage={setPage} />}
        {page === 'careers' && <CareersPage setPage={setPage} />}
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<FrontPage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/inquire" element={<InquirePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/blogs" element={<BlogsPage />} />
        <Route path="/blogs/:slug" element={<BlogDetailPage />} />
        <Route path="/careers" element={<CareersPage />} />
        <Route path="/careers/:positionId" element={<CareersFormPage />} />
      </Routes>
    </BrowserRouter>
  );
}
