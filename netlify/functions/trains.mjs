const API_BASE = "https://api.api.sh/indian-rail/v1";

function reply(statusCode, payload) {
  return new Response(JSON.stringify(payload), {
    status: statusCode,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

export default async (request) => {
  if (request.method !== "GET") {
    return reply(405, { success: false, error: "Method not allowed" });
  }

  const key = process.env.APISH_KEY;
  if (!key) {
    return reply(503, {
      success: false,
      error: "Train search is not configured. Add APISH_KEY in Netlify environment variables."
    });
  }

  const params = new URL(request.url).searchParams;
  const from = (params.get("from") || "").trim().toUpperCase();
  const to = (params.get("to") || "").trim().toUpperCase();
  const date = (params.get("date") || "").trim();

  if (!/^[A-Z0-9]{2,6}$/.test(from) || !/^[A-Z0-9]{2,6}$/.test(to)) {
    return reply(400, { success: false, error: "Please enter valid station codes, e.g. PUNE and CSMT." });
  }
  if (from === to) return reply(400, { success: false, error: "From and To stations must be different." });
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return reply(400, { success: false, error: "Date must be in YYYY-MM-DD format." });
  }

  const upstreamUrl = new URL(API_BASE + "/trains");
  upstreamUrl.searchParams.set("from", from);
  upstreamUrl.searchParams.set("to", to);
  if (date) upstreamUrl.searchParams.set("date", date);

  try {
    const upstream = await fetch(upstreamUrl, {
      headers: { "x-api-key": key, "accept": "application/json" },
      signal: AbortSignal.timeout(120000)
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return reply(upstream.status, {
        success: false,
        error: data?.error || data?.message || "Train provider request failed."
      });
    }
    return reply(200, data);
  } catch {
    return reply(502, { success: false, error: "Could not reach the train data provider. Please try again." });
  }
};

export const config = { path: "/api/trains" };
