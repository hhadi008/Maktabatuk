'use strict';
// Search in the dictionaries. Address: maajim?q=كتب, and &in=ayn for one dictionary.
(()=>{
 const {ar,icon,escape,readHref}=window.maktabatukHome,{navigation,books}=window.maktabatukCatalogue;
 const $=id=>document.getElementById(id),BOOKS=['mufradat','nihaya','maqayis','ayn'],MORE=20,LONG=420;
 const about=new Map(BOOKS.map(id=>[id,books.find(book=>book.cover===id)]));
 const entryOf=(id,volume)=>navigation.find(entry=>entry.key===(id==='mufradat'?id:id+'-'+volume));
 const place=(id,volume,page)=>(id==='mufradat'?'':'ج '+ar(volume)+'، ')+'ص '+ar(page);
 const state={query:'',book:'',found:null,texts:{},id:0,limit:{},textOpen:false};
 let worker=null;

 $('maajim-filters').innerHTML='<button type="button" data-book="">الكل</button>'+BOOKS.map(id=>'<button type="button" data-book="'+id+'">'+escape(about.get(id).coverTitle)+'</button>').join('');
 $('maajim-books').innerHTML=BOOKS.map(id=>'<a href="book?id='+id+'"><strong>'+escape(about.get(id).coverTitle)+'</strong><span>'+escape(about.get(id).author)+'</span></a>').join('');

 function ask(message){
  if(!worker){
   worker=new Worker('maajim-worker.js?v=73-2');
   worker.onmessage=({data})=>{
    if(data.id!==state.id)return;
    if(data.type==='entries'){state.found=data;if(!data.failed&&!data.entries.length)searchTexts();}
    else state.texts[data.book]=data;
    render();
   };
   worker.onerror=()=>{worker.terminate();worker=null;state.found={failed:true};render();};
  }
  worker.postMessage({id:state.id,...message});
 }
 function search(query){
  Object.assign(state,{query:query.trim().replace(/\s+/g,' '),found:null,texts:{},limit:{},textOpen:false});state.id++;
  document.title=(state.query?state.query+' | ':'')+'البحث في المعاجم | مكتبتك';
  if(state.query.replace(/[\u064b-\u065f\u0670\s]/g,'').length<2){state.found=state.query?{short:true}:null;render();return;}
  // Several words are looked for as they are, in the text.
  if(state.query.includes(' ')){state.found={entries:[],others:[],root:null};searchTexts();}else ask({type:'entries',query:state.query});
  render();
 }
 function searchTexts(){
  state.textOpen=true;
  for(const book of BOOKS)if(!state.texts[book]){state.texts[book]={loading:true};ask({type:'text',query:state.query,book,limit:MORE});}
 }

 // The entry, cut when it is long.
 function card(entry){
  const {book,volume,page,names,text}=entry,address=escape(readHref(entryOf(book,volume),page));
  const cut=text.length>LONG+120?text.lastIndexOf(' ',LONG):text.length;
  return '<article class="entry"><header><h3>'+escape(names.join('، '))+'</h3><p>'+escape(about.get(book).coverTitle)+'، '+place(book,volume,page)+'</p></header>'+
   '<p class="entry-text">'+escape(text.slice(0,cut)||'نص هذه المادة في صفحة الكتاب.')+(cut<text.length?'<span class="ellipsis">…</span><span hidden>'+escape(text.slice(cut))+'</span>':'')+'</p>'+
   '<div class="entry-actions">'+(cut<text.length?'<button type="button" data-more aria-expanded="false">المادة كاملة</button>':'')+'<a href="'+address+'">'+icon('read')+'صفحة الكتاب</a></div></article>';
 }
 function textResults(book){
  const found=state.texts[book],title=escape(about.get(book).coverTitle);
  if(!found||found.loading)return '<section class="text-results"><h3>'+title+'</h3><p class="note">جارٍ البحث…</p></section>';
  if(found.failed)return '<section class="text-results"><h3>'+title+'</h3><p class="note">تعذر تحميل نص المعجم. تحقق من الاتصال ثم أعد المحاولة.</p></section>';
  return '<section class="text-results"><h3>'+title+'</h3><p class="note">'+(found.total?'المواضع: '+ar(found.total)+'، في '+ar(found.pages)+' من الصفحات':'لا نتائج')+'</p>'+found.results.map(row=>
   '<a class="text-result" href="'+escape(readHref(entryOf(book,row.volume),row.page))+'"><strong>'+place(book,row.volume,row.page)+'</strong><span>'+escape(row.before)+'<mark>'+escape(row.match)+'</mark>'+escape(row.after)+'</span></a>').join('')+
   (found.pages>found.results.length?'<button type="button" class="button" data-next="'+book+'">نتائج أخرى</button>':'')+'</section>';
 }
 function render(){
  const {found,query,book}=state,status=$('maajim-status');
  for(const button of $('maajim-filters').children)button.setAttribute('aria-pressed',String(button.dataset.book===book));
  $('maajim-intro').hidden=!!query;$('maajim-filters').hidden=!query;
  const shown=(found?.entries||[]).filter(entry=>!book||entry.book===book);
  status.textContent=!query?'':found?.short?'اكتب حرفين على الأقل.':!found?'جارٍ البحث…':found.failed?'تعذر تحميل المعاجم. تحقق من الاتصال ثم أعد المحاولة.':
   found.root?(shown.length?'الجذر: '+found.root+'، المواد: '+ar(shown.length):'لا توجد مادة «'+found.root+'» في هذا المعجم.'):query.includes(' ')?'':'لم نجد جذر «'+query+'». هذه مواضع الكلمة في نصوص المعاجم.';
  $('maajim-roots').innerHTML=found?.others?.length?'<span>هل تقصد؟</span>'+found.others.map(root=>'<button type="button" data-root="'+escape(root)+'">'+escape(root)+'</button>').join(''):'';
  $('maajim-entries').innerHTML=shown.map(card).join('');
  const ready=query&&found&&!found.failed&&!found.short;
  $('maajim-texts').innerHTML=!ready?'':state.textOpen?'<h2>«'+escape(query)+'» في نصوص المعاجم</h2>'+BOOKS.filter(id=>!book||id===book).map(textResults).join(''):
   '<button type="button" class="button" data-texts>'+icon('search')+'ابحث عن «'+escape(query)+'» في نصوص المعاجم كلها</button>';
 }

 // --- Address ---
 function address(){return 'maajim'+(state.query?'?q='+encodeURIComponent(state.query)+(state.book?'&in='+state.book:''):'');}
 function fromAddress(){
  const params=new URLSearchParams(location.search),book=params.get('in');
  state.book=BOOKS.includes(book)?book:'';$('maajim-query').value=params.get('q')||'';search($('maajim-query').value);
 }
 function go(query){
  $('maajim-query').value=query;search(query);
  if(location.pathname.split('/').pop()+location.search!==address())history.pushState(null,'',address());
 }
 $('maajim-form').addEventListener('submit',event=>{event.preventDefault();$('maajim-query').blur();go($('maajim-query').value);});
 $('main').addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;
  const {book,root,next}=button.dataset;
  if(book!==undefined){state.book=book;history.replaceState(null,'',address());render();}
  else if(root){go(root);$('maajim-query').focus({preventScroll:true});scrollTo(0,0);}
  else if(button.dataset.example)go(button.dataset.example);
  else if(next){state.limit[next]=(state.limit[next]||MORE)+MORE;ask({type:'text',query:state.query,book:next,limit:state.limit[next]});}
  else if('texts' in button.dataset){searchTexts();render();}
  else if('more' in button.dataset){
   const open=button.getAttribute('aria-expanded')!=='true',text=button.closest('.entry').querySelector('.entry-text');
   text.querySelector('.ellipsis').hidden=open;text.lastElementChild.hidden=!open;button.setAttribute('aria-expanded',String(open));button.textContent=open?'اختصار':'المادة كاملة';
  }
 });
 window.addEventListener('popstate',fromAddress);
 fromAddress();
})();
