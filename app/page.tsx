import Search from './search'; import {papers,S} from '../lib/data';
export default function Home(){return <><h1>An independent research repository for the critical examination of Islam.</h1><Search papers={papers} names={Object.fromEntries(papers.map(p=>[p.id,(S.authors[p.author]?.name||p.author)]))}/></>}
