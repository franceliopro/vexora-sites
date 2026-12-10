export interface AppEnv {
  DB?: D1Database;
  MEDIA?: R2Bucket;
  ADMIN_SETUP_TOKEN?: string;
  PUBLIC_SITE_URL?: string;
  [key: string]: unknown;
}

let cached: AppEnv | null = null;

/**
 * Bindings are imported lazily: a top-level `cloudflare:workers` import would
 * break Astro's prerender environment for the static pages.
 */
export async function getEnv(): Promise<AppEnv> {
  if (cached) return cached;
  try {
    const workers = await import("cloudflare:workers");
    cached = (workers.env || {}) as AppEnv;
  } catch {
    cached = {};
  }
  return cached;
}

export async function requireDb(): Promise<D1Database> {
  const env = await getEnv();
  if (!env.DB) {
    throw new Error("Banco de dados D1 não configurado (binding DB).");
  }
  return env.DB;
}
