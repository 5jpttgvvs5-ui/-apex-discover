'use client';
import { useMemo, useState } from 'react';
import { Bot, X, Send, Sparkles, CircleHelp, CheckCircle2 } from 'lucide-react';
import type { Requirement } from '@/lib/types';

type Props = { requirements?: Requirement[]; checked?: Record<string, boolean>; opportunityTitle?: string };
export default function DiscoverBot({ requirements = [], checked = {}, opportunityTitle = 'this opportunity' }: Props) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const count = requirements.filter(r => checked[r.id]).length;
  const missing = requirements.filter(r => r.required && !checked[r.id]);
  const suggestions = useMemo(() => ['What should I check before applying?','Which requirements are still missing?','Does this checklist guarantee acceptance?'], []);
  function ask(value: string) {
    const q = value.trim(); if (!q) return;
    setQuestion('');
    const lower = q.toLowerCase();
    if (lower.includes('missing') || lower.includes('ناقص')) setAnswer(missing.length ? `You still have ${missing.length} required condition(s) to review: ${missing.map(x => x.label).join('; ')}. Only check a condition if it genuinely applies to you.` : 'Great — you have checked every required condition. Review each answer carefully before applying.');
    else if (lower.includes('guarantee') || lower.includes('قبول')) setAnswer('No. This checklist is a self-assessment tool, not an official eligibility decision or acceptance guarantee. Always confirm the latest rules on the official program website.');
    else setAnswer(`For ${opportunityTitle}, read every condition carefully, check only the statements that are true for you, and review the official application page for documents, dates and country-specific rules. You have reviewed ${count} of ${requirements.length} listed conditions so far.`);
  }
  return <><button className="bot-launcher" onClick={() => setOpen(v => !v)} aria-label="Open APEX assistant"><span className="bot-face"><Bot size={23}/><i/></span><span><b>APEX Guide</b><small>Need a hand?</small></span><Sparkles size={16}/></button>{open && <section className="bot-panel" aria-label="APEX Guide assistant"><header className="bot-head"><span className="bot-face bot-face-small"><Bot size={20}/><i/></span><div><b>APEX Guide</b><small>Opportunity companion</small></div><button onClick={() => setOpen(false)} aria-label="Close assistant"><X size={18}/></button></header><div className="bot-body"><div className="bot-message"><b>Hey! I’m your APEX Guide.</b><p>I can help you understand this checklist and plan your next step. I can’t make official eligibility decisions.</p></div>{answer && <div className="bot-message bot-reply">{answer}</div>}<div className="bot-prompts">{suggestions.map(s => <button key={s} onClick={() => ask(s)}>{s}</button>)}</div>{requirements.length > 0 && <div className="bot-progress"><CheckCircle2 size={15}/> {count} of {requirements.length} conditions checked</div>}</div><form className="bot-input" onSubmit={e => {e.preventDefault();ask(question)}}><input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask about this opportunity…"/><button aria-label="Send question" type="submit"><Send size={17}/></button></form></section>}</>;
}
