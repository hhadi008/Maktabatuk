'use strict';
// Searches the dictionaries. A word leads to its root, then to the entries of that root; the whole text is searched on request.
// Data prepared by outils/maajim.py. Nothing is loaded before the first search.
const DATA='search/maajim/',VERSION='?v=73-2',BOOKS=['mufradat','nihaya','maqayis','ayn'];
const files=new Map();
function load(name){
 if(!files.has(name))files.set(name,fetch(new URL(DATA+name+VERSION,self.location.href)).then(response=>{if(!response.ok)throw Error(name);return response.json();}).catch(error=>{files.delete(name);throw error;}));
 return files.get(name);
}

// --- Letters ---
const MARKS=/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g;
const fold=text=>text.normalize('NFKC').replace(MARKS,'').replace(/[أإآؤئٱ]/g,'ء').replace(/ى/g,'ي');
// Weak letters and a doubled last letter are written in several ways: قول and قيل, رجج and رج.
const loose=folded=>folded.replace(/[ءاوي]/g,'W').replace(/(.)\1+$/,'$1');

// --- From a word to its possible roots ---
const PREFIXES=[['',0],['ال',.2],['وال',1],['فال',1],['بال',1],['كال',1],['لل',1],['و',2],['ف',2],['ب',2],['ك',2],['ل',2],['س',2]];
const FORMS=[['',0],['است',1],['مست',1],['يست',1],['تست',1],['نست',1],['ان',1.6],['من',1.6],['مت',1.6],['ا',1],['ء',1],['م',1],['ي',1],['ت',1.2],['ن',1.4],['ات',1.4],['يت',1.8],['تت',1.8]];
const SUFFIXES=[['',0],['ه',.8],['ة',.6],['ات',1],['ون',1],['ين',1],['ان',1.1],['وا',1],['يه',1.2],['ية',1.2],['ي',1.1],['ت',1.2],['ا',1],['نا',1.5],['ها',1.2],['وت',1.2],['ن',1.4],['هم',1.2],['هن',1.4],['كم',1.4],['تم',1.5],['ك',1.6],['تها',1.6],['ته',1.6],['تهم',1.7],['ائه',2],['اء',1]];
// Common words too far from their root for the rules below.
const SPECIAL=[[/^[ايمتنء]?ت?تق(ي|و|ون|ين|وا|اه|اة|يا|ياء|وي|وء)$/,'وقي'],[/^(ب?اسم|ءسم|ءسماء|ءسامي)$/,'سمو'],[/^(ماء|مياه|ءمواه)$/,'موه'],[/^(ابن|ابنة|بنون|بنين|بنات|ءبناء|بني)$/,'بنو'],[/^(اخ|ءخ|ءخت|ءخوة|ءخوان|ءخوات)$/,'ءخو'],[/^(يد|ءيدي|ءيد)$/,'يدي'],[/^(نبي|ءنبياء|نبيين|نبيون|نبوة)$/,'نبي']];
function candidates(word){
 word=word.replace(/^ءل(?=.{3})/,'ال');
 const found=new Map(),keep=(root,cost)=>{if(root.length>=2&&(!found.has(root)||found.get(root)>cost))found.set(root,cost);};
 const bare=word.replace(/^[وف]?(ال|لل)(?=..)/,''),article=/^[وفبك]?ال...|^لل../.test(word);
 for(const [pattern,root] of SPECIAL)if(pattern.test(bare))keep(root,-2);
 for(const [prefix,a0] of PREFIXES)if(word.startsWith(prefix)){
  const a=a0+(article&&!/(ال|لل)$/.test(prefix)?1.5:0);
  const stem=word.slice(prefix.length);
  for(const [form,b] of FORMS)if(stem.startsWith(form)){
   const middle=stem.slice(form.length);
   for(const [suffix,c] of SUFFIXES)if(middle.endsWith(suffix)){
    const core=middle.slice(0,middle.length-suffix.length),cost=a+b+c;
    if(core.length<2)continue;
    keep(core,cost);
    // Long vowels between the letters: كتاب, كتوب, كتيب, كاتب, مفاتيح.
    const inner=core[0]+core.slice(1,-1).replace(/[اوي]/g,'')+core.at(-1);
    if(inner!==core)keep(inner,cost+.5*(core.length-inner.length));
    // أزواج and أموات keep their و.
    const short=core[0]+core.slice(1,-1).replace(/ا/g,'')+core.at(-1);
    if(short!==inner&&short!==core)keep(short,cost+.4*(core.length-short.length));
    // ملائكة and شمائل, then زلزلة and وسواس, listed under their first two letters.
    if(/^..اء.$/.test(core))keep(core.slice(0,2)+core[4],cost+.8);
    const twice=core.replace(/ا/g,'');if(/^(..)\1$/.test(twice))keep(twice.slice(0,2),cost-.6);
    // A weak letter that has disappeared: هدوا, قلت, اتصل.
    if(core.length===2){
     if(suffix)keep(core+'ي',cost+(suffix==='ة'?1.3:.8));
     keep(core[0]+'و'+core[1],cost+.9);
     if(/^[اميتن]ت$/.test(form))keep('و'+core,cost+.6);
    }else if(core.length===3&&core[1]==='ا'&&/^[اميتن]ت$/.test(form))keep('و'+core[0]+core[2],cost+.6);
    // The added letter of افتعل: اجتمع, اصطبر, ازدجر.
    if((form==='ا'||form==='م'||form==='ي'||form==='')&&/^.[تطد]/.test(core)&&core.length>3){const root=core[0]+core.slice(2);keep(root,cost+1.2);keep(root[0]+root.slice(1,-1).replace(/[اوي]/g,'')+root.at(-1),cost+1.5);}
   }
  }
 }
 return found;
}

let lookup=null;
async function roots(){
 if(lookup)return lookup;
 const {books,chunk}=await load('index.json'),exact=new Map(),near=new Map();
 const add=(map,key,place)=>{const list=map.get(key);if(!list)map.set(key,[place]);else if(!list.includes(place))list.push(place);};
 const places=[];
 for(const book of BOOKS)books[book].forEach(([names,volume,page],index)=>{
  const place={book,index,volume,page,names:names.split('،')};places.push(place);
  for(const name of place.names){const key=fold(name);add(exact,key,place);add(near,loose(key),place);
   // زلزل, which some dictionaries list under زل.
   if(/^(..)\1$/.test(key))add(near,loose(key.slice(0,2)),place);
  }
 });
 return lookup={exact,near,chunk};
}
// The roots a word may come from, the most likely first: {root, places}.
function rootsOf(word,{exact,near}){
 const found=new Map();
 for(const [root,cost] of candidates(fold(word.replace(/ٱ/g,'ا')))){
  const same=exact.get(root)||[],key=loose(root),alike=near.get(key);if(!alike)continue;
  // Three letters are the rule; a root found in several dictionaries is surer.
  // النهاية also lists words as they look (ترة, أمت), so the other dictionaries decide whenever they have the root.
  const others=alike.filter(place=>place.book!=='nihaya'),books=new Set(others.map(place=>place.book)).size;
  const spelled=others.length?same.some(place=>place.book!=='nihaya'):same.length;
  // A long word that is an entry as it stands: آمين, إستبرق.
  const whole=same.length&&!cost&&root.length>3;
  const score=cost+(spelled?0:1.2)-(whole?1.2:0)+(root.length<3?cost>0?.9:0:root.length>3&&cost?.6:0)-.4*books;
  if(!found.has(key)||found.get(key).score>score)found.set(key,{score,root:spelled?same[0].names.find(name=>fold(name)===root):(others[0]||alike[0]).names.find(name=>loose(fold(name))===key),places:[...same,...alike.filter(place=>!same.includes(place))]});
 }
 return [...found.values()].sort((a,b)=>a.score-b.score);
}
async function entries(query){
 const data=await roots(),word=query.trim().split(/\s+/)[0];
 let possible=rootsOf(word,data);
 // شهداءكم: without its pronoun.
 if(!possible.length)possible=rootsOf(word.replace(/(هما|كما|هم|كم|هن|ها|نا|ه|ك)$/,''),data);
 if(!possible.length)return {root:null,others:[],entries:[]};
 const best=possible[0],others=possible.slice(1).filter(item=>item.score-best.score<1.6).slice(0,4).map(item=>item.root);
 const shown=best.places.slice().sort((a,b)=>BOOKS.indexOf(a.book)-BOOKS.indexOf(b.book)||a.index-b.index);
 const texts=await Promise.all(shown.map(place=>load(place.book+'/'+Math.floor(place.index/data.chunk)+'.json').then(rows=>rows[place.index%data.chunk])));
 return {root:best.root,others,entries:shown.map(({book,volume,page,names},i)=>({book,volume,page,names,text:texts[i]}))};
}

// --- The whole text ---
const plain=text=>fold(text).replace(/ء/g,'ا').replace(/\s/g,' ');
const prepared=new Map();
async function inText(query,book,limit){
 const needle=plain(query).trim().replace(/ +/g,' ');
 const rows=await load(book+'/pages.json');
 // The texts have no vowel marks, so each letter keeps its place once simplified.
 if(!prepared.has(book))prepared.set(book,rows.map(row=>plain(row[2])));
 const texts=prepared.get(book),results=[];let total=0,pages=0;
 texts.forEach((text,i)=>{
  let at=text.indexOf(needle);if(at<0)return;
  const [volume,page,source]=rows[i],first=at;pages++;
  for(;at>=0;at=text.indexOf(needle,at+needle.length))total++;
  if(results.length>=limit)return;
  const end=first+needle.length,from=first<=70?0:source.lastIndexOf(' ',first-60)+1,to=end+110>=source.length?source.length:source.indexOf(' ',end+90)<0?source.length:source.indexOf(' ',end+90);
  results.push({volume,page,before:(from?'…':'')+source.slice(from,first),match:source.slice(first,end),after:source.slice(end,to)+(to<source.length?'…':'')});
 });
 return {book,total,pages,results};
}
self.onmessage=async({data:{id,type,query,book,limit}})=>{
 try{self.postMessage({id,type,...(type==='entries'?await entries(query):await inText(query,book,limit))});}
 catch{self.postMessage({id,type,book,failed:true});}
};
