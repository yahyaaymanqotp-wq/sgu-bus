import { SGU } from "../lib/supabase";
import { todayText } from "../lib/utils";
export default function Header({title,onLogout}:{title:string; onLogout?:()=>void}){
  return <header className="sgu-header" style={{background:"linear-gradient(to left,#0b2a6b,#6d28d9)",color:"white",padding:"16px"}}><div style={{maxWidth:"72rem",margin:"0 auto",display:"flex",justifyContent:"space-between"}}><div><p style={{fontSize:"12px",opacity:.85}}>{SGU} • نظام إدارة نقل الطلاب</p><h1 style={{fontSize:"26px",fontWeight:900}}>{title}</h1><p style={{fontSize:"13px"}}>اليوم: {todayText}</p></div>{onLogout&&<button onClick={onLogout} style={{background:"rgba(255,255,255,.2)",borderRadius:"12px",padding:"8px 12px",height:"fit-content",fontSize:"12px",fontWeight:700}}>خروج</button>}</div></header>;
}
