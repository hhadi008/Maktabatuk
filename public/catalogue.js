'use strict';
// The library: works (volumes grouped), search, filters, and a sheet with the actions of one work.
(()=>{
 const root=document.getElementById('catalogue');if(!root)return;
 const {categories,academySections,books,navigation}=window.maktabatukCatalogue;
 const {ar,icon,escape,cover}=window.maktabatukHome;
 const sameWork={zad2:'zad','tabaqat-women':'tabaqat'},works=new Map();
 const academyOrder=academySections.flatMap(section=>section.covers);
 for(const book of books){
  const id=sameWork[book.cover]||book.cover;
  if(!works.has(id))works.set(id,{id,title:book.coverTitle,author:book.author.split(' · ')[0],category:book.category,volumes:[]});
  works.get(id).volumes.push(book);
 }
 const index=navigation.find(entry=>entry.key==='hisham-index');
 if(index)works.get('hisham').volumes.push({title:index.title,edition:'الفهارس',read:index.read});
 const list=[...works.values()];
 const heard=work=>work.volumes.some(volume=>volume.listen);
 const counted=work=>{const n=work.volumes.filter(volume=>volume.edition!=='الفهارس').length;return n===1?'':n===2?(work.volumes[0].edition?.startsWith('الجزء')?'جزآن':'مجلدان'):ar(n)+' مجلدات';};
 // Search ignores vowel marks, hamza forms and the article.
 const plain=text=>text.normalize('NFD').replace(/[\u064B-\u065F\u0670]/g,'').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/(^|\s)ال/g,'$1');
 const haystack=new Map(list.map(work=>[work.id,plain([work.title,work.author,...work.volumes.flatMap(volume=>[volume.title,volume.author||'',volume.subtitle||''])].join(' '))]));
 const filters=[['all','الكل'],['sira','السيرة'],['academy','الباجي'],['listen','فيه استماع']];
 let filter='all',query='';

 root.innerHTML='<div class="catalogue-tools"><label class="search-field">'+icon('search')+'<input type="search" id="catalogue-search" placeholder="ابحث بالكتاب أو المؤلف" aria-label="البحث بالكتاب أو المؤلف" autocomplete="off"></label><div class="chips" role="group" aria-label="تصفية الكتب">'+filters.map(([id,label])=>'<button type="button" data-filter="'+id+'">'+label+'</button>').join('')+'</div></div><div id="catalogue-shelves"></div><p id="catalogue-empty" class="empty" role="status"></p><dialog id="work-sheet" class="sheet" aria-labelledby="work-title"></dialog>';
 const shelves=document.getElementById('catalogue-shelves'),empty=document.getElementById('catalogue-empty'),sheet=document.getElementById('work-sheet');

 function card(work){
  return '<button type="button" class="work" data-work="'+work.id+'" aria-haspopup="dialog">'+cover(work.id,work.title)+'<span class="work-title">'+escape(work.title)+'</span><span class="work-note">'+escape(work.author)+'</span>'+(counted(work)?'<span class="work-note">'+counted(work)+'</span>':'')+(heard(work)?'<span class="work-note heard">'+icon('listen')+'مع استماع</span>':'')+'</button>';
 }
 function render(){
  const words=plain(query.trim());
  const shown=list.filter(work=>(filter==='all'||(filter==='listen'?heard(work):work.category===filter))&&haystack.get(work.id).includes(words));
  shelves.innerHTML=Object.entries(categories).map(([category,title])=>{
   const items=shown.filter(work=>work.category===category);if(!items.length)return '';
   if(category==='academy')items.sort((a,b)=>academyOrder.indexOf(a.id)-academyOrder.indexOf(b.id));
   return '<section class="shelf" aria-labelledby="shelf-'+category+'"><h2 id="shelf-'+category+'">'+title+'</h2><div class="works">'+items.map(card).join('')+'</div></section>';
  }).join('');
  empty.textContent=shown.length?'':'لا يوجد كتاب بهذا الاسم. جرّب اسم المؤلف.';
  for(const button of root.querySelectorAll('[data-filter]'))button.setAttribute('aria-pressed',String(button.dataset.filter===filter));
 }
 function openSheet(work){
  const several=work.volumes.length>1,first=work.volumes[0];
  sheet.innerHTML='<button type="button" class="icon-button" data-close aria-label="إغلاق">'+icon('close')+'</button><div class="sheet-head">'+cover(work.id,work.title)+'<h2 id="work-title">'+escape(several?work.title:first.title)+'</h2><p>'+escape(first.author)+'</p>'+(!several&&first.subtitle?'<p>'+escape(first.subtitle)+'</p>':'')+'</div>'+work.volumes.map(volume=>{
   const name=several?(volume.edition||volume.title):'';
   const action=(href,kind,label,style)=>href?'<a class="button '+style+'" href="'+escape(href)+'"'+(name?' aria-label="'+escape(label+'، '+volume.title)+'"':'')+'>'+icon(kind)+label+'</a>':'';
   return '<div class="volume">'+(name?'<h3>'+escape(name)+'</h3>':'')+'<div class="actions">'+action(volume.read,'read','القراءة','primary')+action(volume.listen,'listen','الاستماع','plain')+action(volume.study,'study','المدارسة','plain')+'</div></div>';
  }).join('');
  sheet.showModal();
 }
 root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(event.target===sheet||button?.hasAttribute('data-close')){sheet.close();return;}
  if(button?.dataset.work)openSheet(works.get(button.dataset.work));
  if(button?.dataset.filter){filter=button.dataset.filter;if(document.body.dataset.page==='library')history.replaceState(null,'',location.pathname+location.search+(filter==='all'?'':'#'+filter));render();}
 });
 document.getElementById('catalogue-search').addEventListener('input',event=>{query=event.target.value;render();});
 // Existing addresses such as library#academy open the matching filter.
 function fromAddress(){const hash=location.hash.slice(1);filter=hash==='mutun'?'academy':filters.some(([id])=>id===hash)?hash:'all';render();}
 if(document.body.dataset.page==='library'){window.addEventListener('hashchange',fromAddress);fromAddress();}else render();
})();
