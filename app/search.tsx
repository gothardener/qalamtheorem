'use client';
import {useState} from 'react'; import List from './list'; import type {Paper} from '../lib/data';
export default function Search({papers,names}:{papers:Paper[];names:Record<string,string>}){
const [f,set]=useState({q:'',cat:'',type:'',au:'',from:'',sort:'rel'}),[n,more]=useState(10);
const words=f.q.toLowerCase().split(/\s+/).filter(Boolean);
const score=(p:Paper)=>words.reduce((a,w)=>a+([p.id,p.t,...p.kw].join(' ').toLowerCase().includes(w)?5:1),0);
const r=papers.filter(p=>{const all=(JSON.stringify(p)+names[p.id]).toLowerCase();return words.every(w=>all.includes(w))&&(!f.cat||p.cats.includes(f.cat))&&(!f.type||p.type===f.type)&&(!f.au||p.author===f.au)&&p.pub>=f.from})
.sort((a,b)=>f.sort==='t'?a.t.localeCompare(b.t):f.sort==='pub'?b.pub.localeCompare(a.pub):f.sort==='upd'?b.upd.localeCompare(a.upd):score(b)-score(a));
const sel=(k:'cat'|'type'|'au',label:string,o:string[])=><select aria-label={label} value={f[k]} onChange={e=>set({...f,[k]:e.target.value})}><option value="">{label}</option>{o.map(x=><option key={x}>{x}</option>)}</select>;
return <><div className="bar"><input type="search" aria-label="Search" placeholder="Search title, abstract, argument, identifier, keyword" value={f.q} onChange={e=>set({...f,q:e.target.value})}/>{sel('cat','All subjects',[...new Set(papers.flatMap(p=>p.cats))])}{sel('type','All types',[...new Set(papers.map(p=>p.type))])}{sel('au','All authors',[...new Set(papers.map(p=>p.author))])}<label>From <input type="date" value={f.from} onChange={e=>set({...f,from:e.target.value})}/></label><select aria-label="Sort" value={f.sort} onChange={e=>set({...f,sort:e.target.value})}><option value="rel">Relevance</option><option value="pub">Published</option><option value="upd">Updated</option><option value="t">Title</option></select></div><p className="meta" role="status">{r.length} results</p><List items={r.slice(0,n)}/>{r.length>n&&<button onClick={()=>more(n+10)}>Load more</button>}</>}
