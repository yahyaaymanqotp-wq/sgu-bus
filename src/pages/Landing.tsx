import { goTo } from "../lib/utils";
export default function Landing(){
  const card:any={background:"white",border:"1px solid #e2e8f0",borderRadius:"24px",padding:"24px",textAlign:"right",cursor:"pointer",width:"100%"};
  const btn:any=(bg:string)=>({display:"inline-block",marginTop:"16px",background:bg,color:"white",padding:"10px 16px",borderRadius:"12px",fontWeight:900,fontSize:"13px"});
  return <section style={{padding:"16px 0",display:"grid",gap:"16px"}} className="sm:grid-cols-3">
    <button onClick={()=>goTo("owner")} style={card}><h2 style={{fontWeight:900,fontSize:"19px"}}>دخول صاحب الشركة</h2><p style={{color:"#64748b",fontSize:"13px"}}>إدارة الطلاب والخطوط والباصات والتحصيل.</p><span style={btn("#1e3a8a")}>دخول صاحب الشركة</span></button>
    <button onClick={()=>goTo("student")} style={card}><h2 style={{fontWeight:900,fontSize:"19px"}}>دخول الطالب</h2><p style={{color:"#64748b",fontSize:"13px"}}>حجز رحلاتك وتذكرتك ورصيدك فقط.</p><span style={btn("#7c3aed")}>دخول الطالب</span></button>
    <button onClick={()=>goTo("supervisor")} style={card}><h2 style={{fontWeight:900,fontSize:"19px"}}>دخول المشرف</h2><p style={{color:"#64748b",fontSize:"13px"}}>فحص تذاكر الركاب وكشف اليوم.</p><span style={btn("#047857")}>دخول المشرف</span></button>
  </section>;
}
