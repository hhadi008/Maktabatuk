'use strict';
(()=>{
 const reader=window.shelfReader;if(!reader||reader.book.id!=='hisham')return;
 const get=id=>document.getElementById(id),ar=n=>Number(n).toLocaleString('ar-u-nu-arab');
 const menu=get('reader-menu'),tabs=get('shelf-search-tabs'),panel=get('shelf-search-panel'),input=get('shelf-search-query'),status=get('shelf-search-status'),results=get('shelf-search-results'),overlay=get('shelf-search-overlay');
 let active=false,worker=null,requestId=0,query='',ignore=true,limit=40,rows=[],selected=-1,busy=false,available=false,paintId=0;
 const boxGroups=new Map();
 function switchTab(search){active=search&&available;menu.classList.toggle('shelf-searching',active);panel.hidden=!active;get('shelf-pages-tab').setAttribute('aria-pressed',String(!active));get('shelf-search-tab').setAttribute('aria-pressed',String(active));if(!active)reader.refreshPages();}
 function controls(){get('shelf-search-submit').disabled=busy;get('shelf-result-previous').disabled=busy||selected<=0;get('shelf-result-next').disabled=busy||!rows.length||selected>=rows.length-1;}
 function textSnippet(row){const fragment=document.createDocumentFragment();if(row.leading)fragment.append(document.createTextNode('…'));fragment.append(document.createTextNode(row.text.slice(0,row.start)));const mark=document.createElement('mark');mark.textContent=row.text.slice(row.start,row.end);fragment.append(mark,document.createTextNode(row.text.slice(row.end)));if(row.trailing)fragment.append(document.createTextNode('…'));return fragment;}
 function renderResults(){
  const fragment=document.createDocumentFragment();rows.forEach((row,index)=>{
   const button=document.createElement('button');button.type='button';button.className='shelf-search-result';button.dataset.index=index;
   button.setAttribute('aria-label','فتح الصفحة '+ar(row.page)+' · '+ar(row.count)+' مواضع');if(index===selected)button.setAttribute('aria-current','true');
   const title=document.createElement('span');title.className='shelf-search-result-title';title.textContent='الصفحة '+ar(row.page);
   const snippet=document.createElement('span');snippet.className='shelf-search-snippet';snippet.append(textSnippet(row));button.append(title,snippet);fragment.append(button);
  });results.replaceChildren(fragment);controls();
 }
 async function highlight(){
  const token=++paintId;overlay.replaceChildren();if(!available||!query)return;
  const current=reader.current(),row=rows.find(r=>r.page===current.page);if(!row)return;
  try{
   if(!boxGroups.has(row.group))boxGroups.set(row.group,fetch('search/hisham-1/boxes/'+row.group+'.json?v=70-10').then(r=>{if(!r.ok)throw Error('boxes');return r.json();}).catch(error=>{boxGroups.delete(row.group);throw error;}));
   const data=await boxGroups.get(row.group);if(token!==paintId||!available||reader.current().page!==current.page)return;
   const fragment=document.createDocumentFragment();for(const [start,length,x,y,width,height] of data[String(current.page)]||[]){
    if(!row.spans.some(([from,to])=>start<to&&start+length>from))continue;
    const mark=document.createElement('span');mark.className='shelf-search-hit';mark.style.left=(x*100)+'%';mark.style.top=(y*100)+'%';mark.style.width=(width*100)+'%';mark.style.height=(height*100)+'%';fragment.append(mark);
   }overlay.replaceChildren(fragment);
  }catch{status.textContent='فُتحت الصفحة، وتعذر إبراز الكلمة. يمكنك إعادة المحاولة.';}
 }
 function openResult(index){if(!available||busy||!rows[index])return;selected=index;renderResults();reader.openPage(rows[index].page);}
 function ensureWorker(){
  if(worker)return worker;
  worker=new Worker('shelf-search-worker.js?v=70-10');
  worker.onmessage=event=>{const data=event.data;if(data.id!==requestId)return;
   if(data.type==='loading'){status.textContent='جارٍ البحث في المجلد الأول…';return;}
   busy=false;controls();
   if(data.type==='error'||data.error){status.textContent=data.message||data.error;return;}
   rows=data.results||[];selected=-1;get('shelf-search-more').hidden=!data.more;
   status.textContent=data.total?ar(data.total)+' موضعًا في '+ar(data.pageCount)+' صفحة':'لم يُعثر على نتائج. جرّب كلمة أخرى أو تجاهل التشكيل.';
   renderResults();highlight();
  };
  worker.onerror=()=>{busy=false;worker.terminate();worker=null;controls();status.textContent='تعذر بدء البحث. أعد المحاولة.';};return worker;
 }
 function search(more=false){
  if(!available)return;const next=input.value.trim();
  if(next.replace(/[\u064b-\u065f\u0670\s]/g,'').length<2){status.textContent='اكتب حرفين على الأقل للبحث.';input.focus();return;}
  if(!more){query=next;ignore=get('shelf-search-ignore').checked;limit=40;rows=[];selected=-1;paintId++;renderResults();overlay.replaceChildren();get('shelf-search-more').hidden=true;}
  busy=true;controls();status.textContent='جارٍ تحميل فهرس المجلد الأول والبحث فيه…';
  try{ensureWorker().postMessage({id:++requestId,query,ignore,limit});}catch{busy=false;controls();status.textContent='تعذر بدء البحث. أعد المحاولة.';}
 }
 get('shelf-search-form').onsubmit=event=>{event.preventDefault();search();};
 get('shelf-search-more').onclick=()=>{limit+=40;search(true);};
 get('shelf-pages-tab').onclick=()=>switchTab(false);get('shelf-search-tab').onclick=()=>{switchTab(true);input.focus();};
 get('shelf-search-open').onclick=()=>{reader.openMenu();switchTab(true);input.focus();};
 results.onclick=event=>{const button=event.target.closest('button[data-index]');if(button)openResult(Number(button.dataset.index));};
 get('shelf-result-previous').onclick=()=>openResult(selected-1);get('shelf-result-next').onclick=()=>openResult(selected+1);
 function sync(){available=reader.current().volume===1;tabs.hidden=!available;get('shelf-search-open').hidden=!available;if(!available)switchTab(false);highlight();}
 window.addEventListener('shelf:page',sync);sync();controls();
 const initial=new URLSearchParams(location.search).get('search');if(initial&&available){input.value=initial;reader.openMenu();switchTab(true);search();}
})();
