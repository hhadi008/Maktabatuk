'use strict';
(()=>{
 const get=id=>document.getElementById(id),ar=n=>Number(n).toLocaleString('ar-u-nu-arab');
 const ordinals=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر'];
 // Ranges and section identifiers verified against the destination application's book indexes.
 const siraRanges=[[5,33],[34,61],[62,91],[92,116],[117,152],[153,183],[184,211],[212,243],[244,271],[272,303],[304,326],[327,353],[354,384],[385,450]];
 const badriyunTracks=[{"id":1,"title":"الورد الأول","startPrintedPage":1,"endPrintedPage":34},{"id":2,"title":"الورد الثاني","startPrintedPage":35,"endPrintedPage":66},{"id":3,"title":"الورد الثالث","startPrintedPage":67,"endPrintedPage":95},{"id":4,"title":"الورد الرابع","startPrintedPage":96,"endPrintedPage":126},{"id":5,"title":"الورد الخامس","startPrintedPage":127,"endPrintedPage":156},{"id":6,"title":"الورد السادس","startPrintedPage":157,"endPrintedPage":185},{"id":7,"title":"الورد السابع","startPrintedPage":186,"endPrintedPage":214},{"id":8,"title":"الورد الثامن","startPrintedPage":215,"endPrintedPage":243},{"id":9,"title":"الورد التاسع","startPrintedPage":244,"endPrintedPage":274},{"id":10,"title":"الورد العاشر","startPrintedPage":275,"endPrintedPage":304},{"id":11,"title":"الورد الحادي عشر","startPrintedPage":305,"endPrintedPage":334},{"id":12,"title":"الورد الثاني عشر","startPrintedPage":335,"endPrintedPage":364},{"id":13,"title":"الورد الثالث عشر","startPrintedPage":365,"endPrintedPage":381}];
 const books={sira:{title:'المختصر من صحيح السيرة',slug:'al-mukhtasar',read:'index.html#book-page-5',listen:'index.html#listen',tracks:siraRanges.map(([start,end],i)=>({id:i+1,title:'الورد '+ordinals[i],startPrintedPage:start,endPrintedPage:end}))},zad:{title:'زاد المعاد في هدي خير العباد',slug:'zad-el-maad',read:'index.html#zad-page-5',listen:'index.html#zad-listen',tracks:zadRecordings.filter(track=>Number.isInteger(track.id)&&track.id>0)},badriyun:{title:'بدريون',slug:'badriyoun',read:'shelf.html?book=badriyun',listen:'shelf.html?book=badriyun&listen=1',tracks:badriyunTracks}};
 function render(){
  const requested=new URLSearchParams(location.search).get('book'),key=Object.prototype.hasOwnProperty.call(books,requested)?requested:'sira',book=books[key];
  get('study-book-choice').value=key;get('study-book-title').textContent=book.title;document.title='المدارسة | '+book.title;
  get('study-reading-link').href=book.read;get('study-listening-link').href=book.listen;get('study-current-link').href='study.html?book='+key;
  const fragment=document.createDocumentFragment();
  for(const track of book.tracks){
   const card=document.createElement('a');card.className='study-wird-card';card.id='study-wird-'+track.id;
   card.href='https://mudarasat-kutub.vercel.app/#/'+book.slug+'/summaries/section-'+String(track.id).padStart(2,'0');
   const order=document.createElement('span');order.className='study-wird-order';order.textContent=ar(track.id);
   const title=document.createElement('h3');title.textContent=track.title;
   const range=document.createElement('p');range.className='study-wird-range';range.textContent='من الصفحة '+ar(track.startPrintedPage)+' إلى الصفحة '+ar(track.endPrintedPage);
   const action=document.createElement('span');action.className='study-wird-action';action.textContent='الانتقال إلى المدارسة ↗';
   card.append(order,title,range,action);fragment.append(card);
  }
  get('study-wird-grid').replaceChildren(fragment);
 }
 get('study-book-choice').addEventListener('change',event=>{history.pushState(null,'','study.html?book='+event.target.value);render();});window.addEventListener('popstate',render);render();
 if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{}));
})();
