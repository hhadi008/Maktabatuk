'use strict';
// Remembers, on this device, the last page read and the last wird listened to in each book.
// Load it before the reader scripts: they announce the current page while they start.
(()=>{
 const KEY='maktabatuk.reading-log';
 const read=(key,fallback=null)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
 function all(){const log=read(KEY,{});return log&&typeof log==='object'&&!Array.isArray(log)?log:{};}
 function update(book,change){try{const log=all();log[book]={...log[book],...change};localStorage.setItem(KEY,JSON.stringify(log));}catch{}}
 const logPage=(book,page,extra={})=>update(book,{page,at:Date.now(),...extra});
 const logTrack=(book,track)=>{if(Number.isInteger(track))update(book,{track,listenAt:Date.now()});};
 window.maktabatukReadingLog={all};

 // Books of the main reader: the address holds the page or the recording.
 const appReader=!!document.getElementById('reading-panel');
 function fromAddress(){
  const page=location.hash.match(/^#(book|zad|shamael)-page-(\d+)$/);
  if(page){logPage(page[1]==='book'?'sira':page[1],Number(page[2]));return;}
  const listen=location.hash.match(/^#(zad-)?listen(?:-(\d+))?$/);
  if(listen)logTrack(listen[1]?'zad':'sira',Number(listen[2]||read(listen[1]?'modarassat-sira.zad-ordered-63.selected':'modarassat-sira.book-audio.selected',1)));
 }

 // Waraqat, Iksir, Nukhbah.
 const matn=['waraqat','iksir','nukhbah'].includes(document.body?.dataset.page)?document.body.dataset.page:null;
 function fromMatn(){const reader=window.bookSearchReader;if(!reader)return;const {key,page,totalPages}=reader.current();logPage(key,page,{total:totalPages,label:reader.labelPage(page)});}

 // Shelf books. Volumes are separate entries, named as in the catalogue navigation.
 window.addEventListener('shelf:page',({detail})=>{
  const book=(window.shelfBooks||[]).find(item=>item.id===detail.book);if(!book)return;
  const key=book.volumes.length===1?book.id:book.id==='hisham'&&detail.volume===5?'hisham-index':book.id+'-'+detail.volume;
  logPage(key,detail.page,{total:book.volumes.find(volume=>volume.id===detail.volume)?.count});
 });
 window.addEventListener('shelf:audio',({detail})=>logTrack(detail.book,detail.track.id));

 document.addEventListener('DOMContentLoaded',()=>{
  if(appReader){fromAddress();window.addEventListener('hashchange',()=>setTimeout(fromAddress));}
  if(matn){fromMatn();window.addEventListener('book-search:page',fromMatn);}
 });
})();
