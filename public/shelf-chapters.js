'use strict';
(()=>{
 const reader=window.shelfReader;if(!reader)return;
 const sections=reader.book.volumes.find(v=>v.id===reader.current().volume)?.sections;if(!sections?.length)return;
 const get=id=>document.getElementById(id),ar=n=>Number(n).toLocaleString('ar-u-nu-arab'),wirds=reader.book.chapterKind==='wird',unit=wirds?'الورد':'الباب',plural=wirds?'الأوراد':'الأبواب';
 const bar=document.createElement('nav');bar.className='chapter-navigation';bar.setAttribute('aria-label',wirds?'التنقل بين أوراد الكتاب':'التنقل بين أبواب الكتاب');
 const previous=document.createElement('button');previous.type='button';previous.id='chapter-previous';previous.textContent='السابق';previous.setAttribute('aria-label',unit+' السابق');
 const next=document.createElement('button');next.type='button';next.id='chapter-next';next.textContent='التالي';next.setAttribute('aria-label',unit+' التالي');
 const label=document.createElement('label');label.htmlFor='chapter-choice';label.textContent='اختر '+unit;
 const choice=document.createElement('select');choice.id='chapter-choice';choice.setAttribute('aria-label','اختر '+unit);label.append(choice);bar.append(previous,label,next);
 document.querySelector('.toolbar').before(bar);document.body.classList.add('has-chapters');
 const resize=()=>get('main').style.setProperty('--chapter-height',bar.getBoundingClientRect().height+'px');new ResizeObserver(resize).observe(bar);resize();
 const details=document.createElement('details');details.id='reader-chapters-panel';details.className='reader-chapters-panel';details.open=!matchMedia('(max-width:760px)').matches;
 const summary=document.createElement('summary');summary.textContent='فهرس '+plural;const links=document.createElement('nav');links.setAttribute('aria-label','فهرس '+(wirds?'أوراد ':'أبواب ')+reader.book.title);details.append(summary,links);get('reader-page-list').before(details);
 const groupNames={front:'مقدمات الكتاب',bab:'أبواب الكتاب',wird:'أوراد الكتاب',back:'خاتمة الكتاب والمراجع'};let lastKind=null,group;
 sections.forEach((section,index)=>{
  if(section.kind!==lastKind){group=document.createElement('optgroup');group.label=groupNames[section.kind];choice.append(group);lastKind=section.kind;}
  const text=section.number&&!(section.kind==='wird'&&/^الورد(?:\s|$)/.test(section.title))?ar(section.number)+' · '+section.title:section.title;const option=document.createElement('option');option.value=String(index);option.textContent=text;group.append(option);
  const link=document.createElement('a');link.href='#page-'+section.page;link.dataset.section=index;link.textContent=text;links.append(link);
 });
 let selected=-1,preferred=null;
 function sync(){const current=reader.current();let index=0;sections.forEach((s,i)=>{if(s.page<=current.page)index=i;});if(preferred!==null&&sections[preferred]?.page===current.page)index=preferred;preferred=null;selected=index;choice.value=String(index);previous.disabled=index===0;next.disabled=index===sections.length-1;
  for(const link of links.querySelectorAll('a')){if(Number(link.dataset.section)===index){link.setAttribute('aria-current','location');links.scrollTop=Math.max(0,link.offsetTop-links.offsetTop-links.clientHeight/2+link.offsetHeight/2);}else link.removeAttribute('aria-current');}
 }
 function open(index){const section=sections[index];if(!section)return;preferred=index;reader.openPage(section.page);requestAnimationFrame(()=>{const frame=get('page-frame'),top=frame.getBoundingClientRect().top+window.scrollY+frame.getBoundingClientRect().height*section.offset-document.querySelector('.page-navigation').getBoundingClientRect().height-bar.getBoundingClientRect().height-16;window.scrollTo({top:Math.max(0,top),behavior:'auto'});});}
 window.shelfChapterNavigation={sections,currentIndex:()=>selected,open};
 const navigate=open;window.shelfChapterNavigation.open=index=>{navigate(index);window.dispatchEvent(new CustomEvent('shelf:chapter',{detail:{index}}));};
 previous.onclick=()=>window.shelfChapterNavigation.open(selected-1);next.onclick=()=>window.shelfChapterNavigation.open(selected+1);choice.onchange=()=>window.shelfChapterNavigation.open(Number(choice.value));links.onclick=event=>{const link=event.target.closest('a[data-section]');if(link){event.preventDefault();window.shelfChapterNavigation.open(Number(link.dataset.section));}};
 window.addEventListener('shelf:page',sync);sync();
})();
