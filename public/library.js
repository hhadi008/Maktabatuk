'use strict';
(()=>{
 const get=id=>document.getElementById(id),ar=n=>Number(n).toLocaleString('ar-u-nu-arab');
 if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{}));
 if(document.body.dataset.page==='catalogue'){
  const {categories,academySections,books}=window.maktabatukCatalogue;
  function actionIcon(kind){
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.6');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
   const paths={read:['M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Z','M12 6v14'],listen:['M4 13v-2a8 8 0 0 1 16 0v2','M4 12H2v7h5v-7H4Z','M20 12h2v7h-5v-7h3Z'],study:['M15 4H5v17h14v-8','M8 8h4M8 12h2M8 16h3','m12 13 7-9 3 3-8 8-3 1 1-3Z']};
   for(const d of paths[kind]){const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',d);svg.append(path);}return svg;
  }
  function action(href,label,kind){const link=document.createElement('a');link.href=href;link.append(actionIcon(kind));const text=document.createElement('span');text.textContent=label;link.append(text);return link;}
  function render(){
   const hash=location.hash.slice(1),category=hash==='mutun'?'academy':Object.prototype.hasOwnProperty.call(categories,hash)?hash:'sira',items=books.filter(book=>book.category===category);
   if(hash==='mutun')history.replaceState(null,'',location.pathname+location.search+'#academy');
   document.title='مكتبتك | مكتبة للقراءة والاستماع';get('category-title').textContent=categories[category];get('category-count').textContent=items.length===1?'عنوان واحد':items.length?ar(items.length)+' عناوين':'';
   document.querySelectorAll('[data-category]').forEach(link=>{if(link.dataset.category===category)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
   const fragment=document.createDocumentFragment(),academy=document.createDocumentFragment(),grids=new Map();
   if(category==='academy')for(const section of academySections){
    const group=document.createElement('section');group.className='academy-section';group.setAttribute('aria-labelledby','academy-'+section.id);
    const heading=document.createElement('h3');heading.id='academy-'+section.id;heading.textContent=section.title;
    const grid=document.createElement('div');grid.className='library-grid';group.append(heading,grid);academy.append(group);
    for(const cover of section.covers)grids.set(cover,grid);
   }
   const ordered=category==='academy'?academySections.flatMap(section=>section.covers.map(cover=>items.find(book=>book.cover===cover))):items;
   for(const book of ordered){
    const card=document.createElement('article');card.className='library-book-card';card.setAttribute('aria-label',book.title+' — '+book.author);
    const scene=document.createElement('div');scene.className='library-cover-scene';scene.setAttribute('aria-hidden','true');const cover=document.createElement('div');cover.className='library-cover';cover.dataset.cover=book.cover;cover.textContent=book.coverTitle;if(book.edition){const edition=document.createElement('small');edition.className='library-cover-volume';edition.textContent=book.edition;cover.append(edition);}scene.append(cover);card.append(scene);
    const copy=document.createElement('div');copy.className='library-book-copy';{const heading=document.createElement(category==='academy'?'h4':'h3');heading.className='library-card-author';heading.textContent=book.author.split(' · ')[0];copy.append(heading);}
    const description=book.cover==='hisham'?'':book.subtitle||book.author.split(' · ').slice(1).join(' · ')||(book.cover==='zad'?'في هدي خير العباد':'');
    if(description){const subtitle=document.createElement('p');subtitle.className='library-book-subtitle';subtitle.textContent=description;copy.append(subtitle);}
    if(copy.children.length)card.append(copy);
    const links=document.createElement('div');links.className='library-book-links';
    links.append(action(book.read,'القراءة','read'));
    if(book.listen)links.append(action(book.listen,'الاستماع','listen'));
    if(book.study){const study=action(book.study,'المدارسة','study');study.className='library-study-link';study.setAttribute('aria-label','مدارسة '+book.title);links.append(study);}
    links.classList.toggle('library-book-links--three',links.children.length===3);links.classList.toggle('library-book-links--one',links.children.length===1);
    card.append(links);(category==='academy'?grids.get(book.cover):fragment).append(card);
   }
   get('library-books').replaceChildren(fragment);get('library-books').hidden=category==='academy';get('academy-sections').replaceChildren(academy);get('academy-sections').hidden=category!=='academy';get('library-empty').hidden=items.length>0;
  }
  window.addEventListener('hashchange',render);render();return;
 }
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

