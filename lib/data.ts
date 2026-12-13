import fs from 'fs'; import site from '../content/site.json';
export type Paper={id:string;t:string;type:string;pub:string;upd:string;cats:string[];kw:string[];src:string[];abs:string;ver:string[][];s:string[][];fn:string[];author:string;status:string;respondsTo:string[];demo:boolean;files?:{name:string;path:string}[]};
export const papers:Paper[]=(fs.existsSync('content/papers')?fs.readdirSync('content/papers'):[]).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync('content/papers/'+f,'utf8')) as Paper).filter(p=>!p.demo).sort((a,b)=>b.upd.localeCompare(a.upd));
export const S=site as {categories:Record<string,string>;sources:Record<string,{t:string;k:string;u:string}>;collections:{slug:string;title:string;papers:string[];intro:string}[];authors:Record<string,{name:string;bio:string;links:string[]}>};
export const slug=(s:string)=>s.toLowerCase().replace(/ /g,'-');
export const pdf=(id:string,v:string)=>fs.existsSync('public/papers/'+id+'/'+v+'.pdf')?'/papers/'+id+'/'+v+'.pdf':null;
