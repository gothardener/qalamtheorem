'use client';
import {useRef,useState,type FormEvent} from 'react';

const ACCEPT='.pdf,.doc,.docx,.odt,.rtf,.txt,.md,.markdown,.tex,.html,.htm,.csv,.tsv,.json,.xml,.epub,.ppt,.pptx,.xls,.xlsx,.ods';
const EXTENSIONS=new Set(ACCEPT.split(',').map(x=>x.slice(1)));
const MAX_FILES=5,MAX_TOTAL=3.5*1024*1024;
const sizeLabel=(n:number)=>n<1024*1024?`${(n/1024).toFixed(0)} KB`:`${(n/1024/1024).toFixed(1)} MB`;

export default function Submit(){
  const [busy,setBusy]=useState(false),[msg,setMsg]=useState(''),[done,setDone]=useState(false);
  const [files,setFiles]=useState<File[]>([]),[dragging,setDragging]=useState(false);
  const picker=useRef<HTMLInputElement>(null);

  function addFiles(incoming:FileList|File[]){
    const added=Array.from(incoming);
    const invalid=added.filter(f=>!EXTENSIONS.has(f.name.split('.').pop()?.toLowerCase()||''));
    if(invalid.length){setMsg('Unsupported file type: '+invalid.map(f=>f.name).join(', '));return}
    const next=[...files];
    for(const file of added){
      if(next.some(f=>f.name===file.name&&f.size===file.size))continue;
      next.push(file);
    }
    if(next.length>MAX_FILES){setMsg(`You can attach up to ${MAX_FILES} documents.`);return}
    if(next.reduce((n,f)=>n+f.size,0)>MAX_TOTAL){setMsg('Attachments must total 3.5 MB or less.');return}
    setFiles(next);setMsg('');
  }

  async function send(e:FormEvent<HTMLFormElement>){
    e.preventDefault();setBusy(true);setMsg('');
    try{
      const data=new FormData(e.currentTarget);
      data.delete('attachments');
      files.forEach(file=>data.append('attachments',file,file.name));
      const r=await fetch('/api/submit/',{method:'POST',body:data});
      const j=await r.json();
      if(r.ok)setDone(true);
      setMsg(j.message||'Submission could not be completed.');
    }catch{setMsg('Could not send. Your text and selected files are still here; try again.')}
    finally{setBusy(false)}
  }

  if(done)return <><h1>Submission received</h1><p role="status">{msg}</p></>;
  const area=(name:string,label:string,rows:number,required=true)=><label>{label}<textarea name={name} rows={rows} required={required} maxLength={name==='argument'?40000:8000}/></label>;
  return <><h1>Submit an argument</h1><p>An editor reviews every submission before anything is published. No account is needed.</p>
    <form className="form" onSubmit={send}>
      <label>Title<input name="title" required maxLength={150}/></label>
      <label>Name or pseudonym (leave blank to stay anonymous)<input name="author" maxLength={80}/></label>
      {area('abstract','Abstract',4)}
      {area('argument','Argument',14)}
      {area('counter','Strongest counterarguments',5)}
      {area('refs','References',5)}
      <label>Responds to (paper identifier, optional)<input name="responds" maxLength={20}/></label>

      <section aria-labelledby="attachments-title">
        <h2 id="attachments-title">Attach documents (optional)</h2>
        <p className="meta">Add supporting material, a complete paper or a document containing your submission. Up to {MAX_FILES} files, 3.5 MB total.</p>
        <div className={`dropzone${dragging?' dragging':''}`}
          onDragEnter={e=>{e.preventDefault();setDragging(true)}}
          onDragOver={e=>e.preventDefault()}
          onDragLeave={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setDragging(false)}}
          onDrop={e=>{e.preventDefault();setDragging(false);if(e.dataTransfer.files.length)addFiles(e.dataTransfer.files)}}>
          <p><strong>Drop documents here</strong></p>
          <p className="meta">or</p>
          <button type="button" onClick={()=>picker.current?.click()}>Choose files</button>
          <input ref={picker} type="file" multiple accept={ACCEPT} hidden onChange={e=>{if(e.target.files)addFiles(e.target.files);e.target.value=''}}/>
          <p className="meta">PDF, DOC, DOCX, ODT, RTF, TXT, MD, TEX, HTML, CSV, JSON, XML, EPUB, PPTX, XLSX and more.</p>
        </div>
        {files.length>0&&<ul className="filelist">{files.map((file,i)=><li key={file.name+file.size+i}><span>{file.name} <span className="meta">({sizeLabel(file.size)})</span></span><button type="button" className="lnk" aria-label={`Remove ${file.name}`} onClick={()=>setFiles(current=>current.filter((_,n)=>n!==i))}>Remove</button></li>)}</ul>}
      </section>

      <input className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
      <p className="demo">Your text and attached documents are stored on GitHub for the editors. The hosting provider processes connection data such as your IP address.</p>
      <button disabled={busy}>{busy?'Sending':'Send for review'}</button>
      <p role="alert">{msg}</p>
    </form>
  </>;
}
