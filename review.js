"use strict";
// Match rendered words, keeping the Markdown, tables and KaTeX DOM intact.
function highlightChanges(left,right){
 function tokens(root){
  const out=[],walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
   const node=walker.currentNode;
   if(node.parentElement.closest('.formula,pre,code'))continue;
   for(const m of node.data.matchAll(/[\p{L}\p{N}\p{M}]+|[^\s]/gu))
    out.push({node,start:m.index,word:m[0]});
  }
  return out;
 }
 const a=tokens(left),b=tokens(right);
 if(a.length*b.length>2000000||a.length+b.length>16000)return false;
 const rows=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)
  rows[i][j]=a[i-1].word===b[j-1].word?1+rows[i-1][j-1]:Math.max(rows[i-1][j],rows[i][j-1]);
 let i=a.length,j=b.length;
 while(i&&j){
  if(a[i-1].word===b[j-1].word)a[--i].same=b[--j].same=true;
  else if(rows[i-1][j]>=rows[i][j-1])i--;else j--;
 }
 for(const [words,tag] of [[a,'del'],[b,'ins']]){
  for(const t of words.reverse()){
   if(t.same)continue;
   const range=document.createRange();
   range.setStart(t.node,t.start);range.setEnd(t.node,t.start+t.word.length);
   range.surroundContents(document.createElement(tag));
  }
 }
 return true;
}
function projectLink(value){
 const match=typeof value==='string'&&value.trim().match(/^https:\/\/(?:www\.)?overleaf\.com\/project\/([a-f0-9]{24})\/?(?:[?#].*)?$/i);
 return match?'https://www.overleaf.com/project/'+match[1]:'';
}
function configureProject(){
 modal('Overleaf project','<label for="projectUrl">Project URL for this checklist</label><input type="url" id="projectUrl" placeholder="https://www.overleaf.com/project/…"><p>Paste the editor address. Sharing links are excluded. The URL stays in local storage and JSON backups. Clear it to unlink.</p><p role="alert" id="urlError"></p><button id="applyUrl">Save project</button>');
 $('projectUrl').value=doc.project;
 $('applyUrl').onclick=()=>{
  const value=$('projectUrl').value.trim(),url=projectLink(value);
  if(value&&!url){$('urlError').textContent='Use the editor address ending in /project/ and the project ID.';return}
  doc.project=url;dialog.close();render();
 };
}
function editWording(i){
 modal('Edit proposed wording','<label for="wording">Markdown</label><textarea id="wording" rows="8"></textarea><div class="row"><button id="applyEdit">Save wording</button><button id="cancelEdit">Cancel</button></div><p id="editError" role="alert"></p><h2>Preview</h2><div id="preview"></div>');
 const field=$('wording');
 field.value=i.data[1];
 field.oninput=()=>{$('preview').innerHTML=md(field.value)};
 field.oninput();field.focus();
 $('cancelEdit').onclick=()=>dialog.close();
 field.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter')$('applyEdit').click()};
 $('applyEdit').onclick=()=>{
  const old=i.data[1],value=field.value.trim();
  if(value===old){dialog.close();return}
  try{
   if(!value||structuralLines(value.split('\n')).some(s=>/^(#{1,3} |\*\*(Comments|Decision|Rationale|Type|Current wording|Proposed wording):?\*\*)/i.test(s)))throw Error();
   i.data[1]=value;
   const check=parse(output());
   if(check.items.length!==doc.items.length||check.items[index].data[1]!==value)throw Error();
  }catch{
   i.data[1]=old;$('editError').textContent='Use nonempty Markdown without checklist fields or section headings.';return;
  }
  i.status='';dialog.close();render();
 };
}
function searchLink(phrase){
 const link=document.createElement('a');
 link.className='copy-search';link.href='#';
 link.textContent='Search for '+phrase;
 link.title='Copy search text';
 link.setAttribute('aria-label','Copy search text: '+phrase);
 link.onclick=async e=>{
  e.preventDefault();
  try{
   await navigator.clipboard.writeText(phrase);
   const notice=document.createElement('span');
   notice.role='status';notice.textContent=' ✓ Copied';
   link.after(notice);setTimeout(()=>notice.remove(),1400);
  }catch{
   modal('Copy search text','<textarea readonly id="manual"></textarea>');
   $('manual').value=phrase;$('manual').select();
  }
 };
 return link;
}
function locationLinks(meta,passage){
 // Match across Markdown emphasis and automatic email links without rewriting source.
 for(const p of meta.querySelectorAll('p')){
  const match=/\bSearch(?: for\s+|:\s*)([^\n]+)/i.exec(p.textContent);
  if(!match||!match[1].trim())continue;
  const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
  const range=document.createRange();
  let offset=0;
  while(walker.nextNode()){
   const node=walker.currentNode,end=offset+node.length;
   if(match.index>=offset&&match.index<end)range.setStart(node,match.index-offset);
   if(match.index+match[0].length<=end){
    range.setEnd(node,match.index+match[0].length-offset);break;
   }
   offset=end;
  }
  if(range.startContainer.parentElement.closest('a'))continue;
  range.deleteContents();range.insertNode(searchLink(match[1].trim()));
 }
 const walker=document.createTreeWalker(meta,NodeFilter.SHOW_TEXT),nodes=[];
 while(walker.nextNode()){
  if(!walker.currentNode.parentElement.closest('a,.formula,pre'))nodes.push(walker.currentNode);
 }
 for(const node of nodes){
  for(const m of [...node.data.matchAll(/[\p{L}\p{N}_./-]+\.(?:tex|bib|bst|cls|sty|eps|pdf|csv)\b/giu)].reverse()){
   const link=document.createElement('a');
   link.className='source-file';link.textContent=m[0];
   if(doc.project){
    link.href=doc.project;link.target='_blank';link.rel='noopener noreferrer';
    link.title='Open project in Overleaf';
   }else{
    link.href='#';link.title='Link this checklist to Overleaf';
    link.onclick=e=>{e.preventDefault();configureProject()};
   }
   const target=node.splitText(m.index);target.splitText(m[0].length);target.replaceWith(link);
  }
 }
 if(passage&&!meta.querySelector('.copy-search')){
  const phrase=passage.textContent.trim().split(/\s+/).slice(0,8).join(' ');
  if(phrase){const p=document.createElement('p');p.append(searchLink(phrase));meta.append(p)}
 }
}
function cardTools(i){
 const compare=document.querySelector('#article .compare');
 const bar=document.createElement('div');bar.className='tools';compare.before(bar);
 function button(name,id,fn){
  const el=document.createElement('button');el.id=id;el.textContent=name;el.onclick=fn;bar.append(el);return el;
 }
 if(!i.commentOnly)locationLinks(document.querySelector('#article .meta'),i.kind==='revision'?compare.querySelector('.passage'):null);
 if(i.kind!=='revision')bar.remove();
 $('accept').hidden=!['task','revision'].includes(i.kind);
 $('reject').hidden=i.kind!=='revision';
 $('accept').textContent=i.kind==='task'?'✓ Done':'✓ Accept';
 if(i.kind==='revision'){
  const diff=button('Redlines','redlines',()=>{doc.clean=!doc.clean;render()});
  diff.setAttribute('aria-pressed',!doc.clean);
  if(!doc.clean&&!highlightChanges(...compare.querySelectorAll('.passage')))diff.textContent='Text too long for redlines';
  button('Edit wording','editWording',()=>editWording(i));
 }else if(i.kind==='decision'){
  compare.className='choices';compare.replaceChildren();
  i.options.forEach((label,n)=>{
   const el=document.createElement('button');el.textContent=(n+1)+' · '+label;
   el.setAttribute('aria-pressed',i.choice===label);
   el.onclick=()=>{i.choice=i.choice===label?'':label;i.status=i.choice?'Decided':'';
    for(const b of compare.children)b.setAttribute('aria-pressed',b===el&&!!i.choice);update()};
   compare.append(el);
  });
 }else compare.remove();
}
