const $=id=>document.getElementById(id), ar=n=>Number(n).toLocaleString('ar-u-nu-arab');
const pageUnits=[];
const offsets={};
for(const course of courses){offsets[course.n]=pageUnits.length;for(let local=1;local<=course.pages;local++)pageUnits.push({number:pageUnits.length+1,bookNumber:course.bookStart?course.bookStart+local-1:pageUnits.length+5,course,local});}
let currentPage=1;
let activeBook='sira',currentZadPage=36,currentZadIdea=1,currentShamaelPage=1,currentShamaelIdea=1;
try{const saved=Number(localStorage.getItem('modarassat-sira.shamael.page'));if(Number.isInteger(saved)&&saved>=1&&saved<=shamaelBook.pages.length)currentShamaelPage=saved;}catch{}
let selectedPanel='reading',currentIdea=1;
const ideas=[...narrativeSummaries].sort((a,b)=>a.start-b.start);
const pageHash=number=>`#book-page-${bookPage(number)}`;
const ideaHash=idea=>`#event-${bookPage(idea.start)}`;
function applyPanel(panel){
 selectedPanel=panel;
 $('book-audio-card').hidden=panel!=='listening';
 for(const name of ['reading','map','listening']){const active=name===panel;$(name+'-panel').hidden=!active;const link=$(name==='reading'?'reading-nav-link':name==='map'?'ideas-nav-link':'listening-nav-link');if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');}
 $('reading-nav-link').setAttribute('href',pageHash(currentPage));
 $('reading-pagination').hidden=panel!=='reading';
 $('page-nav').innerHTML=panel==='listening'?bookRecordings.map(track=>`<a class="nav-course${location.hash===('#listen-'+track.id)?' active':''}" href="#listen-${track.id}"><span class="nav-text">${track.title}<small>${ar(Math.floor(track.durationSeconds/60))}:${ar(Math.floor(track.durationSeconds%60)).padStart(2,'٠')} · ص ${ar(track.startPrintedPage)}–${ar(track.endPrintedPage)}</small></span></a>`).join(''):panel==='reading'?readingNav:ideas.map((idea,index)=>`<a class="nav-course${location.hash===ideaHash(idea)?' active':''}" href="${ideaHash(idea)}"${location.hash===ideaHash(idea)?' aria-current="page"':''}><span class="nav-index">${ar(index+1)}</span><span class="nav-text">${escapeHTML(idea.title)}<small>${pageRange(idea)}</small></span></a>`).join('');
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
const originalStoryPeople={
 1:[['عائشة'],['أنس بن مالك'],['أمامة']],
 2:[['آمنة بنت وهب','عبد المطلب','أبو طالب'],['خديجة']],
 3:[['خديجة'],['أبو بكر'],['علي بن أبي طالب','زيد بن حارثة']],
 4:[['عثمان بن عفان','رقية'],['حمزة'],['عمر بن الخطاب']],
 5:[['الأرقم'],['خديجة'],['أبو طالب']],
 6:[['أبو بكر'],['أسماء بنت أبي بكر','عبد الله بن أبي بكر','عامر بن فهيرة'],['علي بن أبي طالب']],
 7:[['المقداد','سعد بن معاذ'],['مصعب بن عمير','سعد بن معاذ','الحباب بن المنذر'],['حمزة','علي بن أبي طالب','عبيدة بن الحارث'],['حارثة','أم حارثة']]
};
const linkedAccounts=[...Object.entries(lessonDetails).flatMap(([file,details])=>details.stories.map((story,index)=>({...story,file:Number(file),names:originalStoryPeople[file][index]}))),...personAccounts];
function globalPage(file,local){return offsets[file]+local;}
function bookPage(number){return pageUnits[number-1]?.bookNumber||number+4;}
function getContext(unit){const summary=pageSummaries[unit.course.n]?.[unit.local]||{title:`الصفحة ${ar(bookPage(unit.number))}`,text:''};return{title:summary.title,description:summary.text,start:unit.number,end:unit.number};}
function getPageEvents(unit){
 const seen=new Set();
 const events=linkedAccounts.filter(account=>account.file===unit.course.n&&account.pages.includes(unit.local)).filter(account=>{const key=account.title.trim();if(seen.has(key))return false;seen.add(key);return true;});
 if(events.length)return events;
 const page=pageSummaries[unit.course.n][unit.local];
 return [{title:page.title,text:page.text}];
}
function getNarrativeContext(unit){return narrativeSummaries.find(summary=>unit.number>=summary.start&&unit.number<=summary.end);}
function sourceLinks(file,pages){return pages.map(local=>{const number=globalPage(file,local);return `<button type="button" class="source-page" data-global-page="${number}" aria-label="اقرأ المصدر، الصفحة ${ar(bookPage(number))} من الكتاب">ص ${ar(bookPage(number))}</button>`;}).join('');}
function navigate(number){if(activeBook==='shamael'){if(number>=1&&number<=shamaelBook.pages.length)location.hash='#shamael-page-'+number;}else if(activeBook==='zad'){if(number>=1&&number<=additionalBook.pages.length)location.hash='#zad-page-'+number;}else if(number>=1&&number<=pageUnits.length)location.hash=pageHash(number);}
const siraPageOptions=pageUnits.map(unit=>`<option value="${unit.number}">الصفحة ${ar(bookPage(unit.number))}</option>`).join('');
$('page-jump').innerHTML=siraPageOptions;
const readingNav=pageUnits.map(unit=>`<a class="nav-course page-nav-link" href="${pageHash(unit.number)}" id="nav-page-${unit.number}"><span class="nav-text">الصفحة ${ar(bookPage(unit.number))}</span></a>`).join('');
function ideaPages(idea){return idea.pages||Array.from({length:idea.end-idea.start+1},(_,i)=>idea.start+i);}
function ideasForPage(number){return ideas.map((idea,index)=>({idea,index})).filter(({idea})=>ideaPages(idea).includes(number));}
function sourceForNumber(number){const unit=pageUnits[number-1];return sourceLinks(unit.course.n,[unit.local]);}
function pageRange(idea){return idea.start===idea.end?`الصفحة ${ar(bookPage(idea.start))}`:`الصفحات ${ar(bookPage(idea.start))}–${ar(bookPage(idea.end))}`;}
function getIdeaEvents(idea){
 const entries=new Map();
 for(const number of ideaPages(idea)){const unit=pageUnits[number-1];for(const event of getPageEvents(unit)){const key=event.title+'|'+event.text;if(!entries.has(key))entries.set(key,{title:event.title,text:event.text,pages:[]});entries.get(key).pages.push(number);}}
 return [...entries.values()];
}
function configurePageImage(page){
 const viewport=$('page-image-viewport'),image=$('page-image');
 viewport.classList.toggle('atlas-page',!!page?.crop);
 viewport.style.aspectRatio=page?.crop?page.crop.width+'/'+page.crop.height:'';
 image.style.width=page?.crop?((page.crop.atlasWidth||page.crop.width)/page.crop.width*100)+'%':'';
 image.style.transform=page?.crop?'translate(-'+((page.crop.left||0)/(page.crop.atlasWidth||page.crop.width)*100)+'%,-'+(page.crop.top/page.crop.atlasHeight*100)+'%)':'';
}
function renderReading(){
 configurePageImage(null);
 const unit=pageUnits[currentPage-1],file=unit.course.n,local=unit.local;
 applyPanel('reading');
 document.title=`الصفحة ${ar(bookPage(currentPage))} | مكتبتك`;
 $('page-position').textContent='';$('page-title').textContent=`الصفحة ${ar(bookPage(currentPage))}`;$('page-number').textContent=ar(bookPage(currentPage));
 $('original-position').textContent=`ص ${ar(bookPage(currentPage))} في الكتاب`;$('page-jump').value=currentPage;
 $('page-image').hidden=false;$('image-error').hidden=true;
 $('page-image').alt=`الصفحة ${ar(bookPage(currentPage))} من المختصر من صحيح السيرة`;
 $('page-image').src=`pages/${file}/${local}.webp`;
 $('previous-page-bottom').disabled=currentPage===1;$('next-page-bottom').disabled=currentPage===pageUnits.length;$('footer-position').textContent=`${ar(pageUnits.length)} صفحات`;
 document.querySelectorAll('.page-nav-link').forEach(link=>{const active=link.id===`nav-page-${currentPage}`;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});

}
function renderIdeas(detail=false){
 applyPanel('map');$('ideas-index').hidden=detail;$('idea-detail').hidden=!detail;
 if(!detail){document.title='المدارسة | مكتبتك';$('page-position').textContent='';$('page-title').textContent='المدارسة';$('page-number').textContent=ar(ideas.length);return;}
 const idea=ideas[currentIdea-1],pages=ideaPages(idea);
 document.title=`${idea.title} | مكتبتك`;$('page-position').textContent=pageRange(idea);$('page-title').textContent=idea.title;$('page-number').textContent=ar(currentIdea);
 $('page-summary-title').textContent='ملخص الفكرة أو الحدث';$('page-context').textContent=idea.text;$('summary-scope').textContent=pageRange(idea);
 $('summary-sources').innerHTML=pages.map(sourceForNumber).join('');
 $('concept-map').innerHTML=`<ol class="events-list">${getIdeaEvents(idea).map(event=>`<li><h3>${escapeHTML(event.title)}</h3><p>${escapeHTML(event.text)}</p><div class="source-links"><span>المصدر:</span>${event.pages.map(sourceForNumber).join('')}</div></li>`).join('')}</ol>`;
 $('previous-idea').disabled=currentIdea===1;$('next-idea').disabled=currentIdea===ideas.length;$('idea-position').textContent=`${ar(currentIdea)} / ${ar(ideas.length)}`;

}
const siraIdeasMarkup=ideas.map((idea,index)=>`<a href="${ideaHash(idea)}" class="idea-card"><span class="idea-order">${ar(index+1)}</span><span><h2>${escapeHTML(idea.title)}</h2><span class="idea-range">${pageRange(idea)}</span></span></a>`).join('');
const zadRange=pages=>pages.length===1?'الصفحة '+ar(pages[0]):pages.every((page,index)=>page===pages[0]+index)?'الصفحات '+ar(pages[0])+'–'+ar(pages[pages.length-1]):'الصفحات '+pages.map(ar).join('، ');
const zadIdeasMarkup=zadIdeas.map((idea,index)=>`<a href="#zad-event-${idea.id}" class="idea-card"><span class="idea-order">${ar(index+1)}</span><span><h2>${escapeHTML(idea.title)}</h2><span class="idea-range">${zadRange(idea.pages)}</span></span></a>`).join('');
const zadSources=pages=>pages.map(number=>`<button type="button" class="source-page" data-global-page="${number}" aria-label="قراءة الصفحة ${ar(number)} من زاد المعاد">ص ${ar(number)}</button>`).join('');
const zadReadingPages=zadRecordings.flatMap(track=>Array.from({length:track.endPrintedPage-track.startPrintedPage+1},(_,i)=>track.startPrintedPage+i));
const zadOptions=zadReadingPages.map(number=>`<option value="${number}">الصفحة ${ar(number)}</option>`).join('');
const zadNav=zadRecordings.map(track=>`<section class="zad-wird-nav-group"><h3><a href="#zad-page-${track.startPrintedPage}">${track.title}<small>ص ${ar(track.startPrintedPage)}–${ar(track.endPrintedPage)}</small></a></h3>${zadReadingPages.filter(n=>n>=track.startPrintedPage&&n<=track.endPrintedPage).map(n=>`<a class="nav-course page-nav-link" href="#zad-page-${n}" id="nav-zad-${n}"><span class="nav-text">الصفحة ${ar(n)}</span></a>`).join('')}</section>`).join('');
function adjacentZadPage(delta){const candidates=zadReadingPages.filter(n=>delta>0?n>currentZadPage:n<currentZadPage);return delta>0?candidates[0]:candidates.at(-1);}
function setActiveBook(book){
 document.body.dataset.book=book;
 $('zad-wird-controls').hidden=true;
 if(book==='shamael'){setActiveShamael();return;}
 $('book-availability').hidden=true;$('book-pdf-access').hidden=true;
 $('listening-nav-link').removeAttribute('aria-disabled');$('listening-nav-link').removeAttribute('tabindex');$('listening-nav-link').removeAttribute('title');
 activeBook=book;const isZad=book==='zad',title=isZad?additionalBook.title:'المختصر من صحيح السيرة';
 $('book-choice').value=book;
 $('book-author').textContent=isZad?additionalBook.author:'د. سليمان العودة';
 $('brand-link').href=isZad?'#zad-page-'+zadReadingPages[0]:'#page-1';
 $('ideas-nav-link').hidden=false;$('listening-nav-link').hidden=false;
 $('ideas-nav-link').href=isZad?'#zad-ideas':'#ideas';$('back-to-ideas').href=isZad?'#zad-ideas':'#ideas';
 $('ideas-list').innerHTML=isZad?zadIdeasMarkup:siraIdeasMarkup;
 $('ideas-intro').textContent=isZad?'اختر موضوعًا من المجلد الأول لقراءة ملخصه والرجوع إلى صفحاته الأصلية.':'اختر فكرة أو حدثًا لمدارسة الرواية وصفحاتها.';
 $('map-title').textContent=isZad?'تفصيل الفكرة':'الأحداث';
 $('listening-nav-link').href=isZad?'#zad-listen':'#listen';$('zad-listening-panel').hidden=true;
 if(!isZad)$('zad-audio').pause?.();
 $('reader-caption').textContent=isZad?'صفحات الجزء الأول من زاد المعاد. أرقام الصفحات مطابقة للنسخة الأصلية المرفقة.':'النص والحواشي كما وردا في المصدر. أرقام الصفحات مطابقة للترقيم المطبوع في الكتاب.';
 $('page-jump').innerHTML=isZad?zadOptions:siraPageOptions;
 if(isZad)$('book-audio').pause?.();
}
function renderZad(number){
 currentZadPage=Number.isInteger(number)&&number>=1&&number<=additionalBook.pages.length?number:zadReadingPages[0];
 setActiveBook('zad');applyPanel('reading');
 const page=additionalBook.pages[currentZadPage-1];configurePageImage(page);
 $('reading-nav-link').href='#zad-page-'+currentZadPage;$('page-nav').innerHTML=zadNav;
 document.title=`${additionalBook.title} · الصفحة ${ar(currentZadPage)} | مكتبتك`;
 const wird=zadRecordings.find(track=>currentZadPage>=track.startPrintedPage&&currentZadPage<=track.endPrintedPage);
 $('zad-wird-controls').hidden=!wird;
 $('zad-wird-note').hidden=!wird?.chapter;$('zad-wird-note').textContent=wird?.chapter||'';
 if(wird){$('zad-wird-choice').value=wird.id;$('zad-wird-source').hidden=!wird.pdfUrl;if(wird.pdfUrl)$('zad-wird-source').href=wird.pdfUrl;else $('zad-wird-source').removeAttribute('href');$('zad-wird-listen').href='#zad-listen-'+wird.id;$('listening-nav-link').href='#zad-listen-'+wird.id;}
 $('page-position').textContent=wird?wird.title+' · '+ar(wird.order)+' من '+ar(zadRecordings.length)+' · ص '+ar(wird.startPrintedPage)+'–'+ar(wird.endPrintedPage):'صفحة خارج الأوراد المختارة';
 $('page-title').textContent=currentZadPage===1?'الغلاف':'الصفحة '+ar(currentZadPage);$('page-number').textContent=ar(currentZadPage);
 $('original-position').textContent=page.blank?'صفحة بيضاء في الملف الأصلي':'صفحة '+ar(currentZadPage)+' من الملف';
 $('page-image').hidden=false;$('image-error').hidden=true;$('page-image').alt=`${additionalBook.title} · الصفحة ${ar(currentZadPage)}`;$('page-image').src=page.image;
 if(!zadReadingPages.includes(currentZadPage))$('page-jump').add(new Option('الصفحة '+ar(currentZadPage)+' · خارج الأوراد المختارة',String(currentZadPage)));
 $('page-jump').value=currentZadPage;$('previous-page-bottom').disabled=!adjacentZadPage(-1);$('next-page-bottom').disabled=!adjacentZadPage(1);
 $('footer-position').textContent=ar(zadReadingPages.length)+' صفحة في الأوراد المختارة';
 document.querySelectorAll('.page-nav-link').forEach(link=>{const active=link.id==='nav-zad-'+currentZadPage;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');});
}
function renderZadListening(){
 setActiveBook('zad');applyPanel('listening');
 $('book-audio-card').hidden=true;$('listening-panel').hidden=true;$('zad-listening-panel').hidden=false;
 $('reading-nav-link').href='#zad-page-'+currentZadPage;
 $('page-position').textContent='';
 $('page-title').textContent='الاستماع';$('page-number').textContent=ar(zadRecordings.length);
 const requested=Number(location.hash.match(/^#zad-listen-(\d+)$/)?.[1]);
 $('page-nav').innerHTML=zadRecordings.map(track=>`<a class="nav-course${requested===track.id?' active':''}" href="#zad-listen-${track.id}" data-zad-wird="${track.id}"><span class="nav-text">${track.title}<small>${ar(Math.floor(track.durationSeconds/60))}:${ar(Math.floor(track.durationSeconds%60)).padStart(2,'٠')} · ${track.startPrintedPage?'ص '+ar(track.startPrintedPage):'من البداية'}–${track.endOfVolume?'نهاية المجلد الأول':ar(track.endPrintedPage)}</small></span></a>`).join('');
 document.title=additionalBook.title+' · الاستماع | مكتبتك';
}
function renderZadIdeas(id){
 setActiveBook('zad');applyPanel('map');
 const idea=zadIdeas.find(entry=>entry.id===id),detail=!!idea;
 $('reading-nav-link').href='#zad-page-'+currentZadPage;
 $('page-nav').innerHTML=zadIdeas.map((entry,index)=>`<a class="nav-course${entry.id===id?' active':''}" href="#zad-event-${entry.id}"${entry.id===id?' aria-current="page"':''}><span class="nav-index">${ar(index+1)}</span><span class="nav-text">${escapeHTML(entry.title)}<small>${zadRange(entry.pages)}</small></span></a>`).join('');
 $('ideas-index').hidden=detail;$('idea-detail').hidden=!detail;
 $('page-position').textContent='';
 if(!detail){$('page-title').textContent='المدارسة';$('page-number').textContent=ar(zadIdeas.length);document.title='المدارسة | '+additionalBook.title;return;}
 currentZadIdea=idea.id;
 $('page-title').textContent=idea.title;$('page-number').textContent=ar(idea.id);
 document.title=idea.title+' | '+additionalBook.title;
 $('page-summary-title').textContent='ملخص الفكرة أو الحدث';$('page-context').textContent=idea.text;
 $('summary-scope').textContent=zadRange(idea.pages);$('summary-sources').innerHTML=zadSources(idea.pages);
 $('concept-map').innerHTML=`<ol class="events-list">${idea.sections.map(section=>`<li><h3>${escapeHTML(section.title)}</h3><p>${escapeHTML(section.text)}</p><div class="source-links"><span>المصدر:</span>${zadSources(section.pages)}</div></li>`).join('')}</ol>`;
 const index=zadIdeas.indexOf(idea);
 $('previous-idea').disabled=index===0;$('next-idea').disabled=index===zadIdeas.length-1;$('idea-position').textContent=ar(index+1)+' / '+ar(zadIdeas.length);
}
function setActiveShamael(){
 activeBook='shamael';$('book-choice').value='shamael';
 $('book-author').textContent=shamaelBook.author;$('brand-link').href='#shamael-page-'+currentShamaelPage;
 $('ideas-nav-link').hidden=false;$('ideas-nav-link').href='#shamael-ideas';$('back-to-ideas').href='#shamael-ideas';
 const listening=$('listening-nav-link');listening.hidden=false;listening.removeAttribute('href');listening.setAttribute('aria-disabled','true');listening.setAttribute('tabindex','-1');listening.title='الاستماع غير متاح حاليًا لهذا الكتاب';
 $('zad-listening-panel').hidden=true;$('zad-audio').pause?.();$('book-audio').pause?.();
 $('book-availability').hidden=false;$('book-pdf-access').hidden=false;
 $('reader-caption').textContent='أزيلت هوامش الطباعة مع الحفاظ على النص والحواشي. أرقام الصفحات المطبوعة محفوظة؛ يسبق الغلاف الصفحة الأولى.';
 $('page-jump').innerHTML=shamaelBook.pages.map(page=>`<option value="${page.number}">${page.number===1?'الغلاف':'الصفحة المطبوعة '+ar(page.number-1)} · ${ar(page.number)} من الملف</option>`).join('');
 $('ideas-list').innerHTML=shamaelIdeas.map((idea,index)=>`<a href="#shamael-event-${idea.id}" class="idea-card"><span class="idea-order">${ar(index+1)}</span><span><h2>${escapeHTML(idea.title)}</h2><span class="idea-range">${shamaelRange(idea.pages)}</span></span></a>`).join('');$('ideas-intro').textContent='ملخصات موضوعية لأبواب شرح الشمائل المحمدية، مع روابط صفحاتها الأصلية. اختر موضوعًا لمدارسته.';$('map-title').textContent='تفصيل الفكرة';
}
function renderShamael(number){
 currentShamaelPage=Number.isInteger(number)&&number>=1&&number<=shamaelBook.pages.length?number:1;
 setActiveBook('shamael');applyPanel('reading');
 const page=shamaelBook.pages[currentShamaelPage-1];configurePageImage(page);
 const label=currentShamaelPage===1?'الغلاف':'الصفحة '+ar(currentShamaelPage-1);
 $('reading-nav-link').href='#shamael-page-'+currentShamaelPage;
 $('page-nav').innerHTML=shamaelBook.pages.map(item=>`<a class="nav-course page-nav-link${item.number===currentShamaelPage?' active':''}" href="#shamael-page-${item.number}"${item.number===currentShamaelPage?' aria-current="page"':''}><span class="nav-text">${item.number===1?'الغلاف':'الصفحة '+ar(item.number-1)}</span></a>`).join('');
 $('page-title').textContent=label;$('page-number').textContent=currentShamaelPage===1?'':ar(currentShamaelPage-1);$('page-position').textContent=shamaelBook.title;
 document.title=shamaelBook.title+' · '+label+' | مكتبتك';
 $('original-position').textContent='صفحة '+ar(currentShamaelPage)+' من '+ar(shamaelBook.pages.length)+' في الملف';
 $('page-image').hidden=false;$('image-error').hidden=true;$('page-image').alt=shamaelBook.title+' · '+label;$('page-image').src=page.image;
 $('page-jump').value=currentShamaelPage;$('previous-page-bottom').disabled=currentShamaelPage===1;$('next-page-bottom').disabled=currentShamaelPage===shamaelBook.pages.length;
 $('footer-position').textContent=ar(shamaelBook.pages.length)+' صفحات في الملف';
 try{localStorage.setItem('modarassat-sira.shamael.page',String(currentShamaelPage));}catch{}
}
function shamaelRange(pages){
 const first=pages[0],last=pages[pages.length-1];
 if(first===1)return last===1?'الغلاف':'الغلاف والصفحات '+ar(1)+'–'+ar(last-1);
 return first===last?'الصفحة '+ar(first-1):'الصفحات '+ar(first-1)+'–'+ar(last-1);
}
function shamaelSources(pages){
 return pages.map(number=>`<button type="button" class="source-page" data-global-page="${number}" aria-label="قراءة ${number===1?'الغلاف':'الصفحة '+ar(number-1)} من شرح الشمائل المحمدية">${number===1?'الغلاف':'ص '+ar(number-1)}</button>`).join('');
}
function renderShamaelIdeas(id){
 setActiveBook('shamael');applyPanel('map');$('reading-nav-link').href='#shamael-page-'+currentShamaelPage;
 const idea=shamaelIdeas.find(item=>item.id===id),detail=!!idea;
 $('page-nav').innerHTML=shamaelIdeas.map((entry,index)=>`<a class="nav-course${entry.id===id?' active':''}" href="#shamael-event-${entry.id}"${entry.id===id?' aria-current="page"':''}><span class="nav-index">${ar(index+1)}</span><span class="nav-text">${escapeHTML(entry.title)}<small>${shamaelRange(entry.pages)}</small></span></a>`).join('');
 $('ideas-index').hidden=detail;$('idea-detail').hidden=!detail;$('page-position').textContent=shamaelBook.title;
 if(!detail){$('page-title').textContent='المدارسة';$('page-number').textContent=ar(shamaelIdeas.length);document.title='المدارسة | '+shamaelBook.title;return;}
 currentShamaelIdea=idea.id;$('page-title').textContent=idea.title;$('page-number').textContent=ar(idea.id);document.title=idea.title+' | '+shamaelBook.title;
 $('page-summary-title').textContent='ملخص الفكرة أو الحدث';$('page-context').textContent=idea.text;$('summary-scope').textContent=shamaelRange(idea.pages);$('summary-sources').innerHTML=shamaelSources(idea.pages);
 $('concept-map').innerHTML=`<ol class="events-list">${idea.sections.map(section=>`<li><h3>${escapeHTML(section.title)}</h3><p>${escapeHTML(section.text)}</p><div class="source-links"><span>المصدر:</span>${shamaelSources(section.pages)}</div></li>`).join('')}</ol>`;
 const index=shamaelIdeas.indexOf(idea);$('previous-idea').disabled=index===0;$('next-idea').disabled=index===shamaelIdeas.length-1;$('idea-position').textContent=ar(index+1)+' / '+ar(shamaelIdeas.length);
}
document.addEventListener('click',event=>{if(event.target.closest('[aria-disabled="true"]')){event.preventDefault();event.stopImmediatePropagation();}},true);
$('book-choice').onchange=event=>{if(['waraqat','iksir','nukhbah'].includes(event.target.value)){location.href=event.target.value+'.html';return;}location.hash=event.target.value==='shamael'?'#shamael-page-'+currentShamaelPage:event.target.value==='zad'?'#zad-page-'+currentZadPage:pageHash(currentPage);};
function fromHash(scroll=false){
 const shamael=location.hash.match(/^#shamael-page-(\d+)$/),shamaelEvent=location.hash.match(/^#shamael-event-(\d+)$/);
 if(shamael||shamaelEvent||/^#shamael(?:-listen(?:-\d+)?|-ideas)?$/.test(location.hash)){
  if(location.hash==='#shamael-ideas'||shamaelEvent)renderShamaelIdeas(shamaelEvent?Number(shamaelEvent[1]):matchMedia('(max-width:720px)').matches?shamaelIdeas[0].id:null);else {renderShamael(shamael?Number(shamael[1]):currentShamaelPage);if(!shamael)history.replaceState(null,'','#shamael-page-'+currentShamaelPage);}
  if(scroll)$('main').scrollIntoView({block:'start'});return;
 }
 const zadEvent=location.hash.match(/^#zad-event-(\d+)$/);
 if(location.hash==='#zad-ideas'||zadEvent){renderZadIdeas(zadEvent?Number(zadEvent[1]):matchMedia('(max-width:720px)').matches?zadIdeas[0].id:null);if(scroll)$('main').scrollIntoView({block:'start'});return;}
 if(location.hash==='#zad-listen'||/^#zad-listen-\d+$/.test(location.hash)){renderZadListening();if(scroll)$('main').scrollIntoView({block:'start'});return;}
 const zad=location.hash.match(/^#zad-page-(\d+)$/);
 if(zad){renderZad(Number(zad[1]));if(scroll)$('main').scrollIntoView({block:'start'});return;}
 setActiveBook('sira');
 const page=location.hash.match(/^#page-(\d+)$/),printed=location.hash.match(/^#book-page-(\d+)$/),legacy=location.hash.match(/^#course-(\d+)$/),oldIdea=location.hash.match(/^#idea-(\d+)$/),event=location.hash.match(/^#event-(\d+)$/);
 const matchedIdea=event?ideas.find(idea=>bookPage(idea.start)===Number(event[1])):oldIdea?legacyIdeaOrder[Number(oldIdea[1])-1]:null;
 if((location.hash==='#listen'||bookRecordings.some(track=>location.hash==='#listen-'+track.id))){applyPanel('listening');document.title='الاستماع | مكتبتك';$('page-position').textContent='';$('page-title').textContent='الاستماع';$('page-number').textContent='١';$('book-audio-card').open=true;}
 else if(location.hash==='#ideas'){if(matchMedia('(max-width:720px)').matches){currentIdea=1;renderIdeas(true);}else renderIdeas();}
 else if(matchedIdea){currentIdea=ideas.indexOf(matchedIdea)+1;if(oldIdea)history.replaceState(null,'',ideaHash(matchedIdea));renderIdeas(true);}
 else {const oldPage=page?Number(page[1]):null;const number=printed?pageUnits.findIndex(unit=>unit.bookNumber===Number(printed[1]))+1:page?(oldPage>=300&&oldPage<=326?oldPage+23:oldPage<=299?oldPage:1):legacy?globalPage(Number(legacy[1]),1):1;currentPage=Number.isInteger(number)&&number>=1&&number<=pageUnits.length?number:1;if(page||legacy)history.replaceState(null,'',pageHash(currentPage));renderReading();}
 if(scroll)$('main').scrollIntoView({block:'start'});
}
$('main').addEventListener('click',event=>{const button=event.target.closest('button[data-global-page]');if(button){navigate(Number(button.dataset.globalPage));$('main').focus({preventScroll:true});}});
$('page-jump').onchange=event=>navigate(Number(event.target.value));
$('zad-wird-choice').innerHTML=zadRecordings.map(track=>`<option value="${track.id}">${track.title} · ص ${ar(track.startPrintedPage)}–${ar(track.endPrintedPage)}</option>`).join('');
$('zad-wird-choice').onchange=event=>{const track=zadRecordings.find(t=>t.id===Number(event.target.value));if(track)navigate(track.startPrintedPage);};
$('previous-page-bottom').onclick=()=>navigate(activeBook==='zad'?adjacentZadPage(-1):(activeBook==='shamael'?currentShamaelPage:currentPage)-1);$('next-page-bottom').onclick=()=>navigate(activeBook==='zad'?adjacentZadPage(1):(activeBook==='shamael'?currentShamaelPage:currentPage)+1);
$('previous-idea').onclick=()=>{if(activeBook==='shamael'){const index=shamaelIdeas.findIndex(idea=>idea.id===currentShamaelIdea);if(index>0)location.hash='#shamael-event-'+shamaelIdeas[index-1].id;}else if(activeBook==='zad'){const index=zadIdeas.findIndex(idea=>idea.id===currentZadIdea);if(index>0)location.hash='#zad-event-'+zadIdeas[index-1].id;}else if(currentIdea>1)location.hash=ideaHash(ideas[currentIdea-2]);};
$('next-idea').onclick=()=>{if(activeBook==='shamael'){const index=shamaelIdeas.findIndex(idea=>idea.id===currentShamaelIdea);if(index<shamaelIdeas.length-1)location.hash='#shamael-event-'+shamaelIdeas[index+1].id;}else if(activeBook==='zad'){const index=zadIdeas.findIndex(idea=>idea.id===currentZadIdea);if(index<zadIdeas.length-1)location.hash='#zad-event-'+zadIdeas[index+1].id;}else if(currentIdea<ideas.length)location.hash=ideaHash(ideas[currentIdea]);};
$('page-image').onerror=()=>{$('page-image').hidden=true;$('image-error').hidden=false;};
window.addEventListener('hashchange',()=>fromHash(true));fromHash();

window.bookSearchReader={current:()=>({key:activeBook,title:activeBook==='zad'?additionalBook.title:activeBook==='shamael'?shamaelBook.title:'المختصر من صحيح السيرة',page:activeBook==='zad'?currentZadPage:activeBook==='shamael'?currentShamaelPage:bookPage(currentPage),totalPages:activeBook==='zad'?additionalBook.pages.length:activeBook==='shamael'?shamaelBook.pages.length:pageUnits.length,reading:!$('reading-panel').hidden}),labelPage:number=>activeBook==='shamael'?(number===1?'الغلاف':'الصفحة '+ar(number-1)):'الصفحة '+ar(number),frame:$('page-image-viewport'),openPage:number=>{const hash=activeBook==='zad'?'#zad-page-'+number:activeBook==='shamael'?'#shamael-page-'+number:'#book-page-'+number;const scroll=()=>requestAnimationFrame(()=>$('page-image-viewport').scrollIntoView({block:'start'}));if(location.hash===hash){fromHash(false);scroll();}else{window.addEventListener('hashchange',scroll,{once:true});location.hash=hash;}}};
