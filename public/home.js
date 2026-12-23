'use strict';
// Shared by all the pages: icons, covers, page images, works, reading positions, listening link.
(()=>{
 const ar=n=>Number(n).toLocaleString('ar-u-nu-arab',{useGrouping:false});
 const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 const paths={
  read:'<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Z"/><path d="M12 6v14"/>',
  listen:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 13H3v6h4v-6H4Z"/><path d="M20 13h1v6h-4v-6h3Z"/>',
  study:'<path d="M15 4H5v17h14v-8"/><path d="M8 9h4M8 13h2M8 17h7"/><path d="m12 13 7-9 3 3-8 8-3 1 1-3Z"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
  out:'<path d="M10 5H5v14h14v-5"/><path d="M14 4h6v6"/><path d="m20 4-9 9"/>',
  // Right to left: back and the previous page are on the right.
  back:'<path d="m9 5 7 7-7 7"/>',
  next:'<path d="m15 5-7 7 7 7"/>',
  moon:'<path d="M19 14.5A8 8 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z"/>',
  more:'<path class="dots" d="M5 12h.01M12 12h.01M19 12h.01"/>',
  list:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  play:'<path class="solid" d="M7 4.5v15l12-7.5Z"/>',
  pause:'<path class="solid" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>',
  forward:'<path d="M18 6v12L9 12zM6 6v12"/>',
  rewind:'<path d="M6 6v12l9-6zM18 6v12"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>'
 };
 const icon=name=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">'+paths[name]+'</svg>';
 // Real covers are in covers/. The other books show their title, typeset.
 const covers=new Set(['zad','badriyun','shamael','hisham','rawd','tabaqat','iksir','risala','nukhbah','waraqat','mutammima']);
 const sameCover={zad2:'zad','tabaqat-women':'tabaqat'};
 const cover=(id,title)=>{
  const name=sameCover[id]||id;
  return '<span class="cover">'+(covers.has(name)?'<img src="covers/'+name+'.webp" alt="" loading="lazy" decoding="async">':'<span class="cover-title" aria-hidden="true">'+escape(title)+'</span>')+'</span>';
 };
 // One page of a book, cut out of its file when the file holds several pages.
 function pageImage(key,page,alt){
  const found=window.maktabatukPageImages?.(key,page);if(!found)return '';
  const {src,crop}=found,percent=value=>(value*100).toFixed(4)+'%';
  return '<span class="page"'+(crop?' style="aspect-ratio:'+crop.width+'/'+crop.height+'"':'')+'><img src="'+src+'" alt="'+escape(alt)+'" decoding="async"'+(crop?' style="width:'+percent(crop.atlasWidth/crop.width)+';transform:translate(-'+percent(crop.left/crop.atlasWidth)+',-'+percent(crop.top/crop.atlasHeight)+')"':'')+'></span>';
 }

 const {navigation,books}=window.maktabatukCatalogue,wirds=window.maktabatukWirds;
 const saved=key=>{try{return JSON.parse(localStorage.getItem(key));}catch{return null;}};
 const pageNumber=value=>Number.isInteger(value)&&value>0?value:null;

 // Positions the readers saved before the reading log existed. They carry no date.
 function earlier(){
  const found={},add=(key,page)=>{if(pageNumber(page))found[key]={page,at:0};};
  for(const [key,prefix] of [['sira','modarassat-sira.reading.sira.wird-'],['zad','modarassat-sira.reading.zad-ordered-63.wird-']])
   for(let track=1;track<=23;track++)add(key,saved(prefix+track));
  add('shamael',saved('modarassat-sira.shamael.page'));
  for(const key of ['waraqat','iksir','nukhbah'])add(key,saved('modarassat-sira.'+key+'.page'));
  for(const entry of navigation){
   const url=new URL(entry.read,location.origin),id=url.searchParams.get('book');if(!id)continue;
   const volume=url.searchParams.get('volume'),position=saved('modarassat-sira.shelf.'+id+'.reading'+(volume?'.volume.'+volume:''));
   // Before its third layout, سيرة ابن هشام numbered its pages differently.
   if(position&&(id!=='hisham'||position.layoutVersion===3))add(entry.key,position.page);
  }
  return found;
 }
 function readHref(entry,page){
  if(!page)return entry.read;
  if(['sira','zad','shamael'].includes(entry.key))return './#'+(entry.key==='sira'?'book':entry.key)+'-page-'+page;
  const [address]=entry.read.split('#');
  // Without its layout number, the reader takes a page of سيرة ابن هشام for one of the old numbering.
  return address+(entry.cover==='hisham'?'&layout=3':'')+'#page-'+page;
 }
 // Works: the volumes of one book are grouped.
 const sameWork={zad2:'zad','tabaqat-women':'tabaqat'},works=new Map();
 for(const book of books){
  const id=sameWork[book.cover]||book.cover;
  if(!works.has(id))works.set(id,{id,title:book.coverTitle,author:book.author.split(' · ')[0],category:book.category,volumes:[]});
  works.get(id).volumes.push({...book,key:navigation.find(entry=>entry.read===book.read).key});
 }
 const index=navigation.find(entry=>entry.key==='hisham-index');
 if(index)works.get('hisham').volumes.push({title:index.title,edition:'الفهارس',read:index.read,key:index.key});
 const workOf=cover=>sameWork[cover]||cover;

 // Every started book, the most recent first.
 function started(){
  const log=window.maktabatukReadingLog.all(),positions={...earlier()};
  for(const [key,value] of Object.entries(log))if(value&&typeof value==='object')positions[key]={...positions[key],...value};
  return navigation.filter(entry=>positions[entry.key]).map(entry=>{
   const position=positions[entry.key],plan=wirds[entry.key],listening=(position.listenAt||0)>(position.at||0);
   let page=pageNumber(position.page),wird=null;
   if(plan){
    if(listening)wird=plan.wirds.find(item=>item.track===position.track);
    wird=wird||plan.wirds.find(item=>page>=item.start&&page<=item.end)||plan.wirds[0];
    if(!page||page<wird.start||page>wird.end)page=wird.start;
   }
   const book=books.find(item=>item.read===entry.read)||books.find(item=>item.cover===entry.cover);
   return {key:entry.key,cover:entry.cover,category:entry.category,title:entry.title,shortTitle:book.coverTitle,edition:book.edition||'',author:book.author.split(' · ')[0],page,named:!!position.label,label:position.label||(page?'الصفحة '+ar(page):''),total:pageNumber(position.total),wird,plan,
    read:readHref(entry,page),listen:plan?(wird.track?plan.listen+wird.track:null):book.listen||null,study:plan?.study?'https://mudarasat-kutub.vercel.app/#/'+plan.study+'/summaries/section-'+String(wird.number).padStart(2,'0'):null,when:Math.max(position.at||0,position.listenAt||0)};
  }).sort((a,b)=>b.when-a.when||Number(!!b.plan)-Number(!!a.plan));
 }
 const minutes=seconds=>{const n=Math.max(1,Math.round(seconds/60));return ar(n)+(n>=3&&n<=10?' دقائق':' دقيقة');};
 window.maktabatukHome={ar,icon,escape,cover,pageImage,started,saved,readHref,works,workOf,minutes};

 const listen=started().find(book=>book.listen);
 if(listen)for(const link of document.querySelectorAll('[data-listen-link]'))link.href=listen.listen;
 if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{}));
})();
