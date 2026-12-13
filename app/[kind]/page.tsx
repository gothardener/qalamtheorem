import Link from 'next/link'; import {S,slug} from '../../lib/data';
export const dynamicParams=false;
export const generateStaticParams=()=>['categories','collections','about'].map(kind=>({kind}));
export default async function Page({params}:{params:Promise<{kind:string}>}){const {kind}=await params;
if(kind==='about')return <><h1>About</h1><p>Qalam Theorem critically examines Islam’s claims, texts, institutions and history. It is not a venue for hostility toward Muslims. Claims are labelled by evidentiary status, counterarguments are stated fairly and errors are corrected in new versions.</p><p>No reader accounts, analytics or advertising trackers. Your theme choice is stored on your device. Hosting and font providers still receive connection data, so anonymity is not promised.</p></>;
const rows=kind==='categories'?Object.entries(S.categories).map(([n,d])=>[`/category/${slug(n)}/`,n,d]):S.collections.map(c=>[`/collection/${c.slug}/`,c.title,c.intro]);
return <><h1>{kind==='categories'?'Categories':'Collections'}</h1>{rows.map(([h,n,d])=><div className="row" key={h}><Link href={h}>{n}</Link><p>{d}</p></div>)}</>}
