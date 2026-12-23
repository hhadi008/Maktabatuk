'use strict';
// The page of one book: cover, where to resume, and its wirds, chapters or volumes. Address: book?id=badriyun.
(()=>{
 const {ar,icon,escape,cover,started,works,minutes}=window.maktabatukHome,{get}=window.maktabatukBooks,log=window.maktabatukReadingLog;
 const main=document.getElementById('main'),work=works.get(new URLSearchParams(location.search).get('id'));
 if(!work){main.innerHTML='<div class="missing"><h1>الكتاب غير موجود</h1><a class="button primary" href="library">العودة إلى المكتبة</a></div>';return;}
 const several=work.volumes.length>1,first=work.volumes[0],begun=started().filter(book=>work.volumes.some(volume=>volume.key===book.key)),last=begun[0];
 // The volume whose contents are shown: the last one read.
 let shown=work.volumes.find(volume=>volume.key===last?.key)||first;
 const withContents=work.volumes.filter(volume=>get(volume.key)?.sections.length);
 const count=(number,one,two,few,many)=>number===1?one:number===2?two:ar(number)+' '+(number%100>=3&&number%100<=10?few:many);
 const counted={'الأوراد':number=>count(number,'ورد واحد','وردان','أوراد','وردًا'),'الأبواب':number=>count(number,'باب واحد','بابان','أبواب','بابًا'),'الحروف':number=>count(number,'حرف واحد','حرفان','حروف','حرفًا'),'الفصول':number=>count(number,'فصل واحد','فصلان','فصول','فصلًا')};
 const button=(href,name,label,style='')=>href?'<a class="button '+style+'" href="'+escape(href)+'">'+(name?icon(name):'')+label+'</a>':'';

 function sections(volume){
  const book=get(volume.key),position=begun.find(item=>item.key===volume.key),current=position?.page?book.sectionAt(position.page):null,done=log.finished(volume.key),heard=book.sections.filter(section=>section.track).length,numbered=book.sections.filter(section=>book.wirds?section.number:true);
  return '<div class="list-head"><h2>'+book.unit.many+'</h2><p>'+counted[book.unit.many](numbered.length)+(heard?heard===numbered.length?'، كلها مسموعة':'، '+ar(heard)+' مسموعة':'')+'</p></div>'+book.sections.map(section=>{
   return '<div class="section-row"'+(section===current?' data-current':'')+'><a href="'+escape(book.readHref(section.start))+'"'+(section===current?' aria-current="true"':'')+'><span class="section-mark">'+(done.includes(section.number)?'<span role="img" aria-label="مكتمل">'+icon('check')+'</span>':section.number?ar(section.number):'')+'</span><span><strong>'+escape(section.title)+'</strong><small>'+book.rangeOf(section)+(section.track?.seconds?'، '+minutes(section.track.seconds):'')+'</small></span></a>'+(section.track?'<a class="icon-button" href="'+escape(book.listenHref(section.track))+'" aria-label="استماع '+escape(section.title)+'">'+icon('listen')+'</a>':'')+'</div>';
  }).join('');
 }
 function volumes(){
  return '<div class="list-head"><h2>المجلدات</h2></div>'+work.volumes.map(volume=>{
   const position=begun.find(item=>item.key===volume.key),book=get(volume.key);
   return '<div class="section-row"'+(position&&position===last?' data-current':'')+'><a href="'+escape(position?position.read:volume.read)+'"><span class="section-mark"></span><span><strong>'+escape(volume.edition||volume.title)+'</strong><small>'+(position?.page?'توقفت عند '+book.short(position.page)+' من '+ar(book.printed(book.last)):ar(book.data.count)+' صفحة')+'</small></span></a></div>';
  }).join('');
 }
 function render(){
  const book=get(shown.key),position=begun.find(item=>item.key===shown.key);
  const read=position?position.read:shown.read,listen=position?.listen||shown.listen;
  const label=!book?'القراءة':position?.page?'متابعة من '+book.short(position.page):'بدء القراءة';
  const author=first.author.split(' · '),external=(href,text)=>href?'<a href="'+escape(href)+'" target="_blank" rel="noopener noreferrer">'+text+'</a>':'';
  const search=book&&position?.page?read.replace(/(\?[^#]*)?(#.*)?$/,(all,query,hash)=>(query?query+'&':'?')+'search='+(hash||'')):book?shown.read.replace(/(\?[^#]*)?(#.*)?$/,(all,query,hash)=>(query?query+'&':'?')+'search='+(hash||'')):null;
  main.innerHTML='<div class="book-head"><a class="icon-button" href="library" aria-label="رجوع إلى المكتبة">'+icon('back')+'</a>'+cover(work.id,work.title)+'<h1>'+escape(several?work.title:first.title)+'</h1><p>'+escape(author[0])+'</p>'+(author[1]||!several&&first.subtitle?'<p class="soft">'+escape(author[1]||first.subtitle)+'</p>':'')+
   (withContents.length>1?'<div class="chips" role="group" aria-label="اختر المجلد">'+work.volumes.map(volume=>'<button type="button" data-volume="'+volume.key+'" aria-pressed="'+(volume===shown)+'">'+escape(volume.edition||volume.title)+'</button>').join('')+'</div>':'')+
   '<div class="book-actions">'+button(read,'',label,'primary')+'<div class="actions">'+button(listen,'listen','استماع')+button(shown.study||book?.ideasHref,'study','مدارسة')+button(search,'search','بحث')+(first.category==='maajim'?button('maajim','search','بحث في المعاجم'):'')+'</div></div></div>'+
   (withContents.length?'<section class="light-list">'+(get(shown.key).sections.length?sections(shown):'')+'</section>':several?'<section class="light-list">'+volumes()+'</section>':'')+
   (book?'<p class="book-links">'+external(book.pdf,book.data.pages==='archive'?'مصدر الصور':'الكتاب بصيغة PDF')+external(book.recordingSource,'مصدر التسجيلات')+'</p>':'');
  document.title=work.title+' | مكتبتك';
 }
 main.addEventListener('click',event=>{const chip=event.target.closest('[data-volume]');if(chip){shown=work.volumes.find(volume=>volume.key===chip.dataset.volume);render();main.querySelector('[data-volume="'+shown.key+'"]').focus();}});
 render();
})();
