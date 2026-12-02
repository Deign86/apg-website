// Per-enterprise config dict.
// Each entry configures the shared EnterpriseHeader and EnterpriseFooter. Contact details and
// social links are NOT here: they come from admin Site settings (useSiteSettings/companyContact).
// Co-devs adding a new enterprise: add an entry here. The slug MUST match
// the URL path segment under /subsidiaries/<slug>.

export const ENTERPRISE_CONFIGS = {
  'luxe-prime': {
    slug: 'luxe-prime',
    name: 'Luxe Prime Realty',
    botTitle: 'Luxe Prime AI',
    accentColor: '#C49A2A',
    quickPrompts: [
      'Co-Managed Subleasing',
      'End-to-End Property Admin',
      'Private Portfolio',
      'Contact Concierge',
    ],
    logoSrc: '/assets/luxe-prime/7._LOGO_LUXE_PRIME-png.webp',
    // Inquiry page (EnterpriseInquire) also asks for Company Name and Line of Business: property owners ask for the tenant's line of business.
    businessFields: true,
    logoAlt: 'Luxe Prime Realty',
    navItems: [
      { key: 'home',     label: 'Home' },
      { key: 'services', label: 'Services' },
      { key: 'blogs',    label: 'Blogs' },
      { key: 'careers',  label: 'Careers' },
    ],
    inquireLabel: 'Inquire',
    inquireKey: 'inquire',
    navTextColor: '#F5F0E8',
    initialBg: 'rgba(10, 10, 10, 0.88)',
    scrolledBg: 'rgba(10, 10, 10, 0.96)',
    mobileNavBg: 'rgba(10, 10, 10, 0.98)',
    footer: {
      logoSrc: '/assets/luxe-prime/alpha_premier_logo.webp',
      logoAlt: 'Alpha Premier Group',
      blurb: 'Luxe Prime Realty — where prestige meets practicality.',
      navItemKeys: ['home', 'services', 'blogs', 'careers'],
      copyright: '© 2026 Alpha Premier Group of Companies OPC. All rights reserved.',
    },
  },
  'dynamic-tree': {
    slug: 'dynamic-tree',
    name: 'Dynamic Tree',
    botTitle: 'Dynamic Tree AI',
    accentColor: '#C84A72',
    quickPrompts: [
      'Talent & Modeling',
      'Video Production',
      'Casting Calls',
      'Contact Concierge',
    ],
    // 220x200 rendition: the logo shows at most 64px tall here and 60px in the footer.
    logoSrc: '/imports/dynamic-tree-logo.webp',
    logoAlt: 'Dynamic Tree Modeling & Talent',
    navItems: [
      { key: 'home',     label: 'Home' },
      { key: 'services', label: 'Services' },
      { key: 'blogs',    label: 'Blogs' },
      { key: 'careers',  label: 'Careers' },
    ],
    inquireLabel: 'Inquire',
    inquireKey: 'inquire',
    navTextColor: '#1C1814',
    initialBg: 'rgba(255, 255, 255, 0.92)',
    scrolledBg: 'rgba(253, 244, 247, 0.96)',
    mobileNavBg: 'rgba(253, 244, 247, 0.98)',
    footer: {
      logoSrc: '/imports/dynamic-tree-logo.webp',
      logoAlt: 'Dynamic Tree',
      blurb: 'Dynamic Tree — Premier talent management, commercial modeling, and brand ambassadorship.',
      navItemKeys: ['home', 'services', 'blogs', 'careers'],
      copyright: '© 2026 Alpha Premier Group of Companies OPC. All rights reserved.',
    },
  },
  'alta-venture': {
    slug: 'alta-venture',
    name: 'Alta Venture Outsourcing',
    botTitle: 'Alta Venture AI',
    accentColor: '#19A48A',
    quickPrompts: [
      'Virtual CFO & Finance',
      'Talent & HR Solutions',
      'IT & CX Operations',
      'Inquire Services',
    ],
    logoSrc: '/assets/images/viber1.png',
    logoAlt: 'Alta Venture Outsourcing',
    navItems: [
      { key: 'home',     label: 'Home' },
      { key: 'services', label: 'Services' },
      { key: 'blogs',    label: 'Blogs' },
      { key: 'careers',  label: 'Careers' },
    ],
    inquireLabel: 'Inquire',
    inquireKey: 'inquire',
    navTextColor: '#F5F0E8',
    initialBg: 'transparent',
    scrolledBg: 'rgba(8, 38, 54, 0.96)',
    mobileNavBg: 'rgba(8, 38, 54, 0.98)',
    footer: {
      logoSrc: '/assets/images/3. Alta Venture - Logo.png',
      logoAlt: 'Alta Venture Outsourcing',
      blurb: 'Alta Venture Outsourcing — BPO solutions, fractional CFO, talent & HR, IT, and CX operations.',
      navItemKeys: ['home', 'services', 'blogs', 'careers'],
      copyright: '© 2026 Alpha Premier Group of Companies OPC. All rights reserved.',
    },
  },
  'construction': {
    slug: 'construction',
    name: 'Alpha Premier Construction',
    botTitle: 'Construction AI',
    accentColor: '#C5A059',
    quickPrompts: [
      'General Contracting',
      'Materials Supply',
      'Project Portfolio',
      'Contact Team',
    ],
    // 160px rendition of /assets/images/construction.png (500px): shown at most 64px tall.
    logoSrc: '/assets/alpha-construction/construction-logo.webp',
    logoAlt: 'Alpha Premier Construction',
    navItems: [
      { key: 'home',     label: 'Home' },
      { key: 'services', label: 'Services' },
      { key: 'blogs',    label: 'Blogs' },
      { key: 'careers',  label: 'Careers' },
    ],
    inquireLabel: 'Inquire',
    inquireKey: 'inquire',
    navTextColor: '#F5F0E8',
    initialBg: 'transparent',
    scrolledBg: 'rgba(10, 10, 10, 0.95)',
    mobileNavBg: 'rgba(10, 10, 10, 0.98)',
    footer: {
      logoSrc: '/assets/alpha-construction/construction-logo.webp',
      logoAlt: 'Alpha Premier Construction',
      blurb: 'Alpha Premier Construction — architectural fit-outs, general contracting, structural engineering, and HVAC systems.',
      navItemKeys: ['home', 'services', 'blogs', 'careers'],
      copyright: '© 2026 Alpha Premier Group of Companies OPC. All rights reserved.',
    },
  },
  'realty': {
    slug: 'realty',
    name: 'Alpha Premier Realty',
    // Licensed broker of record: shown in the footer and as a PRC credential in the JSON-LD (Seo.tsx).
    broker: { name: 'Nasser A. Dugasan', prcRegNo: '0017620' },
    botTitle: 'Alpha Realty AI',
    accentColor: '#C5A85C',
    logoSrc: '/images/realty-banner-logo.webp',
    logoAlt: 'Alpha Premier Realty',
    quickPrompts: [
      'Residential Property',
      'Commercial Spaces',
      'Industrial Listings',
      'Schedule Callback',
    ],
    navItems: [
      { key: 'home',       label: 'Home' },
      { key: 'properties', label: 'Properties' },
      { key: 'services',   label: 'Services' },
      { key: 'blogs',    label: 'Blogs' },
      { key: 'careers',  label: 'Careers' },
    ],
    inquireLabel: 'Inquire',
    inquireKey: 'inquire',
    navTextColor: '#F5F0E8',
    initialBg: 'transparent',
    scrolledBg: 'rgba(10, 10, 10, 0.95)',
    mobileNavBg: 'rgba(10, 10, 10, 0.98)',
    footer: {
      logoSrc: '/images/realty-banner-logo.webp',
      logoAlt: 'Alpha Premier Realty',
      blurb: 'Alpha Premier Realty — setting standard in premium brokerage, logistics hubs, and commercial investments.',
      navItemKeys: ['home', 'properties', 'services', 'blogs', 'careers'],
      copyright: '© 2026 Alpha Premier Group of Companies OPC. All rights reserved.',
    },
  },
  'swiftclear': {
    slug: 'swiftclear',
    name: 'SwiftClear Facility & Cleaning',
    botTitle: 'SwiftClear AI',
    accentColor: '#00B4D8',
    logoSrc: '/images/swiftclear-logo.webp',
    logoAlt: 'SwiftClear Facility & Cleaning Services',
    quickPrompts: [
      'Disinfection & Sanitation',
      'Aircon Cleaning & Repair',
      'Pest Control Service',
      'Post-Construction Clean',
      'Schedule Callback',
    ],
    navItems: [
      { key: 'home',     label: 'Home' },
      { key: 'services', label: 'Services' },
      { key: 'blogs',    label: 'Blogs' },
      { key: 'careers',  label: 'Careers' },
    ],
    inquireLabel: 'Inquire',
    inquireKey: 'inquire',
    navTextColor: '#000F98',
    initialBg: 'transparent',
    scrolledBg: 'rgba(255, 255, 255, 0.92)',
    mobileNavBg: 'rgba(255, 255, 255, 0.96)',
    footer: {
      logoSrc: '/images/swiftclear-logo.webp',
      logoAlt: 'SwiftClear Facility & Cleaning Services',
      blurb: 'SwiftClear — professional-grade cleaning, hospital-standard disinfection, pest management, and aircon maintenance.',
      navItemKeys: ['home', 'services', 'blogs', 'careers'],
      copyright: '© 2026 Alpha Premier Group of Companies OPC. All rights reserved.',
    },
  },
  '88prime': {
    slug: '88prime',
    name: '88 Prime',
    botTitle: '88 Prime AI',
    accentColor: '#D4AF37',
    logoSrc: '/assets/88prime/logo_88prime.png',
    logoAlt: '88 Prime',
    quickPrompts: [
      'Corporate Services',
      'Business Advisory',
      'Specialized Consulting',
      'Contact Team',
    ],
    logoSrc: '/assets/images/sstcompany-88prime11.png',
    logoAlt: '88 Prime Consumer Goods Trading',
    navItems: [
      { key: 'home',     label: 'Home' },
      { key: 'services', label: 'Services' },
      { key: 'blogs',    label: 'Blogs' },
      { key: 'careers',  label: 'Careers' },
    ],
    inquireLabel: 'Inquire',
    inquireKey: 'inquire',
    navTextColor: '#F5F0E8',
    initialBg: 'transparent',
    scrolledBg: 'rgba(12, 31, 63, 0.96)',
    mobileNavBg: 'rgba(12, 31, 63, 0.98)',
    footer: {
      logoSrc: '/assets/images/sstcompany-88prime11.png',
      logoAlt: '88 Prime Consumer Goods Trading',
      blurb: '88 Prime — BPO corporate supplies, industrial PVC/WPC panels, and HVAC solutions.',
      navItemKeys: ['home', 'services', 'blogs', 'careers'],
      copyright: '© 2026 Alpha Premier Group of Companies OPC. All rights reserved.',
    },
  },
};

export const DEFAULT_ENTERPRISE_CONFIG = {
  slug: 'apg-main',
  name: 'Alpha Premier Group',
  botTitle: 'Alpha Premier AI',
  accentColor: '#C5A059',
  quickPrompts: [
    'Properties & Realty',
    'Virtual Office Ortigas',
    'Careers & Openings',
    'Contact Details',
  ],
};

/**
 * Returns the enterprise config for the current location, or DEFAULT_ENTERPRISE_CONFIG if on
 * main routes. Determined by pathname matching.
 */
export function getEnterpriseConfig(pathname) {
  const cleanPath = (pathname || '').replace(/\/$/, '');
  const match = /^\/(?:subsidiaries\/)?([a-z0-9-]+)/i.exec(cleanPath);
  if (!match) return DEFAULT_ENTERPRISE_CONFIG;
  return ENTERPRISE_CONFIGS[match[1]] || DEFAULT_ENTERPRISE_CONFIG;
}
