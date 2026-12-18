'use client';
import Link from 'next/link';
import {ArrowUpRight,Eye,FileText,Globe2,PlusCircle,ShieldCheck,Users,CalendarDays} from 'lucide-react';
import {demoOpportunities} from '@/lib/demo-data';
const logo='https://raw.githubusercontent.com/geniusa2009-stack/apex-frontend/main/assets/logo.jpg';
export default function Admin(){
 const categories=[...new Set(demoOpportunities.map(o=>o.category))];
 return <><header className="topbar"><div className="shell"><Link className="brand" href="/"><img className="brand-logo" src={logo} alt="APEX"/><span>APEX <i>DISCOVER</i></span></Link><nav className="navlinks"><Link href="/">View website <ArrowUpRight size={14}/></Link></nav></div></header>
 <main className="admin-dashboard"><div className="admin-dashboard-head"><div><div className="detail-section-label">WORKSPACE / CONTENT</div><h1>Opportunity manager</h1><p>Review the sample listings and preview the experience students see.</p></div><span className="preview-status"><i/> PREVIEW MODE</span></div>
 <div className="admin-metrics"><div><span><FileText size={17}/> LISTINGS</span><b>{demoOpportunities.length.toString().padStart(2,'0')}</b><small>Sample opportunities</small></div><div><span><Globe2 size={17}/> CATEGORIES</span><b>{categories.length.toString().padStart(2,'0')}</b><small>Across the directory</small></div><div><span><ShieldCheck size={17}/> PUBLISHED</span><b>{demoOpportunities.filter(o=>o.status==='published').length.toString().padStart(2,'0')}</b><small>Visible in preview</small></div><div><span><Users size={17}/> STUDENT TOOLS</span><b>03</b><small>Save · Compare · Checklist</small></div></div>
 <section className="admin-listing-panel"><div className="admin-panel-heading"><div><div className="detail-section-label">CONTENT LIBRARY</div><h2>Opportunity listings</h2><p>Open a listing to inspect its detail page and eligibility checklist.</p></div><span className="admin-readonly">READ ONLY</span></div>
 <div className="admin-table-head"><span>OPPORTUNITY</span><span>CATEGORY</span><span>AGE RANGE</span><span>STATUS</span><span>ACTION</span></div>
 {demoOpportunities.map(o=><div className="admin-table-row" key={o.id}><div className="admin-op-title"><span className="admin-op-mark">{o.category.slice(0,1)}</span><span><b>{o.title}</b><small>{o.organization}</small></span></div><span className="admin-category">{o.category}</span><span className="admin-age">{o.age_min??'—'}–{o.age_max??'—'}</span><span><i className={o.status === 'published' ? "admin-published-dot" : "admin-draft-dot"}/> {o.status === 'published' ? "Published" : "Draft"}</span><Link className="admin-view-link" href={`/opportunity/${o.id}`}>Preview <ArrowUpRight size={14}/></Link></div>)}
 <div className="admin-preview-note"><ShieldCheck size={17}/><span><b>Preview environment</b><small>These are demonstration records. Editing, publishing workflows, user accounts and database-backed analytics will be connected after the visual review and Supabase setup.</small></span></div>
 </section><div className="admin-footer-links"><Link href="/">← Back to discovery</Link><span>APEX DISCOVER · CONTENT PREVIEW</span></div></main></>;
}
