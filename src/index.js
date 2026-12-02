import { handleLegacyApi } from './legacy-api.js';

/** Cloudflare Workers entrypoint: preserve /api routes and Netlify API response semantics. */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }
    // The browser's origin is forwarded to the legacy CSRF check.
    const headers = Object.fromEntries(request.headers.entries());
    const method = request.method.toUpperCase();
    const event = {
      path: url.pathname,
      httpMethod: method,
      headers,
      body: method === 'GET' || method === 'HEAD' ? null : await request.text(),
      isBase64Encoded: false,
    };
    try {
      const result = await handleLegacyApi(event);
      return new Response(method === 'HEAD' ? null : result.body, {
        status: result.statusCode || 500,
        headers: result.headers || { 'content-type': 'application/json; charset=utf-8' },
      });
    } catch (err) {
      console.error('Falha inesperada na API Cloudflare', err?.message || String(err));
      return new Response(JSON.stringify({ detail: 'Erro interno ao processar solicitação.' }), {
        status: 500,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control':'no-store' },
      });
    }
  },
};
