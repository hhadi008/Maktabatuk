'use strict';
// Workers Static Assets can ignore byte ranges. A complete local Blob gives
// native mobile players a seekable file, including portions not yet played.
window.createStudyAudioSource=(audio,{onLoading,onError})=>{
 let generation=0,controller=null,objectUrl=null;
 function clear(){
  generation++;if(controller)controller.abort();controller=null;
  audio.pause();audio.removeAttribute('src');audio.removeAttribute('data-source-file');audio.load();
  if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=null;
 }
 async function load(file){
  clear();audio.setAttribute('data-source-file',file);const current=generation;controller=new AbortController();onLoading(null);
  try{
   const response=await fetch(file,{signal:controller.signal});
   const type=response.headers.get('Content-Type')||'audio/mpeg';
   if(!response.ok||type.includes('text/html'))throw new Error('Audio unavailable');
   const total=Number(response.headers.get('Content-Length'))||0;
   let blob;
   if(response.body&&response.body.getReader){
    const reader=response.body.getReader(),chunks=[];let received=0,lastPercent=-1;
    for(;;){
     const {done,value}=await reader.read();if(done)break;
     if(current!==generation){await reader.cancel();return;}
     chunks.push(value);received+=value.byteLength;
     const percent=total?Math.min(100,Math.floor(received*100/total)):null;
     if(percent!==lastPercent){onLoading(percent);lastPercent=percent;}
    }
    blob=new Blob(chunks,{type});
   }else blob=await response.blob();
   if(current!==generation)return;
   if(!blob.size)throw new Error('Empty audio');
   objectUrl=URL.createObjectURL(blob);audio.preload='auto';audio.src=objectUrl;audio.load();
  }catch(error){if(current===generation&&error.name!=='AbortError')onError();}
 }
 return {load,clear};
};
