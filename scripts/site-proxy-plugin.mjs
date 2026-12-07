/** Serves the 13L site in place of the shop home. No auto login and no auto game. */

const UPSTREAM = "https://13lwin.com";

/** @param {string} pathname */
export function proxied(pathname) {
  if (pathname === "/") return true;
  if (pathname === "/login" || pathname.startsWith("/login/")) return true;
  if (pathname === "/register" || pathname.startsWith("/register/")) return true;
  if (pathname === "/main" || pathname.startsWith("/main/")) return true;
  if (pathname === "/game" || pathname.startsWith("/game/")) return true;
  if (pathname === "/wallet" || pathname.startsWith("/wallet/")) return true;
  if (pathname === "/arUpi" || pathname.startsWith("/arUpi")) return true;
  if (pathname.startsWith("/assets/") && pathname.slice("/assets/".length).includes("/")) return true;
  return ["/js/", "/css/", "/images/", "/img/", "/webapi/", "/themes-", "/src/assets/", "/api/"].some((prefix) =>
    pathname.startsWith(prefix),
  );
}

/** @param {string} text */
function rewrite(text) {
  return text.replaceAll("https://13lwin.com/", "/").replaceAll("https://13lwin.com", "");
}

const SKIP_HEADERS = new Set([
  "host",
  "connection",
  "content-length",
  "accept-encoding",
  "transfer-encoding",
]);

/**
 * @param {string} rawPathAndQuery
 * @param {string} method
 * @param {Headers} incoming
 * @param {Uint8Array | undefined} body
 */
export async function proxySiteRequest(rawPathAndQuery, method, incoming, body) {
  const upstream = new URL(rawPathAndQuery || "/", UPSTREAM);
  if (upstream.host !== "13lwin.com") return null;
  /** @type {Record<string, string>} */
  const forwarded = {};
  incoming.forEach((value, key) => {
    if (!SKIP_HEADERS.has(key.toLowerCase()) && value) forwarded[key] = value;
  });
  if (!forwarded.accept) forwarded.accept = "*/*";
  if (!forwarded["user-agent"]) forwarded["user-agent"] = "Mozilla/5.0";
  /** @type {ArrayBuffer | undefined} */
  let payload;
  if (method !== "GET" && method !== "HEAD" && body) {
    payload = new ArrayBuffer(body.byteLength);
    new Uint8Array(payload).set(body);
  }
  const response = await fetch(upstream, {
    method,
    redirect: "follow",
    headers: forwarded,
    body: payload,
  });
  const type = response.headers.get("content-type") || "application/octet-stream";
  const headers = new Headers();
  headers.set("content-type", type);
  headers.set("cache-control", "no-store");
  headers.set("access-control-allow-origin", "*");
  if (method === "HEAD") return new Response(null, { status: response.status, headers });
  const textual = /text\/|javascript|json|xml|svg/.test(type);
  if (!textual) {
    return new Response(await response.arrayBuffer(), { status: response.status, headers });
  }
  let text = rewrite(await response.text());
  return new Response(text, { status: response.status, headers });
}

export function siteProxyPlugin() {
  return {
    name: "latch-site-proxy",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        try {
          const rawUrl = req.url || "/";
          const pathOnly = rawUrl.split("?")[0] || "/";
          if (pathOnly === "/pay-status") {
            const target = new URL(rawUrl, "http://local").searchParams.get("u") || "";
            if (!/^https:\/\//i.test(target)) {
              res.statusCode = 400;
              res.end('{"expired":false}');
              return;
            }
            const looked = await fetch(target, { redirect: "follow" });
            const text = (await looked.text()).slice(0, 20000);
            const expired = /link has expired|initiate a new payment|payment expired/i.test(text);
            res.statusCode = 200;
            res.setHeader("content-type", "application/json");
            res.end(JSON.stringify({ expired }));
            return;
          }
          if (pathOnly === "/api/pin") {
            const query = new URL(rawUrl, "http://local").searchParams;
            const lat = query.get("lat");
            const lng = query.get("lng");
            const q = query.get("q");
            const upstream = q
              ? `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&countrycodes=in&limit=5&q=${encodeURIComponent(q)}`
              : `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&lat=${encodeURIComponent(lat || "")}&lon=${encodeURIComponent(lng || "")}`;
            const looked = await fetch(upstream, {
              headers: { "user-agent": "TadkaShop/1.0 (address pin lookup)", accept: "application/json" },
            });
            const payload = await looked.json();
            const row = Array.isArray(payload) ? payload[0] : payload;
            const address = row?.address || {};
            const pin = String(address.postcode || "").replace(/\D/g, "").slice(0, 6);
            res.statusCode = 200;
            res.setHeader("content-type", "application/json");
            res.end(JSON.stringify({
              lat: Number(row?.lat || lat || 0),
              lng: Number(row?.lon || lng || 0),
              pin,
              city: address.city || address.town || address.village || address.state_district || "",
              state: address.state || "",
              area: address.suburb || address.neighbourhood || address.city_district || "",
              line: row?.display_name || "",
              results: Array.isArray(payload)
                ? payload.slice(0, 5).map((item) => ({ label: item.display_name, lat: Number(item.lat), lng: Number(item.lon) }))
                : [],
            }));
            return;
          }
          if (!proxied(pathOnly)) {
            next();
            return;
          }
          const method = (req.method || "GET").toUpperCase();
          if (method !== "GET" && method !== "HEAD" && !pathOnly.startsWith("/api/")) {
            next();
            return;
          }
          /** @type {Buffer[]} */
          const chunks = [];
          if (method !== "GET" && method !== "HEAD") {
            for await (const chunk of req) chunks.push(Buffer.from(chunk));
          }
          const incoming = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (value === undefined) continue;
            incoming.set(key, Array.isArray(value) ? value.join(", ") : String(value));
          }
          const response = await proxySiteRequest(
            rawUrl,
            method,
            incoming,
            chunks.length ? new Uint8Array(Buffer.concat(chunks)) : undefined,
          );
          if (!response) {
            next();
            return;
          }
          res.statusCode = response.status;
          response.headers.forEach((value, key) => {
            res.setHeader(key, value);
          });
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (error) {
          console.error("[latch] site proxy failed", error);
          if (!res.headersSent) {
            res.statusCode = 502;
            res.setHeader("content-type", "text/plain; charset=utf-8");
            res.end("Login screen unavailable");
          }
        }
      });
    },
  };
}
