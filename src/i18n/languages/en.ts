// src/i18n/languages/en.ts

/**
 * English translation source.
 *
 * This file defines the canonical translation schema used by
 * all other language files.
 *
 * Voice: calm, objective and specific. No superlatives ("luxury",
 * "world-class"), no urgency, no claims the site can't back up:
 * self-initiated entries are labeled as studio studies, aerial and
 * FPV are described as selective perspectives, and nothing implies
 * survey-grade measurement or insurer acceptance.
 */

export const en = {
  /**
   * Page metadata.
   */
  meta: {
    homeTitle: "AOSET Visuals | Visual direction, spatial capture and web",
    homeDescription:
      "Visual direction, spatial capture and custom web for complex physical assets. Based in Miami.",
    studiesTitle: "Work | AOSET Visuals",
    // When the first study is published, replace with:
    // "Spatial and material work by AOSET Visuals, including self-initiated studio studies."
    studiesDescription:
      "Spatial and material work by AOSET Visuals, beginning with self-initiated studio studies in production.",
    sectorsTitle: "Sectors | AOSET Visuals",
    sectorsDescription:
      "How one capture and web system serves marine, architecture, commercial property, aviation and fine art clients in South Florida.",
    contactTitle: "Commission Inquiry | AOSET Visuals",
  },

  /**
   * Main navigation. The logo links home, so there is no Home item.
   */
  nav: {
    studies: "Work",
    sectors: "Sectors",
    about: "About",
    briefing: "Inquire",
    label: "Main navigation",
    mobileLabel: "Mobile navigation",
    // Accessible names for icon-only controls (read by screen readers)
    home: "AOSET Visuals — Home",
    menuOpen: "Open navigation menu",
    menuClose: "Close navigation menu",
    themeToDark: "Switch to dark mode",
    themeToLight: "Switch to light mode",
    languageSelect: "Select language",
    language: "Language",
    backToTop: "Back to top",
    skipToContent: "Skip to content",
  },

  /**
   * Homepage hero.
   */
  hero: {
    statement: {
      line1: "Elevating",
      line2: "the Visible Layer.",
    },
    subtitle:
      "Visual direction, spatial capture and custom web for complex physical assets.",
    location: "Miami, Florida",
    primaryCta: "Submit an inquiry",
    secondaryCta: "View work",
  },

  /**
   * Work section (home and /work): studio studies and, later, commissions.
   */
  studies: {
    heading: "Work",
    intro:
      "Each project applies the full system—from capture to the finished web environment—to a focused subject.",
    note: "Entries marked Studio study were initiated and produced by AOSET Visuals to show how the system works. They are not client commissions. Commissioned work is confidential and is shared only with the client's permission.",
    labels: {
      study: "Studio study",
      commission: "Commission",
    },
    status: {
      inProduction: "In production",
      published: "Published",
    },
    viewAll: "All work",
    items: {
      helmSalon: {
        title: "Helm & Salon Refit Study",
        sector: "Marine",
        summary:
          "A reupholstered helm seat and salon banquette: hide, stitching, teak and hardware, with before and after states.",
      },
      stoneMillwork: {
        title: "Stone & Millwork Material Study",
        sector: "Architecture and trades",
        summary:
          "Marble, lacquered millwork and architectural glass documented under controlled lighting angles to preserve surface depth and grain.",
      },
      cabinHangar: {
        title: "Cabin & Hangar Dossier",
        sector: "Aviation and collector vaults",
        summary:
          "A private walkthrough with cabinetry detail, shared by link in place of a static PDF.",
      },
    },
  },

  /**
   * Sectors (home summary and /sectors).
   */
  sectors: {
    heading: "Sectors",
    intro:
      "One method for capture, curation and delivery, applied to five kinds of physical assets in South Florida.",
    more: "Read about this sector",
    viewAll: "All sectors",
    capturedLabel: "What gets captured",
    deliveredLabel: "What gets delivered",
    studyLabel: "Related project",
    cta: "Discuss a commission",
    items: {
      marine: {
        title: "Marine, superyachts and boatyards",
        summary:
          "Helm, salon and joinery that remote owners and captains can inspect before they travel.",
        context:
          "Refit yards, upholstery and teak ateliers, dry-stack marinas and custom builders in Miami and Fort Lauderdale, presenting work to owners and captains who are rarely on site.",
        captured: [
          "Helm, salon and cockpit interiors",
          "Hide, stitching, teak and hardware up close",
          "Before and after refit states",
          "Slip and marina orientation",
        ],
        delivered: [
          "Interactive 3D views with material notes",
          "Before and after comparisons",
          "A bilingual presentation page on the client's domain",
        ],
      },
      architecture: {
        title: "Architecture, fabrication and trades",
        summary:
          "Stone, millwork and glass recorded as they look in real light, and records of walls before they close.",
        context:
          "Stone importers, architectural millwork, glass and metal fabricators, and pool and landscape builders, along with residential projects that need a visual record before drywall.",
        captured: [
          "Marble, lacquered millwork, glass and architectural metalwork",
          "Installed millwork and fabrication",
          "Framing and services before walls close",
        ],
        delivered: [
          "Material studies visitors can turn in the browser",
          "Finish sheets with measured dimensions where provided",
          "Dated visual records of each stage",
        ],
      },
      commercial: {
        title: "Commercial real estate, industrial and venues",
        summary:
          "Clear heights, dock flow and venue layouts in a viewer on your own site.",
        context:
          "Industrial corridors in Doral, Medley and Airport West, cold-storage and logistics facilities, and boutique hospitality and event venues that present to out-of-state buyers and tenants.",
        captured: [
          "Warehouse and facility interiors",
          "Docks, yards and circulation",
          "Venue rooms and event layouts",
        ],
        delivered: [
          "Overhead plan and walkthrough views",
          "Labeled zones, with heights shown only where measured on site",
          "A viewer on the client's own domain, with no third-party embeds",
        ],
      },
      aviation: {
        title: "Private aviation, FBOs and hangars",
        summary:
          "Cabin and hangar walkthroughs shared privately, in place of static PDFs.",
        context:
          "Cabin refurbishment shops, fixed-base operators, new hangar developments and climate-controlled collector vaults that present to remote buyers and members.",
        captured: [
          "Cabin interiors, cabinetry and finishes",
          "Hangar and facility layouts",
          "Collector vehicles in storage",
        ],
        delivered: [
          "Private, unlisted walkthrough pages",
          "Detail views of cabinetry and finishes",
          "Facility dossiers that replace static PDFs",
        ],
      },
      restoration: {
        title: "Restoration, insurance and fine art",
        summary:
          "Dated visual records of properties before storm season, and lasting walkthroughs of exhibitions.",
        context:
          "Waterfront estates and family offices that want a visual record before hurricane season, and Design District showrooms, Wynwood galleries and artists that want an exhibition to outlast its run.",
        captured: [
          "Property interiors and exteriors, before storm season",
          "Installed exhibitions and individual works",
        ],
        delivered: [
          "Dated visual records, with capture date and device noted",
          "Permanent exhibition walkthroughs",
        ],
      },
    },
  },

  /**
   * About: capabilities and method (home section, #about).
   */
  about: {
    heading: "About",
    intro:
      "AOSET Visuals is a Miami atelier dedicated to visual direction, spatial capture and custom web architecture. Each commission follows a single disciplined progression, from on-site capture to the environment a buyer experiences.",
    capabilitiesLabel: "Capabilities",
    capabilities: {
      direction: {
        title: "Brand and visual direction",
        description:
          "Identity, art direction and photography that hold up next to the asset itself.",
      },
      capture: {
        title: "Spatial and material capture",
        description:
          "Three-dimensional spatial capture (Gaussian splatting) and material photography calibrated for interiors, surfaces and architectural context, alongside selective aerial and FPV perspectives.",
      },
      delivery: {
        title: "Web and interactive delivery",
        description:
          "Fast sites and private viewers on your own domain, with no third-party embeds.",
      },
    },
    methodLabel: "Method",
    method: [
      {
        title: "Capture",
        description:
          "On-site photography and spatial capture under controlled lighting conditions.",
      },
      {
        title: "Curate",
        description:
          "Cleanup, color true to the material, and copywriting in English and Spanish.",
      },
      {
        title: "Deliver",
        description:
          "A fast page or private viewer on your domain, with interactive 3D scenes loaded on demand.",
      },
    ],
  },

  /**
   * Homepage closing section.
   */
  closing: {
    title: "Every commission begins with a written brief.",
    description:
      "Share the scope and location of the asset. Each inquiry is reviewed directly before scheduling a call or site visit.",
    cta: "Submit an inquiry",
  },

  /**
   * Contact page (commission inquiry, written first).
   */
  contact: {
    heading: "Commission inquiry",
    intro:
      "Provide a brief overview of the asset, location and timeline. Each inquiry is reviewed directly before scheduling a call or site visit in Miami.",
    form: {
      firstName: "First name",
      lastName: "Last name",
      email: "Email",
      phone: "Phone (optional)",
      callLabel: "Call AOSET Visuals at +1 305 482 1642",
      organization: "Company, vessel or organization",
      organizationPlaceholder: "e.g. Atelier, shipyard or studio",
      organizationRequired: "Enter a company, vessel or organization.",
      location: "Location or area",
      locationPlaceholder: "e.g. Miami River, Doral",
      locationRequired: "Enter the location or area of the asset.",
      sector: "Sector (optional)",
      sectorPlaceholder: "Select a sector",
      sectorOther: "Other",
      message: "Message",
      submit: "Send request",
      sending: "Sending…",
      successTitle: "Request received",
      successBody:
        "Thank you. Your request will be reviewed directly, and the reply will arrive by email at the address you provided. A call, video meeting or site visit is scheduled from there.",
      successAgain: "Send another request",
      error: "The request couldn't be sent. Please try again.",
      invalidEmail: "Enter a valid email address.",
      invalidEmailSubmit: "Enter a valid email address before sending.",
      requiredField: "Complete this field.",
      ariaLabel: "Submit a commission inquiry to AOSET Visuals",
    },
  },

  /**
   * AOSET Connect experience (/connect).
   */
  connect: {
    slogan: "Elevating the Visible Layer",
    descriptor: {
      line1: "Visual direction, spatial capture",
      line2: "and custom web. Miami.",
    },
    actions: {
      saveContact: "Save contact",
      whatsapp: "WhatsApp",
      website: "Website",
      call: "Call",
      message: "Message",
    },
    form: {
      heading: "Send a message",
      name: "Name",
      email: "Email",
      phone: "Phone (optional)",
      message: "Message",
      send: "Send",
      sending: "Sending...",
      success: "Message sent successfully.",
      error: "Unable to send message. Please try again.",
    },
    accessibility: {
      languageSelector: "Language selector",
      saveContact: "Save contact for AOSET Visuals",
      whatsapp: "Contact AOSET Visuals on WhatsApp",
      website: "Visit the AOSET Visuals website",
      call: "Call AOSET Visuals",
      message: "Send a message",
      closeMessage: "Close message form",
    },
  },

  /**
   * Global footer.
   */
  footer: {
    rights: "All rights reserved.",
    location: "Miami, Florida",
    navLabel: "Footer navigation",
    socialLabel: "Social media",
  },

  /**
   * 404 page (src/pages/404.astro). The page is bilingual, so it renders
   * this block from both dictionaries.
   */
  notFound: {
    title: "Page not found",
    description:
      "This address doesn't match any page on the site. The page may have moved, or the link may contain a typo.",
    home: "Go to the home page",
    work: "View work",
    contact: "Inquire",
  },

  /**
   * Offline page (src/pages/[locale]/offline.astro), shown by the service
   * worker when a navigation fails without a network connection.
   */
  offline: {
    metaTitle: "Offline | AOSET Visuals",
    title: "You're offline",
    description: "Check your internet connection and try again.",
    retry: "Try again",
  },
} as const;

/**
 * Recursively converts literal string values into general
 * string types while preserving the complete object structure.
 *
 * Arrays are handled explicitly because `as const` generates
 * readonly tuples and arrays.
 */
type DeepStringify<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly DeepStringify<U>[]
    : T extends object
      ? {
          [K in keyof T]: DeepStringify<T[K]>;
        }
      : T;

/**
 * Canonical schema used by all localized dictionaries.
 */
export type TranslationSchema = DeepStringify<typeof en>;

export default en;
