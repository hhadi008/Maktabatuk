'use strict';
// Écrit public/page-images.js : où trouver l'image de chaque page de chaque livre.
// L'accueil s'en sert pour montrer la page où l'on s'est arrêté sans charger les données des lecteurs.
// À relancer quand un livre est ajouté ou que ses pages changent : node outils/page-images.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const folder=path.join(__dirname,'..','public'),context=vm.createContext({window:{}});
const load=(file,names=[])=>vm.runInContext(fs.readFileSync(path.join(folder,file),'utf8')+';Object.assign(window,{'+names+'});',context);
load('zad-recordings.js');load('study-data.js',['courses','additionalBook']);load('shelf-data.js');
load('shamael-book.js',['shamaelBook']);load('waraqat-data.js',['waraqatBook']);load('iksir-data.js',['iksirBook']);load('nukhbah-data.js',['nukhbahBook']);
const {courses,additionalBook,shelfBooks,shamaelBook,waraqatBook,iksirBook,nukhbahBook}=context.window;

const books={zad:additionalBook.pages,shamael:shamaelBook.pages,waraqat:waraqatBook.pages,iksir:iksirBook.pages,nukhbah:nukhbahBook.pages};
// Same keys as the navigation of book-catalogue.js.
for(const book of shelfBooks)for(const volume of book.volumes)
 books[book.volumes.length===1?book.id:book.id==='hisham'&&volume.id===5?'hisham-index':book.id+'-'+volume.id]=volume.pages;

const result={};
for(const [key,pages] of Object.entries(books)){
 const base=path.posix.dirname(pages.find(page=>page.image).image)+'/',files=[],crops=[],rows=[];
 for(const {image,crop} of pages){
  if(!image||!crop){rows.push(0);continue;}
  if(!image.startsWith(base)||!image.endsWith('.webp'))throw new Error(key+' : image inattendue '+image);
  const file=image.slice(base.length,-5),shape=[crop.width,crop.height,crop.left||0,crop.top,crop.atlasWidth||crop.width,crop.atlasHeight].join();
  if(files.at(-1)!==file)files.push(file);
  if(!crops.includes(shape))crops.push(shape);
  rows.push([files.length-1,crops.indexOf(shape)]);
 }
 // One "crop indexes" text per file; pages without an image are marked "-".
 result[key]={base,files:files.join(' '),crops:crops.map(shape=>shape.split(',').map(Number)),pages:rows.map((row,index)=>row?(index&&rows[index-1]&&rows[index-1][0]===row[0]?'':'/')+row[1].toString(36):'-').join('')};
 if(crops.length>36)throw new Error(key+' : trop de découpes différentes');
}
let count=0;
const sira=courses.map(course=>{const first=course.bookStart||count+5;count+=course.pages;return [course.n,first,course.pages];});
fs.writeFileSync(path.join(folder,'page-images.js'),`'use strict';
// Généré par outils/page-images.js. Ne pas modifier à la main.
window.maktabatukPageImages=(()=>{
 const sira=${JSON.stringify(sira)};
 const books=${JSON.stringify(result)};
 // The image of a page and, when the file holds several pages, where the page is in it.
 return (key,page)=>{
  if(key==='sira'){const part=sira.find(([,first,count])=>page>=first&&page<first+count);return part?{src:'pages/'+part[0]+'/'+(page-part[1]+1)+'.webp'}:null;}
  const book=books[key];if(!book||!(page>=1))return null;
  let file=-1,number=0;
  for(const mark of book.pages){
   if(mark==='/'){file++;continue;}
   if(++number<page)continue;
   if(mark==='-')return null;
   const [width,height,left,top,atlasWidth,atlasHeight]=book.crops[parseInt(mark,36)];
   return {src:book.base+book.files.split(' ')[file]+'.webp',crop:{width,height,left,top,atlasWidth,atlasHeight}};
  }
  return null;
 };
})();
`);
