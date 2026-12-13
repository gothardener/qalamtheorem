import Link from 'next/link'; import List from '../../list'; import {papers,S,pdf} from '../../../lib/data';
export const dynamicParams=false;
type Props={params:Promise<{id:string}>};
export const generateStaticParams=()=>papers.map(p=>({id:p.id}));
const find=async(x:Props)=>{const {id}=await x.params;return papers.find(p=>p.id===id)!};
export async function generateMetadata(x:Props){const p=await find(x);return{title:p.t,description:p.abs}}
export default async function Page(x:Props){const p=await find(x),a=S.authors[p.author];
const mark=(h:string)=>h.replace(/\[(\d+)\]/g,'<a href="#r$1">[$1]</a>').replace(/\{(\d+)\}/g,'<sup><a id="fr$1" href="#fn$1">$1</a></sup>');
const links=papers.filter(o=>p.respondsTo.includes(o.id)||o.respondsTo.includes(p.id));
return <div className="paper"><aside className="toc">{p.s.map((s,i)=><a key={i} href={'#s'+i}>{s[0]}</a>)}{p.src.length>0&&<a href="#refs">References</a>}</aside><article>{p.demo&&<p className="demo">Demonstration content. Not reviewed research.</p>}{p.status!=='current'&&<p className="demo">This paper is marked {p.status}.</p>}<h1>{p.t}</h1><div className="meta"><span className="id">{p.id}</span>, {p.type}. {a?<Link href={'/author/'+p.author+'/'}>{a.name}</Link>:p.author}. Published {p.pub}, updated {p.upd}</div><h2>Abstract</h2><p>{p.abs}</p>
{p.s.map(([h,body],i)=><section id={'s'+i} key={i}><h2><a href={'#s'+i}>{h}</a></h2><div dangerouslySetInnerHTML={{__html:mark(body)}}/></section>)}
{p.src.length>0&&<><h2 id="refs">References</h2><ol>{p.src.map((k,i)=><li id={'r'+(i+1)} key={k}><a href={S.sources[k].u}>{S.sources[k].t}</a> <span className="tag">{S.sources[k].k}</span> <Link href={'/source/'+k+'/'}>Papers using this</Link></li>)}</ol></>}
{p.fn.length>0&&<ol>{p.fn.map((f,i)=><li id={'fn'+(i+1)} key={i}>{f} <a href={'#fr'+(i+1)}>Back</a></li>)}</ol>}
{p.ver.length>0&&<><h2>Versions</h2><ul>{p.ver.map(([v,d,n])=><li key={v}>{v} ({d}): {n} {pdf(p.id,v)&&<a href={pdf(p.id,v)!}>PDF</a>}</li>)}</ul></>}
{p.files&&p.files.length>0&&<><h2>Documents</h2><ul>{p.files.map(f=><li key={f.path}><a href={f.path}>{f.name}</a></li>)}</ul></>}
{links.length>0&&<><h2>Responses</h2><List items={links}/></>}<h2>Related</h2><List items={papers.filter(o=>o.id!==p.id&&o.cats.some(c=>p.cats.includes(c)))}/></article></div>}
