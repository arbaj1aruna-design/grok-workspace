/**
 * Published apps do not run the Vite dev proxy. This serves the 13L login
 * document and its assets so the in-page screen is not the app's own 404.
 */
import { proxied, proxySiteRequest } from "../../scripts/site-proxy-plugin.mjs";

interface ProxyEvent {
  url: URL;
  req: { method?: string; headers: Headers; arrayBuffer: () => Promise<ArrayBuffer> };
}

export default async function siteProxyMiddleware(event: ProxyEvent, next: () => unknown) {
  const method = (event.req.method ?? "GET").toUpperCase();
  const path = event.url.pathname;
  if (!proxied(path)) return next();
  if (method !== "GET" && method !== "HEAD" && !path.startsWith("/api/")) return next();
  try {
    const raw = method === "GET" || method === "HEAD" ? undefined : await event.req.arrayBuffer();
    const response = await proxySiteRequest(
      path + event.url.search,
      method,
      event.req.headers,
      raw ? new Uint8Array(raw) : undefined,
    );
    return response ?? next();
  } catch (error) {
    console.error("[latch] site proxy failed", error);
    return new Response("Login screen unavailable", {
      status: 502,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
}
