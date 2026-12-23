'use strict';
(()=>{
 const get=id=>document.getElementById(id),ar=n=>Number(n).toLocaleString('ar-u-nu-arab');
 if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{}));
 if(!['waraqat','iksir','nukhbah'].includes(document.body.dataset.page))return;
 const book=document.body.dataset.page==='iksir'?iksirBook:document.body.dataset.page==='nukhbah'?nukhbahBook:waraqatBook;
 const audio=get('matn-audio'),speed=get('matn-speed'),details=get('matn-listening'),status=get('matn-audio-status');
 const pageKey='modarassat-sira.'+book.id+'.page',selectedKey='modarassat-sira.'+book.id+'.audio.selected',rates=[0.25,0.5,0.75,1,1.25,1.5,1.75,2];
 function read(key){try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}}
 function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
 const tracks=book.recordings||[{id:1,title:'التسجيل الصوتي المرفق',file:book.audio}];
 const trackKey=track=>'modarassat-sira.'+book.id+'.audio'+(book.recordings?'.'+track.id:'');
 const initial=location.hash.match(/^#listen-(\d+)$/);
 let active=tracks.find(t=>t.id===Number(initial?initial[1]:read(selectedKey)))||tracks[0];
 let audioKey=trackKey(active),page=Number(read(pageKey))||1,saved=read(audioKey)||{},rate=rates.includes(Number(saved.rate))?Number(saved.rate):1,ready=false,loaded=false,resumePending=true;
 function syncTrack(){
  if(!get('book-track-choice'))return;
  get('book-track-choice').value=String(active.id);get('book-audio-title').textContent=active.title;get('book-track-position').textContent=ar(tracks.indexOf(active)+1)+' / '+ar(tracks.length);
  get('book-track-previous').disabled=active===tracks[0];get('book-track-next').disabled=active===tracks.at(-1);
  const link=get('book-chapter-link');link.hidden=!active.chapterPage;if(active.chapterPage){link.href='#page-'+active.chapterPage;link.textContent='قراءة بداية الفصل · ص '+ar(active.printedChapterPage);}
 }
 function chooseTrack(id){
  const next=tracks.find(t=>t.id===Number(id))||tracks[0];if(next===active){syncTrack();return;}
  save();ready=false;loaded=false;source.clear();active=next;audioKey=trackKey(active);saved=read(audioKey)||{};rate=rates.includes(Number(saved.rate))?Number(saved.rate):1;speed.value=String(rate);applyRate();syncTrack();write(selectedKey,active.id);if(details.open)load();
 }
 if(get('book-track-choice')){
  for(const track of tracks)get('book-track-choice').add(new Option(ar(track.id)+' · '+track.title,String(track.id)));
  get('book-track-choice').onchange=event=>{location.hash='#listen-'+event.target.value;};
  for(const [id,delta] of [['book-track-previous',-1],['book-track-next',1]])get(id).onclick=()=>{const next=tracks[tracks.indexOf(active)+delta];if(next)location.hash='#listen-'+next.id;};syncTrack();
 }
 if(get('book-chapter-choice')){
  for(const chapter of book.sections||[])get('book-chapter-choice').add(new Option(chapter.title+(chapter.printedPage?' · ص '+ar(chapter.printedPage):''),String(chapter.page)));
  get('book-chapter-choice').onchange=event=>{location.hash='#page-'+event.target.value;};
 }
 function pageTitle(item){return item.printedPage!==undefined&&item.printedPage!==null?'الصفحة '+ar(item.printedPage):item.label||(item.number===1?'الغلاف':'الصفحة '+ar(item.number));} 
 let zoom=Number(read('modarassat-sira.'+book.id+'.zoom'))||100;if(![100,125,150,175,200,225,250].includes(zoom))zoom=100;
 function applyZoom(){get('matn-page-frame').style.width=zoom+'%';get('matn-zoom-level').textContent=ar(zoom)+'٪';get('matn-zoom-out').disabled=zoom===100;get('matn-zoom-in').disabled=zoom===250;write('modarassat-sira.'+book.id+'.zoom',zoom);}
 for(const [id,delta] of [['matn-zoom-out',-25],['matn-zoom-in',25]])get(id).onclick=()=>{zoom=Math.max(100,Math.min(250,zoom+delta));applyZoom();};
 const stamp=time=>ar(Math.floor(time/60))+':'+ar(Math.floor(time%60)).padStart(2,'٠');
 function applyRate(){audio.defaultPlaybackRate=rate;audio.playbackRate=rate;}
 speed.value=String(rate);applyRate();
 function controls(enabled){get('matn-audio-back').disabled=!enabled;get('matn-audio-forward').disabled=!enabled;}
 function failed(){ready=false;loaded=false;controls(false);status.textContent='';get('matn-audio-error').hidden=false;get('matn-audio-retry').hidden=false;}
 const source=window.createStudyAudioSource(audio,{onLoading:percent=>{controls(false);status.textContent='جارٍ تحميل التسجيل لتمكين التقديم والتأخير'+(percent===null?'…':' · '+ar(percent)+'٪');},onError:failed});
 function load(){if(loaded)return;loaded=true;ready=false;resumePending=true;get('matn-audio-error').hidden=true;get('matn-audio-retry').hidden=true;write(selectedKey,active.id);source.load(active.file);}
 function save(){if(audio.seeking)return;saved={time:audio.ended?0:ready?audio.currentTime:saved.time||0,rate};write(audioKey,saved);}
 function changeRate(){const value=Number(speed.value);rate=rates.includes(value)?value:1;speed.value=String(rate);applyRate();save();}
 audio.addEventListener('ratechange',()=>{const value=audio.playbackRate;if(rates.includes(value)&&value!==rate){rate=value;speed.value=String(rate);save();}});
 speed.addEventListener('input',changeRate);speed.addEventListener('change',changeRate);
 for(const event of ['loadeddata','canplay','play','playing'])audio.addEventListener(event,applyRate);
 audio.addEventListener('loadedmetadata',()=>{
  ready=true;controls(true);applyRate();status.textContent='';
  if(resumePending){resumePending=false;if(Number.isFinite(saved.time)&&saved.time>0){audio.currentTime=Math.min(saved.time,Math.max(0,audio.duration-2));status.textContent='استئناف من '+stamp(audio.currentTime);}}
 });
 audio.addEventListener('timeupdate',()=>{if(ready)save();});audio.addEventListener('pause',save);audio.addEventListener('ended',()=>{save();status.textContent='اكتمل التسجيل';});audio.addEventListener('error',failed);window.addEventListener('pagehide',save);
 get('matn-audio-retry').onclick=()=>{saved=read(audioKey)||saved;loaded=false;load();};
 for(const [id,delta] of [['matn-audio-back',-10],['matn-audio-forward',10]])get(id).onclick=()=>{if(ready){audio.currentTime=Math.max(0,Math.min(audio.duration,audio.currentTime+delta));save();}};
 details.addEventListener('toggle',()=>{if(details.open)load();});
 const select=get('matn-page-choice');
 if(get('matn-total-pages'))get('matn-total-pages').textContent=ar(book.pages.length)+' صفحة';
 for(const item of book.pages)select.add(new Option(pageTitle(item),String(item.number)));
 function renderPage(number){
  page=Number.isInteger(number)&&number>=1&&number<=book.pages.length?number:1;
  const item=book.pages[page-1],crop=item.crop,image=get('matn-page-image');
  get('matn-page-title').textContent=pageTitle(item);get('matn-page-position').textContent=ar(page)+' / '+ar(book.pages.length);
  get('matn-page-frame').style.aspectRatio=crop.width+'/'+crop.height;image.style.width=(crop.atlasWidth/crop.width*100)+'%';image.style.transform='translateY(-'+(crop.top/crop.atlasHeight*100)+'%)';
  image.hidden=false;get('matn-image-error').hidden=true;image.alt=book.title+' · '+pageTitle(item);image.src=item.image;
  select.value=String(page);get('matn-previous').disabled=page===1;get('matn-next').disabled=page===book.pages.length;get('matn-reading-link').href='#page-'+page;
  applyZoom();get('matn-page-scroll').scrollLeft=0;write(pageKey,page);document.title=pageTitle(item)+' | '+book.title;window.dispatchEvent(new CustomEvent('book-search:page'));
  if(get('book-chapter-choice')){const chapter=[...(book.sections||[])].reverse().find(c=>c.page<=page);if(chapter)get('book-chapter-choice').value=String(chapter.page);}
 }
 function route(scroll=false){
  const trackMatch=location.hash.match(/^#listen-(\d+)$/);
  if(location.hash==='#listen'||trackMatch){if(trackMatch)chooseTrack(trackMatch[1]);details.open=true;load();if(scroll)details.scrollIntoView({block:'start'});return;}
  const match=location.hash.match(/^#page-(\d+)$/);renderPage(match?Number(match[1]):page);
  if(scroll)get('matn-page-title').scrollIntoView({block:'start'});
 }
 get('matn-previous').onclick=()=>{if(page>1)location.hash='#page-'+(page-1);};get('matn-next').onclick=()=>{if(page<book.pages.length)location.hash='#page-'+(page+1);};select.onchange=()=>{location.hash='#page-'+select.value;};
 get('matn-page-image').onerror=()=>{get('matn-page-image').hidden=true;get('matn-image-error').hidden=false;};
 window.bookSearchReader={labelPage:number=>pageTitle(book.pages[number-1]),current:()=>({key:book.id,title:book.title,page,totalPages:book.pages.length,reading:true}),frame:get('matn-page-frame'),openPage:number=>{const scroll=()=>requestAnimationFrame(()=>get('matn-page-scroll').scrollIntoView({block:'start'}));if(location.hash==='#page-'+number){renderPage(number);scroll();}else{window.addEventListener('hashchange',scroll,{once:true});location.hash='#page-'+number;}}};
 renderPage(page);window.addEventListener('hashchange',()=>route(true));route();
})();

