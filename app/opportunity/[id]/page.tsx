'use client';

import Link from 'next/link';
import {useEffect,useMemo,useState} from 'react';
import {useParams} from 'next/navigation';
import {ArrowLeft,ArrowUpRight,CalendarDays,Check,CheckCircle2,ChevronRight,Globe2,RotateCcw,ShieldCheck,Bookmark,ExternalLink} from 'lucide-react';
import {demoOpportunities} from '@/lib/demo-data';
import DiscoverBot from '@/components/DiscoverBot';

const logo='https://raw.githubusercontent.com/geniusa2009-stack/apex-frontend/main/assets/logo.jpg';

export default function OpportunityPage(){
 const params=useParams<{id:string}>();
 const item=demoOpportunities.find(o=>o.id===params.id);
 const [checked,setChecked]=useState<Record<string,boolean>>({});
 const [ready,setReady]=useState(false);
 const [saved,setSaved]=useState(false);
 useEffect(()=>{
  try{
   const raw=localStorage.getItem(`apex-discover-checks-${params.id}`);
   if(raw)setChecked(JSON.parse(raw));
   const list=JSON.parse(localStorage.getItem('apex-discover-saved')||'[]');
   setSaved(Array.isArray(list)&&list.includes(params.id));
  }catch{}
  setReady(true);
 },[params.id]);
 const requirements=item?.requirements||[];
 const checkedCount=useMemo(()=>requirements.filter(r=>checked[r.id]).length,[requirements,checked]);
 const percent=requirements.length?Math.round(checkedCount/requirements.length*100):0;
 const required=requirements.filter(r=>r.required);
 const requiredDone=required.filter(r=>checked[r.id]).length;
 function toggle(id:string,value:boolean){
  const next={...checked,[id]:value};setChecked(next);
  try{localStorage.setItem(`apex-discover-checks-${params.id}`,JSON.stringify(next))}catch{}
 }
 function toggleSaved(){
  try{const list:string[]=JSON.parse(localStorage.getItem('apex-discover-saved')||'[]');const next=saved?list.filter(x=>x!==params.id):[...list,params.id];localStorage.setItem('apex-discover-saved',JSON.stringify(next));setSaved(!saved)}catch{}
 }
 function reset(){setChecked({});try{localStorage.removeItem(`apex-discover-checks-${params.id}`)}catch{}}
 if(!ready)return <main className="detail-wrap"><div className="detail-loading">Preparing your opportunity…</div></main>;
 if(!item)return <main className="detail-wrap"><Link href="/" className="crumb"><ArrowLeft size={15}/> Back to opportunities</Link><div className="empty">This opportunity could not be found.</div></main>;
 return <>
  <header className="topbar"><div className="shell"><Link className="brand" href="/"><img className="brand-logo" src={logo} alt="APEX"/><span>APEX <i>DISCOVER</i></span></Link><nav className="navlinks"><Link href="/">Explore opportunities</Link><Link href="/saved">Saved</Link><Link className="btn btn-nav" href="/admin">Admin</Link></nav></div></header>
  <main className="opportunity-page">
   <div className="opportunity-shell">
    <div className="detail-breadcrumb"><Link href="/">Discover</Link><ChevronRight size={14}/><span>{item.category}</span></div>
    <section className="opportunity-hero">
     <div className="opportunity-hero-copy">
      <div className="detail-kicker">{item.category} <span/> {item.funding}</div>
      <h1>{item.title}</h1><p className="detail-org">{item.organization}</p>
      <div className="detail-facts"><span><Globe2 size={16}/>{item.country}</span>{item.deadline&&<span><CalendarDays size={16}/>Deadline: {new Date(item.deadline+'T00:00:00').toLocaleDateString()}</span>}{item.age_min!==null&&item.age_max!==null&&<span>Age {item.age_min}–{item.age_max}</span>}</div>
      <div className="detail-actions"><a className="btn detail-apply" href={item.official_url} target="_blank" rel="noreferrer">Visit official opportunity <ArrowUpRight size={17}/></a><button className={`detail-save ${saved?'is-saved':''}`} onClick={toggleSaved}><Bookmark size={16} fill={saved?'currentColor':'none'}/>{saved?'Saved':'Save opportunity'}</button></div>
     </div>
     <div className="detail-hero-side"><div className="detail-side-orbit"><ShieldCheck size={48}/></div><span>MAKE YOUR NEXT MOVE</span><b>Know where you stand.</b></div>
    </section>
    <div className="opportunity-layout">
     <article className="detail-main-column">
      <section className="detail-section-card"><div className="detail-section-label">OVERVIEW</div><h2>About this opportunity</h2><p className="detail-description">{item.description}</p><div className="detail-verification-note"><ShieldCheck size={18}/><span>Listing preview: confirm current dates, eligibility, funding and application details with the official provider.</span></div></section>
      <section className="detail-section-card"><div className="detail-section-label">BEFORE YOU APPLY</div><h2>What you should know</h2><div className="detail-info-grid"><div><span>Opportunity type</span><b>{item.category}</b></div><div><span>Funding</span><b>{item.funding}</b></div><div><span>Location</span><b>{item.country}</b></div><div><span>Age range</span><b>{item.age_min??'—'}–{item.age_max??'—'}</b></div></div></section>
     </article>
     <aside className="eligibility-card">
      <div className="eligibility-top"><div><div className="detail-section-label">YOUR PERSONAL CHECKLIST</div><h2>Do you meet the requirements?</h2><p>Read each condition and tick it only if it genuinely applies to you.</p></div><div className="eligibility-icon"><CheckCircle2 size={22}/></div></div>
      <div className="eligibility-score"><div><b>{percent}%</b><span>CHECKED</span></div><div className="eligibility-count">{checkedCount} of {requirements.length} reviewed</div></div>
      <div className="eligibility-track"><span style={{width:`${percent}%`}}/></div>
      <div className="eligibility-groups"><div className="eligibility-group-title">REQUIREMENTS <span>{requiredDone}/{required.length} required checked</span></div>
       {requirements.map((r,index)=><label className={`eligibility-item ${checked[r.id]?'checked':''}`} key={r.id}><input type="checkbox" checked={!!checked[r.id]} onChange={e=>toggle(r.id,e.target.checked)}/><span className="eligibility-custom"><Check size={13}/></span><span className="eligibility-item-copy"><b>{r.label}</b><small>{r.required?'Required condition':'Additional consideration'}</small></span></label>)}
      </div>
      <div className={`eligibility-result ${required.length>0&&requiredDone===required.length?'complete':''}`}>{required.length>0&&requiredDone===required.length?<><CheckCircle2 size={18}/><span><b>All required items checked</b><small>You marked every listed required condition as true.</small></span></>:<><ShieldCheck size={18}/><span><b>{required.length-requiredDone} required item(s) not checked yet</b><small>Review the remaining conditions before applying.</small></span></>}</div>
      <div className="eligibility-footer"><button onClick={reset}><RotateCcw size={14}/> Reset checklist</button><span><CheckCircle2 size={14}/> Saved on this device</span></div>
      <p className="eligibility-disclaimer">This checklist helps you review the listed criteria. It does not verify your documents or provide an official eligibility decision, and checking every box does not guarantee acceptance.</p>
     </aside>
    </div>
    <div className="detail-bottom-cta"><div><span>READY FOR THE NEXT STEP?</span><h2>Review the official application.</h2></div><a className="btn" href={item.official_url} target="_blank" rel="noreferrer">Open provider website <ExternalLink size={16}/></a></div>
   </div>
  </main>
  <DiscoverBot requirements={requirements} checked={checked} opportunityTitle={item.title}/>
 </>;
}
