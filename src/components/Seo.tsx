import { Helmet } from 'react-helmet-async';
import { ENTERPRISES } from '../data/enterprises';
import { ROOT_DOMAIN, enterpriseOrigin } from '../lib/enterpriseHost';
import { VO_FALLBACK_PACKAGES } from '../data/virtualOffice';
import { ENTERPRISE_CONFIGS } from '../data/enterpriseConfig';

// Single source of per-page head metadata (title, description, canonical, Open Graph,
// Twitter, robots, JSON-LD). Canonicals are absolute and fixed per page: apex pages use
// https://alphapremiergroup.com/..., enterprise pages use their own subdomain, so the
// value is identical whether the SPA is reached via the apex path or the subdomain.

const SITE_ORIGIN = `https://${ROOT_DOMAIN}`;
const SITE_NAME = 'Alpha Premier Group';
const DEFAULT_IMAGE = `${SITE_ORIGIN}/og-image.jpg`; // 1376x768
const ORG_ID = `${SITE_ORIGIN}/#organization`;

// Contact data as rendered in the public footers / contact page.
const ADDRESS = {
  '@type': 'PostalAddress',
  streetAddress: 'Unit 3104C, Philippine Stock Exchange Centre, Tektite East Tower, Exchange Road, Ortigas Center',
  addressLocality: 'Pasig City',
  addressRegion: 'Metro Manila',
  addressCountry: 'PH',
};
const TELEPHONE = '+63 915 888 9482';
const EMAIL = 'contact@alphapremiergroup.com';
// Both numbers on the contact page: 0915 888 9482 / (02) 8 650 2540.
const CONTACT_POINTS = [TELEPHONE, '+63 2 8650 2540'].map((telephone) => ({
  '@type': 'ContactPoint',
  contactType: 'customer service',
  telephone,
  email: EMAIL,
  areaServed: 'PH',
  availableLanguage: ['en', 'fil'],
}));
const SOCIALS = [
  'https://www.facebook.com/alphapremierRealty',
  'https://www.instagram.com/the.alphapremiergroup/',
  'https://www.tiktok.com/@alphapremiergroup',
];

export type EnterpriseSlug =
  | 'realty' | 'luxe-prime' | 'swiftclear' | '88prime'
  | 'alta-venture' | 'dynamic-tree' | 'construction' | 'virtual-office';
export type EnterprisePage = 'home' | 'services' | 'blogs' | 'careers' | 'inquire';

interface EnterpriseMeta {
  /** Name for titles and structured data when the short name in ENTERPRISES is too generic to identify the business. */
  name?: string;
  title: string;
  description: string;
  /** Short phrase used in sub-page descriptions. */
  focus: string;
  /** What the services page offers, in the words buyers search with; leads its <title>. */
  servicesTitle: string;
  logo: string;
  /** Sub-pages that have their own URL (others are in-page state and canonicalize to home). */
  routed: EnterprisePage[];
  schemaType: 'RealEstateAgent' | 'Organization';
  sameAs?: string[];
  /** Licensed broker of record, shown as a PRC credential so search engines and AI answers can verify the license. */
  broker?: { name: string; prcRegNo: string };
}

/** Monthly price of a Virtual Office plan ("₱2,899 / mo" -> 2899); 0 for "Contact for Price". */
const planPrice = (pkg: { price: string }) => Number(pkg.price.replace(/[^0-9.]/g, ''));
const VO_FROM_PRICE = Math.min(...VO_FALLBACK_PACKAGES.map(planPrice).filter(Boolean));

const REALTY_SOCIALS = [
  'https://www.facebook.com/alphapremierRealty',
  'https://www.instagram.com/the.alphapremiergroup/',
  'https://www.tiktok.com/@alphapremiergroup',
];

const ENTERPRISE_META: Record<EnterpriseSlug, EnterpriseMeta> = {
  realty: {
    title: 'Alpha Premier Realty | Commercial Real Estate & Brokerage',
    description: 'Alpha Premier Realty is a Philippine property brokerage and investment advisory firm for commercial high-rises, logistics warehouses, and luxury residences.',
    focus: 'commercial, industrial, and residential property brokerage',
    servicesTitle: 'Commercial Property Brokerage Services',
    logo: '/images/realty-banner-logo.png',
    routed: ['services', 'blogs', 'careers', 'inquire'],
    schemaType: 'RealEstateAgent',
    sameAs: REALTY_SOCIALS,
    broker: ENTERPRISE_CONFIGS.realty.broker,
  },
  'luxe-prime': {
    title: 'Luxe Prime Realty | Luxury Estates & Residences',
    description: 'Luxe Prime Realty — where prestige meets practicality. Co-managed subleasing, end-to-end property administration, and tailored leasing strategies.',
    focus: 'co-managed subleasing and end-to-end property administration',
    servicesTitle: 'Subleasing & Property Management',
    logo: '/assets/luxe-prime/7._LOGO_LUXE_PRIME-png.png',
    routed: ['services', 'blogs', 'careers', 'inquire'],
    schemaType: 'RealEstateAgent',
    sameAs: REALTY_SOCIALS,
  },
  swiftclear: {
    title: 'SwiftClear | Facility & Cleaning Services',
    description: 'SwiftClear provides professional facility cleaning, hospital-standard disinfection, pest control management, and aircon maintenance.',
    focus: 'facility cleaning, disinfection, pest control, and aircon maintenance',
    servicesTitle: 'Cleaning, Disinfection & Pest Control',
    logo: '/images/swiftclear-logo.png',
    routed: ['services', 'blogs', 'careers', 'inquire'],
    schemaType: 'Organization',
  },
  '88prime': {
    title: '88 Prime Consumer Goods Trading | B2B Supplies',
    description: '88 Prime Consumer Goods Trading — Supplying Smarter, Delivering Better. B2B corporate supplies, industrial PVC/WPC panels, and HVAC solutions.',
    focus: 'B2B corporate supplies, PVC/WPC panels, and HVAC solutions',
    servicesTitle: 'B2B Supplies, PVC/WPC Panels & HVAC',
    logo: '/assets/images/sstcompany-88prime11.png',
    routed: ['services', 'blogs', 'careers', 'inquire'],
    schemaType: 'Organization',
  },
  'alta-venture': {
    title: 'Alta Venture | Global BPO & Offshoring Solutions',
    description: 'Alta Venture Outsourcing — BPO services, fractional CFO, talent & HR, IT, customer experience, back-office operations, and risk & compliance solutions.',
    focus: 'BPO, fractional CFO, talent & HR, IT, and CX operations',
    servicesTitle: 'BPO, Fractional CFO & HR Outsourcing',
    logo: '/assets/images/3. Alta Venture - Logo.png',
    routed: ['services', 'blogs', 'careers', 'inquire'],
    schemaType: 'Organization',
  },
  'dynamic-tree': {
    title: 'Dynamic Tree | Talent Management & Modeling',
    description: 'Dynamic Tree — talent management, commercial modeling, brand ambassadorship, and creative event hosting under Alpha Premier Group.',
    focus: 'talent management, commercial modeling, and event hosting',
    servicesTitle: 'Talent Management, Modeling & Event Hosting',
    logo: '/assets/dynamic-tree/Dynamic_Tree_Logo-1.png',
    routed: ['services', 'blogs', 'careers', 'inquire'],
    schemaType: 'Organization',
  },
  construction: {
    title: 'Alpha Premier Construction | Commercial Fit-Outs & Civil Works',
    description: 'Alpha Premier Construction — architectural fit-out, civil works, engineering & MEP, aircon supply & installation, and on-demand material sourcing.',
    focus: 'fit-outs, civil works, MEP, and construction materials supply',
    servicesTitle: 'Fit-Outs, Civil Works & MEP',
    logo: '/assets/images/construction.png',
    routed: ['services', 'blogs', 'careers', 'inquire'],
    schemaType: 'Organization',
  },
  'virtual-office': {
    // "Virtual Office" alone names a product type, not a business: AI answers couldn't tell it apart from any other.
    name: 'Alpha Premier Group Virtual Office',
    title: 'Virtual Office in Ortigas Center | Alpha Premier Group',
    description: `Virtual office in Ortigas Center, Pasig City, Philippines: SEC, DTI and BIR (RDO 043) compliant business address with mail handling and meeting rooms, from ₱${VO_FROM_PRICE.toLocaleString('en-US')} a month.`,
    focus: 'virtual office addresses and meeting facilities',
    servicesTitle: 'Virtual Office Plans in Ortigas Center',
    logo: '/assets/images/logo2025.png',
    routed: ['inquire'],
    schemaType: 'Organization',
  },
};

function isEnterpriseSlug(slug: string): slug is EnterpriseSlug {
  return Object.prototype.hasOwnProperty.call(ENTERPRISE_META, slug);
}

function enterpriseName(slug: EnterpriseSlug): string {
  return ENTERPRISE_META[slug].name ?? ENTERPRISES.find((e) => e.slug === slug)?.name ?? SITE_NAME;
}

const PAGE_LABEL: Record<Exclude<EnterprisePage, 'home'>, string> = {
  services: 'Services',
  blogs: 'Blogs & News',
  careers: 'Careers',
  inquire: 'Inquire',
};

// Sub-page titles say what the page is for ("Contact Alpha Premier Realty"), not just its menu label.
function enterprisePageTitle(page: Exclude<EnterprisePage, 'home'>, name: string, servicesTitle: string): string {
  switch (page) {
    case 'services': return `${servicesTitle} | ${name}`;
    case 'blogs': return `${name} Blog: News & Insights`;
    case 'careers': return `Careers at ${name}: Job Openings`;
    case 'inquire': return `Contact ${name} | Ortigas Center, Pasig City`;
  }
}

function enterprisePageDescription(page: EnterprisePage, name: string, focus: string): string {
  switch (page) {
    case 'services': return `Explore ${name} services: ${focus}. An Alpha Premier Group company in Ortigas Center, Pasig City.`;
    case 'blogs': return `News, insights, and updates on ${focus} from ${name}, part of Alpha Premier Group.`;
    case 'careers': return `Open positions at ${name} (${focus}), part of Alpha Premier Group.`;
    case 'inquire': return `Contact ${name} to schedule a consultation or ask about ${focus}.`;
    default: return '';
  }
}

const absolute = (src: string) => (src.startsWith('http') ? src : `${SITE_ORIGIN}${encodeURI(src)}`);

export const ORGANIZATION_JSONLD = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: 'Alpha Premier Group of Companies',
  alternateName: SITE_NAME,
  url: `${SITE_ORIGIN}/`,
  logo: absolute('/favicon.png'),
  email: EMAIL,
  telephone: TELEPHONE,
  contactPoint: CONTACT_POINTS,
  address: ADDRESS,
  areaServed: 'PH',
  sameAs: SOCIALS,
  subOrganization: (Object.keys(ENTERPRISE_META) as EnterpriseSlug[]).map((slug) => ({
    '@type': ENTERPRISE_META[slug].schemaType,
    '@id': `${enterpriseOrigin(slug)}/#organization`,
    name: enterpriseName(slug),
    url: `${enterpriseOrigin(slug)}/`,
  })),
};

export const WEBSITE_JSONLD = {
  '@type': 'WebSite',
  '@id': `${SITE_ORIGIN}/#website`,
  name: SITE_NAME,
  url: `${SITE_ORIGIN}/`,
  publisher: { '@id': ORG_ID },
  inLanguage: 'en-PH',
};

// The priced Virtual Office plans as offers, so search engines and AI answers can quote the monthly rates.
// Same plans and prices as the landing page's pricing cards (VirtualOfficeSection.tsx).
function virtualOfficeOffers() {
  return VO_FALLBACK_PACKAGES.flatMap((pkg) => {
    const price = planPrice(pkg);
    if (!price) return [];
    return [{
      '@type': 'Offer',
      name: pkg.title,
      description: pkg.description,
      price,
      priceCurrency: 'PHP',
      priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'PHP', unitText: 'MONTH' },
      itemOffered: { '@type': 'Service', name: `${pkg.title} Virtual Office`, areaServed: 'PH' },
      url: `${enterpriseOrigin('virtual-office')}/`,
    }];
  });
}

function brokerJsonLd(broker: { name: string; prcRegNo: string }) {
  return {
    '@type': 'Person',
    name: broker.name,
    jobTitle: 'Licensed Real Estate Broker',
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'license',
      name: 'Real Estate Broker',
      identifier: broker.prcRegNo,
      recognizedBy: { '@type': 'GovernmentOrganization', name: 'Professional Regulation Commission', url: 'https://www.prc.gov.ph/' },
    },
  };
}

function enterpriseJsonLd(slug: EnterpriseSlug) {
  const meta = ENTERPRISE_META[slug];
  return {
    '@type': meta.schemaType,
    '@id': `${enterpriseOrigin(slug)}/#organization`,
    name: enterpriseName(slug),
    description: meta.description,
    url: `${enterpriseOrigin(slug)}/`,
    logo: absolute(meta.logo),
    ...(meta.schemaType === 'RealEstateAgent' ? { image: absolute(meta.logo) } : {}),
    email: EMAIL,
    telephone: TELEPHONE,
    contactPoint: CONTACT_POINTS,
    address: ADDRESS,
    areaServed: 'PH',
    makesOffer: slug === 'virtual-office' ? virtualOfficeOffers() : undefined, // undefined: left out of the JSON
    employee: meta.broker ? brokerJsonLd(meta.broker) : undefined,
    parentOrganization: { '@id': ORG_ID, name: 'Alpha Premier Group of Companies', url: `${SITE_ORIGIN}/` },
    ...(meta.sameAs ? { sameAs: meta.sameAs } : {}),
  };
}

interface SeoProps {
  title: string;
  description: string;
  /** Path on the canonical host, e.g. '/blogs'. Defaults to '/'. */
  path?: string;
  /** Enterprise subdomain that owns the page; omit for apex (corporate) pages. */
  enterprise?: EnterpriseSlug;
  image?: string;
  noindex?: boolean;
  /** Schema.org nodes; emitted as one @graph block. */
  jsonLd?: object[];
}

export default function Seo({ title, description, path = '/', enterprise, image, noindex, jsonLd }: SeoProps) {
  const origin = enterprise ? enterpriseOrigin(enterprise) : SITE_ORIGIN;
  const url = `${origin}${path}`;
  const img = image ? absolute(image) : DEFAULT_IMAGE;
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {noindex ? <meta name="robots" content="noindex, follow" /> : <link rel="canonical" href={url} />}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_PH" />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      {!noindex && <meta property="og:url" content={url} />}
      <meta property="og:image" content={img} />
      {!image && <meta property="og:image:width" content="1376" />}
      {!image && <meta property="og:image:height" content="768" />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={img} />
      {jsonLd && jsonLd.length > 0 && (
        <script type="application/ld+json">
          {JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonLd })}
        </script>
      )}
    </Helmet>
  );
}

/** Metadata for an enterprise page. Sub-pages without their own URL canonicalize to the enterprise home. */
export function EnterpriseSeo({ slug, page = 'home' }: { slug: string; page?: EnterprisePage }) {
  if (!isEnterpriseSlug(slug)) return null;
  const meta = ENTERPRISE_META[slug];
  const name = enterpriseName(slug);
  if (page === 'home' || !(page in PAGE_LABEL)) {
    return <Seo enterprise={slug} title={meta.title} description={meta.description} jsonLd={[enterpriseJsonLd(slug)]} />;
  }
  const routed = meta.routed.includes(page);
  const origin = enterpriseOrigin(slug);
  // A sub-page with its own URL gets a breadcrumb trail (Company > Services) for search results.
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name, item: `${origin}/` },
      { '@type': 'ListItem', position: 2, name: PAGE_LABEL[page], item: `${origin}/${page}` },
    ],
  };
  return (
    <Seo
      enterprise={slug}
      path={routed ? `/${page}` : '/'}
      title={enterprisePageTitle(page, name, meta.servicesTitle)}
      description={enterprisePageDescription(page, name, meta.focus)}
      jsonLd={routed ? [breadcrumb] : undefined}
    />
  );
}
