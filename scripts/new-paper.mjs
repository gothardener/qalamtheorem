import fs from 'fs';
fs.mkdirSync('content/papers',{recursive:true});
const y=new Date().getFullYear(),d=new Date().toISOString().slice(0,10);
const n=Math.max(0,...fs.readdirSync('content/papers').filter(f=>f.startsWith(`QT-${y}-`)).map(f=>+f.slice(8,12)))+1;
const id=`QT-${y}-${String(n).padStart(4,'0')}`;
fs.writeFileSync(`content/papers/${id}.json`,JSON.stringify({id,t:'Title',type:'Critical essay',pub:d,upd:d,cats:['History'],kw:[],src:[],abs:'',ver:[['v1',d,'First version.']],s:[['Introduction','<p></p>']],fn:[],author:'editor',status:'current',respondsTo:[],demo:false},null,1));
console.log(id);
