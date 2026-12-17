'use strict';
(()=>{
 const reader=window.shelfReader,chapters=window.shelfChapterNavigation,data=window.shelfAudioBooks?.[reader?.book.id];
 if(!reader||!chapters||!data?.tracks?.length)return;
 // Books whose listening page (badriyun-listening.js) handles the listen addresses itself.
 const listeningPage=['badriyun','zad2'].includes(reader.book.id);
 const ar=n=>Number(n).toLocaleString('ar-u-nu-arab'),tracks=data.tracks,unit=reader.book.chapterKind==='wird'?'الورد':'الباب';
 const box=document.createElement('details');box.id='chapter-audio';box.className='chapter-audio';
 box.innerHTML='<summary>الاستماع · '+(data.reader?'قراءة '+data.reader:reader.book.chapterKind==='wird'?'قراءة الكتاب':'قراءة المتن')+'</summary><div class="chapter-audio-content">'+(reader.book.studySlug?'<div class="chapter-audio-heading"><h2 id="chapter-audio-title"></h2><a id="chapter-audio-study" class="shelf-study-link" target="_blank" rel="noopener noreferrer" hidden></a></div>':'<p id="chapter-audio-title"></p>')+'<p id="chapter-audio-coverage" class="chapter-audio-coverage" hidden></p><audio id="chapter-audio-player" controls preload="none"></audio><div class="chapter-audio-tools"><button type="button" id="chapter-audio-back" disabled>−١٠ ثوانٍ</button><label>السرعة <select id="chapter-audio-speed"><option value="0.5">٠٫٥×</option><option value="0.75">٠٫٧٥×</option><option value="1" selected>١×</option><option value="1.25">١٫٢٥×</option><option value="1.5">١٫٥×</option><option value="1.75">١٫٧٥×</option><option value="2">٢×</option></select></label><button type="button" id="chapter-audio-forward" disabled>+١٠ ثوانٍ</button></div><div class="chapter-audio-tools"><button type="button" id="chapter-audio-previous">'+unit+' السابق</button><button type="button" id="chapter-audio-read" disabled>قراءة هذا '+unit+'</button><button type="button" id="chapter-audio-next">'+unit+' التالي</button></div><p id="chapter-audio-status" role="status" aria-live="polite"></p><button type="button" id="chapter-audio-retry" hidden>إعادة تحميل التسجيل</button><a class="chapter-audio-source" href="'+data.sourceUrl+'" target="_blank" rel="noopener">مصدر التسجيل ↗</a></div>';
 document.querySelector('.chapter-navigation').before(box);
 const get=id=>document.getElementById('chapter-audio-'+id),audio=get('player'),speed=get('speed'),status=get('status');
 let active=null,ready=false,rate=1,saved={},lastSave=0;
 const key=t=>'maktabatuk.shelf-audio.'+reader.book.id+'.'+t.id;
 function read(t){try{return JSON.parse(localStorage.getItem(key(t))||'{}');}catch{return {};}}
 function save(){if(active&&ready&&!audio.seeking)try{localStorage.setItem(key(active),JSON.stringify({time:audio.ended?0:audio.currentTime,rate}));}catch{}}
 function controls(){get('back').disabled=get('forward').disabled=!ready;get('read').disabled=!active;get('previous').disabled=!active||tracks.indexOf(active)===0;get('next').disabled=!active||tracks.indexOf(active)===tracks.length-1;}
 function applyRate(){audio.defaultPlaybackRate=rate;audio.playbackRate=rate;}
 const source=window.createStudyAudioSource(audio,{onLoading:percent=>{status.textContent='جارٍ تحميل التسجيل'+(percent===null?'…':' · '+ar(percent)+'٪');},onError:()=>{ready=false;controls();status.textContent='تعذر تحميل التسجيل. تحقق من اتصالك ثم أعد المحاولة.';get('retry').hidden=false;}});
 function currentTrack(){const section=chapters.sections[chapters.currentIndex()];return tracks.find(t=>t.sectionId===section?.id)||(section?.kind==='front'?tracks[0]:null);}
 function choose(track){
  if(!track||active===track)return;
  save();ready=false;active=track;saved=read(track);rate=[.5,.75,1,1.25,1.5,1.75,2].includes(saved.rate)?saved.rate:1;speed.value=String(rate);
  try{localStorage.setItem('maktabatuk.shelf-audio.'+reader.book.id+'.selected',String(track.id));}catch{}
  lastSave=0;controls();get('retry').hidden=true;get('title').textContent=track.title;get('coverage').textContent=track.coverageNote||'';get('coverage').hidden=!track.coverageNote;audio.setAttribute('aria-label','قراءة '+track.title+(data.reader?' بصوت '+data.reader:''));source.load(track.file);
  const study=get('study');
  if(study){
   const section=chapters.sections.find(s=>s.id===track.sectionId),available=Number.isInteger(section?.number)&&section.number>0;
   study.hidden=!available;
   if(available){study.href='https://mudarasat-kutub.vercel.app/#/'+encodeURIComponent(reader.book.studySlug)+'/summaries/section-'+String(section.number).padStart(2,'0');study.textContent='مدارسة '+section.title+' ↖';study.setAttribute('aria-label','مدارسة '+section.title);}
   else{study.removeAttribute('href');study.removeAttribute('aria-label');}
  }
  if(listeningPage)window.dispatchEvent(new CustomEvent('shelf:audio',{detail:{book:reader.book.id,track}}));
 }
 audio.addEventListener('loadedmetadata',()=>{ready=true;controls();applyRate();if(Number.isFinite(saved.time)&&saved.time>0&&saved.time<audio.duration-1)audio.currentTime=saved.time;status.textContent='';});
 for(const event of ['loadeddata','canplay','play','playing'])audio.addEventListener(event,applyRate);
 audio.addEventListener('timeupdate',()=>{if(Math.abs(audio.currentTime-lastSave)>=5){save();lastSave=audio.currentTime;}});
 audio.addEventListener('pause',save);audio.addEventListener('ended',()=>{save();status.textContent=active?.partial?'انتهى التسجيل المتاح لهذا الورد':'اكتملت قراءة هذا '+unit;});window.addEventListener('pagehide',save);
 audio.addEventListener('error',()=>{if(!audio.getAttribute('src'))return;ready=false;controls();status.textContent='تعذر تشغيل التسجيل. أعد تحميله للمحاولة من جديد.';get('retry').hidden=false;});
 for(const event of ['input','change'])speed.addEventListener(event,()=>{rate=Number(speed.value);applyRate();save();});
 const seek=delta=>{if(ready)audio.currentTime=Math.max(0,Math.min(audio.duration,audio.currentTime+delta));};get('back').onclick=()=>seek(-10);get('forward').onclick=()=>seek(10);
 get('retry').onclick=()=>{const t=active;active=null;choose(t);};
 get('previous').onclick=()=>choose(tracks[tracks.indexOf(active)-1]);get('next').onclick=()=>choose(tracks[tracks.indexOf(active)+1]);
 get('read').onclick=()=>{if(!active)return;const i=chapters.sections.findIndex(s=>s.id===active.sectionId);if(i>=0)chapters.open(i);};
 const listen=document.createElement('button');listen.type='button';listen.className='chapter-listen';listen.textContent='استماع لهذا '+unit;listen.onclick=()=>{box.open=true;choose(currentTrack());box.scrollIntoView({block:'start',behavior:'smooth'});};document.querySelector('.toolbar').prepend(listen);
 function sync(){listen.disabled=!currentTrack();}window.addEventListener('shelf:page',sync);sync();
 window.addEventListener('shelf:chapter',()=>{if(box.open)choose(currentTrack());});
 // Direct links: shelf?book=ID#listen-N opens the recording N, #listen opens the last one listened to.
 const hashTrack=()=>{const m=location.hash.match(/^#listen-(\d+)$/);return m?tracks.find(t=>t.id===Number(m[1]))||null:null;};
 let initial=hashTrack();const listening=!!initial||location.hash==='#listen'||new URLSearchParams(location.search).get('listen')==='1';
 if(listening&&!initial)try{const id=localStorage.getItem('maktabatuk.shelf-audio.'+reader.book.id+'.selected');if(id!==null)initial=tracks.find(t=>t.id===Number(id));}catch{}
 box.addEventListener('toggle',()=>{if(box.open&&!active){const track=initial||currentTrack()||(listening?tracks[0]:null);if(track)choose(track);else status.textContent='لا يتوفر تسجيل لهذا '+unit+' حاليًا.';initial=null;}});
 if(listeningPage)window.shelfAudioController={tracks,choose,active:()=>active};
 if(!listeningPage)window.addEventListener('hashchange',()=>{const track=hashTrack();if(track){box.open=true;choose(track);box.scrollIntoView({block:'start'});}});
 if(listening)box.open=true;
})();
