'use strict';
(()=>{
 const reader=window.shelfReader,chapters=window.shelfChapterNavigation,book=reader?.book;
 if(!book?.studySlug||!chapters?.sections?.length)return;
 function hrefFor(section){
  if(!Number.isInteger(section?.number)||section.number<=0)return null;
  return 'https://mudarasat-kutub.vercel.app/#/'+encodeURIComponent(book.studySlug)+'/summaries/section-'+String(section.number).padStart(2,'0');
 }
 const link=document.createElement('a');link.id='shelf-reading-study';link.className='shelf-study-link';link.target='_blank';link.rel='noopener noreferrer';link.hidden=true;
 document.querySelector('.toolbar').append(link);
 function sync(){
  const section=chapters.sections[chapters.currentIndex()],href=hrefFor(section);
  link.hidden=!href;
  if(href){link.href=href;link.textContent='مدارسة '+section.title+' ↖';link.setAttribute('aria-label','مدارسة '+section.title);}
  else{link.removeAttribute('href');link.removeAttribute('aria-label');}
 }
 window.addEventListener('shelf:page',sync);window.addEventListener('shelf:chapter',sync);sync();
})();
