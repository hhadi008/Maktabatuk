'use strict';
(()=>{
 const siraSections=[[5,33],[34,61],[62,91],[92,116],[117,152],[153,183],[184,211],[212,243],[244,271],[272,303],[304,326],[327,353],[354,384],[385,450]];
 function target(book,track){
  if(!track)return null;
  const section=book==='zad'?(Number.isInteger(track.id)&&track.id>=1?track.id:0):book==='sira'?siraSections.findIndex(([start,end])=>track.startPrintedPage>=start&&track.endPrintedPage<=end)+1:0;
  return section?'https://mudarasat-kutub.vercel.app/#/'+(book==='zad'?'zad-el-maad':'al-mukhtasar')+'/summaries/section-'+String(section).padStart(2,'0'):null;
 }
 window.listeningStudyTarget=target;
 const get=id=>document.getElementById(id);if(!get('zad-listening-study'))return;
 const ar=n=>Number(n).toLocaleString('ar-u-nu-arab');
 function selected(book){
  const tracks=book==='zad'?zadRecordings:bookRecordings,audio=get(book==='zad'?'zad-audio':'book-audio');
  const explicit=location.hash.match(book==='zad'?/^#zad-listen-(\d+)$/:/^#listen-(\d+)$/);
  if(explicit)return tracks.find(track=>track.id===Number(explicit[1]))||tracks[0];
  const file=audio.getAttribute('data-source-file');if(file){const track=tracks.find(track=>track.file===file);if(track)return track;}
  try{const id=JSON.parse(localStorage.getItem(book==='zad'?'modarassat-sira.zad-ordered-63.selected':'modarassat-sira.book-audio.selected'));return tracks.find(track=>track.id===id)||tracks[0];}catch{return tracks[0];}
 }
 function sync(){
  const page=Number(location.hash.match(/^#zad-page-(\d+)$/)?.[1]);
  const readingTrack=zadRecordings.find(track=>page>=track.startPrintedPage&&page<=track.endPrintedPage);
  const readingStudy=get('zad-reading-study'),readingHref=target('zad',readingTrack);
  readingStudy.hidden=!readingHref;
  if(readingHref)readingStudy.setAttribute('href',readingHref);else readingStudy.removeAttribute('href');

  for(const book of ['zad','sira']){
   const track=selected(book),link=get(book+'-listening-study'),href=target(book,track);
   link.hidden=!href;link.textContent='مدارسة '+track.title+' ↖';
   if(href)link.setAttribute('href',href);else link.removeAttribute('href');
   if(book==='sira'){
    get('sira-listening-wird-title').textContent=track.title;
    const reading=get('sira-back-to-reading');reading.href=get('reading-nav-link').getAttribute('href')||'#book-page-'+track.startPrintedPage;
    const page=reading.getAttribute('href').match(/#book-page-(\d+)/)?.[1]||track.startPrintedPage;
    reading.textContent='قراءة '+track.title+' · ص '+ar(page);
   }
  }
 }
 const observer=new MutationObserver(sync);
 for(const id of ['zad-audio','book-audio'])observer.observe(get(id),{attributes:true,attributeFilter:['data-source-file']});
 observer.observe(get('reading-nav-link'),{attributes:true,attributeFilter:['href']});
 window.addEventListener('hashchange',sync);sync();
})();
