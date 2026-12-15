'use strict';
(()=>{
 const get=id=>document.getElementById(id),ar=n=>Number(n).toLocaleString('ar-u-nu-arab');
 const key=(book,id)=>'modarassat-sira.reading.'+(book==='zad'?'zad-ordered-63':book)+'.wird-'+id;
 function read(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}}
 function remember(book,track,page){try{localStorage.setItem(key(book,track.id),JSON.stringify(page));}catch{}}
 function within(track,page){return Number.isInteger(page)&&page>=(track.startPrintedPage||5)&&page<=track.endPrintedPage;}
 function currentTrack(book){
  const tracks=book==='zad'?zadRecordings:bookRecordings;
  const match=location.hash.match(book==='zad'?/^#zad-listen-(\d+)$/:/^#listen-(\d+)$/);
  if(match){const explicit=tracks.find(track=>track.id===Number(match[1]));if(explicit)return explicit;}
  const source=get(book==='zad'?'zad-audio':'book-audio').getAttribute('data-source-file')||get(book==='zad'?'zad-audio':'book-audio').getAttribute('src');
  return tracks.find(track=>track.file===source)||tracks.find(track=>track.id===read(book==='zad'?'modarassat-sira.zad-ordered-63.selected':'modarassat-sira.book-audio.selected'))||tracks[0];
 }
 function pageHashFor(book,page){
  if(book==='zad')return additionalBook.pages.some(item=>item.number===page)?'#zad-page-'+page:null;
  return pageUnits.some(item=>item.bookNumber===page)?'#book-page-'+page:null;
 }
 function sync(){
  const book=get('book-choice').value;if(book==='shamael')return;const track=currentTrack(book);if(!track)return;
  const listening=book==='zad'?/^#zad-listen(?:-\d+)?$/.test(location.hash):/^#listen(?:-\d+)?$/.test(location.hash);
  const reading=get('reading-nav-link').getAttribute('aria-current')==='page';
  const current=book==='zad'?currentZadPage:bookPage(currentPage);
  if(reading&&within(track,current))remember(book,track,current);
  if(!listening)return;
  const saved=read(key(book,track.id));
  const target=within(track,current)?current:within(track,saved)?saved:track.startPrintedPage||5;
  const targetHash=pageHashFor(book,target);
  const href=targetHash||(book==='zad'?'#zad-listen-':'#listen-')+track.id;
  get('reading-nav-link').setAttribute('href',href);
  // The mobile navigation may already have synchronized during the route change.
  get('mobile-reading-link').setAttribute('href',href);
  if(book==='zad'){
   const link=get('zad-back-to-reading');link.setAttribute('href',href);
   link.textContent=targetHash?'قراءة '+track.title+' · ص '+ar(target):'صفحات هذا الورد غير متاحة بعد';
   if(targetHash)link.removeAttribute('aria-disabled');else link.setAttribute('aria-disabled','true');
  }
 }
 window.addEventListener('hashchange',sync);
 const observer=new MutationObserver(sync);
 for(const id of ['book-audio','zad-audio'])observer.observe(get(id),{attributes:true,attributeFilter:['src','data-source-file']});
 sync();
})();
