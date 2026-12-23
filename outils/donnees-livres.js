'use strict';
// Prépare les données que l'application charge, à partir des données complètes des livres (outils/donnees/) :
// - public/page-images.js : où trouver l'image de chaque page de chaque livre ;
// - public/book-data.js : nombre de pages, chapitres, enregistrements et PDF de chaque livre ;
// - public/ideas-*.js : les résumés par sujet.
// À relancer quand un livre est ajouté ou modifié : node outils/donnees-livres.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const folder=path.join(__dirname,'..','public'),sources=path.join(__dirname,'donnees'),context=vm.createContext({window:{}});
const load=(file,names=[],from=sources)=>vm.runInContext(fs.readFileSync(path.join(from,file),'utf8')+';Object.assign(window,{'+names+'});',context);
load('zad-recordings.js',[],folder);
load('study-data.js',['courses','additionalBook','bookRecordings','narrativeSummaries','lessonDetails','personAccounts','pageSummaries','legacyIdeaOrder']);
load('zad-study.js',['zadIdeas']);load('shamael-study.js',['shamaelIdeas']);load('shelf-data.js');
load('shamael-book.js',['shamaelBook']);load('waraqat-data.js',['waraqatBook']);load('iksir-data.js',['iksirBook']);load('nukhbah-data.js',['nukhbahBook']);
const {courses,additionalBook,shelfBooks,shamaelBook,waraqatBook,iksirBook,nukhbahBook}=context.window;
// Les معاجم : pages toutes de la même taille, décrites par outils/maajim.py.
const dictionaries=JSON.parse(fs.readFileSync(path.join(sources,'maajim.json'),'utf8')),dictionaryVolumes=Object.entries(dictionaries.books).flatMap(([id,volumes])=>volumes.map((volume,index)=>({key:volumes.length>1?id+'-'+(index+1):id,id,...volume})));
const GENERATED="'use strict';\n// Généré par outils/donnees-livres.js. Ne pas modifier à la main.\n";

// --- Images des pages ---
const books={zad:additionalBook.pages,shamael:shamaelBook.pages,waraqat:waraqatBook.pages,iksir:iksirBook.pages,nukhbah:nukhbahBook.pages};
// Same keys as the navigation of book-catalogue.js.
const volumeKey=(book,volume)=>book.volumes.length===1?book.id:book.id==='hisham'&&volume.id===5?'hisham-index':book.id+'-'+volume.id;
for(const book of shelfBooks)for(const volume of book.volumes)books[volumeKey(book,volume)]=volume.pages;

const result={};
for(const [key,pages] of Object.entries(books)){
 const base=path.posix.dirname(pages.find(page=>page.image).image)+'/',files=[],crops=[],rows=[],single={};
 for(const {number,image,crop} of pages){
  if(image&&!crop)single[number]=image;
  if(!image||!crop){rows.push(0);continue;}
  if(!image.startsWith(base)||!image.endsWith('.webp'))throw new Error(key+' : image inattendue '+image);
  const file=image.slice(base.length,-5),shape=[crop.width,crop.height,crop.left||0,crop.top,crop.atlasWidth||crop.width,crop.atlasHeight].join();
  if(files.at(-1)!==file)files.push(file);
  if(!crops.includes(shape))crops.push(shape);
  rows.push([files.length-1,crops.indexOf(shape)]);
 }
 // One "crop indexes" text per file; pages with a file of their own, or none, are marked "-".
 result[key]={base,files:files.join(' '),crops:crops.map(shape=>shape.split(',').map(Number)),pages:rows.map((row,index)=>row?(index&&rows[index-1]&&rows[index-1][0]===row[0]?'':'/')+row[1].toString(36):'-').join(''),...(Object.keys(single).length?{single}:{})};
 if(crops.length>36)throw new Error(key+' : trop de découpes différentes');
}
let count=0;
const sira=courses.map(course=>{const first=course.bookStart||count+5;count+=course.pages;return [course.n,first,course.pages];});
fs.writeFileSync(path.join(folder,'page-images.js'),GENERATED+`window.maktabatukPageImages=(()=>{
 const sira=${JSON.stringify(sira)};
 const books=${JSON.stringify(result)};
 // The dictionaries: ${dictionaries.perFile} pages of the same size in each file.
 const dictionaries=${JSON.stringify(Object.fromEntries(dictionaryVolumes.map(({key,count})=>[key,count])))};
 // The image of a page and, when the file holds several pages, where the page is in it.
 return (key,page)=>{
  if(key==='sira'){const part=sira.find(([,first,count])=>page>=first&&page<first+count);return part?{src:'pages/'+part[0]+'/'+(page-part[1]+1)+'.webp'}:null;}
  const count=dictionaries[key];
  if(count){
   if(!(page>=1&&page<=count))return null;
   const first=page-(page-1)%${dictionaries.perFile},last=Math.min(first+${dictionaries.perFile-1},count);
   return {src:'pages/'+key+'-atlas/'+first+'-'+last+'.webp',crop:{width:${dictionaries.width},height:${dictionaries.height},left:0,top:(page-first)*${dictionaries.height},atlasWidth:${dictionaries.width},atlasHeight:(last-first+1)*${dictionaries.height}}};
  }
  const book=books[key];if(!book||!(page>=1))return null;
  let file=-1,number=0;
  for(const mark of book.pages){
   if(mark==='/'){file++;continue;}
   if(++number<page)continue;
   if(mark==='-')return book.single?.[page]?{src:book.single[page]}:null;
   const [width,height,left,top,atlasWidth,atlasHeight]=book.crops[parseInt(mark,36)];
   return {src:book.base+book.files.split(' ')[file]+'.webp',crop:{width,height,left,top,atlasWidth,atlasHeight}};
  }
  return null;
 };
})();
`);

// --- Chapitres, enregistrements, PDF ---
const numbered=(id,title,file,page)=>({id,title,file,...(page?{page}:{})});
const data={
 sira:{first:5,count:sira.reduce((sum,[,,pages])=>sum+pages,0),parts:sira,
  tracks:context.window.bookRecordings.map(track=>({...numbered(track.id,track.title,track.file,track.startPrintedPage),end:track.endPrintedPage}))},
 zad:{count:additionalBook.pages.length},
 shamael:{count:shamaelBook.pages.length,pdf:'books/shamael.pdf'},
 waraqat:{count:waraqatBook.pages.length,pdf:waraqatBook.pdf,tracks:[numbered(1,'التسجيل الصوتي للمتن',waraqatBook.audio)]},
 nukhbah:{count:nukhbahBook.pages.length,pdf:nukhbahBook.pdf,tracks:[numbered(1,'قراءة إبراهيم المحضار',nukhbahBook.audio)],
  sections:[{title:'الغلاف والمقدمات',page:1,end:16},{title:'المتن',page:17,end:nukhbahBook.pages.length}]},
 iksir:{count:iksirBook.pages.length,pdf:iksirBook.pdf,tracks:iksirBook.recordings.map(track=>numbered(track.id,track.title,track.file,track.chapterPage)),
  sections:iksirBook.sections.map(({title,page},index,all)=>({title,page,end:all[index+1]?Math.max(page,all[index+1].page-1):iksirBook.pages.length}))}
};
for(const book of shelfBooks)for(const volume of book.volumes){
 data[volumeKey(book,volume)]={count:volume.count,...(book.pdf?{pdf:book.pdf}:{}),...(volume.sourceStart?{sourceStart:volume.sourceStart,sourceEnd:volume.sourceEnd}:{}),
  // The wirds of بدريون are in wirds.js.
  ...(volume.sections&&book.id!=='badriyun'?{sections:volume.sections.map(({id,title,number,kind,page,endPage,offset})=>({id,title,...(number?{number}:{}),kind,page,end:endPage,...(offset?{offset}:{})}))}:{})};
}
const archive={ayn:'8_20210413_202104',mufradat:'1_20240701_20240701_1853',maqayis:'1_20230321_20230321_1206',nihaya:'NihayaFiGharibHadith'};
for(const {key,id,count,sections} of dictionaryVolumes)data[key]={count,pages:'archive',pdf:'https://archive.org/details/'+archive[id],sections:sections.map(section=>({...section,kind:'harf'}))};
fs.writeFileSync(path.join(folder,'book-data.js'),GENERATED+'window.maktabatukBookData='+JSON.stringify(data)+';\n');

// --- Résumés par sujet ---
const siraPage=(part,local)=>sira.find(([n])=>n===part)[1]+local-1;
const units=courses.flatMap(course=>Array.from({length:course.pages},(_,index)=>({part:course.n,local:index+1,page:siraPage(course.n,index+1)})));
const accounts=[...Object.entries(context.window.lessonDetails).flatMap(([part,details])=>details.stories.map(story=>({...story,file:Number(part)}))),...context.window.personAccounts];
function pageEvents({part,local}){
 const titles=new Set(),events=accounts.filter(account=>account.file===part&&account.pages.includes(local)&&!titles.has(account.title.trim())&&titles.add(account.title.trim()));
 return events.length?events:[context.window.pageSummaries[part][local]];
}
const siraIdea=idea=>{
 const covered=(idea.pages||Array.from({length:idea.end-idea.start+1},(_,index)=>idea.start+index)).map(number=>units[number-1]),sections=new Map();
 for(const unit of covered)for(const {title,text} of pageEvents(unit)){const key=title+'|'+text;if(!sections.has(key))sections.set(key,{title,text,pages:[]});sections.get(key).pages.push(unit.page);}
 return {id:units[idea.start-1].page,title:idea.title,text:idea.text,pages:covered.map(unit=>unit.page),sections:[...sections.values()]};
};
const plain=({id,title,text,pages,sections})=>({id,title,text,pages,sections:sections.map(({title,text,pages})=>({title,text,pages}))});
const ideas={sira:[...context.window.narrativeSummaries].sort((a,b)=>a.start-b.start).map(siraIdea),zad:context.window.zadIdeas.map(plain),shamael:context.window.shamaelIdeas.map(plain)};
for(const [book,list] of Object.entries(ideas))
 fs.writeFileSync(path.join(folder,'ideas-'+book+'.js'),GENERATED+'window.maktabatukIdeas='+JSON.stringify({book,list,...(book==='sira'?{earlier:context.window.legacyIdeaOrder.map(idea=>units[idea.start-1].page)}:{})})+';\n');
