'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight, Search, Globe2, CalendarDays, GraduationCap, Sparkles,
  Bookmark, SlidersHorizontal, GitCompareArrows, ArrowRight, Check,
  Clock3, Users, Heart, ChevronDown, X, ArrowDownWideNarrow, Eye, ExternalLink
} from 'lucide-react';
import { demoOpportunities } from '@/lib/demo-data';
import DiscoverBot from '@/components/DiscoverBot';
import { APEX_LOGO } from '@/lib/apex-logo';

const categories = ['All', 'Scholarship', 'Exchange', 'Competition', 'Internship', 'Volunteering', 'Course', 'Summer Program'];
const logo = APEX_LOGO;

type SortMode = 'recommended' | 'deadline' | 'age-low' | 'title';

export default function Home() {
  const items = demoOpportunities.filter(item => item.status === 'published');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [funding, setFunding] = useState('All funding');
  const [age, setAge] = useState('Any age');
  const [country, setCountry] = useState('All countries');
  const [sort, setSort] = useState<SortMode>('recommended');
  const [saved, setSaved] = useState<string[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const [compare, setCompare] = useState<string[]>([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<(typeof items)[number] | null>(null);

  useEffect(() => {
    try {
      const savedValue = JSON.parse(localStorage.getItem('apex-discover-saved') || '[]');
      const compareValue = JSON.parse(localStorage.getItem('apex-discover-compare') || '[]');
      setSaved(Array.isArray(savedValue) ? savedValue : []);
      setCompare(Array.isArray(compareValue) ? compareValue.slice(0, 3) : []);
    } catch {
      setSaved([]);
      setCompare([]);
    }
  }, []);

  const countries = useMemo(() => [...new Set(items.map(item => item.country))].sort(), [items]);

  useEffect(() => {
    if (!previewItem) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setPreviewItem(null); };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKeyDown); document.body.style.overflow = ''; };
  }, [previewItem]);

  function toggleSaved(id: string) {
    setSaved(old => {
      const next = old.includes(id) ? old.filter(value => value !== id) : [...old, id];
      try { localStorage.setItem('apex-discover-saved', JSON.stringify(next)); } catch {}
      return next;
    });
  }

  function toggleCompare(id: string) {
    setCompare(old => {
      const next = old.includes(id) ? old.filter(value => value !== id) : old.length < 3 ? [...old, id] : old;
      try { localStorage.setItem('apex-discover-compare', JSON.stringify(next)); } catch {}
      return next;
    });
  }

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const result = items.filter(item => {
      const matchesCategory = category === 'All' || item.category === category;
      const matchesFunding = funding === 'All funding' ||
        (funding === 'Fully funded' ? /fully funded/i.test(item.funding) :
          funding === 'Financial aid' ? /financial aid|scholarship/i.test(item.funding) :
          funding === 'Prizes' ? /prize/i.test(item.funding) : item.funding.toLowerCase().includes(funding.toLowerCase()));
      const matchesAge = age === 'Any age' || (
        item.age_min !== null && item.age_max !== null &&
        (age === '13–18' ? item.age_min <= 18 && item.age_max >= 13 :
          age === '15–17' ? item.age_min <= 17 && item.age_max >= 15 :
          age === '16–19' ? item.age_min <= 19 && item.age_max >= 16 :
          item.age_min <= 21 && item.age_max >= 18)
      );
      const matchesCountry = country === 'All countries' || item.country === country;
      const matchesSaved = !showSaved || saved.includes(item.id);
      const searchable = [item.title, item.organization, item.summary, item.description, item.country, item.category, item.funding].join(' ').toLocaleLowerCase();
      return matchesCategory && matchesFunding && matchesAge && matchesCountry && matchesSaved && (!normalizedQuery || searchable.includes(normalizedQuery));
    });

    if (sort === 'deadline') result.sort((a, b) => {
      if (!a.deadline && !b.deadline) return a.title.localeCompare(b.title);
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return a.deadline.localeCompare(b.deadline);
    });
    if (sort === 'age-low') result.sort((a, b) => (a.age_min ?? 99) - (b.age_min ?? 99));
    if (sort === 'title') result.sort((a, b) => a.title.localeCompare(b.title));
    return result;
  }, [items, query, category, funding, age, country, showSaved, saved, sort]);

  const compared = items.filter(item => compare.includes(item.id));
  const activeFilterCount = [category !== 'All', funding !== 'All funding', age !== 'Any age', country !== 'All countries', showSaved].filter(Boolean).length;

  function clearFilters() {
    setQuery('');
    setCategory('All');
    setFunding('All funding');
    setAge('Any age');
    setCountry('All countries');
    setShowSaved(false);
    setSort('recommended');
  }

  return <>
    <header className="topbar">
      <div className="shell">
        <Link className="brand" href="/"><img className="brand-logo" src={logo} alt="APEX"/><span>APEX <i>DISCOVER</i></span></Link>
        <nav className="navlinks">
          <a href="#opportunities">Explore</a><a href="#how-it-works">How it works</a>
          <Link className="nav-saved" href="/saved"><Bookmark size={15}/> Saved ({saved.length})</Link>
          <Link className="btn btn-nav" href="/admin">Admin</Link>
        </nav>
      </div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-glow"/>
        <div className="shell hero-inner">
          <div className="hero-copy">
            <div className="eyebrow"><span/> THE APEX OPPORTUNITY DISCOVERY PLATFORM</div>
            <h1>Your ambition deserves<br/><em>an opportunity.</em></h1>
            <p>Discover scholarships, global programs, competitions and experiences built around what you want to become.</p>
            <form className="searchbar" onSubmit={event => { event.preventDefault(); document.getElementById('opportunities')?.scrollIntoView({behavior:'smooth'}); }}>
              <Search size={19}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search opportunities, organizations, countries…" aria-label="Search opportunities"/>
              <button className="btn" type="submit">Explore <ArrowRight size={16}/></button>
            </form>
            <div className="hero-proof"><span><Check size={14}/> Explore curated opportunities</span><span><Check size={14}/> Review eligibility clearly</span></div>
          </div>
          <div className="hero-visual">
            <div className="visual-ring ring-one"/><div className="visual-ring ring-two"/>
            <div className="mascot-stage"><div className="mascot-fallback"><div className="mascot-antenna"/><div className="mascot-head"><div className="mascot-eyes"><i/><i/></div><div className="mascot-smile"/></div></div></div>
            <div className="orbit-label label-top"><Sparkles size={14}/> Find your next step</div>
            <div className="orbit-label label-bottom"><span className="live-dot"/> Your next chapter starts here</div>
            <div className="hero-index">01 <span>DISCOVER</span></div>
          </div>
        </div>
        <div className="hero-bottom"><div className="shell"><span>OPPORTUNITIES FOR THE CURIOUS, THE AMBITIOUS, THE NEXT GENERATION.</span><span>POWERED BY APEX <b>↗</b></span></div></div>
      </section>

      <section className="section discovery" id="opportunities">
        <div className="shell">
          <div className="section-head">
            <div><div className="eyebrow eyebrow-blue">YOUR WORLD OF POSSIBILITIES</div><h2>Find what moves you forward<span>.</span></h2><p className="section-intro">Explore opportunities by interest, funding, age and destination.</p></div>
            <div className="result-count"><b>{filtered.length.toString().padStart(2,'0')}</b><span>OPPORTUNITIES<br/>TO EXPLORE</span></div>
          </div>

          <div className="filter-panel">
            <div className="filter-top">
              <div className="filter-title"><SlidersHorizontal size={16}/> Refine your discovery <span className="filter-count">{activeFilterCount ? activeFilterCount + ' active' : 'All opportunities'}</span></div>
              <div className="filter-actions">
                <button className={showSaved ? 'saved-toggle active' : 'saved-toggle'} onClick={() => setShowSaved(value => !value)}><Heart size={15} fill={showSaved ? 'currentColor' : 'none'}/> Saved only</button>
                <button className="mobile-filter-toggle" onClick={() => setFiltersOpen(value => !value)}><SlidersHorizontal size={15}/> Filters <ChevronDown size={14}/></button>
              </div>
            </div>
            <div className={filtersOpen ? 'filter-content is-open' : 'filter-content'}>
              <div className="filter-controls">
                <label><span>FUNDING</span><select value={funding} onChange={event => setFunding(event.target.value)}><option>All funding</option><option>Fully funded</option><option>Financial aid</option><option>Scholarship</option><option>Prizes</option></select><ChevronDown size={14}/></label>
                <label><span>AGE RANGE</span><select value={age} onChange={event => setAge(event.target.value)}><option>Any age</option><option>13–18</option><option>15–17</option><option>16–19</option><option>18–21</option></select><ChevronDown size={14}/></label>
                <label><span>DESTINATION</span><select value={country} onChange={event => setCountry(event.target.value)}><option>All countries</option>{countries.map(value => <option key={value}>{value}</option>)}</select><ChevronDown size={14}/></label>
                <label><span>SORT BY</span><select value={sort} onChange={event => setSort(event.target.value as SortMode)}><option value="recommended">Recommended order</option><option value="deadline">Nearest deadline</option><option value="age-low">Youngest eligible age</option><option value="title">Name A–Z</option></select><ArrowDownWideNarrow size={14}/></label>
                <button className="clear-filters" onClick={clearFilters}>Reset all <X size={14}/></button>
              </div>
              <div className="filters" aria-label="Filter by category">{categories.map(value => <button key={value} onClick={() => setCategory(value)} className={category === value ? 'filter active' : 'filter'} aria-pressed={category === value}>{value}</button>)}</div>
            </div>
          </div>

          <div className="discovery-toolbar"><span>Showing <b>{filtered.length}</b> of <b>{items.length}</b> sample listings</span><span>Dates and eligibility must be confirmed with each official provider.</span></div>
          {filtered.length === 0 ? <div className="empty"><GraduationCap size={34}/><h3>No opportunities found</h3><p>{showSaved && saved.length === 0 ? 'You have not saved any opportunities yet.' : 'Try changing your search or removing one or more filters.'}</p><button className="btn btn-outline" onClick={clearFilters}>Clear search and filters</button></div> :
            <div className="grid-cards">{filtered.map((item, index) => <article className="op-card" key={item.id}>
              <div className="card-cover"><div className="cover-pattern"/><span className="card-number">{String(index + 1).padStart(2,'0')}</span><span className="tag">{item.funding}</span>
                <button className={saved.includes(item.id) ? 'save-card is-saved' : 'save-card'} onClick={() => toggleSaved(item.id)} aria-label={saved.includes(item.id) ? 'Remove saved opportunity' : 'Save opportunity'} aria-pressed={saved.includes(item.id)}><Bookmark size={17} fill={saved.includes(item.id) ? 'currentColor' : 'none'}/></button>
                <div className="cover-icon"><GraduationCap size={31}/></div>
              </div>
              <div className="card-body">
                <div className="card-category">{item.category}<span className="open-indicator"/> <small>DISCOVER</small></div>
                <h3>{item.title}</h3><div className="org">{item.organization}</div>
                <div className="card-facts"><span><Globe2 size={14}/>{item.country}</span>{item.age_min !== null && item.age_max !== null && <span><Users size={14}/>{item.age_min}–{item.age_max} yrs</span>}<span><Clock3 size={14}/>{item.deadline ? new Date(item.deadline + 'T00:00:00').toLocaleDateString() : 'Date not listed'}</span></div>
                <p className="card-summary">{item.summary}</p>
                <div className="card-foot"><button className="quick-view-button" onClick={() => setPreviewItem(item)}><Eye size={14}/> Quick view</button><button className={compare.includes(item.id) ? 'compare-button selected' : 'compare-button'} onClick={() => toggleCompare(item.id)} aria-pressed={compare.includes(item.id)} disabled={!compare.includes(item.id) && compare.length >= 3} title={compare.length >= 3 && !compare.includes(item.id) ? 'You can compare up to three opportunities' : 'Add to comparison'}><GitCompareArrows size={14}/>{compare.includes(item.id) ? 'Added' : compare.length >= 3 ? 'Limit reached' : 'Compare'}</button><Link className="card-link" href={'/opportunity/' + item.id}>Explore <ArrowUpRight size={16}/></Link></div>
              </div>
            </article>)}</div>
          }

          {compared.length > 0 && <div className="compare-dock"><div><b>{compared.length} selected to compare</b><span>Compare key details side by side</span></div><div className="compare-names">{compared.map(item => <span key={item.id}>{item.title}</span>)}</div><button onClick={() => document.getElementById('comparison')?.scrollIntoView({behavior:'smooth'})}>Compare <ArrowRight size={15}/></button><button className="compare-clear" onClick={() => {setCompare([]);try{localStorage.setItem('apex-discover-compare','[]')}catch{}}}>Clear</button></div>}
          {compared.length > 1 && <div className="comparison" id="comparison"><div className="comparison-heading"><div><div className="eyebrow eyebrow-blue">MAKE AN INFORMED CHOICE</div><h2>Compare opportunities</h2></div><button className="clear-filters" onClick={() => {setCompare([]);try{localStorage.setItem('apex-discover-compare','[]')}catch{}}}>Clear comparison ×</button></div><div className="comparison-grid"><div className="comparison-labels"><b>Opportunity</b><b>Category</b><b>Funding</b><b>Country</b><b>Age range</b><b>Deadline</b></div>{compared.map(item => <div className="comparison-col" key={item.id}><b>{item.title}</b><span>{item.category}</span><span>{item.funding}</span><span>{item.country}</span><span>{item.age_min ?? '—'}–{item.age_max ?? '—'}</span><span>{item.deadline || 'Not listed'}</span><Link href={'/opportunity/' + item.id}>View details ↗</Link></div>)}</div></div>}
        </div>
      </section>

      <section className="how-section" id="how-it-works"><div className="shell how-inner"><div><div className="eyebrow eyebrow-light">A BETTER WAY TO MOVE FORWARD</div><h2>Discover with purpose.<br/><em>Move with confidence.</em></h2><p className="how-lead">A clearer journey from finding an opportunity to taking action.</p></div><div className="how-steps"><div><span>01</span><b>Discover</b><p>Explore programs and possibilities aligned with your interests.</p></div><div><span>02</span><b>Understand</b><p>Review requirements and use your personal eligibility checklist.</p></div><div><span>03</span><b>Take action</b><p>Confirm the latest details with the official provider and apply.</p></div></div></div></section>
      <section className="closing-cta"><div className="shell"><div><div className="eyebrow eyebrow-blue">YOUR NEXT CHAPTER IS OUT THERE</div><h2>Start with one discovery.</h2><p>The right opportunity can change what comes next.</p></div><a className="btn" href="#opportunities">Explore opportunities <ArrowUpRight size={17}/></a></div></section>
    </main>
    <footer className="footer"><div className="shell footer-inner"><b>APEX <span>DISCOVER</span></b><span>Independent opportunity discovery experience</span><span>Part of the APEX ecosystem ↗</span></div></footer>
    {previewItem && <div className="quick-view-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setPreviewItem(null); }}>
      <section className="quick-view-modal" role="dialog" aria-modal="true" aria-labelledby="quick-view-title">
        <button className="quick-view-close" onClick={() => setPreviewItem(null)} aria-label="Close preview"><X size={19}/></button>
        <div className="quick-view-kicker">{previewItem.category} <span/> QUICK PREVIEW</div>
        <h2 id="quick-view-title">{previewItem.title}</h2>
        <p className="quick-view-org">{previewItem.organization}</p>
        <p className="quick-view-description">{previewItem.description}</p>
        <div className="quick-view-facts"><span><Globe2 size={15}/>{previewItem.country}</span><span><Users size={15}/>{previewItem.age_min ?? '—'}–{previewItem.age_max ?? '—'} yrs</span><span><Clock3 size={15}/>{previewItem.deadline || 'Deadline not listed'}</span></div>
        <div className="quick-view-funding">Funding: <b>{previewItem.funding}</b></div>
        <div className="quick-view-actions"><button className="btn btn-outline" onClick={() => toggleSaved(previewItem.id)}><Bookmark size={15} fill={saved.includes(previewItem.id) ? 'currentColor' : 'none'}/>{saved.includes(previewItem.id) ? 'Saved' : 'Save opportunity'}</button><Link className="btn" href={'/opportunity/' + previewItem.id} onClick={() => setPreviewItem(null)}>Full details <ArrowUpRight size={16}/></Link></div>
        <p className="quick-view-note">Preview information is illustrative. Confirm current eligibility and dates with the official provider.</p>
      </section>
    </div>}
    <DiscoverBot/>
  </>;
}
