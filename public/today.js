'use strict';
(()=>{
 const {ar,icon,escape,cover,drawing,started}=window.maktabatukHome,wirds=window.maktabatukWirds;
 const main=document.getElementById('today'),books=started(),current=books[0];
 const minutes=seconds=>{const n=Math.max(1,Math.round(seconds/60));return ar(n)+(n>=3&&n<=10?' دقائق':' دقيقة');};
 const row=(id,title,text,href)=>'<a class="book-row" href="'+escape(href)+'">'+cover(id,'')+'<span class="book-row-text"><strong>'+escape(title)+'</strong><span>'+escape(text)+'</span></span>'+icon('next')+'</a>';

 function hero(book){
  const {wird,page}=book,total=wird?wird.end:book.total;
  const done=wird?(page-wird.start+1)/(wird.end-wird.start+1):page&&total?page/total:null;
  // Waraqat, Iksir and Nukhbah name their pages themselves (cover, printed number).
  const position=wird||total&&!book.named?'ص '+ar(page)+(total?' من '+ar(total):''):book.label;
  return '<section class="hero" data-book="'+escape(book.cover)+'">'+drawing(book.cover)+'<div class="hero-book">'+cover(book.cover,'')+'<span><strong>'+escape(wird?book.title:book.author)+'</strong><span>'+(wird?'وردك الحالي':'كتابك الحالي')+'</span></span></div><div class="hero-main"><h1>'+escape(wird?wird.title:book.shortTitle)+'</h1>'+(position||wird?'<p class="hero-position"><span>'+escape(position)+'</span>'+(wird?'<span>الورد '+ar(wird.number)+' من '+ar(book.plan.wirds.length)+'</span>':'')+'</p>':'')+(done===null?'':'<div class="bar" aria-hidden="true"><i style="width:'+Math.min(100,Math.round(done*100))+'%"></i></div>')+'<div class="hero-actions"><a class="button white" href="'+escape(book.read)+'">'+icon('read')+'متابعة القراءة</a>'+(book.listen?'<a class="round" href="'+escape(book.listen)+'" aria-label="استماع">'+icon('listen')+'</a>':'')+'</div></div></section>';
 }
 function tiles(book){
  const {wird}=book,items=[];
  if(book.listen)items.push('<a class="tile listen" href="'+escape(book.listen)+'">'+icon('listen')+'<span><strong>استمع</strong><span>'+(wird?minutes(wird.seconds):'تسجيل الكتاب')+'</span></span></a>');
  if(book.study)items.push('<a class="tile study" href="'+escape(book.study)+'" target="_blank" rel="noopener noreferrer">'+icon('study')+'<span><strong>تدارس</strong><span>ملخص '+wird.title+'</span></span></a>');
  return items.length?'<div class="tiles">'+items.join('')+'</div>':'';
 }
 function welcome(){
  const catalogue=window.maktabatukCatalogue.books;
  return '<section class="hero" data-book="badriyun">'+drawing('badriyun')+'<div class="hero-main"><h1>ابدأ وردك الأول</h1><p>اختر كتابًا مقسمًا إلى أوراد، وسنحفظ موضعك على هذا الجهاز.</p></div></section><div class="today-side">'+['badriyun','sira','zad'].map(id=>{const book=catalogue.find(item=>item.cover===id),count=wirds[id].wirds.length;return row(id,book.coverTitle,ar(count)+' وردًا',book.read);}).join('')+'</div>';
 }
 if(!current){main.innerHTML=welcome();return;}
 const others=books.slice(1,4);
 main.innerHTML=hero(current)+'<div class="today-side">'+tiles(current)+(others.length?'<h2>كتب بدأتها</h2>'+others.map(book=>row(book.cover,book.shortTitle,[book.edition,book.wird?book.wird.title:book.label].filter(Boolean).join('، '),book.read)).join(''):'')+'</div>';
})();
