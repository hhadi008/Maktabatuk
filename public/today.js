'use strict';
(()=>{
 const {ar,icon,escape,cover,pageImage,started,minutes}=window.maktabatukHome,wirds=window.maktabatukWirds;
 const main=document.getElementById('today'),
  // A word looked up in a dictionary does not replace the current reading.
  books=started().filter(book=>book.category!=='maajim'),current=books[0];
 const printed=(book,page)=>ar(book.plan?.printed?book.plan.printed(page):page);
 const row=(id,title,text,href)=>'<a class="book-row" href="'+escape(href)+'">'+cover(id,title)+'<span class="book-row-text"><strong>'+escape(title)+'</strong><span>'+escape(text)+'</span></span></a>';

 // The page where the reader stopped, with its neighbour on wide screens. Without an image: the cover.
 function view(book){
  const {key,page}=book,image=number=>pageImage(key,number,'الصفحة '+printed(book,number)+' من '+book.title);
  const here=page?image(page):'';
  if(!here)return '<div class="view cover-view">'+cover(book.cover,book.shortTitle)+'</div>';
  const right=(book.plan?.printed?.(page)??page)%2===1,other=image(right?page+1:page-1).replace('class="page"','class="page neighbour"');
  return '<a class="view" href="'+escape(book.read)+'"><span class="spread">'+(right?here+other:other+here)+'</span></a>';
 }
 function panel(book){
  const {wird,page}=book,total=wird?wird.end:book.total;
  const done=wird?(page-wird.start+1)/(wird.end-wird.start+1):page&&total?page/total:null;
  // Waraqat, Iksir and Nukhbah name their pages themselves (cover, printed number).
  const position=wird||total&&!book.named?'ص '+printed(book,page)+(total?' من '+(wird?.to?ar(wird.to):printed(book,total)):''):book.label;
  const others=books.slice(1,3);
  return '<div class="panel"><div class="panel-title"><div><p>'+escape(wird?book.title:book.author)+'</p><h1>'+escape(wird?wird.title:book.shortTitle)+'</h1></div>'+(position?'<p>'+escape(position)+'</p>':'')+'</div>'+
   (done===null?'':'<div class="bar" aria-hidden="true"><i style="width:'+Math.min(100,Math.round(done*100))+'%"></i></div>')+
   '<a class="button primary" href="'+escape(book.read)+'">متابعة القراءة</a>'+
   (book.listen||book.study?'<div class="actions">'+(book.listen?'<a class="button" href="'+escape(book.listen)+'">'+icon('listen')+'استماع'+(wird?.seconds?' '+minutes(wird.seconds):'')+'</a>':'')+(book.study?'<a class="button" href="'+escape(book.study)+'" target="_blank" rel="noopener noreferrer">'+icon('study')+'مدارسة</a>':'')+'</div>':'')+
   (others.length?'<h2 class="visually-hidden">كتب بدأتها</h2><div class="rows">'+others.map(item=>row(item.cover,item.shortTitle,item.wird?item.wird.title:item.label||item.edition,item.read)).join('')+'</div>':'')+'</div>';
 }
 function welcome(){
  const catalogue=window.maktabatukCatalogue.books;
  return '<div class="view cover-view">'+cover('badriyun','بدريون')+'</div><div class="panel"><h1>ابدأ وردك الأول</h1><p>اختر كتابًا مقسمًا إلى أوراد، وسنحفظ موضعك على هذا الجهاز.</p><div class="rows stacked">'+['badriyun','sira','zad'].map(id=>row(id,catalogue.find(item=>item.cover===id).coverTitle,ar(wirds[id].wirds.length)+' وردًا',catalogue.find(item=>item.cover===id).read)).join('')+'</div></div>';
 }
 main.innerHTML=current?view(current)+panel(current):welcome();
 // A page that cannot load leaves its place to the cover.
 for(const image of main.querySelectorAll('.page img'))image.addEventListener('error',()=>{
  const page=image.parentElement;
  if(page.classList.contains('neighbour'))page.remove();else main.querySelector('.view').outerHTML='<div class="view cover-view">'+cover(current.cover,current.shortTitle)+'</div>';
 });
})();
