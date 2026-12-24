import { NextRequest,NextResponse } from "next/server";
import { createSign } from "node:crypto";
export const dynamic="force-dynamic";
type Account={client_email:string;private_key:string;token_uri?:string};
function b64(s:string){return Buffer.from(s).toString("base64url");}
async function token(a:Account){const now=Math.floor(Date.now()/1000);const h=b64(JSON.stringify({alg:"RS256",typ:"JWT"}));const c=b64(JSON.stringify({iss:a.client_email,scope:"https://www.googleapis.com/auth/cloud-platform",aud:a.token_uri||"https://oauth2.googleapis.com/token",iat:now,exp:now+3600}));const unsigned=h+"."+c;const signer=createSign("RSA-SHA256");signer.update(unsigned);signer.end();const assertion=unsigned+"."+signer.sign(a.private_key,"base64url");const r=await fetch(a.token_uri||"https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion}),cache:"no-store"});if(!r.ok)throw new Error("Google Cloud authentication failed.");const d=await r.json() as {access_token?:string};if(!d.access_token)throw new Error("Missing Google access token.");return d.access_token;}
async function googleCseSearch(query:string,key:string,cx:string){
 const params=new URLSearchParams({key,cx,q:query+" (site:gov.in OR site:ac.in OR site:upsc.gov.in OR site:ssc.gov.in OR site:nta.ac.in OR site:scholarships.gov.in OR site:rbi.org.in OR site:nhpcindia.com OR site:ipa.org.in OR site:sarkariresult.com OR site:freejobalert.com)",num:"10"});
 const response=await fetch("https://www.googleapis.com/customsearch/v1?"+params.toString(),{cache:"no-store",signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw new Error("Google Custom Search is temporarily unavailable.");
 const payload=await response.json() as {items?:Array<{title?:string;link?:string;snippet?:string;displayLink?:string}>};
 const trustedHosts=new Set(["upsc.gov.in","ssc.gov.in","nta.ac.in","rrbcdg.gov.in","ibps.in","cbse.gov.in","cisce.org","ctet.nic.in","uppsc.up.nic.in","upsssc.gov.in","scholarships.gov.in","scholarship.up.gov.in","ugc.gov.in","aicte-india.org","ncs.gov.in","employmentnews.gov.in","sarkariresult.com","freejobalert.com","rbi.org.in","ipa.org.in","nhpcindia.com"]);
 return (payload.items||[]).flatMap(item=>{
  if(!item.title||!item.link)return[];
  try{const host=new URL(item.link).hostname.replace(/^www\./,"");if(trustedOnly&&!host.endsWith(".gov.in")&&!host.endsWith(".ac.in")&&!host.endsWith(".edu.in")&&!trustedHosts.has(host))return[];return[{title:item.title,link:item.link,snippet:item.snippet||"",source:item.displayLink||host}];}catch{return[];}
 });
}
export async function GET(req:NextRequest){const q=(req.nextUrl.searchParams.get("q")||"").trim().slice(0,160);if(q.length<2)return NextResponse.json({configured:true,results:[]});
 const mode=req.nextUrl.searchParams.get("mode")==="trusted"?"trusted":"all";\n const trustedOnly=mode==="trusted";\n const cseKey=process.env.GOOGLE_CSE_API_KEY,cseId=process.env.GOOGLE_CSE_ID;
 if(cseKey&&cseId){
  try{return NextResponse.json({configured:true,results:await googleCseSearch(q,cseKey,cseId,trustedOnly)});}
  catch(e){console.error("Google Custom Search error",e instanceof Error?e.message:"unknown");return NextResponse.json({configured:true,results:[],error:"Google trusted-source search is temporarily unavailable."},{status:502});}
 }
 const project=process.env.GOOGLE_CLOUD_PROJECT_ID,store=process.env.VERTEX_SEARCH_DATA_STORE_ID,location=process.env.VERTEX_SEARCH_LOCATION||"global",raw=process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
 if(!project||!store||!raw)return NextResponse.json({configured:false,results:[]});
 try{const account=JSON.parse(raw) as Account;if(!account.client_email||!account.private_key)throw new Error("Invalid service account.");const bearer=await token(account);
 const endpoint="https://discoveryengine.googleapis.com/v1/projects/"+encodeURIComponent(project)+"/locations/"+encodeURIComponent(location)+"/collections/default_collection/dataStores/"+encodeURIComponent(store)+"/servingConfigs/default_search:search";
 const r=await fetch(endpoint,{method:"POST",headers:{Authorization:"Bearer "+bearer,"Content-Type":"application/json"},body:JSON.stringify({query:q,pageSize:10,contentSearchSpec:{snippetSpec:{returnSnippet:true}}}),cache:"no-store"});
 if(!r.ok){console.error("Vertex AI Search HTTP",r.status);return NextResponse.json({configured:true,results:[],error:"Trusted-source search is temporarily unavailable."},{status:502});}
 const d=await r.json() as {results?:Array<{document?:{derivedStructData?:{title?:string;link?:string;snippets?:Array<{snippet?:string}>}}}>};
 const results=(d.results||[]).flatMap(({document})=>{const x=document?.derivedStructData;if(!x?.title||!x.link)return[];let source="Trusted source";try{source=new URL(x.link).hostname.replace(/^www\./,"");}catch{return[];}return[{title:x.title,link:x.link,snippet:x.snippets?.[0]?.snippet||"",source}];});
 return NextResponse.json({configured:true,results});
 }catch(e){console.error("Vertex AI Search configuration error",e instanceof Error?e.message:"unknown");return NextResponse.json({configured:true,results:[],error:"Trusted-source search could not complete. Check Google Cloud configuration."},{status:502});}}
