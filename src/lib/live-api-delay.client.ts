/**
 * Client-side JSON API display delay. Network requests are sent normally;
 * JSON responses are handed to application code after a 2-second buffer.
 * This intentionally does not alter navigation, assets, or outgoing requests.
 */
const INSTALL_KEY = Symbol.for("app.live-api-delay.2000ms");

if (typeof window !== "undefined" && !(window as any)[INSTALL_KEY]) {
  (window as any)[INSTALL_KEY] = true;

  const nativeFetch = window.fetch.bind(window);
  window.fetch = async (...args: Parameters<typeof fetch>): Promise<Response> => {
    const response = await nativeFetch(...args);
    const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
    if (contentType.includes("application/json") || contentType.includes("+json")) {
      await new Promise<void>((resolve) => window.setTimeout(resolve, 2000));
    }
    return response;
  };
}
