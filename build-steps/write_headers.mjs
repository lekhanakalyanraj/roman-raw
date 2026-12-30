// Runs after `next build`. Writes out/_headers, which tells the host (Cloudflare Pages) what to send with every page.
//
// The main one is the Content-Security-Policy: the browser refuses to run any script that is not ours. Next.js puts a
// few small scripts inside the page itself, so each is listed by its hash. They change with every build.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const OUT = path.resolve(import.meta.dirname, '..', 'out');
const LONGEST_LINE = 2000; // Cloudflare ignores longer ones
const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;

const pages = readdirSync(OUT, { recursive: true }).filter(file => file.endsWith('.html'));
const hashes = new Set();
for (const page of pages) {
  for (const [, script] of readFileSync(path.join(OUT, page), 'utf8').matchAll(INLINE_SCRIPT)) {
    hashes.add(`'sha256-${createHash('sha256').update(script).digest('base64')}'`);
  }
}

const tileStorage = process.env.NEXT_PUBLIC_TILE_STORAGE;
const policy = [
  "default-src 'none'",
  `script-src 'self' ${[...hashes].join(' ')}`,
  "style-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  `connect-src 'self'${tileStorage ? ` ${new URL(tileStorage).origin}` : ''}`,
  "worker-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

const headers = `/*
  Content-Security-Policy: ${policy}
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Strict-Transport-Security: max-age=31536000

/data/*
  Cache-Control: public, max-age=3600
`;

const tooLong = headers.split('\n').find(line => line.length > LONGEST_LINE);
if (tooLong) throw new Error(`This header is too long for the host: ${tooLong.slice(0, 80)}...`);
writeFileSync(path.join(OUT, '_headers'), headers);
console.log(`Wrote out/_headers for ${pages.length} pages, with ${hashes.size} scripts allowed by hash.`);
