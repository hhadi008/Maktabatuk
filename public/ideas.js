'use strict';
// Summaries by subject, with links to the pages. Addresses: ideas?book=shamael, ideas?book=shamael#event-4.
(()=>{
 const {ar,escape,icon}=window.maktabatukHome,{get}=window.maktabatukBooks,main=document.getElementById('main');
 const asked=new URLSearchParams(location.search).get('book'),key=['sira','zad','shamael'].includes(asked)?asked:'sira',book=get(key);
 const range=pages=>{const first=pages[0],last=pages.at(-1);return first===last?book.pageName(first):book.pageName(first)+' إلى '+ar(book.printed(last));};
 const sources=pages=>'<p class="sources">'+[...new Set(pages)].map(page=>'<a href="'+book.readHref(page)+'">'+book.short(page)+'</a>').join('')+'</p>';
 function render(){
  const {list,earlier}=window.maktabatukIdeas,address=location.hash.match(/^#(event|idea)-(\d+)$/);
  const id=address&&(address[1]==='event'?Number(address[2]):earlier?.[address[2]-1]),index=list.findIndex(idea=>idea.id===id),idea=list[index];
  const back='<a class="icon-button" href="'+(idea?'ideas?book='+key+'#all':'book?id='+key)+'" aria-label="رجوع">'+icon('back')+'</a>';
  if(!idea){
   main.innerHTML=back+'<h1>المدارسة</h1><p>'+escape(book.title)+'</p><nav class="light-list" aria-label="الموضوعات">'+list.map((item,number)=>'<div class="section-row"><a href="#event-'+item.id+'"><span class="section-mark">'+ar(number+1)+'</span><span><strong>'+escape(item.title)+'</strong><small>'+range(item.pages)+'</small></span></a></div>').join('')+'</nav>';
   document.title='المدارسة | '+book.title;
  }else{
   const step=(target,label,name)=>target?'<a class="button" href="#event-'+target.id+'">'+(name==='back'?icon('back'):'')+label+(name==='next'?icon('next'):'')+'</a>':'';
   main.innerHTML=back+'<h1>'+escape(idea.title)+'</h1><p>'+escape(book.title)+'، '+range(idea.pages)+'</p><article class="idea"><p>'+escape(idea.text)+'</p>'+sources(idea.pages)+idea.sections.map(section=>'<section><h2>'+escape(section.title)+'</h2><p>'+escape(section.text)+'</p>'+sources(section.pages)+'</section>').join('')+'</article><nav class="actions" aria-label="التنقل بين الموضوعات">'+step(list[index-1],'السابق','back')+step(list[index+1],'التالي','next')+'</nav>';
   document.title=idea.title+' | '+book.title;
  }
  scrollTo(0,0);
 }
 const script=document.createElement('script');script.src='ideas-'+key+'.js?v=72-1';
 script.onload=()=>{render();window.addEventListener('hashchange',render);};
 script.onerror=()=>{main.innerHTML='<h1>المدارسة</h1><p>تعذر تحميل الملخصات. تحقق من الاتصال ثم أعد فتح الصفحة.</p>';};
 document.head.append(script);
})();
