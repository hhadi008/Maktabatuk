'use strict';
(()=>{
 const get=id=>document.getElementById(id),ar=n=>Number(n).toLocaleString('ar-u-nu-arab');
 const shell=document.createElement('section');shell.id='zad-search-shell';shell.hidden=true;shell.setAttribute('aria-label','البحث في زاد المعاد');
 shell.innerHTML='<div class="zs-tabs"><button type="button" id="zs-pages" aria-pressed="true">الصفحات</button><button type="button" id="zs-search" aria-pressed="false">البحث</button></div><div id="zs-panel" hidden><form id="zs-form" role="search"><label class="visually-hidden" for="zs-query">البحث في المجلد الأول</label><div class="zs-input"><input id="zs-query" type="search" placeholder="ابحث عن كلمة أو عبارة…" maxlength="120" autocomplete="off"><button type="submit" id="zs-submit">بحث</button></div><label class="zs-option"><input id="zs-ignore" type="checkbox" checked>تجاهل التشكيل</label></form><p id="zs-status" role="status" aria-live="polite">البحث في المجلد الأول · ٦٩٤ صفحة</p><div id="zs-results"></div><button type="button" id="zs-more" hidden>عرض المزيد</button><p class="zs-note">بحث تجريبي في النص المستخرج. راجع صورة الصفحة عند الاشتباه في كلمة.</p></div>';
 const desktop=get('side-menu'),pageNav=get('page-nav'),main=get('main'),mobile=matchMedia('(max-width:720px)');
 const overlay=document.createElement('div');overlay.id='zad-search-overlay';overlay.setAttribute('aria-hidden','true');get('page-image-viewport').append(overlay);
 let open=false,worker=null,request=0,lastQuery='',limit=40,results=[],selected=null,paintVersion=0;
 const boxGroups=new Map();
 function isZad(){return get('book-choice').value==='zad';}
 function mount(){const parent=mobile.matches?main:desktop;if(shell.parentElement!==parent){if(mobile.matches)main.insertBefore(shell,main.firstChild);else desktop.insertBefore(shell,pageNav);}sync();}
 function sync(){const enabled=isZad();shell.hidden=!enabled;shell.classList.toggle('zs-open',open);desktop.classList.toggle('zs-searching',enabled&&open&&!mobile.matches);pageNav.hidden=enabled&&open&&!mobile.matches;get('zs-panel').hidden=!open;get('zs-pages').setAttribute('aria-pressed',String(!open));get('zs-search').setAttribute('aria-pressed',String(open));if(!enabled){overlay.replaceChildren();paintVersion++;}}
 function setOpen(value){open=value;sync();if(open)get('zs-query').focus();}
 mount();
 get('zs-pages').onclick=()=>setOpen(false);get('zs-search').onclick=()=>setOpen(true);
 function status(text){get('zs-status').textContent=text;}
 function clearSelection(){selected=null;overlay.replaceChildren();paintVersion++;}
 function renderResults(data){
  results=data.results;clearSelection();const fragment=document.createDocumentFragment();
  results.forEach((result,index)=>{
   const button=document.createElement('button');button.type='button';button.className='zs-result';button.dataset.result=index;button.setAttribute('aria-label','فتح نتيجة البحث في الصفحة '+ar(result.page));
   const meta=document.createElement('span');meta.className='zs-result-meta';meta.textContent='الصفحة '+ar(result.page)+(result.count>1?' · المواضع: '+ar(result.count):'');
   const excerpt=document.createElement('span');excerpt.className='zs-excerpt';excerpt.append(document.createTextNode((result.leading?'… ':'')+result.text.slice(0,result.start)));const mark=document.createElement('mark');mark.textContent=result.text.slice(result.start,result.end);excerpt.append(mark,document.createTextNode(result.text.slice(result.end)+(result.trailing?' …':'')));button.append(meta,excerpt);button.onclick=()=>openResult(index);fragment.append(button);
  });
  get('zs-results').replaceChildren(fragment);get('zs-more').hidden=!data.more;
  status(data.pageCount?'المواضع: '+ar(data.total)+' · الصفحات: '+ar(data.pageCount)+(data.more?' · المعروض: '+ar(results.length):''):'لم يُعثر على نتائج لهذا البحث.');
 }
 function getWorker(){
  if(worker)return worker;worker=new Worker('zad-search-worker.js?v=70-5');
  worker.onmessage=event=>{const data=event.data;if(data.id!==request)return;if(data.type==='loading'){status('جارٍ تحميل الفهرس والبحث…');return;}get('zs-submit').disabled=false;if(data.type==='error'||data.error){status(data.message||data.error);get('zs-more').hidden=true;return;}renderResults(data);};
  worker.onerror=()=>{get('zs-submit').disabled=false;status('تعذر تشغيل البحث. أعد المحاولة أو حدّث الصفحة.');worker.terminate();worker=null;};return worker;
 }
 function runSearch(more=false){
  const query=get('zs-query').value.trim();if(query.length<2){status('اكتب حرفين على الأقل للبحث.');return;}
  if(!more)limit=40;lastQuery=query;clearSelection();get('zs-results').replaceChildren();get('zs-more').hidden=true;get('zs-submit').disabled=true;status('جارٍ البحث…');
  try{getWorker().postMessage({id:++request,query,ignore:get('zs-ignore').checked,limit});}catch{get('zs-submit').disabled=false;status('البحث غير متاح في هذا المتصفح.');}
 }
 get('zs-form').onsubmit=event=>{event.preventDefault();runSearch();};get('zs-more').onclick=()=>{limit+=40;runSearch(true);};get('zs-ignore').onchange=()=>{if(lastQuery)runSearch();};
 async function paint(){
  const revision=++paintVersion;overlay.replaceChildren();const match=location.hash.match(/^#zad-page-(\d+)$/);if(!isZad()||!selected||!match||Number(match[1])!==selected.page)return;
  const result=selected;
  try{
   if(!boxGroups.has(result.group)){const response=await fetch('search/zad/boxes/'+result.group+'.json?v=70-5');if(!response.ok)throw new Error('boxes');boxGroups.set(result.group,await response.json());}
   if(revision!==paintVersion)return;
   for(const [start,length,x,y,width,height] of boxGroups.get(result.group)[String(result.page)]||[]){
    if(!result.spans.some(([from,to])=>start<to&&start+length>from))continue;
    const mark=document.createElement('span');mark.className='zs-page-mark';mark.style.left=Math.max(0,x-.012)*100+'%';mark.style.top=Math.max(0,y-.004)*100+'%';mark.style.width=Math.min(1-x,width+.024)*100+'%';mark.style.height=(height+.008)*100+'%';overlay.append(mark);
   }
  }catch{if(revision===paintVersion)status('فُتحت الصفحة، وتعذر تحميل تمييز موضع الكلمة.');}
 }
 function openResult(index){
  selected=results[index];if(!selected)return;get('zs-results').querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  const hash='#zad-page-'+selected.page;if(location.hash!==hash)location.hash=hash;else paint();
  if(mobile.matches){setOpen(false);get('page-image-viewport').scrollIntoView({block:'start'});}
 }
 window.addEventListener('hashchange',()=>{sync();paint();});get('page-image').addEventListener('load',paint);mobile.addEventListener('change',mount);get('book-choice').addEventListener('change',()=>setTimeout(sync,0));
 const initialQuery=new URLSearchParams(location.search).get('zad-search');if(isZad()&&initialQuery&&initialQuery.trim().length>=2){get('zs-query').value=initialQuery.slice(0,120);setOpen(true);runSearch();}
})();
