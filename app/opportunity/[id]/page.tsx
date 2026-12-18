'use client';

import Link from 'next/link';
import {useEffect,useMemo,useState} from 'react';
import {useParams} from 'next/navigation';
import {ArrowLeft,ArrowUpRight,CalendarDays,Check,CheckCircle2,ChevronRight,Globe2,RotateCcw,ShieldCheck,Bookmark,ExternalLink,XCircle,HelpCircle} from 'lucide-react';
import {demoOpportunities} from '@/lib/demo-data';
import DiscoverBot from '@/components/DiscoverBot';

type Answer = 'yes' | 'no' | 'unsure';
type Answers = Record<string,Answer>;
const logo='https://raw.githubusercontent.com/geniusa2009-stack/apex-frontend/main/assets/logo.jpg';

export default function OpportunityPage(){
 const params=useParams<{id:string}>();
 const item=demoOpportunities.find(o=>o.id===params.id);
 const [answers,setAnswers]=useState<Answers>({});
 const [ready,setReady]=useState(false);
 const [saved,setSaved]=useState(false);
 useEffect(()=>{
  try{
   const raw=localStorage.getItem(`apex-discover-checks-${params.id}`);
   if(raw){
    const parsed=JSON.parse(raw) as Record<string,boolean|Answer>;
    const migrated:Answers={};
    Object.entries(parsed).forEach(([key,value])=>{if(value===true)migrated[key]='yes';else if(value===false)migrated[key]='no';else if(value==='yes'||value==='no'||value==='unsure')migrated[key]=value});
    setAnswers(migrated);
   }
   const list=JSON.parse(localStorage.getItem('apex-discover-saved')||'[]');
   setSaved(Array.isArray(list)&&list.includes(params.id));
  }catch{}
  setReady(true);
 },[params.id]);
 const requirements=item?.requirements||[];
 const answeredCount=useMemo(()=>requirements.filter(r=>answers[r.id]).length,[requirements,answers]);
 const percent=requirements.length?Math.round(answeredCount/requirements.length*100):0;
 const required=requirements.filter(r=>r.required);
 const requiredNo=required.filter(r=>answers[r.id]==='no');
 const requiredUnknown=required.filter(r=>answers[r.id]!=='yes'&&answers[r.id]!=='no');
 const requiredYes=required.filter(r=>answers[r.id]==='yes').length;
 const result=requiredNo.length?'not-eligible':requiredUnknown.length?'incomplete':'eligible';
 function answer(id:string,value:Answer){
  const next={...answers,[id]:value};setAnswers(next);
  try{localStorage.setItem(`apex-discover-checks-${params.id}`,JSON.stringify(next))}catch{}
 }
 function toggleSaved(){
  try{const list:string[]=JSON.parse(localStorage.getItem('apex-discover-saved')||'[]');const next=saved?list.filter(x=>x!==params.id):[...list,params.id];localStorage.setItem('apex-discover-saved',JSON.stringify(next));setSaved(!saved)}catch{}
 }
 function reset(){setAnswers({});try{localStorage.removeItem(`apex-discover-checks-${params.id}`)}catch{}}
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
      <div className="eligibility-top"><div><div className="detail-section-label">YOUR ELIGIBILITY CHECK</div><h2>Do you meet the requirements?</h2><p>Answer each condition honestly. Your result updates as you answer.</p></div><div className="eligibility-icon"><CheckCircle2 size={22}/></div></div>
      <div className="eligibility-score"><div><b>{percent}%</b><span>REVIEWED</span></div><div className="eligibility-count">{answeredCount} of {requirements.length} answered</div></div>
      <div className="eligibility-track"><span style={{width:`${percent}%`}}/></div>
      <div className="eligibility-groups"><div className="eligibility-group-title">ELIGIBILITY CONDITIONS <span>{requiredYes}/{required.length} required met</span></div>
       {requirements.map((r,index)=><div className={`eligibility-item eligibility-answer-card ${answers[r.id]||''}`} key={r.id}>
        <div className="eligibility-item-copy"><b>{index+1}. {r.label}</b><small>{r.required?'Required — not meeting this may disqualify you':'Additional criterion'}</small></div>
        <div className="eligibility-answer-actions" role="group" aria-label={`Does this condition apply: ${r.label}`}>
         <button type="button" className={answers[r.id]==='yes'?'active yes':''} onClick={()=>answer(r.id,'yes')} aria-pressed={answers[r.id]==='yes'}><Check size={14}/> Yes</button>
         <button type="button" className={answers[r.id]==='no'?'active no':''} onClick={()=>answer(r.id,'no')} aria-pressed={answers[r.id]==='no'}><XCircle size={14}/> No</button>
         <button type="button" className={answers[r.id]==='unsure'?'active unsure':''} onClick={()=>answer(r.id,'unsure')} aria-pressed={answers[r.id]==='unsure'}><HelpCircle size={14}/> Not sure</button>
        </div>
       </div>)}
      </div>
      <div className={`eligibility-result eligibility-result-${result}`}>
       {result==='eligible'?<><CheckCircle2 size={19}/><span><b>You appear to meet the listed requirements</b><small>You answered Yes to every required condition. Verify the official rules and documents before applying.</small></span></>:result==='not-eligible'?<><XCircle size={19}/><span><b>At least one required condition is not met</b><small>{requiredNo.map(r=>r.label).join(' • ')}. Check the provider's rules to confirm whether exceptions apply.</small></span></>:<><ShieldCheck size={19}/><span><b>Your eligibility is not determined yet</b><small>{requiredUnknown.length} required condition(s) still need an answer. Choose Yes, No or Not sure for each one.</small></span></>}
      </div>
      <div className="eligibility-footer"><button onClick={reset}><RotateCcw size={14}/> Start over</button><span><CheckCircle2 size={14}/> Saved on this device</span></div>
      <p className="eligibility-disclaimer">This is a self-assessment based on the conditions currently listed on APEX. It is not an official eligibility decision. APEX does not verify your answers, documents, or exceptions, and meeting these conditions does not guarantee acceptance.</p>
     </aside>
    </div>
    <div className="detail-bottom-cta"><div><span>READY FOR THE NEXT STEP?</span><h2>Review the official application.</h2></div><a className="btn" href={item.official_url} target="_blank" rel="noreferrer">Open provider website <ExternalLink size={16}/></a></div>
   </div>
  </main>
  <DiscoverBot requirements={requirements} checked={Object.fromEntries(Object.entries(answers).map(([key,value])=>[key,value==='yes']))} opportunityTitle={item.title}/>
 </>;
}
