'use strict';
// The wirds of each book, with their page in the mudarasa app.
(()=>{
 const {ar,escape,icon}=window.maktabatukHome,{get}=window.maktabatukBooks,keys=['sira','zad','badriyun'];
 const books=document.getElementById('study-books'),list=document.getElementById('study-wirds');
 function render(){
  const asked=new URLSearchParams(location.search).get('book'),book=get(keys.includes(asked)?asked:'sira');
  document.title='مدارسة '+book.title+' | مكتبتك';
  books.innerHTML=keys.map(key=>'<button type="button" data-book="'+key+'" aria-pressed="'+(key===book.key)+'">'+escape(get(key).title)+'</button>').join('');
  list.innerHTML=book.sections.map(section=>'<div class="section-row"><a id="study-wird-'+section.number+'" href="'+book.studyHref(section)+'"><span class="section-mark">'+ar(section.number)+'</span><span><strong>'+escape(section.title)+'</strong><small>من الصفحة '+ar(section.from)+' إلى الصفحة '+ar(section.to)+'</small></span>'+icon('out')+'</a></div>').join('');
 }
 books.addEventListener('click',event=>{const button=event.target.closest('[data-book]');if(button){history.pushState(null,'','study?book='+button.dataset.book);render();}});
 window.addEventListener('popstate',render);render();
})();
