const repo=process.env.GITHUB_REPO||(process.env.VERCEL_GIT_REPO_SLUG?`${process.env.VERCEL_GIT_REPO_OWNER}/${process.env.VERCEL_GIT_REPO_SLUG}`:'gothardener/qalamtheorem');
const reply=(message:string,status=200)=>Response.json({message},{status});
const MAX_FILES=5,MAX_TOTAL=3.5*1024*1024;
const ALLOWED=new Set(['pdf','doc','docx','odt','rtf','txt','md','markdown','tex','html','htm','csv','tsv','json','xml','epub','ppt','pptx','xls','xlsx','ods']);
async function gh(path:string,method='GET',body?:object){
  const r=await fetch(`https://api.github.com/repos/${repo}${path}`,{method,cache:'no-store',headers:{Authorization:`Bearer ${process.env.GITHUB_TOKEN}`,Accept:'application/vnd.github+json'},body:body&&JSON.stringify(body)});
  if(!r.ok)throw new Error(`GitHub ${r.status} ${method} ${path}`);
  return r.json();
}
export async function POST(req:Request){
  const origin=req.headers.get('origin');
  if(origin&&new URL(origin).host!==req.headers.get('host'))return reply('Request refused.',403);
  if(!process.env.GITHUB_TOKEN)return reply('Submissions are not switched on yet.',503);
  let form:FormData;
  try{form=await req.formData()}catch{return reply('Invalid submission form.',400)}
  const get=(k:string,max:number)=>String(form.get(k)??'').trim().slice(0,max);
  if(get('website',100))return reply('Received.');
  const title=get('title',150).replace(/\s+/g,' '),author=get('author',80).replace(/\s+/g,' ')||'Anonymous';
  const abs=get('abstract',8000),arg=get('argument',40000),counter=get('counter',8000),refs=get('refs',8000),responds=get('responds',20);
  if(!title||!abs||!arg||!counter||!refs)return reply('Fill in every required field.',400);
  const attachments=form.getAll('attachments').filter((v):v is File=>v instanceof File&&v.size>0);
  if(attachments.length>MAX_FILES)return reply(`Attach no more than ${MAX_FILES} documents.`,400);
  let total=0;
  for(const file of attachments){
    total+=file.size;
    const ext=file.name.split('.').pop()?.toLowerCase()||'';
    if(!ALLOWED.has(ext))return reply(`Unsupported document type: ${file.name}`,400);
  }
  if(total>MAX_TOTAL)return reply('Attachments must total 3.5 MB or less.',413);
  try{
    const open=await gh('/pulls?state=open&per_page=30');
    if(open.length>=30)return reply('The review queue is full. Please try again later.',429);
    const id=`${Date.now()}-${crypto.randomUUID().slice(0,8)}`,branch=`submission/${id}`;
    const base=await gh('/git/ref/heads/main');
    await gh('/git/refs','POST',{ref:`refs/heads/${branch}`,sha:base.object.sha});

    const savedNames:string[]=[];
    for(let i=0;i<attachments.length;i++){
      const file=attachments[i];
      const original=file.name.split(/[\/]/).pop()||'document';
      const ext=original.split('.').pop()?.toLowerCase()||'';
      const stem=original.slice(0,Math.max(1,original.length-ext.length-1))
        .normalize('NFKC').replace(/[^a-zA-Z0-9._ -]/g,'_').replace(/\s+/g,'_').slice(0,90)||'document';
      const filename=`${stem}${ext?'.'+ext:''}`;
      const uniqueName=savedNames.includes(filename)?`${i+1}-${filename}`:filename;
      savedNames.push(uniqueName);
      const content=Buffer.from(await file.arrayBuffer()).toString('base64');
      await gh(`/contents/submissions/${id}/attachments/${encodeURIComponent(uniqueName)}`,'PUT',{
        message:`Attach document to submission ${id}`,branch,content
      });
    }

    const attachmentSection=savedNames.length
      ?`\n\n## Attached documents\n\n${savedNames.map(name=>`- [${name}](./${id}/attachments/${encodeURIComponent(name)})`).join('\n')}\n`
      :'';
    const md=`# ${title}\n\nAuthor: ${author}\nResponds to: ${responds||'none'}\n\n## Abstract\n\n${abs}\n\n## Argument\n\n${arg}\n\n## Counterarguments\n\n${counter}\n\n## References\n\n${refs}${attachmentSection}`;
    const who={name:'Qalam submission',email:'submissions@qalam.invalid'};
    await gh(`/contents/submissions/${id}.md`,'PUT',{message:'New submission',branch,content:Buffer.from(md).toString('base64'),author:who,committer:who});
    await gh('/pulls','POST',{title:`Submission: ${title.replace(/@/g,'(at)')}`,head:branch,base:'main',body:'- [ ] Read submitted document attachments\n- [ ] Sources checked\n- [ ] Claims labelled by evidentiary status\n- [ ] Counterarguments stated fairly\n- [ ] Concerns ideas, texts or institutions, not Muslims as people'});
    return reply('Your argument and attached documents are now waiting for editorial review.');
  }catch(e){
    console.error(e instanceof Error?e.message:e);
    return reply('Could not send. Your text and selected files are still here; try again later.',502);
  }
}
