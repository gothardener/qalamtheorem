import List from '../../list'; import {papers,S,slug as sl,type Paper} from '../../../lib/data';
export const dynamicParams=false;
type V={kind:string;slug:string;title:string;intro:string;items:Paper[]};
const views:V[]=[
...Object.entries(S.categories).map(([n,d])=>({kind:'category',slug:sl(n),title:n,intro:d,items:papers.filter(p=>p.cats.includes(n))})),
...S.collections.map(c=>({kind:'collection',slug:c.slug,title:c.title,intro:c.intro,items:c.papers.flatMap(i=>papers.filter(p=>p.id===i))})),
...Object.entries(S.sources).map(([k,s])=>({kind:'source',slug:k,title:s.t,intro:s.k,items:papers.filter(p=>p.src.includes(k))})),
...Object.entries(S.authors).map(([k,a])=>({kind:'author',slug:k,title:a.name,intro:a.bio,items:papers.filter(p=>p.author===k)}))];
export const generateStaticParams=()=>views.map(({kind,slug})=>({kind,slug}));
export default async function Page({params}:{params:Promise<{kind:string;slug:string}>}){const q=await params,v=views.find(v=>v.kind===q.kind&&v.slug===q.slug)!;return <><h1>{v.title}</h1><p>{v.intro}</p><List items={v.items}/></>}
