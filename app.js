"use strict";
const $=id=>document.getElementById(id), dialog=document.querySelector('dialog');
const template=`# Example review

Replace these examples with your own edits. Use a unique ID for each item.

## Introduction

### 01a · Opening sentence

**Replace** · Paragraph 1

| Current wording | Proposed wording | Your response |
| --- | --- | --- |
| We conducted an investigation of how readers make decisions. | We **studied** how readers make decisions. |  |

Try accepting or rejecting this edit. Tap the same choice again to clear it.

### 01b · Add context

**Insert after** · Paragraph 1

| Insert after this text | Proposed wording | Your response |
| --- | --- | --- |
| We studied how readers make decisions. | Each reader compared two versions of a passage. |  |

#### Example evidence

| Group | Mean | $N$ |
| --- | ---: | ---: |
| A | 8 | 20 |
| B | 6 | 20 |

$$\\Delta = \\bar{x}_A - \\bar{x}_B = 2$$

## Discussion

### 02a · Remove repetition

**Delete** · Last paragraph

| Delete this text | Proposed deletion | Your response |
| --- | --- | --- |
| ~~Further research is needed.~~ | Delete this sentence. |  |

## General feedback

### NOTES · Other comments

Leave any remaining questions, concerns or suggestions here. This item is optional.

| Scope | Comment only | Your response |
| --- | --- | --- |
| Whole checklist | No decision needed. |  |
`;
function esc(s){return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
// Tokenize TeX before Markdown interprets subscripts, escapes or emphasis.
// Only KaTeX-generated markup is inserted after sanitizing the imported file.
const equations=[];
marked.use({extensions:[{
 name:'equation',level:'inline',
 start(src){return src.search(/\$|\\[[(]/)},
 tokenizer(src){
  const m=/^(?:\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\((.+?)\\\)|\$(?![\s$])((?:\\.|[^$\n\\])+?)(?<!\s)\$(?![\d[]))/.exec(src);
  if(m)return {type:'equation',raw:m[0],tex:m[1]??m[2]??m[3]??m[4],display:!!(m[1]||m[2])};
 },
 renderer(token){return '<span data-eq="'+(equations.push(token)-1)+'"></span>'}
}]});
function md(s){
 equations.length=0;
 const box=document.createElement('div');
 box.innerHTML=DOMPurify.sanitize(marked.parse(s),{
  ALLOWED_TAGS:['p','strong','em','del','b','i','br','sub','sup','ul','ol','li','pre','code','h1','h2','h3','h4','blockquote','hr','table','thead','tbody','th','tr','td','span','a','caption','tfoot','mark'],
  ALLOWED_ATTR:['data-eq','align','href','colspan','rowspan'],ALLOW_DATA_ATTR:false
 });
 for(const el of box.querySelectorAll('span[data-eq]')){
  const eq=equations[Number(el.dataset.eq)];
  if(!eq?.tex)continue;
  try{
   katex.render(eq.tex,el,{displayMode:eq.display,trust:false,maxExpand:500,maxSize:20});
   el.className=eq.display?'formula block':'formula';
  }catch{el.textContent=eq.raw;el.className='tex-fallback'}
 }
 for(const a of box.querySelectorAll('a')){
  if(/^https?:\/\//i.test(a.getAttribute('href')||'')){
   a.target='_blank';a.rel='noreferrer noopener';
  }else a.removeAttribute('href');
 }
 for(const table of box.querySelectorAll('table')){
  const wrap=document.createElement('div');
  wrap.className='table-scroll';wrap.tabIndex=0;
  wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Scrollable table');
  table.replaceWith(wrap);wrap.append(table);
 }
 return box.innerHTML;
}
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
function parse(raw){
 const lines=raw.split(/\r?\n/),items=[],info=[],ids=new Set();
 let section='';
 for(let a=0;a<lines.length;){
  let line=lines[a],h=line.match(/^### (\S+) · (.+)/);
  if(line.startsWith('## '))section=line.slice(3);
  if(!h){info.push(line);a++;continue}
  let b=a+1;
  while(b<lines.length&&!/^#{1,3} /.test(lines[b]))b++;
  const t=lines.findIndex((x,k)=>k>a&&k<b&&/^\|.*\|\s*Your response\s*\|\s*$/i.test(x));
  if(t<0){info.push(line);a++;continue}
  let labels=cells(lines[t]), row=t+2, data=cells(lines[row]||'');
  if(ids.has(h[1])||labels.length!==3||data.length!==3||!/^\|.*-.*\|/.test(lines[t+1])||!/^\|.*\|\s*$/.test(lines[row])||lines[row+1]?.startsWith('|'))throw Error('Check the ID and table for '+h[1]);
  ids.add(h[1]);
  const commentOnly=h[1]==='NOTES'&&labels[1]==='Comment only';
  items.push({commentOnly,id:h[1],name:h[2],section,labels,data,row,meta:lines.slice(a+1,t).join('\n'),extra:lines.slice(row+1,b).join('\n'),...decode(data[2],commentOnly)});
  a=b;
 }
 if(!items.length||items.length!==lines.filter(l=>/^\|.*\|\s*Your response\s*\|\s*$/i.test(l)).length)throw Error('Use the checklist template with one three-column table per numbered edit.');
 return {title:lines.find(x=>x.startsWith('# '))?.slice(2)||'Untitled',items,lines,info:info.join('\n').replace(/^## .*\n(?=\s*## |\s*$)/gm,''),eol:raw.includes('\r\n')?'\r\n':'\n'};
}
let doc,key,index,filter='',query='',install;
const prefix='mdreview:v1:',current=()=>doc.items[index];
function output(){
 const lines=doc.lines.slice();
 for(const i of doc.items){
  if(i.status||i.note||i.data[2]){
   let l=lines[i.row];
   lines[i.row]=l.slice(0,l.lastIndexOf('|',l.lastIndexOf('|')-1)+1)+' '+encode(i)+' |';
  }
 }
 return lines.join(doc.eol);
}
function persist(){
 try{
  localStorage.setItem(key,JSON.stringify(snapshot()));
  localStorage.setItem('mdreview:last',key);
  $('saved').textContent='Saved locally';
 }catch{$('saved').textContent='Save failed · Download MD'}
}
function load(raw,name,k=prefix+crypto.randomUUID(),pos=0){
 const next=parse(raw);
 doc=next;doc.name=name;key=k;index=pos;filter=query='';
 dialog.close();render();
}
function restore(k){
 const s=JSON.parse(localStorage.getItem(k));
 load(s.raw,s.name,k,s.index);
}
function progress(){
 const total=doc.items.filter(i=>!i.commentOnly).length;
 const n=doc.items.filter(i=>!i.commentOnly&&i.status).length;
 return n+' of '+total+' reviewed<progress max="'+(total||1)+'" value="'+n+'"></progress>';
}
function matches(i){
 return (!filter||(filter==='Notes'?i.note:!i.commentOnly&&(i.status||'Pending')===filter))&&[i.id,i.section,i.name,i.meta,i.extra,...i.data.slice(0,2),i.note].join(' ').toLowerCase().includes(query.toLowerCase());
}
function list(scroll=false){
 if(!$('list'))return;
 let section=null,html='';
 doc.items.forEach((i,j)=>{
  if(!matches(i))return;
  if(section!==i.section){section=i.section;html+='<h4>'+esc(section)+'</h4>'}
  html+='<button data-pos="'+j+'" aria-current="'+(j===index)+'"><span>'+esc(i.id)+'</span>'+esc(i.name)+'<i class="'+(i.status==='Accepted'?'yes':'no')+'">'+(i.note?'✎ ':'')+(i.status==='Accepted'?'✓':i.status?'✕':'')+'</i></button>';
 });
 $('list').innerHTML=html||'No matching edits';
 if(scroll){
  const el=$('list').querySelector('[aria-current=true]');
  if(el)$('list').scrollTop=el.offsetTop-$('list').offsetTop-80;
 }
}
function sidebar(){
 $('rail').innerHTML='';
 const target=compact.matches?$('panel'):$('rail');
 if(compact.matches)modal('Edits','');
 target.innerHTML='<h2>'+esc(doc.title)+'</h2><div id="meter">'+progress()+'</div><div class="row"><input id="search" placeholder="Find an edit" aria-label="Search"><select id="filter" aria-label="Filter"><option value="">All edits</option><option>Pending</option><option>Accepted</option><option>Rejected</option><option value="Notes">Commented</option></select></div><div id="list"></div>';
 $('search').value=query;$('filter').value=filter;
 $('search').oninput=e=>{query=e.target.value;list();arrows()};
 $('filter').onchange=e=>{filter=e.target.value;list();arrows()};
 $('list').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.pos)};
 list(true);
}
function neighbor(dir){
 for(let j=index+dir;doc.items[j];j+=dir)if(matches(doc.items[j]))return j;
 return -1;
}
function arrows(){
 $('next').disabled=neighbor(1)<0;$('prev').disabled=neighbor(-1)<0;
 $('browse').innerHTML='☰ &nbsp; '+(filter||'All edits')+(query?' · Search':'')+' &nbsp; · &nbsp; '+progress();
}
function render(){
 const i=current();
 $('article').innerHTML='<div class="row"><div class="eyebrow">'+esc(i.section)+' &nbsp; / &nbsp; '+esc(i.id)+'</div><div class="tag" id="status"></div></div><h1>'+esc(i.name)+'</h1><div class="meta">'+md(i.meta)+'</div><div class="compare">'+[0,1].map(n=>'<section><div class="eyebrow">'+esc(i.labels[n])+'</div>'+md(i.data[n])+'</section>').join('')+'</div><div class="note">'+md(i.extra)+'</div>';
 if(i.commentOnly)$('article').querySelector('.compare').remove();
 $('accept').hidden=$('reject').hidden=i.commentOnly;
 $('comment').rows=i.commentOnly?8:3;
 $('comment').placeholder=i.commentOnly?'Add any other comments…':'Suggest a change or leave a note…';
 $('comment').value=i.note;
 if(!compact.matches)sidebar();
 update();
}
function update(){
 const i=current();
 $('status').textContent=i.commentOnly?'Optional':i.status||'Pending';
 $('accept').setAttribute('aria-pressed',i.status==='Accepted');
 $('reject').setAttribute('aria-pressed',i.status==='Rejected');
 if($('meter'))$('meter').innerHTML=progress();
 list(true);arrows();persist();
}
function go(n){if(n<0)return;if(document.activeElement===$('comment'))$('comment').blur();dialog.close();index=n;render();window.scrollTo(0,0)}
function decide(s){const i=current();if(i.commentOnly)return;i.status=i.status===s?'':s;update()}
function modal(title,html){
 $('caption').textContent=title;$('panel').innerHTML=html;
 if(!dialog.open)dialog.showModal();
 $('panel').scrollTop=0;
}
function download(raw,name){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([raw],{type:name.endsWith('.json')?'application/json':'text/markdown'}));
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
const compact=matchMedia('(max-width:1020px)');
compact.onchange=()=>{if($('panel').querySelector('#list')){dialog.close();$('panel').innerHTML=''}$('rail').innerHTML='';if(!compact.matches)sidebar()};
$('browse').onclick=sidebar;
$('close').onclick=()=>dialog.close();
$('prev').onclick=()=>go(neighbor(-1));
$('next').onclick=()=>go(neighbor(1));
$('accept').onclick=()=>decide('Accepted');
$('reject').onclick=()=>decide('Rejected');
$('comment').oninput=e=>{current().note=e.target.value;persist();list();arrows()};
$('save').onclick=()=>download(output(),doc.name.replace(/(-reviewed)?\.(md|txt|markdown)$/i,'')+'-reviewed.md');
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';
 if(!f)return;
 try{load(await f.text(),f.name)}catch(err){modal('Could not open checklist',esc(err.message)+'<button id="showFormat">View format</button>');$('showFormat').onclick=formatHelp}
};
function formatHelp(){
 modal('Checklist format','<p>Start with a # title and ## sections. Give each edit a unique ID followed by a spaced middle dot and its title. Use one table row per edit. Keep “Your response” as the last column. Escape literal pipes with a backslash. Add notes, evidence tables or equations after a blank line. Use $x$ for inline math or $$x^2$$ for display math. Use a fourth-level heading for an exhibit. Keep the final NOTES item for optional comments.</p><button id="copy">Copy template</button><button id="share">Share template</button><button id="sample">Download template.md</button><pre>'+esc(template)+'</pre>');
 $('copy').onclick=async()=>{try{await navigator.clipboard.writeText(template);$('copy').textContent='Copied'}catch{$('copy').textContent='Select the example below to copy'}};
 $('sample').onclick=()=>download(template,'template.md');
 $('share').onclick=async()=>{try{if(navigator.share)await navigator.share({title:'MD Review template',text:template});else $('copy').click()}catch{}};
 if(!navigator.share)$('share').remove();
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e});
$('more').onclick=()=>{
 modal('MD Review',`<button id="library">Saved checklists &amp; backups</button><button id="context">Document notes & references</button><button id="format">Format &amp; share template</button><button id="install">Install app</button>
 <h2>Keyboard</h2><p>← → move between edits · A accept · R reject · C comment · Esc leave comment · / search · Ctrl or ⌘ S download</p>
 <p>Repeat a decision to clear it. Opening a file creates a separate local copy. Download a backup before clearing browser data or switching devices. Linked files stay separate.</p>`);
 $('format').onclick=formatHelp;
 $('context').onclick=()=>modal('Document notes',md(doc.info));
 $('install').onclick=async()=>{if(install){await install.prompt();install=null;dialog.close()}else modal('Install MD Review','In Chrome on Android, open the browser menu and choose Add to Home screen → Install. If already installed, open MD Review from your app drawer.')};
 $('library').onclick=showLibrary;
};
function snapshot(){
 return {raw:output(),index,name:doc.name,title:doc.title,updated:Date.now()};
}
function library(){
 const keys=Object.keys(localStorage).filter(k=>k.startsWith(prefix)&&k!==key);
 return [{id:key,...snapshot()},...keys.map(id=>({id,...JSON.parse(localStorage.getItem(id))}))
  .sort((a,b)=>(b.updated||0)-(a.updated||0))];
}
function carryOver(entries){
 const candidates=[];
 for(const saved of entries.slice(1)){
  if(saved.title!==doc.title)continue;
  const prior=parse(saved.raw).items;
  const byId=new Map(prior.map(i=>[i.id,i]));
  const pairs=[];
  for(const item of doc.items){
   const old=byId.get(item.id);
   if(!old||item.status||item.note||!(old.status||old.note))continue;
   if(item.name===old.name&&item.data[0]===old.data[0]&&item.data[1]===old.data[1]&&
      item.labels.join('|')===old.labels.join('|'))pairs.push([item,old]);
  }
  if(pairs.length)candidates.push({saved,pairs,resume:prior[saved.index]?.id});
 }
 return candidates;
}
function offerCopy(candidates){
 modal('Copy earlier responses',`<p>Choose a saved review to copy into <strong>${esc(doc.name)}</strong>. Only blank items with matching IDs, titles, labels and wording will be filled. Check any updated evidence before relying on earlier decisions. Both files remain available.</p>`+
 candidates.map(({saved,pairs},j)=>`<button data-from="${j}">Copy ${pairs.length} from ${esc(saved.name)}<br><small>${saved.updated?new Date(saved.updated).toLocaleString():esc(saved.title)}</small></button>`).join(''));
 $('panel').querySelectorAll('[data-from]').forEach(b=>b.onclick=()=>{
  const {pairs,resume}=candidates[b.dataset.from];
  const fresh=doc.items.every(i=>!i.status&&!i.note);
  for(const [item,old] of pairs){item.status=old.status;item.note=old.note}
  const pos=doc.items.findIndex(i=>i.id===resume);
  go(fresh&&pos>=0?pos:index);
 });
}
function showLibrary(){
 const entries=library();
 const candidates=carryOver(entries);
 modal('Saved checklists',`
 <div class="row"><button id="backup">Back up all (${entries.length})</button><button id="import">Restore backup</button></div>
 <p><small>Backups include all checklist text and responses. Keep the JSON file somewhere private.</small></p>
 ${candidates.length?'<button id="carry">Copy earlier responses…</button>':''}
 <button id="addFile">＋ Open another .md file</button>`+
 entries.map((s,j)=>{
  const items=parse(s.raw).items;
  return '<button data-key="'+j+'">'+(j===0?'✓ Current · ':'')+esc(s.title)+
   '<br><small>'+esc(s.name)+' · '+items.filter(i=>!i.commentOnly&&i.status).length+' of '+items.filter(i=>!i.commentOnly).length+' reviewed'+
   '<br>Edit '+esc(items[s.index].id)+(s.updated?' · '+new Date(s.updated).toLocaleString():'')+'</small></button>';
 }).join(''));
 $('panel').querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{
  restore(entries[b.dataset.key].id);window.scrollTo(0,0);
 });
 if(candidates.length)$('carry').onclick=()=>offerCopy(candidates);
 $('addFile').onclick=()=>$('file').click();
 $('backup').onclick=()=>{
  const data={format:'mdreview-library',version:1,created:new Date().toISOString(),active:0,
   checklists:entries.map(({raw,name,index,updated})=>({raw,name,index,updated}))};
  download(JSON.stringify(data,null,2),'mdreview-'+data.created.slice(0,19).replaceAll(':','-')+'.json');
 };
 $('import').onclick=()=>$('backupFile').click();
}
function validateRecord(s){
 if(typeof s?.name!=='string'||typeof s.raw!=='string'||!Number.isInteger(s.index))throw Error();
 const parsed=parse(s.raw);
 if(!parsed.items[s.index])throw Error();
 return {raw:s.raw,name:s.name,title:parsed.title,index:s.index,
  updated:Number.isSafeInteger(s.updated)?s.updated:Date.now()};
}
$('backupFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';
 if(!file)return;
 try{
  const data=JSON.parse(await file.text());
  if(data.format!=='mdreview-library'||data.version!==1||!Array.isArray(data.checklists)||
     !Number.isInteger(data.active)||!data.checklists[data.active])throw Error();
  const records=data.checklists.map(validateRecord);
  const existing=library();
  const additions=new Map();
  const ids=records.map(s=>{
   const n=existing.findIndex(t=>s.name===t.name&&s.raw===t.raw&&s.index===t.index);
   if(n!==-1)return existing.splice(n,1)[0].id;
   const id=prefix+crypto.randomUUID();
   additions.set(id,s);
   return id;
  });
  modal('Restore backup?',`<p>${records.length} checklists in this backup. ${additions.size} will be added. Matching copies will be reused. Your existing reviews will stay intact.</p>
   <p>Resume <strong>${esc(records[data.active].name)}</strong> at edit ${records[data.active].index+1}.</p>
   <button id="confirmRestore">Restore and resume</button><button id="cancelRestore">Cancel</button>`);
  $('cancelRestore').onclick=showLibrary;
  $('confirmRestore').onclick=()=>{
   const written=[];
   try{
    for(const [id,s] of additions){
     localStorage.setItem(id,JSON.stringify(s));written.push(id);
    }
    localStorage.setItem('mdreview:last',ids[data.active]);
   }catch{
    written.forEach(id=>localStorage.removeItem(id));
    modal('Restore failed','Check the available browser storage. No copies were added.');
    return;
   }
   restore(ids[data.active]);window.scrollTo(0,0);
  };
 }catch{
  modal('Could not restore','Choose a valid MD Review JSON backup. Your saved checklists are unchanged.');
 }
};
document.addEventListener('keydown',e=>{
 if(dialog.open||e.isComposing)return;
 if((e.ctrlKey||e.metaKey)&&e.key==='s'){e.preventDefault();$('save').click();return}
 if(e.target===$('comment')){if(e.key==='Escape')e.target.blur();return}
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.matches('input,select,textarea'))return;
 const action={a:'accept',r:'reject',arrowleft:'prev',arrowright:'next'}[e.key.toLowerCase()];
 if(action)$(action).click();
 if(e.key==='c'){e.preventDefault();$('comment').focus()}
 if(e.key==='/'){e.preventDefault();if(compact.matches)sidebar();$('search').focus()}
});
try{restore(localStorage.getItem('mdreview:last'))}catch{load(template,'example.md')}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js');
