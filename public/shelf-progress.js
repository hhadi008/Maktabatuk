'use strict';
(()=>{
 const clamp=(volume,page)=>Math.max(1,Math.min(volume.count,Math.trunc(Number(page))||1));
 function fromSource(book,page){return book.volumes.find(v=>v.sourceStart<=page&&v.sourceEnd>=page)||(book.excludedSourcePages?.includes(page)?book.volumes[0]:undefined);}
 function record(book,volume,page){page=clamp(volume,page);return {volume:volume.id,page,layoutVersion:book.layoutVersion||1,...(volume.sourceStart?{sourcePage:volume.sourceStart+page-1}:{})};}
 function migrate(book,saved){
  if(book.layoutVersion>=2&&saved.layoutVersion!==book.layoutVersion&&saved.page){
   const oldStart=saved.layoutVersion===2?[1,543,1053,1563,2077][Number(saved.volume)-1]:1;
   const source=Number(saved.sourcePage||(oldStart||1)+Number(saved.page)-1),volume=fromSource(book,source);
   if(volume)return record(book,volume,source-volume.sourceStart+1);
  }
  return saved;
 }
 function resolve(book,saved,requested,hashPage,perVolume,urlLayout){
  let volume=book.volumes.find(v=>v.id===Number(requested||saved.volume))||book.volumes[0];
  if(book.layoutVersion>=2&&hashPage){
   let source;
   if(!requested)source=hashPage;
   else if(book.layoutVersion===3&&Number(urlLayout)!==3&&(Number(requested)===1||Number(requested)===5))source=(Number(requested)===5?2077:1)+hashPage-1;
   else if(book.layoutVersion===2&&Number(requested)===1&&hashPage>book.volumes[0].count)source=hashPage;
   const found=fromSource(book,source);if(found)return record(book,found,source-found.sourceStart+1);
  }
  const stored=migrate(book,perVolume(volume.id)||{}),own=Number(stored.volume)===volume.id?stored:{};
  return record(book,volume,hashPage||(Number(saved.volume)===volume.id?saved.page:0)||own.page||1);
 }
 const api={record,migrate,resolve};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else window.shelfProgress=api;
})();
