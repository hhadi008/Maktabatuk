'use strict';
(()=>{
 const reader=window.shelfReader,controller=window.shelfAudioController,chapters=window.shelfChapterNavigation;
 // Listening page for the shelf books with recorded wirds (بدريون, زاد المعاد المجلد الثاني).
 const bookId=reader?.book.id;
 if(!['badriyun','zad2'].includes(bookId)||!controller?.tracks?.length||!chapters)return;
 const get=id=>document.getElementById(id),box=get('chapter-audio'),audio=get('chapter-audio-player'),area=document.querySelector('.reader'),main=get('main');
 if(!box||!audio||!area||!main)return;
 const tracks=controller.tracks,ar=n=>Number(n).toLocaleString('ar-u-nu-arab');let mode=false;
 const sectionFor=track=>chapters.sections.find(section=>section.id===track?.sectionId);
 const rangeFor=section=>Number.isFinite(section?.startPrintedPage)&&Number.isFinite(section?.endPrintedPage)?'من الصفحة '+ar(section.startPrintedPage)+' إلى الصفحة '+ar(section.endPrintedPage):'';
 const heading=document.createElement('h1');heading.id='badriyun-listening-heading';heading.textContent='الاستماع';heading.hidden=true;
 area.before(heading);
 const title=get('chapter-audio-title'),audioHeading=title.closest('.chapter-audio-heading'),range=document.createElement('p');range.id='badriyun-listening-range';
 if(audioHeading){const copy=document.createElement('div');copy.className='badriyun-audio-heading-copy';title.before(copy);copy.append(title,range);}
 else title.after(range);
 const previous=get('chapter-audio-previous'),next=get('chapter-audio-next'),read=get('chapter-audio-read'),listen=document.querySelector('.chapter-listen'),oldTools=read.parentElement;
 const switcher=document.createElement('nav');switcher.className='badriyun-audio-switcher';switcher.setAttribute('aria-label','التنقل بين التسجيلات الصوتية');switcher.append(previous,next);audio.before(switcher);
 const readingFooter=document.createElement('div');readingFooter.className='badriyun-audio-reading';const progress=document.createElement('p');progress.textContent='يُحفظ موضع التوقف على هذا الجهاز، ويمكن متابعة القراءة أثناء الاستماع.';readingFooter.append(read,progress);box.querySelector('.chapter-audio-content').append(readingFooter);if(!oldTools.children.length)oldTools.remove();
 const panels=document.createElement('div');panels.id='badriyun-recording-navigation';panels.hidden=true;
 panels.innerHTML='<section class="badriyun-listening-panel"><label for="badriyun-recording-choice">التنقل بين التسجيلات</label><div class="badriyun-recording-choice-row"><select id="badriyun-recording-choice" aria-label="التنقل بين التسجيلات"></select><output id="badriyun-recording-counter" aria-live="polite"></output></div><nav class="badriyun-recording-pagination" aria-label="التنقل بين التسجيلات"><button type="button" id="badriyun-recording-previous">السابق</button><button type="button" id="badriyun-recording-next">التالي</button></nav></section>';
 box.after(panels);
 const choice=get('badriyun-recording-choice'),counter=get('badriyun-recording-counter'),pagePrevious=get('badriyun-recording-previous'),pageNext=get('badriyun-recording-next');
 const menu=document.createElement('nav');menu.id='badriyun-listening-menu';menu.hidden=true;menu.setAttribute('aria-label','التسجيلات الصوتية المتاحة');
 const menuItems=new Map();
 // Each recording has its own short address, /#badriyun-listen-N or /#zad2-listen-N, like /#zad-listen-N for tome 1.
 // The home page sends it here (shelf?book=ID#listen-N); the address bar then shows the short form again.
 // The site root and shelf share one folder, so relative media paths resolve the same at either address.
 const prefix='#'+bookId+'-listen',hashFor=track=>prefix+'-'+track.id,listenUrl=track=>new URL('./'+(track?hashFor(track):prefix),location.href).href;
 const readingUrl=()=>new URL('shelf?book='+bookId+'#page-'+reader.current().page,location.href).href;
 const trackFromHash=()=>{const m=location.hash.replace(prefix,'#listen').match(/^#listen-(\d+)$/);return m?tracks.find(track=>track.id===Number(m[1]))||null:null;};
 const listenRequested=()=>/^#listen(?:-\d+)?$/.test(location.hash.replace(prefix,'#listen'))||new URLSearchParams(location.search).get('listen')==='1';
 function writeUrl(href,push){if(href!==location.href)history[push?'pushState':'replaceState'](null,'',href);}
 for(const track of tracks){
  const option=document.createElement('option');option.value=String(track.id);option.textContent=track.title;choice.append(option);
  const link=document.createElement('a');link.href=hashFor(track);link.textContent=track.title;menu.append(link);menuItems.set(track,link);
 }
 get('reader-page-list').before(menu);
 function fallbackTrack(){
  let saved=null;try{saved=localStorage.getItem('maktabatuk.shelf-audio.'+bookId+'.selected');}catch{}
  return tracks.find(track=>String(track.id)===saved)||tracks.find(track=>track.sectionId===chapters.sections[chapters.currentIndex()]?.id)||tracks[0];
 }
 function setMode(value,updateUrl=true,initial=false){
  mode=!!value;document.body.classList.toggle('badriyun-listening-mode',mode);heading.hidden=!mode;panels.hidden=!mode;menu.hidden=!mode;
  document.title=(mode?'الاستماع | ':'')+reader.book.title+' | مكتبتك';
  if(mode){const wasOpen=box.open;box.open=true;if(wasOpen&&!initial&&!controller.active())controller.choose(fallbackTrack());}
  if(updateUrl){const track=controller.active();writeUrl(mode?listenUrl(track):readingUrl(),true);}
 }
 const originalRead=read.onclick;read.onclick=function(event){setMode(false);if(originalRead)originalRead.call(this,event);};
 if(listen){const originalListen=listen.onclick;listen.textContent='الاستماع';listen.onclick=function(event){setMode(true);if(originalListen)originalListen.call(this,event);};}
 function renderTrack(track){
  const section=sectionFor(track),index=tracks.indexOf(track);if(track){title.textContent=section?.title||track.title;range.textContent=rangeFor(section);read.textContent='قراءة '+(section?.title||'هذا الورد')+' · ص '+ar(section?.startPrintedPage||track.page);choice.value=String(track.id);}
  else range.textContent='';
  const first=index<=0,last=index<0||index>=tracks.length-1;previous.disabled=pagePrevious.disabled=first;next.disabled=pageNext.disabled=last;
  counter.textContent=ar(Math.max(1,index+1))+' / '+ar(tracks.length);
  for(const [item,button] of menuItems){if(item===track)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');}
 }
 const move=delta=>{const track=tracks[tracks.indexOf(controller.active())+delta];if(track)controller.choose(track);};pagePrevious.onclick=()=>move(-1);pageNext.onclick=()=>move(1);choice.onchange=()=>{const track=tracks.find(track=>String(track.id)===choice.value);if(track)controller.choose(track);};
 box.addEventListener('toggle',()=>{if(!mode)return;if(!box.open){box.open=true;return;}if(!controller.active())controller.choose(fallbackTrack());});
 box.querySelector('summary').addEventListener('click',event=>{if(mode)event.preventDefault();});
 window.addEventListener('shelf:audio',event=>{if(event.detail?.book!==bookId)return;const track=event.detail.track;renderTrack(track);if(mode&&track){const current=trackFromHash();writeUrl(listenUrl(track),!!current&&current!==track);}});
 window.addEventListener('shelf:page',()=>{if(listen)listen.disabled=false;if(mode)document.title='الاستماع | '+reader.book.title+' | مكتبتك';});
 // While the bar shows the short address the page sits at the site root, so a link to another root address (./#zad-page-5, /#badriyun-listen-2…) only changes the hash here: load that address for real.
 const shelfPath=location.pathname;
 function route(){if(location.pathname!==shelfPath&&!location.hash.startsWith(prefix)){location.reload();return;}const listening=listenRequested();if(listening!==mode)setMode(listening,false);const track=trackFromHash();if(listening&&track)controller.choose(track);}
 window.addEventListener('popstate',route);window.addEventListener('hashchange',route);
 document.body.classList.add('badriyun-listening-ready');if(listen)listen.disabled=false;renderTrack(controller.active());setMode(listenRequested(),false,true);
 if(mode&&controller.active())writeUrl(listenUrl(controller.active()),false);
})();
