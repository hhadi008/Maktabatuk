'use strict';
let indexPromise=null,prepared=null;
function normalizeWithMap(text,ignore=true){
 let value='',map=[];
 for(let i=0;i<text.length;i++){
  let chars=text[i].normalize('NFKC').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\u0640]/g,'');
  if(ignore)chars=chars.replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/g,'');
  for(let char of chars){if(/\s/.test(char))char=' ';if(char===' '&&value.endsWith(' '))continue;value+=char;map.push(i);}
 }
 return {value,map:Uint32Array.from(map)};
}
function searchPages(pages,query,ignore=true,limit=40){
 const needle=normalizeWithMap(query.trim(),ignore).value.trim();
 if(needle.length<2)return {error:'اكتب حرفين على الأقل للبحث.'};
 if(!prepared||prepared.ignore!==ignore||prepared.pages!==pages)prepared={ignore,pages,normalized:pages.map(row=>normalizeWithMap(row.text,ignore))};
 let total=0,pageCount=0;const results=[];
 pages.forEach((row,i)=>{
  const {value,map}=prepared.normalized[i];let at=value.indexOf(needle),count=0,spans=[];
  while(at!==-1){count++;if(spans.length<100)spans.push([map[at],map[at+needle.length-1]+1]);at=value.indexOf(needle,at+needle.length);}
  if(!count)return;total+=count;pageCount++;
  if(results.length>=limit)return;
  const [start,end]=spans[0],from=Math.max(0,start-65),to=Math.min(row.text.length,end+90);
  results.push({page:row.page,printedPage:row.printedPage,label:row.label,group:row.group,count,spans,text:row.text.slice(from,to),start:start-from,end:end-from,leading:from>0,trailing:to<row.text.length});
 });
 return {results,total,pageCount,query,ignore,more:pageCount>results.length};
}

const indexes=new Map();
async function loadIndex(key){
 if(!/^[a-z0-9-]+$/.test(key))throw Error('key');
 if(!indexes.has(key)){if(indexes.size>=2)indexes.delete(indexes.keys().next().value);indexes.set(key,fetch(new URL('search/'+key+'/index.json?v=70-11',self.location.href)).then(r=>{if(!r.ok)throw Error('index');return r.json();}).catch(e=>{indexes.delete(key);throw e;}));}
 return indexes.get(key);
}
self.onmessage=async event=>{const {id,key,query,ignore,limit}=event.data;try{self.postMessage({id,key,type:'loading'});const data=await loadIndex(key);const result=searchPages(data.pages,query,ignore,Math.min(Number(limit)||40,data.pages.length));self.postMessage({id,key,type:'results',...result,totalPages:data.totalPages});}catch{self.postMessage({id,key,type:'error',message:'تعذر تحميل فهرس البحث. تحقق من الاتصال ثم أعد المحاولة.'});}};
