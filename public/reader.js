'use strict';
// The reader of every book: reading, listening, search, and the end of a wird.
// index.html, shelf.html, waraqat.html, iksir.html and nukhbah.html all load it: each address keeps the meaning it always had.
(()=>{
 const {ar,icon,escape,cover,pageImage,started,saved,workOf,minutes}=window.maktabatukHome,log=window.maktabatukReadingLog,{get,coverageNote}=window.maktabatukBooks;
 const $=id=>document.getElementById(id),root=$('reader');
 const store=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
 const RATES=[.25,.5,.75,1,1.25,1.5,1.75,2],ZOOMS=[100,125,150,175,200,225,250];
 const wide=matchMedia('(min-width:1200px)');
 const NIGHT='maktabatuk.night',ZOOM='maktabatuk.zoom';

 // --- Addresses ---
 // What the address asks for: {key, mode, page, track}. Page and track are null when it does not say.
 function readAddress(){
  const path=location.pathname.split('/').pop().replace(/\.html$/,''),params=new URLSearchParams(location.search),hash=location.hash;
  const number=pattern=>{const match=hash.match(pattern);return match&&match[1]!==undefined?Number(match[1]):null;};
  const listening=/^#listen(-\d+)?$/.test(hash)||params.get('listen')==='1';
  const ask=(key,mode,page,track)=>({key,mode,page:page??null,track:track??null});
  if(['waraqat','iksir','nukhbah'].includes(path))return ask(path,listening?'listen':'read',number(/^#page-(\d+)$/),number(/^#listen-(\d+)$/));
  if(path==='shelf'){
   const id=params.get('book'),page=number(/^#page-(\d+)$/);
   let volume=params.get('volume');
   if(id==='hisham'){
    // Old addresses of سيرة ابن هشام count the pages differently: shelf-progress.js knows how.
    const volumes=[1,2,3,4,5].map(n=>({id:n,...get(n===5?'hisham-index':'hisham-'+n).data}));
    const asked=volume?{}:latest(volumes.map(item=>volumeKey(id,item.id)));
    const found=page?window.shelfProgress.resolve({layoutVersion:3,excludedSourcePages:[1],volumes},{},volume,page,()=>({}),params.get('layout')):{volume:Number(volume)||asked||1,page:null};
    return ask(volumeKey(id,found.volume),'read',found.page);
   }
   const volumes={rawd:2,maqayis:6,ayn:8,nihaya:5}[id];
   if(volumes&&!(volume>=1&&volume<=volumes))volume=latest(Array.from({length:volumes},(_,index)=>id+'-'+(index+1)))||1;
   return ask(volumes?volumeKey(id,volume):id,listening?'listen':'read',page,number(/^#listen-(\d+)$/));
  }
  const listen=hash.match(/^#(?:(zad2|zad|badriyun)-)?listen(?:-(\d+))?$/);
  if(listen)return ask(listen[1]||'sira','listen',null,listen[2]===undefined?null:Number(listen[2]));
  const page=hash.match(/^#(book|zad|shamael)-page-(\d+)$/);
  if(page)return ask(page[1]==='book'?'sira':page[1],'read',Number(page[2]));
  if(hash.startsWith('#zad'))return ask('zad','read');
  if(hash.startsWith('#shamael'))return ask('shamael','read');
  // The first version of the app numbered the pages, then the parts, of المختصر من صحيح السيرة.
  const old=number(/^#page-(\d+)$/),part=number(/^#course-(\d+)$/),{parts}=get('sira').data;
  if(old)return ask('sira','read',parts.flatMap(([,first,count])=>Array.from({length:count},(_,index)=>first+index))[(old>=300&&old<=326?old+23:old<300?old:1)-1]);
  if(part)return ask('sira','read',parts.find(([n])=>n===part)?.[1]);
  return ask('sira','read');
 }
 const volumeKey=(id,volume)=>id==='hisham'&&Number(volume)===5?'hisham-index':id+'-'+volume;
 function latest(keys){
  const found=started().find(book=>keys.includes(book.key));
  return found?keys.indexOf(found.key)+1:null;
 }

 // --- The page ---
 root.innerHTML='<div class="reading"><header class="reader-bar"><a class="icon-button" data-back>'+icon('back')+'</a><button type="button" class="reader-title" data-open="contents"><h1 data-title></h1><span data-subtitle></span></button>'+
   '<button type="button" class="icon-button" id="night" aria-label="الوضع الليلي">'+icon('moon')+'</button><button type="button" class="icon-button" data-open="search" aria-label="البحث في الكتاب">'+icon('search')+'</button><button type="button" class="icon-button" data-open="more" aria-label="المزيد">'+icon('more')+'</button></header>'+
   '<div id="results" class="result-bar" hidden><button type="button" class="icon-button" id="result-previous" aria-label="النتيجة السابقة">'+icon('back')+'</button><button type="button" class="result-position" data-open="search"></button><button type="button" class="icon-button" id="result-next" aria-label="النتيجة التالية">'+icon('next')+'</button><button type="button" class="icon-button" id="result-close" aria-label="إنهاء البحث">'+icon('close')+'</button></div>'+
   '<main id="main" class="page-area" tabindex="0" aria-label="صفحة الكتاب"><div id="pages" class="pages"></div><div id="glossary"></div></main>'+
   '<div class="dock"><div class="turner"><button type="button" class="icon-button" id="previous" aria-label="الصفحة السابقة">'+icon('back')+'</button><button type="button" class="position" data-open="contents" id="position" aria-live="polite"></button><button type="button" class="icon-button" id="next" aria-label="الصفحة التالية">'+icon('next')+'</button></div><div class="bar" aria-hidden="true"><i id="page-progress"></i></div>'+
   '<div class="actions"><button type="button" class="button" id="dock-listen"></button><button type="button" class="button primary" id="finish"></button></div><p id="dock-status" class="status" role="status"></p></div></div>'+
  '<div class="listening"><header class="reader-bar"><a class="icon-button" data-back>'+icon('back')+'</a><button type="button" class="icon-button" data-open="contents" aria-label="قائمة التسجيلات">'+icon('list')+'</button></header>'+
   '<div class="player"><div class="player-cover" id="player-cover"></div><h1 data-title></h1><p id="player-range"></p><p id="player-note" class="note"></p>'+
   '<input type="range" id="seek" min="0" max="1000" value="0" step="1" aria-label="موضع الاستماع"><div class="times"><span id="time-now"></span><span id="time-left"></span></div>'+
   '<div class="transport"><button type="button" class="icon-button" id="track-previous" aria-label="التسجيل السابق">'+icon('forward').replace('class="icon"','class="icon mirrored"')+'</button><button type="button" class="skip-time" data-skip="-10" aria-label="رجوع ١٠ ثوانٍ"><bdi dir="ltr">−١٠</bdi></button><button type="button" id="play"></button><button type="button" class="skip-time" data-skip="10" aria-label="تقدّم ١٠ ثوانٍ"><bdi dir="ltr">+١٠</bdi></button><button type="button" class="icon-button" id="track-next" aria-label="التسجيل التالي">'+icon('forward')+'</button></div>'+
   '<p id="player-status" class="status" role="status"></p><div class="actions"><label class="button speed"><span class="visually-hidden">السرعة</span><select id="speed">'+RATES.map(rate=>'<option value="'+rate+'">'+ar(rate)+'×</option>').join('')+'</select></label><button type="button" class="button" id="open-book">'+icon('read')+'فتح الكتاب</button><a class="button" id="player-study" target="_blank" rel="noopener noreferrer">'+icon('study')+'مدارسة</a></div></div></div>'+
  '<div class="finished" id="finished"></div>'+
  '<aside class="side" aria-label="محتويات الكتاب"><div class="side-head"></div><nav class="side-list" id="side-list"></nav></aside>'+
  '<dialog class="sheet" id="contents" aria-labelledby="contents-title"></dialog><dialog class="sheet" id="more" aria-labelledby="more-title"></dialog><dialog class="sheet" id="search" aria-labelledby="search-title"></dialog><audio id="audio" preload="none"></audio>';
 const audio=$('audio'),all=selector=>root.querySelectorAll(selector);
 let book=null,mode='read',page=1,section=null,zoom=ZOOMS.includes(saved(ZOOM))?saved(ZOOM):100;

 const clamp=number=>Math.max(book.first,Math.min(book.last,Math.trunc(number)||book.first));
 // Two pages side by side on wide screens, as in the open book: the odd printed numbers are on the right.
 const isRight=number=>Math.abs(book.printed(number))%2===1;
 function shownPages(){
  if(!wide.matches)return [page];
  const right=isRight(page)?page:page-1;
  return [right,right+1].filter(number=>number>=book.first&&number<=book.last);
 }
 function chooseBook(next){
  if(book===next)return;
  if(book)stop();
  book=next;section=null;endSearch();
  document.body.dataset.book=book.key;
  for(const link of all('[data-back]')){link.href='book?id='+workOf(book.cover);link.setAttribute('aria-label','رجوع إلى '+book.title);}
  root.querySelector('.side-head').innerHTML='<a class="icon-button" href="book?id='+workOf(book.cover)+'" aria-label="رجوع إلى '+escape(book.title)+'">'+icon('back')+'</a>'+cover(book.cover,book.title)+'<div><h2>'+escape(book.title)+'</h2>'+(book.edition?'<p>'+escape(book.edition)+'</p>':'')+'</div>';
  listed='';renderSide();
  root.classList.toggle('has-side',!!$('side-list').innerHTML);
  $('player-cover').innerHTML=cover(book.cover,book.title);
  if(book.key==='zad')loadGlossary();
 }
 const bookName=()=>book.title+(book.edition?'، '+book.edition:'');

 function pageMarkup(number){return pageImage(book.key,number,bookName()+'، '+book.pageName(number)).replace('class="page"','class="page" data-page="'+number+'"');}
 function renderPages(){
  const shown=shownPages();
  $('pages').innerHTML=shown.map(pageMarkup).join('');$('pages').classList.toggle('spread',shown.length===2);
  const area=$('main');area.scrollTop=0;
  for(const element of $('pages').children){
   const image=element.querySelector('img');element.classList.add('loading');
   const shownNow=()=>element.classList.remove('loading');
   if(image.complete&&image.naturalWidth)shownNow();
   image.addEventListener('load',shownNow);
   image.addEventListener('error',()=>{element.classList.remove('loading');element.classList.add('failed');element.innerHTML='<span class="page-error" role="alert"><span>تعذر تحميل الصفحة. تحقق من الاتصال ثم أعد المحاولة.</span><button type="button" class="button" data-retry>إعادة المحاولة</button></span>';});
   // Keeps the shape of the page while it loads, and gives it to the layout.
   const crop=window.maktabatukPageImages(book.key,Number(element.dataset.page))?.crop;
   $('pages').style.setProperty('--ratio',crop?crop.width/crop.height:.707);
  }
  applyZoom();highlight();
  const following=shown.at(-1)+1,next=following<=book.last&&window.maktabatukPageImages(book.key,following);
  if(next)new Image().src=next.src;
  window.dispatchEvent(new CustomEvent('reader:pages',{detail:{book:book.key,pages:[...$('pages').children]}}));
 }
 function applyZoom(){
  $('pages').style.setProperty('--zoom',zoom/100);$('main').classList.toggle('zoomed',zoom>100);
  const area=$('main');area.scrollLeft=(area.clientWidth-area.scrollWidth)/2;
 }
 function sectionFor(number){return section&&number>=section.start&&number<=section.end?section:book.sectionAt(number);}
 function renderReading(){
  section=sectionFor(page);
  const title=section?.title||book.title,shown=shownPages(),last=shown.at(-1);
  for(const element of root.querySelectorAll('.reading [data-title]'))element.textContent=title;
  root.querySelector('.reading [data-subtitle]').textContent=section?bookName():book.edition||book.author;
  // A wird is a daily portion: its last page is the goal. Elsewhere, the end is the end of the book.
  const from=book.wirds?section.start:book.first,to=book.wirds&&section.kind==='wird'?section.end:book.last;
  $('position').innerHTML='<strong>'+(shown.length===2?'ص '+ar(book.printed(shown[0]))+' و'+ar(book.printed(last)):book.short(page))+'</strong> من '+ar(book.wirds&&section.kind==='wird'?section.to:book.printed(to));
  $('page-progress').style.width=Math.max(0,Math.min(100,(last-from+1)/(to-from+1)*100))+'%';
  $('previous').disabled=shown[0]<=book.first;$('next').disabled=last>=book.last;
  const finish=$('finish'),wird=book.wirds&&section.kind==='wird';
  finish.textContent=wird?book.unit.done:book.unit?'فهرس '+book.unit.many:'انتقال إلى صفحة';
  finish.classList.toggle('primary',wird);
  document.title=book.pageName(page)+' | '+book.title;
  renderPages();markCurrent();renderPlayer();
  log.page(book.key,page,{total:book.last,...(['waraqat','iksir','nukhbah'].includes(book.key)?{label:book.pageName(page)}:{})});
 }
 function markCurrent(){
  renderSide();
  for(const link of all('[data-section]'))if(book.sections[link.dataset.section]===section)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');
  for(const link of all('[data-track]:first-child'))if(book.tracks[link.dataset.track]===player.track)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');
  const list=$('side-list'),current=list.querySelector('[aria-current]');
  if(current)list.scrollTop=current.offsetTop-list.clientHeight/2;
 }
 // Shows the page (or the recording) and writes its address. Turning pages adds nothing to the browser history.
 function show(nextMode,{push=false,address=true}={}){
  mode=nextMode;document.body.dataset.mode=mode;
  for(const dialog of all('dialog[open]'))dialog.close();
  if(mode==='read')renderReading();else if(mode==='listen')renderListening();
  if(address){
   const href=new URL(mode==='listen'?book.listenHref(player.track):book.readHref(page),location.href).href;
   if(push&&href!==location.href)history.pushState(null,'',href);else history.replaceState(null,'',href);
  }
  document.querySelector('meta[name=theme-color]').content=mode==='read'&&document.body.dataset.night!=='on'?'#dedbd7':'#2a2427';
 }
 function openPage(number,options={}){
  page=clamp(number);if(options.section)section=options.section;
  const push=mode!=='read';show('read',{push});
  const offset=options.section?.offset;
  if(offset){const element=$('pages').querySelector('[data-page="'+page+'"]');if(element)$('main').scrollTop=element.offsetHeight*offset-16;}
 }
 function turn(direction){
  const shown=shownPages(),target=direction>0?shown.at(-1)+1:shown[0]-1;
  if(target<book.first||target>book.last)return;
  // On a spread, stay on its first page: the position is where the reading resumes.
  page=target;if(wide.matches&&direction<0)page=shownPages()[0];
  show('read');
 }

 // --- Contents ---
 let listed='';
 function renderSide(){const markup=contentsList();if(markup!==listed){listed=markup;$('side-list').innerHTML=markup;}}
 function contentsList(){
  // Some chapters of الإكسير have several recordings: while listening, list the recordings instead.
  if(mode==='listen'&&book.tracks.some(track=>!book.sections.some(item=>item.track===track)))return book.tracks.map((track,index)=>'<div class="section-row"><button type="button" data-track="'+index+'"><span class="section-mark">'+ar(index+1)+'</span><span><strong>'+escape(track.title)+'</strong>'+(track.page?'<small>'+book.short(track.page)+'</small>':'')+'</span></button></div>').join('');
  if(book.sections.length)return book.sections.map((item,index)=>{
   const done=item.number&&log.finished(book.key).includes(item.number);
   const mark=done?'<span role="img" aria-label="مكتمل">'+icon('check')+'</span>':item.number?ar(item.number):'';
   return '<div class="section-row"><button type="button" data-section="'+index+'"><span class="section-mark">'+mark+'</span><span><strong>'+escape(item.title)+'</strong><small>'+range(item)+'</small></span></button>'+(item.track?'<button type="button" class="icon-button" data-track="'+book.tracks.indexOf(item.track)+'" aria-label="استماع '+escape(item.title)+'">'+icon('listen')+'</button>':'')+'</div>';
  }).join('');
  return '';
 }
 const range=item=>book.rangeOf(item);
 function openContents(){
  const dialog=$('contents'),list=contentsList();
  dialog.innerHTML=sheetHead('contents-title',mode==='listen'?'التسجيلات':book.unit?.many||'الصفحات')+(mode==='read'?'<form class="page-form"><label for="page-number">الصفحة</label><input id="page-number" type="text" inputmode="numeric" autocomplete="off" value="'+ar(book.printed(page))+'"><button class="button">انتقال</button></form><p class="note">من '+ar(Math.max(1,book.printed(book.first)))+' إلى '+ar(book.printed(book.last))+'</p>':'')+(list?'<div class="sheet-list">'+list+'</div>':'');
  dialog.showModal();markCurrent();
  const current=dialog.querySelector('[aria-current]');if(current)dialog.scrollTop=current.offsetTop-dialog.clientHeight/2;
  if(!list&&mode==='read')$('page-number').select();
 }
 const sheetHead=(id,title)=>'<div class="sheet-bar"><h2 id="'+id+'">'+escape(title)+'</h2><button type="button" class="icon-button" data-close aria-label="إغلاق">'+icon('close')+'</button></div>';
 const digits=text=>Number(text.trim().replace(/[٠-٩]/g,digit=>'٠١٢٣٤٥٦٧٨٩'.indexOf(digit)).replace(/[۰-۹]/g,digit=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)));
 root.addEventListener('submit',event=>{
  event.preventDefault();
  if(event.target.matches('.page-form')){const number=digits($('page-number').value);if(number>0)openPage(book.pageFromPrinted(number));else $('page-number').select();}
  if(event.target.matches('.search-form'))search();
 });

 // --- More ---
 function openMore(){
  const study=section&&book.studyHref(section),link=(href,name,label)=>href?'<a class="menu-link" href="'+escape(href)+'"'+(href.startsWith('ideas')?'':' target="_blank" rel="noopener noreferrer"')+'>'+icon(name)+label+'</a>':'';
  $('more').innerHTML=sheetHead('more-title',book.title)+'<div class="zoom-row"><span>حجم الصفحة</span><button type="button" class="button" data-zoom="-1" aria-label="تصغير الصفحة">−</button><output id="zoom-value"></output><button type="button" class="button" data-zoom="1" aria-label="تكبير الصفحة">+</button></div>'+
   link(study,'study','مدارسة '+escape(section?.title||''))+link(book.ideasHref,'study','المدارسة')+link(book.pdf,'out',book.data.pages==='archive'?'مصدر الصور':'الكتاب بصيغة PDF')+link(section?.track?.pdf,'out',escape(section?.title||'')+' بصيغة PDF')+link(book.recordingSource,'out','مصدر التسجيلات');
  showZoom();$('more').showModal();
 }
 function showZoom(){$('zoom-value').textContent=ar(zoom)+'٪';for(const button of $('more').querySelectorAll('[data-zoom]'))button.disabled=!ZOOMS[ZOOMS.indexOf(zoom)+Number(button.dataset.zoom)];}
 function setNight(on){
  if(on)document.body.dataset.night='on';else delete document.body.dataset.night;
  $('night').setAttribute('aria-pressed',String(on));store(NIGHT,on);
  document.querySelector('meta[name=theme-color]').content=mode==='read'&&!on?'#dedbd7':'#2a2427';
 }

 // --- Recordings ---
 // One player for both screens: the recording goes on while the pages turn.
 const player={track:null,ready:false,loading:false,wanted:false,time:0,rate:1,lastSave:0};
 const stamp=seconds=>{const total=Math.max(0,Math.floor(seconds)),hours=Math.floor(total/3600),rest=n=>ar(n).padStart(2,'٠');return (hours?ar(hours)+':'+rest(Math.floor(total/60)%60):ar(Math.floor(total/60)))+':'+rest(total%60);};
 const length=()=>player.ready&&Number.isFinite(audio.duration)?audio.duration:player.track?.seconds||0;
 const now=()=>player.ready?audio.currentTime:player.time;
 const source=window.createStudyAudioSource(audio,{
  onLoading:percent=>say('جارٍ تحميل التسجيل'+(percent===null?'…':' '+ar(percent)+'٪')),
  onError:()=>{player.loading=false;player.wanted=false;player.ready=false;say('تعذر تحميل التسجيل. تحقق من الاتصال ثم اضغط للمحاولة من جديد.');renderPlayer();}
 });
 function say(text){$('player-status').textContent=text;$('dock-status').textContent=text;}
 function savePosition(){
  if(!player.track||audio.seeking)return;
  if(player.ready)player.time=audio.ended?0:audio.currentTime;
  store(book.recordingStore(player.track),{time:player.time,rate:player.rate});
 }
 function stop(){savePosition();source.clear();Object.assign(player,{track:null,ready:false,loading:false,wanted:false,time:0});say('');}
 function choose(track){
  if(player.track===track)return;
  stop();
  const kept=saved(book.recordingStore(track))||{};
  Object.assign(player,{track,time:Number.isFinite(kept.time)&&kept.time>0?kept.time:0,rate:RATES.includes(Number(kept.rate))?Number(kept.rate):1});
  store(book.selectedStore,track.id);
 }
 function togglePlay(track=player.track){
  if(!track)return;
  if(track!==player.track)choose(track);
  if(player.loading){player.wanted=!player.wanted;if(!player.wanted){source.clear();player.loading=false;say('');}renderPlayer();return;}
  if(player.ready){if(audio.paused)start();else audio.pause();return;}
  // Files are loaded whole, so that one can move anywhere in them (see audio-source.js).
  player.loading=true;player.wanted=true;log.track(book.key,track.id);source.load(track.file);renderPlayer();
 }
 function start(){audio.play().catch(()=>{say('التسجيل جاهز. اضغط للتشغيل.');renderPlayer();});}
 function applyRate(){audio.defaultPlaybackRate=player.rate;audio.playbackRate=player.rate;}
 function moveTo(time){
  const end=length();time=Math.max(0,end?Math.min(end-1,time):time);
  if(player.ready)audio.currentTime=time;else player.time=time;
  renderTime();if(!player.ready)savePosition();
 }
 audio.addEventListener('loadedmetadata',()=>{
  Object.assign(player,{ready:true,loading:false});applyRate();
  if(player.time>0&&player.time<audio.duration-1)audio.currentTime=player.time;
  say('');renderPlayer();if(player.wanted)start();
 });
 for(const event of ['loadeddata','canplay','playing'])audio.addEventListener(event,applyRate);
 for(const event of ['play','pause'])audio.addEventListener(event,()=>{if(event==='pause')savePosition();else say('');renderPlayer();});
 audio.addEventListener('timeupdate',()=>{renderTime();if(Math.abs(audio.currentTime-player.lastSave)>=5){player.lastSave=audio.currentTime;savePosition();}});
 audio.addEventListener('ended',()=>{savePosition();const part=book.sectionOf(player.track);say(coverageNote(player.track,part)?'انتهى التسجيل المتاح.':part?'اكتمل الاستماع إلى '+part.title+'.':'اكتمل التسجيل.');renderPlayer();});
 audio.addEventListener('error',()=>{if(!audio.getAttribute('src'))return;Object.assign(player,{ready:false,loading:false,wanted:false});say('تعذر تشغيل التسجيل. اضغط للمحاولة من جديد.');renderPlayer();});
 window.addEventListener('pagehide',savePosition);

 function renderTime(){
  const end=length(),time=now(),seek=$('seek');
  if(!seek.matches(':active'))seek.value=end?Math.round(time/end*1000):0;
  seek.style.setProperty('--done',(end?time/end*100:0)+'%');seek.setAttribute('aria-valuetext',stamp(time)+(end?' من '+stamp(end):''));seek.disabled=!end;
  $('time-now').textContent=stamp(time);$('time-left').textContent=end?'بقي '+stamp(end-time):'';
  if(mode==='read')renderDock();
 }
 function renderDock(){
  const track=section?section.track:book.tracks[0],button=$('dock-listen'),same=track&&track===player.track,playing=same&&(!audio.paused||player.loading);
  button.hidden=!track;if(!track)return;
  const label=playing?'إيقاف'+(player.ready?' '+stamp(now()):''):same&&now()>0?'متابعة الاستماع':'استماع'+(track.seconds?' '+minutes(track.seconds):'');
  const markup=icon(playing?'pause':'play')+'<span>'+label+'</span>';if(button.innerHTML!==markup&&button.dataset.markup!==markup){button.innerHTML=markup;button.dataset.markup=markup;}
 }
 function renderPlayer(){
  const playing=!audio.paused||player.loading;
  $('play').innerHTML=icon(playing?'pause':'play');$('play').setAttribute('aria-label',playing?'إيقاف مؤقت':'تشغيل');
  $('play').classList.toggle('busy',player.loading);
  for(const element of all('[data-track]'))element.classList.toggle('playing',playing&&book.tracks[element.dataset.track]===player.track);
  renderTime();
 }
 function renderListening(){
  const {track}=player,part=book.sectionOf(track),index=book.tracks.indexOf(track);
  section=part;
  // Where a recording is a whole wird, the wird gives the title. Some recordings of the first books carry an older number.
  const title=part&&part.track===track?part.title:track.title;
  for(const element of root.querySelectorAll('.listening [data-title]'))element.textContent=title;
  $('player-range').textContent=bookName()+(part&&part.track===track?'، '+book.rangeOf(part):'');
  $('player-note').textContent=coverageNote(track,part);
  $('speed').value=String(player.rate);
  $('track-previous').disabled=index===0;$('track-next').disabled=index===book.tracks.length-1;
  $('track-previous').hidden=$('track-next').hidden=book.tracks.length===1;
  const study=part&&part.track===track?book.studyHref(part):null;$('player-study').hidden=!study;if(study)$('player-study').href=study;
  document.title=title+' | '+book.title;
  log.track(book.key,track.id);markCurrent();renderPlayer();
 }
 function listenTo(track,{play=false}={}){
  const push=mode!=='listen';choose(track);show('listen',{push});if(play&&audio.paused&&!player.loading)togglePlay();
 }

 // --- End of a wird ---
 function openFinished(index,push=true){
  const done=book.sections[index],next=book.sections[index+1]?.kind==='wird'?book.sections[index+1]:null,study=book.studyHref(done);
  const total=book.sections.filter(item=>item.kind==='wird').length;
  if(push){log.finish(book.key,done.number);if(next)log.page(book.key,next.start,{total:book.last});}
  const count=log.finished(book.key).length;
  renderSide();
  $('finished').innerHTML='<div class="finished-head"><a class="icon-button" href="today" aria-label="العودة إلى اليوم">'+icon('close')+'</a>'+cover(book.cover,book.title)+'<h1 tabindex="-1">أتممت '+escape(done.title)+'</h1><p>'+escape(bookName())+'</p><div class="times"><span>'+ar(count)+' من '+ar(total)+' وردًا</span><span>'+'ص '+ar(done.to)+' من '+ar(book.printed(book.last))+'</span></div><div class="bar" aria-hidden="true"><i style="width:'+count/total*100+'%"></i></div></div><div class="finished-body">'+
   (study?'<section><h2>ثبّت ما قرأت</h2><p>راجع ملخص الورد في تطبيق المدارسة قبل أن تنتقل إلى ما بعده.</p><a class="button dark" href="'+study+'" target="_blank" rel="noopener noreferrer">'+icon('out')+'مدارسة '+escape(done.title)+'</a></section>':'')+
   (next?'<section class="next-wird"><h2>الورد التالي</h2><div class="section-row"><button type="button" data-section="'+(index+1)+'"><span class="section-mark">'+ar(next.number)+'</span><span><strong>'+escape(next.title)+'</strong><small>'+range(next)+(next.track?.seconds?'، '+minutes(next.track.seconds):'')+'</small></span></button>'+(next.track?'<button type="button" class="icon-button" data-track="'+book.tracks.indexOf(next.track)+'" aria-label="استماع '+escape(next.title)+'">'+icon('listen')+'</button>':'')+'</div></section>':count>=total?'<p>أتممت أوراد الكتاب كلها.</p>':'')+
   '<a class="back-link" href="today">العودة إلى اليوم</a></div>';
  if(push)history.pushState({finished:index},'',location.href);
  show('done',{address:false});document.title='أتممت '+done.title+' | '+book.title;scrollTo(0,0);
  $('finished').querySelector('h1').focus();
 }

 // --- Search in the book ---
 const hunt={worker:null,id:0,query:'',ignore:true,limit:40,rows:[],selected:-1,more:false,status:''};
 const boxes=new Map();
 function openSearch(){
  const dialog=$('search');
  dialog.innerHTML=sheetHead('search-title','البحث في الكتاب')+'<form class="search-form"><label class="search-field">'+icon('search')+'<input type="search" id="query" placeholder="كلمة أو عبارة" aria-label="كلمة أو عبارة" autocomplete="off" maxlength="160"></label><label class="check"><input type="checkbox" id="ignore"'+(hunt.ignore?' checked':'')+'>تجاهل التشكيل</label><button class="button primary">بحث</button></form><p id="search-status" class="status" role="status"></p><div id="search-results" class="results"></div><button type="button" class="button" id="search-more" hidden>نتائج أخرى</button>'+(book.data.pages==='archive'?'':'<p class="note">النص مستخرج آليًّا من الصور، وقد تفوته بعض الكلمات.</p>');
  $('query').value=hunt.query;dialog.showModal();$('query').focus();renderResults();
 }
 function renderResults(){
  if(!$('search').open)return;
  $('search-status').textContent=hunt.status;$('search-more').hidden=!hunt.more;
  $('search-results').innerHTML=hunt.rows.map((row,index)=>'<button type="button" data-result="'+index+'"'+(index===hunt.selected?' aria-current="true"':'')+'><strong>'+book.pageName(row.page)+'</strong><span>'+(row.leading?'…':'')+escape(row.text.slice(0,row.start))+'<mark>'+escape(row.text.slice(row.start,row.end))+'</mark>'+escape(row.text.slice(row.end))+(row.trailing?'…':'')+'</span></button>').join('');
 }
 function search(more=false){
  const text=$('query').value.trim();
  if(!more){
   if(text.replace(/[\u064b-\u065f\u0670\s]/g,'').length<2){hunt.status='اكتب حرفين على الأقل.';renderResults();return;}
   Object.assign(hunt,{query:text,ignore:$('ignore').checked,limit:40,rows:[],selected:-1,more:false});showResultBar();highlight();
  }
  hunt.status='جارٍ البحث…';renderResults();
  if(!hunt.worker){
   hunt.worker=new Worker('book-search-worker.js?v=70-11');
   hunt.worker.onmessage=({data})=>{
    if(data.id!==hunt.id||data.type==='loading')return;
    if(data.type==='error'||data.error)hunt.status=data.message||data.error;
    else{hunt.rows=data.results||[];hunt.more=data.more;hunt.status=data.total?'المواضع: '+ar(data.total)+'، في '+ar(data.pageCount)+' من الصفحات':'لم يُعثر على نتائج. جرّب كلمة أخرى.';}
    renderResults();showResultBar();
   };
   hunt.worker.onerror=()=>{hunt.worker.terminate();hunt.worker=null;hunt.status='تعذر بدء البحث. أعد المحاولة.';renderResults();};
  }
  hunt.worker.postMessage({id:++hunt.id,key:book.searchKey,query:hunt.query,ignore:hunt.ignore,limit:hunt.limit});
 }
 function openResult(index){if(!hunt.rows[index])return;hunt.selected=index;section=null;openPage(hunt.rows[index].page);showResultBar();}
 function showResultBar(){
  $('results').hidden=hunt.selected<0;if(hunt.selected<0)return;
  $('results').querySelector('.result-position').textContent='«'+hunt.query+'» '+ar(hunt.selected+1)+' من '+ar(hunt.rows.length)+(hunt.more?'+':'');
  $('result-previous').disabled=hunt.selected===0;$('result-next').disabled=hunt.selected===hunt.rows.length-1;
 }
 function endSearch(){Object.assign(hunt,{id:hunt.id+1,query:'',rows:[],selected:-1,more:false,status:''});showResultBar();for(const mark of all('.hit'))mark.remove();}
 // Marks the words found, on the pages shown.
 function highlight(){
  for(const mark of all('.hit'))mark.remove();
  for(const element of $('pages').children){
   const number=Number(element.dataset.page),row=hunt.rows.find(item=>item.page===number);if(!row||book.data.pages==='archive')continue;
   const address='search/'+book.searchKey+'/boxes/'+row.group+'.json?v=70-11';
   if(!boxes.has(address))boxes.set(address,fetch(address).then(response=>{if(!response.ok)throw Error('boxes');return response.json();}).catch(()=>{boxes.delete(address);return {};}));
   boxes.get(address).then(found=>{
    if(!element.isConnected||!hunt.rows.includes(row)||element.querySelector('.hit'))return;
    for(const [start,size,x,y,width,height] of found[number]||[]){
     if(!row.spans.some(([from,to])=>start<to&&start+size>from))continue;
     const mark=document.createElement('span');mark.className='hit';mark.style.cssText='left:'+x*100+'%;top:'+y*100+'%;width:'+width*100+'%;height:'+height*100+'%';element.append(mark);
    }
   });
  }
 }

 // Words explained in زاد المعاد (three pages): loaded only for this book.
 function loadGlossary(){
  if(document.querySelector('script[src^="zad-glossary"]'))return;
  const style=document.createElement('link'),script=document.createElement('script');
  style.rel='stylesheet';style.href='zad-glossary.css?v=72-1';script.src='zad-glossary.js?v=72-1';
  script.onload=()=>window.dispatchEvent(new CustomEvent('reader:pages',{detail:{book:book.key,pages:[...$('pages').children]}}));
  document.head.append(style,script);
 }

 // --- Controls ---
 function outside({target,clientX,clientY}){const box=target.getBoundingClientRect();return clientX<box.left||clientX>box.right||clientY<box.top||clientY>box.bottom;}
 root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(event.target.matches('dialog')&&outside(event)||button?.hasAttribute('data-close')){event.target.closest('dialog').close();return;}
  if(!button)return;
  const {open,section:index,track,skip,zoom:step,result}=button.dataset;
  if(open==='contents')openContents();else if(open==='search')openSearch();else if(open==='more')openMore();
  else if(track!==undefined)listenTo(book.tracks[track],{play:true});
  else if(index!==undefined){const chosen=book.sections[index];if(mode==='listen'&&chosen.track)listenTo(chosen.track);else openPage(chosen.start,{section:chosen});}
  else if(skip)moveTo(now()+Number(skip));
  else if(step){zoom=ZOOMS[ZOOMS.indexOf(zoom)+Number(step)]||zoom;store(ZOOM,zoom);applyZoom();showZoom();}
  else if(result!==undefined)openResult(Number(result));
  else if(button.hasAttribute('data-retry'))renderPages();
 });
 document.querySelector('[data-skip]').onclick=event=>{event.preventDefault();$('main').focus();};
 $('previous').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);
 $('finish').onclick=()=>{if(book.wirds&&section.kind==='wird')openFinished(book.sections.indexOf(section));else openContents();};
 $('night').onclick=()=>setNight(document.body.dataset.night!=='on');
 $('dock-listen').onclick=()=>togglePlay(section?section.track:book.tracks[0]);
 $('play').onclick=()=>togglePlay();
 $('seek').oninput=event=>moveTo(event.target.value/1000*length());
 $('speed').onchange=event=>{player.rate=Number(event.target.value);applyRate();savePosition();};
 $('track-previous').onclick=()=>listenTo(book.tracks[book.tracks.indexOf(player.track)-1]);
 $('track-next').onclick=()=>listenTo(book.tracks[book.tracks.indexOf(player.track)+1]);
 $('open-book').onclick=()=>{const part=book.sectionOf(player.track),inside=part&&page>=part.start&&page<=part.end;openPage(inside||!part?page:part.start,part?{section:part}:{});};
 $('result-previous').onclick=()=>openResult(hunt.selected-1);$('result-next').onclick=()=>openResult(hunt.selected+1);$('result-close').onclick=endSearch;
 $('search').addEventListener('click',event=>{if(event.target.id==='search-more'){hunt.limit+=40;search(true);}});
 document.addEventListener('keydown',event=>{
  if(mode!=='read'||event.altKey||event.ctrlKey||event.metaKey||root.querySelector('dialog[open]')||event.target.matches('input,select'))return;
  if(event.key==='ArrowLeft'||event.key==='PageDown'){event.preventDefault();turn(1);}else if(event.key==='ArrowRight'||event.key==='PageUp'){event.preventDefault();turn(-1);}
 });
 // Swiping turns the page as in an Arabic book, unless the page is enlarged.
 let touch=null;
 $('main').addEventListener('touchstart',event=>{touch=event.touches.length===1&&zoom===100&&(visualViewport?.scale||1)<1.05?{x:event.touches[0].clientX,y:event.touches[0].clientY}:null;},{passive:true});
 $('main').addEventListener('touchend',event=>{
  if(!touch)return;const {clientX,clientY}=event.changedTouches[0],x=clientX-touch.x,y=clientY-touch.y;touch=null;
  if(Math.abs(x)>60&&Math.abs(x)>Math.abs(y)*2)turn(x>0?1:-1);
 },{passive:true});
 wide.addEventListener('change',()=>{if(mode==='read')renderReading();});

 // --- Start, and moves in the browser history ---
 function route(){
  const asked=readAddress(),next=get(asked.key);
  if(!next){document.body.dataset.mode='missing';root.innerHTML='<main id="main" class="missing"><h1>الكتاب غير موجود</h1><a class="button primary" href="library">العودة إلى المكتبة</a></main>';return;}
  const position=started().find(item=>item.key===asked.key);
  chooseBook(next);
  page=clamp(asked.page||position?.page||(book.wirds?book.sections.find(item=>item.kind==='wird').start:book.first));
  const finished=history.state?.finished;
  if(asked.mode==='listen'&&book.tracks.length){choose(book.tracks.find(track=>track.id===asked.track)||(asked.track===null?player.track:null)||book.defaultTrack(position?.page));show('listen');}
  else if(Number.isInteger(finished)&&book.sections[finished]){section=book.sections[finished];openFinished(finished,false);}
  else show('read');
 }
 window.addEventListener('popstate',route);
 setNight(saved(NIGHT)===true);
 const params=new URLSearchParams(location.search),words=params.get('search')??params.get('zad-search');
 route();
 if(words!==null&&book){openSearch();if(words){$('query').value=words;search();}}
})();
