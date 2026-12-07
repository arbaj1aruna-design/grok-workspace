import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/pin")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const query = new URL(request.url).searchParams;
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
        return Response.json({
          lat: Number(row?.lat || lat || 0),
          lng: Number(row?.lon || lng || 0),
          pin: String(address.postcode || "").replace(/\D/g, "").slice(0, 6),
          city: address.city || address.town || address.village || address.state_district || "",
          state: address.state || "",
          area: address.suburb || address.neighbourhood || address.city_district || "",
          line: row?.display_name || "",
          results: Array.isArray(payload)
            ? payload.slice(0, 5).map((item: { display_name?: string; lat?: string; lon?: string }) => ({
                label: item.display_name,
                lat: Number(item.lat),
                lng: Number(item.lon),
              }))
            : [],
        });
      },
    },
  },
});
