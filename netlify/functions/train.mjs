export default async (request) => {
  if (request.method !== "GET") {
    return Response.json({ success:false, error:"Method not allowed" }, { status:405 });
  }
  const key=process.env.APISH_KEY;
  if(!key) return Response.json({success:false,error:"Train schedule is not configured."},{status:503});
  const number=(new URL(request.url).searchParams.get("number")||"").trim();
  if(!/^\d{4,6}$/.test(number)) return Response.json({success:false,error:"Enter a valid train number."},{status:400});
  try{
    const url=new URL("https://api.api.sh/indian-rail/v1/train");
    url.searchParams.set("number",number);
    const upstream=await fetch(url,{headers:{"x-api-key":key,"accept":"application/json"},signal:AbortSignal.timeout(25000)});
    const data=await upstream.json().catch(()=>({}));
    if(!upstream.ok) return Response.json({success:false,error:data?.error||data?.message||"Train schedule lookup failed."},{status:upstream.status});
    return Response.json(data,{headers:{"cache-control":"public, max-age=300"}});
  }catch{
    return Response.json({success:false,error:"Could not reach the train schedule provider."},{status:502});
  }
};
export const config = { path: "/api/train" };
