/// <reference types="astro/client" />

// Declare CSS modules for side-effect imports using aliases
declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}


// Cloudflare runtime environment for the on-demand routes
// (src/pages/api/connect.ts, src/pages/connect/contact.vcf.ts).
// Values come from the Worker's variables/secrets in the Cloudflare dashboard,
// or from .dev.vars locally. All optional: a missing value must be handled.
declare module "cloudflare:workers" {
  export const env: {
    readonly GOOGLE_SHEET_WEBHOOK_URL?: string;
    readonly VCARD_FN?: string;
    readonly VCARD_N?: string;
    readonly VCARD_ORG?: string;
    readonly VCARD_TEL?: string;
    readonly VCARD_EMAIL?: string;
    readonly VCARD_URL?: string;
  };
}
