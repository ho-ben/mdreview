"use strict";
function esc(s){return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function cells(s){return s.trim().slice(1,-1).split(/(?<!\\)\|/).map(x=>x.trim())}
function encode(i){
 if(!i.status&&!i.note)return '';
 return (i.commentOnly?'Comment':i.status||'Pending')+(i.note?' <br> '+esc(i.note).replaceAll('|','&#124;').replaceAll('\n','<br>').replace(/^ +| +$/g,m=>'&#32;'.repeat(m.length)):'');
}
function decode(s,commentOnly){
 if(commentOnly&&s.startsWith('Comment <br> '))s='Pending'+s.slice(7);
 let m=s.match(/^(Accepted|Rejected|Pending)(?: <br> (.*))?$/);
 return m?{status:m[1]==='Pending'?'':m[1],note:(m[2]||'').replaceAll('<br>','\n').replaceAll('&#32;',' ').replaceAll('&#124;','|').replaceAll('&quot;','"').replaceAll('&gt;','>').replaceAll('&lt;','<').replaceAll('&amp;','&')}:{status:'',note:s};
}
const taskPattern=/^\s*[-*+] +\[([ xX])\] +(.+)/;
const responseHeader=/^\|.*\|\s*Your response\s*\|\s*$/i;
const taskHeading=/^### (\S+) · (.+)/;

// Skip fenced examples when locating headings and reserved fields.
function structuralLines(lines){
 let fence=null;
 return lines.map(s=>{
  if(fence){
   if(fence.test(s))fence=null;
   return '';
  }
  const m=s.match(/^ {0,3}(`{3,}|~{3,})/);
  if(m){fence=new RegExp('^ {0,3}'+m[1][0]+'{'+m[1].length+',}\\s*$');return ''}
  return s;
 });
}
function parse(raw){
 const lines=raw.split(/\r?\n/),markers=structuralLines(lines),items=[],info=[],ids=new Set();
 let section='',tables=0;
 for(let a=0;a<lines.length;){
  const line=markers[a],h=line.match(taskHeading);
  if(line.startsWith('## '))section=line.slice(3);
  if(!h){info.push(lines[a++]);continue}
  let b=a+1;
  while(b<lines.length&&!/^#{1,3} /.test(markers[b]))b++;
  const id=h[1],name=h[2].trim();
  const find=(pattern,start=a+1)=>{
   for(let n=start;n<b;n++)if(pattern.test(markers[n]))return n;
   return -1;
  };
  const text=(x,y)=>lines.slice(x,y).join('\n').trim();
  const t=find(responseHeader),task=find(taskPattern);
  const comments=find(/^\*\*Comments:?\*\*/i);
  const notes=id==='NOTES'&&comments>=0;
  const type=find(/^\*\*Type:\*\* (Task|Decision|Revision)\s*$/i);
  const kind=notes?'notes':type<0?'revision':lines[type].slice(10).trim().toLowerCase();
  const base={id,name,section,a,b,kind};
  let item;
  if(notes||type>=0||task>=0&&find(/^\*\*Current wording\*\*/i)>=0){
   const bad=msg=>{throw Error('Item '+id+' (line '+(a+1)+'): '+msg)};
   if(comments<0)bad('Add **Comments:** at the end.');
   let end=b;
   while(end>comments+1&&!lines[end-1].trim())end--;
   if(lines[end-1]?.trim()==='---')end--;
   while(end>comments+1&&!lines[end-1].trim())end--;
   const inline=lines[comments].replace(/^\*\*Comments:?\*\*\s*/i,'');
   const body=lines.slice(comments+1,end);
   while(body.length&&!body[0].trim())body.shift();
   if(body.every(l=>/^>( |$)/.test(l)))for(let j=0;j<body.length;j++)body[j]=body[j].replace(/^> ?/,'');
   if(inline)body.unshift(inline);
   item={...base,modern:true,commentOnly:notes,comments,end,task,note:body.join('\n'),status:'',extra:'',data:['','',''],labels:['Scope','Comment only','Your response'],meta:text(a+1,comments)};
   if(!notes&&kind!=='revision'){
    const decision=find(/^\*\*Decision:\*\*/i);
    const options=find(/^\*\*Options\*\*\s*$/i);
    const stop=kind==='decision'?options:decision;
    if(!(task>=0&&task<type&&type<stop&&stop<=decision&&decision<comments))
     bad('Expected a checkbox, Type, optional Options, Decision and Comments.');
    item.meta=[text(a+1,task),text(task+1,type),text(type+1,stop)].filter(Boolean).join('\n\n');
    item.prompt=lines[task].match(taskPattern)[2];
    if(item.prompt==='Review proposed change')item.prompt='';
    item.decision=decision;
    const answer=lines[decision].split('**').slice(2).join('**').trim();
    if(kind==='decision'){
     const choices=lines.slice(options+1,decision).filter(x=>x.trim());
     if(choices.some(x=>!/^[-*+] +\S/.test(x)))bad('Use one bullet per option.');
     item.options=choices.map(x=>x.slice(1).trim());
     if(item.options.length<2||new Set(item.options).size!==item.options.length||item.options.includes('Pending'))bad('Supply distinct options. Pending is reserved.');
     if(answer!=='Pending'&&!item.options.includes(answer))bad('Choose a listed option or Pending.');
     item.choice=answer==='Pending'?'':answer;
     item.status=item.choice?'Decided':'';
    }else{
     if(!['Pending','Done'].includes(answer))bad('Use Done or Pending.');
     item.status=answer==='Done'?'Done':'';
    }
   }else if(!notes){
    const before=find(/^\*\*Current wording\*\*(?: · .+)?\s*$/i);
    const after=find(/^\*\*Proposed wording\*\*(?: · .+)?\s*$/i);
    const why=find(/^\*\*Rationale:?\*\*\s*$/i);
    const decision=find(/^\*\*Decision:?\*\*/i);
    if(!(task<before&&before<after&&after<decision&&decision<comments&&(why<0||after<why&&why<decision)))
     bad('Expected Current wording, Proposed wording, optional Rationale, Decision and Comments in order.');
    const vote=lines[decision].replace(/^\*\*Decision:?\*\*\s*/i,'').trim().toLowerCase();
    if(!['pending','accepted','rejected'].includes(vote))bad('Use Pending, Accepted or Rejected.');
    item.status=vote==='pending'?'':vote[0].toUpperCase()+vote.slice(1);
    item.decision=decision;
    item.start=after+1;item.stop=why<0?decision:why;
    item.data=[text(before+1,after),text(after+1,why<0?decision:why),''];
    if(!item.data[0]||!item.data[1])bad('Supply both passages or an insertion/deletion instruction.');
    item.meta=[text(a+1,task),text(task+1,before)].filter(Boolean).join('\n\n');
    item.extra=why<0?'':text(why+1,decision);
    item.labels=[lines[before].split('** · ')[1]||'Current wording',lines[after].split('** · ')[1]||'Proposed wording','Your response'];
    if(lines[task].match(taskPattern)[2]!=='Review proposed change')item.prompt=lines[task].match(taskPattern)[2];
   }
  }else if(t>=0){
   const labels=cells(lines[t]),row=t+2,data=cells(lines[row]||'');
   if(row>=b||labels.length!==3||data.length!==3||!/^\|.*-.*\|/.test(lines[t+1])||!/^\|.*\|\s*$/.test(lines[row])||lines[row+1]?.startsWith('|'))throw Error('Check the table for '+id);
   const commentOnly=id==='NOTES'&&labels[1]==='Comment only';
   item={...base,commentOnly,labels,data,row,meta:text(a+1,t),extra:text(row+1,b),...decode(data[2],commentOnly)};
   tables++;
  }else{
   if(task>=0||comments>=0)throw Error('Incomplete review fields in '+id);
   info.push(...lines.slice(a,b));a=b;continue;
  }
  if(ids.has(id))throw Error('Duplicate item ID '+id);
  ids.add(id);
  if(item.commentOnly)item.kind='notes';
  item.initialNote=item.note;
  item.initialText=item.data[1];
  items.push(item);
  a=b;
 }
 if(!items.length||tables!==markers.filter(s=>responseHeader.test(s)).length)
  throw Error('Use the MD Review template with a unique ID and review fields or a three-column response table.');
 return {title:markers.find(x=>x.startsWith('# '))?.slice(2)||'Untitled',items,lines,info:info.join('\n').replace(/^## .*\n(?=\s*## |\s*$)/gm,''),eol:raw.includes('\r\n')?'\r\n':'\n'};
}
function quoteComment(s){return s?s.split('\n').map(line=>'> '+line):[]}
function toBlock(i){
 const blocks=['### '+i.id+' · '+i.name];
 if(!i.commentOnly)blocks.push('- ['+(i.status?'x':' ')+'] Review proposed change');
 if(i.meta)blocks.push(i.commentOnly?i.meta:'**Location:** '+i.meta);
 if(!i.commentOnly){
  ['Current wording','Proposed wording'].forEach((title,n)=>{
   blocks.push('**'+title+'**'+(i.labels[n]===title?'':' · '+i.labels[n]),i.data[n]);
  });
  if(i.extra)blocks.push('**Rationale**',i.extra);
  blocks.push('**Decision:** '+(i.status||'Pending'));
 }
 blocks.push('**Comments:**');
 if(i.note)blocks.push(quoteComment(i.note).join('\n'));
 blocks.push('---');
 return blocks.join('\n\n').split('\n');
}
function serialize(doc,convert=false){
 const lines=doc.lines.slice();
 // Edit from the end so changing a comment cannot shift another item's line numbers.
 for(let n=doc.items.length-1;n>=0;n--){
  const i=doc.items[n];
  if(i.modern){
   if(!i.commentOnly){
    lines[i.task]=lines[i.task].replace(/\[[ xX]\]/,i.status?'[x]':'[ ]');
    lines[i.decision]='**Decision:** '+(i.choice||i.status||'Pending');
   }
   if(i.note!==i.initialNote)lines.splice(i.comments,i.end-i.comments,'**Comments:**',...quoteComment(i.note));
   if(i.kind==='revision'&&i.data[1]!==i.initialText)
    lines.splice(i.start,i.stop-i.start,'',...i.data[1].split('\n'),'');
  }else if(convert||i.data[1]!==i.initialText){
   lines.splice(i.a,i.b-i.a,...toBlock(i),'');
  }else if(i.status||i.note||i.data[2]){
   const l=lines[i.row];
   lines[i.row]=l.slice(0,l.lastIndexOf('|',l.lastIndexOf('|')-1)+1)+' '+encode(i)+' |';
  }
 }
 return lines.join(doc.eol);
}
if(typeof module!=='undefined')module.exports={parse,serialize};
