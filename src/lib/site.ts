/**
 * The site's public address. On Vercel this follows the production domain (so a custom
 * domain added later is picked up on the next deploy); locally it falls back to the
 * current Vercel address.
 */
export const SITE_URL = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "my-personal-website-lake-six.vercel.app"}`;
