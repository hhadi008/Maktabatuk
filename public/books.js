'use strict';
// Everything the reader and the book page need to know about a book: pages, chapters, recordings, addresses.
// Needs book-catalogue.js, wirds.js, the recording files, page-images.js, book-data.js and home.js before it.
(()=>{
 const {navigation,books}=window.maktabatukCatalogue,plans=window.maktabatukWirds,bookData=window.maktabatukBookData;
 const {ar,saved,readHref}=window.maktabatukHome;
 const pad=number=>String(number).padStart(2,'0');
 const UNITS={wird:{one:'الورد',done:'أتممت الورد',many:'الأوراد'},bab:{one:'الباب',many:'الأبواب'},fasl:{one:'الفصل',many:'الفصول'},harf:{one:'الحرف',many:'الحروف'}};
 // In these books the cover is page 1 of the file, so the printed number is one behind.
 const coverFirst=new Set(['shamael','iksir']);
 const matn=new Set(['waraqat','iksir','nukhbah']);

 // Where the position in a recording is kept. The names come from the first versions of the app: do not change them.
 const recordingStore={
  sira:track=>'modarassat-sira.book-audio.'+pad(track),
  zad:track=>'modarassat-sira.zad-ordered-63.wird-'+pad(track),
  waraqat:()=>'modarassat-sira.waraqat.audio',nukhbah:()=>'modarassat-sira.nukhbah.audio',
  iksir:track=>'modarassat-sira.iksir.audio.'+track
 };
 const selectedStore={sira:'modarassat-sira.book-audio.selected',zad:'modarassat-sira.zad-ordered-63.selected'};
 const listenAddress={sira:'./#listen',zad:'./#zad-listen',badriyun:'./#badriyun-listen',zad2:'./#zad2-listen',mutammima:'shelf?book=mutammima#listen',waraqat:'waraqat#listen',nukhbah:'nukhbah#listen',iksir:'iksir#listen'};

 function recordings(key){
  if(key==='zad')return zadRecordings.map(track=>({id:track.id,title:track.title,file:track.file,page:track.startPrintedPage,end:track.endPrintedPage,seconds:track.durationSeconds,note:track.chapter,pdf:track.pdfUrl}));
  const shelf=window.shelfAudioBooks?.[key];
  if(shelf)return shelf.tracks.map(track=>({id:track.id,section:track.sectionId,title:track.title,file:track.file,page:track.page,seconds:track.durationSeconds,note:track.coverageNote}));
  return bookData[key].tracks||[];
 }
 function sectionsOf(key,data,tracks){
  const plan=plans[key];
  if(plan&&!data.sections)return plan.wirds.map(wird=>{
   const track=tracks.find(item=>item.id===wird.track)||null;if(track&&!track.seconds)track.seconds=wird.seconds;
   return {title:wird.title,number:wird.number,kind:'wird',start:wird.start,end:wird.end,from:wird.from,to:wird.to,track};
  });
  return (data.sections||[]).map(({id,title,number,kind,page,end,offset})=>({title,number,kind:kind||'fasl',start:page,end,offset,track:tracks.find(track=>track.section?track.section===id:track.page===page)||null}));
 }

 const cache=new Map();
 function get(key){
  if(cache.has(key))return cache.get(key);
  const entry=navigation.find(item=>item.key===key),data=bookData[key];if(!entry||!data)return null;
  const about=books.find(item=>item.read===entry.read)||books.find(item=>item.cover===entry.cover),plan=plans[key],tracks=recordings(key);
  const sections=sectionsOf(key,data,tracks),kind=sections.find(section=>UNITS[section.kind])?.kind,first=data.first||1;
  const printed=coverFirst.has(key)?page=>page-1:plan?.printed||(page=>page);
  const book={
   key,cover:entry.cover,data,tracks,sections,title:about.coverTitle.replace('\n',' '),author:about.author.split(' · ')[0],
   edition:entry.key==='hisham-index'?'الفهارس':about.edition||'',unit:kind?UNITS[kind]:null,wirds:kind==='wird',
   first,last:first+data.count-1,printed,
   // Name of a page, as printed in the book.
   pageName:page=>coverFirst.has(key)&&page===1||matn.has(key)&&page===1?'الغلاف':'الصفحة '+ar(printed(page)),
   short:page=>coverFirst.has(key)&&page===1?'الغلاف':'ص '+ar(printed(page)),
   pageFromPrinted:number=>{for(let page=book.first;page<=book.last;page++)if(printed(page)>=number)return page;return book.last;},
   pdf:data.pdf||null,recordingSource:window.shelfAudioBooks?.[key]?.sourceUrl||null,
   studyHref:section=>plan?.study&&section?.number?'https://mudarasat-kutub.vercel.app/#/'+plan.study+'/summaries/section-'+pad(section.number):null,
   ideasHref:key==='shamael'?'ideas?book=shamael':null,
   readHref:page=>readHref(entry,page),
   listenHref:track=>listenAddress[key]+(matn.has(key)&&tracks.length===1?'':'-'+track.id),
   searchKey:['sira','zad','shamael'].includes(key)||matn.has(key)?key:/-\d$/.test(key)?key:key==='hisham-index'?'hisham-5':key+'-1',
   recordingStore:track=>recordingStore[key]?.(track.id)||'maktabatuk.shelf-audio.'+key+'.'+track.id,
   selectedStore:selectedStore[key]||(matn.has(key)?'modarassat-sira.'+key+'.audio.selected':'maktabatuk.shelf-audio.'+key+'.selected'),
   sectionAt(page){let found=null;for(const section of sections)if(section.start<=page)found=section;return found||sections[0]||null;},
   sectionOf:track=>sections.find(section=>section.track===track)||(sections.length?book.sectionAt(track.page||book.first):null),
   // The recording to open when the address does not say which.
   defaultTrack(page){
    const id=saved(book.selectedStore),chosen=tracks.find(track=>String(track.id)===String(id));
    return chosen||(page&&sections.length?book.sectionAt(page).track:null)||tracks[0]||null;
   }
  };
  // The numbers printed on the first and last pages of each part.
  for(const section of sections){section.from??=printed(section.start);section.to??=printed(section.end);}
  book.rangeOf=section=>section.start===section.end?book.pageName(section.start):(book.short(section.start)==='الغلاف'?'الغلاف':'ص '+ar(section.from))+' إلى '+ar(section.to);
  cache.set(key,book);return book;
 }
 // A recording can stop before the end of its wird.
 function coverageNote(track,section){
  if(track.note)return track.note;
  return track.end&&section&&track.end<section.end?'يصل التسجيل إلى الصفحة '+ar(track.end)+'، والورد إلى الصفحة '+ar(section.to)+'.':'';
 }
 window.maktabatukBooks={get,coverageNote};
})();
