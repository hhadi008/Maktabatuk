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
  results.push({page:row.page,group:row.group,count,spans,text:row.text.slice(from,to),start:start-from,end:end-from,leading:from>0,trailing:to<row.text.length});
 });
 return {results,total,pageCount,query,ignore,more:pageCount>results.length};
}
async function loadIndex(){
 if(!indexPromise)indexPromise=fetch(new URL('search/hisham-1/index.json?v=70-10',self.location.href)).then(response=>{if(!response.ok)throw new Error('index');return response.json();}).catch(error=>{indexPromise=null;throw error;});
 return indexPromise;
}
self.onmessage=async event=>{
 const {id,query,ignore,limit}=event.data;
 try{self.postMessage({id,type:'loading'});const data=await loadIndex();const result=searchPages(data.pages,query,ignore,Math.min(Number(limit)||40,541));self.postMessage({id,type:'results',...result,totalPages:data.totalPages});}
 catch{self.postMessage({id,type:'error',message:'تعذر تحميل فهرس البحث. تحقق من الاتصال ثم أعد المحاولة.'});}
};
