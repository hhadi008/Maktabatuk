'use strict';
(()=>{
 const get=id=>document.getElementById(id),ar=n=>Number(n).toLocaleString('ar-u-nu-arab');
 const book=(window.shelfBooks||[]).find(b=>b.id===new URLSearchParams(location.search).get('book'));
 if(!book){get('book-error').hidden=false;document.querySelector('.reader').hidden=true;return;}
 const category=['risala','mutammima'].includes(book.id)?'academy':'sira',categoryTitle=category==='academy'?'مقررات أكاديمية الباجي':'السيرة النبوية';
 for(const link of document.querySelectorAll('a[href="library#sira"]')){link.href='library#'+category;if(!link.classList.contains('brand'))link.textContent=link.closest('footer')?'العودة إلى '+categoryTitle:categoryTitle;}
 document.querySelector('.eyebrow').textContent=categoryTitle;
 if(book.pdf){const pdfLink=document.createElement('a');pdfLink.href=book.pdf;pdfLink.target='_blank';pdfLink.rel='noopener';pdfLink.textContent='فتح ملف PDF ↗';document.querySelector('.toolbar').append(pdfLink);}
 document.title=book.title+' | مكتبتك';get('book-title').textContent=book.title;get('book-author').textContent=book.author;get('book-subtitle').textContent=book.subtitle;get('menu-author').textContent=book.author;
 const otherBooks=[['sira','المختصر من صحيح السيرة','./#book-page-5'],['zad','زاد المعاد','./#zad-page-5'],['shamael','شرح الشمائل المحمدية','./#shamael-page-1'],['iksir','الإكسير','iksir'],['waraqat','متن الورقات','waraqat'],['nukhbah','نخبة الفكر في مصطلح أهل الأثر','nukhbah']];
 const bookRoutes=new Map(otherBooks.map(([id,title,url])=>[id,url]));
 for(const [id,title] of otherBooks)get('reader-book-choice').append(new Option(title,id));
 for(const item of window.shelfBooks){get('reader-book-choice').append(new Option(item.title,item.id));bookRoutes.set(item.id,'shelf?book='+encodeURIComponent(item.id));}
 get('reader-book-choice').value=book.id;get('reader-book-choice').onchange=()=>{location.href=bookRoutes.get(get('reader-book-choice').value);};
 const mobileMenu=matchMedia('(max-width:760px)');let menuOpen=false;
 function setMenu(open){menuOpen=open&&mobileMenu.matches;get('reader-menu').classList.toggle('is-open',menuOpen);get('menu-shade').hidden=!menuOpen;get('menu-toggle').setAttribute('aria-expanded',String(menuOpen));document.body.classList.toggle('menu-open',menuOpen);if(menuOpen)get('menu-close').focus();}
 get('menu-toggle').onclick=()=>setMenu(!menuOpen);get('menu-close').onclick=()=>{setMenu(false);get('menu-toggle').focus();};get('menu-shade').onclick=()=>{setMenu(false);get('menu-toggle').focus();};
 mobileMenu.addEventListener('change',()=>setMenu(false));
 document.addEventListener('keydown',event=>{if(!menuOpen)return;if(event.key==='Escape'){setMenu(false);get('menu-toggle').focus();}else if(event.key==='Tab'){const controls=[...get('reader-menu').querySelectorAll('a[href],button,select')].filter(el=>el.getClientRects().length&&!el.disabled);const first=controls[0],last=controls.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}});
 const key='modarassat-sira.shelf.'+book.id+'.reading';
 const readProgress=name=>{try{return JSON.parse(localStorage.getItem(name)||'{}')||{};}catch{return {};}};
 const writeProgress=(name,value)=>{try{localStorage.setItem(name,JSON.stringify(value));}catch{}};
 const original=readProgress(key),saved=shelfProgress.migrate(book,original);
 if(saved.volume&&saved.page&&!readProgress(key+'.volume.'+saved.volume).page)writeProgress(key+'.volume.'+saved.volume,saved);
 const params=new URLSearchParams(location.search),hashPage=Number(location.hash.match(/^#page-(\d+)$/)?.[1]);
 const initial=shelfProgress.resolve(book,saved,params.get('volume'),hashPage,id=>readProgress(key+'.volume.'+id),params.get('layout'));
 let volume=book.volumes.find(v=>v.id===initial.volume),page=initial.page,zoom=100;
 for(const v of book.volumes){const option=document.createElement('option');option.value=v.id;option.textContent=v.title;get('volume').append(option);}
 get('volume-label').hidden=book.volumes.length===1;
 if(book.volumeLabel)get('volume-label').firstChild.textContent=book.volumeLabel+' ';
 let listVolume=null,firstRender=true;
 function syncPageList(){
  const list=get('reader-page-list');
  if(listVolume!==volume.id){const fragment=document.createDocumentFragment(),options=document.createDocumentFragment();for(let number=1;number<=volume.count;number++){const link=document.createElement('a');link.href='#page-'+number;link.dataset.page=number;link.textContent='الصفحة '+ar(number);fragment.append(link);options.append(new Option('الصفحة '+ar(number),String(number)));}list.replaceChildren(fragment);get('page-select-top').replaceChildren(options.cloneNode(true));get('page-select-bottom').replaceChildren(options);listVolume=volume.id;}
  get('page-select-top').value=String(page);get('page-select-bottom').value=String(page);get('navigation-position').textContent=ar(volume.count)+' صفحة';get('page-total-bottom').textContent=ar(volume.count)+' صفحة';
  list.querySelector('[aria-current]')?.removeAttribute('aria-current');const active=list.querySelector('[data-page="'+page+'"]');active.setAttribute('aria-current','page');
  list.scrollTop=Math.max(0,active.offsetTop-list.offsetTop-list.clientHeight/2+active.offsetHeight/2);
 }
 get('reader-page-list').addEventListener('click',event=>{const link=event.target.closest('a[data-page]');if(!link)return;event.preventDefault();const fromMenu=menuOpen;setMenu(false);go(link.dataset.page);if(fromMenu)get('page-scroll').focus({preventScroll:true});});
 function save(){const progress=shelfProgress.record(book,volume,page);writeProgress(key,progress);writeProgress(key+'.volume.'+volume.id,progress);}
 function scale(){get('page-frame').style.width=zoom+'%';get('zoom-value').textContent=ar(zoom)+'٪';get('zoom-out').disabled=zoom<=100;get('zoom-in').disabled=zoom>=250;}
 function render(){
  const title=book.title+(book.volumes.length>1?' — '+volume.title:'');document.title=title+' | مكتبتك';get('book-title').textContent=title;
  if(book.id==='rawd')get('book-subtitle').hidden=true;
  page=Math.max(1,Math.min(volume.count,Math.trunc(page)||1));const data=volume.pages[page-1],crop=data.crop;
  get('volume').value=volume.id;
  for(const id of ['previous','previous-top'])get(id).disabled=page===1;for(const id of ['next','next-top'])get(id).disabled=page===volume.count;get('image-error').hidden=true;get('status').textContent='جارٍ تحميل الصفحة…';
  const image=get('page-image');get('page-frame').style.aspectRatio=crop.width+'/'+crop.height;image.style.width=(crop.atlasWidth/crop.width*100)+'%';image.style.transform='translateY(-'+(crop.top/crop.atlasHeight*100)+'%)';image.alt=book.title+' — '+volume.title+' — الصفحة '+ar(page);
  image.onload=()=>{get('status').textContent='';};image.onerror=()=>{get('status').textContent='';get('image-error').hidden=false;};
  image.src=data.image;if(image.complete&&image.naturalWidth)get('status').textContent='';get('page-scroll').scrollTop=0;get('page-scroll').scrollLeft=0;
  const url=new URL(location.href);if(book.volumes.length>1)url.searchParams.set('volume',volume.id);else url.searchParams.delete('volume');if(book.layoutVersion)url.searchParams.set('layout',book.layoutVersion);if(!(firstRender&&/^#listen(?:-\d+)?$/.test(location.hash)))url.hash='page-'+page;firstRender=false;if(!/^#(?:badriyun|zad2)-listen/.test(location.hash))history.replaceState(null,'',url);save();syncPageList();window.dispatchEvent(new CustomEvent('shelf:page',{detail:{book:book.id,volume:volume.id,page}}));
 }
 function go(value){page=Number(value);render();get('page-scroll').scrollIntoView({block:'start'});}
 for(const id of ['page-select-top','page-select-bottom'])get(id).onchange=()=>go(get(id).value);
 for(const id of ['previous','previous-top'])get(id).onclick=()=>go(page-1);for(const id of ['next','next-top'])get(id).onclick=()=>go(page+1);get('volume').onchange=()=>{volume=book.volumes.find(v=>v.id===Number(get('volume').value));const own=shelfProgress.migrate(book,readProgress(key+'.volume.'+volume.id));go(Number(own.volume)===volume.id?own.page:1);};
 get('zoom-out').onclick=()=>{zoom=Math.max(100,zoom-25);scale();};get('zoom-in').onclick=()=>{zoom=Math.min(250,zoom+25);scale();};
 get('retry').onclick=()=>{get('page-image').removeAttribute('src');render();};
 window.addEventListener('hashchange',()=>{const n=Number(location.hash.match(/^#page-(\d+)$/)?.[1]);if(n&&n!==page)go(n);});
 window.shelfReader={book,current:()=>({volume:volume.id,page}),openPage:number=>{setMenu(false);go(number);get('page-scroll').focus({preventScroll:true});},openMenu:()=>setMenu(true),refreshPages:syncPageList};
 scale();render();if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{}));
})();
