"use client";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import {useCallback,useEffect,useMemo,useState,useSyncExternalStore,useRef} from "react";
import {createBrowserClient} from "@supabase/ssr";
import {InfinityMark} from "./infinity-mark";
import {ThemeToggle} from "./site-effects";
import { LiquidGlass } from "@/components/ui/liquid-glass";
type NavLink=readonly [string,string];type NavGroup={title:string;links:NavLink[]};
const startHere:NavGroup={title:"Start here",links:[
["Learn","/learn"],["Practice","/practice"],["Find exams & results","/exam-updates"],["Find courses","/courses"],["Books & videos","/library"],["Jobs & opportunities","/opportunities"]
]};
const student:NavGroup={title:"My workspace",links:[
["My dashboard","/dashboard"],["My courses","/student"],["My assignments","/assignments"],["My messages","/messages"],["My notifications","/notifications"]
]};
const studentMore:NavGroup={title:"More student tools",links:[
["Study roadmap","/roadmap"],["Exam calendar","/calendar"],["Learning progress","/analytics"],["Certificates","/certificates"],["Opportunity Passport","/passport"],["Saved courses","/saved-courses"],["Live classroom","/classroom"],["Coaching workspace","/coaching/student"]
]};
const adminGroup:NavGroup={title:"Administration",links:[["Website command centre","/admin/overview"],["R-Alpha Aegis","/admin"],["Coaching review","/admin/coaching"]]};
const teacher:NavGroup={title:"R-Alpha Knowledge Architect [Teacher]",links:[
["Teacher dashboard","/dashboard"],["My teaching studio","/teach"],["Assignments & grading","/assignments"],["Messages","/messages"],["Live classroom","/classroom"]
]};
const teacherMore:NavGroup={title:"More teaching tools",links:[
["Question bank studio","/practice#question-banks"],["Teaching certificates","/certificates"],["Learning analytics","/analytics"],["Approved teachers","/teachers"],["Explore courses","/courses"]
]};
const exploreMore:NavGroup={title:"Explore more",links:[
["All courses","/courses"],["Academic classes","/courses?category=academic"],["Skill programmes","/courses?category=other"],["Approved teachers","/teachers"],["Coaching centres","/coaching"],["Scholarships","/scholarships"],["Exam calendar","/calendar"],["Exam preparation","/exams"],["Partners","/partners"]
]};
const helpGroup:NavGroup={title:"Help & support",links:[["Contact us","/contact"],["Send feedback","/feedback"],["Privacy","/privacy"],["Terms","/terms"]]};
function subscribe(cb:()=>void){const pop=()=>{delete document.documentElement.dataset.routeSearch;cb()};window.addEventListener("popstate",pop);window.addEventListener("r-alpha-location-change",cb);return()=>{window.removeEventListener("popstate",pop);window.removeEventListener("r-alpha-location-change",cb)}}
function getSearch(){return document.documentElement.dataset.routeSearch??window.location.search}function serverSearch(){return ""}
export function SiteHeader(){
const pathname=usePathname(),router=useRouter(),query=useSyncExternalStore(subscribe,getSearch,serverSearch);
const hasSupabaseConfig=Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
const [auth,setAuth]=useState<{ready:boolean;signedIn:boolean;roles:string[]}>({ready:!hasSupabaseConfig,signedIn:false,roles:[]});
const [menuOpen,setMenuOpen]=useState(false);const [menuMounted,setMenuMounted]=useState(false);
const closeTimer=useRef<number|null>(null);
const closeMenu=useCallback(()=>{setMenuOpen(false);if(closeTimer.current)window.clearTimeout(closeTimer.current);closeTimer.current=window.setTimeout(()=>{setMenuMounted(false);closeTimer.current=null},620)},[]);
useEffect(()=>()=>{if(closeTimer.current)window.clearTimeout(closeTimer.current)},[]);
useEffect(()=>{if(!menuMounted)return;const previousOverflow=document.body.style.overflow;document.body.style.overflow="hidden";const onKeyDown=(event:KeyboardEvent)=>{if(event.key==="Escape")closeMenu()};window.addEventListener("keydown",onKeyDown);return()=>{document.body.style.overflow=previousOverflow;window.removeEventListener("keydown",onKeyDown)}},[menuMounted,closeMenu]);
useEffect(()=>{const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;if(!url||!key)return;const client=createBrowserClient(url,key);let alive=true;
const sync=async()=>{try{const {data,error}=await client.auth.getClaims();if(error)throw error;const uid=data?.claims?.sub;if(!uid){if(alive)setAuth({ready:true,signedIn:false,roles:[]});return}const {data:rows,error:rolesError}=await client.from("user_roles").select("role").eq("user_id",String(uid));if(rolesError)throw rolesError;if(alive)setAuth({ready:true,signedIn:true,roles:(rows??[]).map(r=>r.role)})}catch{if(alive)setAuth({ready:true,signedIn:false,roles:[]})}};
void sync();const {data:listener}=client.auth.onAuthStateChange(()=>{void sync()});return()=>{alive=false;listener.subscription.unsubscribe()}},[]);
const roles=auth.roles,isTeacher=roles.includes("teacher"),isAdmin=roles.includes("admin")||roles.includes("editor");
const groups=useMemo(()=>[startHere,...(auth.signedIn?[isTeacher?teacher:student,...(isAdmin?[adminGroup]:[])]:[]),...(auth.signedIn?(isTeacher?[teacherMore,exploreMore]:[studentMore,exploreMore]):[exploreMore]),helpGroup],[auth.signedIn,isTeacher,isAdmin]);
const all=groups.flatMap(g=>g.links),active=all.find(([,href])=>{const [path,q]=href.split("?");if(pathname!==path&&!pathname.startsWith(path+"/"))return false;if(q)return query==="?"+q;return !all.some(([,c])=>c.startsWith(path+"?")&&query===c.slice(path.length))});
async function logout(){const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;if(url&&key){const {error}=await createBrowserClient(url,key).auth.signOut();if(error)return}setAuth({ready:true,signedIn:false,roles:[]});router.push("/");router.refresh()}
return <><a className="skip-link" href="#main-content">Skip to content</a><Link className="wordmark floating-brand" href="/" aria-label="R-Alpha Education home"><InfinityMark/><span className="wordmark-type">R-ALPHA <small>EDUCATION</small></span></Link><div className="header-auth-actions floating-header-actions"><ThemeToggle/>{auth.ready&&(!auth.signedIn?<><Link className="header-action" href="/login">Log in</Link><Link className="header-action header-signup" href="/login?mode=signup">Sign up</Link></>:<><Link className="header-action" href="/dashboard">Workspace</Link><button className="header-signout" type="button" onClick={()=>void logout()}>Sign out</button></>)}</div><button className={`menu-toggle workspace-header${menuOpen?" is-open":""}`} type="button" aria-label={menuOpen?"Close navigation menu":"Open navigation menu"} aria-expanded={menuOpen} aria-controls="global-navigation" onClick={()=>{if(menuOpen)closeMenu();else{if(closeTimer.current)window.clearTimeout(closeTimer.current);setMenuMounted(true);setMenuOpen(true)}}}><span/><span/><span/></button>{menuMounted&&<div className={`global-menu-backdrop${menuOpen?" is-open":" is-closing"}`} onClick={closeMenu}><LiquidGlass className={`global-menu-glass${menuOpen?"":" is-closing"}`} radius={0} scale={28} aberration={3} bevelDepth={10} frost={0.68} tint={0.14}><nav id="global-navigation" className="global-menu-panel" aria-label="All site navigation" onClick={e=>e.stopPropagation()}><div className="global-menu-heading"><div><span>EXPLORE R-ALPHA</span><strong>{active?.[0]??(pathname==="/"?"HOME":"LEARNING WORKSPACE")}</strong></div><button type="button" aria-label="Close menu" onClick={closeMenu}>×</button></div>{groups.map(g=><details className="global-menu-group" key={g.title} open={g.title==="Start here"||g.title==="My workspace"}><summary><h2>{g.title}</h2><span aria-hidden="true">⌄</span></summary>{g.links.map(([label,href])=><Link key={href} href={href} onClick={closeMenu}>{label}<span>↗</span></Link>)}</details>)}</nav></LiquidGlass></div>}</>}
