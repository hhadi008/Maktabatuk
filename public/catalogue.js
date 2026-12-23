'use strict';
// The library: works (volumes grouped), search and filters. A work opens its own page.
(()=>{
 const root=document.getElementById('catalogue');if(!root)return;
 const {categories,academySections}=window.maktabatukCatalogue;
 const {ar,icon,escape,cover,works}=window.maktabatukHome;
 const academyOrder=academySections.flatMap(section=>section.covers),list=[...works.values()];
 const heard=work=>work.volumes.some(volume=>volume.listen);
 const counted=work=>{const n=work.volumes.filter(volume=>volume.edition!=='الفهارس').length;return n===1?'':n===2?(work.volumes[0].edition?.startsWith('الجزء')?'جزآن':'مجلدان'):ar(n)+' مجلدات';};
 // Search ignores vowel marks, hamza forms and the article.
 const plain=text=>text.normalize('NFD').replace(/[\u064B-\u065F\u0670]/g,'').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/(^|\s)ال/g,'$1');
 const haystack=new Map(list.map(work=>[work.id,plain([work.title,work.author,...work.volumes.flatMap(volume=>[volume.title,volume.author||'',volume.subtitle||''])].join(' '))]));
 const filters=[['all','الكل'],['sira','السيرة'],['academy','الباجي'],['maajim','المعاجم'],['listen','فيه استماع']];
 let filter='all',query='';

 root.innerHTML='<div class="catalogue-tools"><label class="search-field">'+icon('search')+'<input type="search" id="catalogue-search" placeholder="ابحث بالكتاب أو المؤلف" aria-label="البحث بالكتاب أو المؤلف" autocomplete="off"></label><div class="chips" role="group" aria-label="تصفية الكتب">'+filters.map(([id,label])=>'<button type="button" data-filter="'+id+'">'+label+'</button>').join('')+'</div></div><div id="catalogue-shelves"></div><p id="catalogue-empty" class="empty" role="status"></p>';
 const shelves=document.getElementById('catalogue-shelves'),empty=document.getElementById('catalogue-empty');

 function card(work){
  return '<a class="work" href="book?id='+work.id+'">'+cover(work.id,work.title)+'<span class="work-title">'+escape(work.title)+'</span><span class="work-note">'+escape(work.author)+'</span>'+(counted(work)?'<span class="work-note">'+counted(work)+'</span>':'')+(heard(work)?'<span class="work-note heard">'+icon('listen')+'مع استماع</span>':'')+'</a>';
 }
 function render(){
  const words=plain(query.trim());
  const shown=list.filter(work=>(filter==='all'||(filter==='listen'?heard(work):work.category===filter))&&haystack.get(work.id).includes(words));
  shelves.innerHTML=Object.entries(categories).map(([category,title])=>{
   const items=shown.filter(work=>work.category===category);if(!items.length)return '';
   if(category==='academy')items.sort((a,b)=>academyOrder.indexOf(a.id)-academyOrder.indexOf(b.id));
   return '<section class="shelf" aria-labelledby="shelf-'+category+'"><h2 id="shelf-'+category+'">'+title+'</h2>'+(category==='maajim'?'<a class="shelf-search" href="maajim">'+icon('search')+'ابحث عن كلمة في المعاجم</a>':'')+'<div class="works">'+items.map(card).join('')+'</div></section>';
  }).join('');
  empty.innerHTML=shown.length?'':'لا يوجد كتاب بهذا الاسم. جرّب اسم المؤلف، أو <a href="maajim?q='+encodeURIComponent(query.trim())+'">ابحث عن «'+escape(query.trim())+'» في المعاجم</a>.';
  for(const button of root.querySelectorAll('[data-filter]'))button.setAttribute('aria-pressed',String(button.dataset.filter===filter));
 }
 root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(button?.dataset.filter){filter=button.dataset.filter;if(document.body.dataset.page==='library')history.replaceState(null,'',location.pathname+location.search+(filter==='all'?'':'#'+filter));render();}
 });
 document.getElementById('catalogue-search').addEventListener('input',event=>{query=event.target.value;render();});
 // Existing addresses such as library#academy open the matching filter.
 function fromAddress(){const hash=location.hash.slice(1);filter=hash==='mutun'?'academy':filters.some(([id])=>id===hash)?hash:'all';render();}
 if(document.body.dataset.page==='library'){window.addEventListener('hashchange',fromAddress);fromAddress();}else render();
})();
