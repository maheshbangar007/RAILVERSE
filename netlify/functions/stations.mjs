export default async (request) => {
  if (request.method !== "GET") {
    return Response.json({ success:false, error:"Method not allowed" }, { status:405 });
  }
  const key = process.env.APISH_KEY;
  if (!key) return Response.json({ success:false, error:"Station search is not configured." }, { status:503 });
  const q = (new URL(request.url).searchParams.get("q") || "").trim();
  if (q.length < 2) return Response.json({ stations:[] });
  if (q.length > 60) return Response.json({ success:false, error:"Search text is too long." }, { status:400 });
  try {
    const url = new URL("https://api.api.sh/indian-rail/v1/stations");
    url.searchParams.set("q",q);
    const upstream = await fetch(url,{headers:{"x-api-key":key,"accept":"application/json"},signal:AbortSignal.timeout(20000)});
    const data = await upstream.json().catch(()=>({}));
    if (!upstream.ok) return Response.json({success:false,error:data?.error||data?.message||"Station lookup failed."},{status:upstream.status});
    return Response.json(data,{headers:{"cache-control":"public, max-age=300"}});
  } catch {
    return Response.json({success:false,error:"Could not reach station search provider."},{status:502});
  }
};
export const config = { path: "/api/stations" };
