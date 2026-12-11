/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}
interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
}
interface R2ObjectBody {
  body: ReadableStream;
  httpEtag: string;
  httpMetadata?: { contentType?: string };
}
interface R2Bucket {
  put(key: string, value: Uint8Array, options?: unknown): Promise<unknown>;
  get(key: string): Promise<R2ObjectBody | null>;
  delete(key: string): Promise<void>;
}
declare module "cloudflare:workers" {
  export const env: Record<string, unknown>;
}
declare module "cloudflare:sockets" {
  export function connect(address: { hostname: string; port: number }, options?: {
    secureTransport?: "off" | "on" | "starttls"; allowHalfOpen?: boolean;
  }): any;
}

interface ImportMetaEnv {
  readonly PUBLIC_SITE_URL?: string;
  readonly PUBLIC_CONTACT_ENDPOINT?: string;
  readonly PUBLIC_ANNOUNCEMENTS_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
