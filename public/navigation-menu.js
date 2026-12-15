'use strict';
(()=>{
 const get=id=>document.getElementById(id),mobile=matchMedia('(max-width:720px)'),menu=get('side-menu'),choice=get('book-choice'),phoneChoice=get('mobile-book-choice'),ar=n=>Number(n).toLocaleString('ar-u-nu-arab');
 let mode='reading',recordings=[],summaries=[],recordingIndex=0,summaryIndex=-1;
 function populate(select,items,index,placeholder){
  const fragment=document.createDocumentFragment();
  if(placeholder){const option=new Option(placeholder,'');option.disabled=true;fragment.append(option);}
  items.forEach((item,i)=>fragment.append(new Option(item.label,String(i))));select.replaceChildren(fragment);select.value=index<0?'':String(index);
 }
 function go(items,index){if(items[index])location.hash=items[index].hash;}
 function sync(){
  phoneChoice.value=choice.value;
  for(const name of ['reading','listening','ideas']){
   const original=get(name+'-nav-link'),target=get('mobile-'+name+'-link');const href=original.getAttribute('href');if(href)target.setAttribute('href',href);else target.removeAttribute('href');
   if(original.getAttribute('aria-disabled')==='true'){target.setAttribute('aria-disabled','true');target.setAttribute('tabindex','-1');target.title=original.title;}else {target.removeAttribute('aria-disabled');target.removeAttribute('tabindex');target.removeAttribute('title');}
   if(original.getAttribute('aria-current')==='page'){target.setAttribute('aria-current','page');mode=name;}else target.removeAttribute('aria-current');
  }
  const studySpaces={sira:'al-mukhtasar',zad:'zad-el-maad'},space=studySpaces[choice.value];
  for(const id of ['study-nav-link','mobile-study-link']){
   const link=get(id);link.hidden=!space&&choice.value!=='shamael';
   const href=space?'study.html?book='+choice.value:choice.value==='shamael'?get('ideas-nav-link').getAttribute('href'):null;
   const active=choice.value==='shamael'&&get('ideas-nav-link').getAttribute('aria-current')==='page';
   if(active&&link.getAttribute('aria-current')!=='page')link.setAttribute('aria-current','page');else if(!active&&link.hasAttribute('aria-current'))link.removeAttribute('aria-current');
   if(href&&link.getAttribute('href')!==href)link.setAttribute('href',href);else if(!href&&link.hasAttribute('href'))link.removeAttribute('href');
  }
  get('mobile-ideas-link').hidden=true;
  get('mobile-listening-link').hidden=get('listening-nav-link').hidden;
  const visibleActions=[...document.querySelectorAll('.mobile-bottom-nav>a')].filter(link=>!link.hidden).length;
  get('mobile-reading-link').parentElement.style.setProperty('--navigation-count',String(visibleActions));
  const zad=choice.value==='zad';
  get('recording-pagination').hidden=mode!=='listening';get('summary-pagination').hidden=mode!=='ideas';
  if(mode==='listening'){
   const tracks=zad?zadRecordings:bookRecordings,audio=get(zad?'zad-audio':'book-audio');
   recordings=tracks.map(track=>({hash:(zad?'#zad-listen-':'#listen-')+track.id,label:track.title}));
   recordingIndex=tracks.findIndex(track=>track.file===(audio.getAttribute('data-source-file')||audio.getAttribute('src')));if(recordingIndex<0)recordingIndex=0;
   populate(get('recording-choice'),recordings,recordingIndex);
   get('recording-position').textContent=ar(recordingIndex+1)+' / '+ar(recordings.length);
   get('recording-previous').disabled=recordingIndex===0;get('recording-next').disabled=recordingIndex===recordings.length-1;
  }
  if(mode==='ideas'){
   summaries=choice.value==='shamael'?shamaelIdeas.map(item=>({hash:'#shamael-event-'+item.id,label:item.title})):zad?zadIdeas.map(item=>({hash:'#zad-event-'+item.id,label:item.title})):ideas.map(item=>({hash:ideaHash(item),label:item.title}));
   const hash=choice.value==='shamael'?'#shamael-event-'+currentShamaelIdea:zad?'#zad-event-'+currentZadIdea:ideaHash(ideas[currentIdea-1]);
   summaryIndex=get('idea-detail').hidden?-1:summaries.findIndex(item=>item.hash===hash);
   populate(get('summary-choice'),summaries,summaryIndex,summaryIndex<0?'اختر ملخصًا':null);
   get('summary-position').textContent=summaryIndex<0?ar(summaries.length)+' ملخصًا':ar(summaryIndex+1)+' / '+ar(summaries.length);
   get('summary-previous').disabled=summaryIndex<=0;get('summary-next').disabled=summaryIndex===summaries.length-1;
  }
 }
 for(const [prefix,items,index] of [['recording',()=>recordings,()=>recordingIndex],['summary',()=>summaries,()=>summaryIndex]]){
  get(prefix+'-choice').addEventListener('change',event=>go(items(),Number(event.target.value)));
  get(prefix+'-previous').addEventListener('click',()=>go(items(),index()-1));
  get(prefix+'-next').addEventListener('click',()=>go(items(),index()+1));
 }
 phoneChoice.addEventListener('change',()=>{choice.value=phoneChoice.value;choice.dispatchEvent(new Event('change',{bubbles:true}));});
 function layout(){menu.hidden=mobile.matches;sync();}
 new MutationObserver(sync).observe(menu,{childList:true,subtree:true,attributes:true,attributeFilter:['href','aria-current','class']});
 const audioObserver=new MutationObserver(sync);for(const id of ['zad-audio','book-audio'])audioObserver.observe(get(id),{attributes:true,attributeFilter:['src','data-source-file']});
 window.addEventListener('hashchange',sync);mobile.addEventListener('change',layout);layout();
})();
