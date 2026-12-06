// src/i18n/languages/en.ts

/**
 * English translation source.
 *
 * This file defines the canonical translation schema used by
 * all other language files.
 *
 * Voice: calm, objective and specific. No superlatives ("luxury",
 * "world-class"), no urgency, no claims the site can't back up:
 * studies are labeled as self-initiated, aerial capture is offered
 * only after FAA Part 107 certification, and nothing implies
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
    studiesTitle: "Studies | AOSET Visuals",
    studiesDescription:
      "Self-initiated spatial and material studies by AOSET Visuals, in production.",
    sectorsTitle: "Sectors | AOSET Visuals",
    sectorsDescription:
      "How one capture and web system serves marine, aviation, architecture, commercial property and fine art clients in South Florida.",
    contactTitle: "Private briefing | AOSET Visuals",
  },

  /**
   * Main navigation. The logo links home, so there is no Home item.
   */
  nav: {
    studies: "Studies",
    sectors: "Sectors",
    about: "About",
    briefing: "Private briefing",
    label: "Main navigation",
    mobileLabel: "Mobile navigation",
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
    primaryCta: "Request a private briefing",
    secondaryCta: "View studies",
  },

  /**
   * Studies (home section and /work).
   */
  studies: {
    heading: "Studies",
    intro:
      "Each study applies the full system, from capture to the finished page, to one subject.",
    note: "The studies shown here were initiated and produced by AOSET Visuals to show how the system works. They are not client commissions. Commissioned work is confidential and is shared only with the client's permission.",
    label: "Studio study",
    status: {
      inProduction: "In production",
      published: "Published",
    },
    viewAll: "All studies",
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
          "Marble, lacquered millwork and glass recorded with their reflections intact, at two light angles.",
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
    studyLabel: "Related study",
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
      architecture: {
        title: "Architecture, fabrication and trades",
        summary:
          "Stone, millwork and glass recorded as they look in real light, and records of walls before they close.",
        context:
          "Stone importers, architectural millwork, glass and metal fabricators, and pool and landscape builders, along with residential projects that need a visual record before drywall.",
        captured: [
          "Marble, lacquer, glass and metal with their reflections",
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
      "AOSET Visuals is a Miami practice for visual direction, spatial capture and custom web, led by Abel T. Oset. Every project runs through one method, from capture to the page a buyer sees.",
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
          "Handheld 3D capture (Gaussian splatting) that keeps reflections on lacquer, stone and glass. Aerial and FPV capture after FAA Part 107 certification.",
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
          "Photography and handheld 3D capture on site, under steady light, with permission in writing.",
      },
      {
        title: "Curate",
        description:
          "Cleanup, colour true to the material, and writing in English and Spanish.",
      },
      {
        title: "Deliver",
        description:
          "A fast page or private viewer on your domain. 3D views load only when someone asks for them.",
      },
    ],
  },

  /**
   * Homepage closing section.
   */
  closing: {
    title: "Every project starts with a private briefing.",
    description:
      "Briefings are held in person in Miami or by video, in English or Spanish.",
    cta: "Request a private briefing",
  },

  /**
   * Contact page (private briefing).
   */
  contact: {
    heading: "Request a private briefing",
    intro:
      "Describe the asset and what it needs. Briefings are held in person in Miami or by video, in English or Spanish.",
    form: {
      firstName: "First name",
      lastName: "Last name",
      email: "Email",
      phone: "Phone (optional)",
      sector: "Sector (optional)",
      sectorPlaceholder: "Select a sector",
      sectorOther: "Other",
      subject: "Subject",
      message: "Message",
      submit: "Send request",
      sending: "Sending…",
      success: "Thank you. Your request has been sent.",
      error: "The request couldn't be sent. Please try again.",
      invalidEmail: "Enter a valid email address.",
      invalidEmailSubmit: "Enter a valid email address before sending.",
      ariaLabel: "Request a private briefing with AOSET Visuals",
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
      saveContact: "Save Contact",
      whatsapp: "WhatsApp",
      website: "Website",
      call: "Call",
      message: "Message",
    },
    form: {
      heading: "Send a Message",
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
    work: "View studies",
    contact: "Private briefing",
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
