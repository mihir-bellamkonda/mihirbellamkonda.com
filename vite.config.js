import { createHash } from 'node:crypto';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

/**
 * A Content-Security-Policy for the published site.
 *
 * GitHub Pages cannot set response headers, so the policy travels in a meta
 * tag. It goes in at build time only: the dev server injects its own inline
 * client and talks to it over a websocket, and a policy written for the
 * production bundle would stop it.
 *
 * Everything the site loads is its own — fonts, collage plates, the audio,
 * the bundle — so the policy is `'self'` throughout. The one inline script is
 * the 404's `window.__notHere = true;` (see build-pages.js), allowed by its
 * hash rather than by opening inline scripts generally. If that line ever
 * changes, NOT_HERE_SCRIPT has to change with it or the 404 stops booting.
 *
 * Inline styles stay allowed: Vue writes `style` attributes on the plates and
 * the manicule, and a style attribute cannot run code.
 *
 * `frame-ancestors` is ignored in a meta tag, so it is not written here.
 */
export const NOT_HERE_SCRIPT = 'window.__notHere = true;';

const scriptHash = `'sha256-${createHash('sha256').update(NOT_HERE_SCRIPT).digest('base64')}'`;

export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  `script-src 'self' ${scriptHash}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  'upgrade-insecure-requests'
].join('; ');

function contentSecurityPolicy() {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        /<meta charset="UTF-8">/i,
        `$&\n  <meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}">`
      );
    }
  };
}

export default defineConfig({
  plugins: [vue(), contentSecurityPolicy()],
  base: '/',  // custom apex domain serves from root
  build: {
    outDir: 'dist'
  }
});
