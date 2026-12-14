export default async (request) => {
  if(request.method!=="GET") return Response.json({success:false,error:"Method not allowed"},{status:405});
  const key=process.env.APISH_KEY;
  if(!key) return Response.json({success:false,error:"APISH_KEY is not configured."},{status:503});
  const value=(new URL(request.url).searchParams.get("code")||"").trim().toUpperCase();
  if(!/^[A-Z0-9]{2,6}$/.test(value)) return Response.json({success:false,error:"Enter a valid station code, e.g. PUNE."},{status:400});
  try{
    const url=new URL("https://api.api.sh/indian-rail/v1/station");
    url.searchParams.set("code",value);
    const upstream=await fetch(url,{headers:{"x-api-key":key,"accept":"application/json"},signal:AbortSignal.timeout(25000)});
    const data=await upstream.json().catch(()=>({}));
    if(!upstream.ok) return Response.json({success:false,error:data?.error||data?.message||"Railway data provider error."},{status:upstream.status});
    return Response.json(data,{headers:{"cache-control":"no-store"}});
  }catch{return Response.json({success:false,error:"Could not reach railway data provider."},{status:502});}
};
export const config={path:"/api/station-board"};
